use crate::Protocol;
use crate::registry::{vanilla_item, vanilla_item_by_name};
use anyhow::{Context, Result, bail, ensure};
use base64::{Engine, engine::general_purpose::STANDARD};
use bedrock::protocol::v662::enums::ContainerID;
use bedrock::protocol::v662::types::InventoryTransactionData;
use bedrock::protocol::v1001::types::{InventoryAction, InventorySourceKind};
use bedrock::protocol::v2168::types::NetworkItemStackDescriptorV2 as Stack;
use bedrock::protocol::v2193::packets::InventoryTransactionPacket;
use bedrock::protocol::v2193::types::InventorySource;
use bedrock::protocol::v2259::enums::{ContainerEnumName, ContainerType};
use mcbe_rs_types::command::{ArmorSlot, EquipTarget, StationAction};
use serde::Serialize;
use serde_json::{Value, json};
use std::collections::{BTreeMap, HashMap};
use std::time::{Duration, Instant};

pub(crate) const HOTBAR_SIZE: usize = 9;
const INVENTORY_SIZE: usize = 36;
const ARMOR_SIZE: usize = 4;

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
pub(crate) struct StoredOutput {
    pub id: i32,
    pub stack_size: u16,
    pub aux_value: u32,
    pub block_runtime_id: u32,
    pub user_data_buffer: Vec<u8>,
}

#[derive(Clone, Debug)]
pub(crate) struct StoredRecipe {
    pub network_id: u32,
    pub recipe_id: String,
    pub recipe_tag: String,
    pub outputs: Vec<StoredOutput>,
    pub ingredients: Vec<StoredIngredient>,
    pub grid_cells: Vec<StoredIngredient>,
    pub shaped: bool,
    pub width: u8,
    pub height: u8,
    pub grid_size: u8,
}

#[derive(Clone, Debug)]
pub(crate) struct CraftPlan {
    pub recipe: StoredRecipe,
    pub count: u8,
    pub destination_slot: Option<usize>,
    pub needs_player_inventory_open: bool,
    pub stages: Vec<(usize, usize, u8)>,
    pub grid_consumptions: Vec<(usize, i8)>,
    pub output_template: Stack,
}

pub(crate) enum PendingStackOp {
    Drop { slot: usize, remaining: u16, original: Stack },
    EquipArmor { slot: usize, armor_idx: usize, revision: u64 },
    EquipOffhand { slot: usize, revision: u64 },
    SwapSlots { from: usize, to: usize, revision: u64 },
    CraftStage {
        src_slot: usize,
        src_original: Stack,
        src_remaining: u16,
        grid_slot: usize,
        staged_stack: Stack,
        grid_total: u16,
    },
    Craft {
        revision: u64,
        destination: usize,
        expected_output: Option<(Stack, Option<Stack>, Vec<usize>)>,
    },
    CreativeTake {
        destination: usize,
        output_stack: Stack,
    },
}

#[derive(Clone, Debug)]
pub(crate) struct CreativeEntry {
    pub creative_net_id: u32,
    pub group_id: u32,
    pub category: String,
    pub group_name: String,
    pub id: i16,
    pub stack_size: u16,
    pub aux_value: u32,
    pub block_runtime_id: u32,
    pub user_data_buffer: Vec<u8>,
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
    creative_items: Vec<CreativeEntry>,
    inventory_revision: u64,
    content_epoch: u64,
    last_matched_response: Option<(i32, bool)>,
    expected_craft_slots: Option<Vec<(usize, u16, Option<i32>)>>,
    drop_resync: Option<(usize, Stack, Option<u16>)>,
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
    synthetic: bool,
    storage_name: Option<ContainerEnumName>,
    dynamic_id: Option<i32>,
    slots: Option<Vec<Stack>>,
    ui_slots: BTreeMap<usize, (Stack, ContainerEnumName)>,
    options: Option<Value>,
    properties: BTreeMap<i32, i32>,
}

impl OpenContainer {
    fn new(id: ContainerID, kind: ContainerType, position: Option<[i32; 3]>, actor_id: i64) -> Self {
        Self {
            id, kind, position, actor_id, synthetic: false, storage_name: None, dynamic_id: None,
            slots: None, ui_slots: BTreeMap::new(), options: None, properties: BTreeMap::new(),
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
            (ContainerType::Inventory, 28..=31) => Name::CraftingInputContainer,
            (ContainerType::Workbench, 32..=40) => Name::CraftingInputContainer,
            (ContainerType::Anvil, 1) => Name::AnvilInputContainer,
            (ContainerType::Anvil, 2) => Name::AnvilMaterialContainer,
            (ContainerType::Enchantment, 14) => Name::EnchantingInputContainer,
            (ContainerType::Enchantment, 15) => Name::EnchantingMaterialContainer,
            (ContainerType::Grindstone, 16) => Name::GrindstoneInputContainer,
            (ContainerType::Grindstone, 17) => Name::GrindstoneAdditionalContainer,
            (ContainerType::StoneCutter, 3) => Name::StonecutterInputContainer,
            (ContainerType::SmithingTable, 51) => Name::SmithingTableInputContainer,
            (ContainerType::SmithingTable, 52) => Name::SmithingTableMaterialContainer,
            (ContainerType::SmithingTable, 53) => Name::SmithingTableTemplateContainer,
            (ContainerType::Loom, 9) => Name::LoomInputContainer,
            (ContainerType::Loom, 10) => Name::LoomDyeContainer,
            (ContainerType::Loom, 11) => Name::LoomMaterialContainer,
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
            creative_items: Vec::new(),
            inventory_revision: 0,
            content_epoch: 0,
            last_matched_response: None,
            expected_craft_slots: None,
            drop_resync: None,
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
    #[serde(skip_serializing_if = "Vec::is_empty")]
    armor: Vec<Option<ItemSnapshot<'a>>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    offhand: Option<ItemSnapshot<'a>>,
}

#[derive(Serialize)]
struct ItemSnapshot<'a> {
    runtime_id: i16,
    name: Option<&'a str>,
    block_name: Option<&'static str>,
    count: u16,
    #[serde(skip_serializing_if = "Option::is_none")]
    damage: Option<i32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    max_damage: Option<i32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    custom_name: Option<String>,
    #[serde(skip_serializing_if = "std::ops::Not::not")]
    enchanted: bool,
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
                            let fallback_craft_dest = match &op {
                                PendingStackOp::Craft { destination, .. }
                                | PendingStackOp::CreativeTake { destination, .. } => Some(*destination),
                                _ => None,
                            };
                            let applied = self.apply_stack_op_response(op, response);
                            if !applied && let Some(destination) = fallback_craft_dest {
                                self.expected_craft_slots = Self::craft_response_slots(response, destination);
                            }
                            applied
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
                eprintln!(
                    "[bedrock-inventory] ItemComponentPacket: {} entries (total known names: {})",
                    packet.items.len(),
                    self.names.len()
                );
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
                    let Ok(width) = u8::try_from(recipe.width).ok().filter(|&w| (1..=3).contains(&w)).ok_or(()) else {
                        continue;
                    };
                    let Ok(height) = u8::try_from(recipe.height).ok().filter(|&h| (1..=3).contains(&h)).ok_or(()) else {
                        continue;
                    };
                    let grid_cells: Vec<StoredIngredient> = recipe
                        .ingredients
                        .iter()
                        .take(usize::from(width) * usize::from(height))
                        .map(convert_crafting_ingredient)
                        .collect();
                    if grid_cells.len() != usize::from(width) * usize::from(height) {
                        continue;
                    }
                    self.recipes.push(StoredRecipe {
                        network_id: recipe.network_id,
                        recipe_id: recipe.recipe_unique_id.clone(),
                        recipe_tag: recipe.recipe_tag.clone(),
                        shaped: true,
                        width,
                        height,
                        grid_size: if width > 2 || height > 2 { 3 } else { 2 },
                        outputs: recipe
                            .production_list
                            .iter()
                            .map(convert_recipe_output)
                            .collect(),
                        ingredients: grid_cells
                            .iter()
                            .filter(|ing| ing.stack_size > 0 && !matches!(ing.kind, StoredIngredientKind::Empty))
                            .cloned()
                            .collect(),
                        grid_cells,
                    });
                }
                for recipe in packet
                    .shapeless_recipes
                    .iter()
                    .chain(packet.user_data_shapeless_recipes.iter())
                {
                    let mut grid_cells = Vec::new();
                    let mut valid_cells = true;
                    for ing in &recipe.ingredient_list {
                        let converted = convert_crafting_ingredient(ing);
                        if matches!(converted.kind, StoredIngredientKind::Empty) || converted.stack_size <= 0 {
                            continue;
                        }
                        let Ok(units) = usize::try_from(converted.stack_size) else {
                            valid_cells = false;
                            break;
                        };
                        if grid_cells.len().saturating_add(units) > 9 {
                            valid_cells = false;
                            break;
                        }
                        for _ in 0..units {
                            grid_cells.push(StoredIngredient {
                                kind: converted.kind.clone(),
                                stack_size: 1,
                            });
                        }
                    }
                    if !valid_cells || grid_cells.is_empty() {
                        continue;
                    }
                    self.recipes.push(StoredRecipe {
                        network_id: recipe.network_id,
                        recipe_id: recipe.recipe_unique_id.clone(),
                        recipe_tag: recipe.recipe_tag.clone(),
                        shaped: false,
                        width: if grid_cells.len() > 4 { 3 } else { 2 },
                        height: if grid_cells.len() > 4 { 3 } else { 2 },
                        grid_size: if grid_cells.len() > 4 { 3 } else { 2 },
                        outputs: recipe
                            .production_list
                            .iter()
                            .map(convert_recipe_output)
                            .collect(),
                        ingredients: recipe
                            .ingredient_list
                            .iter()
                            .filter(|ing| ing.stack_size > 0)
                            .map(convert_crafting_ingredient)
                            .collect(),
                        grid_cells,
                    });
                }
                let before_names = self.names.len();
                self.infer_item_names_from_recipes();
                let added = self.names.len().saturating_sub(before_names);
                if added > 0 {
                    eprintln!(
                        "[bedrock-inventory] Inferred {added} item names from CraftingDataPacket (total known names: {})",
                        self.names.len()
                    );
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
            Protocol::ContainerSetDataPacket(packet) => {
                if let Some(container) = &mut self.open_container
                    && container.id == packet.container_id
                {
                    container.properties.insert(packet.id, packet.value);
                    self.inventory_revision = self.inventory_revision.wrapping_add(1);
                }
            }
            Protocol::CreativeContentPacket(packet) => {
                self.creative_items.clear();
                for entry in packet.contents.iter().take(4096) {
                    let Some(id) = i16::try_from(entry.item_instance.id).ok().filter(|&id| id != 0) else {
                        continue;
                    };
                    let group = packet.groups.get(entry.group_id as usize);
                    let category = group
                        .map(|g| format!("{:?}", g.category).to_ascii_lowercase())
                        .unwrap_or_else(|| "items".to_owned());
                    let group_name = group.map(|g| g.name.clone()).unwrap_or_default();
                    self.creative_items.push(CreativeEntry {
                        creative_net_id: entry.creative_net_id,
                        group_id: entry.group_id,
                        category,
                        group_name,
                        id,
                        stack_size: entry.item_instance.stack_size.max(1),
                        aux_value: entry.item_instance.aux_value,
                        block_runtime_id: entry.item_instance.block_runtime_id as u32,
                        user_data_buffer: entry.item_instance.user_data_buffer.clone(),
                    });
                }
            }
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
                        "enchantments": entry
                            .enchants
                            .equip_enchantments
                            .iter()
                            .chain(&entry.enchants.held_enchantments)
                            .chain(&entry.enchants.self_enchantments)
                            .map(|enchantment| json!({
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
                        let keep_existing_net_id = self.slots.get(slot).and_then(Option::as_ref).is_some_and(|cur| {
                            cur.net_id.is_some_and(|id| id > 0)
                                && !packet.item.net_id.is_some_and(|id| id > 0)
                                && cur.id == packet.item.id
                                && cur.stack_size == packet.item.stack_size
                                && cur.aux_value == packet.item.aux_value
                                && cur.block_runtime_id == packet.item.block_runtime_id
                                && cur.user_data_buffer == packet.item.user_data_buffer
                        });
                        if self.requests.is_ready() && !keep_existing_net_id {
                            self.set_slot(slot, &packet.item);
                        }
                    }
                    if let Ok(slot) = u32::try_from(packet.selected_slot) {
                        self.select(slot);
                    }
                } else if packet.container_id == ContainerID::OFFHAND && self.requests.is_ready() {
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
        // Preserve session-wide item registry names and durabilities across StartGame
        // so packet reordering or world/dimension reloads never wipe non-block item names.
        let names = std::mem::take(&mut self.names);
        let max_durability = std::mem::take(&mut self.max_durability);
        *self = Self::default();
        self.requests = requests;
        self.resync_requested = resync_requested;
        self.names = names;
        self.max_durability = max_durability;
    }

    fn infer_item_names_from_recipes(&mut self) {
        for recipe in &self.recipes {
            if recipe.outputs.len() != 1 {
                continue;
            }
            let out = &recipe.outputs[0];
            let Ok(out_id) = i16::try_from(out.id) else {
                continue;
            };
            if out_id == 0 || self.names.contains_key(&out_id) {
                continue;
            }
            if let Some(inferred) = infer_vanilla_item_name_from_recipe_id(&recipe.recipe_id) {
                self.names.insert(out_id, inferred.to_owned());
            } else if let Some(block) = crate::registry::state(out.block_runtime_id) {
                self.names.insert(out_id, block.name.clone());
            }
        }
    }

    fn replace(&mut self, stacks: &[Stack]) {
        // Some servers send an empty list rather than 36 explicit empty stacks.
        self.content_epoch = self.content_epoch.wrapping_add(1);
        self.inventory_revision = self.inventory_revision.wrapping_add(1);
        self.ready = true;
        if self.drop_resync.as_ref().is_some_and(|(slot, original, remaining)| match remaining {
            // The server definitively rejected this request: wait for explicit resync confirmation.
            None => self.resync_requested,
            Some(0) => stacks.get(*slot).is_none_or(|stack| stack.id == 0 || stack.stack_size == 0),
            Some(count) => stacks.get(*slot).is_some_and(|stack| {
                stack.id == original.id && stack.aux_value == original.aux_value
                    && stack.block_runtime_id == original.block_runtime_id && stack.stack_size == *count
                    && stack.net_id.is_some_and(|id| id > 0)
            }),
        }) && self.requests.reconciled() {
            self.drop_resync = None;
        }
        if self.expected_craft_slots.as_ref().is_some_and(|changes| changes.iter().all(|&(index, count, net_id)| {
            match stacks.get(index) {
                Some(stack) if stack.id != 0 && stack.stack_size != 0 => stack.stack_size == count && stack.net_id == net_id,
                _ => count == 0 && net_id.is_none(),
            }
        })) && self.requests.reconciled() {
            self.expected_craft_slots = None;
            self.resync_requested = false;
        }
        // Once an InventoryMismatch resync request has been sent and no specific
        // craft output validation is pending, a fresh InventoryContentPacket
        // reconciles any completed ItemStackRequest (e.g., transfer/equip/drop).
        if self.resync_requested && self.expected_craft_slots.is_none() {
            let _ = self.requests.reconciled();
            self.drop_resync = None;
        }
        // A content packet can arrive before a request's response or before
        // the mismatch request was sent. It is not an acknowledgement.
        if self.requests.is_ready() {
            self.resync_requested = false;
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
            if container.container_name.dynamic_id.is_some() {
                continue;
            }
            for slot in &container.slots {
                let Some(index) = (match container.container_name.container {
                    ContainerEnumName::CombinedHotbarAndInventoryContainer => {
                        usize::try_from(slot.slot).ok().filter(|&i| i < INVENTORY_SIZE)
                    }
                    ContainerEnumName::HotbarContainer => {
                        usize::try_from(slot.slot).ok().filter(|&i| i < HOTBAR_SIZE)
                    }
                    ContainerEnumName::InventoryContainer => {
                        usize::try_from(slot.slot).ok().and_then(|s| {
                            if s + HOTBAR_SIZE == destination {
                                Some(s + HOTBAR_SIZE)
                            } else if (HOTBAR_SIZE..INVENTORY_SIZE).contains(&s) {
                                Some(s)
                            } else if s + HOTBAR_SIZE < INVENTORY_SIZE {
                                Some(s + HOTBAR_SIZE)
                            } else {
                                None
                            }
                        })
                    }
                    _ => continue,
                }) else {
                    return None;
                };
                let count = u16::try_from(slot.amount).ok()?;
                let normalized_net_id = if count == 0 { None } else { slot.item_stack_net_id };
                if slot.slot != slot.requested_slot
                    || changes.iter().any(|&(seen, _, _)| index == seen)
                    || (count == 0 && !matches!(slot.item_stack_net_id, None | Some(0)))
                    || (count > 0 && normalized_net_id.is_none_or(|id| id <= 0))
                {
                    return None;
                }
                changes.push((index, count, normalized_net_id));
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
            .filter_map(|stack| self.item_name(stack.id))
            .filter_map(|name| vanilla_item_by_name(name)?.defense)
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
    ) -> Option<(bedrock::protocol::v2259::enums::ItemStackRequestActionType<Protocol>, PendingTransfer)> {
        use bedrock::protocol::v2168::types::ItemStackRequestSlotInfo;
        use bedrock::protocol::v729::types::FullContainerName;
        use bedrock::protocol::v2259::enums::ItemStackRequestActionType;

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
            (ContainerType::Inventory | ContainerType::Workbench, Name::CraftingInputContainer)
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
    ) -> Option<bedrock::protocol::v2259::enums::ItemStackRequestActionType<Protocol>> {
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
        let matches_endpoint = |slot: &bedrock::protocol::v2193::types::ItemStackResponseSlotInfo<Protocol>,
                                endpoint: TransferSlot,
                                expected_container: &ContainerEnumName,
                                expected_index: i8,
                                actual_container: &ContainerEnumName|
         -> bool {
            let wire_slot = slot.slot;
            match endpoint {
                TransferSlot::Inventory(inv_idx) => match actual_container {
                    ContainerEnumName::CombinedHotbarAndInventoryContainer => {
                        wire_slot == expected_index
                    }
                    ContainerEnumName::HotbarContainer => {
                        inv_idx < HOTBAR_SIZE && wire_slot == expected_index
                    }
                    ContainerEnumName::InventoryContainer => {
                        inv_idx >= HOTBAR_SIZE
                            && usize::try_from(wire_slot)
                                .ok()
                                .is_some_and(|s| s == inv_idx || s + HOTBAR_SIZE == inv_idx)
                    }
                    _ => false,
                },
                _ => {
                    wire_slot == expected_index
                        && std::mem::discriminant(actual_container)
                            == std::mem::discriminant(expected_container)
                }
            }
        };
        let mut source = None;
        let mut destination = None;
        for container in containers {
            if container.container_name.dynamic_id.is_some() {
                return false;
            }
            for slot in &container.slots {
                if matches_endpoint(slot, from, &source_container, source_index, &container.container_name.container)
                    && source.is_none()
                {
                    source = Some(slot);
                } else if matches_endpoint(slot, to, &dest_container, dest_index, &container.container_name.container)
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
                    matches!(slot.item_stack_net_id, None | Some(0))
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
        use bedrock::protocol::v2259::enums::ContainerEnumName;

        let op = match op {
            PendingStackOp::Drop { slot, remaining, original } => {
                let success = matches!(response.result, ItemStackNetResult::Success);
                if success && !self.resync_needed && !self.resync_requested
                    && self.apply_drop_response(slot, remaining, &original, response)
                {
                    return true;
                }
                self.drop_resync = Some((slot, original, success.then_some(remaining)));
                return false;
            }
            PendingStackOp::CraftStage {
                src_slot,
                src_original,
                src_remaining,
                grid_slot,
                staged_stack,
                grid_total,
            } => {
                return !self.resync_needed
                    && !self.resync_requested
                    && self.apply_craft_stage_response(
                        src_slot,
                        &src_original,
                        src_remaining,
                        grid_slot,
                        &staged_stack,
                        grid_total,
                        response,
                    );
            }
            PendingStackOp::Craft {
                destination,
                expected_output: Some((output_stack, dest_before, grid_slots)),
                ..
            } => {
                return !self.resync_needed
                    && !self.resync_requested
                    && self.apply_craft_response(
                        destination,
                        &output_stack,
                        dest_before.as_ref(),
                        &grid_slots,
                        response,
                    );
            }
            PendingStackOp::CreativeTake {
                destination,
                output_stack,
                ..
            } => {
                return !self.resync_needed
                    && !self.resync_requested
                    && self.apply_creative_take_response(destination, &output_stack, response);
            }
            other => other,
        };
        let revision = match &op {
            PendingStackOp::EquipArmor { revision, .. }
            | PendingStackOp::EquipOffhand { revision, .. }
            | PendingStackOp::SwapSlots { revision, .. }
            | PendingStackOp::Craft { revision, .. } => *revision,
            PendingStackOp::Drop { .. }
            | PendingStackOp::CraftStage { .. }
            | PendingStackOp::CreativeTake { .. } => unreachable!(),
        };
        if !matches!(response.result, ItemStackNetResult::Success)
            || revision != self.inventory_revision
        {
            return false;
        }
        match op {
            PendingStackOp::Drop { .. }
            | PendingStackOp::CraftStage { .. }
            | PendingStackOp::CreativeTake { .. } => unreachable!(),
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
                let Some(mut dst_item) = self.slots.get(to).and_then(Clone::clone) else {
                    return false;
                };
                let Some(containers) = &response.containers else { return false };
                if !containers.iter().all(|c| c.container_name.dynamic_id.is_none()
                    && matches!(c.container_name.container, ContainerEnumName::CombinedHotbarAndInventoryContainer))
                {
                    return false;
                }
                let Some(changes) = Self::craft_response_slots(response, to) else { return false };
                if changes.len() != 2 { return false; }
                for (index, count, net_id) in changes {
                    if index == from && count == dst_item.stack_size {
                        dst_item.net_id = net_id;
                    } else if index == to && count == src_item.stack_size {
                        src_item.net_id = net_id;
                    } else {
                        return false;
                    }
                }
                self.set_slot(from, &dst_item);
                self.set_slot(to, &src_item);
                true
            }
            PendingStackOp::Craft { .. } => {
                // Workstation actions (anvil/enchant/grindstone/trade) produce server-determined NBT; resync.
                false
            }
        }
    }

    #[expect(clippy::too_many_arguments, reason = "validates both source inventory slot and destination grid slot")]
    fn apply_craft_stage_response(
        &mut self,
        src_slot: usize,
        src_original: &Stack,
        src_remaining: u16,
        grid_slot: usize,
        staged_stack: &Stack,
        grid_total: u16,
        response: &bedrock::protocol::v2193::types::ItemStackResponseInfo<Protocol>,
    ) -> bool {
        use bedrock::protocol::v2168::enums::ItemStackNetResult;
        if !matches!(response.result, ItemStackNetResult::Success) {
            return false;
        }
        let Some(containers) = &response.containers else { return false };
        let mut src_entry = None;
        let mut grid_entry = None;
        for container in containers {
            if container.container_name.dynamic_id.is_some() {
                return false;
            }
            for slot in &container.slots {
                let is_src = match container.container_name.container {
                    ContainerEnumName::CombinedHotbarAndInventoryContainer => {
                        usize::try_from(slot.slot).ok() == Some(src_slot)
                    }
                    ContainerEnumName::HotbarContainer => {
                        src_slot < HOTBAR_SIZE && usize::try_from(slot.slot).ok() == Some(src_slot)
                    }
                    ContainerEnumName::InventoryContainer => {
                        src_slot >= HOTBAR_SIZE
                            && usize::try_from(slot.slot)
                                .ok()
                                .is_some_and(|s| s == src_slot || s + HOTBAR_SIZE == src_slot)
                    }
                    _ => false,
                };
                let is_grid = matches!(
                    container.container_name.container,
                    ContainerEnumName::CraftingInputContainer
                ) && (usize::try_from(slot.slot).ok() == Some(grid_slot)
                    || usize::try_from(slot.requested_slot).ok() == Some(grid_slot));
                if is_src && src_entry.is_none() {
                    src_entry = Some(slot);
                } else if is_grid && grid_entry.is_none() {
                    grid_entry = Some(slot);
                } else {
                    return false;
                }
            }
        }
        let (Some(src), Some(grid)) = (src_entry, grid_entry) else { return false };
        let grid_net_id = grid.item_stack_net_id.filter(|&id| id > 0);
        let src_net_id = src.item_stack_net_id.filter(|&id| id > 0);
        if u16::try_from(src.amount).ok() != Some(src_remaining)
            || u16::try_from(grid.amount).ok() != Some(grid_total)
            || grid_net_id.is_none()
            || (src_remaining == 0 && !matches!(src.item_stack_net_id, None | Some(0)))
            || (src_remaining != 0 && src_net_id.is_none())
        {
            return false;
        }
        let cur_src = self.slots.get(src_slot).and_then(Option::as_ref);
        let src_compatible = same_stack(cur_src, src_original)
            || (src_remaining == 0 && cur_src.is_none())
            || (src_remaining != 0
                && cur_src.is_some_and(|cur| {
                    cur.id == src_original.id
                        && cur.stack_size == src_remaining
                        && cur.aux_value == src_original.aux_value
                        && cur.block_runtime_id == src_original.block_runtime_id
                        && cur.user_data_buffer == src_original.user_data_buffer
                }));
        if !src_compatible || self.open_container.is_none() {
            return false;
        }
        if src_remaining == 0 {
            self.set_slot(src_slot, &empty_stack());
        } else {
            let mut next_src = src_original.clone();
            next_src.stack_size = src_remaining;
            next_src.net_id = src_net_id;
            self.set_slot(src_slot, &next_src);
        }
        let mut next_grid = staged_stack.clone();
        next_grid.stack_size = grid_total;
        next_grid.net_id = grid_net_id;
        self.set_transfer_slot(TransferSlot::Container(grid_slot), &next_grid);
        true
    }

    fn apply_creative_take_response(
        &mut self,
        destination: usize,
        output_stack: &Stack,
        response: &bedrock::protocol::v2193::types::ItemStackResponseInfo<Protocol>,
    ) -> bool {
        use bedrock::protocol::v2168::enums::ItemStackNetResult;
        if !matches!(response.result, ItemStackNetResult::Success) {
            return false;
        }
        let Some(containers) = &response.containers else {
            return false;
        };
        let mut dest_entry = None;
        for container in containers {
            if container.container_name.dynamic_id.is_some() {
                continue;
            }
            match container.container_name.container {
                ContainerEnumName::CombinedHotbarAndInventoryContainer
                | ContainerEnumName::HotbarContainer
                | ContainerEnumName::InventoryContainer => {
                    for slot in &container.slots {
                        let matches_dest = match container.container_name.container {
                            ContainerEnumName::CombinedHotbarAndInventoryContainer => {
                                usize::try_from(slot.slot).ok() == Some(destination)
                            }
                            ContainerEnumName::HotbarContainer => {
                                destination < HOTBAR_SIZE
                                    && usize::try_from(slot.slot).ok() == Some(destination)
                            }
                            ContainerEnumName::InventoryContainer => {
                                destination >= HOTBAR_SIZE
                                    && usize::try_from(slot.slot)
                                        .ok()
                                        .is_some_and(|s| s == destination || s + HOTBAR_SIZE == destination)
                            }
                            _ => false,
                        };
                        if matches_dest {
                            dest_entry = Some(slot);
                        }
                    }
                }
                // Ignore CreatedOutputContainer leftovers or other auxiliary containers.
                _ => {}
            }
        }
        let Some(dest_slot) = dest_entry else {
            // Some servers deliver the slot via InventorySlotPacket and omit containers in the response.
            return self
                .slots
                .get(destination)
                .and_then(Option::as_ref)
                .is_some_and(|s| s.id == output_stack.id && s.stack_size > 0);
        };
        let Some(dest_net_id) = dest_slot.item_stack_net_id.filter(|&id| id > 0) else {
            return false;
        };
        let Ok(actual_count) = u16::try_from(dest_slot.amount) else {
            return false;
        };
        if actual_count == 0 {
            return false;
        }
        let mut confirmed = output_stack.clone();
        confirmed.stack_size = actual_count;
        confirmed.net_id = Some(dest_net_id);
        self.set_slot(destination, &confirmed);
        true
    }

    fn apply_craft_response(
        &mut self,
        destination: usize,
        output_stack: &Stack,
        dest_before: Option<&Stack>,
        grid_slots: &[usize],
        response: &bedrock::protocol::v2193::types::ItemStackResponseInfo<Protocol>,
    ) -> bool {
        use bedrock::protocol::v2168::enums::ItemStackNetResult;
        if !matches!(response.result, ItemStackNetResult::Success) {
            return false;
        }
        let Some(containers) = &response.containers else { return false };
        let mut dest_entry = None;
        for container in containers {
            if container.container_name.dynamic_id.is_some() {
                return false;
            }
            match container.container_name.container {
                ContainerEnumName::CraftingInputContainer | ContainerEnumName::CreatedOutputContainer => {
                    for slot in &container.slots {
                        if slot.amount != 0 || !matches!(slot.item_stack_net_id, None | Some(0)) {
                            return false;
                        }
                    }
                }
                ContainerEnumName::CombinedHotbarAndInventoryContainer
                | ContainerEnumName::HotbarContainer
                | ContainerEnumName::InventoryContainer => {
                    for slot in &container.slots {
                        let matches_dest = match container.container_name.container {
                            ContainerEnumName::CombinedHotbarAndInventoryContainer => {
                                usize::try_from(slot.slot).ok() == Some(destination)
                            }
                            ContainerEnumName::HotbarContainer => {
                                destination < HOTBAR_SIZE
                                    && usize::try_from(slot.slot).ok() == Some(destination)
                            }
                            ContainerEnumName::InventoryContainer => {
                                destination >= HOTBAR_SIZE
                                    && usize::try_from(slot.slot)
                                        .ok()
                                        .is_some_and(|s| s == destination || s + HOTBAR_SIZE == destination)
                            }
                            _ => false,
                        };
                        if matches_dest && dest_entry.is_none() {
                            dest_entry = Some(slot);
                        } else {
                            return false;
                        }
                    }
                }
                _ => return false,
            }
        }
        let Some(dest_slot) = dest_entry else { return false };
        let Some(dest_net_id) = dest_slot.item_stack_net_id.filter(|&id| id > 0) else {
            return false;
        };
        if u16::try_from(dest_slot.amount).ok() != Some(output_stack.stack_size) {
            return false;
        }
        let cur_dest = self.slots.get(destination).and_then(Option::as_ref);
        let matches_before = match dest_before {
            None => cur_dest.is_none(),
            Some(prev) => same_stack(cur_dest, prev),
        };
        let matches_pre_update = cur_dest.is_some_and(|cur| {
            cur.id == output_stack.id
                && cur.stack_size == output_stack.stack_size
                && cur.aux_value == output_stack.aux_value
                && cur.block_runtime_id == output_stack.block_runtime_id
        });
        if !matches_before && !matches_pre_update {
            return false;
        }
        if let Some(window) = &mut self.open_container {
            for &g in grid_slots {
                window.ui_slots.remove(&g);
            }
        }
        let mut final_out = output_stack.clone();
        final_out.net_id = Some(dest_net_id);
        self.set_slot(destination, &final_out);
        true
    }

    fn apply_drop_response(
        &mut self,
        slot: usize,
        remaining: u16,
        original: &Stack,
        response: &bedrock::protocol::v2193::types::ItemStackResponseInfo<Protocol>,
    ) -> bool {
        let Some(containers) = &response.containers else { return false; };
        let [container] = containers.as_slice() else { return false; };
        let [change] = container.slots.as_slice() else { return false; };
        let slot_matches = match container.container_name.container {
            ContainerEnumName::CombinedHotbarAndInventoryContainer => {
                usize::try_from(change.slot).ok() == Some(slot)
            }
            ContainerEnumName::HotbarContainer => {
                slot < HOTBAR_SIZE && usize::try_from(change.slot).ok() == Some(slot)
            }
            ContainerEnumName::InventoryContainer => {
                slot >= HOTBAR_SIZE
                    && usize::try_from(change.slot)
                        .ok()
                        .is_some_and(|s| s == slot || s + HOTBAR_SIZE == slot)
            }
            _ => false,
        };
        let net_id = change.item_stack_net_id.filter(|&id| id > 0);
        if !slot_matches || container.container_name.dynamic_id.is_some()
            || u16::try_from(change.amount).ok() != Some(remaining)
            || (remaining == 0 && !matches!(change.item_stack_net_id, None | Some(0)))
            || (remaining != 0 && net_id.is_none())
        {
            return false;
        }
        let mut expected = original.clone();
        expected.stack_size = remaining;
        expected.net_id = net_id;
        let current = self.slots[slot].as_ref();
        if same_stack(current, &expected) {
            return true; // Authoritative slot update arrived first.
        }
        // A pre-response MobEquipmentPacket or InventorySlotPacket may carry the updated
        // count without a server net_id; reconcile it with the authoritative response net_id.
        let count_updated_without_net_id = remaining != 0
            && current.is_some_and(|cur| {
                cur.id == expected.id
                    && cur.stack_size == expected.stack_size
                    && cur.aux_value == expected.aux_value
                    && cur.block_runtime_id == expected.block_runtime_id
                    && cur.user_data_buffer == expected.user_data_buffer
                    && !cur.net_id.is_some_and(|id| id > 0)
            });
        if (!same_stack(current, original) && !count_updated_without_net_id)
            || (remaining != 0 && (!change.custom_name.unredacted.is_empty()
                || change.custom_name.redacted.is_some() || change.durability_correction != 0))
        {
            return false;
        }
        self.set_slot(slot, &expected);
        true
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
            let name = self.stack_item_name(st)?;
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
                        .and_then(|s| self.item_name(s.id))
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
                    .and_then(|s| self.item_name(s.id))
                    .is_some_and(|n| is_consumable_item_name(n))
            })
            .context("no edible food or consumable found in hotbar 0..8")?;
        Ok(slot as u8)
    }

    pub(crate) fn item_name(&self, id: i16) -> Option<&str> {
        self.names
            .get(&id)
            .map(String::as_str)
            .or_else(|| vanilla_item(id).map(|item| item.name.as_str()))
    }

    fn item_max_damage(&self, id: i16) -> Option<i32> {
        self.max_durability.get(&id).copied().or_else(|| {
            vanilla_item_by_name(self.item_name(id)?)?.max_damage
        })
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
            "name": self.stack_item_name(stack),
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
        let max = self.item_max_damage(stack.id).map(i64::from);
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
        if container.synthetic {
            return json!({"open": false});
        }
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
            "properties": container.properties,
        })
    }

    pub(crate) fn container_close_packet(&self) -> Option<(ContainerID, Protocol)> {
        let container = self.open_container.as_ref().filter(|c| !c.synthetic)?;
        Some((container.id, Protocol::ContainerClosePacket(Box::new(
            bedrock::protocol::v685::packets::ContainerClosePacket {
                container_id: container.id,
                container_type: container.kind.clone(),
                server_initiated_close: false,
            },
        ))))
    }

    pub(crate) fn has_open_real_container(&self) -> bool {
        self.open_container.as_ref().is_some_and(|c| !c.synthetic)
    }

    pub(crate) fn has_open_player_inventory(&self) -> bool {
        self.open_container.as_ref().is_some_and(|c| !c.synthetic && matches!(c.kind, ContainerType::Inventory))
    }

    pub(crate) fn open_container_is_inventory_or_workbench(&self) -> bool {
        self.open_container
            .as_ref()
            .is_some_and(|c| matches!(c.kind, ContainerType::Inventory | ContainerType::Workbench))
    }

    pub(crate) fn ensure_synthetic_player_inventory(&mut self) {
        if self.open_container.is_none() {
            let mut window = OpenContainer::new(ContainerID::NONE, ContainerType::Inventory, None, -1);
            window.synthetic = true;
            self.open_container = Some(window);
        }
    }

    pub(crate) fn clear_synthetic_container(&mut self) {
        if self.open_container.as_ref().is_some_and(|c| c.synthetic) {
            self.open_container = None;
        }
    }

    pub(crate) fn slot_item_json(&self, slot: usize) -> Option<Value> {
        self.slots.get(slot).and_then(Option::as_ref).map(|s| self.item_json(s))
    }

    pub(crate) fn creative_slot_item(&self, creative_net_id: u32, slot: usize) -> Option<Value> {
        let entry = self.creative_items.iter().find(|entry| entry.creative_net_id == creative_net_id)?;
        let stack = self.slots.get(slot)?.as_ref()?;
        (stack.id == entry.id && stack.aux_value == entry.aux_value
            && stack.block_runtime_id == entry.block_runtime_id)
            .then(|| self.item_json(stack))
    }

    pub(crate) fn first_empty_slot(&self) -> Option<usize> {
        self.slots.iter().position(Option::is_none)
    }

    pub(crate) fn container_closed(&mut self, id: ContainerID) {
        if self
            .open_container
            .as_ref()
            .is_some_and(|container| id == ContainerID::NONE || container.id == id)
        {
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
        use bedrock::protocol::v2259::enums::{ContainerEnumName, ItemStackRequestActionType};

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
        let item_name = self.stack_item_name(&stack);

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
        use bedrock::protocol::v2259::enums::{ContainerEnumName, ItemStackRequestActionType};

        ensure!(self.ready && self.requests.is_ready() && !self.resync_requested, "inventory is not ready");
        let stack = self.slots.get(slot).and_then(Clone::clone).context("inventory slot is empty")?;
        let item_name = self.stack_item_name(&stack);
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
        use bedrock::protocol::v2259::enums::ItemStackRequestActionType;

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
                remaining: stack.stack_size - drop_count,
                original: stack,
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
                    || r.outputs.iter().any(|out| {
                        self.output_item_name(out)
                            .is_some_and(|n| n.to_lowercase().contains(pat))
                    })
            })
            .take(256)
            .map(|r| {
                let outs: Vec<Value> = r
                    .outputs
                    .iter()
                    .map(|out| json!({
                        "runtime_id": out.id,
                        "name": self.output_item_name(out),
                        "count": out.stack_size,
                        "aux_value": out.aux_value,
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
                    "shape": r.shaped.then(|| [r.width, r.height]),
                    "outputs": outs,
                    "ingredients": ings,
                })
            })
            .collect()
    }

    fn output_item_name<'a>(&'a self, out: &StoredOutput) -> Option<&'a str> {
        i16::try_from(out.id)
            .ok()
            .and_then(|id| self.item_name(id))
            .or_else(|| crate::registry::state(out.block_runtime_id).map(|b| b.name.as_str()))
    }

    fn stack_item_name<'a>(&'a self, st: &Stack) -> Option<&'a str> {
        self.item_name(st.id)
            .or_else(|| crate::registry::state(st.block_runtime_id).map(|b| b.name.as_str()))
    }

    pub(crate) fn prepare_craft_plan(
        &self,
        item: Option<&str>,
        recipe_network_id: Option<u32>,
        count: u8,
        destination_slot: Option<usize>,
    ) -> Result<CraftPlan> {
        ensure!(self.ready && self.requests.is_ready() && !self.resync_requested, "inventory is not ready");
        ensure!(count >= 1, "craft count must be >= 1");
        if let Some(dest) = destination_slot {
            ensure!(dest < INVENTORY_SIZE, "destination_slot must be in 0..35");
        }

        let (workbench_open, needs_player_inventory_open) = match self.open_container.as_ref() {
            Some(window) if matches!(window.kind, ContainerType::Workbench) => (true, false),
            Some(window) if matches!(window.kind, ContainerType::Inventory) => (false, false),
            Some(_) => bail!("close the open container before crafting"),
            None => (false, true),
        };
        let (grid_base, grid_stride) = if workbench_open { (32usize, 3usize) } else { (28usize, 2usize) };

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
                    matches!(r.recipe_tag.as_str(), "" | "crafting_table" | "inventory")
                        && (r.outputs.iter().any(|out| {
                            self.output_item_name(out)
                                .is_some_and(|n| normalize_item_name(n) == normalized)
                        }) || normalize_item_name(&r.recipe_id) == normalized)
                })
                .collect();
            ensure!(!candidates.is_empty(), "no matching crafting recipe found for '{query}'");
            candidates
                .iter()
                .copied()
                .find(|r| {
                    (r.grid_size == 2 || workbench_open)
                        && self.plan_grid_stages(r, count, grid_base, grid_stride).is_some()
                })
                .or_else(|| {
                    candidates
                        .iter()
                        .copied()
                        .find(|r| self.plan_grid_stages(r, count, 32, 3).is_some())
                })
                .unwrap_or(candidates[0])
                .clone()
        };

        ensure!(
            recipe.grid_size == 2 || workbench_open,
            "open a crafting table before using a 3x3 recipe"
        );
        let [out] = recipe.outputs.as_slice() else {
            bail!("automatic crafting requires a recipe with one output stack");
        };
        let total_out_u16 = u16::from(count)
            .checked_mul(out.stack_size)
            .filter(|&n| n > 0 && n <= 64)
            .context("crafted output exceeds max stack size")?;
        i8::try_from(total_out_u16).context("crafted output exceeds wire stack limit")?;
        i8::try_from(count).context("craft count exceeds i8")?;
        let out_id = i16::try_from(out.id).context("invalid crafted output item runtime id")?;
        let output_template = Stack {
            id: out_id,
            stack_size: total_out_u16,
            aux_value: out.aux_value,
            net_id: None,
            block_runtime_id: out.block_runtime_id,
            user_data_buffer: out.user_data_buffer.clone(),
        };

        let (stages, grid_consumptions, remaining_counts) = self
            .plan_grid_stages(&recipe, count, grid_base, grid_stride)
            .context("insufficient ingredients with valid net_id for recipe")?;

        let slot_can_accept = |slot_idx: usize| -> bool {
            if remaining_counts[slot_idx] == 0 {
                return true;
            }
            let Some(existing) = self.slots[slot_idx].as_ref() else { return true };
            existing.net_id.is_some_and(|id| id > 0)
                && existing.id == output_template.id
                && existing.aux_value == output_template.aux_value
                && existing.block_runtime_id == output_template.block_runtime_id
                && existing.user_data_buffer == output_template.user_data_buffer
                && remaining_counts[slot_idx].saturating_add(total_out_u16) <= 64
        };
        if let Some(dest) = destination_slot {
            ensure!(
                slot_can_accept(dest),
                "destination_slot must be empty or hold a stackable matching item"
            );
        } else {
            ensure!(
                (0..INVENTORY_SIZE).any(slot_can_accept),
                "no empty or stackable inventory slot for crafted output"
            );
        }

        Ok(CraftPlan {
            recipe,
            count,
            destination_slot,
            needs_player_inventory_open,
            stages,
            grid_consumptions,
            output_template,
        })
    }

    pub(crate) fn begin_craft_stage(
        &mut self,
        src_slot: usize,
        grid_slot: usize,
        count: u8,
    ) -> Result<(i32, Protocol)> {
        use bedrock::protocol::v662::enums::TextProcessingEventOrigin;
        use bedrock::protocol::v662::packets::{ItemStackRequestPacket, RequestsEntry};
        use bedrock::protocol::v729::types::FullContainerName;
        use bedrock::protocol::v2168::types::ItemStackRequestSlotInfo;
        use bedrock::protocol::v2259::enums::ItemStackRequestActionType;

        ensure!(self.ready && self.requests.is_ready() && !self.resync_requested, "inventory is not ready");
        let window = self.open_container.as_ref().context("crafting container is not open")?;
        ensure!(
            matches!(window.fixed_ui_slot(grid_slot), Some(ContainerEnumName::CraftingInputContainer)),
            "invalid crafting input grid slot"
        );
        let src_stack = self
            .slots
            .get(src_slot)
            .and_then(Clone::clone)
            .context("source ingredient slot is empty")?;
        let src_net_id = src_stack
            .net_id
            .filter(|&id| id > 0)
            .context("source ingredient slot missing server net_id")?;
        let take_u16 = u16::from(count);
        let src_remaining = src_stack
            .stack_size
            .checked_sub(take_u16)
            .context("insufficient ingredient stack size")?;
        let amount = i8::try_from(count).ok().filter(|&n| n > 0).context("invalid stage count")?;

        let existing_grid = window
            .ui_slots
            .get(&grid_slot)
            .map(|(st, _)| st)
            .filter(|st| st.id != 0 && st.stack_size != 0);
        let (grid_raw_id, grid_total) = match existing_grid {
            None => (0, take_u16),
            Some(other) => {
                ensure!(
                    other.id == src_stack.id
                        && other.aux_value == src_stack.aux_value
                        && other.block_runtime_id == src_stack.block_runtime_id
                        && other.user_data_buffer == src_stack.user_data_buffer,
                    "cannot stack mismatched items in crafting grid cell"
                );
                let grid_id = other
                    .net_id
                    .filter(|&id| id > 0)
                    .context("crafting grid stack missing net_id")?;
                (grid_id, other.stack_size.checked_add(take_u16).context("grid stack overflow")?)
            }
        };

        let id = self.requests.reserve().ok().context("inventory request busy")?;
        self.pending_move = Some((id, Instant::now()));
        self.pending_stack_op = Some(PendingStackOp::CraftStage {
            src_slot,
            src_original: src_stack.clone(),
            src_remaining,
            grid_slot,
            staged_stack: src_stack,
            grid_total,
        });
        let packet = Protocol::ItemStackRequestPacket(Box::new(ItemStackRequestPacket {
            requests: vec![RequestsEntry {
                client_request_id: id,
                actions: vec![ItemStackRequestActionType::Place {
                    amount,
                    source: ItemStackRequestSlotInfo {
                        container_name: FullContainerName {
                            container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                            dynamic_id: None,
                        },
                        slot: i8::try_from(src_slot).context("invalid source slot")?,
                        raw_id: src_net_id,
                    },
                    destination: ItemStackRequestSlotInfo {
                        container_name: FullContainerName {
                            container: ContainerEnumName::CraftingInputContainer,
                            dynamic_id: None,
                        },
                        slot: i8::try_from(grid_slot).context("invalid grid slot")?,
                        raw_id: grid_raw_id,
                    },
                }],
                strings_to_filter: Vec::new(),
                strings_to_filter_origin: TextProcessingEventOrigin::Unknown,
            }],
        }));
        Ok((id, packet))
    }

    pub(crate) fn begin_craft_execute(
        &mut self,
        plan: &CraftPlan,
    ) -> Result<(i32, Protocol, Value)> {
        use bedrock::protocol::v662::enums::TextProcessingEventOrigin;
        use bedrock::protocol::v662::packets::{ItemStackRequestPacket, RequestsEntry};
        use bedrock::protocol::v729::types::FullContainerName;
        use bedrock::protocol::v2168::types::ItemStackRequestSlotInfo;
        use bedrock::protocol::v2259::enums::{ContainerEnumName, ItemStackRequestActionType};

        ensure!(self.ready && self.requests.is_ready() && !self.resync_requested, "inventory is not ready");
        let window = self.open_container.as_ref().context("crafting container is not open")?;
        let count_on_wire = i8::try_from(plan.count).context("craft count exceeds i8")?;
        let total_out = i8::try_from(plan.output_template.stack_size).context("crafted output exceeds i8")?;

        let can_stack = |st: &Stack| {
            st.net_id.is_some_and(|id| id > 0)
                && st.id == plan.output_template.id
                && st.aux_value == plan.output_template.aux_value
                && st.block_runtime_id == plan.output_template.block_runtime_id
                && st.user_data_buffer == plan.output_template.user_data_buffer
                && st.stack_size.saturating_add(plan.output_template.stack_size) <= 64
        };
        let dest = match plan.destination_slot {
            Some(s) => {
                ensure!(
                    s < INVENTORY_SIZE && self.slots[s].as_ref().is_none_or(can_stack),
                    "destination_slot is not empty or stackable"
                );
                s
            }
            None => self
                .slots
                .iter()
                .position(Option::is_none)
                .or_else(|| self.slots.iter().position(|opt| opt.as_ref().is_some_and(can_stack)))
                .context("no empty or stackable inventory slot for crafted output")?,
        };
        let dest_before = self.slots[dest].clone();
        let (dest_raw_id, expected_dest_total) = match &dest_before {
            None => (0, plan.output_template.stack_size),
            Some(st) => (
                st.net_id.filter(|&id| id > 0).context("destination slot missing net_id")?,
                st.stack_size.checked_add(plan.output_template.stack_size).context("stack overflow")?,
            ),
        };

        let mut consume_actions = Vec::with_capacity(plan.grid_consumptions.len());
        let mut grid_slots = Vec::with_capacity(plan.grid_consumptions.len());
        for &(grid_slot, consume_amt) in &plan.grid_consumptions {
            let (grid_stack, _) = window
                .ui_slots
                .get(&grid_slot)
                .context("staged crafting ingredient missing from grid slot")?;
            let grid_net_id = grid_stack
                .net_id
                .filter(|&id| id > 0)
                .context("staged crafting ingredient missing server net_id")?;
            ensure!(
                i8::try_from(grid_stack.stack_size).ok() == Some(consume_amt),
                "staged crafting ingredient count mismatch"
            );
            grid_slots.push(grid_slot);
            consume_actions.push(ItemStackRequestActionType::Consume {
                amount: consume_amt,
                source: ItemStackRequestSlotInfo {
                    container_name: FullContainerName {
                        container: ContainerEnumName::CraftingInputContainer,
                        dynamic_id: None,
                    },
                    slot: grid_slot as i8,
                    raw_id: grid_net_id,
                },
            });
        }

        let id = self.requests.reserve().ok().context("inventory request busy")?;
        let mut actions = Vec::with_capacity(2 + consume_actions.len());
        actions.push(ItemStackRequestActionType::CraftRecipe {
            recipe_network_id: plan.recipe.network_id,
            number_of_requested_crafts: count_on_wire,
        });
        actions.extend(consume_actions);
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
                raw_id: dest_raw_id,
            },
        });

        let mut expected_stack = plan.output_template.clone();
        expected_stack.stack_size = expected_dest_total;
        self.pending_move = Some((id, Instant::now()));
        self.pending_stack_op = Some(PendingStackOp::Craft {
            revision: self.inventory_revision,
            destination: dest,
            expected_output: Some((expected_stack, dest_before, grid_slots)),
        });
        let packet = Protocol::ItemStackRequestPacket(Box::new(ItemStackRequestPacket {
            requests: vec![RequestsEntry {
                client_request_id: id,
                actions,
                strings_to_filter: Vec::new(),
                strings_to_filter_origin: TextProcessingEventOrigin::Unknown,
            }],
        }));
        let out_name = plan
            .recipe
            .outputs
            .first()
            .and_then(|out| self.output_item_name(out))
            .map(str::to_owned);
        let meta = json!({
            "accepted": true,
            "request_id": id,
            "recipe_network_id": plan.recipe.network_id,
            "recipe_tag": plan.recipe.recipe_tag,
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
        use bedrock::protocol::v2259::enums::ItemStackRequestActionType;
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
            (StationAction::Stonecutter, ContainerType::StoneCutter) => {
                let id = option_id.context("select a stonecutter recipe option_id")?;
                ItemStackRequestActionType::CraftRecipe {
                    recipe_network_id: id,
                    number_of_requested_crafts: 1,
                }
            }
            (StationAction::Smithing, ContainerType::SmithingTable) => {
                let id = option_id.context("select a smithing recipe option_id")?;
                ItemStackRequestActionType::CraftRecipe {
                    recipe_network_id: id,
                    number_of_requested_crafts: 1,
                }
            }
            (StationAction::Loom, ContainerType::Loom) => {
                let pattern = name.context("provide pattern_id in name for loom")?;
                ItemStackRequestActionType::CraftLoom {
                    pattern_id: pattern.to_owned(),
                    number_of_requested_crafts: 1,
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
            expected_output: None,
        });
        if let Some(window) = &mut self.open_container {
            window.clear_contents();
        }
        Ok((id, packet))
    }

    #[expect(clippy::type_complexity, reason = "returns staged slot transfers, per-cell consume amounts, and remaining slot counts")]
    fn plan_grid_stages(
        &self,
        recipe: &StoredRecipe,
        crafts: u8,
        grid_base: usize,
        grid_stride: usize,
    ) -> Option<(Vec<(usize, usize, u8)>, Vec<(usize, i8)>, [u16; INVENTORY_SIZE])> {
        let mut remaining_counts = [0u16; INVENTORY_SIZE];
        let mut available: Vec<Option<(String, Stack, u16)>> = Vec::with_capacity(INVENTORY_SIZE);
        for (idx, slot_opt) in self.slots.iter().enumerate() {
            let Some(st) = slot_opt.as_ref() else {
                available.push(None);
                continue;
            };
            remaining_counts[idx] = st.stack_size;
            let Some(_net_id) = st.net_id.filter(|&n| n > 0) else {
                available.push(None);
                continue;
            };
            let Some(name) = self.stack_item_name(st).map(str::to_owned) else {
                available.push(None);
                continue;
            };
            available.push(Some((name, st.clone(), st.stack_size)));
        }

        let mut stages = Vec::new();
        let mut grid_consumptions = Vec::new();
        let col_stride = if recipe.shaped { usize::from(recipe.width) } else { grid_stride };
        if col_stride == 0 {
            return None;
        }
        for (cell_idx, cell) in recipe.grid_cells.iter().enumerate() {
            if matches!(cell.kind, StoredIngredientKind::Empty) || cell.stack_size <= 0 {
                continue;
            }
            let row = cell_idx / col_stride;
            let col = cell_idx % col_stride;
            if row >= grid_stride || col >= grid_stride {
                return None;
            }
            let grid_slot = grid_base + row * grid_stride + col;
            let cell_need = u16::try_from(cell.stack_size).ok()?.checked_mul(u16::from(crafts))?;
            let cell_need_i8 = i8::try_from(cell_need).ok().filter(|&n| n > 0)?;
            let mut need = cell_need;
            let mut chosen_proto: Option<Stack> = None;
            for (slot_idx, slot_state) in available.iter_mut().enumerate() {
                if need == 0 {
                    break;
                }
                let Some((name, st, avail)) = slot_state else { continue };
                if *avail == 0 || !ingredient_matches(&cell.kind, name) {
                    continue;
                }
                if let Some(proto) = &chosen_proto
                    && (st.id != proto.id
                        || st.aux_value != proto.aux_value
                        || st.block_runtime_id != proto.block_runtime_id
                        || st.user_data_buffer != proto.user_data_buffer)
                {
                    continue;
                }
                let take = need.min(*avail);
                let take_u8 = u8::try_from(take).ok()?;
                i8::try_from(take_u8).ok()?;
                if chosen_proto.is_none() {
                    chosen_proto = Some(st.clone());
                }
                *avail -= take;
                remaining_counts[slot_idx] -= take;
                need -= take;
                stages.push((slot_idx, grid_slot, take_u8));
            }
            if need > 0 {
                return None;
            }
            grid_consumptions.push((grid_slot, cell_need_i8));
        }
        (!grid_consumptions.is_empty()).then_some((stages, grid_consumptions, remaining_counts))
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

fn convert_recipe_output(out: &bedrock::protocol::v2168::types::NetworkItemInstanceDescriptor) -> StoredOutput {
    StoredOutput {
        id: out.id,
        stack_size: out.stack_size,
        aux_value: out.aux_value,
        block_runtime_id: u32::from_ne_bytes(out.block_runtime_id.to_ne_bytes()),
        user_data_buffer: out.user_data_buffer.clone(),
    }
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

fn normalize_item_name(name: &str) -> String {
    name.trim()
        .strip_prefix("minecraft:")
        .unwrap_or(name.trim())
        .to_ascii_lowercase()
}

fn vanilla_item_set() -> &'static std::collections::HashSet<&'static str> {
    static SET: std::sync::OnceLock<std::collections::HashSet<&'static str>> =
        std::sync::OnceLock::new();
    SET.get_or_init(|| {
        let mut set = std::collections::HashSet::with_capacity(
            bedrock::addon::vanilla::ids().items.len()
                + bedrock::addon::vanilla::names::LEGACY_ITEM_NAMES.len(),
        );
        for &id in bedrock::addon::vanilla::ids().items {
            set.insert(id);
        }
        for &id in &bedrock::addon::vanilla::names::LEGACY_ITEM_NAMES {
            set.insert(id);
        }
        set
    })
}

/// Infer a canonical vanilla `minecraft:<item>` name from a Bedrock `CraftingDataPacket`
/// `recipe_unique_id` (e.g. `"minecraft:stick"`, `"minecraft:diamond_from_diamond_block"`,
/// `"minecraft:iron_ingot_from_nuggets"`, `"minecraft:wooden_pickaxe"`), verified against
/// the official Bedrock 1.26.70 vanilla item registry so non-item recipe suffixes are never emitted.
fn infer_vanilla_item_name_from_recipe_id(recipe_id: &str) -> Option<&'static str> {
    let trimmed = recipe_id.trim();
    if trimmed.is_empty() {
        return None;
    }
    let bare = trimmed
        .strip_prefix("minecraft:")
        .unwrap_or(trimmed)
        .to_ascii_lowercase();
    let set = vanilla_item_set();

    let lookup = |candidate_bare: &str| -> Option<&'static str> {
        if candidate_bare.is_empty() {
            return None;
        }
        let full = format!("minecraft:{candidate_bare}");
        set.get(full.as_str()).copied()
    };

    if let Some(found) = lookup(&bare) {
        return Some(found);
    }
    for sep in ["_from_", "_using_", "_with_", "_in_", "_alt"] {
        if let Some((prefix, _)) = bare.split_once(sep)
            && let Some(found) = lookup(prefix)
        {
            return Some(found);
        }
    }
    let stripped_digits = bare.trim_end_matches(|c: char| c.is_ascii_digit() || c == '_');
    if stripped_digits != bare
        && let Some(found) = lookup(stripped_digits)
    {
        return Some(found);
    }
    None
}

fn ingredient_matches(kind: &StoredIngredientKind, item_name: &str) -> bool {
    let norm = normalize_item_name(item_name);
    match kind {
        StoredIngredientKind::Empty => false,
        StoredIngredientKind::Name { item_id } => normalize_item_name(item_id) == norm,
        StoredIngredientKind::ItemTag { item_tag } => {
            let tag_norm = normalize_item_name(item_tag);
            match tag_norm.as_str() {
                "planks" => norm.ends_with("_planks"),
                "logs" | "logs_that_burn" => {
                    norm.ends_with("_log") || norm.ends_with("_wood") || norm.ends_with("_stem") || norm.ends_with("_hyphae")
                }
                "stone_tool_materials" | "stone_crafting_materials" => {
                    matches!(norm.as_str(), "cobblestone" | "cobbled_deepslate" | "blackstone")
                }
                "coals" => matches!(norm.as_str(), "coal" | "charcoal"),
                "wooden_slabs" => norm.ends_with("_slab"),
                "wool" => norm.ends_with("_wool"),
                other => {
                    if let Some(wood) = other.strip_suffix("_logs") {
                        let base_log = format!("{wood}_log");
                        let stripped_log = format!("stripped_{wood}_log");
                        let base_wood = format!("{wood}_wood");
                        let stripped_wood = format!("stripped_{wood}_wood");
                        norm == base_log || norm == stripped_log || norm == base_wood || norm == stripped_wood
                    } else if let Some(fungus) = other.strip_suffix("_stems") {
                        let base_stem = format!("{fungus}_stem");
                        let stripped_stem = format!("stripped_{fungus}_stem");
                        let base_hyphae = format!("{fungus}_hyphae");
                        let stripped_hyphae = format!("stripped_{fungus}_hyphae");
                        norm == base_stem || norm == stripped_stem || norm == base_hyphae || norm == stripped_hyphae
                    } else {
                        other == norm
                    }
                }
            }
        }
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

    pub(crate) fn begin_swap_slots(&mut self, from: usize, to: usize) -> Result<(i32, Protocol)> {
        use bedrock::protocol::v662::enums::TextProcessingEventOrigin;
        use bedrock::protocol::v662::packets::{ItemStackRequestPacket, RequestsEntry};
        use bedrock::protocol::v729::types::FullContainerName;
        use bedrock::protocol::v2168::types::ItemStackRequestSlotInfo;
        use bedrock::protocol::v2259::enums::ItemStackRequestActionType;

        ensure!(self.ready && self.requests.is_ready() && !self.resync_requested, "inventory is not ready");
        ensure!(from < INVENTORY_SIZE && to < INVENTORY_SIZE && from != to, "invalid swap slot indices");
        let src_stack = self.slots[from].as_ref().context("source slot is empty")?;
        let dst_stack = self.slots[to].as_ref().context("destination slot is empty")?;
        let src_net = src_stack.net_id.filter(|&id| id > 0).context("source slot missing net_id")?;
        let dst_net = dst_stack.net_id.filter(|&id| id > 0).context("destination slot missing net_id")?;

        let src = ItemStackRequestSlotInfo {
            container_name: FullContainerName {
                container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                dynamic_id: None,
            },
            slot: from as i8,
            raw_id: src_net,
        };
        let dst = ItemStackRequestSlotInfo {
            container_name: FullContainerName {
                container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                dynamic_id: None,
            },
            slot: to as i8,
            raw_id: dst_net,
        };
        let id = self.requests.reserve().ok().context("inventory request busy")?;
        self.pending_move = Some((id, Instant::now()));
        self.pending_stack_op = Some(PendingStackOp::SwapSlots {
            from,
            to,
            revision: self.inventory_revision,
        });
        let packet = Protocol::ItemStackRequestPacket(Box::new(ItemStackRequestPacket {
            requests: vec![RequestsEntry {
                client_request_id: id,
                actions: vec![ItemStackRequestActionType::Swap {
                    source: src,
                    destination: dst,
                }],
                strings_to_filter: Vec::new(),
                strings_to_filter_origin: TextProcessingEventOrigin::Unknown,
            }],
        }));
        Ok((id, packet))
    }

    pub(crate) fn creative_items_list(
        &self,
        category: Option<&str>,
        query: Option<&str>,
        limit: usize,
    ) -> Value {
        let cat_lc = category.map(str::to_ascii_lowercase);
        let query_lc = query.map(str::to_ascii_lowercase);
        let items: Vec<Value> = self
            .creative_items
            .iter()
            .filter(|entry| {
                if let Some(cat) = cat_lc.as_deref()
                    && !cat.is_empty()
                    && cat != "all"
                    && !entry.category.contains(cat)
                {
                    return false;
                }
                if let Some(q) = query_lc.as_deref()
                    && !q.is_empty()
                {
                    let item_name = self.item_name(entry.id).unwrap_or("");
                    let block_name = crate::registry::state(entry.block_runtime_id)
                        .map(|b| b.name.as_str())
                        .unwrap_or("");
                    if !item_name.to_ascii_lowercase().contains(q)
                        && !block_name.to_ascii_lowercase().contains(q)
                        && !entry.group_name.to_ascii_lowercase().contains(q)
                    {
                        return false;
                    }
                }
                true
            })
            .take(limit)
            .map(|entry| {
                json!({
                    "creative_net_id": entry.creative_net_id,
                    "group_id": entry.group_id,
                    "category": entry.category,
                    "group_name": entry.group_name,
                    "runtime_id": entry.id,
                    "name": self.item_name(entry.id),
                    "block_name": crate::registry::state(entry.block_runtime_id).map(|b| b.name.as_str()),
                    "count": entry.stack_size,
                })
            })
            .collect();
        json!({
            "total": self.creative_items.len(),
            "count": items.len(),
            "items": items,
        })
    }

    pub(crate) fn resolve_creative_net_id(&self, query: &str) -> Option<u32> {
        let q = query.trim().to_ascii_lowercase();
        if q.is_empty() {
            return None;
        }
        let q_short = q.strip_prefix("minecraft:").unwrap_or(&q);
        // 1. Exact item or block name match
        for entry in &self.creative_items {
            let item_name = self.item_name(entry.id).unwrap_or("");
            let item_short = item_name.strip_prefix("minecraft:").unwrap_or(item_name);
            let block_name = crate::registry::state(entry.block_runtime_id)
                .map(|b| b.name.as_str())
                .unwrap_or("");
            let block_short = block_name.strip_prefix("minecraft:").unwrap_or(block_name);
            if item_name.eq_ignore_ascii_case(&q)
                || item_short.eq_ignore_ascii_case(q_short)
                || block_name.eq_ignore_ascii_case(&q)
                || block_short.eq_ignore_ascii_case(q_short)
            {
                return Some(entry.creative_net_id);
            }
        }
        // 2. Substring fallback match
        for entry in &self.creative_items {
            let item_name = self.item_name(entry.id).unwrap_or("");
            let block_name = crate::registry::state(entry.block_runtime_id)
                .map(|b| b.name.as_str())
                .unwrap_or("");
            if item_name.to_ascii_lowercase().contains(q_short)
                || block_name.to_ascii_lowercase().contains(q_short)
            {
                return Some(entry.creative_net_id);
            }
        }
        None
    }

    pub(crate) fn default_creative_destination(&self) -> u8 {
        for slot in 0..9usize {
            if self.slots.get(slot).is_some_and(Option::is_none) {
                return slot as u8;
            }
        }
        for slot in 9..INVENTORY_SIZE {
            if self.slots.get(slot).is_some_and(Option::is_none) {
                return slot as u8;
            }
        }
        self.selected.min(8)
    }

    fn is_unstackable_creative_entry(&self, entry: &CreativeEntry) -> bool {
        let name = self.item_name(entry.id).unwrap_or("");
        let short = name.strip_prefix("minecraft:").unwrap_or(name);
        short.ends_with("_sword")
            || short.ends_with("_pickaxe")
            || short.ends_with("_axe")
            || short.ends_with("_shovel")
            || short.ends_with("_hoe")
            || short.ends_with("_helmet")
            || short.ends_with("_chestplate")
            || short.ends_with("_leggings")
            || short.ends_with("_boots")
            || short.ends_with("_bed")
            || short.ends_with("_boat")
            || short.ends_with("_chest_boat")
            || short.ends_with("_minecart")
            || short.ends_with("_horse_armor")
            || short.ends_with("_bucket")
            || matches!(
                short,
                "bow"
                    | "crossbow"
                    | "shield"
                    | "trident"
                    | "elytra"
                    | "mace"
                    | "fishing_rod"
                    | "flint_and_steel"
                    | "shears"
                    | "bucket"
                    | "potion"
                    | "splash_potion"
                    | "lingering_potion"
                    | "enchanted_book"
                    | "totem_of_undying"
                    | "saddle"
                    | "minecart"
                    | "spyglass"
                    | "brush"
                    | "goat_horn"
                    | "writable_book"
                    | "written_book"
                    | "cake"
                    | "shulker_box"
            )
    }

    fn creative_max_stack(&self, entry: &CreativeEntry) -> u8 {
        if self.max_durability.contains_key(&entry.id) {
            return 1;
        }
        let name = self.item_name(entry.id).unwrap_or("");
        if let Some(item) = vanilla_item_by_name(name) {
            return item.max_stack;
        }
        if self.is_unstackable_creative_entry(entry) {
            return 1;
        }
        let short = name.strip_prefix("minecraft:").unwrap_or(name);
        if short == "bed" || short.ends_with("_bed") {
            return 1;
        }
        if short.ends_with("_sign")
            || short.ends_with("_hanging_sign")
            || short.ends_with("banner")
            || matches!(
                short,
                "ender_pearl"
                    | "snowball"
                    | "egg"
                    | "blue_egg"
                    | "brown_egg"
                    | "bucket"
                    | "honey_bottle"
                    | "armor_stand"
                    | "written_book"
            )
        {
            return 16;
        }
        64
    }

    pub(crate) fn begin_take_creative(
        &mut self,
        creative_net_id: u32,
        destination_slot: u8,
        count: Option<u8>,
    ) -> Result<(i32, Protocol)> {
        use bedrock::protocol::v662::enums::TextProcessingEventOrigin;
        use bedrock::protocol::v662::packets::{ItemStackRequestPacket, RequestsEntry};
        use bedrock::protocol::v729::types::FullContainerName;
        use bedrock::protocol::v2168::types::ItemStackRequestSlotInfo;
        use bedrock::protocol::v2259::enums::ItemStackRequestActionType;

        ensure!(self.ready && self.requests.is_ready() && !self.resync_requested, "inventory is not ready");
        let dst_idx = usize::from(destination_slot);
        ensure!(dst_idx < INVENTORY_SIZE, "destination_slot must be in 0..35");
        let entry = self
            .creative_items
            .iter()
            .find(|c| c.creative_net_id == creative_net_id)
            .cloned()
            .context("creative_net_id not found in server CreativeContent")?;
        let max_stack = self.creative_max_stack(&entry);
        let req_count = count.unwrap_or(max_stack).clamp(1, max_stack);
        let amount = i8::try_from(req_count).unwrap_or(64);
        let id = self.requests.reserve().ok().context("inventory request busy")?;
        let prev_dst = self.slots[dst_idx].clone();
        let dst_raw_id = prev_dst.as_ref().and_then(|s| s.net_id).unwrap_or(0);
        let mut actions = Vec::new();
        if dst_raw_id > 0 {
            let prev_amt = i8::try_from(prev_dst.as_ref().map_or(1, |s| s.stack_size)).unwrap_or(64);
            actions.push(ItemStackRequestActionType::Destroy {
                amount: prev_amt,
                source: ItemStackRequestSlotInfo {
                    container_name: FullContainerName {
                        container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                        dynamic_id: None,
                    },
                    slot: destination_slot as i8,
                    raw_id: dst_raw_id,
                },
            });
        }
        // Bedrock BDS always produces a full stack in CreatedOutputContainer[50] for
        // CraftCreative with number_of_requested_crafts = 1.
        actions.push(ItemStackRequestActionType::CraftCreative {
            creative_item_network_id: creative_net_id,
            number_of_requested_crafts: 1,
        });
        actions.push(ItemStackRequestActionType::Place {
            amount,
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
                slot: destination_slot as i8,
                raw_id: 0,
            },
        });
        let output_stack = Stack {
            id: entry.id,
            stack_size: u16::from(req_count),
            aux_value: entry.aux_value,
            net_id: None,
            block_runtime_id: entry.block_runtime_id,
            user_data_buffer: entry.user_data_buffer,
        };
        self.pending_move = Some((id, Instant::now()));
        self.pending_stack_op = Some(PendingStackOp::CreativeTake {
            destination: dst_idx,
            output_stack,
        });
        let packet = Protocol::ItemStackRequestPacket(Box::new(ItemStackRequestPacket {
            requests: vec![RequestsEntry {
                client_request_id: id,
                actions,
                strings_to_filter: Vec::new(),
                strings_to_filter_origin: TextProcessingEventOrigin::Unknown,
            }],
        }));
        Ok((id, packet))
    }

    fn snapshot_item<'a>(&'a self, stack: &Stack) -> ItemSnapshot<'a> {
        let nbt = crate::subchunk::decode_item_nbt(&stack.user_data_buffer)
            .ok()
            .flatten();
        let max_damage = self.item_max_damage(stack.id);
        let damage = nbt
            .as_ref()
            .and_then(|v| v.get("Damage"))
            .and_then(Value::as_i64)
            .and_then(|d| i32::try_from(d).ok())
            .or_else(|| max_damage.map(|_| 0));
        let enchanted = nbt
            .as_ref()
            .and_then(|v| v.get("ench"))
            .and_then(Value::as_array)
            .is_some_and(|arr| !arr.is_empty());
        let custom_name = nbt
            .as_ref()
            .and_then(|v| v.get("display"))
            .and_then(|d| d.get("Name"))
            .and_then(Value::as_str)
            .map(ToOwned::to_owned);
        ItemSnapshot {
            runtime_id: stack.id,
            name: self.stack_item_name(stack),
            block_name: crate::registry::state(stack.block_runtime_id).map(|block| block.name.as_str()),
            count: stack.stack_size,
            damage,
            max_damage,
            custom_name,
            enchanted,
        }
    }

    pub(crate) fn snapshot(&self) -> Option<InventorySnapshot<'_>> {
        (self.ready && self.requests.is_ready()).then(|| InventorySnapshot {
            selected: self.selected,
            slots: self
                .slots
                .iter()
                .map(|item| item.as_ref().map(|stack| self.snapshot_item(stack)))
                .collect(),
            armor: if self.armor_seen {
                self.armor
                    .iter()
                    .map(|item| item.as_ref().map(|stack| self.snapshot_item(stack)))
                    .collect()
            } else {
                Vec::new()
            },
            offhand: self.offhand.as_ref().map(|stack| self.snapshot_item(stack)),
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
    use bedrock::protocol::v2259::enums::ContainerEnumName;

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
        use bedrock::protocol::v2259::enums::ItemStackRequestActionType;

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
        use bedrock::protocol::v2259::enums::ItemStackRequestActionType;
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
    fn manual_resync_blocks_until_content_and_reconciles_failed_transfer() {
        use bedrock::protocol::v662::packets::ItemStackResponsePacket;
        use bedrock::protocol::v2168::enums::ItemStackNetResult;
        use bedrock::protocol::v2193::types::ItemStackResponseInfo;

        let mut inventory = Inventory::default();
        let stack = Stack { id: 7, stack_size: 3, net_id: Some(11), ..empty_stack() };
        inventory.replace(&[stack.clone()]);
        assert!(inventory.prepare_move_to_empty(0, 1).is_some());
        inventory.note_resync_request();
        assert!(inventory.begin_move_to_empty(0, 1).is_none());
        inventory.replace(&[stack.clone()]);
        assert!(inventory.content_is_verified());
        assert!(inventory.prepare_move_to_empty(0, 1).is_some());

        // Failed transfer stays locked on unsolicited content, then recovers after InventoryMismatch + replace.
        let (id, _) = inventory.begin_move_to_empty(0, 1).unwrap();
        inventory.observe(&Protocol::ItemStackResponsePacket(Box::new(ItemStackResponsePacket {
            responses: vec![ItemStackResponseInfo {
                result: ItemStackNetResult::Error,
                client_request_id: id,
                containers: None,
            }],
        })), None);
        assert!(inventory.begin_move_to_empty(0, 1).is_none());
        inventory.replace(&[stack.clone()]);
        assert!(inventory.begin_move_to_empty(0, 1).is_none());
        assert!(inventory.take_resync_attempt(Instant::now()));
        inventory.note_resync_request();
        inventory.replace(&[stack]);
        assert!(inventory.content_is_verified());
        assert!(inventory.begin_move_to_empty(0, 1).is_some());
    }

    #[test]
    fn world_reset_retains_resync_until_new_world_content() {
        let mut inventory = Inventory::default();
        let stack = Stack { id: 7, stack_size: 3, net_id: Some(11), ..empty_stack() };
        inventory.replace(&[stack.clone()]);
        inventory.note_resync_request();
        inventory.reset_world();
        inventory.set_slot(0, &stack);
        assert!(inventory.begin_move_to_empty(0, 1).is_none());
        inventory.replace(&[stack]);
        assert!(inventory.content_is_verified());
        assert!(inventory.begin_move_to_empty(0, 1).is_some());
    }

    #[test]
    fn drop_handles_pre_response_mob_equipment_and_recovers_from_mismatch() {
        use bedrock::protocol::v662::packets::ItemStackResponsePacket;
        use bedrock::protocol::v712::types::ItemStackResponseContainerInfo;
        use bedrock::protocol::v2168::{enums::ItemStackNetResult, types::RedactableString};
        use bedrock::protocol::v2193::types::{ItemStackResponseInfo, ItemStackResponseSlotInfo};

        let mut inv = Inventory::default();
        let initial = Stack { id: 12, stack_size: 5, net_id: Some(50), ..empty_stack() };
        inv.replace(&[initial.clone()]);
        let prep = inv.begin_drop_item(Some(0), Some(2), false).unwrap();
        let req_id = prep.request_id.unwrap();

        // Broadcast MobEquipmentPacket without net_id while request is in flight must not break sync.
        inv.observe(&Protocol::MobEquipmentPacket(Box::new(MobEquipmentPacket {
            target_runtime_id: ActorRuntimeID(7),
            item: Stack { stack_size: 3, net_id: None, ..initial.clone() },
            slot: 0,
            selected_slot: 0,
            container_id: ContainerID::INVENTORY,
        })), Some(7));

        inv.observe(&Protocol::ItemStackResponsePacket(Box::new(ItemStackResponsePacket {
            responses: vec![ItemStackResponseInfo {
                result: ItemStackNetResult::Success,
                client_request_id: req_id,
                containers: Some(vec![ItemStackResponseContainerInfo {
                    container_name: FullContainerName {
                        container: ContainerEnumName::HotbarContainer,
                        dynamic_id: None,
                    },
                    slots: vec![ItemStackResponseSlotInfo {
                        requested_slot: 0,
                        slot: 0,
                        amount: 3,
                        item_stack_net_id: Some(51),
                        custom_name: RedactableString { unredacted: String::new(), redacted: None },
                        durability_correction: 0,
                    }],
                }]),
            }],
        })), Some(7));
        assert!(inv.content_is_verified());
        assert_eq!(inv.equipment(0).unwrap().net_id, Some(51));
        assert_eq!(inv.equipment(0).unwrap().stack_size, 3);

        // Even if a subsequent drop is rejected and the slot changes before resync content arrives,
        // InventoryMismatch + InventoryContentPacket reconciles cleanly.
        let prep2 = inv.begin_drop_item(Some(0), Some(1), false).unwrap();
        inv.observe(&Protocol::ItemStackResponsePacket(Box::new(ItemStackResponsePacket {
            responses: vec![ItemStackResponseInfo {
                result: ItemStackNetResult::Error,
                client_request_id: prep2.request_id.unwrap(),
                containers: None,
            }],
        })), Some(7));
        assert!(!inv.is_ready());
        assert!(inv.take_resync_attempt(Instant::now()));
        inv.note_resync_request();
        inv.replace(&[Stack { id: 12, stack_size: 4, net_id: Some(52), ..empty_stack() }]);
        assert!(inv.content_is_verified());
        assert!(inv.begin_drop_item(Some(0), Some(1), false).is_ok());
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

        let plan = inv.prepare_craft_plan(Some("stick"), None, 1, None).unwrap();
        assert!(plan.needs_player_inventory_open);
        assert_eq!(plan.recipe.network_id, 77);
        assert_eq!(plan.output_template.id, 12);
        assert_eq!(plan.output_template.stack_size, 4);
        assert_eq!(plan.stages, vec![(1, 28, 1), (1, 29, 1)]);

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
    fn crafts_planks_from_log_with_staged_grid_and_craft_recipe() {
        use bedrock::protocol::codec::ProtoCodec;
        use bedrock::protocol::v662::packets::ItemStackResponsePacket;
        use bedrock::protocol::v712::types::ItemStackResponseContainerInfo;
        use bedrock::protocol::v2168::{
            enums::ItemStackNetResult,
            packets::CraftingDataPacket,
            types::{
                CraftingItemDescriptor, CraftingRecipeIngredient, NetworkItemInstanceDescriptor,
                RedactableString, ShapedRecipe, ShapelessRecipe,
            },
        };
        use bedrock::protocol::v2193::types::{ItemStackResponseInfo, ItemStackResponseSlotInfo};
        use bedrock::protocol::v2259::enums::ItemStackRequestActionType;

        let slot_info = |slot: i8, amount: i8, net: Option<i32>| ItemStackResponseSlotInfo {
            requested_slot: slot, slot, amount, item_stack_net_id: net,
            custom_name: RedactableString { unredacted: String::new(), redacted: None },
            durability_correction: 0,
        };
        let container = |name, slots| ItemStackResponseContainerInfo {
            container_name: FullContainerName { container: name, dynamic_id: None },
            slots,
        };
        let respond = |inv: &mut Inventory, id: i32, containers| {
            inv.observe(&Protocol::ItemStackResponsePacket(Box::new(ItemStackResponsePacket {
                responses: vec![ItemStackResponseInfo {
                    result: ItemStackNetResult::Success,
                    client_request_id: id,
                    containers: Some(containers),
                }],
            })), Some(1));
        };
        let output = |id, stack_size| NetworkItemInstanceDescriptor {
            id, stack_size, aux_value: 0, block_runtime_id: 0, user_data_buffer: Vec::new(),
        };

        let mut inv = Inventory::default();
        inv.names.insert(30, "minecraft:oak_log".into());
        inv.names.insert(31, "minecraft:oak_planks".into());
        inv.names.insert(32, "minecraft:stick".into());
        inv.replace(&[Stack { id: 30, stack_size: 3, net_id: Some(500), ..empty_stack() }]);
        inv.observe(&Protocol::CraftingDataPacket(Box::new(CraftingDataPacket {
            shaped_recipes: vec![ShapedRecipe {
                recipe_unique_id: "minecraft:stick".into(),
                width: 1,
                height: 2,
                ingredients: vec![
                    CraftingRecipeIngredient {
                        descriptor: CraftingItemDescriptor::ItemTag { item_tag: "minecraft:planks".into() },
                        stack_size: 1,
                    };
                    2
                ],
                production_list: vec![output(32, 4)],
                recipe_id: uuid::Uuid::nil(),
                recipe_tag: "crafting_table".into(),
                priority: 0,
                assume_symmetry: true,
                unlocking_requirement: None,
                network_id: 88,
            }],
            shapeless_recipes: vec![ShapelessRecipe {
                recipe_unique_id: "minecraft:oak_planks".into(),
                ingredient_list: vec![CraftingRecipeIngredient {
                    descriptor: CraftingItemDescriptor::Name { item_id: "minecraft:oak_log".into(), aux_value: -1 },
                    stack_size: 1,
                }],
                production_list: vec![output(31, 4)],
                recipe_id: uuid::Uuid::nil(),
                recipe_tag: "crafting_table".into(),
                priority: 0,
                unlocking_requirement: None,
                network_id: 42,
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

        let plan = inv.prepare_craft_plan(Some("oak_planks"), None, 1, None).unwrap();
        assert!(plan.needs_player_inventory_open);
        assert_eq!(plan.recipe.network_id, 42);
        assert_eq!(plan.stages, vec![(0, 28, 1)]);
        assert_eq!(plan.grid_consumptions, vec![(28, 1)]);
        assert_eq!(plan.output_template.stack_size, 4);

        // No container window yet: staging requires the (synthetic) player inventory UI.
        assert!(inv.begin_craft_stage(0, 28, 1).is_err());
        inv.ensure_synthetic_player_inventory();
        assert!(!inv.has_open_real_container());
        assert!(inv.container_close_packet().is_none());

        let (stage_id, stage_packet) = inv.begin_craft_stage(0, 28, 1).unwrap();
        let Protocol::ItemStackRequestPacket(request) = &stage_packet else { panic!("expected stack request") };
        match request.requests[0].actions.as_slice() {
            [ItemStackRequestActionType::Place { amount: 1, source, destination }] => {
                assert!(matches!(source.container_name.container, ContainerEnumName::CombinedHotbarAndInventoryContainer));
                assert_eq!((source.slot, source.raw_id), (0, 500));
                assert!(matches!(destination.container_name.container, ContainerEnumName::CraftingInputContainer));
                assert_eq!((destination.slot, destination.raw_id), (28, 0));
            }
            other => panic!("unexpected stage actions: {}", other.len()),
        }
        respond(&mut inv, stage_id, vec![
            container(ContainerEnumName::HotbarContainer, vec![slot_info(0, 2, Some(500))]),
            container(ContainerEnumName::CraftingInputContainer, vec![slot_info(28, 1, Some(601))]),
        ]);
        assert_eq!(inv.last_response(), Some((stage_id, true)));
        assert!(inv.content_is_verified());
        assert_eq!(inv.slots[0].as_ref().unwrap().stack_size, 2);

        let (craft_id, craft_packet, meta) = inv.begin_craft_execute(&plan).unwrap();
        assert_eq!(meta["output_item"], "minecraft:oak_planks");
        assert_eq!(meta["output_count"], 4);
        assert_eq!(meta["destination_slot"], 1);
        let Protocol::ItemStackRequestPacket(request) = &craft_packet else { panic!("expected stack request") };
        let actions = &request.requests[0].actions;
        assert_eq!(actions.len(), 3);
        assert!(matches!(actions[0], ItemStackRequestActionType::CraftRecipe {
            recipe_network_id: 42, number_of_requested_crafts: 1,
        }));
        match &actions[1] {
            ItemStackRequestActionType::Consume { amount: 1, source } => {
                assert!(matches!(source.container_name.container, ContainerEnumName::CraftingInputContainer));
                assert_eq!((source.slot, source.raw_id), (28, 601));
            }
            _ => panic!("expected consume"),
        }
        match &actions[2] {
            ItemStackRequestActionType::Place { amount: 4, source, destination } => {
                assert!(matches!(source.container_name.container, ContainerEnumName::CreatedOutputContainer));
                assert_eq!((source.slot, source.raw_id), (50, craft_id));
                assert_eq!((destination.slot, destination.raw_id), (1, 0));
            }
            _ => panic!("expected place from created output"),
        }
        // CraftRecipe encodes only the recipe network id and craft count.
        let mut bytes = Vec::new();
        actions[0].serialize(&mut bytes).unwrap();
        assert_eq!(&bytes[bytes.len() - 2..], &[42, 1]);
        let mut packet_bytes = Vec::new();
        request.serialize(&mut packet_bytes).unwrap();

        respond(&mut inv, craft_id, vec![
            container(ContainerEnumName::CraftingInputContainer, vec![slot_info(28, 0, None)]),
            container(ContainerEnumName::HotbarContainer, vec![slot_info(1, 4, Some(700))]),
        ]);
        assert_eq!(inv.last_response(), Some((craft_id, true)));
        assert!(inv.content_is_verified());
        let planks = inv.slots[1].as_ref().unwrap();
        assert_eq!((planks.id, planks.stack_size, planks.net_id), (31, 4, Some(700)));
        inv.clear_synthetic_container();
        assert!(inv.open_container.is_none());

        // Shaped 1x2 recipe maps into a vertical column of the 2x2 grid.
        inv.slots[1] = Some(Stack { id: 31, stack_size: 4, net_id: Some(700), ..empty_stack() });
        let stick = inv.prepare_craft_plan(Some("stick"), None, 1, None).unwrap();
        assert_eq!(stick.stages, vec![(1, 28, 1), (1, 30, 1)]);
        assert_eq!(stick.grid_consumptions, vec![(28, 1), (30, 1)]);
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

    #[test]
    fn creative_take_applies_response_with_leftover_output_and_clamped_count() {
        use bedrock::protocol::v662::packets::ItemStackResponsePacket;
        use bedrock::protocol::v712::types::ItemStackResponseContainerInfo;
        use bedrock::protocol::v729::types::FullContainerName;
        use bedrock::protocol::v2168::{enums::ItemStackNetResult, types::RedactableString};
        use bedrock::protocol::v2193::types::{ItemStackResponseInfo, ItemStackResponseSlotInfo};
        use bedrock::protocol::v2259::enums::ItemStackRequestActionType;

        let mut inv = Inventory::default();
        inv.names.insert(55, "minecraft:stone".to_owned());
        inv.replace(&[Stack { id: 0, stack_size: 0, ..empty_stack() }]);
        inv.creative_items.push(CreativeEntry {
            creative_net_id: 77,
            group_id: 0,
            category: "construction".to_owned(),
            group_name: "stone".to_owned(),
            id: 55,
            stack_size: 1,
            aux_value: 0,
            block_runtime_id: 100,
            user_data_buffer: Vec::new(),
        });

        let (req_id, pkt) = inv.begin_take_creative(77, 0, Some(1)).unwrap();
        let Protocol::ItemStackRequestPacket(req) = pkt else { panic!("expected ItemStackRequestPacket") };
        assert!(matches!(
            req.requests[0].actions[0],
            ItemStackRequestActionType::CraftCreative {
                creative_item_network_id: 77,
                number_of_requested_crafts: 1,
            }
        ));

        // Simulate BDS response where CreatedOutputContainer[50] still has 63 remaining
        // and slot 0 received the 1 stone with server-assigned net_id 901.
        let resp = Protocol::ItemStackResponsePacket(Box::new(ItemStackResponsePacket {
            responses: vec![ItemStackResponseInfo {
                result: ItemStackNetResult::Success,
                client_request_id: req_id,
                containers: Some(vec![
                    ItemStackResponseContainerInfo {
                        container_name: FullContainerName {
                            container: ContainerEnumName::CreatedOutputContainer,
                            dynamic_id: None,
                        },
                        slots: vec![ItemStackResponseSlotInfo {
                            slot: 50,
                            requested_slot: 50,
                            amount: 63,
                            item_stack_net_id: Some(900),
                            custom_name: RedactableString {
                                unredacted: String::new(),
                                redacted: None,
                            },
                            durability_correction: 0,
                        }],
                    },
                    ItemStackResponseContainerInfo {
                        container_name: FullContainerName {
                            container: ContainerEnumName::HotbarContainer,
                            dynamic_id: None,
                        },
                        slots: vec![ItemStackResponseSlotInfo {
                            slot: 0,
                            requested_slot: 0,
                            amount: 1,
                            item_stack_net_id: Some(901),
                            custom_name: RedactableString {
                                unredacted: String::new(),
                                redacted: None,
                            },
                            durability_correction: 0,
                        }],
                    },
                ]),
            }],
        }));
        inv.observe(&resp, Some(1));
        let slot0 = inv.slots[0].as_ref().expect("slot 0 should contain taken creative item");
        assert_eq!(slot0.id, 55);
        assert_eq!(slot0.stack_size, 1);
        assert_eq!(slot0.net_id, Some(901));
        assert_eq!(inv.creative_slot_item(77, 0).unwrap()["count"], 1);
        assert!(inv.creative_slot_item(77, 9).is_none());
        assert!(!inv.resync_needed);
    }

    #[test]
    fn infers_non_block_vanilla_items_from_recipes_and_preserves_names_on_world_reset() {
        assert_eq!(
            infer_vanilla_item_name_from_recipe_id("minecraft:stick"),
            Some("minecraft:stick")
        );
        assert_eq!(
            infer_vanilla_item_name_from_recipe_id("minecraft:stick_from_bamboo_item"),
            Some("minecraft:stick")
        );
        assert_eq!(
            infer_vanilla_item_name_from_recipe_id("minecraft:diamond_from_diamond_block"),
            Some("minecraft:diamond")
        );
        assert_eq!(
            infer_vanilla_item_name_from_recipe_id("minecraft:iron_ingot_from_iron_block"),
            Some("minecraft:iron_ingot")
        );
        assert_eq!(
            infer_vanilla_item_name_from_recipe_id("minecraft:wooden_pickaxe"),
            Some("minecraft:wooden_pickaxe")
        );
        assert_eq!(
            infer_vanilla_item_name_from_recipe_id("minecraft:diamond_chestplate"),
            Some("minecraft:diamond_chestplate")
        );
        assert_eq!(
            infer_vanilla_item_name_from_recipe_id("minecraft:not_a_real_item_xyz"),
            None
        );

        let mut inv = Inventory::default();
        inv.names.insert(318, "minecraft:stick".into());
        inv.names.insert(306, "minecraft:diamond".into());
        inv.reset_world();
        assert_eq!(inv.item_name(318), Some("minecraft:stick"));
        assert_eq!(inv.item_name(306), Some("minecraft:diamond"));
    }

    #[test]
    fn v2259_inventory_resolves_armor_and_spears_without_item_components() {
        let mut inv = Inventory::default();
        let helmet = Stack { id: 754, stack_size: 1, ..empty_stack() };
        inv.set_armor_slot(ArmorSlot::Head.index(), &helmet);

        assert_eq!(inv.armor_points(), Some(2));
        assert_eq!(inv.snapshot_item(&helmet).max_damage, Some(121));
        assert_eq!(inv.item_name(860), Some("minecraft:diamond_spear"));
        assert_eq!(inv.item_max_damage(860), Some(1560));
        inv.names.insert(754, "custom:cap".into());
        assert_eq!(inv.item_name(754), Some("custom:cap"));
        assert_eq!(inv.armor_points(), Some(0));
    }
}
