//! Windows account storage backend under `%LOCALAPPDATA%\mcbe-rs`.
//!
//! Enforces non-symlink paths, exclusive process file locking (`File::try_lock`),
//! bounded reads, and atomic replacement after closing the temporary handle.

use crate::storage::{AccountStore, MAX_ACCOUNT_BYTES, StoredAccount};
use anyhow::{Context, Result, bail};
use std::fs::{self, File, OpenOptions};
use std::io::{Read, Write};
use std::path::PathBuf;
use uuid::Uuid;
use zeroize::Zeroizing;

pub struct WindowsAccountStore {
    directory: PathBuf,
    _lock: File,
}

impl WindowsAccountStore {
    pub fn default_path() -> Result<PathBuf> {
        let base = match std::env::var_os("LOCALAPPDATA") {
            Some(value) if !value.is_empty() => PathBuf::from(value),
            _ => PathBuf::from(
                std::env::var_os("USERPROFILE")
                    .context("LOCALAPPDATA and USERPROFILE are not set")?,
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
            bail!("account cache directory must be an absolute path");
        }
        if let Some(parent) = directory.parent() {
            fs::create_dir_all(parent).context("creating account cache parent directory")?;
        }
        match fs::create_dir(&directory) {
            Ok(()) => {}
            Err(err) if err.kind() == std::io::ErrorKind::AlreadyExists => {}
            Err(err) => return Err(err).context("creating account cache directory"),
        }
        let meta = fs::symlink_metadata(&directory)?;
        if !meta.is_dir() || meta.file_type().is_symlink() {
            bail!("account cache directory must be a non-symlink directory");
        }

        let lock_path = directory.join("account.lock");
        let lock = OpenOptions::new()
            .write(true)
            .create(true)
            .open(&lock_path)
            .context("opening account cache lock")?;
        if !lock.metadata()?.is_file() {
            bail!("account cache lock must be a regular file");
        }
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

impl AccountStore for WindowsAccountStore {
    fn load(&mut self) -> Result<Option<StoredAccount>> {
        let path = self.file_path();
        match fs::symlink_metadata(&path) {
            Ok(meta) if !meta.is_file() || meta.file_type().is_symlink() => {
                bail!("account cache target must be a regular file, not a symlink");
            }
            Ok(_) => {}
            Err(err) if err.kind() == std::io::ErrorKind::NotFound => return Ok(None),
            Err(err) => return Err(err).context("checking account cache"),
        }

        let mut file = match OpenOptions::new().read(true).open(&path) {
            Ok(file) => file,
            Err(err) if err.kind() == std::io::ErrorKind::NotFound => return Ok(None),
            Err(err) => return Err(err).context("opening account cache"),
        };
        let mut bytes = Zeroizing::new(Vec::new());
        Read::by_ref(&mut file)
            .take((MAX_ACCOUNT_BYTES + 1) as u64)
            .read_to_end(&mut bytes)
            .context("reading account cache")?;
        if bytes.len() > MAX_ACCOUNT_BYTES {
            bail!("account cache exceeds size limit");
        }
        StoredAccount::decode(&bytes).map(Some)
    }

    fn save(&mut self, account: &StoredAccount) -> Result<()> {
        let bytes = account.encode()?;
        let destination = self.file_path();
        match fs::symlink_metadata(&destination) {
            Ok(meta) if !meta.is_file() || meta.file_type().is_symlink() => {
                bail!("account cache target must be a regular file, not a symlink");
            }
            Ok(_) => {}
            Err(err) if err.kind() == std::io::ErrorKind::NotFound => {}
            Err(err) => return Err(err).context("checking account cache target"),
        }

        let temporary = self
            .directory
            .join(format!(".account-{}.tmp", Uuid::new_v4()));
        let mut file = OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(&temporary)
            .context("creating temporary account cache")?;
        let result = (|| -> Result<()> {
            file.write_all(&bytes)?;
            file.sync_all()?;
            drop(file);
            fs::rename(&temporary, &destination).context("replacing account cache")?;
            Ok(())
        })();
        if result.is_err() {
            let _ = fs::remove_file(&temporary);
        }
        result
    }
}
