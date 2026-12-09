use crate::config::ObsConfig;
use anyhow::{Context, Result};
use obws::Client;
use obws::requests::inputs::{Create, SetSettings};
use obws::requests::scenes::SceneId;
use serde::Serialize;
use serde_json::{Value, json};

#[derive(Clone, Debug, Default, PartialEq, Eq, Serialize)]
pub struct ObsStatus {
    pub connected: bool,
    pub obs_version: Option<String>,
    pub obs_ws_version: Option<String>,
    pub current_scene: Option<String>,
    pub scenes: Vec<String>,
    pub streaming: bool,
    pub recording: bool,
    pub last_error: Option<String>,
}

#[derive(Default)]
pub struct ObsManager {
    client: Option<Client>,
    status: ObsStatus,
}

impl ObsManager {
    pub fn status(&self) -> ObsStatus {
        self.status.clone()
    }

    pub async fn connect(&mut self, cfg: &ObsConfig) -> Result<ObsStatus> {
        let password = (!cfg.password.is_empty()).then_some(cfg.password.as_str());
        match Client::connect(&cfg.host, cfg.port, password).await {
            Ok(client) => {
                self.client = Some(client);
                self.status.last_error = None;
                self.refresh_status().await;
                Ok(self.status.clone())
            }
            Err(err) => {
                self.client = None;
                self.status = ObsStatus {
                    connected: false,
                    last_error: Some(format!("OBS WebSocket 接続失敗: {err}")),
                    ..ObsStatus::default()
                };
                Err(anyhow::anyhow!("OBS WebSocket connect failed: {err}"))
            }
        }
    }

    pub fn disconnect(&mut self) -> ObsStatus {
        self.client = None;
        self.status = ObsStatus::default();
        self.status.clone()
    }

    pub async fn refresh_status(&mut self) -> ObsStatus {
        let Some(client) = &self.client else {
            self.status.connected = false;
            return self.status.clone();
        };
        let version = match client.general().version().await {
            Ok(v) => v,
            Err(err) => {
                self.client = None;
                self.status = ObsStatus {
                    connected: false,
                    last_error: Some(format!("OBS 接続が切れました: {err}")),
                    ..ObsStatus::default()
                };
                return self.status.clone();
            }
        };
        let scenes_res = client.scenes().list().await.ok();
        let streaming = client
            .streaming()
            .status()
            .await
            .map(|s| s.active)
            .unwrap_or(false);
        let recording = client
            .recording()
            .status()
            .await
            .map(|s| s.active)
            .unwrap_or(false);
        let current_scene = scenes_res
            .as_ref()
            .and_then(|s| s.current_program_scene.as_ref().map(|c| c.name.clone()));
        let scenes = scenes_res
            .map(|s| s.scenes.into_iter().map(|sc| sc.id.name).collect())
            .unwrap_or_default();

        self.status = ObsStatus {
            connected: true,
            obs_version: Some(version.obs_version.to_string()),
            obs_ws_version: Some(version.obs_web_socket_version.to_string()),
            current_scene,
            scenes,
            streaming,
            recording,
            last_error: None,
        };
        self.status.clone()
    }

    /// Create or update an OBS Browser Source pointing to `view_url` (e.g. `http://127.0.0.1:8788/view`).
    pub async fn sync_browser_source(&mut self, cfg: &ObsConfig, view_url: &str) -> Result<Value> {
        if self.client.is_none() {
            self.connect(cfg).await?;
        }
        let client = self
            .client
            .as_ref()
            .context("OBS WebSocket is not connected")?;

        let target_scene = if !cfg.scene_name.trim().is_empty() {
            cfg.scene_name.trim().to_owned()
        } else {
            let list = client
                .scenes()
                .list()
                .await
                .context("querying OBS scenes")?;
            list.current_program_scene
                .map(|s| s.name)
                .or_else(|| list.scenes.into_iter().next().map(|s| s.id.name))
                .context("no OBS scene available")?
        };

        let settings = json!({
            "url": view_url,
            "width": cfg.width,
            "height": cfg.height,
            "fps": 60,
            "fps_custom": true,
            "reroute_audio": false,
            "shutdown": false,
            "restart_when_active": false,
        });

        let source_name = cfg.source_name.trim();
        let existing_inputs = client
            .inputs()
            .list(Some("browser_source"))
            .await
            .unwrap_or_default();
        let exists = existing_inputs.iter().any(|inp| inp.id.name == source_name);

        let action = if exists {
            client
                .inputs()
                .set_settings(SetSettings {
                    input: source_name.into(),
                    settings: &settings,
                    overlay: Some(true),
                })
                .await
                .context("updating OBS browser_source settings")?;
            "updated"
        } else {
            client
                .inputs()
                .create(Create {
                    scene: SceneId::Name(&target_scene),
                    input: source_name,
                    kind: "browser_source",
                    settings: Some(&settings),
                    enabled: Some(true),
                })
                .await
                .context("creating OBS browser_source input")?;
            "created"
        };

        self.refresh_status().await;
        Ok(json!({
            "ok": true,
            "action": action,
            "scene": target_scene,
            "source": source_name,
            "url": view_url,
            "obs": self.status,
        }))
    }
}
