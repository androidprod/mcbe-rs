//! Shared Microsoft device-code sign-in manager used by both `mcbe-rs-api` (WebUI)
//! and `mcbe-rs-desktop` (Tauri).

use anyhow::Result;
use serde_json::{Value, json};
use std::sync::{Arc, Mutex as StdMutex};
use std::time::Duration;
use tokio::sync::{Mutex, oneshot};

#[derive(Clone)]
pub struct MicrosoftAuthManager {
    inner: Arc<Mutex<MsAuthState>>,
}

struct MsAuthState {
    phase: &'static str,
    verification_uri: Option<String>,
    user_code: Option<String>,
    gamertag: Option<String>,
    error: Option<String>,
    task: Option<tokio::task::JoinHandle<()>>,
}

impl Default for MicrosoftAuthManager {
    fn default() -> Self {
        Self::new()
    }
}

impl MicrosoftAuthManager {
    pub fn new() -> Self {
        Self {
            inner: Arc::new(Mutex::new(MsAuthState {
                phase: "idle",
                verification_uri: None,
                user_code: None,
                gamertag: None,
                error: None,
                task: None,
            })),
        }
    }

    pub async fn status(&self) -> Value {
        let saved = has_saved_microsoft_account().await;
        let guard = self.inner.lock().await;
        json!({
            "signed_in": saved,
            "gamertag": guard.gamertag,
            "state": guard.phase,
            "verification_uri": guard.verification_uri,
            "user_code": guard.user_code,
            "error": guard.error,
        })
    }

    pub async fn start_sign_in(&self) -> Result<Value> {
        let (prompt_tx, prompt_rx) =
            oneshot::channel::<Result<mcbe_rs_core::auth::DeviceCodePrompt, String>>();

        {
            let mut guard = self.inner.lock().await;
            if let Some(handle) = guard.task.take() {
                handle.abort();
            }
            guard.phase = "pending";
            guard.verification_uri = None;
            guard.user_code = None;
            guard.error = None;

            let inner = self.inner.clone();
            let prompt_tx_cell = Arc::new(StdMutex::new(Some(prompt_tx)));
            let prompt_tx_err = prompt_tx_cell.clone();

            let handle = tokio::spawn(async move {
                let sign_in_res =
                    mcbe_rs_core::auth::sign_in(mcbe_rs_core::GAME_VERSION, move |prompt| {
                        if let Ok(mut slot) = prompt_tx_cell.lock()
                            && let Some(tx) = slot.take()
                        {
                            let _ = tx.send(Ok(prompt));
                        }
                        Ok(())
                    })
                    .await;

                match sign_in_res {
                    Ok((mut services, device_id)) => {
                        let gamertag = services
                            .xbox_authorization()
                            .await
                            .ok()
                            .map(|auth| auth.gamertag().to_owned());

                        let save_res =
                            tokio::task::spawn_blocking(move || -> anyhow::Result<()> {
                                let mut store = mcbe_rs_core::storage::open_default_store()?;
                                mcbe_rs_core::storage::save_account(
                                    &mut *store,
                                    &services,
                                    device_id,
                                )?;
                                Ok(())
                            })
                            .await
                            .map_err(|e| anyhow::anyhow!("account save task panicked: {e}"))
                            .and_then(|r| r);

                        let mut st = inner.lock().await;
                        st.verification_uri = None;
                        st.user_code = None;
                        st.task = None;
                        match save_res {
                            Ok(()) => {
                                st.phase = "completed";
                                st.gamertag = gamertag;
                                st.error = None;
                            }
                            Err(err) => {
                                st.phase = "error";
                                st.error = Some(format!(
                                    "サインイン後のアカウント保存に失敗しました: {err:#}"
                                ));
                            }
                        }
                    }
                    Err(err) => {
                        let msg = format!("{err:#}");
                        if let Ok(mut slot) = prompt_tx_err.lock()
                            && let Some(tx) = slot.take()
                        {
                            let _ = tx.send(Err(msg.clone()));
                        }
                        let mut st = inner.lock().await;
                        st.phase = "error";
                        st.verification_uri = None;
                        st.user_code = None;
                        st.error = Some(msg);
                        st.task = None;
                    }
                }
            });
            guard.task = Some(handle);
        }

        match tokio::time::timeout(Duration::from_secs(15), prompt_rx).await {
            Ok(Ok(Ok(prompt))) => {
                {
                    let mut guard = self.inner.lock().await;
                    guard.verification_uri = Some(prompt.verification_uri().to_owned());
                    guard.user_code = Some(prompt.user_code().to_owned());
                }
                Ok(self.status().await)
            }
            Ok(Ok(Err(err))) => anyhow::bail!("{err}"),
            Ok(Err(_)) => anyhow::bail!("Microsoft sign-in task ended unexpectedly"),
            Err(_) => anyhow::bail!("Timed out waiting for Microsoft device code"),
        }
    }

    pub async fn cancel_sign_in(&self) -> Value {
        {
            let mut guard = self.inner.lock().await;
            if let Some(handle) = guard.task.take() {
                handle.abort();
            }
            guard.phase = "idle";
            guard.verification_uri = None;
            guard.user_code = None;
            guard.error = None;
        }
        self.status().await
    }

    pub async fn sign_out(&self) -> Result<Value> {
        {
            let mut guard = self.inner.lock().await;
            if let Some(handle) = guard.task.take() {
                handle.abort();
            }
            guard.phase = "idle";
            guard.verification_uri = None;
            guard.user_code = None;
            guard.gamertag = None;
            guard.error = None;
        }
        tokio::task::spawn_blocking(mcbe_rs_core::storage::clear_default_account)
            .await
            .map_err(|e| anyhow::anyhow!("clear account task panicked: {e}"))??;
        Ok(self.status().await)
    }
}

async fn has_saved_microsoft_account() -> bool {
    tokio::task::spawn_blocking(|| -> bool {
        let Ok(mut store) = mcbe_rs_core::storage::open_default_store() else {
            return false;
        };
        matches!(store.load(), Ok(Some(_)))
    })
    .await
    .unwrap_or(false)
}
