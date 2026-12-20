//! Replaceable storage for a single account and its stable device ID.
//!
//! Storage calls are synchronous. Run them on an appropriate worker, not a GUI
//! render thread. A store's ownership/lock must span load, service use and save.

use crate::auth::restore_account;
use anyhow::{Context, Result, bail, ensure};
use base64::{Engine as _, engine::general_purpose::STANDARD};
use bedrock_services::{
    minecraft::Minecraft,
    xbox::{Checkpoint, MAX_CHECKPOINT_BYTES},
};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use zeroize::{Zeroize, Zeroizing};

#[cfg(unix)]
mod unix;
#[cfg(unix)]
pub use unix::UnixAccountStore;

#[cfg(windows)]
mod windows;
#[cfg(windows)]
pub use windows::WindowsAccountStore;

/// Maximum size of the version-one JSON envelope, including base64 expansion.
pub const MAX_ACCOUNT_BYTES: usize = MAX_CHECKPOINT_BYTES * 2;

/// Sensitive account restart material. Deliberately not Debug or Clone.
///
/// The checkpoint bytes are zeroized on drop. This is not encryption or an
/// integrity check; the backend must protect persisted material.
pub struct StoredAccount {
    device_id: Uuid,
    checkpoint: Checkpoint,
}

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

impl StoredAccount {
    /// Pair a checkpoint with the original stable device ID.
    ///
    /// # Errors
    ///
    /// Rejects a nil device ID.
    pub fn new(device_id: Uuid, checkpoint: Checkpoint) -> Result<Self> {
        ensure!(!device_id.is_nil(), "account device ID must not be nil");
        Ok(Self {
            device_id,
            checkpoint,
        })
    }

    /// Capture the current owner, including any rotated refresh credentials.
    ///
    /// # Errors
    ///
    /// Returns checkpoint capture errors or rejects a nil device ID.
    pub fn capture(services: &Minecraft, device_id: Uuid) -> Result<Self> {
        Self::new(
            device_id,
            services
                .checkpoint()
                .context("capturing account checkpoint")?,
        )
    }

    /// Stable device ID paired with this checkpoint.
    pub fn device_id(&self) -> Uuid {
        self.device_id
    }

    /// Restore an owner without network requests.
    ///
    /// # Errors
    ///
    /// Returns checkpoint-policy or service configuration errors.
    pub fn restore(self, game_version: &str) -> Result<(Minecraft, Uuid)> {
        let services = restore_account(game_version, self.device_id, self.checkpoint)?;
        Ok((services, self.device_id))
    }

    /// Encode the legacy version-one cache envelope for protected persistence.
    ///
    /// Returned bytes contain credentials. Never log or put them in ordinary
    /// configuration. The returned allocation is zeroized on drop.
    ///
    /// # Errors
    ///
    /// Returns serialization or size-limit errors.
    pub fn encode(&self) -> Result<Zeroizing<Vec<u8>>> {
        let document = CacheDocument {
            version: 1,
            device_id: self.device_id,
            checkpoint: STANDARD.encode(self.checkpoint.as_bytes()),
        };
        let bytes = Zeroizing::new(serde_json::to_vec(&document)?);
        ensure!(
            bytes.len() <= MAX_ACCOUNT_BYTES,
            "account cache exceeds size limit"
        );
        Ok(bytes)
    }

    /// Decode a bounded version-one envelope.
    ///
    /// The caller must also protect and clear the input bytes. Checkpoint policy
    /// and proof-key validity are checked later by [`Self::restore`].
    ///
    /// # Errors
    ///
    /// Rejects oversized, malformed or unsupported documents and nil device IDs.
    pub fn decode(bytes: &[u8]) -> Result<Self> {
        ensure!(
            bytes.len() <= MAX_ACCOUNT_BYTES,
            "account cache exceeds size limit"
        );
        let document: CacheDocument =
            serde_json::from_slice(bytes).context("invalid account cache JSON")?;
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
        Self::new(document.device_id, checkpoint)
    }
}

/// A replaceable, exclusive owner of one account storage slot.
///
/// Implementations must protect credential confidentiality and serialize owners
/// across processes (or provide an equivalent generation/revision check).
/// Hold this owner throughout load → service calls → save. Do not restore an
/// older snapshot or share a live account between multiple owners.
///
/// Save must replace atomically and never silently ignore a failure. Corrupt
/// state must return an error, not `None`; `None` means no account is stored.
pub trait AccountStore: Send {
    /// Read the current slot without removing it.
    ///
    /// # Errors
    ///
    /// Returns storage, permission or decoding errors.
    fn load(&mut self) -> Result<Option<StoredAccount>>;

    /// Persist a replacement, retaining the previous value if replacement fails.
    ///
    /// A durability failure after replacement may leave the new value installed;
    /// report the failure and never roll back to an older credential snapshot.
    ///
    /// # Errors
    ///
    /// Returns storage, permission, encoding or durability errors.
    fn save(&mut self, account: &StoredAccount) -> Result<()>;
}

/// Open the platform's current default backend.
///
/// Unix uses the existing unencrypted private-file cache. Other platforms fail
/// closed until a protected backend is implemented; no insecure fallback occurs.
///
/// # Errors
///
/// Returns backend open/lock errors or an unsupported-platform error.
pub fn open_default_store() -> Result<Box<dyn AccountStore>> {
    #[cfg(unix)]
    {
        Ok(Box::new(UnixAccountStore::open(
            UnixAccountStore::default_path()?,
        )?))
    }
    #[cfg(windows)]
    {
        Ok(Box::new(WindowsAccountStore::open(
            WindowsAccountStore::default_path()?,
        )?))
    }
    #[cfg(not(any(unix, windows)))]
    {
        bail!("no protected account store is implemented for this platform")
    }
}

/// Delete any cached account credentials from the default store.
pub fn clear_default_account() -> Result<()> {
    #[cfg(unix)]
    {
        let path = UnixAccountStore::default_path()?.join("account.json");
        if path.exists() {
            std::fs::remove_file(path)?;
        }
    }
    #[cfg(windows)]
    {
        let path = WindowsAccountStore::default_path()?.join("account.json");
        if path.exists() {
            std::fs::remove_file(path)?;
        }
    }
    Ok(())
}

/// Resolve the local control API credential independently of Microsoft login.
/// On Unix, generate a private key beside account.json on first use.
pub fn api_token() -> Result<String> {
    let token = match std::env::var("MCBE_API_TOKEN") {
        Ok(value) => value,
        Err(std::env::VarError::NotUnicode(_)) => bail!("invalid MCBE_API_TOKEN"),
        Err(std::env::VarError::NotPresent) => {
            #[cfg(unix)]
            {
                if let Some(path) = std::env::var_os("MCBE_API_TOKEN_FILE") {
                    unix::read_token(std::path::Path::new(&path))?
                } else {
                    unix::default_token(&UnixAccountStore::default_path()?)?
                }
            }
            #[cfg(not(unix))]
            bail!("set MCBE_API_TOKEN on this platform")
        }
    };
    ensure!(
        !token.is_empty() && token.bytes().all(|b| b.is_ascii_graphic()),
        "invalid API bearer token"
    );
    Ok(token)
}

/// Read and restore a stored account without network requests.
///
/// # Errors
///
/// Returns store read, decoding, or account restoration errors.
pub fn load_account(
    store: &mut dyn AccountStore,
    game_version: &str,
) -> Result<Option<(Minecraft, Uuid)>> {
    store
        .load()?
        .map(|account| account.restore(game_version))
        .transpose()
}

/// Checkpoint the current service owner and persist it through the selected backend.
///
/// Call after service use even when a subsequent operation fails: refresh tokens
/// may have rotated. Do not drop the owner while pretending a failed save succeeded.
///
/// # Errors
///
/// Returns checkpoint capture or backend save errors.
pub fn save_account(
    store: &mut dyn AccountStore,
    services: &Minecraft,
    device_id: Uuid,
) -> Result<()> {
    store.save(&StoredAccount::capture(services, device_id)?)
}

#[cfg(test)]
mod tests {
    use super::*;
    use bedrock_services::{
        oauth::{Credentials, MicrosoftAuth},
        xbox::Config,
    };
    use std::time::SystemTime;

    pub(super) fn services() -> Minecraft {
        let config = Config::default();
        let credentials = Credentials::from_tokens(
            config.client_id.clone(),
            "test-only-access".into(),
            "test-only-refresh".into(),
            SystemTime::UNIX_EPOCH,
        )
        .unwrap();
        let account = MicrosoftAuth::new(config)
            .unwrap()
            .into_account(credentials)
            .unwrap();
        Minecraft::new(
            account,
            bedrock_services::minecraft::Config::desktop(
                crate::GAME_VERSION,
                crate::PROTOCOL_VERSION,
                Uuid::new_v4(),
            ),
        )
        .unwrap()
    }

    #[derive(Default)]
    struct MemoryStore {
        bytes: Option<Zeroizing<Vec<u8>>>,
        fail_save: bool,
    }

    impl AccountStore for MemoryStore {
        fn load(&mut self) -> Result<Option<StoredAccount>> {
            self.bytes
                .as_ref()
                .map(|bytes| StoredAccount::decode(bytes))
                .transpose()
        }

        fn save(&mut self, account: &StoredAccount) -> Result<()> {
            ensure!(!self.fail_save, "test save failure");
            self.bytes = Some(account.encode()?);
            Ok(())
        }
    }

    #[test]
    fn replaceable_store_round_trips_device_id_and_checkpoint() {
        let mut store = MemoryStore::default();
        assert!(
            load_account(&mut store, crate::GAME_VERSION)
                .unwrap()
                .is_none()
        );
        let services = services();
        let id = Uuid::new_v4();
        save_account(&mut store, &services, id).unwrap();
        let before = store.load().unwrap().unwrap().encode().unwrap();
        let (restored, restored_id) = load_account(&mut store, crate::GAME_VERSION)
            .unwrap()
            .unwrap();
        assert_eq!(restored_id, id);
        save_account(&mut store, &restored, restored_id).unwrap();
        assert!(*before == *store.bytes.unwrap());
    }

    #[test]
    fn version_one_envelope_stays_compatible() {
        let checkpoint = services().checkpoint().unwrap();
        let id = Uuid::new_v4();
        let legacy = Zeroizing::new(
            serde_json::to_vec(&serde_json::json!({
                "version": 1,
                "device_id": id,
                "checkpoint": STANDARD.encode(checkpoint.as_bytes()),
            }))
            .unwrap(),
        );
        let account = StoredAccount::decode(&legacy).unwrap();
        assert_eq!(account.device_id(), id);
        let encoded = account.encode().unwrap();
        // Compare without printing secret material in assertion output.
        assert!(
            serde_json::from_slice::<serde_json::Value>(&encoded).unwrap()
                == serde_json::from_slice::<serde_json::Value>(&legacy).unwrap()
        );
    }

    #[test]
    fn malformed_or_unsupported_state_does_not_become_an_empty_slot() {
        for bytes in [
            br#"{"version":2,"device_id":"00000000-0000-0000-0000-000000000001","checkpoint":""}"#.as_slice(),
            br#"{"version":1,"device_id":"00000000-0000-0000-0000-000000000000","checkpoint":""}"#,
            br#"{"version":1,"device_id":"00000000-0000-0000-0000-000000000001","checkpoint":"not-base64!"}"#,
            b"not JSON",
        ] {
            let mut store = MemoryStore {
                bytes: Some(Zeroizing::new(bytes.to_vec())),
                ..MemoryStore::default()
            };
            assert!(load_account(&mut store, crate::GAME_VERSION).is_err());
        }
        assert!(StoredAccount::decode(&vec![0; MAX_ACCOUNT_BYTES + 1]).is_err());
    }

    #[test]
    fn save_failure_is_propagated_and_previous_value_is_retained() {
        let mut store = MemoryStore::default();
        let services = services();
        let id = Uuid::new_v4();
        save_account(&mut store, &services, id).unwrap();
        store.fail_save = true;
        assert!(save_account(&mut store, &services, Uuid::new_v4()).is_err());
        assert_eq!(store.load().unwrap().unwrap().device_id(), id);
    }

    #[test]
    fn nil_device_id_is_rejected_before_storage() {
        assert!(StoredAccount::capture(&services(), Uuid::nil()).is_err());
    }
}
