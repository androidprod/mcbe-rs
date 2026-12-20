pub mod commands;
pub mod state;

use state::AppState;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState::default())
        .invoke_handler(tauri::generate_handler![
            commands::configure_session,
            commands::get_status,
            commands::execute_command,
            commands::get_terrain,
            commands::get_terrain_binary,
            commands::get_block_state,
            commands::ms_auth_status,
            commands::ms_auth_start,
            commands::ms_auth_cancel,
            commands::ms_auth_sign_out,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
