//! Survival, Nether, Stronghold, and Ender Dragon combat skills for autonomous LLM-free play.
//!
//! Every skill expands into allow-listed [`AgentAction`] steps that are individually verified
//! by System 0 before execution.

use crate::minecraft::action::{ActionType, AgentAction};
use crate::minecraft::observation::Observation;
use crate::skills::registry::{Skill, SkillMetadata, SkillRegistry};
use crate::system0::SafetyState;
use serde_json::{Value, json};
use std::sync::Arc;

/// Register all autonomous survival and Ender Dragon progression skills.
pub fn register_survival_skills(reg: &mut SkillRegistry) {
    reg.register(Arc::new(EatFoodSkill));
    reg.register(Arc::new(EquipGearSkill));
    reg.register(Arc::new(ScanForBlockSkill));
    reg.register(Arc::new(GatherBlockSkill));
    reg.register(Arc::new(CraftItemSkill));
    reg.register(Arc::new(PlaceBlockSkill));
    reg.register(Arc::new(PillarUpSkill));
    reg.register(Arc::new(NavigateToSkill));
    reg.register(Arc::new(PickupDropsSkill));
    reg.register(Arc::new(CombatMeleeSkill));
    reg.register(Arc::new(CombatRangedSkill));
    reg.register(Arc::new(ThrowEnderEyeSkill));
    reg.register(Arc::new(UseItemOnBlockSkill));
    reg.register(Arc::new(SmeltInFurnaceSkill));
    reg.register(Arc::new(RetreatSafelySkill));
    reg.register(Arc::new(SwimUpSkill));
    reg.register(Arc::new(HuntEndCrystalsSkill));
    reg.register(Arc::new(FightEnderDragonSkill));
}

fn require_combat_or_normal(skill: &str, safety: SafetyState) -> Result<(), String> {
    if matches!(safety, SafetyState::Normal | SafetyState::Caution) {
        Ok(())
    } else {
        Err(format!(
            "{skill} blocked in safety state '{}'",
            safety.as_str()
        ))
    }
}

fn require_normal(skill: &str, safety: SafetyState) -> Result<(), String> {
    if safety == SafetyState::Normal {
        Ok(())
    } else {
        Err(format!(
            "{skill} requires safety state 'normal', got '{}'",
            safety.as_str()
        ))
    }
}

struct EatFoodSkill;

impl Skill for EatFoodSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "eat_food".to_owned(),
            description: "Consume food from inventory to restore health and hunger.".to_owned(),
            parameters_schema: r#"{"item": "minecraft:cooked_beef"}"#.to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        if matches!(
            safety,
            SafetyState::Normal
                | SafetyState::Caution
                | SafetyState::Recovery
                | SafetyState::Retreat
        ) {
            Ok(())
        } else {
            Err(format!(
                "eat_food blocked in safety state '{}'",
                safety.as_str()
            ))
        }
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let mut p = json!({});
        if let Some(item) = params.get("item").and_then(Value::as_str) {
            p["item"] = json!(item);
        }
        if let Some(slot) = params.get("slot").and_then(Value::as_u64) {
            p["slot"] = json!(slot);
        }
        if p.as_object().is_none_or(|m| m.is_empty()) {
            return Err("eat_food requires 'item' or 'slot'".to_owned());
        }
        Ok(vec![
            AgentAction::new(ActionType::ConsumeItem, p, max_duration_ms),
            AgentAction::new(ActionType::Observe, json!({}), max_duration_ms),
        ])
    }
}

struct EquipGearSkill;

impl Skill for EquipGearSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "equip_gear".to_owned(),
            description: "Equip best weapon, armor piece, or specific item.".to_owned(),
            parameters_schema: r#"{"mode": "best_weapon" | "armor" | "item", "slot": 0, "item": "minecraft:iron_sword"}"#.to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        if matches!(
            safety,
            SafetyState::Normal
                | SafetyState::Caution
                | SafetyState::Recovery
                | SafetyState::Retreat
        ) {
            Ok(())
        } else {
            Err(format!(
                "equip_gear blocked in safety state '{}'",
                safety.as_str()
            ))
        }
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        match params.get("mode").and_then(Value::as_str) {
            Some("armor") => {
                let slot = params
                    .get("slot")
                    .and_then(Value::as_u64)
                    .ok_or_else(|| "equip_gear(armor) requires 'slot'".to_owned())?;
                let mut p = json!({"slot": slot});
                if let Some(armor_slot) = params.get("armor_slot").and_then(Value::as_str) {
                    p["armor_slot"] = json!(armor_slot);
                }
                Ok(vec![AgentAction::new(
                    ActionType::EquipArmor,
                    p,
                    max_duration_ms,
                )])
            }
            Some("item") => Ok(vec![AgentAction::new(
                ActionType::EquipItem,
                params.clone(),
                max_duration_ms,
            )]),
            _ => Ok(vec![AgentAction::new(
                ActionType::EquipBestWeapon,
                json!({}),
                max_duration_ms,
            )]),
        }
    }
}

struct ScanForBlockSkill;

impl Skill for ScanForBlockSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "scan_for_block".to_owned(),
            description: "Scan nearby blocks matching an optional block name filter.".to_owned(),
            parameters_schema: r#"{"filter": "log", "radius": 10, "height": 10}"#.to_owned(),
            read_only: true,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        if safety == SafetyState::Paused {
            return Err("scan_for_block blocked while paused".to_owned());
        }
        Ok(())
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let radius = params
            .get("radius")
            .and_then(Value::as_u64)
            .unwrap_or(10)
            .clamp(2, 12);
        let height = params
            .get("height")
            .and_then(Value::as_u64)
            .unwrap_or(10)
            .clamp(2, 16);
        let mut scan_params = json!({"radius": radius, "height": height, "limit": 256});
        if let Some(filter) = params.get("filter").and_then(Value::as_str) {
            scan_params["filter"] = json!(filter);
        }
        Ok(vec![
            AgentAction::new(ActionType::ScanNearbyBlocks, scan_params, max_duration_ms),
            AgentAction::new(ActionType::Observe, json!({}), max_duration_ms),
        ])
    }
}

struct GatherBlockSkill;

impl Skill for GatherBlockSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "gather_block".to_owned(),
            description: "Optionally equip tool, navigate near block, mine it, and pick up drops."
                .to_owned(),
            parameters_schema: r#"{"position": [0, 64, 0], "face": 1, "tool": "minecraft:iron_pickaxe"}"#.to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        require_normal("gather_block", safety)
    }

    fn plan_actions(
        &self,
        params: &Value,
        obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let pos = params
            .get("position")
            .and_then(Value::as_array)
            .filter(|a| a.len() == 3)
            .ok_or_else(|| "gather_block requires 'position': [x, y, z]".to_owned())?;
        let tx = pos[0].as_i64().ok_or("position[0] must be int")? as i32;
        let ty = pos[1].as_i64().ok_or("position[1] must be int")? as i32;
        let tz = pos[2].as_i64().ok_or("position[2] must be int")? as i32;
        let face = params.get("face").and_then(Value::as_u64).unwrap_or(1);

        let mut steps = Vec::new();
        if let Some(tool) = params.get("tool").and_then(Value::as_str) {
            steps.push(AgentAction::new(
                ActionType::EquipItem,
                json!({"item": tool, "target": "main_hand"}),
                max_duration_ms,
            ));
        }

        // Navigate closer if farther than 4.2 blocks.
        let dist = obs
            .player
            .as_ref()
            .and_then(|p| p.predicted_feet.or(p.server_eye))
            .map(|f| {
                let dx = f[0] - (tx as f32 + 0.5);
                let dy = f[1] - (ty as f32 + 0.5);
                let dz = f[2] - (tz as f32 + 0.5);
                (dx * dx + dy * dy + dz * dz).sqrt()
            });
        if dist.is_some_and(|d| d > 4.2) {
            steps.push(AgentAction::new(
                ActionType::Navigate,
                json!({"target": [tx, ty, tz]}),
                max_duration_ms,
            ));
        } else {
            steps.push(AgentAction::new(
                ActionType::MineBlock,
                json!({"position": [tx, ty, tz], "face": face, "wait": true}),
                max_duration_ms,
            ));
            steps.push(AgentAction::new(
                ActionType::PickupItems,
                json!({"radius": 5.0}),
                max_duration_ms,
            ));
        }
        steps.push(AgentAction::new(ActionType::Observe, json!({}), max_duration_ms));
        Ok(steps)
    }
}

struct CraftItemSkill;

impl Skill for CraftItemSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "craft_item".to_owned(),
            description: "Craft an item by Minecraft identifier using available inventory/table."
                .to_owned(),
            parameters_schema: r#"{"item": "minecraft:wooden_pickaxe", "count": 1}"#.to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        require_normal("craft_item", safety)
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let item = params
            .get("item")
            .and_then(Value::as_str)
            .filter(|s| !s.trim().is_empty())
            .ok_or_else(|| "craft_item requires 'item'".to_owned())?;
        let count = params
            .get("count")
            .and_then(Value::as_u64)
            .unwrap_or(1)
            .clamp(1, 64);
        Ok(vec![
            AgentAction::new(
                ActionType::CraftItem,
                json!({"item": item, "count": count}),
                max_duration_ms,
            ),
            AgentAction::new(ActionType::Observe, json!({}), max_duration_ms),
        ])
    }
}

struct PlaceBlockSkill;

impl Skill for PlaceBlockSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "place_block".to_owned(),
            description: "Place a block (crafting table, furnace, obsidian, etc.) at a position."
                .to_owned(),
            parameters_schema: r#"{"position": [0, 64, 0], "item": "minecraft:crafting_table"}"#
                .to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        require_combat_or_normal("place_block", safety)
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let pos = params
            .get("position")
            .ok_or_else(|| "place_block requires 'position'".to_owned())?;
        let mut p = json!({"position": pos});
        if let Some(item) = params.get("item").and_then(Value::as_str) {
            p["item"] = json!(item);
        }
        if let Some(slot) = params.get("slot").and_then(Value::as_u64) {
            p["slot"] = json!(slot);
        }
        Ok(vec![
            AgentAction::new(ActionType::PlaceBlock, p, max_duration_ms),
            AgentAction::new(ActionType::Observe, json!({}), max_duration_ms),
        ])
    }
}

struct PillarUpSkill;

impl Skill for PillarUpSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "pillar_up".to_owned(),
            description: "Jump and place a building block underneath the player to climb."
                .to_owned(),
            parameters_schema: r#"{"slot": 0}"#.to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        require_combat_or_normal("pillar_up", safety)
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let mut steps = Vec::new();
        if let Some(item) = params.get("item").and_then(Value::as_str) {
            steps.push(AgentAction::new(
                ActionType::EquipItem,
                json!({"item": item, "target": "main_hand"}),
                max_duration_ms,
            ));
        }
        let p = params
            .get("slot")
            .and_then(Value::as_u64)
            .map(|s| json!({"slot": s}))
            .unwrap_or_else(|| json!({}));
        steps.push(AgentAction::new(ActionType::JumpPlaceBlock, p, max_duration_ms));
        steps.push(AgentAction::new(ActionType::Observe, json!({}), max_duration_ms));
        Ok(steps)
    }
}

struct NavigateToSkill;

impl Skill for NavigateToSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "navigate_to".to_owned(),
            description: "Navigate in 3D towards a target block coordinate.".to_owned(),
            parameters_schema: r#"{"target": [10, 64, -5]}"#.to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        require_combat_or_normal("navigate_to", safety)
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let target = params
            .get("target")
            .ok_or_else(|| "navigate_to requires 'target': [x, y, z]".to_owned())?;
        Ok(vec![
            AgentAction::new(
                ActionType::Navigate,
                json!({"target": target}),
                max_duration_ms,
            ),
            AgentAction::new(ActionType::Observe, json!({}), max_duration_ms),
        ])
    }
}

struct PickupDropsSkill;

impl Skill for PickupDropsSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "pickup_drops".to_owned(),
            description: "Collect nearby dropped items within a safe radius.".to_owned(),
            parameters_schema: r#"{"radius": 6.0}"#.to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        require_combat_or_normal("pickup_drops", safety)
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let radius = params
            .get("radius")
            .and_then(Value::as_f64)
            .unwrap_or(6.0)
            .clamp(1.0, 8.0);
        Ok(vec![
            AgentAction::new(
                ActionType::PickupItems,
                json!({"radius": radius}),
                max_duration_ms,
            ),
            AgentAction::new(ActionType::Observe, json!({}), max_duration_ms),
        ])
    }
}

struct CombatMeleeSkill;

impl Skill for CombatMeleeSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "combat_melee".to_owned(),
            description: "Equip best weapon and attack a target entity or nearest category."
                .to_owned(),
            parameters_schema: r#"{"runtime_id": "123", "category": "hostile"}"#.to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        require_combat_or_normal("combat_melee", safety)
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let mut steps = vec![AgentAction::new(
            ActionType::EquipBestWeapon,
            json!({}),
            max_duration_ms,
        )];
        if let Some(rid) = params.get("runtime_id").and_then(Value::as_str) {
            steps.push(AgentAction::new(
                ActionType::LookAtActor,
                json!({"runtime_id": rid}),
                max_duration_ms,
            ));
            steps.push(AgentAction::new(
                ActionType::AttackEntity,
                json!({"runtime_id": rid, "enforce_reach": true}),
                max_duration_ms,
            ));
        } else {
            let category = params
                .get("category")
                .and_then(Value::as_str)
                .unwrap_or("hostile");
            steps.push(AgentAction::new(
                ActionType::AttackNearest,
                json!({"category": category, "auto_equip": true, "cooldown_ms": 400}),
                max_duration_ms,
            ));
        }
        steps.push(AgentAction::new(ActionType::Observe, json!({}), max_duration_ms));
        Ok(steps)
    }
}

struct CombatRangedSkill;

impl Skill for CombatRangedSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "combat_ranged".to_owned(),
            description: "Equip bow, aim with ballistic lead, draw, and fire at target entity."
                .to_owned(),
            parameters_schema: r#"{"runtime_id": "123", "draw_ms": 650}"#.to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        require_combat_or_normal("combat_ranged", safety)
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let rid = params
            .get("runtime_id")
            .and_then(Value::as_str)
            .ok_or_else(|| "combat_ranged requires 'runtime_id'".to_owned())?;
        let draw_ms = params
            .get("draw_ms")
            .and_then(Value::as_u64)
            .unwrap_or(600)
            .min(max_duration_ms);
        Ok(vec![
            AgentAction::new(
                ActionType::EquipItem,
                json!({"item": "minecraft:bow", "target": "main_hand"}),
                max_duration_ms,
            ),
            AgentAction::new(
                ActionType::TrackEntity,
                json!({
                    "runtime_id": rid,
                    "aim": true,
                    "lead_ticks": 3.0,
                    "projectile_speed": 3.0,
                    "projectile_gravity": 0.05
                }),
                max_duration_ms,
            ),
            AgentAction::new(ActionType::UseItem, json!({}), max_duration_ms),
            AgentAction::new(ActionType::Wait, json!({"duration_ms": draw_ms}), max_duration_ms),
            AgentAction::new(
                ActionType::ReleaseItem,
                json!({"consume": false}),
                max_duration_ms,
            ),
            AgentAction::new(ActionType::Observe, json!({}), max_duration_ms),
        ])
    }
}

struct ThrowEnderEyeSkill;

impl Skill for ThrowEnderEyeSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "throw_ender_eye".to_owned(),
            description: "Equip and throw an Eye of Ender to triangulate the Stronghold."
                .to_owned(),
            parameters_schema: "{}".to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        require_normal("throw_ender_eye", safety)
    }

    fn plan_actions(
        &self,
        _params: &Value,
        obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let yaw = obs
            .player
            .as_ref()
            .and_then(|p| p.rotation)
            .map(|r| r[1])
            .unwrap_or(0.0);
        Ok(vec![
            AgentAction::new(
                ActionType::EquipItem,
                json!({"item": "minecraft:ender_eye", "target": "main_hand"}),
                max_duration_ms,
            ),
            AgentAction::new(
                ActionType::Look,
                json!({"pitch": -25.0, "yaw": yaw}),
                max_duration_ms,
            ),
            AgentAction::new(ActionType::UseItem, json!({}), max_duration_ms),
            AgentAction::new(
                ActionType::Wait,
                json!({"duration_ms": 350.min(max_duration_ms)}),
                max_duration_ms,
            ),
            AgentAction::new(ActionType::Observe, json!({}), max_duration_ms),
        ])
    }
}

struct UseItemOnBlockSkill;

impl Skill for UseItemOnBlockSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "use_item_on_block".to_owned(),
            description: "Equip an item (flint_and_steel, ender_eye, bucket) and use it on a block."
                .to_owned(),
            parameters_schema:
                r#"{"item": "minecraft:flint_and_steel", "position": [0, 64, 0], "face": 1}"#
                    .to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        require_combat_or_normal("use_item_on_block", safety)
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let position = params
            .get("position")
            .ok_or_else(|| "use_item_on_block requires 'position'".to_owned())?;
        let face = params.get("face").and_then(Value::as_u64).unwrap_or(1);
        let mut steps = Vec::new();
        if let Some(item) = params.get("item").and_then(Value::as_str) {
            steps.push(AgentAction::new(
                ActionType::EquipItem,
                json!({"item": item, "target": "main_hand"}),
                max_duration_ms,
            ));
        }
        steps.push(AgentAction::new(
            ActionType::UseItem,
            json!({"position": position, "face": face}),
            max_duration_ms,
        ));
        steps.push(AgentAction::new(ActionType::Observe, json!({}), max_duration_ms));
        Ok(steps)
    }
}

struct SmeltInFurnaceSkill;

impl Skill for SmeltInFurnaceSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "smelt_in_furnace".to_owned(),
            description: "Open a nearby furnace, load input/fuel or collect output, and close."
                .to_owned(),
            parameters_schema: r#"{"position": [0, 64, 0], "input_slot": 1, "fuel_slot": 2, "collect": false}"#.to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        require_normal("smelt_in_furnace", safety)
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let pos = params
            .get("position")
            .ok_or_else(|| "smelt_in_furnace requires 'position'".to_owned())?;
        let mut steps = vec![AgentAction::new(
            ActionType::UseItem,
            json!({"position": pos, "face": 1}),
            max_duration_ms,
        )];
        if params.get("collect").and_then(Value::as_bool).unwrap_or(false) {
            let dest_slot = params
                .get("dest_slot")
                .and_then(Value::as_u64)
                .unwrap_or(9);
            steps.push(AgentAction::new(
                ActionType::TransferContainer,
                json!({
                    "inventory_slot": dest_slot,
                    "container_slot": 2,
                    "to_container": false,
                    "count": 64
                }),
                max_duration_ms,
            ));
        } else {
            if let Some(in_slot) = params.get("input_slot").and_then(Value::as_u64) {
                let count = params
                    .get("input_count")
                    .and_then(Value::as_u64)
                    .unwrap_or(8)
                    .clamp(1, 64);
                steps.push(AgentAction::new(
                    ActionType::TransferContainer,
                    json!({
                        "inventory_slot": in_slot,
                        "container_slot": 0,
                        "to_container": true,
                        "count": count
                    }),
                    max_duration_ms,
                ));
            }
            if let Some(fuel_slot) = params.get("fuel_slot").and_then(Value::as_u64) {
                let count = params
                    .get("fuel_count")
                    .and_then(Value::as_u64)
                    .unwrap_or(4)
                    .clamp(1, 64);
                steps.push(AgentAction::new(
                    ActionType::TransferContainer,
                    json!({
                        "inventory_slot": fuel_slot,
                        "container_slot": 1,
                        "to_container": true,
                        "count": count
                    }),
                    max_duration_ms,
                ));
            }
        }
        steps.push(AgentAction::new(
            ActionType::CloseContainer,
            json!({}),
            max_duration_ms,
        ));
        steps.push(AgentAction::new(ActionType::Observe, json!({}), max_duration_ms));
        Ok(steps)
    }
}

struct RetreatSafelySkill;

impl Skill for RetreatSafelySkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "retreat_safely".to_owned(),
            description: "Step back from immediate threats and eat food if provided.".to_owned(),
            parameters_schema: r#"{"food_item": "minecraft:cooked_beef"}"#.to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        if matches!(
            safety,
            SafetyState::Normal | SafetyState::Caution | SafetyState::Retreat
        ) {
            Ok(())
        } else {
            Err(format!(
                "retreat_safely blocked in safety state '{}'",
                safety.as_str()
            ))
        }
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let mut steps = vec![
            AgentAction::new(
                ActionType::LookDelta,
                json!({"delta_pitch": 0.0, "delta_yaw": 180.0}),
                max_duration_ms,
            ),
            AgentAction::new(ActionType::WalkZ, json!({"distance": 2.5}), max_duration_ms),
            AgentAction::new(ActionType::Jump, json!({}), max_duration_ms),
        ];
        if let Some(food) = params.get("food_item").and_then(Value::as_str) {
            steps.push(AgentAction::new(
                ActionType::ConsumeItem,
                json!({"item": food}),
                max_duration_ms,
            ));
        }
        steps.push(AgentAction::new(ActionType::Observe, json!({}), max_duration_ms));
        Ok(steps)
    }
}

struct SwimUpSkill;

impl Skill for SwimUpSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "swim_up".to_owned(),
            description: "Swim upward to surface safely out of water or hazards.".to_owned(),
            parameters_schema: "{}".to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        if matches!(
            safety,
            SafetyState::Normal
                | SafetyState::Caution
                | SafetyState::Recovery
                | SafetyState::Retreat
        ) {
            Ok(())
        } else {
            Err(format!(
                "swim_up blocked in safety state '{}'",
                safety.as_str()
            ))
        }
    }

    fn plan_actions(
        &self,
        _params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        Ok(vec![
            AgentAction::new(
                ActionType::DriveSwim,
                json!({"x": 0.0, "y": 1.0, "z": 0.0, "pitch": -35.0, "yaw": 0.0}),
                max_duration_ms,
            ),
            AgentAction::new(ActionType::Observe, json!({}), max_duration_ms),
        ])
    }
}

struct HuntEndCrystalsSkill;

impl Skill for HuntEndCrystalsSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "hunt_end_crystals".to_owned(),
            description: "Locate and destroy End Crystals on the End obsidian pillars.".to_owned(),
            parameters_schema: r#"{"runtime_id": "123", "use_bow": true}"#.to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        require_combat_or_normal("hunt_end_crystals", safety)
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let mut steps = vec![AgentAction::new(
            ActionType::FindEndCrystals,
            json!({"radius": 128.0}),
            max_duration_ms,
        )];
        let use_bow = params
            .get("use_bow")
            .and_then(Value::as_bool)
            .unwrap_or(false);
        if use_bow && let Some(rid) = params.get("runtime_id").and_then(Value::as_str) {
            steps.push(AgentAction::new(
                ActionType::EquipItem,
                json!({"item": "minecraft:bow", "target": "main_hand"}),
                max_duration_ms,
            ));
            steps.push(AgentAction::new(
                ActionType::TrackEntity,
                json!({
                    "runtime_id": rid,
                    "aim": true,
                    "lead_ticks": 0.0,
                    "projectile_speed": 3.0,
                    "projectile_gravity": 0.05
                }),
                max_duration_ms,
            ));
            steps.push(AgentAction::new(
                ActionType::UseItem,
                json!({}),
                max_duration_ms,
            ));
            steps.push(AgentAction::new(
                ActionType::Wait,
                json!({"duration_ms": 650.min(max_duration_ms)}),
                max_duration_ms,
            ));
            steps.push(AgentAction::new(
                ActionType::ReleaseItem,
                json!({"consume": false}),
                max_duration_ms,
            ));
        } else {
            steps.push(AgentAction::new(
                ActionType::AttackNearest,
                json!({"category": "crystal", "auto_equip": true, "cooldown_ms": 350}),
                max_duration_ms,
            ));
        }
        steps.push(AgentAction::new(ActionType::Observe, json!({}), max_duration_ms));
        Ok(steps)
    }
}

struct FightEnderDragonSkill;

impl Skill for FightEnderDragonSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "fight_ender_dragon".to_owned(),
            description: "Track and attack the Ender Dragon (melee when perched, bow when flying)."
                .to_owned(),
            parameters_schema: r#"{"mode": "melee" | "ranged" | "check"}"#.to_owned(),
            read_only: false,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        require_combat_or_normal("fight_ender_dragon", safety)
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let mode = params
            .get("mode")
            .and_then(Value::as_str)
            .unwrap_or("melee");
        let mut steps = vec![
            AgentAction::new(
                ActionType::TrackEnderDragon,
                json!({
                    "aim": true,
                    "lead_ticks": 4.0,
                    "projectile_speed": 3.0,
                    "projectile_gravity": 0.05
                }),
                max_duration_ms,
            ),
            AgentAction::new(
                ActionType::CheckDragonDefeated,
                json!({}),
                max_duration_ms,
            ),
        ];
        match mode {
            "ranged" => {
                steps.push(AgentAction::new(
                    ActionType::EquipItem,
                    json!({"item": "minecraft:bow", "target": "main_hand"}),
                    max_duration_ms,
                ));
                steps.push(AgentAction::new(
                    ActionType::UseItem,
                    json!({}),
                    max_duration_ms,
                ));
                steps.push(AgentAction::new(
                    ActionType::Wait,
                    json!({"duration_ms": 650.min(max_duration_ms)}),
                    max_duration_ms,
                ));
                steps.push(AgentAction::new(
                    ActionType::ReleaseItem,
                    json!({"consume": false}),
                    max_duration_ms,
                ));
            }
            "melee" => {
                steps.push(AgentAction::new(
                    ActionType::EquipBestWeapon,
                    json!({}),
                    max_duration_ms,
                ));
                steps.push(AgentAction::new(
                    ActionType::AttackNearest,
                    json!({"category": "boss", "auto_equip": true, "cooldown_ms": 350}),
                    max_duration_ms,
                ));
            }
            _ => {}
        }
        steps.push(AgentAction::new(ActionType::Observe, json!({}), max_duration_ms));
        Ok(steps)
    }
}
