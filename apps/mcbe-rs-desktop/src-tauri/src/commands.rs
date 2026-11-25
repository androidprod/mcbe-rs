use crate::state::{AppState, SessionConfig};
use mcbe_rs_types::command::Command;
use serde_json::{Value, json};
use tauri::{AppHandle, State};

#[tauri::command]
pub async fn configure_session(
    app: AppHandle,
    state: State<'_, AppState>,
    config: SessionConfig,
) -> Result<(), String> {
    state.configure(app, config).await
}

#[tauri::command]
pub async fn get_status(state: State<'_, AppState>) -> Result<Value, String> {
    let Ok(controller) = state.get_controller().await else {
        return Ok(json!({ "connected": false }));
    };
    controller
        .call(Command::Status)
        .await
        .map_err(|e| format!("{e:#}"))
}

#[tauri::command]
pub async fn execute_command(state: State<'_, AppState>, cmd: Command) -> Result<Value, String> {
    let controller = state.get_controller().await?;
    controller.call(cmd).await.map_err(|e| format!("{e:#}"))
}

#[tauri::command]
pub async fn get_terrain(state: State<'_, AppState>) -> Result<Value, String> {
    let controller = state.get_controller().await?;
    controller
        .call(Command::Terrain)
        .await
        .map_err(|e| format!("{e:#}"))
}

#[tauri::command]
pub async fn get_block_state(id: u32) -> Result<Value, String> {
    match mcbe_rs_runtime::block_state_json(id) {
        Ok(val) => Ok(val.get("result").cloned().unwrap_or(Value::Null)),
        Err(_) => Ok(Value::Null),
    }
}
