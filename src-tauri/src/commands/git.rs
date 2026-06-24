use tauri::command;
use crate::git::{GitService, DiffService, FileDiff};
use crate::git::repo::{RepoInfo, FileStatus, BranchInfo, CommitInfo};

#[command]
pub async fn open_repository(path: String) -> Result<RepoInfo, String> {
    GitService::get_repo_info(&path).map_err(|e| e.to_string())
}

#[command]
pub async fn clone_repository(url: String, path: String) -> Result<RepoInfo, String> {
    let repo = git2::Repository::clone(&url, &path).map_err(|e| e.to_string())?;
    let path_str = path.to_string();
    drop(repo);
    GitService::get_repo_info(&path_str).map_err(|e| e.to_string())
}

#[command]
pub async fn get_status(path: String) -> Result<Vec<FileStatus>, String> {
    GitService::get_status(&path).map_err(|e| e.to_string())
}

#[command]
pub async fn stage_file(path: String, file_path: String) -> Result<(), String> {
    GitService::stage_file(&path, &file_path).map_err(|e| e.to_string())
}

#[command]
pub async fn unstage_file(path: String, file_path: String) -> Result<(), String> {
    GitService::unstage_file(&path, &file_path).map_err(|e| e.to_string())
}

#[command]
pub async fn stage_all(path: String) -> Result<(), String> {
    GitService::stage_all(&path).map_err(|e| e.to_string())
}

#[command]
pub async fn unstage_all(path: String) -> Result<(), String> {
    GitService::unstage_all(&path).map_err(|e| e.to_string())
}

#[command]
pub async fn create_commit(
    path: String,
    message: String,
    name: String,
    email: String,
) -> Result<String, String> {
    GitService::create_commit(&path, &message, &name, &email).map_err(|e| e.to_string())
}

#[command]
pub async fn get_diff(
    path: String,
    file_path: Option<String>,
    staged: bool,
) -> Result<Vec<FileDiff>, String> {
    if staged {
        DiffService::get_staged_diff(&path, file_path.as_deref())
    } else {
        DiffService::get_workdir_diff(&path, file_path.as_deref())
    }
    .map_err(|e| e.to_string())
}

#[command]
pub async fn list_branches(path: String) -> Result<Vec<BranchInfo>, String> {
    GitService::list_branches(&path).map_err(|e| e.to_string())
}

#[command]
pub async fn create_branch(path: String, name: String, target_sha: String) -> Result<(), String> {
    GitService::create_branch(&path, &name, &target_sha).map_err(|e| e.to_string())
}

#[command]
pub async fn switch_branch(path: String, name: String) -> Result<(), String> {
    GitService::switch_branch(&path, &name).map_err(|e| e.to_string())
}

#[command]
pub async fn delete_branch(path: String, name: String) -> Result<(), String> {
    GitService::delete_branch(&path, &name).map_err(|e| e.to_string())
}

#[command]
pub async fn get_commit_history(
    path: String,
    offset: usize,
    limit: usize,
) -> Result<Vec<CommitInfo>, String> {
    GitService::get_commit_history(&path, offset, limit).map_err(|e| e.to_string())
}

#[command]
pub async fn git_fetch(path: String, remote: String) -> Result<(), String> {
    GitService::fetch(&path, &remote).map_err(|e| e.to_string())
}

#[command]
pub async fn git_push(path: String, remote: String, branch: String) -> Result<(), String> {
    GitService::push(&path, &remote, &branch).map_err(|e| e.to_string())
}

#[command]
pub async fn git_pull(path: String, remote: String, branch: String) -> Result<(), String> {
    GitService::pull(&path, &remote, &branch).map_err(|e| e.to_string())
}

#[command]
pub async fn get_commit_diff(path: String, commit_sha: String) -> Result<Vec<FileDiff>, String> {
    DiffService::get_commit_diff(&path, &commit_sha).map_err(|e| e.to_string())
}
