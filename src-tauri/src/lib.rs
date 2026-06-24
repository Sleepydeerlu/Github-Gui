mod commands;
mod git;
mod github;
mod fs;
mod state;
mod utils;

use state::AppState;

pub fn run() {
    env_logger::init();

    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .manage(AppState::new())
        .invoke_handler(tauri::generate_handler![
            commands::git::open_repository,
            commands::git::clone_repository,
            commands::git::get_status,
            commands::git::stage_file,
            commands::git::unstage_file,
            commands::git::stage_all,
            commands::git::unstage_all,
            commands::git::create_commit,
            commands::git::get_diff,
            commands::git::list_branches,
            commands::git::create_branch,
            commands::git::switch_branch,
            commands::git::delete_branch,
            commands::git::get_commit_history,
            commands::git::get_commit_diff,
            commands::git::git_fetch,
            commands::git::git_push,
            commands::git::git_pull,
            commands::settings::get_recent_repos,
            commands::settings::add_recent_repo,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
