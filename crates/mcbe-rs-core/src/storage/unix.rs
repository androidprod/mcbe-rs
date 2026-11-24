//! Unencrypted account cache. All operations require owner-only Unix files.
//!
//! The caller must trust the parent directories; this is not a sandbox against
//! a malicious actor who can replace ancestors of the supplied absolute path.

use super::{AccountStore, MAX_ACCOUNT_BYTES, StoredAccount};
use anyhow::{Context, Result, bail};
use std::fs::{self, File, OpenOptions};
use std::io::{Read, Write};
use std::os::unix::fs::{DirBuilderExt, MetadataExt, OpenOptionsExt, PermissionsExt};
use std::path::{Path, PathBuf};
use uuid::Uuid;
use zeroize::Zeroizing;

/// Unix private-file backend with a process-wide exclusive account lock.
///
/// Holds the lock until dropped. Files are unencrypted: treat the directory
/// and backups as credentials. No Debug implementation exposes paths or state.
pub struct UnixAccountStore {
    directory: PathBuf,
    _lock: File,
}

impl UnixAccountStore {
    /// Existing XDG state location, falling back to `$HOME/.local/state/mcbe-rs`.
    ///
    /// # Errors
    ///
    /// Rejects a relative XDG path or a missing HOME fallback.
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

    /// Open an absolute private directory and acquire its account lock.
    ///
    /// # Errors
    ///
    /// Returns path, permission or lock errors. Never relaxes existing permissions.
    pub fn open(directory: PathBuf) -> Result<Self> {
        private_directory(&directory)?;
        let lock_path = directory.join("account.lock");
        let lock = OpenOptions::new()
            .write(true)
            .create(true)
            .mode(0o600)
            .custom_flags(libc::O_NOFOLLOW)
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
}

fn private_directory(directory: &Path) -> Result<()> {
    if !directory.is_absolute() {
        bail!("cache directory must be an absolute path");
    }
    let parent = directory
        .parent()
        .context("cache directory has no parent")?;
    fs::create_dir_all(parent).context("creating state directory")?;
    match fs::DirBuilder::new().mode(0o700).create(directory) {
        Ok(()) => {}
        Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => {}
        Err(error) => return Err(error).context("creating account cache directory"),
    }
    let meta = fs::symlink_metadata(directory)?;
    if !meta.is_dir() || meta.file_type().is_symlink() || meta.permissions().mode() & 0o077 != 0 {
        bail!("account cache directory must be a private (0700), non-symlink directory");
    }

    Ok(())
}

pub(super) fn read_token(path: &Path) -> Result<String> {
    let file = OpenOptions::new()
        .read(true)
        .custom_flags(libc::O_NOFOLLOW | libc::O_NONBLOCK)
        .open(path)
        .with_context(|| format!("opening API token file {}", path.display()))?;
    check_private_file(&file)?;
    let mut value = String::new();
    file.take(8193).read_to_string(&mut value)?;
    anyhow::ensure!(value.len() <= 8192, "API token file is too large");
    Ok(value.trim_end_matches(['\r', '\n']).to_owned())
}

pub(super) fn default_token(directory: &Path) -> Result<String> {
    private_directory(directory)?;
    // Serialize first use across frontends, independently of the account lock.
    let guard = File::open(directory)?;
    guard.lock()?;
    let path = directory.join("api-token");
    match fs::symlink_metadata(&path) {
        Ok(_) => return read_token(&path),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
        Err(e) => return Err(e.into()),
    }
    let token = Uuid::new_v4().simple().to_string();
    let mut file = OpenOptions::new()
        .write(true)
        .create_new(true)
        .mode(0o600)
        .open(path)?;
    writeln!(file, "{token}")?;
    file.sync_all()?;
    guard.sync_all()?;
    Ok(token)
}

impl AccountStore for UnixAccountStore {
    fn load(&mut self) -> Result<Option<StoredAccount>> {
        let mut file = match OpenOptions::new()
            .read(true)
            .custom_flags(libc::O_NOFOLLOW)
            .open(self.file_path())
        {
            Ok(file) => file,
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(None),
            Err(error) => return Err(error).context("opening account cache"),
        };
        check_private_file(&file)?;
        let mut bytes = Zeroizing::new(Vec::new());
        Read::by_ref(&mut file)
            .take((MAX_ACCOUNT_BYTES + 1) as u64)
            .read_to_end(&mut bytes)
            .context("reading account cache")?;
        Ok(Some(StoredAccount::decode(&bytes)?))
    }

    fn save(&mut self, account: &StoredAccount) -> Result<()> {
        let bytes = account.encode()?;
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
        let mut file = OpenOptions::new()
            .write(true)
            .create_new(true)
            .mode(0o600)
            .custom_flags(libc::O_NOFOLLOW)
            .open(&temporary)
            .context("creating temporary account cache")?;
        let result = (|| -> Result<()> {
            file.write_all(&bytes)?;
            file.sync_all()?;
            fs::rename(&temporary, &destination).context("replacing account cache")?;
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
    if !meta.is_file() || meta.permissions().mode() & 0o077 != 0 || meta.nlink() != 1 {
        bail!("account cache files must be private (0600), regular files with one link");
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temp_cache() -> (PathBuf, UnixAccountStore) {
        let root = std::env::temp_dir().join(format!("mcbe-rs-test-{}", Uuid::new_v4()));
        fs::create_dir(&root).unwrap();
        let cache = UnixAccountStore::open(root.join("mcbe-rs")).unwrap();
        (root, cache)
    }

    #[test]
    fn concurrent_frontends_share_one_private_token_even_during_login() {
        let (root, cache) = temp_cache();
        std::thread::scope(|scope| {
            let jobs: Vec<_> = (0..4)
                .map(|_| scope.spawn(|| default_token(&cache.directory).unwrap()))
                .collect();
            let results: Vec<_> = jobs.into_iter().map(|job| job.join().unwrap()).collect();
            assert!(
                results
                    .iter()
                    .all(|token| token.len() == 32 && token == &results[0])
            );
        });
        let path = cache.directory.join("api-token");
        assert_eq!(fs::metadata(&path).unwrap().mode() & 0o777, 0o600);
        fs::set_permissions(path, fs::Permissions::from_mode(0o644)).unwrap();
        assert!(default_token(&cache.directory).is_err());
        drop(cache);
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn new_cache_is_private_and_empty() {
        let (root, mut cache) = temp_cache();
        assert!(cache.load().unwrap().is_none());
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
        assert!(UnixAccountStore::open(cache.directory.clone()).is_err());
        drop(cache);
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn symlink_cache_file_is_rejected() {
        let (root, mut cache) = temp_cache();
        std::os::unix::fs::symlink("account.lock", cache.file_path()).unwrap();
        assert!(cache.load().is_err());
        drop(cache);
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn saved_account_is_private_and_survives_reopening() {
        let (root, mut cache) = temp_cache();
        let id = Uuid::new_v4();
        let account = StoredAccount::capture(&super::super::tests::services(), id).unwrap();
        cache.save(&account).unwrap();
        assert_eq!(
            fs::metadata(cache.file_path())
                .unwrap()
                .permissions()
                .mode()
                & 0o777,
            0o600
        );
        assert_eq!(cache.load().unwrap().unwrap().device_id(), id);
        let directory = cache.directory.clone();
        drop(cache);
        let mut reopened = UnixAccountStore::open(directory).unwrap();
        assert_eq!(reopened.load().unwrap().unwrap().device_id(), id);
        drop(reopened);
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn overly_permissive_file_is_rejected() {
        let (root, mut cache) = temp_cache();
        let id = Uuid::new_v4();
        let account = StoredAccount::capture(&super::super::tests::services(), id).unwrap();
        cache.save(&account).unwrap();
        fs::set_permissions(cache.file_path(), fs::Permissions::from_mode(0o644)).unwrap();
        assert!(cache.load().is_err());
        drop(cache);
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn oversized_private_file_is_rejected() {
        let (root, mut cache) = temp_cache();
        let file = OpenOptions::new()
            .write(true)
            .create_new(true)
            .mode(0o600)
            .open(cache.file_path())
            .unwrap();
        file.set_len((MAX_ACCOUNT_BYTES + 1) as u64).unwrap();
        assert!(cache.load().is_err());
        drop(file);
        drop(cache);
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn saving_to_a_symlink_is_rejected_without_modifying_its_target() {
        let (root, mut cache) = temp_cache();
        let target = cache.directory.join("target");
        fs::write(&target, b"unchanged").unwrap();
        std::os::unix::fs::symlink(&target, cache.file_path()).unwrap();
        let account =
            StoredAccount::capture(&super::super::tests::services(), Uuid::new_v4()).unwrap();
        assert!(cache.save(&account).is_err());
        assert_eq!(fs::read(&target).unwrap(), b"unchanged");
        drop(cache);
        fs::remove_dir_all(root).unwrap();
    }
}
