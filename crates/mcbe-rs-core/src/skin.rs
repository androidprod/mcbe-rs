use base64::{Engine as _, engine::general_purpose::STANDARD};
use bedrock::auth::ClientData;

const GEOMETRY: &str = include_str!("skin_geometry.json");

/// Install a 64×64 RGBA skin and the matching classic humanoid box UVs.
pub(crate) fn apply_default(data: &mut ClientData) {
    let mut pixels = [0; 64 * 64 * 4];
    let mut paint = |x: usize, y: usize, w: usize, h: usize, color: [u8; 4]| {
        for row in y..y + h {
            for col in x..x + w {
                let i = (row * 64 + col) * 4;
                pixels[i..i + 4].copy_from_slice(&color);
            }
        }
    };
    let skin = [166, 112, 77, 255];
    let hair = [60, 42, 35, 255];
    let shirt = [31, 130, 130, 255];
    let trousers = [52, 53, 95, 255];
    let boot = [60, 62, 72, 255];

    paint(8, 0, 16, 8, hair); // head top and bottom
    paint(0, 8, 32, 8, hair);
    paint(8, 9, 8, 7, skin); // front
    paint(9, 12, 2, 1, [230, 233, 230, 255]);
    paint(13, 12, 2, 1, [230, 233, 230, 255]);
    paint(10, 12, 1, 1, [63, 86, 122, 255]);
    paint(13, 12, 1, 1, [63, 86, 122, 255]);
    paint(11, 14, 2, 1, hair);
    paint(20, 16, 16, 4, shirt);
    paint(16, 20, 24, 12, shirt);
    for (x, y) in [(40, 16), (32, 48)] {
        paint(x + 4, y, 8, 4, skin);
        paint(x + 4, y, 4, 4, shirt);
        paint(x, y + 4, 16, 12, skin);
        paint(x, y + 4, 16, 4, shirt);
    }
    for (x, y) in [(0, 16), (16, 48)] {
        paint(x + 4, y, 8, 4, trousers);
        paint(x + 8, y, 4, 4, boot);
        paint(x, y + 4, 16, 12, trousers);
        paint(x, y + 13, 16, 3, boot);
    }
    data.skin_image_width = 64;
    data.skin_image_height = 64;
    data.skin_data = STANDARD.encode(pixels);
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
