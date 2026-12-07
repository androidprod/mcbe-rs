use base64::{Engine as _, engine::general_purpose::STANDARD};
use bedrock::auth::ClientData;

const GEOMETRY: &str = include_str!("skin_geometry.json");
const DEFAULT_SKIN_RGBA: &[u8; 64 * 64 * 4] = include_bytes!("default_skin.rgba");

/// Install the bundled 64×64 RGBA default skin (`assets/droidprod.png`) and
/// the matching classic humanoid box UVs.
pub(crate) fn apply_default(data: &mut ClientData) {
    data.skin_image_width = 64;
    data.skin_image_height = 64;
    data.skin_data = STANDARD.encode(DEFAULT_SKIN_RGBA);
    data.skin_geometry = STANDARD.encode(GEOMETRY);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn humanoid_geometry_and_rgba_atlas_agree() {
        let mut data = ClientData::offline(crate::GAME_VERSION, "127.0.0.1:19132", "tester");
        apply_default(&mut data);
        let atlas = STANDARD.decode(&data.skin_data).unwrap();
        let geometry: serde_json::Value = serde_json::from_str(GEOMETRY).unwrap();
        let description = &geometry["minecraft:geometry"][0]["description"];
        assert_eq!(atlas.len(), 64 * 64 * 4);
        assert_eq!(description["texture_width"], 64);
        assert_eq!(description["texture_height"], 64);
        assert_eq!(geometry["minecraft:geometry"][0]["bones"].as_array().unwrap().len(), 8);
        data.validate().unwrap();
    }
}
