//! Offline Bedrock V2225 vanilla block states keyed by their network NBT hash.
use serde::{Deserialize, Serialize};
use std::{collections::HashMap, sync::OnceLock};

#[derive(Deserialize, Serialize)]
pub struct BlockState {
    pub name: String,
    pub properties: serde_json::Value,
    pub shape: u16,
}

#[derive(Default, Deserialize)]
struct Registry {
    states: HashMap<u32, BlockState>,
    shapes: HashMap<u16, Vec<[f32; 6]>>,
}

fn registry() -> &'static Registry {
    static DATA: OnceLock<Registry> = OnceLock::new();
    DATA.get_or_init(|| {
        #[cfg(vanilla_registry)]
        {
            serde_json::from_str(include_str!("../vanilla-2225.json"))
                .expect("validated V2225 palette")
        }
        #[cfg(not(vanilla_registry))]
        {
            Registry::default()
        }
    })
}

pub fn state(hash: u32) -> Option<&'static BlockState> {
    registry().states.get(&hash)
}
pub fn boxes(shape: u16) -> Option<&'static [[f32; 6]]> {
    registry().shapes.get(&shape).map(Vec::as_slice)
}
pub fn state_count() -> usize {
    registry().states.len()
}

/// Approximate Bedrock empty-hand break duration in seconds (`-1.0` = unbreakable).
pub fn empty_hand_break_seconds(name: &str) -> f32 {
    let short = name.strip_prefix("minecraft:").unwrap_or(name);
    if matches!(
        short,
        "air"
            | "bedrock"
            | "barrier"
            | "command_block"
            | "chain_command_block"
            | "repeating_command_block"
            | "structure_block"
            | "structure_void"
            | "jigsaw"
            | "water"
            | "flowing_water"
            | "lava"
            | "flowing_lava"
            | "portal"
            | "end_portal"
            | "end_portal_frame"
            | "end_gateway"
            | "reinforced_deepslate"
            | "light_block"
    ) {
        return -1.0;
    }
    if matches!(
        short,
        "short_grass"
            | "tall_grass"
            | "fern"
            | "large_fern"
            | "deadbush"
            | "dandelion"
            | "poppy"
            | "blue_orchid"
            | "allium"
            | "azure_bluet"
            | "red_tulip"
            | "orange_tulip"
            | "white_tulip"
            | "pink_tulip"
            | "oxeye_daisy"
            | "cornflower"
            | "lily_of_the_valley"
            | "wither_rose"
            | "sunflower"
            | "lilac"
            | "rose_bush"
            | "peony"
            | "torch"
            | "soul_torch"
            | "redstone_torch"
            | "tnt"
            | "slime"
            | "honey_block"
            | "flower_pot"
            | "scaffolding"
            | "wheat"
            | "carrots"
            | "potatoes"
            | "beetroot"
            | "sugar_cane"
            | "waterlily"
            | "redstone_wire"
            | "repeater"
            | "comparator"
    ) || short.ends_with("_sapling")
        || short.ends_with("_flower")
    {
        return 0.0;
    }
    if short.contains("obsidian") || short == "crying_obsidian" || short == "respawn_anchor" || short == "ancient_debris" || short == "netherite_block" {
        return 250.0;
    }
    if short.contains("glass") || short == "sea_lantern" || short == "glowstone" || short == "redstone_lamp" {
        return 0.45;
    }
    if short.ends_with("_leaves") || short == "azalea_leaves" || short == "azalea_leaves_flowered" {
        return 0.3;
    }
    if short == "snow_layer" || short == "snow" || short == "powder_snow" {
        return 0.3;
    }
    if short.contains("wool") || short.ends_with("_carpet") {
        return 1.2;
    }
    if short == "grass_block" || short == "mycelium" || short == "podzol" || short == "grass_path" || short == "dirt_path" || short == "farmland" {
        return 0.9;
    }
    if matches!(short, "dirt" | "coarse_dirt" | "rooted_dirt" | "mud" | "sand" | "red_sand" | "gravel" | "clay" | "soul_sand" | "soul_soil") {
        return 0.75;
    }
    if short == "ice" || short == "packed_ice" || short == "blue_ice" || short == "frosted_ice" {
        return 0.75;
    }
    if short.contains("wood") || short.contains("log") || short.contains("planks") || short.contains("stem") || short.contains("hyphae")
        || matches!(short, "crafting_table" | "chest" | "trapped_chest" | "barrel" | "bookshelf" | "composter" | "lectern" | "beehive" | "bee_nest")
        || short.ends_with("_fence") || short.ends_with("_fence_gate") || short.ends_with("_door") || short.ends_with("_trapdoor")
    {
        return 3.0;
    }
    if short.contains("deepslate") {
        return 15.0;
    }
    if short.contains("ore") || short == "iron_block" || short == "gold_block" || short == "diamond_block" || short == "emerald_block" || short == "lapis_block" || short == "copper_block" {
        return 15.0;
    }
    if short == "cobblestone" || short == "mossy_cobblestone" || short == "furnace" || short == "blast_furnace" || short == "smoker" || short == "dispenser" || short == "dropper" {
        return 10.0;
    }
    if short == "netherrack" {
        return 2.0;
    }
    if short == "end_stone" || short == "end_stone_bricks" {
        return 15.0;
    }
    if short.contains("stone") || short.contains("brick") || short.contains("granite") || short.contains("diorite") || short.contains("andesite")
        || short.contains("blackstone") || short.contains("basalt") || short.contains("tuff") || short.contains("concrete") || short.contains("terracotta")
    {
        return 7.5;
    }
    1.5
}
