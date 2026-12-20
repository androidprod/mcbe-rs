//! Unencrypted account cache. Unix enforces owner-only (0700/0600) permissions;
//! Windows stores under `%LOCALAPPDATA%\mcbe-rs` with exclusive file locking and symlink checks.

use anyhow::{Context, Result, bail};
use base64::{Engine as _, engine::general_purpose::STANDARD};
use bedrock_services::{
    minecraft::{Config as MinecraftConfig, Minecraft},
    oauth::MicrosoftAuth,
    xbox::{Checkpoint, Config as OAuthConfig, MAX_CHECKPOINT_BYTES},
};
use mcbe_rs_core::PROTOCOL_VERSION;
use serde::{Deserialize, Serialize};
use std::fs::{self, File, OpenOptions};
use std::io::{Read, Write};
#[cfg(unix)]
use std::os::unix::fs::{MetadataExt, OpenOptionsExt, PermissionsExt};
use std::path::PathBuf;
use uuid::Uuid;
use zeroize::{Zeroize, Zeroizing};

const MAX_CACHE_BYTES: usize = MAX_CHECKPOINT_BYTES * 2;

#[derive(Serialize, Deserialize)]
struct CacheDocument {
    version: u8,
    device_id: Uuid,
    checkpoint: String,
}

impl Drop for CacheDocument {
    fn drop(&mut self) {
        self.checkpoint.zeroize();
    }
}

pub struct AccountCache {
    directory: PathBuf,
    _lock: File,
}

impl AccountCache {
    #[cfg(unix)]
    pub fn default_path() -> Result<PathBuf> {
        let base = match std::env::var_os("XDG_STATE_HOME") {
            Some(value) if !value.is_empty() => {
                let path = PathBuf::from(value);
                if !path.is_absolute() {
                    bail!("XDG_STATE_HOME must be an absolute path");
                }
                path
            }
            _ => PathBuf::from(std::env::var_os("HOME").context("HOME is not set")?)
                .join(".local/state"),
        };
        Ok(base.join("mcbe-rs"))
    }

    #[cfg(not(unix))]
    pub fn default_path() -> Result<PathBuf> {
        let base = match std::env::var_os("LOCALAPPDATA") {
            Some(value) if !value.is_empty() => PathBuf::from(value),
            _ => PathBuf::from(
                std::env::var_os("USERPROFILE").context("LOCALAPPDATA and USERPROFILE are not set")?,
            )
            .join(".local")
            .join("state"),
        };
        if !base.is_absolute() {
            bail!("account cache base directory must be an absolute path");
        }
        Ok(base.join("mcbe-rs"))
    }

    pub fn open(directory: PathBuf) -> Result<Self> {
        if !directory.is_absolute() {
            bail!("cache directory must be an absolute path");
        }
        let parent = directory
            .parent()
            .context("cache directory has no parent")?;
        fs::create_dir_all(parent).context("creating state directory")?;
        match fs::create_dir(&directory) {
            Ok(()) => {
                #[cfg(unix)]
                fs::set_permissions(&directory, fs::Permissions::from_mode(0o700))?;
            }
            Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => {}
            Err(error) => return Err(error).context("creating account cache directory"),
        }
        let meta = fs::symlink_metadata(&directory)?;
        if !meta.is_dir() || meta.file_type().is_symlink() {
            bail!("account cache directory must be a non-symlink directory");
        }
        #[cfg(unix)]
        if meta.permissions().mode() & 0o077 != 0 {
            bail!("account cache directory must be a private (0700), non-symlink directory");
        }

        let lock_path = directory.join("account.lock");
        let mut lock_opts = OpenOptions::new();
        lock_opts.write(true).create(true);
        #[cfg(unix)]
        lock_opts.mode(0o600).custom_flags(libc::O_NOFOLLOW);
        let lock = lock_opts
            .open(&lock_path)
            .context("opening account cache lock")?;
        check_private_file(&lock)?;
        lock.try_lock()
            .context("account cache is already in use by another process")?;
        Ok(Self {
            directory,
            _lock: lock,
        })
    }

    fn file_path(&self) -> PathBuf {
        self.directory.join("account.json")
    }

    pub fn load(&self, game_version: &str) -> Result<Option<(Minecraft, Uuid)>> {
        let path = self.file_path();
        #[cfg(not(unix))]
        match fs::symlink_metadata(&path) {
            Ok(meta) if !meta.is_file() || meta.file_type().is_symlink() => {
                bail!("account cache target must be a regular file, not a symlink");
            }
            Ok(_) => {}
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(None),
            Err(error) => return Err(error).context("checking account cache"),
        }
        let mut read_opts = OpenOptions::new();
        read_opts.read(true);
        #[cfg(unix)]
        read_opts.custom_flags(libc::O_NOFOLLOW);
        let mut file = match read_opts.open(&path) {
            Ok(file) => file,
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(None),
            Err(error) => return Err(error).context("opening account cache"),
        };
        check_private_file(&file)?;
        let mut bytes = Zeroizing::new(Vec::new());
        Read::by_ref(&mut file)
            .take((MAX_CACHE_BYTES + 1) as u64)
            .read_to_end(&mut bytes)
            .context("reading account cache")?;
        if bytes.len() > MAX_CACHE_BYTES {
            bail!("account cache exceeds size limit");
        }
        let document: CacheDocument =
            serde_json::from_slice(&bytes).context("invalid account cache JSON")?;
        if document.version != 1 || document.device_id.is_nil() {
            bail!("unsupported account cache version or device ID");
        }
        let checkpoint_bytes = Zeroizing::new(
            STANDARD
                .decode(&document.checkpoint)
                .context("invalid account checkpoint encoding")?,
        );
        let checkpoint =
            Checkpoint::from_bytes(checkpoint_bytes).context("invalid account checkpoint")?;
        let account = MicrosoftAuth::new(OAuthConfig::default())?
            .restore_account(checkpoint)
            .context("restoring Microsoft account")?;
        let config = MinecraftConfig::desktop(game_version, PROTOCOL_VERSION, document.device_id);
        let services = Minecraft::new(account, config)?;
        Ok(Some((services, document.device_id)))
    }

    pub fn save(&self, services: &Minecraft, device_id: Uuid) -> Result<()> {
        let checkpoint = services
            .checkpoint()
            .context("capturing account checkpoint")?;
        let document = CacheDocument {
            version: 1,
            device_id,
            checkpoint: STANDARD.encode(checkpoint.as_bytes()),
        };
        let bytes = Zeroizing::new(serde_json::to_vec(&document)?);
        if bytes.len() > MAX_CACHE_BYTES {
            bail!("account cache exceeds size limit");
        }
        let destination = self.file_path();
        match fs::symlink_metadata(&destination) {
            Ok(meta) if !meta.is_file() || meta.file_type().is_symlink() => {
                bail!("account cache target must be a regular file, not a symlink");
            }
            Ok(_) => {}
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => {}
            Err(error) => return Err(error).context("checking account cache target"),
        }

        // A unique, create-new temp file prevents following a pre-existing link.
        let temporary = self
            .directory
            .join(format!(".account-{}.tmp", Uuid::new_v4()));
        let mut temp_opts = OpenOptions::new();
        temp_opts.write(true).create_new(true);
        #[cfg(unix)]
        temp_opts.mode(0o600).custom_flags(libc::O_NOFOLLOW);
        let mut file = temp_opts
            .open(&temporary)
            .context("creating temporary account cache")?;
        let result = (|| -> Result<()> {
            file.write_all(&bytes)?;
            file.sync_all()?;
            // Close the temporary file handle before renaming (required on Windows).
            drop(file);
            fs::rename(&temporary, &destination).context("replacing account cache")?;
            #[cfg(unix)]
            File::open(&self.directory)?.sync_all()?;
            Ok(())
        })();
        if result.is_err() {
            let _ = fs::remove_file(&temporary);
        }
        result
    }
}

fn check_private_file(file: &File) -> Result<()> {
    let meta = file.metadata()?;
    if !meta.is_file() {
        bail!("account cache files must be regular files");
    }
    #[cfg(unix)]
    if meta.permissions().mode() & 0o077 != 0 || meta.nlink() != 1 {
        bail!("account cache files must be private (0600), regular files with one link");
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temp_cache() -> (PathBuf, AccountCache) {
        let root = std::env::temp_dir().join(format!("mcbe-rs-test-{}", Uuid::new_v4()));
        fs::create_dir_all(&root).unwrap();
        let cache = AccountCache::open(root.join("mcbe-rs")).unwrap();
        (root, cache)
    }

    #[test]
    fn new_cache_is_private_and_empty() {
        let (root, cache) = temp_cache();
        assert!(cache.load(mcbe_rs_core::GAME_VERSION).unwrap().is_none());
        #[cfg(unix)]
        assert_eq!(
            fs::metadata(&cache.directory).unwrap().permissions().mode() & 0o777,
            0o700
        );
        drop(cache);
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn concurrent_cache_open_is_rejected() {
        let (root, cache) = temp_cache();
        assert!(AccountCache::open(cache.directory.clone()).is_err());
        drop(cache);
        fs::remove_dir_all(root).unwrap();
    }

    #[cfg(unix)]
    #[test]
    fn symlink_cache_file_is_rejected() {
        let (root, cache) = temp_cache();
        std::os::unix::fs::symlink("account.lock", cache.file_path()).unwrap();
        assert!(cache.load(mcbe_rs_core::GAME_VERSION).unwrap_err().to_string().len() > 0);
        drop(cache);
        fs::remove_dir_all(root).unwrap();
    }
}
