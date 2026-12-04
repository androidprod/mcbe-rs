use crate::Protocol;
use anyhow::{Context, Result, bail, ensure};
use base64::{Engine, engine::general_purpose::STANDARD};
use bedrock::protocol::v662::enums::ContainerID;
use bedrock::protocol::v662::types::InventoryTransactionData;
use bedrock::protocol::v1001::types::{InventoryAction, InventorySourceKind};
use bedrock::protocol::v2168::types::NetworkItemStackDescriptorV2 as Stack;
use bedrock::protocol::v2193::packets::InventoryTransactionPacket;
use bedrock::protocol::v2193::types::InventorySource;
use bedrock::protocol::v2225::enums::{ContainerEnumName, ContainerType};
use mcbe_rs_types::command::{ArmorSlot, EquipTarget, StationAction};
use serde::Serialize;
use serde_json::{Value, json};
use std::collections::{BTreeMap, HashMap};
use std::time::{Duration, Instant};

pub(crate) const HOTBAR_SIZE: usize = 9;
const INVENTORY_SIZE: usize = 36;
const ARMOR_SIZE: usize = 4;

fn armor_defense_points(item_name: &str) -> u32 {
    let short = item_name.strip_prefix("minecraft:").unwrap_or(item_name);
    match short {
        "leather_helmet" | "leather_boots" | "golden_boots" | "chainmail_boots" => 1,
        "leather_leggings" | "chainmail_helmet" | "iron_helmet" | "golden_helmet" | "turtle_helmet" => 2,
        "leather_chestplate" | "diamond_helmet" | "netherite_helmet" | "diamond_boots" | "netherite_boots" | "golden_leggings" => 3,
        "chainmail_leggings" => 4,
        "chainmail_chestplate" | "golden_chestplate" | "iron_leggings" => 5,
        "iron_chestplate" | "diamond_leggings" | "netherite_leggings" => 6,
        "diamond_chestplate" | "netherite_chestplate" => 8,
        "iron_boots" => 2,
        _ => 0,
    }
}

#[derive(Clone, Debug)]
pub(crate) struct StoredIngredient {
    pub kind: StoredIngredientKind,
    pub stack_size: i32,
}

#[derive(Clone, Debug)]
pub(crate) enum StoredIngredientKind {
    Empty,
    Name { item_id: String },
    ItemTag { item_tag: String },
    Molang { tag_expression: String },
}

#[derive(Clone, Debug)]
pub(crate) struct StoredRecipe {
    pub network_id: u32,
    pub recipe_id: String,
    pub recipe_tag: String,
    pub outputs: Vec<(i32, u16, u32)>,
    pub ingredients: Vec<StoredIngredient>,
    pub wire_ingredients: Vec<bedrock::protocol::v2168::types::CraftingRecipeIngredient>,
    pub grid_size: u8,
}

pub(crate) enum PendingStackOp {
    Drop { slot: usize, count: u16, revision: u64 },
    EquipArmor { slot: usize, armor_idx: usize, revision: u64 },
    EquipOffhand { slot: usize, revision: u64 },
    SwapSlots { from: usize, to: usize, revision: u64 },
    Craft { revision: u64, destination: usize },
}

pub(crate) struct Inventory {
    names: HashMap<i16, String>,
    max_durability: HashMap<i16, i32>,
    slots: [Option<Stack>; INVENTORY_SIZE],
    armor: [Option<Stack>; ARMOR_SIZE],
    offhand: Option<Stack>,
    open_container: Option<OpenContainer>,
    armor_seen: bool,
    ready: bool,
    requests: crate::inventory_requests::InventoryRequests,
    pending_move: Option<(i32, Instant)>,
    move_snapshot: Option<PendingTransfer>,
    pending_stack_op: Option<PendingStackOp>,
    recipes: Vec<StoredRecipe>,
    inventory_revision: u64,
    content_epoch: u64,
    last_matched_response: Option<(i32, bool)>,
    expected_craft_slots: Option<Vec<(usize, u16, Option<i32>)>>,
    resync_needed: bool,
    resync_requested: bool,
    resync_attempts: u8,
    last_resync_attempt: Option<Instant>,
    pub(crate) selected: u8,
}

struct PendingTransfer {
    from: TransferSlot,
    to: TransferSlot,
    stack: Stack,
    source_remaining: u16,
    destination_total: u16,
    revision: u64,
}

impl PendingTransfer {
    fn touches_container(&self) -> bool {
        matches!(self.from, TransferSlot::Container(_)) || matches!(self.to, TransferSlot::Container(_))
    }
}

#[derive(Clone, Copy, PartialEq, Eq)]
pub(crate) enum TransferSlot {
    Inventory(usize),
    Container(usize),
    Armor(ArmorSlot),
    Offhand,
}

struct OpenContainer {
    id: ContainerID,
    kind: ContainerType,
    position: Option<[i32; 3]>,
    actor_id: i64,
    storage_name: Option<ContainerEnumName>,
    dynamic_id: Option<i32>,
    slots: Option<Vec<Stack>>,
    ui_slots: BTreeMap<usize, (Stack, ContainerEnumName)>,
    options: Option<Value>,
}

impl OpenContainer {
    fn new(id: ContainerID, kind: ContainerType, position: Option<[i32; 3]>, actor_id: i64) -> Self {
        Self {
            id, kind, position, actor_id, storage_name: None, dynamic_id: None,
            slots: None, ui_slots: BTreeMap::new(), options: None,
        }
    }

    fn clear_contents(&mut self) {
        self.slots = None;
        self.ui_slots.clear();
        self.options = None;
    }

    fn fixed_ui_slot(&self, index: usize) -> Option<ContainerEnumName> {
        use ContainerEnumName as Name;
        Some(match (&self.kind, index) {
            (ContainerType::Anvil, 1) => Name::AnvilInputContainer,
            (ContainerType::Anvil, 2) => Name::AnvilMaterialContainer,
            (ContainerType::Enchantment, 14) => Name::EnchantingInputContainer,
            (ContainerType::Enchantment, 15) => Name::EnchantingMaterialContainer,
            (ContainerType::Grindstone, 16) => Name::GrindstoneInputContainer,
            (ContainerType::Grindstone, 17) => Name::GrindstoneAdditionalContainer,
            (ContainerType::Trade, 4) => if self.options.as_ref().is_some_and(|options| options["new_ui"] == false) {
                Name::TradeIngredient1Container
            } else {
                Name::Trade2Ingredient1Container
            },
            (ContainerType::Trade, 5) => if self.options.as_ref().is_some_and(|options| options["new_ui"] == false) {
                Name::TradeIngredient2Container
            } else {
                Name::Trade2Ingredient2Container
            },
            _ => return None,
        })
    }
}

impl Default for Inventory {
    fn default() -> Self {
        Self {
            names: HashMap::new(),
            max_durability: HashMap::new(),
            slots: std::array::from_fn(|_| None),
            armor: std::array::from_fn(|_| None),
            offhand: None,
            open_container: None,
            armor_seen: false,
            ready: false,
            requests: Default::default(),
            pending_move: None,
            move_snapshot: None,
            pending_stack_op: None,
            recipes: Vec::new(),
            inventory_revision: 0,
            content_epoch: 0,
            last_matched_response: None,
            expected_craft_slots: None,
            resync_needed: false,
            resync_requested: false,
            resync_attempts: 0,
            last_resync_attempt: None,
            selected: 0,
        }
    }
}

#[derive(Serialize)]
pub struct InventorySnapshot<'a> {
    selected: u8,
    slots: Vec<Option<ItemSnapshot<'a>>>,
}

#[derive(Serialize)]
struct ItemSnapshot<'a> {
    runtime_id: i16,
    name: Option<&'a str>,
    block_name: Option<&'static str>,
    count: u16,
}

impl Inventory {
    pub(crate) fn observe(&mut self, packet: &Protocol, local_id: Option<u64>) {
        match packet {
            Protocol::StartGamePacket(_) => {
                self.reset_world();
            }
            Protocol::ChangeDimensionPacket(_) => {
                if let Some(id) = self.open_container.as_ref().map(|container| container.id) {
                    self.container_closed(id);
                }
            }
            Protocol::ItemStackResponsePacket(packet) => {
                for response in &packet.responses {
                    if self.requests.response(response.client_request_id) {
                        self.pending_move = None;
                        let touches_container = self.move_snapshot.as_ref().is_some_and(PendingTransfer::touches_container);
                        let applied = if self.move_snapshot.is_some() {
                            self.apply_move_response(response)
                        } else if let Some(op) = self.pending_stack_op.take() {
                            if let PendingStackOp::Craft { destination, .. } = &op {
                                self.expected_craft_slots = Self::craft_response_slots(response, *destination);
                            }
                            self.apply_stack_op_response(op, response)
                        } else {
                            false
                        };
                        self.last_matched_response = Some((
                            response.client_request_id,
                            matches!(
                                &response.result,
                                bedrock::protocol::v2168::enums::ItemStackNetResult::Success
                            ),
                        ));
                        if touches_container && !applied
                            && let Some(container) = &mut self.open_container
                        {
                            container.clear_contents();
                        }
                        // After a timeout, an in-flight resync may still
                        // deliver an older snapshot. Keep the guard in that
                        // case even if the late response matches.
                        if applied && !self.resync_needed && !self.resync_requested
                            && self.requests.reconciled()
                        {
                            self.resync_needed = false;
                            self.resync_attempts = 0;
                            self.last_resync_attempt = None;
                            continue;
                        }
                        // A late response must not reset the retry budget
                        // already spent after the request timed out.
                        if !self.resync_needed {
                            self.resync_attempts = 0;
                            self.last_resync_attempt = None;
                        }
                        self.resync_needed = true;
                    }
                }
            }
            Protocol::ItemComponentPacket(packet) => {
                self.names.extend(packet.items.iter().map(|item| {
                    (item.runtime_id, item.component_item_name.clone())
                }));
                for item in &packet.items {
                    let durability = item.component_data.as_compound().and_then(|root| {
                        let (_, components) = root.iter().find(|(key, _)| key.as_slice() == b"components")?;
                        let (_, durability) = components.as_compound()?.iter().find(|(key, _)| {
                            key.as_slice() == b"minecraft:durability"
                        })?;
                        let (_, max) = durability.as_compound()?.iter().find(|(key, _)| key.as_slice() == b"max_durability")?;
                        max.as_int().copied().filter(|max| *max > 0)
                    });
                    if let Some(durability) = durability {
                        self.max_durability.insert(item.runtime_id, durability);
                    } else {
                        self.max_durability.remove(&item.runtime_id);
                    }
                }
            }
            Protocol::CraftingDataPacket(packet) => {
                if packet.clear_recipes {
                    self.recipes.clear();
                }
                for recipe in &packet.shaped_recipes {
                    self.recipes.push(StoredRecipe {
                        network_id: recipe.network_id,
                        recipe_id: recipe.recipe_unique_id.clone(),
                        recipe_tag: recipe.recipe_tag.clone(),
                        wire_ingredients: recipe.ingredients.clone(),
                        grid_size: if recipe.width > 2 || recipe.height > 2 { 3 } else { 2 },
                        outputs: recipe
                            .production_list
                            .iter()
                            .map(|out| (out.id, out.stack_size, out.aux_value))
                            .collect(),
                        ingredients: recipe
                            .ingredients
                            .iter()
                            .filter(|ing| ing.stack_size > 0)
                            .map(convert_crafting_ingredient)
                            .collect(),
                    });
                }
                for recipe in packet
                    .shapeless_recipes
                    .iter()
                    .chain(packet.user_data_shapeless_recipes.iter())
                {
                    self.recipes.push(StoredRecipe {
                        network_id: recipe.network_id,
                        recipe_id: recipe.recipe_unique_id.clone(),
                        recipe_tag: recipe.recipe_tag.clone(),
                        wire_ingredients: recipe.ingredient_list.clone(),
                        grid_size: if recipe.ingredient_list.len() > 4 { 3 } else { 2 },
                        outputs: recipe
                            .production_list
                            .iter()
                            .map(|out| (out.id, out.stack_size, out.aux_value))
                            .collect(),
                        ingredients: recipe
                            .ingredient_list
                            .iter()
                            .filter(|ing| ing.stack_size > 0)
                            .map(convert_crafting_ingredient)
                            .collect(),
                    });
                }
            }
            Protocol::InventoryContentPacket(packet) if packet.inventory_id == 0 => {
                self.replace(&packet.slots);
            }
            Protocol::InventoryContentPacket(packet) if packet.inventory_id == 119 => {
                self.set_offhand(packet.slots.first());
            }
            Protocol::InventoryContentPacket(packet) if packet.inventory_id == 120 => {
                self.replace_armor(&packet.slots);
            }
            Protocol::InventorySlotPacket(packet) if packet.container_id == 0 => {
                self.set_slot(packet.slot as usize, &packet.item);
            }
            Protocol::InventorySlotPacket(packet) if packet.container_id == 119 => {
                self.set_offhand(Some(&packet.item));
            }
            Protocol::InventorySlotPacket(packet) if packet.container_id == 120 => {
                self.set_armor_slot(packet.slot as usize, &packet.item);
            }
            Protocol::ContainerOpenPacket(packet) => {
                self.inventory_revision = self.inventory_revision.wrapping_add(1);
                self.open_container = Some(OpenContainer::new(
                    packet.container_id,
                    packet.container_type.clone(),
                    Some([packet.position.x, packet.position.y, packet.position.z]),
                    packet.target_actor_id.0,
                ));
            }
            Protocol::ContainerClosePacket(packet) => self.container_closed(packet.container_id),
            Protocol::UpdateTradePacket(packet) if matches!(packet.container_type, ContainerType::Trade) => {
                if !self.open_container.as_ref().is_some_and(|container| container.id == packet.container_id
                    && matches!(container.kind, ContainerType::Trade))
                {
                    self.inventory_revision = self.inventory_revision.wrapping_add(1);
                    self.open_container = Some(OpenContainer::new(
                        packet.container_id, packet.container_type.clone(), None, packet.target_actor_id.0,
                    ));
                }
                if let Some(container) = &mut self.open_container {
                    let recipes = packet.data_tags.get("Recipes").and_then(|value| value.as_list())
                        .and_then(|list| list.as_compound()).into_iter().flatten();
                    let offers: Vec<_> = recipes.take(256).filter_map(|recipe| {
                        let get = |name: &[u8]| recipe.iter().find(|(key, _)| key.as_slice() == name).map(|(_, value)| value);
                        let id = get(b"netId")?.as_int()?;
                        let item = |name: &[u8]| {
                            let fields = get(name)?.as_compound()?;
                            let identifier = fields.iter().find(|(key, _)| key.as_slice() == b"Name")?.1.as_string()?;
                            let count = fields.iter().find(|(key, _)| key.as_slice() == b"Count")?.1.as_byte()?;
                            Some(json!({"name": String::from_utf8_lossy(identifier.as_slice()), "count": count}))
                        };
                        Some(json!({
                            "id": id,
                            "buy_a": item(b"buyA"),
                            "buy_b": item(b"buyB"),
                            "sell": item(b"sell"),
                            "uses": get(b"uses").and_then(|value| value.as_int()),
                            "max_uses": get(b"maxUses").and_then(|value| value.as_int()),
                        }))
                    }).collect();
                    container.options = Some(json!({
                        "title": packet.display_name,
                        "tier": packet.trade_tier,
                        "new_ui": packet.use_new_trade_ui,
                        "offers": offers,
                    }));
                }
            }
            Protocol::PlayerEnchantOptionsPacket(packet) => {
                if let Some(container) = &mut self.open_container && matches!(container.kind, ContainerType::Enchantment) {
                    container.options = Some(json!(packet.options.iter().take(64).map(|entry| json!({
                        "id": entry.enchant_net_id,
                        "name": entry.enchant_name,
                        "cost": entry.cost,
                        "enchantments": entry.enchants.enchants_for_given_activation.iter().map(|enchantment| json!({
                            "type": format!("{:?}", enchantment.enchant_type),
                            "level": enchantment.enchant_level,
                        })).collect::<Vec<_>>(),
                    })).collect::<Vec<_>>()));
                }
            }
            Protocol::InventoryContentPacket(packet) => {
                if let Some(container) = &mut self.open_container
                    && u32::try_from(container.id.0).ok() == Some(packet.inventory_id)
                {
                    container.slots = (packet.slots.len() <= 256).then(|| packet.slots.clone());
                    container.storage_name = Some(packet.container_name_data.container.clone());
                    container.dynamic_id = packet.container_name_data.dynamic_id;
                    self.inventory_revision = self.inventory_revision.wrapping_add(1);
                }
            }
            Protocol::InventorySlotPacket(packet) => {
                if let Some(container) = &mut self.open_container {
                    let window_id = u32::try_from(container.id.0).ok();
                    let index = packet.slot as usize;
                    if window_id == Some(packet.container_id)
                        && let Some(slot) = container.slots.as_mut().and_then(|slots| slots.get_mut(index))
                    {
                        *slot = packet.item.clone();
                        self.inventory_revision = self.inventory_revision.wrapping_add(1);
                    } else if (window_id == Some(packet.container_id) || packet.container_id == 124) && index <= 127 {
                        let name = match &packet.container_name_data {
                            Some(name) if name.dynamic_id.is_none() && Self::known_station_slot(&container.kind, &name.container) => {
                                Some(name.container.clone())
                            }
                            Some(_) => None,
                            None => container.fixed_ui_slot(index),
                        };
                        if let Some(name) = name {
                            container.ui_slots.insert(index, (packet.item.clone(), name));
                            self.inventory_revision = self.inventory_revision.wrapping_add(1);
                        }
                    }
                }
            }
            Protocol::InventoryTransactionPacket(packet)
                if matches!(&packet.data, InventoryTransactionData::Normal) =>
            {
                for action in &packet.actions {
                    if action.source.source_type == InventorySourceKind::Container
                        && action.source.container_id == Some(0)
                    {
                        let slot = action.slot as usize;
                        if self.ready && self.requests.is_ready()
                            && let Some(current) = self.slots.get(slot)
                            && !same_stack(current.as_ref(), &action.from_item_descriptor)
                            && !same_stack(current.as_ref(), &action.to_item_descriptor)
                        {
                            // One changed slot is insufficient to repair an
                            // unknown divergence in the rest of the inventory.
                            self.ready = false;
                            self.resync_needed = true;
                        }
                        self.set_slot(action.slot as usize, &action.to_item_descriptor);
                    }
                }
            }
            Protocol::PlayerHotbarPacket(packet)
                if packet.container_id == ContainerID::INVENTORY && packet.should_select_slot =>
            {
                self.select(packet.selected_slot);
            }
            Protocol::MobEquipmentPacket(packet) if Some(packet.target_runtime_id.0) == local_id => {
                if packet.container_id == ContainerID::INVENTORY {
                    if let Ok(slot) = usize::try_from(packet.slot) {
                        self.set_slot(slot, &packet.item);
                    }
                    if let Ok(slot) = u32::try_from(packet.selected_slot) {
                        self.select(slot);
                    }
                } else if packet.container_id == ContainerID::OFFHAND {
                    self.set_offhand(Some(&packet.item));
                }
            }
            _ => {}
        }
    }

    fn reset_world(&mut self) {
        let mut requests = std::mem::take(&mut self.requests);
        requests.world_reset();
        // A world reset is not an acknowledgement of an earlier resend.
        let resync_requested = self.resync_requested;
        *self = Self::default();
        self.requests = requests;
        self.resync_requested = resync_requested;
    }

    fn replace(&mut self, stacks: &[Stack]) {
        // Some servers send an empty list rather than 36 explicit empty stacks.
        self.content_epoch = self.content_epoch.wrapping_add(1);
        self.inventory_revision = self.inventory_revision.wrapping_add(1);
        self.ready = true;
        if self.expected_craft_slots.as_ref().is_some_and(|changes| changes.iter().all(|&(index, count, net_id)| {
            match stacks.get(index) {
                Some(stack) if stack.id != 0 && stack.stack_size != 0 => stack.stack_size == count && stack.net_id == net_id,
                _ => count == 0 && net_id.is_none(),
            }
        })) && self.requests.reconciled() {
            self.expected_craft_slots = None;
            self.resync_requested = false;
        }
        // A content packet can arrive before a request's response or before
        // the mismatch request was sent. It is not an acknowledgement.
        if self.requests.is_ready() {
            self.resync_needed = false;
            self.resync_attempts = 0;
            self.last_resync_attempt = None;
        }
        self.slots.fill(None);
        for (slot, stack) in stacks.iter().take(INVENTORY_SIZE).enumerate() {
            self.set_slot(slot, stack);
        }
    }

    fn craft_response_slots(
        response: &bedrock::protocol::v2193::types::ItemStackResponseInfo<Protocol>,
        destination: usize,
    ) -> Option<Vec<(usize, u16, Option<i32>)>> {
        use bedrock::protocol::v2168::enums::ItemStackNetResult;
        if !matches!(response.result, ItemStackNetResult::Success) {
            return None;
        }
        let mut changes = Vec::new();
        for container in response.containers.as_ref()? {
            if !matches!(container.container_name.container, ContainerEnumName::CombinedHotbarAndInventoryContainer)
                || container.container_name.dynamic_id.is_some()
            {
                continue;
            }
            for slot in &container.slots {
                let index = usize::try_from(slot.slot).ok().filter(|&i| i < INVENTORY_SIZE)?;
                let count = u16::try_from(slot.amount).ok()?;
                if slot.slot != slot.requested_slot || changes.iter().any(|&(seen, _, _)| index == seen)
                    || (count == 0 && slot.item_stack_net_id.is_some())
                    || (count > 0 && slot.item_stack_net_id.is_none_or(|id| id <= 0))
                {
                    return None;
                }
                changes.push((index, count, slot.item_stack_net_id));
            }
        }
        // Require at least one positive server-issued ID from the completed
        // operation. A subsequent snapshot must agree with every listed slot.
        changes.iter().any(|&(index, count, _)| index == destination && count > 0).then_some(changes)
    }

    /// Permit at most three automatic requests, separated by five seconds.
    pub(crate) fn take_resync_attempt(&mut self, now: Instant) -> bool {
        if !self.resync_needed || self.resync_attempts >= 3
            || self.last_resync_attempt.is_some_and(|last| {
                now.checked_duration_since(last).unwrap_or_default() < Duration::from_secs(5)
            })
        {
            return false;
        }
        self.resync_attempts += 1;
        self.last_resync_attempt = Some(now);
        true
    }

    fn set_slot(&mut self, slot: usize, stack: &Stack) {
        if let Some(dst) = self.slots.get_mut(slot) {
            *dst = (stack.id != 0 && stack.stack_size != 0).then(|| stack.clone());
            self.inventory_revision = self.inventory_revision.wrapping_add(1);
        }
    }

    fn replace_armor(&mut self, stacks: &[Stack]) {
        self.armor_seen = true;
        self.armor.fill(None);
        for (slot, stack) in stacks.iter().take(ARMOR_SIZE).enumerate() {
            self.set_armor_slot(slot, stack);
        }
    }

    fn set_armor_slot(&mut self, slot: usize, stack: &Stack) {
        self.armor_seen = true;
        if let Some(dst) = self.armor.get_mut(slot) {
            *dst = (stack.id != 0 && stack.stack_size != 0).then(|| stack.clone());
            self.inventory_revision = self.inventory_revision.wrapping_add(1);
        }
    }

    fn set_offhand(&mut self, stack: Option<&Stack>) {
        self.offhand = stack.filter(|s| s.id != 0 && s.stack_size != 0).cloned();
        self.inventory_revision = self.inventory_revision.wrapping_add(1);
    }

    pub(crate) fn armor_points(&self) -> Option<u32> {
        if !self.armor_seen {
            return None;
        }
        let points: u32 = self
            .armor
            .iter()
            .filter_map(|slot| slot.as_ref())
            .filter_map(|stack| self.names.get(&stack.id))
            .map(|name| armor_defense_points(name))
            .sum();
        Some(points.min(20))
    }

    fn select(&mut self, slot: u32) {
        if slot < HOTBAR_SIZE as u32 {
            self.selected = slot as u8;
        }
    }

    /// Prepare, but do not send or reserve an ID for, a slot transfer.
    fn prepare_transfer(
        &self,
        from: TransferSlot,
        to: TransferSlot,
        count: Option<u8>,
    ) -> Option<(bedrock::protocol::v2225::enums::ItemStackRequestActionType<Protocol>, PendingTransfer)> {
        use bedrock::protocol::v2168::types::ItemStackRequestSlotInfo;
        use bedrock::protocol::v729::types::FullContainerName;
        use bedrock::protocol::v2225::enums::ItemStackRequestActionType;

        if !self.ready || !self.requests.is_ready() || self.resync_requested || from == to {
            return None;
        }
        let stack = self.transfer_stack(from)??;
        let destination = self.transfer_stack(to)?;
        let (destination_id, destination_size) = match (destination, count) {
            (None, _) => (0, 0),
            (Some(other), Some(_))
                if other.id == stack.id && other.aux_value == stack.aux_value
                    && other.block_runtime_id == stack.block_runtime_id
                    && other.user_data_buffer == stack.user_data_buffer =>
            {
                (other.net_id.filter(|id| *id > 0)?, other.stack_size)
            }
            _ => return None,
        };
        let net_id = stack.net_id.filter(|id| *id > 0)?;
        let count = count.map(u16::from).unwrap_or(stack.stack_size);
        let source_remaining = stack.stack_size.checked_sub(count)?;
        let destination_total = destination_size.checked_add(count)?;
        let amount = i8::try_from(count).ok().filter(|n| *n > 0)?;
        // The server validates the item's own maximum stack size.
        i8::try_from(source_remaining).ok()?;
        i8::try_from(destination_total).ok()?;
        let slot = |endpoint, raw_id| {
            let (container, slot) = self.transfer_slot_address(endpoint)?;
            Some(ItemStackRequestSlotInfo {
                container_name: FullContainerName { container, dynamic_id: None },
                slot,
                raw_id,
            })
        };
        if self.transfer_slot_address(to).is_some_and(|(container, _)| {
            matches!(container, ContainerEnumName::FurnaceResultContainer)
        }) {
            return None;
        }
        let action = ItemStackRequestActionType::Place {
            amount,
            source: slot(from, net_id)?,
            destination: slot(to, destination_id)?,
        };
        Some((action, PendingTransfer {
            from, to, stack: stack.clone(), source_remaining, destination_total,
            revision: self.inventory_revision,
        }))
    }

    fn transfer_stack(&self, slot: TransferSlot) -> Option<Option<&Stack>> {
        Some(match slot {
            TransferSlot::Inventory(index) => self.slots.get(index)?.as_ref(),
            TransferSlot::Armor(slot) => self.armor[slot.index()].as_ref(),
            TransferSlot::Offhand => self.offhand.as_ref(),
            TransferSlot::Container(index) => {
                let window = self.open_container.as_ref()?;
                match window.ui_slots.get(&index).map(|(stack, _)| stack)
                    .or_else(|| window.slots.as_ref()?.get(index))
                {
                    Some(stack) => (stack.id != 0 && stack.stack_size != 0).then_some(stack),
                    // Fixed workstation cells may start empty without a content packet.
                    // The server must verify the empty network ID on the transfer.
                    None if window.fixed_ui_slot(index).is_some() => None,
                    None => return None,
                }
            }
        })
    }

    fn transfer_slot_address(&self, slot: TransferSlot) -> Option<(ContainerEnumName, i8)> {
        use ContainerEnumName as Name;
        let (container, index) = match slot {
            TransferSlot::Inventory(index) => (Name::CombinedHotbarAndInventoryContainer, index),
            TransferSlot::Armor(slot) => (Name::ArmorContainer, slot.index()),
            TransferSlot::Offhand => (Name::OffhandContainer, 1),
            TransferSlot::Container(index) => {
                let window = self.open_container.as_ref()?;
                if let Some((_, name)) = window.ui_slots.get(&index) {
                    return Some((name.clone(), i8::try_from(index).ok()?));
                }
                if let Some(name) = window.fixed_ui_slot(index) {
                    return Some((name, i8::try_from(index).ok()?));
                }
                if window.dynamic_id.is_some() {
                    return None;
                }
                let name = match (&window.kind, index) {
                    (ContainerType::Container, _) => {
                        if matches!(window.storage_name, Some(Name::BarrelContainer)) {
                            Name::BarrelContainer
                        } else if matches!(window.storage_name, Some(Name::ShulkerBoxContainer)) {
                            Name::ShulkerBoxContainer
                        } else {
                            Name::LevelEntityContainer
                        }
                    }
                    (ContainerType::Dispenser | ContainerType::Dropper | ContainerType::Hopper, _) => Name::LevelEntityContainer,
                    (ContainerType::Furnace, 0) => Name::FurnaceIngredientContainer,
                    (ContainerType::BlastFurnace, 0) => Name::BlastFurnaceIngredientContainer,
                    (ContainerType::Smoker, 0) => Name::SmokerIngredientContainer,
                    (ContainerType::Furnace | ContainerType::BlastFurnace | ContainerType::Smoker, 1) => Name::FurnaceFuelContainer,
                    (ContainerType::Furnace | ContainerType::BlastFurnace | ContainerType::Smoker, 2) => Name::FurnaceResultContainer,
                    (ContainerType::BrewingStand, 0) => Name::BrewingStandInputContainer,
                    (ContainerType::BrewingStand, 1..=3) => Name::BrewingStandResultContainer,
                    (ContainerType::BrewingStand, 4) => Name::BrewingStandFuelContainer,
                    _ => return None,
                };
                (name, index)
            }
        };
        Some((container, i8::try_from(index).ok()?))
    }

    fn known_station_slot(kind: &ContainerType, name: &ContainerEnumName) -> bool {
        use ContainerEnumName as Name;
        matches!((kind, name),
            (ContainerType::Workbench, Name::CraftingInputContainer)
            | (ContainerType::BrewingStand, Name::BrewingStandInputContainer | Name::BrewingStandFuelContainer | Name::BrewingStandResultContainer)
            | (ContainerType::Anvil, Name::AnvilInputContainer | Name::AnvilMaterialContainer)
            | (ContainerType::Enchantment, Name::EnchantingInputContainer | Name::EnchantingMaterialContainer)
            | (ContainerType::Grindstone, Name::GrindstoneInputContainer | Name::GrindstoneAdditionalContainer)
            | (ContainerType::Trade, Name::TradeIngredient1Container | Name::TradeIngredient2Container
                | Name::Trade2Ingredient1Container | Name::Trade2Ingredient2Container)
        )
    }

    fn set_transfer_slot(&mut self, slot: TransferSlot, stack: &Stack) {
        match slot {
            TransferSlot::Inventory(index) => self.set_slot(index, stack),
            TransferSlot::Armor(slot) => self.set_armor_slot(slot.index(), stack),
            TransferSlot::Offhand => self.set_offhand(Some(stack)),
            TransferSlot::Container(index) => {
                if let Some(window) = &mut self.open_container {
                    if let Some((old, _)) = window.ui_slots.get_mut(&index) {
                        *old = stack.clone();
                    } else if let Some(name) = window.fixed_ui_slot(index) {
                        window.ui_slots.insert(index, (stack.clone(), name));
                    } else if let Some(old) = window.slots.as_mut().and_then(|slots| slots.get_mut(index)) {
                        *old = stack.clone();
                    }
                    self.inventory_revision = self.inventory_revision.wrapping_add(1);
                }
            }
        }
    }

    #[cfg(test)]
    fn prepare_move_to_empty(
        &self,
        from: usize,
        to: usize,
    ) -> Option<bedrock::protocol::v2225::enums::ItemStackRequestActionType<Protocol>> {
        self.prepare_transfer(TransferSlot::Inventory(from), TransferSlot::Inventory(to), None)
            .map(|(action, _)| action)
    }

    /// Reserve the request before exposing the packet, so cancellation or an
    /// uncertain send cannot leave the inventory available for further use.
    #[cfg(test)]
    fn begin_move_to_empty(&mut self, from: usize, to: usize) -> Option<(i32, Protocol)> {
        self.begin_transfer(TransferSlot::Inventory(from), TransferSlot::Inventory(to), None)
    }

    pub(crate) fn begin_transfer(
        &mut self, from: TransferSlot, to: TransferSlot, count: Option<u8>,
    ) -> Option<(i32, Protocol)> {
        use bedrock::protocol::v662::enums::TextProcessingEventOrigin;
        use bedrock::protocol::v662::packets::{ItemStackRequestPacket, RequestsEntry};

        let (action, snapshot) = self.prepare_transfer(from, to, count)?;
        let id = self.requests.reserve().ok()?;
        self.pending_move = Some((id, Instant::now()));
        self.move_snapshot = Some(snapshot);
        let packet = Protocol::ItemStackRequestPacket(Box::new(ItemStackRequestPacket {
            requests: vec![RequestsEntry {
                client_request_id: id,
                actions: vec![action],
                strings_to_filter: Vec::new(),
                strings_to_filter_origin: TextProcessingEventOrigin::Unknown,
            }],
        }));
        Some((id, packet))
    }

    /// Apply only the exact transfer described by our saved request.
    /// Returns true only if the entire predicted transfer was confirmed.
    fn apply_move_response(
        &mut self,
        response: &bedrock::protocol::v2193::types::ItemStackResponseInfo<Protocol>,
    ) -> bool {
        use bedrock::protocol::v2168::enums::ItemStackNetResult;
        let Some(PendingTransfer { from, to, mut stack, source_remaining, destination_total, revision }) =
            self.move_snapshot.take() else { return false };
        if !matches!(response.result, ItemStackNetResult::Success)
            || revision != self.inventory_revision
        {
            return false;
        }
        let Some(containers) = &response.containers else { return false };
        let Some((source_container, source_index)) = self.transfer_slot_address(from) else { return false };
        let Some((dest_container, dest_index)) = self.transfer_slot_address(to) else { return false };
        let mut source = None;
        let mut destination = None;
        for container in containers {
            if container.container_name.dynamic_id.is_some() {
                return false;
            }
            let container_kind = std::mem::discriminant(&container.container_name.container);
            for slot in &container.slots {
                if slot.slot == source_index && container_kind == std::mem::discriminant(&source_container)
                    && source.is_none()
                {
                    source = Some(slot);
                } else if slot.slot == dest_index && container_kind == std::mem::discriminant(&dest_container)
                    && destination.is_none()
                {
                    destination = Some(slot);
                } else {
                    return false;
                }
            }
        }
        let (Some(source), Some(destination)) = (source, destination) else { return false };
        let valid = |slot: &bedrock::protocol::v2193::types::ItemStackResponseSlotInfo<Protocol>, expected| {
            slot.requested_slot == slot.slot
                && u16::try_from(slot.amount).ok() == Some(expected)
                && if expected == 0 {
                    slot.item_stack_net_id.is_none()
                } else {
                    slot.item_stack_net_id.is_some_and(|id| id > 0)
                        && slot.custom_name.unredacted.is_empty()
                        && slot.custom_name.redacted.is_none()
                        && slot.durability_correction == 0
                }
        };
        if !valid(source, source_remaining) || !valid(destination, destination_total) {
            return false;
        }
        if source_remaining == 0 {
            self.set_transfer_slot(from, &empty_stack());
        } else {
            stack.stack_size = source_remaining;
            stack.net_id = source.item_stack_net_id;
            self.set_transfer_slot(from, &stack);
        }
        stack.stack_size = destination_total;
        stack.net_id = destination.item_stack_net_id;
        self.set_transfer_slot(to, &stack);
        true
    }

    fn apply_stack_op_response(
        &mut self,
        op: PendingStackOp,
        response: &bedrock::protocol::v2193::types::ItemStackResponseInfo<Protocol>,
    ) -> bool {
        use bedrock::protocol::v2168::enums::ItemStackNetResult;
        use bedrock::protocol::v2225::enums::ContainerEnumName;

        let revision = match &op {
            PendingStackOp::Drop { revision, .. }
            | PendingStackOp::EquipArmor { revision, .. }
            | PendingStackOp::EquipOffhand { revision, .. }
            | PendingStackOp::SwapSlots { revision, .. }
            | PendingStackOp::Craft { revision, .. } => *revision,
        };
        if !matches!(response.result, ItemStackNetResult::Success)
            || revision != self.inventory_revision
        {
            return false;
        }
        match op {
            PendingStackOp::Drop { slot, count, .. } => {
                let Some(Some(mut stack)) = self.slots.get(slot).cloned() else { return false; };
                let Some(remaining) = stack.stack_size.checked_sub(count) else { return false; };
                let Some(containers) = &response.containers else { return false; };
                let [container] = containers.as_slice() else { return false; };
                let [change] = container.slots.as_slice() else { return false; };
                if !matches!(container.container_name.container, ContainerEnumName::CombinedHotbarAndInventoryContainer)
                    || container.container_name.dynamic_id.is_some()
                    || usize::try_from(change.slot).ok() != Some(slot)
                    || change.requested_slot != change.slot
                    || u16::try_from(change.amount).ok() != Some(remaining)
                    || !change.custom_name.unredacted.is_empty()
                    || change.custom_name.redacted.is_some()
                    || change.durability_correction != 0
                    || if remaining == 0 {
                        change.item_stack_net_id.is_some()
                    } else {
                        change.item_stack_net_id.is_none_or(|id| id <= 0)
                    }
                {
                    return false;
                }
                stack.stack_size = remaining;
                stack.net_id = change.item_stack_net_id;
                self.set_slot(slot, &stack);
                true
            }
            PendingStackOp::EquipArmor { slot, armor_idx, .. } => {
                let Some(mut armor_item) = self.slots.get(slot).and_then(Clone::clone) else {
                    return false;
                };
                let prev_armor = self.armor.get(armor_idx).and_then(Clone::clone);
                if let Some(containers) = &response.containers {
                    for c in containers {
                        match c.container_name.container {
                            ContainerEnumName::ArmorContainer => {
                                if let Some(dst) = c.slots.iter().find(|s| usize::try_from(s.slot).ok() == Some(armor_idx))
                                    && dst.amount > 0
                                {
                                    armor_item.net_id = dst.item_stack_net_id;
                                }
                            }
                            ContainerEnumName::CombinedHotbarAndInventoryContainer => {
                                if let Some(src) = c.slots.iter().find(|s| usize::try_from(s.slot).ok() == Some(slot)) {
                                    if src.amount == 0 {
                                        self.set_slot(slot, &empty_stack());
                                    } else if let Some(mut swapped) = prev_armor.clone() {
                                        swapped.stack_size = u16::try_from(src.amount).unwrap_or(0);
                                        swapped.net_id = src.item_stack_net_id;
                                        self.set_slot(slot, &swapped);
                                    }
                                }
                            }
                            _ => {}
                        }
                    }
                }
                self.set_armor_slot(armor_idx, &armor_item);
                true
            }
            PendingStackOp::EquipOffhand { slot, .. } => {
                let Some(mut item) = self.slots.get(slot).and_then(Clone::clone) else {
                    return false;
                };
                let prev_offhand = self.offhand.clone();
                if let Some(containers) = &response.containers {
                    for c in containers {
                        match c.container_name.container {
                            ContainerEnumName::OffhandContainer => {
                                if let Some(dst) = c.slots.first()
                                    && dst.amount > 0
                                {
                                    item.net_id = dst.item_stack_net_id;
                                }
                            }
                            ContainerEnumName::CombinedHotbarAndInventoryContainer => {
                                if let Some(src) = c.slots.iter().find(|s| usize::try_from(s.slot).ok() == Some(slot)) {
                                    if src.amount == 0 {
                                        self.set_slot(slot, &empty_stack());
                                    } else if let Some(mut swapped) = prev_offhand.clone() {
                                        swapped.stack_size = u16::try_from(src.amount).unwrap_or(0);
                                        swapped.net_id = src.item_stack_net_id;
                                        self.set_slot(slot, &swapped);
                                    }
                                }
                            }
                            _ => {}
                        }
                    }
                }
                self.set_offhand(Some(&item));
                true
            }
            PendingStackOp::SwapSlots { from, to, .. } => {
                let Some(mut src_item) = self.slots.get(from).and_then(Clone::clone) else {
                    return false;
                };
                let prev_dst = self.slots.get(to).and_then(Clone::clone);
                if let Some(containers) = &response.containers {
                    for c in containers {
                        if matches!(c.container_name.container, ContainerEnumName::CombinedHotbarAndInventoryContainer) {
                            if let Some(d) = c.slots.iter().find(|s| usize::try_from(s.slot).ok() == Some(to))
                                && d.amount > 0
                            {
                                src_item.net_id = d.item_stack_net_id;
                            }
                            if let Some(s) = c.slots.iter().find(|s| usize::try_from(s.slot).ok() == Some(from)) {
                                if s.amount == 0 {
                                    self.set_slot(from, &empty_stack());
                                } else if let Some(mut swapped) = prev_dst.clone() {
                                    swapped.stack_size = u16::try_from(s.amount).unwrap_or(0);
                                    swapped.net_id = s.item_stack_net_id;
                                    self.set_slot(from, &swapped);
                                }
                            }
                        }
                    }
                }
                self.set_slot(to, &src_item);
                true
            }
            PendingStackOp::Craft { .. } => {
                // Server confirms crafted output container + consumed slots; request resync if uncertain.
                false
            }
        }
    }

    pub(crate) fn content_epoch(&self) -> u64 {
        self.content_epoch
    }

    pub(crate) fn is_ready(&self) -> bool {
        self.ready && self.requests.is_ready()
    }

    pub(crate) fn find_item_slot(&self, query: &str) -> Option<usize> {
        let norm = normalize_item_name(query);
        self.slots.iter().enumerate().find_map(|(idx, slot)| {
            let st = slot.as_ref()?;
            let name = self.names.get(&st.id)?;
            (normalize_item_name(name) == norm).then_some(idx)
        })
    }

    pub(crate) fn find_consumable_slot(&self, explicit_slot: Option<u8>, item: Option<&str>) -> Result<u8> {
        ensure!(self.ready && self.requests.is_ready(), "inventory is not ready");
        if let Some(slot) = explicit_slot {
            ensure!(usize::from(slot) < HOTBAR_SIZE, "consume slot must be in hotbar 0..8");
            let stack = self.slots[usize::from(slot)].as_ref().context("specified slot is empty")?;
            ensure!(stack.id != 0 && stack.stack_size != 0, "specified slot is empty");
            return Ok(slot);
        }
        if let Some(query) = item {
            let norm = normalize_item_name(query);
            let slot = (0..HOTBAR_SIZE)
                .find(|&idx| {
                    self.slots[idx]
                        .as_ref()
                        .and_then(|s| self.names.get(&s.id))
                        .is_some_and(|n| normalize_item_name(n) == norm)
                })
                .context("requested consumable not found in hotbar 0..8")?;
            return Ok(slot as u8);
        }
        // Automatically pick best food/consumable currently in hotbar 0..8.
        let slot = (0..HOTBAR_SIZE)
            .find(|&idx| {
                self.slots[idx]
                    .as_ref()
                    .and_then(|s| self.names.get(&s.id))
                    .is_some_and(|n| is_consumable_item_name(n))
            })
            .context("no edible food or consumable found in hotbar 0..8")?;
        Ok(slot as u8)
    }

    pub(crate) fn item_name(&self, id: i16) -> Option<&str> {
        self.names.get(&id).map(String::as_str)
    }

    pub(crate) fn best_hotbar_weapon(&self) -> Option<u8> {
        if !self.is_ready() {
            return None;
        }
        self.slots[..HOTBAR_SIZE].iter().enumerate().filter_map(|(slot, stack)| {
            let item = self.item_name(stack.as_ref()?.id)?.strip_prefix("minecraft:")?;
            let score = match item {
                "netherite_sword" => 8,
                "diamond_sword" | "netherite_axe" => 7,
                "iron_sword" | "diamond_axe" | "mace" => 6,
                "stone_sword" | "copper_sword" | "iron_axe" => 5,
                "wooden_sword" | "golden_sword" | "stone_axe" | "copper_axe" => 4,
                "wooden_axe" | "golden_axe" => 3,
                _ => return None,
            };
            Some((score, slot == usize::from(self.selected), slot as u8))
        }).max().map(|(_, _, slot)| slot)
    }

    pub(crate) fn armor_slots(&self) -> &[Option<Stack>; ARMOR_SIZE] {
        &self.armor
    }

    pub(crate) fn offhand_slot(&self) -> Option<&Stack> {
        self.offhand.as_ref()
    }

    pub(crate) fn item_json(&self, stack: &Stack) -> Value {
        json!({
            "runtime_id": stack.id,
            "name": self.names.get(&stack.id).map(String::as_str),
            "block_name": crate::registry::state(stack.block_runtime_id).map(|b| b.name.as_str()),
            "count": stack.stack_size,
            "aux_value": stack.aux_value,
            "net_id": stack.net_id
        })
    }

    pub(crate) fn item_info(&self, area: &str, slot: usize) -> Result<Value> {
        let stack = match area {
            "inventory" => self.slots.get(slot).context("slot must be in 0..35")?.as_ref(),
            "armor" => self.armor.get(slot).context("armor slot must be in 0..3")?.as_ref(),
            "offhand" if slot == 0 => self.offhand.as_ref(),
            "container" => self.transfer_stack(TransferSlot::Container(slot))
                .context("open container slot is unknown")?,
            _ => bail!("invalid inventory area or slot"),
        }.filter(|stack| stack.id != 0 && stack.stack_size != 0);
        let Some(stack) = stack else {
            return Ok(json!({"area": area, "slot": slot, "item": null}));
        };
        let mut item = self.item_json(stack);
        let nbt = crate::subchunk::decode_item_nbt(&stack.user_data_buffer);
        let (nbt, nbt_status) = match nbt {
            Ok(Some(value)) => (value, "decoded"),
            Ok(None) => (Value::Null, "absent"),
            Err(_) => (Value::Null, "unsupported"),
        };
        let max = self.max_durability.get(&stack.id).copied().map(i64::from);
        let damage = nbt.get("Damage").and_then(Value::as_i64)
            .or_else(|| max.filter(|_| nbt_status != "unsupported").map(|_| 0));
        item["damage"] = json!(damage);
        item["max_durability"] = json!(max);
        item["remaining_durability"] = json!(max.zip(damage).map(|(max, damage)| max.saturating_sub(damage).clamp(0, max)));
        item["enchantments"] = nbt.get("ench").cloned().unwrap_or(Value::Null);
        item["nbt"] = nbt;
        item["nbt_status"] = json!(nbt_status);
        item["user_data_base64"] = json!(STANDARD.encode(&stack.user_data_buffer));
        Ok(json!({"area": area, "slot": slot, "item": item}))
    }

    pub(crate) fn open_container_info(&self) -> Value {
        let Some(container) = &self.open_container else { return json!({"open": false}); };
        let slots = container.slots.as_ref().map(|stacks| {
            stacks.iter().map(|stack| {
                (stack.id != 0 && stack.stack_size != 0).then(|| self.item_json(stack))
            }).collect::<Vec<_>>()
        });
        let ui_slots: Vec<_> = container.ui_slots.iter().map(|(slot, (stack, name))| json!({
            "slot": slot,
            "container_name": format!("{name:?}"),
            "item": (stack.id != 0 && stack.stack_size != 0).then(|| self.item_json(stack)),
        })).collect();
        json!({
            "open": true,
            "id": container.id.0,
            "kind": format!("{:?}", container.kind),
            "position": container.position,
            "actor_unique_id": container.actor_id.to_string(),
            "transfer_pending": self.move_snapshot.as_ref().is_some_and(PendingTransfer::touches_container),
            "slots": slots,
            "ui_slots": ui_slots,
            "options": container.options,
        })
    }

    pub(crate) fn container_close_packet(&self) -> Option<(ContainerID, Protocol)> {
        let container = self.open_container.as_ref()?;
        Some((container.id, Protocol::ContainerClosePacket(Box::new(
            bedrock::protocol::v685::packets::ContainerClosePacket {
                container_id: container.id,
                container_type: container.kind.clone(),
                server_initiated_close: false,
            },
        ))))
    }

    pub(crate) fn container_closed(&mut self, id: ContainerID) {
        if self.open_container.as_ref().is_some_and(|container| container.id == id) {
            self.open_container = None;
            self.inventory_revision = self.inventory_revision.wrapping_add(1);
        }
    }

    pub(crate) fn sync_state_json(&self) -> Value {
        json!({
            "ready": self.ready,
            "requests_ready": self.requests.is_ready(),
            "resync_needed": self.resync_needed,
            "resync_requested": self.resync_requested,
            "last_matched_response": self.last_matched_response,
        })
    }

    pub(crate) fn last_response(&self) -> Option<(i32, bool)> {
        self.last_matched_response
    }

    pub(crate) fn content_is_verified(&self) -> bool {
        self.is_ready() && !self.resync_requested
    }

    pub(crate) fn detailed_snapshot(&self) -> Value {
        let slots: Vec<Value> = self
            .slots
            .iter()
            .enumerate()
            .filter_map(|(idx, item)| {
                item.as_ref().map(|stack| {
                    let mut entry = self.item_json(stack);
                    entry["slot"] = json!(idx);
                    entry
                })
            })
            .collect();
        let hotbar: Vec<Value> = self.slots[..HOTBAR_SIZE]
            .iter()
            .enumerate()
            .map(|(idx, item)| json!({
                "slot": idx,
                "item": item.as_ref().map(|s| self.item_json(s)),
            }))
            .collect();
        let armor_names = ["head", "torso", "legs", "feet"];
        let armor: Vec<Value> = self
            .armor
            .iter()
            .enumerate()
            .map(|(idx, item)| json!({
                "slot": idx,
                "armor_slot": armor_names[idx],
                "item": item.as_ref().map(|s| self.item_json(s)),
            }))
            .collect();
        json!({
            "ready": self.ready && self.requests.is_ready(),
            "selected_slot": self.selected,
            "revision": self.inventory_revision,
            "content_epoch": self.content_epoch,
            "sync_state": self.sync_state_json(),
            "slots": slots,
            "hotbar": hotbar,
            "armor": armor,
            "armor_points": self.armor_points(),
            "offhand": self.offhand.as_ref().map(|s| self.item_json(s)),
        })
    }

    pub(crate) fn begin_equip_item(
        &mut self,
        slot: Option<usize>,
        item: Option<&str>,
        target: Option<EquipTarget>,
        hotbar_slot: Option<usize>,
    ) -> Result<EquipItemPrep> {
        use bedrock::protocol::v662::enums::TextProcessingEventOrigin;
        use bedrock::protocol::v662::packets::{ItemStackRequestPacket, RequestsEntry};
        use bedrock::protocol::v729::types::FullContainerName;
        use bedrock::protocol::v2168::types::ItemStackRequestSlotInfo;
        use bedrock::protocol::v2225::enums::{ContainerEnumName, ItemStackRequestActionType};

        ensure!(self.ready && self.requests.is_ready() && !self.resync_requested, "inventory is not ready");
        let src_slot = match slot {
            Some(s) => {
                ensure!(s < INVENTORY_SIZE, "slot must be in 0..35");
                s
            }
            None => {
                let query = item.context("provide slot or item name")?;
                self.find_item_slot(query)
                    .with_context(|| format!("item '{query}' not found in inventory"))?
            }
        };
        let stack = self.slots.get(src_slot).and_then(Clone::clone).context("inventory slot is empty")?;
        let item_name = self.names.get(&stack.id).map(String::as_str);

        let resolved_target = match target {
            Some(t) => t,
            None => {
                if let Some(armor) = item_name.and_then(infer_armor_slot) {
                    match armor {
                        ArmorSlot::Head => EquipTarget::Head,
                        ArmorSlot::Torso => EquipTarget::Torso,
                        ArmorSlot::Legs => EquipTarget::Legs,
                        ArmorSlot::Feet => EquipTarget::Feet,
                    }
                } else if item_name.is_some_and(is_offhand_preferred) {
                    EquipTarget::Offhand
                } else {
                    EquipTarget::MainHand
                }
            }
        };

        match resolved_target {
            EquipTarget::Head | EquipTarget::Torso | EquipTarget::Legs | EquipTarget::Feet => {
                let armor_slot = match resolved_target {
                    EquipTarget::Head => ArmorSlot::Head,
                    EquipTarget::Torso => ArmorSlot::Torso,
                    EquipTarget::Legs => ArmorSlot::Legs,
                    EquipTarget::Feet => ArmorSlot::Feet,
                    _ => unreachable!(),
                };
                match self.begin_equip_armor(src_slot, Some(armor_slot))? {
                    EquipArmorPrep::StackRequest { request_id, packet, armor_slot } => {
                        Ok(EquipItemPrep::ArmorStackRequest {
                            request_id,
                            packet,
                            slot: src_slot as u8,
                            armor_slot,
                        })
                    }
                    EquipArmorPrep::HotbarUse { slot, armor_slot } => {
                        Ok(EquipItemPrep::ArmorHotbarUse { slot, armor_slot })
                    }
                }
            }
            EquipTarget::Offhand => {
                let net_id = stack.net_id.filter(|&id| id > 0).context("offhand equip requires server net_id")?;
                let src = ItemStackRequestSlotInfo {
                    container_name: FullContainerName {
                        container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                        dynamic_id: None,
                    },
                    slot: i8::try_from(src_slot).context("invalid source slot")?,
                    raw_id: net_id,
                };
                let existing_offhand_net = self.offhand.as_ref().and_then(|s| s.net_id).filter(|&id| id > 0);
                let dst = ItemStackRequestSlotInfo {
                    container_name: FullContainerName {
                        container: ContainerEnumName::OffhandContainer,
                        dynamic_id: None,
                    },
                    slot: 0,
                    raw_id: existing_offhand_net.unwrap_or(0),
                };
                let action = if self.offhand.is_some() && existing_offhand_net.is_some() {
                    ItemStackRequestActionType::Swap { source: src, destination: dst }
                } else {
                    ItemStackRequestActionType::Place {
                        amount: i8::try_from(stack.stack_size).unwrap_or(1),
                        source: src,
                        destination: dst,
                    }
                };
                let id = self.requests.reserve().ok().context("inventory request busy")?;
                self.pending_move = Some((id, Instant::now()));
                self.pending_stack_op = Some(PendingStackOp::EquipOffhand {
                    slot: src_slot,
                    revision: self.inventory_revision,
                });
                let packet = Protocol::ItemStackRequestPacket(Box::new(ItemStackRequestPacket {
                    requests: vec![RequestsEntry {
                        client_request_id: id,
                        actions: vec![action],
                        strings_to_filter: Vec::new(),
                        strings_to_filter_origin: TextProcessingEventOrigin::Unknown,
                    }],
                }));
                Ok(EquipItemPrep::OffhandStackRequest {
                    request_id: id,
                    packet,
                    slot: src_slot as u8,
                })
            }
            EquipTarget::MainHand => {
                if src_slot < HOTBAR_SIZE {
                    return Ok(EquipItemPrep::SelectHotbar {
                        slot: src_slot as u8,
                        hotbar_slot: src_slot as u8,
                    });
                }
                let dst_slot = match hotbar_slot {
                    Some(h) => {
                        ensure!(h < HOTBAR_SIZE, "hotbar_slot must be in 0..8");
                        h
                    }
                    None => (0..HOTBAR_SIZE)
                        .find(|&h| self.slots[h].is_none())
                        .unwrap_or(usize::from(self.selected)),
                };
                let net_id = stack.net_id.filter(|&id| id > 0).context("moving backpack item to hotbar requires server net_id")?;
                let src = ItemStackRequestSlotInfo {
                    container_name: FullContainerName {
                        container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                        dynamic_id: None,
                    },
                    slot: i8::try_from(src_slot).context("invalid source slot")?,
                    raw_id: net_id,
                };
                let dst_net = self.slots[dst_slot].as_ref().and_then(|s| s.net_id).filter(|&id| id > 0);
                let dst = ItemStackRequestSlotInfo {
                    container_name: FullContainerName {
                        container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                        dynamic_id: None,
                    },
                    slot: dst_slot as i8,
                    raw_id: dst_net.unwrap_or(0),
                };
                let action = if self.slots[dst_slot].is_some() {
                    ensure!(dst_net.is_some(), "destination hotbar slot missing net_id for swap");
                    ItemStackRequestActionType::Swap { source: src, destination: dst }
                } else {
                    ItemStackRequestActionType::Place {
                        amount: i8::try_from(stack.stack_size).unwrap_or(1),
                        source: src,
                        destination: dst,
                    }
                };
                let id = self.requests.reserve().ok().context("inventory request busy")?;
                self.pending_move = Some((id, Instant::now()));
                self.pending_stack_op = Some(PendingStackOp::SwapSlots {
                    from: src_slot,
                    to: dst_slot,
                    revision: self.inventory_revision,
                });
                let packet = Protocol::ItemStackRequestPacket(Box::new(ItemStackRequestPacket {
                    requests: vec![RequestsEntry {
                        client_request_id: id,
                        actions: vec![action],
                        strings_to_filter: Vec::new(),
                        strings_to_filter_origin: TextProcessingEventOrigin::Unknown,
                    }],
                }));
                Ok(EquipItemPrep::MoveToHotbarAndSelect {
                    request_id: id,
                    packet,
                    from_slot: src_slot as u8,
                    hotbar_slot: dst_slot as u8,
                })
            }
        }
    }

    pub(crate) fn begin_equip_armor(
        &mut self,
        slot: usize,
        explicit_armor: Option<ArmorSlot>,
    ) -> Result<EquipArmorPrep> {
        use bedrock::protocol::v662::enums::TextProcessingEventOrigin;
        use bedrock::protocol::v662::packets::{ItemStackRequestPacket, RequestsEntry};
        use bedrock::protocol::v729::types::FullContainerName;
        use bedrock::protocol::v2168::types::ItemStackRequestSlotInfo;
        use bedrock::protocol::v2225::enums::{ContainerEnumName, ItemStackRequestActionType};

        ensure!(self.ready && self.requests.is_ready() && !self.resync_requested, "inventory is not ready");
        let stack = self.slots.get(slot).and_then(Clone::clone).context("inventory slot is empty")?;
        let item_name = self.names.get(&stack.id).map(String::as_str);
        let target_armor = explicit_armor
            .or_else(|| item_name.and_then(infer_armor_slot))
            .context("cannot infer armor slot; specify armor_slot (head, torso, legs, feet)")?;
        let armor_idx = target_armor.index();

        if let Some(net_id) = stack.net_id.filter(|&id| id > 0) {
            let src_slot = ItemStackRequestSlotInfo {
                container_name: FullContainerName {
                    container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                    dynamic_id: None,
                },
                slot: i8::try_from(slot).context("invalid source slot")?,
                raw_id: net_id,
            };
            let existing_net_id = self.armor[armor_idx].as_ref().and_then(|s| s.net_id).filter(|&id| id > 0);
            let dst_slot = ItemStackRequestSlotInfo {
                container_name: FullContainerName {
                    container: ContainerEnumName::ArmorContainer,
                    dynamic_id: None,
                },
                slot: i8::try_from(armor_idx).context("invalid armor slot")?,
                raw_id: existing_net_id.unwrap_or(0),
            };
            let action = if self.armor[armor_idx].is_some() && existing_net_id.is_some() {
                ItemStackRequestActionType::Swap {
                    source: src_slot,
                    destination: dst_slot,
                }
            } else {
                ItemStackRequestActionType::Place {
                    amount: 1,
                    source: src_slot,
                    destination: dst_slot,
                }
            };
            let id = self.requests.reserve().ok().context("inventory request busy")?;
            self.pending_move = Some((id, Instant::now()));
            self.pending_stack_op = Some(PendingStackOp::EquipArmor {
                slot,
                armor_idx,
                revision: self.inventory_revision,
            });
            let packet = Protocol::ItemStackRequestPacket(Box::new(ItemStackRequestPacket {
                requests: vec![RequestsEntry {
                    client_request_id: id,
                    actions: vec![action],
                    strings_to_filter: Vec::new(),
                    strings_to_filter_origin: TextProcessingEventOrigin::Unknown,
                }],
            }));
            Ok(EquipArmorPrep::StackRequest {
                request_id: id,
                packet,
                armor_slot: target_armor,
            })
        } else if slot < HOTBAR_SIZE {
            Ok(EquipArmorPrep::HotbarUse {
                slot: slot as u8,
                armor_slot: target_armor,
            })
        } else {
            bail!("item stack net_id missing for non-hotbar armor slot")
        }
    }

    pub(crate) fn drop_source(&self, slot: Option<usize>, count: Option<u8>) -> Result<(usize, &Stack, u16)> {
        ensure!(self.ready && self.requests.is_ready() && !self.resync_requested, "inventory is not ready");
        let slot = slot.unwrap_or(usize::from(self.selected));
        ensure!(slot < INVENTORY_SIZE, "slot must be in 0..35");
        let stack = self.slots.get(slot).and_then(Option::as_ref).context("inventory slot is empty")?;
        let drop_count = count.map(u16::from).unwrap_or(stack.stack_size);
        ensure!(drop_count > 0 && drop_count <= stack.stack_size, "invalid drop count");
        if stack.net_id.is_some_and(|id| id > 0) {
            ensure!(i8::try_from(drop_count).is_ok(), "drop count exceeds wire stack limit");
        }
        Ok((slot, stack, drop_count))
    }

    pub(crate) fn begin_drop_item(
        &mut self,
        slot: Option<usize>,
        count: Option<u8>,
        randomly: bool,
    ) -> Result<DropPrep> {
        use bedrock::protocol::v662::enums::TextProcessingEventOrigin;
        use bedrock::protocol::v662::packets::{ItemStackRequestPacket, RequestsEntry};
        use bedrock::protocol::v729::types::FullContainerName;
        use bedrock::protocol::v2168::types::ItemStackRequestSlotInfo;
        use bedrock::protocol::v2225::enums::ItemStackRequestActionType;

        let (slot, stack, drop_count) = self.drop_source(slot, count)?;
        let stack = stack.clone();
        let mut item = self.item_json(&stack);
        item["count"] = json!(drop_count);
        if let Some(object) = item.as_object_mut() {
            object.remove("net_id");
        }

        if let Some(net_id) = stack.net_id.filter(|&id| id > 0) {
            let amount = i8::try_from(drop_count).context("drop count exceeds i8 stack max")?;
            let id = self.requests.reserve().ok().context("inventory request busy")?;
            self.pending_move = Some((id, Instant::now()));
            self.pending_stack_op = Some(PendingStackOp::Drop {
                slot,
                count: drop_count,
                revision: self.inventory_revision,
            });
            let packet = Protocol::ItemStackRequestPacket(Box::new(ItemStackRequestPacket {
                requests: vec![RequestsEntry {
                    client_request_id: id,
                    actions: vec![ItemStackRequestActionType::Drop {
                        amount,
                        source: ItemStackRequestSlotInfo {
                            container_name: FullContainerName {
                                container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                                dynamic_id: None,
                            },
                            slot: i8::try_from(slot).context("invalid slot")?,
                            raw_id: net_id,
                        },
                        randomly,
                    }],
                    strings_to_filter: Vec::new(),
                    strings_to_filter_origin: TextProcessingEventOrigin::Unknown,
                }],
            }));
            Ok(DropPrep {
                request_id: Some(id),
                slot: slot as u8,
                count: drop_count,
                item,
                packet,
            })
        } else {
            let mut remaining = stack.clone();
            remaining.stack_size = stack.stack_size.saturating_sub(drop_count);
            let to_inv = if remaining.stack_size == 0 { empty_stack() } else { remaining };
            let mut dropped = stack.clone();
            dropped.stack_size = drop_count;
            let packet = Protocol::InventoryTransactionPacket(Box::new(InventoryTransactionPacket {
                legacy_request_id: 0,
                legacy_set_item_slots: None,
                actions: vec![
                    InventoryAction {
                        source: InventorySource {
                            source_type: InventorySourceKind::WorldInteraction,
                            container_id: None,
                            flags: Some(0),
                        },
                        slot: 0,
                        from_item_descriptor: empty_stack(),
                        to_item_descriptor: dropped,
                    },
                    InventoryAction {
                        source: InventorySource {
                            source_type: InventorySourceKind::Container,
                            container_id: Some(0),
                            flags: None,
                        },
                        slot: slot as u32,
                        from_item_descriptor: stack,
                        to_item_descriptor: to_inv,
                    },
                ],
                data: InventoryTransactionData::Normal,
            }));
            Ok(DropPrep {
                request_id: None,
                slot: slot as u8,
                count: drop_count,
                item,
                packet,
            })
        }
    }

    pub(crate) fn recipes_summary(&self, filter: Option<&str>) -> Vec<Value> {
        let filter_lc = filter.map(str::to_lowercase);
        self.recipes
            .iter()
            .filter(|r| {
                let Some(pat) = filter_lc.as_deref() else { return true };
                if pat.is_empty() || pat == "*" {
                    return true;
                }
                r.recipe_id.to_lowercase().contains(pat)
                    || r.outputs.iter().any(|&(id, _, _)| {
                        i16::try_from(id)
                            .ok()
                            .and_then(|k| self.names.get(&k))
                            .is_some_and(|n| n.to_lowercase().contains(pat))
                    })
            })
            .take(256)
            .map(|r| {
                let outs: Vec<Value> = r
                    .outputs
                    .iter()
                    .map(|&(id, count, aux)| json!({
                        "runtime_id": id,
                        "name": i16::try_from(id).ok().and_then(|k| self.names.get(&k)).map(String::as_str),
                        "count": count,
                        "aux_value": aux,
                    }))
                    .collect();
                let ings: Vec<Value> = r
                    .ingredients
                    .iter()
                    .map(|ing| match &ing.kind {
                        StoredIngredientKind::Name { item_id } => json!({"item": item_id, "count": ing.stack_size}),
                        StoredIngredientKind::ItemTag { item_tag } => json!({"tag": item_tag, "count": ing.stack_size}),
                        StoredIngredientKind::Molang { tag_expression } => json!({"molang": tag_expression, "count": ing.stack_size}),
                        StoredIngredientKind::Empty => json!({"empty": true}),
                    })
                    .collect();
                json!({
                    "recipe_network_id": r.network_id,
                    "recipe_id": r.recipe_id,
                    "recipe_tag": r.recipe_tag,
                    "grid_size": r.grid_size,
                    "outputs": outs,
                    "ingredients": ings,
                })
            })
            .collect()
    }

    pub(crate) fn begin_craft(
        &mut self,
        item: Option<&str>,
        recipe_network_id: Option<u32>,
        count: u8,
        destination_slot: Option<usize>,
    ) -> Result<(i32, Protocol, Value)> {
        use bedrock::protocol::v662::enums::TextProcessingEventOrigin;
        use bedrock::protocol::v662::packets::{ItemStackRequestPacket, RequestsEntry};
        use bedrock::protocol::v729::types::FullContainerName;
        use bedrock::protocol::v2168::types::ItemStackRequestSlotInfo;
        use bedrock::protocol::v2225::enums::{ContainerEnumName, ItemStackRequestActionType};

        ensure!(self.ready && self.requests.is_ready() && !self.resync_requested, "inventory is not ready");
        ensure!(count >= 1, "craft count must be >= 1");

        let dest = match destination_slot {
            Some(s) => {
                ensure!(s < INVENTORY_SIZE && self.slots[s].is_none(), "destination_slot must be empty 0..35");
                s
            }
            None => self
                .slots
                .iter()
                .position(Option::is_none)
                .context("no empty inventory slot for crafted output")?,
        };

        // Match either by explicit recipe_network_id or output item name (preferring recipes we have ingredients for).
        let recipe = if let Some(id) = recipe_network_id {
            self.recipes
                .iter()
                .find(|r| r.network_id == id)
                .cloned()
                .context("unknown recipe_network_id")?
        } else {
            let query = item.context("provide item name or recipe_network_id")?;
            let normalized = normalize_item_name(query);
            let candidates: Vec<&StoredRecipe> = self
                .recipes
                .iter()
                .filter(|r| {
                    r.outputs.iter().any(|&(id, _, _)| {
                        i16::try_from(id)
                            .ok()
                            .and_then(|k| self.names.get(&k))
                            .is_some_and(|n| normalize_item_name(n) == normalized)
                    }) || normalize_item_name(&r.recipe_id) == normalized
                })
                .collect();
            ensure!(!candidates.is_empty(), "no matching crafting recipe found for '{query}'");
            candidates
                .iter()
                .copied()
                .find(|r| self.plan_recipe_consumption(r, count).is_some())
                .unwrap_or(candidates[0])
                .clone()
        };

        let consumptions = self
            .plan_recipe_consumption(&recipe, count)
            .context("insufficient ingredients with valid net_id for recipe")?;
        ensure!(recipe.grid_size == 2 || self.open_container.as_ref()
            .is_some_and(|window| matches!(window.kind, ContainerType::Workbench)),
            "open a crafting table before using a 3x3 recipe");
        let [(_, out_count_per, _)] = recipe.outputs.as_slice() else {
            bail!("automatic crafting requires a recipe with one output stack");
        };
        let total_out = i8::try_from(u16::from(count).saturating_mul(*out_count_per))
            .context("crafted output exceeds max stack size")?;
        ensure!(total_out > 0, "recipe result is empty");
        let count_on_wire = i8::try_from(count).context("craft count exceeds i8")?;
        let ingredients = recipe.wire_ingredients.into_iter().map(craft_request_ingredient).collect::<Result<Vec<_>>>()?;
        let id = self.requests.reserve().ok().context("inventory request busy")?;
        let mut actions = Vec::with_capacity(2 + consumptions.len());
        actions.push(ItemStackRequestActionType::CraftRecipeAuto {
            recipe_network_id: recipe.network_id,
            number_of_requested_crafts: count_on_wire,
            ingredients,
        });
        for (src_slot, amt, src_net_id) in &consumptions {
            actions.push(ItemStackRequestActionType::Consume {
                amount: *amt,
                source: ItemStackRequestSlotInfo {
                    container_name: FullContainerName {
                        container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                        dynamic_id: None,
                    },
                    slot: *src_slot as i8,
                    raw_id: *src_net_id,
                },
            });
        }
        actions.push(ItemStackRequestActionType::Place {
            amount: total_out,
            source: ItemStackRequestSlotInfo {
                container_name: FullContainerName {
                    container: ContainerEnumName::CreatedOutputContainer,
                    dynamic_id: None,
                },
                slot: 50,
                raw_id: id,
            },
            destination: ItemStackRequestSlotInfo {
                container_name: FullContainerName {
                    container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                    dynamic_id: None,
                },
                slot: dest as i8,
                raw_id: 0,
            },
        });

        self.pending_move = Some((id, Instant::now()));
        self.pending_stack_op = Some(PendingStackOp::Craft {
            revision: self.inventory_revision,
            destination: dest,
        });
        let packet = Protocol::ItemStackRequestPacket(Box::new(ItemStackRequestPacket {
            requests: vec![RequestsEntry {
                client_request_id: id,
                actions,
                strings_to_filter: Vec::new(),
                strings_to_filter_origin: TextProcessingEventOrigin::Unknown,
            }],
        }));
        let out_name = recipe
            .outputs
            .first()
            .and_then(|&(oid, _, _)| i16::try_from(oid).ok())
            .and_then(|k| self.names.get(&k))
            .cloned();
        let meta = json!({
            "accepted": true,
            "request_id": id,
            "recipe_network_id": recipe.network_id,
            "recipe_tag": recipe.recipe_tag,
            "output_item": out_name,
            "output_count": total_out,
            "destination_slot": dest,
        });
        Ok((id, packet, meta))
    }

    pub(crate) fn begin_station(
        &mut self, operation: StationAction, destination_slot: u8, option_id: Option<u32>, name: Option<&str>,
    ) -> Result<(i32, Protocol)> {
        use bedrock::protocol::v662::enums::TextProcessingEventOrigin;
        use bedrock::protocol::v662::packets::{ItemStackRequestPacket, RequestsEntry};
        use bedrock::protocol::v729::types::FullContainerName;
        use bedrock::protocol::v2168::types::ItemStackRequestSlotInfo;
        use bedrock::protocol::v2225::enums::ItemStackRequestActionType;
        ensure!(self.is_ready() && !self.resync_requested, "inventory is not ready");
        ensure!(self.slots.get(usize::from(destination_slot)).is_some_and(Option::is_none), "destination slot must be empty");
        let window = self.open_container.as_ref().context("open the workstation first")?;
        let has_item = |index| self.transfer_stack(TransferSlot::Container(index)).is_some_and(|slot| slot.is_some());
        let single_item = |index| self.transfer_stack(TransferSlot::Container(index)).flatten().is_some_and(|stack| stack.stack_size == 1);
        let mut strings_to_filter = Vec::new();
        let mut result_amount = 1;
        let action = match (operation, &window.kind) {
            (StationAction::Enchant, ContainerType::Enchantment) => {
                ensure!(name.is_none() && single_item(14), "put one item in the enchantment input");
                let id = option_id.context("select an option_id from get_container")?;
                ensure!(window.options.as_ref().and_then(Value::as_array).is_some_and(|options| {
                    options.iter().any(|option| option["id"] == id)
                }), "the server did not offer this enchantment option");
                ItemStackRequestActionType::CraftRecipe { recipe_network_id: id, number_of_requested_crafts: 1 }
            }
            (StationAction::Grindstone, ContainerType::Grindstone) => {
                ensure!(option_id.is_none() && name.is_none() && (single_item(16) || single_item(17)),
                    "put one item in each grindstone input you want to use");
                ItemStackRequestActionType::CraftRepairAndDisenchant {
                    recipe_network_id: 0, number_of_requested_crafts: 1, repair_cost: 0,
                }
            }
            (StationAction::Anvil, ContainerType::Anvil) => {
                ensure!(single_item(1) && (has_item(2) || name.is_some()), "provide one anvil item and material or a new name");
                if let Some(name) = name {
                    ensure!(!name.trim().is_empty() && name.encode_utf16().count() <= 50 && !name.chars().any(char::is_control),
                        "anvil name must have 1..=50 UTF-16 units without control characters");
                    strings_to_filter.push(name.to_owned());
                }
                ItemStackRequestActionType::CraftRecipeOptional {
                    recipe_network_id: option_id.unwrap_or(0),
                    filtered_strings_index: if strings_to_filter.is_empty() { -1 } else { 0 },
                }
            }
            (StationAction::Trade, ContainerType::Trade) => {
                ensure!(name.is_none(), "trade does not accept an item name");
                let id = option_id.context("select a trade option_id from get_container")?;
                let offer = window.options.as_ref().and_then(|options| options["offers"].as_array())
                    .and_then(|offers| offers.iter().find(|offer| offer["id"] == id))
                    .context("the server did not offer this trade")?;
                if let Some((uses, max)) = offer["uses"].as_i64().zip(offer["max_uses"].as_i64()) {
                    ensure!(uses < max, "trade offer is out of stock");
                }
                for (index, cost) in [(4, &offer["buy_a"]), (5, &offer["buy_b"])] {
                    if let Some(required) = cost["count"].as_u64().filter(|&count| count > 0) {
                        let stack = self.transfer_stack(TransferSlot::Container(index)).flatten()
                            .context("place the displayed payment into the trade window first")?;
                        ensure!(u64::from(stack.stack_size) >= required
                            && self.item_name(stack.id) == cost["name"].as_str(), "trade payment does not match offer");
                    }
                }
                result_amount = offer["sell"]["count"].as_i64().and_then(|count| i8::try_from(count).ok())
                    .filter(|&count| count > 0).context("invalid trade result count")?;
                ItemStackRequestActionType::CraftRecipe { recipe_network_id: id, number_of_requested_crafts: 1 }
            }
            _ => bail!("the open window does not match the selected workstation action"),
        };
        let id = self.requests.reserve().ok().context("inventory request busy")?;
        let slot = |container, slot, raw_id| ItemStackRequestSlotInfo {
            container_name: FullContainerName { container, dynamic_id: None },
            slot,
            raw_id,
        };
        let packet = Protocol::ItemStackRequestPacket(Box::new(ItemStackRequestPacket {
            requests: vec![RequestsEntry {
                client_request_id: id,
                actions: vec![action, ItemStackRequestActionType::Place {
                    amount: result_amount,
                    source: slot(ContainerEnumName::CreatedOutputContainer, 50, id),
                    destination: slot(ContainerEnumName::CombinedHotbarAndInventoryContainer, destination_slot as i8, 0),
                }],
                strings_to_filter_origin: if strings_to_filter.is_empty() {
                    TextProcessingEventOrigin::Unknown
                } else {
                    TextProcessingEventOrigin::AnvilText
                },
                strings_to_filter,
            }],
        }));
        self.pending_move = Some((id, Instant::now()));
        self.pending_stack_op = Some(PendingStackOp::Craft {
            revision: self.inventory_revision,
            destination: usize::from(destination_slot),
        });
        if let Some(window) = &mut self.open_container {
            window.clear_contents();
        }
        Ok((id, packet))
    }

    fn plan_recipe_consumption(&self, recipe: &StoredRecipe, crafts: u8) -> Option<Vec<(usize, i8, i32)>> {
        let mut available: Vec<Option<(String, u16, i32)>> = self
            .slots
            .iter()
            .map(|slot_opt| {
                let st = slot_opt.as_ref()?;
                let net_id = st.net_id.filter(|&n| n > 0)?;
                let name = self.names.get(&st.id)?.clone();
                Some((name, st.stack_size, net_id))
            })
            .collect();

        let mut plan = Vec::new();
        for ing in &recipe.ingredients {
            if matches!(ing.kind, StoredIngredientKind::Empty) {
                continue;
            }
            let mut need = u16::try_from(ing.stack_size).ok()?.checked_mul(u16::from(crafts))?;
            for (slot_idx, slot_state) in available.iter_mut().enumerate() {
                if need == 0 {
                    break;
                }
                let Some((name, avail, net_id)) = slot_state else { continue };
                if *avail == 0 || !ingredient_matches(&ing.kind, name) {
                    continue;
                }
                let take = need.min(*avail);
                let take_i8 = i8::try_from(take).ok()?;
                *avail -= take;
                need -= take;
                plan.push((slot_idx, take_i8, *net_id));
            }
            if need > 0 {
                return None;
            }
        }
        Some(plan)
    }
}

pub(crate) enum EquipArmorPrep {
    StackRequest {
        request_id: i32,
        packet: Protocol,
        armor_slot: ArmorSlot,
    },
    HotbarUse {
        slot: u8,
        armor_slot: ArmorSlot,
    },
}

pub(crate) enum EquipItemPrep {
    ArmorStackRequest {
        request_id: i32,
        packet: Protocol,
        slot: u8,
        armor_slot: ArmorSlot,
    },
    ArmorHotbarUse {
        slot: u8,
        armor_slot: ArmorSlot,
    },
    OffhandStackRequest {
        request_id: i32,
        packet: Protocol,
        slot: u8,
    },
    MoveToHotbarAndSelect {
        request_id: i32,
        packet: Protocol,
        from_slot: u8,
        hotbar_slot: u8,
    },
    SelectHotbar {
        slot: u8,
        hotbar_slot: u8,
    },
}

pub(crate) struct DropPrep {
    pub request_id: Option<i32>,
    pub slot: u8,
    pub count: u16,
    pub item: Value,
    pub packet: Protocol,
}

fn convert_crafting_ingredient(ing: &bedrock::protocol::v2168::types::CraftingRecipeIngredient) -> StoredIngredient {
    use bedrock::protocol::v2168::types::CraftingItemDescriptor;
    let kind = match &ing.descriptor {
        CraftingItemDescriptor::Empty => StoredIngredientKind::Empty,
        CraftingItemDescriptor::Name { item_id, .. } => StoredIngredientKind::Name {
            item_id: item_id.clone(),
        },
        CraftingItemDescriptor::ItemTag { item_tag } => StoredIngredientKind::ItemTag {
            item_tag: item_tag.clone(),
        },
        CraftingItemDescriptor::Molang { tag_expression, .. } => StoredIngredientKind::Molang {
            tag_expression: tag_expression.clone(),
        },
    };
    StoredIngredient {
        kind,
        stack_size: ing.stack_size,
    }
}

fn craft_request_ingredient(
    ingredient: bedrock::protocol::v2168::types::CraftingRecipeIngredient,
) -> Result<bedrock::protocol::v2168::types::RecipeIngredient<Protocol>> {
    use bedrock::protocol::v2168::{enums::ItemDescriptorType, types::{CraftingItemDescriptor, RecipeIngredient}};
    let item_descriptor = match ingredient.descriptor {
        CraftingItemDescriptor::Empty => ItemDescriptorType::Empty,
        CraftingItemDescriptor::Name { item_id, aux_value } => ItemDescriptorType::Name {
            item_identifier: item_id, aux_value,
        },
        CraftingItemDescriptor::Molang { tag_expression, molang_version } => ItemDescriptorType::Molang {
            tag_expression, molang_version,
        },
        CraftingItemDescriptor::ItemTag { item_tag } => ItemDescriptorType::ItemTag { item_tag },
    };
    let stack_size = i16::try_from(ingredient.stack_size).context("craft ingredient count exceeds wire limit")?;
    Ok(RecipeIngredient { item_descriptor, stack_size })
}

fn normalize_item_name(name: &str) -> String {
    name.trim()
        .strip_prefix("minecraft:")
        .unwrap_or(name.trim())
        .to_ascii_lowercase()
}

fn ingredient_matches(kind: &StoredIngredientKind, item_name: &str) -> bool {
    let norm = normalize_item_name(item_name);
    match kind {
        StoredIngredientKind::Empty => false,
        StoredIngredientKind::Name { item_id } => normalize_item_name(item_id) == norm,
        StoredIngredientKind::ItemTag { item_tag } => match item_tag.as_str() {
            "minecraft:planks" => norm.ends_with("_planks"),
            "minecraft:logs" | "minecraft:logs_that_burn" => {
                norm.ends_with("_log") || norm.ends_with("_wood") || norm.ends_with("_stem") || norm.ends_with("_hyphae")
            }
            "minecraft:stone_tool_materials" | "minecraft:stone_crafting_materials" => {
                matches!(norm.as_str(), "cobblestone" | "cobbled_deepslate" | "blackstone")
            }
            "minecraft:wooden_slabs" => norm.ends_with("_slab"),
            "minecraft:wool" => norm.ends_with("_wool"),
            tag => normalize_item_name(tag) == norm,
        },
        StoredIngredientKind::Molang { .. } => false,
    }
}

fn infer_armor_slot(name: &str) -> Option<ArmorSlot> {
    let n = normalize_item_name(name);
    if n.ends_with("_helmet") || n.ends_with("_cap") || n == "turtle_helmet" || n == "carved_pumpkin" || n.ends_with("_skull") || n.ends_with("_head") {
        Some(ArmorSlot::Head)
    } else if n.ends_with("_chestplate") || n.ends_with("_tunic") || n == "elytra" {
        Some(ArmorSlot::Torso)
    } else if n.ends_with("_leggings") || n.ends_with("_pants") {
        Some(ArmorSlot::Legs)
    } else if n.ends_with("_boots") {
        Some(ArmorSlot::Feet)
    } else {
        None
    }
}

fn is_offhand_preferred(name: &str) -> bool {
    matches!(
        normalize_item_name(name).as_str(),
        "shield" | "totem_of_undying"
    )
}

fn is_consumable_item_name(name: &str) -> bool {
    matches!(
        normalize_item_name(name).as_str(),
        "apple"
            | "golden_apple"
            | "enchanted_golden_apple"
            | "golden_carrot"
            | "carrot"
            | "potato"
            | "baked_potato"
            | "bread"
            | "cooked_beef"
            | "beef"
            | "cooked_porkchop"
            | "porkchop"
            | "cooked_chicken"
            | "chicken"
            | "cooked_mutton"
            | "mutton"
            | "cooked_rabbit"
            | "rabbit"
            | "cooked_cod"
            | "cooked_salmon"
            | "melon_slice"
            | "sweet_berries"
            | "glow_berries"
            | "pumpkin_pie"
            | "cookie"
            | "beetroot"
            | "beetroot_soup"
            | "mushroom_stew"
            | "rabbit_stew"
            | "suspicious_stew"
            | "chorus_fruit"
            | "dried_kelp"
            | "honey_bottle"
            | "potion"
            | "milk_bucket"
    )
}

impl Inventory {

    pub(crate) fn move_send_uncertain(&mut self, id: i32) {
        if self.requests.timeout(id) {
            self.pending_move = None;
            self.resync_needed = true;
            if self.move_snapshot.as_ref().is_some_and(PendingTransfer::touches_container)
                && let Some(container) = &mut self.open_container
            {
                container.clear_contents();
                self.inventory_revision = self.inventory_revision.wrapping_add(1);
            }
        }
    }

    /// A manually requested resend can race with a pending move response just
    /// like an automatic resend following a timeout.
    pub(crate) fn note_resync_request(&mut self) {
        self.resync_requested = true;
        if !self.requests.is_ready() {
            self.resync_needed = true;
        }
    }

    /// A timeout does not establish whether the server processed the move.
    pub(crate) fn expire_pending_move(&mut self, now: Instant) {
        if let Some((id, started)) = self.pending_move
            && now.checked_duration_since(started).unwrap_or_default() >= Duration::from_secs(5)
        {
            self.move_send_uncertain(id);
        }
    }

    pub(crate) fn equipment(&self, slot: u8) -> Option<Stack> {
        if !self.ready || !self.requests.is_ready() || usize::from(slot) >= HOTBAR_SIZE {
            return None;
        }
        Some(self.slots[usize::from(slot)].clone().unwrap_or_else(empty_stack))
    }

    pub(crate) fn revision(&self) -> u64 {
        self.inventory_revision
    }

    pub(crate) fn snapshot(&self) -> Option<InventorySnapshot<'_>> {
        (self.ready && self.requests.is_ready()).then(|| InventorySnapshot {
            selected: self.selected,
            slots: self.slots.iter().map(|item| item.as_ref().map(|stack| ItemSnapshot {
                runtime_id: stack.id,
                name: self.names.get(&stack.id).map(String::as_str),
                block_name: crate::registry::state(stack.block_runtime_id).map(|block| block.name.as_str()),
                count: stack.stack_size,
            })).collect(),
        })
    }
}

fn same_stack(current: Option<&Stack>, incoming: &Stack) -> bool {
    if incoming.id == 0 || incoming.stack_size == 0 {
        return current.is_none();
    }
    current.is_some_and(|item| {
        item.id == incoming.id
            && item.stack_size == incoming.stack_size
            && item.aux_value == incoming.aux_value
            && item.net_id == incoming.net_id
            && item.block_runtime_id == incoming.block_runtime_id
            && item.user_data_buffer == incoming.user_data_buffer
    })
}

pub(crate) fn empty_stack() -> Stack {
    Stack {
        id: 0, stack_size: 0, aux_value: 0, net_id: None,
        block_runtime_id: 0, user_data_buffer: Vec::new(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use bedrock::protocol::v662::{packets::PlayerHotbarPacket, types::ActorRuntimeID};
    use bedrock::protocol::v729::types::FullContainerName;
    use bedrock::protocol::v975::packets::{InventorySlotPacket, MobEquipmentPacket};
    use bedrock::protocol::v1001::packets::InventoryContentPacket;
    use bedrock::protocol::v2225::enums::ContainerEnumName;

    #[test]
    fn successful_move_response_applies_only_without_intervening_inventory_updates() {
        use bedrock::protocol::v662::packets::ItemStackResponsePacket;
        use bedrock::protocol::v712::types::ItemStackResponseContainerInfo;
        use bedrock::protocol::v2168::{enums::ItemStackNetResult, types::RedactableString};
        use bedrock::protocol::v2193::types::{ItemStackResponseInfo, ItemStackResponseSlotInfo};

        for (changed, timed_out, manual_resync) in [
            (false, false, false),
            (true, false, false),
            (false, true, false),
            (false, false, true),
        ] {
            let mut inventory = Inventory::default();
            inventory.replace(&[Stack { id: 7, stack_size: 3, net_id: Some(11), ..empty_stack() }]);
            let (id, _) = inventory.begin_move_to_empty(0, 1).unwrap();
            if timed_out {
                let start = inventory.pending_move.unwrap().1;
                inventory.expire_pending_move(start + Duration::from_secs(5));
                assert!(inventory.take_resync_attempt(start + Duration::from_secs(5)));
            }
            if manual_resync {
                inventory.note_resync_request();
            }
            if changed {
                inventory.set_slot(2, &Stack { id: 8, stack_size: 1, ..empty_stack() });
            }
            let slot = |index, amount, item_stack_net_id| ItemStackResponseSlotInfo {
                requested_slot: index,
                slot: index,
                amount,
                item_stack_net_id,
                custom_name: RedactableString { unredacted: String::new(), redacted: None },
                durability_correction: 0,
            };
            // A response to another request must not consume this move's
            // saved source stack or trigger resynchronization.
            inventory.observe(&Protocol::ItemStackResponsePacket(Box::new(ItemStackResponsePacket {
                responses: vec![ItemStackResponseInfo {
                    result: ItemStackNetResult::Error,
                    client_request_id: id - 2,
                    containers: None,
                }],
            })), None);
            assert!(inventory.move_snapshot.is_some());
            if !timed_out && !manual_resync {
                assert!(!inventory.take_resync_attempt(Instant::now()));
            }
            inventory.observe(&Protocol::ItemStackResponsePacket(Box::new(ItemStackResponsePacket {
                responses: vec![ItemStackResponseInfo {
                    result: ItemStackNetResult::Success,
                    client_request_id: id,
                    containers: Some(vec![ItemStackResponseContainerInfo {
                        container_name: FullContainerName {
                            container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                            dynamic_id: None,
                        },
                        slots: vec![slot(0, 0, None), slot(1, 3, Some(12))],
                    }]),
                }],
            })), None);
            assert!(inventory.move_snapshot.is_none());
            if changed {
                assert!(inventory.snapshot().is_none());
                assert!(inventory.slots[0].is_some());
                assert!(inventory.slots[1].is_none());
            } else if timed_out || manual_resync {
                assert!(inventory.snapshot().is_none());
                assert!(inventory.begin_move_to_empty(1, 2).is_none());
            } else {
                assert!(inventory.snapshot().is_some());
                assert!(!inventory.take_resync_attempt(Instant::now()));
                assert!(inventory.slots[0].is_none());
                assert_eq!(inventory.slots[1].as_ref().unwrap().net_id, Some(12));
                assert!(inventory.begin_move_to_empty(1, 2).is_some());
            }
        }
    }

    #[test]
    fn rejected_or_incomplete_move_response_never_applies_or_unlocks() {
        use bedrock::protocol::v662::packets::ItemStackResponsePacket;
        use bedrock::protocol::v712::types::ItemStackResponseContainerInfo;
        use bedrock::protocol::v2168::{enums::ItemStackNetResult, types::RedactableString};
        use bedrock::protocol::v2193::types::{ItemStackResponseInfo, ItemStackResponseSlotInfo};

        for rejected in [true, false] {
            let mut inventory = Inventory::default();
            inventory.replace(&[Stack { id: 7, stack_size: 3, net_id: Some(11), ..empty_stack() }]);
            let (id, _) = inventory.begin_move_to_empty(0, 1).unwrap();
            let result = if rejected { ItemStackNetResult::Error } else { ItemStackNetResult::Success };
            let slots = vec![ItemStackResponseSlotInfo {
                requested_slot: 0,
                slot: 0,
                amount: 0,
                item_stack_net_id: None,
                custom_name: RedactableString { unredacted: String::new(), redacted: None },
                durability_correction: 0,
            }];
            let containers = if rejected { None } else { Some(vec![ItemStackResponseContainerInfo {
                container_name: FullContainerName {
                    container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                    dynamic_id: None,
                },
                slots,
            }]) };
            inventory.observe(&Protocol::ItemStackResponsePacket(Box::new(ItemStackResponsePacket {
                responses: vec![ItemStackResponseInfo { result, client_request_id: id, containers }],
            })), None);
            assert_eq!(inventory.slots[0].as_ref().unwrap().net_id, Some(11));
            assert!(inventory.slots[1].is_none());
            assert!(inventory.snapshot().is_none());
            assert!(inventory.take_resync_attempt(Instant::now()));
            inventory.replace(&[]);
            assert!(inventory.snapshot().is_none());
            assert!(inventory.begin_move_to_empty(0, 1).is_none());
        }
    }

    #[test]
    fn invalid_move_response_slots_do_not_partially_apply() {
        use bedrock::protocol::v662::packets::ItemStackResponsePacket;
        use bedrock::protocol::v712::types::ItemStackResponseContainerInfo;
        use bedrock::protocol::v2168::{enums::ItemStackNetResult, types::RedactableString};
        use bedrock::protocol::v2193::types::{ItemStackResponseInfo, ItemStackResponseSlotInfo};

        for case in 0..5 {
            let mut inventory = Inventory::default();
            inventory.replace(&[Stack { id: 7, stack_size: 3, net_id: Some(11), ..empty_stack() }]);
            let (id, _) = inventory.begin_move_to_empty(0, 1).unwrap();
            let slot = |index, amount, net_id| ItemStackResponseSlotInfo {
                requested_slot: index,
                slot: index,
                amount,
                item_stack_net_id: net_id,
                custom_name: RedactableString { unredacted: String::new(), redacted: None },
                durability_correction: 0,
            };
            let mut source = slot(0, 0, None);
            let mut destination = slot(1, 3, Some(12));
            match case {
                0 => source.amount = 1,
                1 => destination.amount = 2,
                2 => destination.item_stack_net_id = None,
                3 => destination.durability_correction = 1,
                4 => destination.requested_slot = 2,
                _ => unreachable!(),
            }
            inventory.observe(&Protocol::ItemStackResponsePacket(Box::new(ItemStackResponsePacket {
                responses: vec![ItemStackResponseInfo {
                    result: ItemStackNetResult::Success,
                    client_request_id: id,
                    containers: Some(vec![ItemStackResponseContainerInfo {
                        container_name: FullContainerName {
                            container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                            dynamic_id: None,
                        },
                        slots: vec![source, destination],
                    }]),
                }],
            })), None);
            assert_eq!(inventory.slots[0].as_ref().unwrap().net_id, Some(11), "case {case}");
            assert!(inventory.slots[1].is_none(), "case {case}");
            assert!(inventory.snapshot().is_none(), "case {case}");
            assert!(inventory.take_resync_attempt(Instant::now()), "case {case}");
        }
    }

    #[test]
    fn prepare_full_stack_move_only_from_ready_known_inventory() {
        use bedrock::protocol::v2225::enums::ItemStackRequestActionType;

        let mut inventory = Inventory::default();
        assert!(inventory.prepare_move_to_empty(0, 1).is_none());
        inventory.replace(&[Stack { id: 7, stack_size: 3, net_id: Some(11), ..empty_stack() }]);
        let Some(ItemStackRequestActionType::Place { amount, source, destination }) =
            inventory.prepare_move_to_empty(0, 1) else { panic!("expected place action") };
        assert_eq!((amount, source.slot, source.raw_id, destination.slot, destination.raw_id),
            (3, 0, 11, 1, 0));
        assert!(inventory.prepare_move_to_empty(0, 0).is_none());
        assert!(inventory.prepare_move_to_empty(1, 0).is_none());
        assert!(inventory.prepare_move_to_empty(0, INVENTORY_SIZE).is_none());
        inventory.set_slot(1, &Stack { id: 8, stack_size: 1, ..empty_stack() });
        assert!(inventory.prepare_move_to_empty(0, 1).is_none());
        inventory.set_slot(1, &empty_stack());
        inventory.set_slot(0, &Stack { id: 7, stack_size: 3, net_id: None, ..empty_stack() });
        assert!(inventory.prepare_move_to_empty(0, 1).is_none());
        inventory.set_slot(0, &Stack { id: 7, stack_size: 128, net_id: Some(11), ..empty_stack() });
        assert!(inventory.prepare_move_to_empty(0, 1).is_none());
        inventory.set_slot(0, &Stack { id: 7, stack_size: 3, net_id: Some(11), ..empty_stack() });
        inventory.requests.reserve().unwrap();
        assert!(inventory.prepare_move_to_empty(0, 1).is_none());
    }

    #[test]
    fn partial_transfer_validates_both_counts_and_net_ids_before_merging() {
        use bedrock::protocol::v2168::{enums::ItemStackNetResult, types::RedactableString};
        use bedrock::protocol::v2193::types::{ItemStackResponseInfo, ItemStackResponseSlotInfo};
        use bedrock::protocol::v712::types::ItemStackResponseContainerInfo;
        use bedrock::protocol::v729::types::FullContainerName;
        let mut inventory = Inventory::default();
        let stack = |stack_size, net_id| Stack { id: 1, stack_size, net_id: Some(net_id), ..empty_stack() };
        inventory.replace(&[stack(10, 11), stack(20, 12)]);
        let (from, to) = (TransferSlot::Inventory(0), TransferSlot::Inventory(1));
        let (_, snapshot) = inventory.prepare_transfer(from, to, Some(3)).unwrap();
        let slot = |slot, amount, item_stack_net_id| ItemStackResponseSlotInfo {
            slot, requested_slot: slot, amount, item_stack_net_id,
            custom_name: RedactableString { unredacted: String::new(), redacted: None },
            durability_correction: 0,
        };
        let response = |source_amount| ItemStackResponseInfo {
            result: ItemStackNetResult::Success,
            client_request_id: -1,
            containers: Some(vec![ItemStackResponseContainerInfo {
                container_name: FullContainerName {
                    container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                    dynamic_id: None,
                },
                slots: vec![slot(0, source_amount, Some(13)), slot(1, 23, Some(14))],
            }]),
        };
        inventory.move_snapshot = Some(snapshot);
        assert!(!inventory.apply_move_response(&response(8)));
        assert_eq!(inventory.slots[0].as_ref().unwrap().stack_size, 10);
        assert_eq!(inventory.slots[1].as_ref().unwrap().stack_size, 20);
        inventory.move_snapshot = Some(inventory.prepare_transfer(from, to, Some(3)).unwrap().1);
        assert!(inventory.apply_move_response(&response(7)));
        assert_eq!(inventory.slots[0].as_ref().unwrap().stack_size, 7);
        assert_eq!(inventory.slots[0].as_ref().unwrap().net_id, Some(13));
        assert_eq!(inventory.slots[1].as_ref().unwrap().stack_size, 23);
        assert_eq!(inventory.slots[1].as_ref().unwrap().net_id, Some(14));
    }

    #[test]
    fn station_output_requires_server_confirmation_and_matching_full_item_data() {
        use bedrock::protocol::v662::packets::ItemStackResponsePacket;
        use bedrock::protocol::v712::types::ItemStackResponseContainerInfo;
        use bedrock::protocol::v2168::{enums::ItemStackNetResult, types::RedactableString};
        use bedrock::protocol::v2193::types::{ItemStackResponseInfo, ItemStackResponseSlotInfo};
        use bedrock::protocol::v2225::enums::ItemStackRequestActionType;
        let mut inventory = Inventory::default();
        inventory.replace(&[]);
        let mut window = OpenContainer::new(ContainerID(1), ContainerType::Anvil, Some([0, 64, 0]), -1);
        window.ui_slots.insert(1, (
            Stack { id: 5, stack_size: 1, net_id: Some(19), ..empty_stack() },
            ContainerEnumName::AnvilInputContainer,
        ));
        inventory.open_container = Some(window);
        let (request_id, packet) = inventory.begin_station(StationAction::Anvil, 0, None, Some("My pickaxe")).unwrap();
        let Protocol::ItemStackRequestPacket(packet) = packet else { panic!("expected stack request"); };
        assert_eq!(packet.requests[0].strings_to_filter, ["My pickaxe"]);
        let ItemStackRequestActionType::Place { source, .. } = &packet.requests[0].actions[1] else {
            panic!("expected result transfer");
        };
        assert_eq!(source.raw_id, request_id);
        inventory.observe(&Protocol::ItemStackResponsePacket(Box::new(ItemStackResponsePacket {
            responses: vec![ItemStackResponseInfo {
                result: ItemStackNetResult::Success,
                client_request_id: request_id,
                containers: Some(vec![ItemStackResponseContainerInfo {
                    container_name: FullContainerName { container: ContainerEnumName::CombinedHotbarAndInventoryContainer, dynamic_id: None },
                    slots: vec![ItemStackResponseSlotInfo {
                        slot: 0, requested_slot: 0, amount: 1, item_stack_net_id: Some(20),
                        custom_name: RedactableString { unredacted: "My pickaxe".into(), redacted: None },
                        durability_correction: 0,
                    }],
                }]),
            }],
        })), None);
        inventory.note_resync_request();
        inventory.replace(&[Stack { id: 5, stack_size: 1, net_id: Some(19), ..empty_stack() }]);
        assert!(!inventory.content_is_verified());
        let result = Stack { id: 5, stack_size: 1, net_id: Some(20), user_data_buffer: vec![42], ..empty_stack() };
        inventory.replace(std::slice::from_ref(&result));
        assert!(inventory.content_is_verified());
        assert_eq!(inventory.equipment(0).unwrap().user_data_buffer, vec![42]);
    }

    #[test]
    fn manual_resync_before_move_blocks_move_even_after_content() {
        let mut inventory = Inventory::default();
        let stack = Stack { id: 7, stack_size: 3, net_id: Some(11), ..empty_stack() };
        inventory.replace(&[stack.clone()]);
        assert!(inventory.prepare_move_to_empty(0, 1).is_some());
        inventory.note_resync_request();
        assert!(inventory.begin_move_to_empty(0, 1).is_none());
        inventory.replace(&[stack]);
        // InventoryContent carries no request ID, so it cannot prove that no
        // earlier resync response is still in flight.
        assert!(inventory.begin_move_to_empty(0, 1).is_none());
    }

    #[test]
    fn world_reset_does_not_forget_unconfirmed_resync() {
        let mut inventory = Inventory::default();
        let stack = Stack { id: 7, stack_size: 3, net_id: Some(11), ..empty_stack() };
        inventory.replace(&[stack.clone()]);
        inventory.note_resync_request();
        inventory.reset_world();
        inventory.replace(&[stack]);
        assert!(inventory.begin_move_to_empty(0, 1).is_none());
    }

    #[test]
    fn begin_move_reserves_id_and_blocks_until_matching_response() {
        let mut inventory = Inventory::default();
        inventory.replace(&[Stack { id: 7, stack_size: 3, net_id: Some(11), ..empty_stack() }]);
        assert!(inventory.begin_move_to_empty(0, 0).is_none());
        let (id, packet) = inventory.begin_move_to_empty(0, 1).unwrap();
        assert_eq!(id, -1);
        let Protocol::ItemStackRequestPacket(packet) = packet else { panic!("expected request") };
        assert_eq!(packet.requests[0].client_request_id, id);
        assert_eq!(packet.requests[0].actions.len(), 1);
        assert!(inventory.begin_move_to_empty(0, 2).is_none());
        assert!(inventory.snapshot().is_none());
        inventory.move_send_uncertain(id);
        assert!(!inventory.requests.reconciled());
        assert!(inventory.requests.response(id));
        assert!(inventory.snapshot().is_none());
    }

    #[test]
    fn unanswered_move_times_out_without_unlocking_inventory() {
        let mut inventory = Inventory::default();
        inventory.replace(&[Stack { id: 7, stack_size: 3, net_id: Some(11), ..empty_stack() }]);
        let (id, _) = inventory.begin_move_to_empty(0, 1).unwrap();
        let started = inventory.pending_move.unwrap().1;
        inventory.expire_pending_move(started + Duration::from_secs(4));
        assert!(!inventory.take_resync_attempt(started + Duration::from_secs(4)));
        inventory.expire_pending_move(started + Duration::from_secs(5));
        assert!(inventory.take_resync_attempt(started + Duration::from_secs(5)));
        inventory.replace(&[Stack { id: 7, stack_size: 3, net_id: Some(11), ..empty_stack() }]);
        assert!(inventory.snapshot().is_none());
        assert!(!inventory.requests.reconciled());
        assert!(inventory.requests.response(id));
        assert!(inventory.snapshot().is_none());
    }

    #[test]
    fn late_response_does_not_reset_resync_retry_budget() {
        use bedrock::protocol::v662::packets::ItemStackResponsePacket;
        use bedrock::protocol::v2168::enums::ItemStackNetResult;
        use bedrock::protocol::v2193::types::ItemStackResponseInfo;

        let mut inventory = Inventory::default();
        inventory.replace(&[Stack { id: 7, stack_size: 3, net_id: Some(11), ..empty_stack() }]);
        let (id, _) = inventory.begin_move_to_empty(0, 1).unwrap();
        let start = inventory.pending_move.unwrap().1;
        inventory.expire_pending_move(start + Duration::from_secs(5));
        assert!(inventory.take_resync_attempt(start + Duration::from_secs(5)));
        assert!(inventory.take_resync_attempt(start + Duration::from_secs(10)));
        inventory.observe(&Protocol::ItemStackResponsePacket(Box::new(ItemStackResponsePacket {
            responses: vec![ItemStackResponseInfo {
                result: ItemStackNetResult::Error,
                client_request_id: id,
                containers: None,
            }],
        })), None);
        assert!(!inventory.take_resync_attempt(start + Duration::from_secs(14)));
        assert!(inventory.take_resync_attempt(start + Duration::from_secs(15)));
        assert!(!inventory.take_resync_attempt(start + Duration::from_secs(20)));
        assert!(inventory.snapshot().is_none());
    }

    #[test]
    fn server_inventory_transaction_updates_only_main_container_slots() {
        use bedrock::protocol::v1001::types::InventoryAction;
        use bedrock::protocol::v2193::{packets::InventoryTransactionPacket, types::InventorySource};

        let mut inventory = Inventory::default();
        let original = Stack { id: 7, stack_size: 2, net_id: Some(10), ..empty_stack() };
        inventory.replace(&[original.clone()]);
        let action = |source_type, container_id, slot, to_item_descriptor| InventoryAction {
            source: InventorySource { source_type, container_id, flags: None },
            slot,
            from_item_descriptor: original.clone(),
            to_item_descriptor,
        };
        let updated = Stack { stack_size: 3, net_id: Some(11), ..original.clone() };
        let packet = |data| Protocol::InventoryTransactionPacket(Box::new(
            InventoryTransactionPacket {
                legacy_request_id: 0,
                legacy_set_item_slots: None,
                actions: vec![
                    action(InventorySourceKind::WorldInteraction, None, 0, empty_stack()),
                    action(InventorySourceKind::Container, Some(1), 0, empty_stack()),
                    action(InventorySourceKind::Container, Some(0), 0, updated.clone()),
                    action(InventorySourceKind::Container, Some(0), 99, empty_stack()),
                ],
                data,
            }
        ));
        inventory.observe(&packet(InventoryTransactionData::InventoryMismatch), None);
        assert_eq!(inventory.equipment(0).unwrap().stack_size, 2);
        inventory.observe(&packet(InventoryTransactionData::Normal), None);
        let item = inventory.equipment(0).unwrap();
        assert_eq!(item.stack_size, 3);
        assert_eq!(item.net_id, Some(11));
        // A duplicate transaction is harmless if its destination is current.
        inventory.observe(&packet(InventoryTransactionData::Normal), None);
        assert!(inventory.snapshot().is_some());
        let divergent = Protocol::InventoryTransactionPacket(Box::new(
            InventoryTransactionPacket {
                legacy_request_id: 0,
                legacy_set_item_slots: None,
                actions: vec![action(
                    InventorySourceKind::Container,
                    Some(0),
                    0,
                    Stack { id: 8, stack_size: 1, ..empty_stack() },
                )],
                data: InventoryTransactionData::Normal,
            }
        ));
        inventory.observe(&divergent, None);
        assert!(inventory.snapshot().is_none());
        assert!(inventory.equipment(0).is_none());
        let now = Instant::now();
        assert!(inventory.take_resync_attempt(now));
        assert!(!inventory.take_resync_attempt(now + Duration::from_secs(4)));
        assert!(inventory.take_resync_attempt(now + Duration::from_secs(5)));
        assert!(inventory.take_resync_attempt(now + Duration::from_secs(10)));
        assert!(!inventory.take_resync_attempt(now + Duration::from_secs(15)));
        inventory.replace(&[updated]);
        assert_eq!(inventory.equipment(0).unwrap().stack_size, 3);
        assert!(!inventory.take_resync_attempt(now + Duration::from_secs(20)));
    }

    #[test]
    fn matched_stack_response_blocks_inventory_until_reconciled() {
        use bedrock::protocol::v662::packets::ItemStackResponsePacket;
        use bedrock::protocol::v2168::enums::ItemStackNetResult;
        use bedrock::protocol::v2193::types::ItemStackResponseInfo;

        for (result, expected_success) in [
            (ItemStackNetResult::Success, true),
            (ItemStackNetResult::Error, false),
        ] {
            let mut inventory = Inventory::default();
            inventory.replace(&[Stack { id: 7, stack_size: 2, ..empty_stack() }]);
            let id = inventory.requests.reserve().unwrap();
            let response = |client_request_id, result| Protocol::ItemStackResponsePacket(Box::new(
                ItemStackResponsePacket {
                    responses: vec![ItemStackResponseInfo {
                        result,
                        client_request_id,
                        containers: None,
                    }],
                }
            ));
            inventory.observe(&response(id - 2, ItemStackNetResult::Success), None);
            assert_eq!(inventory.last_matched_response, None);
            assert!(!inventory.requests.reconciled());
            assert!(!inventory.take_resync_attempt(Instant::now()));
            inventory.observe(&response(id, result), None);
            assert_eq!(inventory.last_matched_response, Some((id, expected_success)));
            inventory.observe(&response(id, ItemStackNetResult::Success), None);
            assert_eq!(inventory.last_matched_response, Some((id, expected_success)));
            let now = Instant::now();
            // Unsolicited content before the resync request must not cancel it.
            inventory.replace(&[Stack { id: 9, stack_size: 1, ..empty_stack() }]);
            assert!(inventory.snapshot().is_none());
            assert!(inventory.equipment(0).is_none());
            assert!(inventory.take_resync_attempt(now));
            inventory.replace(&[Stack { id: 9, stack_size: 1, ..empty_stack() }]);
            assert!(!inventory.take_resync_attempt(now + Duration::from_secs(4)));
            assert!(inventory.take_resync_attempt(now + Duration::from_secs(5)));
            assert!(inventory.requests.reconciled());
            inventory.replace(&[Stack { id: 9, stack_size: 1, ..empty_stack() }]);
            assert!(!inventory.take_resync_attempt(now + Duration::from_secs(10)));
            assert_eq!(inventory.equipment(0).unwrap().id, 9);
        }
    }

    #[test]
    fn hotbar_combines_inventory_replacements_slot_updates_and_local_selection() {
        let mut inventory = Inventory::default();
        let stack = Stack { id: 7, stack_size: 32, ..empty_stack() };
        let content = |inventory_id, slots| Protocol::InventoryContentPacket(Box::new(InventoryContentPacket {
            inventory_id, slots,
            container_name_data: FullContainerName {
                container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                dynamic_id: None,
            },
            storage_item: empty_stack(),
        }));
        inventory.observe(&content(120, vec![stack.clone()]), Some(8));
        assert!(inventory.snapshot().is_none());
        inventory.observe(&content(0, vec![stack.clone()]), Some(8));
        inventory.observe(&Protocol::InventorySlotPacket(Box::new(InventorySlotPacket {
            container_id: 0, slot: 4, container_name_data: None, storage_item: None,
            item: Stack { stack_size: 5, ..stack.clone() },
        })), Some(8));
        inventory.observe(&Protocol::MobEquipmentPacket(Box::new(MobEquipmentPacket {
            target_runtime_id: ActorRuntimeID(3), item: stack, slot: 2, selected_slot: 2,
            container_id: ContainerID::INVENTORY,
        })), Some(8));
        let hotbar = |selected_slot, should_select_slot| Protocol::PlayerHotbarPacket(Box::new(
            PlayerHotbarPacket { selected_slot, should_select_slot, container_id: ContainerID::INVENTORY }
        ));
        inventory.observe(&hotbar(2, false), Some(8));
        assert_eq!(inventory.selected, 0);
        inventory.observe(&hotbar(4, true), Some(8));
        inventory.observe(&hotbar(40, true), Some(8));
        let snapshot = inventory.snapshot().unwrap();
        assert_eq!(snapshot.selected, 4);
        assert_eq!(snapshot.slots[0].as_ref().unwrap().count, 32);
        assert!(snapshot.slots[2].is_none());
        assert_eq!(inventory.equipment(4).unwrap().stack_size, 5);
        inventory.observe(&content(0, vec![]), Some(8));
        assert_eq!(inventory.equipment(4).unwrap().id, 0);
        assert!(inventory.equipment(9).is_none());
    }

    #[test]
    fn supports_detailed_inventory_equip_armor_drop_and_craft() {
        use bedrock::protocol::v662::packets::ItemStackResponsePacket;
        use bedrock::protocol::v712::types::ItemStackResponseContainerInfo;
        use bedrock::protocol::v2168::{
            enums::ItemStackNetResult,
            packets::CraftingDataPacket,
            types::{
                CraftingItemDescriptor, CraftingRecipeIngredient, NetworkItemInstanceDescriptor,
                RedactableString, ShapelessRecipe,
            },
        };
        use bedrock::protocol::v2193::types::{ItemStackResponseInfo, ItemStackResponseSlotInfo};

        let mut inv = Inventory::default();
        inv.names.insert(10, "minecraft:diamond_chestplate".into());
        inv.names.insert(11, "minecraft:oak_planks".into());
        inv.names.insert(12, "minecraft:stick".into());
        inv.names.insert(13, "minecraft:shield".into());

        inv.replace(&[
            Stack { id: 10, stack_size: 1, net_id: Some(100), ..empty_stack() },
            Stack { id: 11, stack_size: 4, net_id: Some(101), ..empty_stack() },
        ]);
        inv.observe(&Protocol::InventorySlotPacket(Box::new(InventorySlotPacket {
            container_id: 119,
            slot: 0,
            container_name_data: None,
            storage_item: None,
            item: Stack { id: 13, stack_size: 1, ..empty_stack() },
        })), Some(1));

        let details = inv.detailed_snapshot();
        assert_eq!(details["ready"], true);
        assert_eq!(details["offhand"]["name"], "minecraft:shield");
        assert_eq!(details["slots"].as_array().unwrap().len(), 2);

        // Equip armor infers torso for chestplate and updates armor slot on success response.
        let prep = inv.begin_equip_armor(0, None).unwrap();
        let req_id = match prep {
            EquipArmorPrep::StackRequest { request_id, armor_slot, .. } => {
                assert_eq!(armor_slot, ArmorSlot::Torso);
                request_id
            }
            _ => panic!("expected stack request"),
        };
        inv.observe(&Protocol::ItemStackResponsePacket(Box::new(ItemStackResponsePacket {
            responses: vec![ItemStackResponseInfo {
                result: ItemStackNetResult::Success,
                client_request_id: req_id,
                containers: Some(vec![
                    ItemStackResponseContainerInfo {
                        container_name: FullContainerName {
                            container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                            dynamic_id: None,
                        },
                        slots: vec![ItemStackResponseSlotInfo {
                            requested_slot: 0, slot: 0, amount: 0, item_stack_net_id: None,
                            custom_name: RedactableString { unredacted: String::new(), redacted: None },
                            durability_correction: 0,
                        }],
                    },
                    ItemStackResponseContainerInfo {
                        container_name: FullContainerName {
                            container: ContainerEnumName::ArmorContainer,
                            dynamic_id: None,
                        },
                        slots: vec![ItemStackResponseSlotInfo {
                            requested_slot: 1, slot: 1, amount: 1, item_stack_net_id: Some(200),
                            custom_name: RedactableString { unredacted: String::new(), redacted: None },
                            durability_correction: 0,
                        }],
                    },
                ]),
            }],
        })), Some(1));
        assert_eq!(inv.armor_points(), Some(8));

        // CraftingDataPacket registers stick recipe matching minecraft:planks tag -> oak_planks in slot 1.
        inv.observe(&Protocol::CraftingDataPacket(Box::new(CraftingDataPacket {
            shaped_recipes: Vec::new(),
            shapeless_recipes: vec![ShapelessRecipe {
                recipe_unique_id: "minecraft:stick".into(),
                ingredient_list: vec![CraftingRecipeIngredient {
                    descriptor: CraftingItemDescriptor::ItemTag { item_tag: "minecraft:planks".into() },
                    stack_size: 2,
                }],
                production_list: vec![NetworkItemInstanceDescriptor {
                    id: 12,
                    stack_size: 4,
                    aux_value: 0,
                    block_runtime_id: 0,
                    user_data_buffer: Vec::new(),
                }],
                recipe_id: uuid::Uuid::nil(),
                recipe_tag: "inventory".into(),
                priority: 0,
                unlocking_requirement: None,
                network_id: 77,
            }],
            multi_recipes: Vec::new(),
            user_data_shapeless_recipes: Vec::new(),
            shapeless_chemistry_recipes: Vec::new(),
            shaped_chemistry_recipes: Vec::new(),
            smithing_transform_recipes: Vec::new(),
            smithing_trim_recipes: Vec::new(),
            potion_mixes: Vec::new(),
            container_mixes: Vec::new(),
            material_reducers: Vec::new(),
            clear_recipes: false,
        })), Some(1));

        let (_, _, craft_meta) = inv.begin_craft(Some("stick"), None, 1, None).unwrap();
        assert_eq!(craft_meta["recipe_network_id"], 77);
        assert_eq!(craft_meta["output_item"], "minecraft:stick");
        assert_eq!(craft_meta["output_count"], 4);

        // Drop item fallback without net_id produces legacy InventoryTransactionPacket.
        inv.pending_move = None;
        inv.pending_stack_op = None;
        inv.requests = Default::default();
        inv.set_slot(3, &Stack { id: 12, stack_size: 4, net_id: None, ..empty_stack() });
        let drop = inv.begin_drop_item(Some(3), Some(2), false).unwrap();
        assert!(drop.request_id.is_none());
        assert_eq!(drop.count, 2);
    }

    #[test]
    fn equip_item_and_consumable_lookup_work() {
        let mut inv = Inventory::default();
        inv.names.insert(20, "minecraft:diamond_sword".into());
        inv.names.insert(21, "minecraft:shield".into());
        inv.names.insert(22, "minecraft:cooked_beef".into());

        inv.replace(&[
            Stack { id: 22, stack_size: 8, net_id: Some(301), ..empty_stack() }, // slot 0 (hotbar)
            Stack { id: 0, stack_size: 0, ..empty_stack() },
            Stack { id: 0, stack_size: 0, ..empty_stack() },
            Stack { id: 0, stack_size: 0, ..empty_stack() },
            Stack { id: 0, stack_size: 0, ..empty_stack() },
            Stack { id: 0, stack_size: 0, ..empty_stack() },
            Stack { id: 0, stack_size: 0, ..empty_stack() },
            Stack { id: 0, stack_size: 0, ..empty_stack() },
            Stack { id: 0, stack_size: 0, ..empty_stack() },
            Stack { id: 20, stack_size: 1, net_id: Some(302), ..empty_stack() }, // slot 9 (backpack)
            Stack { id: 21, stack_size: 1, net_id: Some(303), ..empty_stack() }, // slot 10 (backpack)
        ]);

        assert_eq!(inv.find_consumable_slot(None, None).unwrap(), 0);

        match inv.begin_equip_item(None, Some("diamond_sword"), None, None).unwrap() {
            EquipItemPrep::MoveToHotbarAndSelect { from_slot, hotbar_slot, .. } => {
                assert_eq!(from_slot, 9);
                assert_eq!(hotbar_slot, 1);
            }
            _ => panic!("expected move to hotbar"),
        }

        // Reset request state to test offhand inference on shield.
        inv.pending_move = None;
        inv.pending_stack_op = None;
        inv.requests = Default::default();
        match inv.begin_equip_item(None, Some("shield"), None, None).unwrap() {
            EquipItemPrep::OffhandStackRequest { slot, .. } => assert_eq!(slot, 10),
            _ => panic!("expected offhand request"),
        }
        assert!(inv.sync_state_json()["ready"] == true);
    }
}
