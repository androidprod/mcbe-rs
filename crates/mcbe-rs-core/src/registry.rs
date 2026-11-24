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
