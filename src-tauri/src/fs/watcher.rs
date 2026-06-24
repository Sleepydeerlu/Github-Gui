use std::path::Path;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FileEvent {
    pub path: String,
    pub kind: String,
}

pub struct FileWatcher;

impl FileWatcher {
    pub fn new() -> Self {
        Self
    }

    pub fn watch(&self, _path: &Path) -> Result<(), String> {
        Ok(())
    }
}
