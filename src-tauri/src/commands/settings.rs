use tauri::command;
use crate::state::{AppState, RecentRepo};

#[command]
pub async fn get_recent_repos(state: tauri::State<'_, AppState>) -> Result<Vec<RecentRepo>, String> {
    let repos = state.recent_repos.lock().map_err(|e| e.to_string())?;
    Ok(repos.clone())
}

#[command]
pub async fn add_recent_repo(
    state: tauri::State<'_, AppState>,
    path: String,
    name: String,
) -> Result<(), String> {
    let mut repos = state.recent_repos.lock().map_err(|e| e.to_string())?;
    repos.retain(|r| r.path != path);
    repos.insert(0, RecentRepo {
        path,
        name,
        last_opened: chrono::Utc::now().to_rfc3339(),
    });
    if repos.len() > 20 {
        repos.truncate(20);
    }
    Ok(())
}
