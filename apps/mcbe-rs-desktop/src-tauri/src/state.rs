use mcbe_rs_runtime::{Controller, Login, MicrosoftAuthManager};
use serde::Deserialize;
use std::net::SocketAddr;
use tauri::{AppHandle, Emitter};
use tokio::sync::RwLock;

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SessionConfig {
    pub server: String,
    pub mode: String,
    pub player_name: Option<String>,
}

#[derive(Default)]
pub struct AppState {
    controller: RwLock<Option<Controller>>,
    ms_auth: MicrosoftAuthManager,
}

impl AppState {
    pub fn ms_auth(&self) -> &MicrosoftAuthManager {
        &self.ms_auth
    }
    pub async fn configure(&self, app: AppHandle, config: SessionConfig) -> Result<(), String> {
        let addr: SocketAddr = config
            .server
            .parse()
            .map_err(|e| format!("Invalid server address '{}': {e}", config.server))?;

        let login = match config.mode.as_str() {
            "online" => Login::CachedOnline,
            _ => {
                let name = config
                    .player_name
                    .as_deref()
                    .map(str::trim)
                    .filter(|s| !s.is_empty())
                    .unwrap_or("mcbe-rs")
                    .to_string();
                Login::Offline(name)
            }
        };

        let controller = Controller::start(addr, login);
        let mut rx = controller.subscribe();
        *self.controller.write().await = Some(controller);

        tauri::async_runtime::spawn(async move {
            while let Ok(event) = rx.recv().await {
                if app.emit("mcbe://session-event", &event).is_err() {
                    break;
                }
            }
        });

        Ok(())
    }

    pub async fn get_controller(&self) -> Result<Controller, String> {
        self.controller
            .read()
            .await
            .clone()
            .ok_or_else(|| "Session controller not configured yet".to_string())
    }
}
