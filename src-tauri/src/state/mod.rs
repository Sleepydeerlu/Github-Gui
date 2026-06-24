use std::sync::Mutex;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RecentRepo {
    pub path: String,
    pub name: String,
    pub last_opened: String,
}

pub struct AppState {
    pub recent_repos: Mutex<Vec<RecentRepo>>,
}

impl AppState {
    pub fn new() -> Self {
        Self {
            recent_repos: Mutex::new(Vec::new()),
        }
    }
}
