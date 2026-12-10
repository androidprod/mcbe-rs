use anyhow::{Context, Result, bail, ensure};
use base64::{Engine as _, engine::general_purpose::STANDARD};
use bedrock::auth::ClientData;
use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};

const GEOMETRY: &str = include_str!("skin_geometry.json");
const DEFAULT_SKIN_RGBA: &[u8; 64 * 64 * 4] = include_bytes!("default_skin.rgba");
const CUSTOM_SKIN_FILE_ENV: &str = "MCBE_CUSTOM_SKIN_FILE";
const MAX_PNG_DATA_URL_BYTES: usize = 512 * 1024;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct StoredSkin {
    pub width: u32,
    pub height: u32,
    #[serde(default)]
    pub slim_arms: bool,
    pub rgba_base64: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub png_data_url: Option<String>,
}

pub fn custom_skin_file_path() -> PathBuf {
    if let Ok(raw) = std::env::var(CUSTOM_SKIN_FILE_ENV) {
        let trimmed = raw.trim();
        if !trimmed.is_empty() {
            return PathBuf::from(trimmed);
        }
    }
    #[cfg(windows)]
    if let Ok(appdata) = std::env::var("APPDATA")
        && !appdata.trim().is_empty()
    {
        return PathBuf::from(appdata).join("mcbe-rs").join("custom-skin.json");
    }
    if let Ok(xdg) = std::env::var("XDG_CONFIG_HOME")
        && !xdg.trim().is_empty()
    {
        return PathBuf::from(xdg).join("mcbe-rs").join("custom-skin.json");
    }
    if let Ok(home) = std::env::var("HOME")
        && !home.trim().is_empty()
    {
        return PathBuf::from(home)
            .join(".config")
            .join("mcbe-rs")
            .join("custom-skin.json");
    }
    PathBuf::from("custom-skin.json")
}

pub fn validate_stored_skin(skin: &StoredSkin) -> Result<Vec<u8>> {
    ensure!(
        skin.width == 64 || skin.width == 128 || skin.width == 256,
        "skin width must be 64, 128, or 256"
    );
    ensure!(
        skin.height == skin.width || skin.height == skin.width / 2,
        "skin height must equal width or width / 2"
    );
    let expected = (skin.width as usize)
        .checked_mul(skin.height as usize)
        .and_then(|n| n.checked_mul(4))
        .context("skin dimensions overflowed")?;
    let rgba = STANDARD
        .decode(skin.rgba_base64.trim())
        .context("invalid base64 skin RGBA data")?;
    ensure!(
        rgba.len() == expected,
        "skin RGBA byte length {} does not match {}x{}x4 ({})",
        rgba.len(),
        skin.width,
        skin.height,
        expected
    );
    if let Some(url) = &skin.png_data_url {
        ensure!(
            url.starts_with("data:image/png;base64,"),
            "png_data_url must start with data:image/png;base64,"
        );
        ensure!(
            url.len() <= MAX_PNG_DATA_URL_BYTES,
            "png_data_url exceeds size limit"
        );
    }
    Ok(rgba)
}

pub fn load_custom_skin_from_path(path: &Path) -> Option<StoredSkin> {
    let raw = std::fs::read_to_string(path).ok()?;
    let skin: StoredSkin = serde_json::from_str(&raw).ok()?;
    validate_stored_skin(&skin).ok()?;
    Some(skin)
}

pub fn load_custom_skin() -> Option<StoredSkin> {
    load_custom_skin_from_path(&custom_skin_file_path())
}

pub fn save_custom_skin_to_path(path: &Path, skin: &StoredSkin) -> Result<()> {
    validate_stored_skin(skin)?;
    if let Some(parent) = path.parent()
        && !parent.as_os_str().is_empty()
    {
        std::fs::create_dir_all(parent).context("creating custom skin directory")?;
    }
    let json = serde_json::to_string_pretty(skin).context("serializing custom skin")?;
    std::fs::write(path, json).context("writing custom skin file")?;
    Ok(())
}

pub fn save_custom_skin(skin: &StoredSkin) -> Result<()> {
    save_custom_skin_to_path(&custom_skin_file_path(), skin)
}

pub fn clear_custom_skin_at_path(path: &Path) -> Result<bool> {
    match std::fs::remove_file(path) {
        Ok(()) => Ok(true),
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => Ok(false),
        Err(err) => bail!("failed to remove custom skin file: {err}"),
    }
}

pub fn clear_custom_skin() -> Result<bool> {
    clear_custom_skin_at_path(&custom_skin_file_path())
}

pub fn default_skin_rgba() -> &'static [u8] {
    DEFAULT_SKIN_RGBA
}

pub fn default_skin_geometry() -> &'static str {
    GEOMETRY
}

/// Install either the user's saved custom skin or the bundled 64×64 RGBA default
/// skin (`assets/droidprod.png`) and the matching classic humanoid box UVs.
pub(crate) fn apply_default(data: &mut ClientData) {
    if let Some(custom) = load_custom_skin() {
        data.skin_image_width = custom.width as i32;
        data.skin_image_height = custom.height as i32;
        data.skin_data = custom.rgba_base64;
        data.arm_size = if custom.slim_arms {
            "slim".to_owned()
        } else {
            "wide".to_owned()
        };
        let geom_name = if custom.slim_arms {
            "geometry.humanoid.customSlim"
        } else {
            "geometry.humanoid.custom"
        };
        data.skin_resource_patch = STANDARD.encode(format!(
            r#"{{"geometry":{{"default":"{geom_name}"}}}}"#
        ));
        // Only attach the bundled 64x64 wide geometry for 64x64 non-slim skins;
        // for 128x128 / 256x256 HD skins or slim skins, let Bedrock use its built-in
        // humanoid geometry so UVs scale properly to the full HD atlas.
        if custom.width == 64 && custom.height == 64 && !custom.slim_arms {
            data.skin_geometry = STANDARD.encode(GEOMETRY);
        } else {
            data.skin_geometry.clear();
        }
        return;
    }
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

    #[test]
    fn custom_skin_roundtrip_and_clear() {
        let path = std::env::temp_dir().join(format!(
            "mcbe-rs-skin-test-{}.json",
            uuid::Uuid::new_v4()
        ));
        let skin = StoredSkin {
            width: 64,
            height: 64,
            slim_arms: true,
            rgba_base64: STANDARD.encode(vec![255u8; 64 * 64 * 4]),
            png_data_url: Some("data:image/png;base64,AAAA".into()),
        };
        save_custom_skin_to_path(&path, &skin).unwrap();
        let loaded = load_custom_skin_from_path(&path).unwrap();
        assert_eq!(loaded, skin);
        assert!(clear_custom_skin_at_path(&path).unwrap());
        assert!(load_custom_skin_from_path(&path).is_none());
    }
}
