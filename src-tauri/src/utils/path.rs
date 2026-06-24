use std::path::{Path, PathBuf};

pub fn normalize_path(path: &str) -> PathBuf {
    Path::new(path).to_path_buf()
}

pub fn is_git_repo(path: &str) -> bool {
    let p = Path::new(path);
    p.join(".git").exists()
}

pub fn get_repo_name(path: &str) -> String {
    Path::new(path)
        .file_name()
        .map(|n| n.to_string_lossy().to_string())
        .unwrap_or_else(|| path.to_string())
}
