//! Deterministic, LLM-free autonomous Ender Dragon progression FSM (`DragonHunterPolicy`).
//!
//! Guides a normal-survival Bedrock agent all the way from Overworld spawn through:
//! Wood -> Stone -> Iron & Gear -> Food & Bow -> Nether Portal -> Blaze Rods ->
//! Ender Pearls -> Overworld Return -> Stronghold Triangulation -> End Portal Activation ->
//! End Crystal Destruction -> Ender Dragon Defeat -> Victory,
//! without requiring any LLM server.

use crate::minecraft::observation::{EntityObservation, NearbyBlockEntry, Observation};
use crate::system0::SafetyState;
use crate::system1::policy::{Policy, PolicyContext, PolicyDecision};
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::sync::Mutex;

/// High-level progression stage from fresh Overworld spawn to Ender Dragon defeat.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DragonStage {
    GatherWood,
    CraftWoodTools,
    GatherStoneAndCoal,
    GatherIronAndGear,
    PrepareFoodAndCombat,
    BuildNetherPortal,
    HuntBlazeRods,
    GatherEnderPearls,
    ReturnToOverworld,
    LocateStronghold,
    ActivateEndPortal,
    DestroyEndCrystals,
    DefeatEnderDragon,
    Victory,
}

impl DragonStage {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::GatherWood => "gather_wood",
            Self::CraftWoodTools => "craft_wood_tools",
            Self::GatherStoneAndCoal => "gather_stone_and_coal",
            Self::GatherIronAndGear => "gather_iron_and_gear",
            Self::PrepareFoodAndCombat => "prepare_food_and_combat",
            Self::BuildNetherPortal => "build_nether_portal",
            Self::HuntBlazeRods => "hunt_blaze_rods",
            Self::GatherEnderPearls => "gather_ender_pearls",
            Self::ReturnToOverworld => "return_to_overworld",
            Self::LocateStronghold => "locate_stronghold",
            Self::ActivateEndPortal => "activate_end_portal",
            Self::DestroyEndCrystals => "destroy_end_crystals",
            Self::DefeatEnderDragon => "defeat_ender_dragon",
            Self::Victory => "victory",
        }
    }

    pub const fn goal_title(self) -> &'static str {
        match self {
            Self::GatherWood => "Gather wood logs and craft planks",
            Self::CraftWoodTools => "Craft crafting table and wooden pickaxe",
            Self::GatherStoneAndCoal => "Mine cobblestone and coal, craft stone tools & furnace",
            Self::GatherIronAndGear => "Mine and smelt iron, craft iron tools, armor, bucket & flint-and-steel",
            Self::PrepareFoodAndCombat => "Gather food, bow, arrows, and building blocks",
            Self::BuildNetherPortal => "Build or locate Nether portal and enter the Nether",
            Self::HuntBlazeRods => "Hunt Blazes in Nether Fortress for 7+ Blaze Rods",
            Self::GatherEnderPearls => "Gather 12+ Ender Pearls from Endermen or Piglins",
            Self::ReturnToOverworld => "Return through Nether portal to the Overworld",
            Self::LocateStronghold => "Craft Eyes of Ender and triangulate the Stronghold",
            Self::ActivateEndPortal => "Fill End Portal frames and enter The End",
            Self::DestroyEndCrystals => "Destroy all End Crystals on obsidian pillars",
            Self::DefeatEnderDragon => "Defeat the Ender Dragon",
            Self::Victory => "Ender Dragon defeated! Maintain safe survival",
        }
    }
}

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, PartialOrd, Ord)]
enum ToolTier {
    #[default]
    None = 0,
    Wood = 1,
    Stone = 2,
    Iron = 3,
    Diamond = 4,
}

#[derive(Clone, Debug, Default)]
struct InventorySummary {
    logs: u32,
    planks: u32,
    sticks: u32,
    crafting_tables: u32,
    furnaces: u32,
    cobblestone: u32,
    coal: u32,
    raw_iron: u32,
    iron_ingot: u32,
    diamonds: u32,
    obsidian: u32,
    flint: u32,
    flint_and_steel: u32,
    buckets: u32,
    water_buckets: u32,
    bows: u32,
    arrows: u32,
    blaze_rods: u32,
    blaze_powder: u32,
    ender_pearls: u32,
    ender_eyes: u32,
    building_blocks: u32,
    food_score: u32,
    best_food_item: Option<String>,
    pickaxe_tier: ToolTier,
    best_pickaxe_name: Option<String>,
    sword_tier: ToolTier,
    armor_pieces_worn: u32,
    unequipped_armor_slot: Option<(u8, &'static str)>,
    raw_iron_slot: Option<u8>,
    fuel_slot: Option<u8>,
    building_block_item: Option<String>,
}

#[derive(Clone, Debug, Default)]
struct FsmMemory {
    stronghold_heading: Option<[f32; 2]>, // normalized [dx, dz]
    last_eye_throw_tick: u64,
    furnace_loaded: bool,
    furnace_load_tick: u64,
    seen_dragon_in_end: bool,
    dragon_defeated: bool,
    explore_step: u64,
}

/// Deterministic System 1 policy capable of autonomous Ender Dragon defeat with zero LLM calls.
#[derive(Debug, Default)]
pub struct DragonHunterPolicy {
    state: Mutex<FsmMemory>,
}

impl DragonHunterPolicy {
    pub fn new() -> Self {
        Self::default()
    }

    /// Explicitly mark the Ender Dragon as defeated (e.g. from `CheckDragonDefeated` result).
    pub fn mark_dragon_defeated(&self) {
        if let Ok(mut st) = self.state.lock() {
            st.dragon_defeated = true;
        }
    }

    /// Evaluate the current progression stage from an observation without mutating world state.
    pub fn evaluate_stage(&self, obs: &Observation) -> DragonStage {
        let inv = summarize_inventory(obs);
        let mem = self.state.lock().map(|g| g.clone()).unwrap_or_default();
        compute_stage(obs, &inv, &mem)
    }
}

impl Policy for DragonHunterPolicy {
    fn name(&self) -> &'static str {
        "dragon_hunter"
    }

    fn select(&self, ctx: &PolicyContext<'_>, available_skills: &[String]) -> PolicyDecision {
        // 1. System 0 hard safety overrides.
        match ctx.safety_state {
            SafetyState::Emergency | SafetyState::Paused => {
                return decision(
                    "wait_and_observe",
                    json!({"duration_ms": 400}),
                    format!("safety '{}' halts progression", ctx.safety_state.as_str()),
                );
            }
            SafetyState::Retreat => {
                let inv = summarize_inventory(ctx.observation);
                let mut params = json!({});
                if let Some(food) = inv.best_food_item {
                    params["food_item"] = json!(food);
                }
                return decision(
                    "retreat_safely",
                    params,
                    "retreat state: stepping back and healing",
                );
            }
            SafetyState::Recovery => {
                let inv = summarize_inventory(ctx.observation);
                if let Some(food) = inv.best_food_item {
                    return decision(
                        "eat_food",
                        json!({"item": food}),
                        "recovery state: consuming food to restore vitals",
                    );
                }
                return decision(
                    "check_status",
                    json!({}),
                    "recovery state: monitoring vitals (no food in inventory)",
                );
            }
            SafetyState::Normal | SafetyState::Caution => {}
        }

        // 2. Read-only mode stays strictly non-mutating.
        if ctx.read_only_mode {
            return decision(
                "observe_area",
                json!({"radius": 8, "height": 8}),
                "read-only mode: observing world state",
            );
        }

        let obs = ctx.observation;
        let inv = summarize_inventory(obs);

        // 3. Survival reflexes (preempt progression whenever immediate survival is at stake).
        if let Some(reflex) = survival_reflex(obs, &inv, ctx.safety_state) {
            return reflex;
        }

        // 4. Optional System 2 LLM override when explicitly planned and available.
        if let Some(pref) = ctx.preferred_skill
            && available_skills.iter().any(|s| s == pref)
        {
            return decision(
                pref,
                ctx.preferred_params.cloned().unwrap_or_else(|| json!({})),
                format!("executing System 2 override '{pref}'"),
            );
        }

        // 5. Update lightweight internal FSM memory from latest observation.
        let mut mem = self.state.lock().map(|g| g.clone()).unwrap_or_default();
        update_fsm_memory(&mut mem, obs);

        // 6. Compute current Ender Dragon progression stage & choose concrete skill.
        let stage = compute_stage(obs, &inv, &mem);
        let chosen = if ctx.stagnant {
            mem.explore_step += 1;
            let yaw = if mem.explore_step.is_multiple_of(2) {
                75.0
            } else {
                -60.0
            };
            decision(
                "explore_nearby",
                json!({"distance": 2.0, "axis": if mem.explore_step.is_multiple_of(3) { "x" } else { "z" }, "delta_yaw": yaw}),
                format!("stage '{}': stagnation recovery turn", stage.as_str()),
            )
        } else {
            select_stage_action(stage, obs, &inv, &mut mem, ctx.tick_count)
        };

        if let Ok(mut guard) = self.state.lock() {
            *guard = mem;
        }
        chosen
    }
}

fn decision(skill_name: &str, parameters: serde_json::Value, rationale: impl Into<String>) -> PolicyDecision {
    PolicyDecision {
        skill_name: skill_name.to_owned(),
        parameters,
        rationale: rationale.into(),
    }
}

fn update_fsm_memory(mem: &mut FsmMemory, obs: &Observation) {
    let dim = obs.world.dimension.unwrap_or(0);
    if dim == 2 {
        let dragon_alive = find_entity(obs, is_ender_dragon).is_some();
        if dragon_alive {
            mem.seen_dragon_in_end = true;
        } else if mem.seen_dragon_in_end && find_entity(obs, is_end_crystal).is_none() {
            // Dragon was seen in The End and is now gone -> likely defeated (verified via CheckDragonDefeated).
            mem.dragon_defeated = true;
        }
    }

    // Track Eye of Ender flight heading in Overworld.
    if dim == 0
        && let Some(eye) = find_entity(obs, |e| e.kind.contains("eye_of_ender"))
        && let Some(pf) = player_feet(obs)
    {
        let dx = eye.feet[0] - pf[0];
        let dz = eye.feet[2] - pf[2];
        let len = (dx * dx + dz * dz).sqrt();
        if len > 0.5 {
            mem.stronghold_heading = Some([dx / len, dz / len]);
        }
    }
}

fn survival_reflex(
    obs: &Observation,
    inv: &InventorySummary,
    safety: SafetyState,
) -> Option<PolicyDecision> {
    // Eat food when health <= 14 or hunger <= 12.
    if let Some(vitals) = obs.player.as_ref().and_then(|p| p.vitals.as_ref()) {
        let low_hp = vitals.health.is_some_and(|h| h <= 14.0);
        let low_food = vitals.hunger.is_some_and(|h| h <= 12.0);
        if (low_hp || low_food)
            && let Some(food) = &inv.best_food_item
        {
            return Some(decision(
                "eat_food",
                json!({"item": food}),
                "reflex: eating food to maintain health/hunger",
            ));
        }
    }

    // Auto-equip unequipped armor upgrades.
    if let Some((slot, armor_slot)) = inv.unequipped_armor_slot {
        return Some(decision(
            "equip_gear",
            json!({"mode": "armor", "slot": slot, "armor_slot": armor_slot}),
            format!("reflex: equipping armor piece from slot {slot}"),
        ));
    }

    // Escape water/lava if submerged (air dropping).
    if let Some(vitals) = obs.player.as_ref().and_then(|p| p.vitals.as_ref())
        && vitals.air.is_some_and(|a| a < 220)
    {
        return Some(decision(
            "swim_up",
            json!({}),
            "reflex: low air underwater, swimming upward",
        ));
    }

    // Self-defense against immediate melee hostiles (except dragon/crystals handled by End stage).
    if matches!(safety, SafetyState::Normal | SafetyState::Caution)
        && let Some(hostile) = find_nearest_entity(obs, |e| {
            e.category.as_deref() == Some("hostile")
                && !is_ender_dragon(e)
                && !is_end_crystal(e)
                && e.distance.is_some_and(|d| d <= 5.0)
        })
    {
        if hostile.kind.contains("creeper") && hostile.distance.is_some_and(|d| d <= 3.5) {
            return Some(decision(
                "retreat_safely",
                json!({}),
                "reflex: retreating from close creeper",
            ));
        }
        return Some(decision(
            "combat_melee",
            json!({"runtime_id": hostile.runtime_id}),
            format!("reflex: defending against nearby {}", hostile.kind),
        ));
    }

    // Pick up nearby valuable dropped items.
    if find_nearest_entity(obs, |e| {
        is_valuable_drop(e) && e.distance.is_some_and(|d| d <= 5.5)
    })
    .is_some()
    {
        return Some(decision(
            "pickup_drops",
            json!({"radius": 6.0}),
            "reflex: collecting nearby valuable drops",
        ));
    }

    None
}

fn compute_stage(obs: &Observation, inv: &InventorySummary, mem: &FsmMemory) -> DragonStage {
    if mem.dragon_defeated {
        return DragonStage::Victory;
    }

    let dim = obs.world.dimension.unwrap_or(0);

    // Dimension 2: The End -> Destroy End Crystals -> Defeat Ender Dragon.
    if dim == 2 {
        if find_entity(obs, is_end_crystal).is_some() {
            return DragonStage::DestroyEndCrystals;
        }
        return DragonStage::DefeatEnderDragon;
    }

    let blaze_total = inv.blaze_rods + inv.blaze_powder / 2;
    let pearl_total = inv.ender_pearls + inv.ender_eyes;

    // Dimension 1: The Nether -> Blaze Rods -> Ender Pearls -> Return to Overworld.
    if dim == 1 {
        if inv.ender_eyes >= 12 {
            return DragonStage::ReturnToOverworld;
        }
        if blaze_total < 7 {
            return DragonStage::HuntBlazeRods;
        }
        if pearl_total < 12 {
            return DragonStage::GatherEnderPearls;
        }
        return DragonStage::ReturnToOverworld;
    }

    // Dimension 0: Overworld progression.
    // Late game: already have enough Eyes/Pearls+Blaze -> Stronghold -> End Portal!
    if inv.ender_eyes >= 12 || (blaze_total >= 7 && pearl_total >= 12) {
        if find_nearest_block(obs, |b| {
            b.name
                .as_deref()
                .is_some_and(|n| n.contains("end_portal_frame") || n.contains("end_portal"))
        })
        .is_some()
        {
            return DragonStage::ActivateEndPortal;
        }
        return DragonStage::LocateStronghold;
    }

    // Early/Mid game: Wood -> Wood Tools -> Stone & Coal -> Iron & Gear -> Food & Combat -> Nether Portal.
    if inv.pickaxe_tier == ToolTier::None && inv.logs < 3 && inv.planks < 8 && inv.crafting_tables == 0
    {
        return DragonStage::GatherWood;
    }
    if inv.pickaxe_tier < ToolTier::Wood {
        return DragonStage::CraftWoodTools;
    }
    if inv.pickaxe_tier < ToolTier::Stone
        || (inv.pickaxe_tier == ToolTier::Stone && inv.sword_tier < ToolTier::Stone)
        || (inv.furnaces == 0 && inv.iron_ingot < 6 && inv.pickaxe_tier < ToolTier::Iron)
    {
        return DragonStage::GatherStoneAndCoal;
    }
    if inv.pickaxe_tier < ToolTier::Iron
        || inv.sword_tier < ToolTier::Iron
        || (inv.buckets == 0 && inv.water_buckets == 0)
        || inv.flint_and_steel == 0
    {
        return DragonStage::GatherIronAndGear;
    }
    if inv.food_score < 12 || inv.building_blocks < 24 {
        return DragonStage::PrepareFoodAndCombat;
    }
    DragonStage::BuildNetherPortal
}

fn select_stage_action(
    stage: DragonStage,
    obs: &Observation,
    inv: &InventorySummary,
    mem: &mut FsmMemory,
    tick: u64,
) -> PolicyDecision {
    match stage {
        DragonStage::GatherWood => {
            if let Some(log) = find_nearest_block(obs, |b| block_name_contains(b, "_log")) {
                return decision(
                    "gather_block",
                    json!({"position": log.position, "face": log.face.unwrap_or(1)}),
                    "gather_wood: mining nearest tree log",
                );
            }
            scan_or_explore(obs, "log", tick, "gather_wood: searching for trees")
        }

        DragonStage::CraftWoodTools => {
            if inv.planks < 8 && inv.logs > 0 {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:oak_planks", "count": 4}),
                    "craft_wood_tools: crafting planks from logs",
                );
            }
            if inv.sticks < 4 && inv.planks >= 2 {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:stick", "count": 4}),
                    "craft_wood_tools: crafting sticks",
                );
            }
            if inv.crafting_tables == 0
                && find_nearest_block(obs, |b| block_name_contains(b, "crafting_table")).is_none()
            {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:crafting_table", "count": 1}),
                    "craft_wood_tools: crafting crafting table",
                );
            }
            if find_nearest_block(obs, |b| block_name_contains(b, "crafting_table")).is_none()
                && let Some(pos) = place_adjacent_pos(obs)
            {
                return decision(
                    "place_block",
                    json!({"position": pos, "item": "minecraft:crafting_table"}),
                    "craft_wood_tools: placing crafting table",
                );
            }
            decision(
                "craft_item",
                json!({"item": "minecraft:wooden_pickaxe", "count": 1}),
                "craft_wood_tools: crafting wooden pickaxe",
            )
        }

        DragonStage::GatherStoneAndCoal => {
            if inv.cobblestone >= 3 && inv.sticks >= 2 && inv.pickaxe_tier < ToolTier::Stone {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:stone_pickaxe", "count": 1}),
                    "gather_stone: crafting stone pickaxe",
                );
            }
            if inv.cobblestone >= 2 && inv.sticks >= 1 && inv.sword_tier < ToolTier::Stone {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:stone_sword", "count": 1}),
                    "gather_stone: crafting stone sword",
                );
            }
            if inv.cobblestone >= 8 && inv.furnaces == 0 {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:furnace", "count": 1}),
                    "gather_stone: crafting furnace",
                );
            }
            if inv.sticks < 2 && inv.planks >= 2 {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:stick", "count": 4}),
                    "gather_stone: crafting sticks for stone tools",
                );
            }
            if inv.coal < 4
                && let Some(coal) = find_nearest_block(obs, |b| block_name_contains(b, "coal_ore"))
            {
                return gather_with_pickaxe(coal, inv, "gather_stone: mining coal ore");
            }
            if let Some(stone) = find_nearest_block(obs, |b| {
                block_name_contains(b, "cobblestone")
                    || b.name.as_deref() == Some("minecraft:stone")
            }) {
                return gather_with_pickaxe(stone, inv, "gather_stone: mining stone");
            }
            scan_or_explore(obs, "stone", tick, "gather_stone: scanning for stone/coal")
        }

        DragonStage::GatherIronAndGear => {
            // Craft iron gear once smelted ingots are available.
            if inv.iron_ingot >= 3 && inv.pickaxe_tier < ToolTier::Iron {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:iron_pickaxe", "count": 1}),
                    "gather_iron: crafting iron pickaxe",
                );
            }
            if inv.iron_ingot >= 2 && inv.sword_tier < ToolTier::Iron {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:iron_sword", "count": 1}),
                    "gather_iron: crafting iron sword",
                );
            }
            if inv.iron_ingot >= 3 && inv.buckets == 0 && inv.water_buckets == 0 {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:bucket", "count": 1}),
                    "gather_iron: crafting water bucket",
                );
            }
            if inv.iron_ingot >= 1 && inv.flint >= 1 && inv.flint_and_steel == 0 {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:flint_and_steel", "count": 1}),
                    "gather_iron: crafting flint and steel",
                );
            }
            if inv.iron_ingot >= 8 && inv.armor_pieces_worn < 2 {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:iron_chestplate", "count": 1}),
                    "gather_iron: crafting iron chestplate",
                );
            }
            // Smelt raw iron in furnace if we have raw iron + fuel.
            if inv.raw_iron > 0
                && let Some(furnace) =
                    find_nearest_block(obs, |b| block_name_contains(b, "furnace"))
            {
                if mem.furnace_loaded && tick.saturating_sub(mem.furnace_load_tick) >= 4 {
                    mem.furnace_loaded = false;
                    return decision(
                        "smelt_in_furnace",
                        json!({"position": furnace.position, "collect": true}),
                        "gather_iron: collecting smelted iron ingots",
                    );
                }
                if !mem.furnace_loaded
                    && let (Some(in_slot), Some(fuel_slot)) = (inv.raw_iron_slot, inv.fuel_slot)
                {
                    mem.furnace_loaded = true;
                    mem.furnace_load_tick = tick;
                    return decision(
                        "smelt_in_furnace",
                        json!({
                            "position": furnace.position,
                            "input_slot": in_slot,
                            "fuel_slot": fuel_slot,
                            "collect": false
                        }),
                        "gather_iron: loading raw iron and fuel into furnace",
                    );
                }
            } else if inv.raw_iron > 0
                && inv.furnaces > 0
                && let Some(pos) = place_adjacent_pos(obs)
            {
                return decision(
                    "place_block",
                    json!({"position": pos, "item": "minecraft:furnace"}),
                    "gather_iron: placing furnace to smelt raw iron",
                );
            }
            // Need flint from gravel?
            if inv.flint == 0
                && inv.flint_and_steel == 0
                && inv.iron_ingot >= 1
                && let Some(gravel) = find_nearest_block(obs, |b| block_name_contains(b, "gravel"))
            {
                return decision(
                    "gather_block",
                    json!({"position": gravel.position, "face": gravel.face.unwrap_or(1)}),
                    "gather_iron: mining gravel for flint",
                );
            }
            // Mine iron ore.
            if let Some(iron) = find_nearest_block(obs, |b| block_name_contains(b, "iron_ore")) {
                return gather_with_pickaxe(iron, inv, "gather_iron: mining iron ore");
            }
            scan_or_explore(obs, "iron_ore", tick, "gather_iron: scanning for iron ore")
        }

        DragonStage::PrepareFoodAndCombat => {
            // Hunt passive mobs for food if food_score < 12.
            if inv.food_score < 12
                && let Some(animal) = find_nearest_entity(obs, |e| {
                    matches!(
                        e.kind.as_str(),
                        "minecraft:cow"
                            | "minecraft:pig"
                            | "minecraft:sheep"
                            | "minecraft:chicken"
                    )
                })
            {
                if animal.distance.is_some_and(|d| d > 4.0) {
                    return navigate_to_f32(animal.feet, "prepare_combat: approaching food mob");
                }
                return decision(
                    "combat_melee",
                    json!({"runtime_id": animal.runtime_id}),
                    format!("prepare_combat: hunting {} for food", animal.kind),
                );
            }
            // Gather extra cobblestone/dirt for bridging & pillaring.
            if inv.building_blocks < 24
                && let Some(blk) = find_nearest_block(obs, |b| {
                    block_name_contains(b, "stone") || block_name_contains(b, "dirt")
                })
            {
                return gather_with_pickaxe(blk, inv, "prepare_combat: gathering building blocks");
            }
            scan_or_explore(
                obs,
                "stone",
                tick,
                "prepare_combat: exploring for food and supplies",
            )
        }

        DragonStage::BuildNetherPortal => {
            // If a lit Nether portal is already nearby, walk straight into it!
            if let Some(portal) = find_nearest_block(obs, |b| {
                b.name.as_deref() == Some("minecraft:portal")
            }) {
                return decision(
                    "navigate_to",
                    json!({"target": portal.position}),
                    "build_nether_portal: entering lit Nether portal",
                );
            }
            // If unlit obsidian frame is nearby and we have flint_and_steel, ignite it!
            if inv.flint_and_steel > 0
                && let Some(obs_blk) =
                    find_nearest_block(obs, |b| block_name_contains(b, "obsidian"))
            {
                if inv.obsidian >= 10 {
                    // Place frame block or ignite base obsidian.
                    return decision(
                        "use_item_on_block",
                        json!({
                            "item": "minecraft:flint_and_steel",
                            "position": obs_blk.position,
                            "face": 1
                        }),
                        "build_nether_portal: igniting obsidian portal frame",
                    );
                }
                if inv.pickaxe_tier >= ToolTier::Diamond {
                    return gather_with_pickaxe(obs_blk, inv, "build_nether_portal: mining obsidian");
                }
            }
            // Scoop water with empty bucket if near water for lava-casting.
            if inv.buckets > 0
                && inv.water_buckets == 0
                && let Some(water) = find_nearest_block(obs, |b| block_name_contains(b, "water"))
            {
                return decision(
                    "use_item_on_block",
                    json!({
                        "item": "minecraft:bucket",
                        "position": water.position,
                        "face": 1
                    }),
                    "build_nether_portal: filling water bucket for portal casting",
                );
            }
            // If we have 10+ obsidian, start placing portal base block adjacent to player.
            if inv.obsidian >= 10
                && let Some(pos) = place_adjacent_pos(obs)
            {
                return decision(
                    "place_block",
                    json!({"position": pos, "item": "minecraft:obsidian"}),
                    "build_nether_portal: placing obsidian portal frame block",
                );
            }
            // Otherwise search for lava pool / ruined portal / diamond ore.
            if let Some(lava) = find_nearest_block(obs, |b| block_name_contains(b, "lava"))
                && inv.water_buckets > 0
            {
                return decision(
                    "use_item_on_block",
                    json!({
                        "item": "minecraft:water_bucket",
                        "position": [lava.position[0], lava.position[1] + 1, lava.position[2]],
                        "face": 1
                    }),
                    "build_nether_portal: casting obsidian at lava pool",
                );
            }
            scan_or_explore(
                obs,
                "obsidian",
                tick,
                "build_nether_portal: searching for portal / lava / obsidian",
            )
        }

        DragonStage::HuntBlazeRods => {
            if let Some(blaze) = find_nearest_entity(obs, |e| e.kind.contains("blaze")) {
                if inv.bows > 0 && inv.arrows > 0 && blaze.distance.is_some_and(|d| d > 5.0) {
                    return decision(
                        "combat_ranged",
                        json!({"runtime_id": blaze.runtime_id, "draw_ms": 600}),
                        "hunt_blaze_rods: shooting Blaze with bow",
                    );
                }
                if blaze.distance.is_some_and(|d| d > 4.0) {
                    return navigate_to_f32(blaze.feet, "hunt_blaze_rods: closing in on Blaze");
                }
                return decision(
                    "combat_melee",
                    json!({"runtime_id": blaze.runtime_id}),
                    "hunt_blaze_rods: melee attacking Blaze",
                );
            }
            // Move toward Nether Fortress brick if detected.
            if let Some(brick) = find_nearest_block(obs, |b| block_name_contains(b, "nether_brick"))
            {
                return decision(
                    "navigate_to",
                    json!({"target": [brick.position[0], brick.position[1] + 1, brick.position[2]]}),
                    "hunt_blaze_rods: navigating toward Nether Fortress",
                );
            }
            scan_or_explore(
                obs,
                "nether_brick",
                tick,
                "hunt_blaze_rods: exploring Nether for Fortress & Blazes",
            )
        }

        DragonStage::GatherEnderPearls => {
            if let Some(enderman) = find_nearest_entity(obs, |e| e.kind.contains("enderman")) {
                if enderman.distance.is_some_and(|d| d > 4.0) {
                    return navigate_to_f32(
                        enderman.feet,
                        "gather_ender_pearls: approaching Enderman",
                    );
                }
                return decision(
                    "combat_melee",
                    json!({"runtime_id": enderman.runtime_id}),
                    "gather_ender_pearls: fighting Enderman for Ender Pearls",
                );
            }
            scan_or_explore(
                obs,
                "warped",
                tick,
                "gather_ender_pearls: searching for Endermen",
            )
        }

        DragonStage::ReturnToOverworld => {
            if let Some(portal) = find_nearest_block(obs, |b| {
                b.name.as_deref() == Some("minecraft:portal")
            }) {
                return decision(
                    "navigate_to",
                    json!({"target": portal.position}),
                    "return_to_overworld: entering Nether portal back to Overworld",
                );
            }
            if inv.flint_and_steel > 0
                && let Some(obs_blk) =
                    find_nearest_block(obs, |b| block_name_contains(b, "obsidian"))
            {
                return decision(
                    "use_item_on_block",
                    json!({
                        "item": "minecraft:flint_and_steel",
                        "position": obs_blk.position,
                        "face": 1
                    }),
                    "return_to_overworld: re-igniting return Nether portal",
                );
            }
            scan_or_explore(
                obs,
                "portal",
                tick,
                "return_to_overworld: locating return Nether portal",
            )
        }

        DragonStage::LocateStronghold => {
            // Craft Blaze Powder and Eyes of Ender first.
            if inv.blaze_powder < 12 && inv.blaze_rods > 0 {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:blaze_powder", "count": 2}),
                    "locate_stronghold: crafting Blaze Powder",
                );
            }
            if inv.ender_eyes < 12 && inv.ender_pearls > 0 && inv.blaze_powder > 0 {
                return decision(
                    "craft_item",
                    json!({"item": "minecraft:ender_eye", "count": 1}),
                    "locate_stronghold: crafting Eye of Ender",
                );
            }
            // Throw an Eye of Ender periodically to get / refresh Stronghold heading.
            if inv.ender_eyes > 0
                && (mem.stronghold_heading.is_none()
                    || tick.saturating_sub(mem.last_eye_throw_tick) >= 24)
            {
                mem.last_eye_throw_tick = tick;
                return decision(
                    "throw_ender_eye",
                    json!({}),
                    "locate_stronghold: throwing Eye of Ender to triangulate Stronghold",
                );
            }
            // Navigate along the triangulated Eye of Ender heading!
            if let (Some([hx, hz]), Some(pf)) = (mem.stronghold_heading, player_feet(obs)) {
                let tx = (pf[0] + hx * 12.0).round() as i32;
                let ty = pf[1].round() as i32;
                let tz = (pf[2] + hz * 12.0).round() as i32;
                return decision(
                    "navigate_to",
                    json!({"target": [tx, ty, tz]}),
                    "locate_stronghold: traveling along Eye of Ender heading",
                );
            }
            scan_or_explore(
                obs,
                "end_portal_frame",
                tick,
                "locate_stronghold: scanning for Stronghold portal room",
            )
        }

        DragonStage::ActivateEndPortal => {
            // If End Portal is already active, jump right in!
            if let Some(portal) = find_nearest_block(obs, |b| {
                b.name.as_deref() == Some("minecraft:end_portal")
            }) {
                return decision(
                    "navigate_to",
                    json!({"target": portal.position}),
                    "activate_end_portal: entering active End Portal!",
                );
            }
            // Insert Eyes of Ender into End Portal Frame blocks!
            if inv.ender_eyes > 0
                && let Some(frame) =
                    find_nearest_block(obs, |b| block_name_contains(b, "end_portal_frame"))
            {
                if frame.distance.is_some_and(|d| d > 4.2) {
                    return decision(
                        "navigate_to",
                        json!({"target": [frame.position[0], frame.position[1] + 1, frame.position[2]]}),
                        "activate_end_portal: walking to End Portal Frame",
                    );
                }
                return decision(
                    "use_item_on_block",
                    json!({
                        "item": "minecraft:ender_eye",
                        "position": frame.position,
                        "face": 1
                    }),
                    "activate_end_portal: inserting Eye of Ender into portal frame",
                );
            }
            scan_or_explore(
                obs,
                "end_portal",
                tick,
                "activate_end_portal: scanning portal room",
            )
        }

        DragonStage::DestroyEndCrystals => {
            if let Some(crystal) = find_nearest_entity(obs, is_end_crystal) {
                let use_bow = inv.bows > 0 && inv.arrows > 0;
                if use_bow {
                    return decision(
                        "hunt_end_crystals",
                        json!({"runtime_id": crystal.runtime_id, "use_bow": true}),
                        format!(
                            "destroy_end_crystals: shooting End Crystal {} with bow",
                            crystal.runtime_id
                        ),
                    );
                }
                // Without bow: pillar up if crystal is high above player, or navigate closer & strike.
                if let Some(pf) = player_feet(obs) {
                    let horiz = ((crystal.feet[0] - pf[0]).powi(2)
                        + (crystal.feet[2] - pf[2]).powi(2))
                    .sqrt();
                    let dy = crystal.feet[1] - pf[1];
                    if horiz <= 5.0 && dy > 3.5 && inv.building_blocks > 0 {
                        let mut p = json!({});
                        if let Some(blk) = &inv.building_block_item {
                            p["item"] = json!(blk);
                        }
                        return decision(
                            "pillar_up",
                            p,
                            "destroy_end_crystals: pillaring up obsidian tower toward crystal",
                        );
                    }
                    if horiz > 4.5 {
                        return navigate_to_f32(
                            [crystal.feet[0], pf[1], crystal.feet[2]],
                            "destroy_end_crystals: navigating to obsidian pillar base",
                        );
                    }
                }
                return decision(
                    "hunt_end_crystals",
                    json!({"runtime_id": crystal.runtime_id, "use_bow": false}),
                    "destroy_end_crystals: melee destroying End Crystal",
                );
            }
            // Query FindEndCrystals to ensure none remain.
            decision(
                "hunt_end_crystals",
                json!({"use_bow": false}),
                "destroy_end_crystals: scanning End arena for remaining crystals",
            )
        }

        DragonStage::DefeatEnderDragon => {
            if let Some(dragon) = find_nearest_entity(obs, is_ender_dragon) {
                let dist = dragon.distance.unwrap_or(20.0);
                if dist <= 6.5 {
                    return decision(
                        "fight_ender_dragon",
                        json!({"mode": "melee"}),
                        format!("defeat_ender_dragon: melee attacking perched/close dragon (dist={dist:.1})"),
                    );
                }
                if inv.bows > 0 && inv.arrows > 0 {
                    return decision(
                        "fight_ender_dragon",
                        json!({"mode": "ranged"}),
                        format!("defeat_ender_dragon: ballistic bow shot at flying dragon (dist={dist:.1})"),
                    );
                }
                // Move toward End exit fountain (0, y, 0) to wait for dragon perch!
                if let Some(pf) = player_feet(obs) {
                    let dist_center = (pf[0] * pf[0] + pf[2] * pf[2]).sqrt();
                    if dist_center > 8.0 {
                        return decision(
                            "navigate_to",
                            json!({"target": [0, pf[1].round() as i32, 0]}),
                            "defeat_ender_dragon: positioning near center fountain for dragon perch",
                        );
                    }
                }
                return decision(
                    "fight_ender_dragon",
                    json!({"mode": "melee"}),
                    "defeat_ender_dragon: engaging Ender Dragon at fountain",
                );
            }
            // Dragon not currently in entity list: run CheckDragonDefeated & TrackEnderDragon.
            decision(
                "fight_ender_dragon",
                json!({"mode": "check"}),
                "defeat_ender_dragon: checking Ender Dragon status / defeat",
            )
        }

        DragonStage::Victory => decision(
            "check_status",
            json!({}),
            "victory: Ender Dragon defeated, maintaining safe survival state",
        ),
    }
}

fn gather_with_pickaxe(
    block: &NearbyBlockEntry,
    inv: &InventorySummary,
    rationale: &str,
) -> PolicyDecision {
    let mut p = json!({
        "position": block.position,
        "face": block.face.unwrap_or(1)
    });
    if let Some(tool) = &inv.best_pickaxe_name {
        p["tool"] = json!(tool);
    }
    decision("gather_block", p, rationale)
}

fn scan_or_explore(
    obs: &Observation,
    filter: &str,
    tick: u64,
    rationale: &str,
) -> PolicyDecision {
    if obs.voxels.is_none() || tick.is_multiple_of(3) {
        return decision(
            "scan_for_block",
            json!({"filter": filter, "radius": 10, "height": 10}),
            rationale,
        );
    }
    let axis = if (tick / 2).is_multiple_of(2) { "z" } else { "x" };
    let yaw = if tick.is_multiple_of(2) { 35.0 } else { -25.0 };
    decision(
        "explore_nearby",
        json!({"distance": 2.0, "axis": axis, "delta_yaw": yaw}),
        rationale,
    )
}

fn navigate_to_f32(pos: [f32; 3], rationale: &str) -> PolicyDecision {
    decision(
        "navigate_to",
        json!({"target": [pos[0].round() as i32, pos[1].round() as i32, pos[2].round() as i32]}),
        rationale,
    )
}

fn player_feet(obs: &Observation) -> Option<[f32; 3]> {
    let p = obs.player.as_ref()?;
    p.predicted_feet
        .or_else(|| p.server_eye.map(|e| [e[0], e[1] - 1.62, e[2]]))
}

fn place_adjacent_pos(obs: &Observation) -> Option<[i32; 3]> {
    let pf = player_feet(obs)?;
    Some([pf[0].floor() as i32 + 1, pf[1].floor() as i32, pf[2].floor() as i32])
}

fn block_name_contains(b: &NearbyBlockEntry, needle: &str) -> bool {
    b.name.as_deref().is_some_and(|n| n.contains(needle))
}

fn find_nearest_block(
    obs: &Observation,
    pred: impl Fn(&NearbyBlockEntry) -> bool,
) -> Option<&NearbyBlockEntry> {
    obs.voxels.as_ref()?.blocks.iter().filter(|b| pred(b)).min_by(|a, b| {
        a.distance
            .unwrap_or(f32::MAX)
            .total_cmp(&b.distance.unwrap_or(f32::MAX))
    })
}

fn find_entity(
    obs: &Observation,
    pred: impl Fn(&EntityObservation) -> bool,
) -> Option<&EntityObservation> {
    obs.entities.as_ref()?.iter().find(|e| pred(e))
}

fn find_nearest_entity(
    obs: &Observation,
    pred: impl Fn(&EntityObservation) -> bool,
) -> Option<&EntityObservation> {
    obs.entities.as_ref()?.iter().filter(|e| pred(e)).min_by(|a, b| {
        a.distance
            .unwrap_or(f32::MAX)
            .total_cmp(&b.distance.unwrap_or(f32::MAX))
    })
}

fn is_ender_dragon(e: &EntityObservation) -> bool {
    e.kind.contains("ender_dragon") || e.category.as_deref() == Some("boss")
}

fn is_end_crystal(e: &EntityObservation) -> bool {
    e.kind.contains("ender_crystal")
        || e.kind.contains("end_crystal")
        || e.category.as_deref() == Some("crystal")
}

fn is_valuable_drop(e: &EntityObservation) -> bool {
    if e.kind != "minecraft:item" && e.category.as_deref() != Some("item") {
        return false;
    }
    let name = e
        .item_name
        .as_deref()
        .or(e.item_block_name.as_deref())
        .unwrap_or("");
    name.contains("log")
        || name.contains("iron")
        || name.contains("diamond")
        || name.contains("coal")
        || name.contains("blaze_rod")
        || name.contains("ender_pearl")
        || name.contains("obsidian")
        || name.contains("flint")
        || name.contains("arrow")
        || name.contains("beef")
        || name.contains("porkchop")
        || name.contains("mutton")
        || name.contains("chicken")
        || name.contains("cobblestone")
}

fn food_nutrition(name: &str) -> u32 {
    match name {
        "minecraft:golden_apple" | "minecraft:enchanted_golden_apple" => 10,
        "minecraft:cooked_beef" | "minecraft:cooked_porkchop" => 8,
        "minecraft:cooked_mutton" | "minecraft:cooked_salmon" | "minecraft:golden_carrot" => 6,
        "minecraft:cooked_chicken" | "minecraft:bread" | "minecraft:baked_potato" => 5,
        "minecraft:apple" | "minecraft:cooked_cod" | "minecraft:carrot" => 4,
        "minecraft:beef" | "minecraft:porkchop" | "minecraft:mutton" | "minecraft:melon_slice" => 3,
        _ if name.contains("cooked_") || name.contains("stew") => 5,
        _ => 0,
    }
}

fn armor_slot_for(name: &str) -> Option<&'static str> {
    if name.ends_with("_helmet") {
        Some("head")
    } else if name.ends_with("_chestplate") {
        Some("torso")
    } else if name.ends_with("_leggings") {
        Some("legs")
    } else if name.ends_with("_boots") {
        Some("feet")
    } else {
        None
    }
}

fn summarize_inventory(obs: &Observation) -> InventorySummary {
    let mut inv = InventorySummary::default();
    let Some(raw) = &obs.inventory else {
        return inv;
    };

    let mut worn_slots = [false; 4];
    for (idx, piece) in raw.armor.iter().take(4).enumerate() {
        if piece.is_some() {
            worn_slots[idx] = true;
            inv.armor_pieces_worn += 1;
        }
    }

    let mut best_food_val = 0u32;

    for (slot_idx, slot) in raw.slots.iter().enumerate() {
        let Some(stack) = slot else { continue };
        let count = u32::from(stack.count);
        let name = stack
            .name
            .as_deref()
            .or(stack.block_name.as_deref())
            .unwrap_or("");
        if name.is_empty() || count == 0 {
            continue;
        }

        if name.ends_with("_log") || name.ends_with("_stem") {
            inv.logs += count;
        } else if name.ends_with("_planks") {
            inv.planks += count;
            if inv.fuel_slot.is_none() {
                inv.fuel_slot = Some(slot_idx as u8);
            }
        } else if name == "minecraft:stick" {
            inv.sticks += count;
        } else if name == "minecraft:crafting_table" {
            inv.crafting_tables += count;
        } else if name == "minecraft:furnace" {
            inv.furnaces += count;
        } else if name == "minecraft:cobblestone" || name == "minecraft:cobbled_deepslate" {
            inv.cobblestone += count;
            inv.building_blocks += count;
            if inv.building_block_item.is_none() {
                inv.building_block_item = Some(name.to_owned());
            }
        } else if name == "minecraft:dirt" || name == "minecraft:netherrack" || name == "minecraft:end_stone" {
            inv.building_blocks += count;
            if inv.building_block_item.is_none() {
                inv.building_block_item = Some(name.to_owned());
            }
        } else if name == "minecraft:coal" || name == "minecraft:charcoal" {
            inv.coal += count;
            inv.fuel_slot = Some(slot_idx as u8);
        } else if name == "minecraft:raw_iron" || name == "minecraft:iron_ore" {
            inv.raw_iron += count;
            inv.raw_iron_slot = Some(slot_idx as u8);
        } else if name == "minecraft:iron_ingot" {
            inv.iron_ingot += count;
        } else if name == "minecraft:diamond" {
            inv.diamonds += count;
        } else if name == "minecraft:obsidian" {
            inv.obsidian += count;
        } else if name == "minecraft:flint" {
            inv.flint += count;
        } else if name == "minecraft:flint_and_steel" {
            inv.flint_and_steel += count;
        } else if name == "minecraft:bucket" {
            inv.buckets += count;
        } else if name == "minecraft:water_bucket" {
            inv.water_buckets += count;
        } else if name == "minecraft:bow" {
            inv.bows += count;
        } else if name == "minecraft:arrow" {
            inv.arrows += count;
        } else if name == "minecraft:blaze_rod" {
            inv.blaze_rods += count;
        } else if name == "minecraft:blaze_powder" {
            inv.blaze_powder += count;
        } else if name == "minecraft:ender_pearl" {
            inv.ender_pearls += count;
        } else if name == "minecraft:ender_eye" {
            inv.ender_eyes += count;
        }

        // Tool tiers
        let pick_tier = match name {
            "minecraft:wooden_pickaxe" => ToolTier::Wood,
            "minecraft:stone_pickaxe" => ToolTier::Stone,
            "minecraft:iron_pickaxe" => ToolTier::Iron,
            "minecraft:diamond_pickaxe" | "minecraft:netherite_pickaxe" => ToolTier::Diamond,
            _ => ToolTier::None,
        };
        if pick_tier > inv.pickaxe_tier {
            inv.pickaxe_tier = pick_tier;
            inv.best_pickaxe_name = Some(name.to_owned());
        }

        let sword_tier = match name {
            "minecraft:wooden_sword" => ToolTier::Wood,
            "minecraft:stone_sword" => ToolTier::Stone,
            "minecraft:iron_sword" => ToolTier::Iron,
            "minecraft:diamond_sword" | "minecraft:netherite_sword" => ToolTier::Diamond,
            _ => ToolTier::None,
        };
        if sword_tier > inv.sword_tier {
            inv.sword_tier = sword_tier;
        }

        // Food nutrition
        let nutr = food_nutrition(name);
        if nutr > 0 {
            inv.food_score += nutr * count;
            if nutr > best_food_val {
                best_food_val = nutr;
                inv.best_food_item = Some(name.to_owned());
            }
        }

        // Armor upgrades
        if inv.unequipped_armor_slot.is_none()
            && let Some(slot_name) = armor_slot_for(name)
        {
            let armor_idx = match slot_name {
                "head" => 0,
                "torso" => 1,
                "legs" => 2,
                _ => 3,
            };
            if !worn_slots[armor_idx] {
                inv.unequipped_armor_slot = Some((slot_idx as u8, slot_name));
            }
        }
    }

    inv
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::skills::SkillRegistry;

    fn obs_with(val: serde_json::Value) -> Observation {
        Observation::from_api_value(val, 1000, 1).unwrap()
    }

    fn ctx<'a>(obs: &'a Observation, safety: SafetyState) -> PolicyContext<'a> {
        PolicyContext {
            observation: obs,
            safety_state: safety,
            active_goal: None,
            preferred_skill: None,
            preferred_params: None,
            stagnant: false,
            tick_count: 1,
            read_only_mode: false,
        }
    }

    #[test]
    fn fresh_overworld_spawn_starts_by_gathering_wood() {
        let policy = DragonHunterPolicy::new();
        let skills = SkillRegistry::with_defaults().names();
        let obs = obs_with(json!({
            "connected": true,
            "dimension": 0,
            "predicted_feet": [0.0, 64.0, 0.0],
            "vitals": { "health": 20.0, "hunger": 20.0 },
            "inventory": { "selected": 0, "slots": [] }
        }));
        assert_eq!(policy.evaluate_stage(&obs), DragonStage::GatherWood);
        let dec = policy.select(&ctx(&obs, SafetyState::Normal), &skills);
        assert!(dec.skill_name == "scan_for_block" || dec.skill_name == "gather_block");
    }

    #[test]
    fn nether_with_blaze_entity_hunts_blaze_rods() {
        let policy = DragonHunterPolicy::new();
        let skills = SkillRegistry::with_defaults().names();
        let obs = obs_with(json!({
            "connected": true,
            "dimension": 1,
            "predicted_feet": [10.0, 64.0, 10.0],
            "vitals": { "health": 20.0, "hunger": 20.0 },
            "inventory": {
                "selected": 0,
                "slots": [
                    { "runtime_id": 1, "name": "minecraft:iron_sword", "count": 1 },
                    { "runtime_id": 2, "name": "minecraft:bow", "count": 1 },
                    { "runtime_id": 3, "name": "minecraft:arrow", "count": 32 }
                ]
            },
            "actors": [
                {
                    "runtime_id": "42",
                    "kind": "minecraft:blaze",
                    "category": "hostile",
                    "feet": [20.0, 66.0, 10.0],
                    "distance": 10.2
                }
            ]
        }));
        assert_eq!(policy.evaluate_stage(&obs), DragonStage::HuntBlazeRods);
        let dec = policy.select(&ctx(&obs, SafetyState::Normal), &skills);
        assert_eq!(dec.skill_name, "combat_ranged");
    }

    #[test]
    fn end_dimension_destroys_crystals_then_fights_ender_dragon() {
        let policy = DragonHunterPolicy::new();
        let skills = SkillRegistry::with_defaults().names();
        let obs_crystals = obs_with(json!({
            "connected": true,
            "dimension": 2,
            "predicted_feet": [0.0, 64.0, 0.0],
            "vitals": { "health": 20.0, "hunger": 20.0 },
            "inventory": {
                "selected": 0,
                "slots": [
                    { "runtime_id": 1, "name": "minecraft:diamond_sword", "count": 1 },
                    { "runtime_id": 2, "name": "minecraft:bow", "count": 1 },
                    { "runtime_id": 3, "name": "minecraft:arrow", "count": 40 }
                ]
            },
            "actors": [
                {
                    "runtime_id": "99",
                    "kind": "minecraft:ender_crystal",
                    "category": "crystal",
                    "feet": [25.0, 92.0, 0.0],
                    "distance": 37.5
                },
                {
                    "runtime_id": "100",
                    "kind": "minecraft:ender_dragon",
                    "category": "boss",
                    "feet": [0.0, 80.0, 15.0],
                    "distance": 21.0
                }
            ]
        }));
        assert_eq!(policy.evaluate_stage(&obs_crystals), DragonStage::DestroyEndCrystals);
        let dec = policy.select(&ctx(&obs_crystals, SafetyState::Normal), &skills);
        assert_eq!(dec.skill_name, "hunt_end_crystals");
        assert_eq!(dec.parameters["use_bow"], json!(true));

        // Once crystals are gone, engage the Ender Dragon directly!
        let obs_dragon_perched = obs_with(json!({
            "connected": true,
            "dimension": 2,
            "predicted_feet": [0.0, 64.0, 0.0],
            "vitals": { "health": 20.0, "hunger": 20.0 },
            "inventory": {
                "selected": 0,
                "slots": [
                    { "runtime_id": 1, "name": "minecraft:diamond_sword", "count": 1 }
                ]
            },
            "actors": [
                {
                    "runtime_id": "100",
                    "kind": "minecraft:ender_dragon",
                    "category": "boss",
                    "feet": [0.0, 65.0, 3.0],
                    "distance": 3.2
                }
            ]
        }));
        assert_eq!(policy.evaluate_stage(&obs_dragon_perched), DragonStage::DefeatEnderDragon);
        let dec2 = policy.select(&ctx(&obs_dragon_perched, SafetyState::Caution), &skills);
        assert_eq!(dec2.skill_name, "fight_ender_dragon");
        assert_eq!(dec2.parameters["mode"], json!("melee"));

        // After dragon is defeated -> Victory stage.
        policy.mark_dragon_defeated();
        assert_eq!(policy.evaluate_stage(&obs_dragon_perched), DragonStage::Victory);
    }

    #[test]
    fn low_health_triggers_eat_food_reflex_even_in_recovery() {
        let policy = DragonHunterPolicy::new();
        let skills = SkillRegistry::with_defaults().names();
        let obs = obs_with(json!({
            "connected": true,
            "dimension": 2,
            "predicted_feet": [0.0, 64.0, 0.0],
            "vitals": { "health": 10.0, "hunger": 14.0 },
            "inventory": {
                "selected": 0,
                "slots": [
                    { "runtime_id": 1, "name": "minecraft:cooked_beef", "count": 8 }
                ]
            }
        }));
        let dec = policy.select(&ctx(&obs, SafetyState::Recovery), &skills);
        assert_eq!(dec.skill_name, "eat_food");
        assert_eq!(dec.parameters["item"], json!("minecraft:cooked_beef"));
    }
}
