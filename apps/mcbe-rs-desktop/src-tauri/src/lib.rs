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
            commands::get_block_state,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
