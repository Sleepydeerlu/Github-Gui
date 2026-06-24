use git2::{Repository, Status, StatusOptions, BranchType};
use serde::{Deserialize, Serialize};
use thiserror::Error;

#[derive(Error, Debug)]
pub enum GitError {
    #[error("Git error: {0}")]
    Git(#[from] git2::Error),
    #[error("Repository not found: {0}")]
    NotFound(String),
    #[error("IO error: {0}")]
    Io(#[from] std::io::Error),
}

impl Serialize for GitError {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::Serializer,
    {
        serializer.serialize_str(&self.to_string())
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RepoInfo {
    pub path: String,
    pub head: String,
    pub branch: String,
    pub remote_url: Option<String>,
    pub is_clean: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FileStatus {
    pub path: String,
    pub status: String,
    pub staged: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BranchInfo {
    pub name: String,
    pub is_current: bool,
    pub is_remote: bool,
    pub commit_sha: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CommitInfo {
    pub sha: String,
    pub message: String,
    pub author: String,
    pub email: String,
    pub timestamp: i64,
    pub parent_shas: Vec<String>,
}

pub struct GitService;

impl GitService {
    pub fn open(path: &str) -> Result<Repository, GitError> {
        Repository::open(path).map_err(|e| GitError::NotFound(format!("{}: {}", path, e)))
    }

    pub fn get_repo_info(path: &str) -> Result<RepoInfo, GitError> {
        let repo = Self::open(path)?;
        let head = repo.head()?;
        let branch_name = head.shorthand().unwrap_or("detached").to_string();
        let commit = head.peel_to_commit()?;
        let sha = commit.id().to_string();

        let remote_url = repo
            .find_remote("origin")
            .ok()
            .and_then(|r| r.url().map(|s| s.to_string()));

        let mut opts = StatusOptions::new();
        opts.include_untracked(true);
        let statuses = repo.statuses(Some(&mut opts))?;
        let is_clean = statuses.is_empty();

        Ok(RepoInfo {
            path: path.to_string(),
            head: sha,
            branch: branch_name,
            remote_url,
            is_clean,
        })
    }

    pub fn get_status(path: &str) -> Result<Vec<FileStatus>, GitError> {
        let repo = Self::open(path)?;
        let mut opts = StatusOptions::new();
        opts.include_untracked(true);
        let statuses = repo.statuses(Some(&mut opts))?;

        let mut result = Vec::new();
        for entry in statuses.iter() {
            let s = entry.status();
            let file_path = entry.path().unwrap_or("").to_string();

            if s.contains(Status::INDEX_NEW)
                || s.contains(Status::INDEX_MODIFIED)
                || s.contains(Status::INDEX_DELETED)
                || s.contains(Status::INDEX_RENAMED)
                || s.contains(Status::INDEX_TYPECHANGE)
            {
                result.push(FileStatus {
                    path: file_path.clone(),
                    status: Self::status_to_string(s, true),
                    staged: true,
                });
            }

            if s.contains(Status::WT_NEW)
                || s.contains(Status::WT_MODIFIED)
                || s.contains(Status::WT_DELETED)
                || s.contains(Status::WT_RENAMED)
                || s.contains(Status::WT_TYPECHANGE)
            {
                result.push(FileStatus {
                    path: file_path,
                    status: Self::status_to_string(s, false),
                    staged: false,
                });
            }
        }

        Ok(result)
    }

    fn status_to_string(s: Status, staged: bool) -> String {
        if staged {
            if s.contains(Status::INDEX_NEW) { return "new".to_string(); }
            if s.contains(Status::INDEX_MODIFIED) { return "modified".to_string(); }
            if s.contains(Status::INDEX_DELETED) { return "deleted".to_string(); }
            if s.contains(Status::INDEX_RENAMED) { return "renamed".to_string(); }
            if s.contains(Status::INDEX_TYPECHANGE) { return "typechange".to_string(); }
        } else {
            if s.contains(Status::WT_NEW) { return "new".to_string(); }
            if s.contains(Status::WT_MODIFIED) { return "modified".to_string(); }
            if s.contains(Status::WT_DELETED) { return "deleted".to_string(); }
            if s.contains(Status::WT_RENAMED) { return "renamed".to_string(); }
            if s.contains(Status::WT_TYPECHANGE) { return "typechange".to_string(); }
        }
        "unknown".to_string()
    }

    pub fn stage_file(path: &str, file_path: &str) -> Result<(), GitError> {
        let repo = Self::open(path)?;
        let mut index = repo.index()?;
        index.add_path(std::path::Path::new(file_path))?;
        index.write()?;
        Ok(())
    }

    pub fn unstage_file(path: &str, file_path: &str) -> Result<(), GitError> {
        let repo = Self::open(path)?;
        let head = repo.head()?.peel_to_tree()?;
        repo.reset_default(
            Some(&head.as_object()),
            [std::path::Path::new(file_path)].iter(),
        )?;
        Ok(())
    }

    pub fn stage_all(path: &str) -> Result<(), GitError> {
        let repo = Self::open(path)?;
        let mut index = repo.index()?;
        index.add_all(["*"].iter(), git2::IndexAddOption::DEFAULT, None)?;
        index.write()?;
        Ok(())
    }

    pub fn unstage_all(path: &str) -> Result<(), GitError> {
        let repo = Self::open(path)?;
        let head = repo.head()?.peel_to_tree()?;
        repo.reset_default(Some(&head.as_object()), ["*"].iter())?;
        Ok(())
    }

    pub fn create_commit(
        path: &str,
        message: &str,
        name: &str,
        email: &str,
    ) -> Result<String, GitError> {
        let repo = Self::open(path)?;
        let mut index = repo.index()?;
        let tree_id = index.write_tree()?;
        let tree = repo.find_tree(tree_id)?;

        let signature = git2::Signature::now(name, email)?;

        let parent_commit = match repo.head() {
            Ok(head) => head.peel_to_commit()?,
            Err(_) => {
                let oid = repo.commit(
                    Some("HEAD"),
                    &signature,
                    &signature,
                    message,
                    &tree,
                    &[],
                )?;
                return Ok(oid.to_string());
            }
        };

        let oid = repo.commit(
            Some("HEAD"),
            &signature,
            &signature,
            message,
            &tree,
            &[&parent_commit],
        )?;

        Ok(oid.to_string())
    }

    pub fn list_branches(path: &str) -> Result<Vec<BranchInfo>, GitError> {
        let repo = Self::open(path)?;
        let branches = repo.branches(None)?;
        let head = repo.head().ok();
        let current_branch_name = head.as_ref().and_then(|h| h.shorthand());

        let mut result = Vec::new();
        for branch_result in branches {
            let (branch, branch_type) = branch_result?;
            let name = branch.name()?.unwrap_or("").to_string();
            let is_current = Some(name.as_str()) == current_branch_name;
            let is_remote = branch_type == BranchType::Remote;
            let commit = branch.get().peel_to_commit()?;
            let commit_sha = commit.id().to_string();

            result.push(BranchInfo {
                name,
                is_current,
                is_remote,
                commit_sha,
            });
        }

        Ok(result)
    }

    pub fn create_branch(path: &str, name: &str, target_sha: &str) -> Result<(), GitError> {
        let repo = Self::open(path)?;
        let oid = git2::Oid::from_str(target_sha)?;
        let commit = repo.find_commit(oid)?;
        repo.branch(name, &commit, false)?;
        Ok(())
    }

    pub fn switch_branch(path: &str, name: &str) -> Result<(), GitError> {
        let repo = Self::open(path)?;
        let refname = format!("refs/heads/{}", name);
        repo.set_head(&refname)?;
        repo.checkout_head(Some(
            git2::build::CheckoutBuilder::default().safe(),
        ))?;
        Ok(())
    }

    pub fn delete_branch(path: &str, name: &str) -> Result<(), GitError> {
        let repo = Self::open(path)?;
        let mut branch = repo.find_branch(name, BranchType::Local)?;
        branch.delete()?;
        Ok(())
    }

    pub fn get_commit_history(
        path: &str,
        offset: usize,
        limit: usize,
    ) -> Result<Vec<CommitInfo>, GitError> {
        let repo = Self::open(path)?;
        let mut revwalk = repo.revwalk()?;
        revwalk.push_head()?;
        revwalk.set_sorting(git2::Sort::TIME)?;

        let mut commits = Vec::new();
        for (i, oid_result) in revwalk.enumerate() {
            if i < offset { continue; }
            if commits.len() >= limit { break; }

            let oid = oid_result?;
            let commit = repo.find_commit(oid)?;
            let author = commit.author();

            let mut parent_shas = Vec::new();
            for i in 0..commit.parent_count() {
                if let Some(parent) = commit.parent(i).ok() {
                    parent_shas.push(parent.id().to_string());
                }
            }

            commits.push(CommitInfo {
                sha: oid.to_string(),
                message: commit.message().unwrap_or("").to_string(),
                author: author.name().unwrap_or("").to_string(),
                email: author.email().unwrap_or("").to_string(),
                timestamp: author.when().seconds(),
                parent_shas,
            });
        }

        Ok(commits)
    }

    pub fn fetch(path: &str, remote: &str) -> Result<(), GitError> {
        let repo = Self::open(path)?;
        let mut remote = repo.find_remote(remote)?;
        remote.fetch(&[] as &[&str], None, None)?;
        Ok(())
    }

    pub fn push(path: &str, remote: &str, branch: &str) -> Result<(), GitError> {
        let repo = Self::open(path)?;
        let mut remote = repo.find_remote(remote)?;
        let refspec = format!("refs/heads/{}", branch);
        remote.push(&[&refspec], None)?;
        Ok(())
    }

    pub fn pull(path: &str, remote: &str, branch: &str) -> Result<(), GitError> {
        Self::fetch(path, remote)?;
        let repo = Self::open(path)?;
        let fetch_head = repo.find_reference("FETCH_HEAD")?;
        let fetch_commit = repo.reference_to_annotated_commit(&fetch_head)?;
        let analysis = repo.merge_analysis(&[&fetch_commit])?;

        if analysis.0.is_fast_forward() {
            let refname = format!("refs/heads/{}", branch);
            let mut reference = repo.find_reference(&refname)?;
            reference.set_target(fetch_commit.id(), "Fast-Forward")?;
            repo.set_head(&refname)?;
            repo.checkout_head(Some(
                git2::build::CheckoutBuilder::default().safe(),
            ))?;
        } else if analysis.0.is_normal() {
            let head_commit = repo.head()?.peel_to_commit()?;
            let fetch_commit_obj = repo.find_commit(fetch_commit.id())?;
            let merge_base = repo.merge_base(head_commit.id(), fetch_commit.id())?;
            let base_commit = repo.find_commit(merge_base)?;
            let base_tree = base_commit.tree()?;
            let head_tree = head_commit.tree()?;
            let fetch_tree = fetch_commit_obj.tree()?;

            let mut index = repo.merge_trees(&base_tree, &head_tree, &fetch_tree, None)?;
            let result_tree = repo.find_tree(index.write_tree_to(&repo)?)?;
            let signature = git2::Signature::now("GitHub GUI", "github-gui@local")?;
            repo.commit(
                Some("HEAD"),
                &signature,
                &signature,
                "Merge",
                &result_tree,
                &[&head_commit, &fetch_commit_obj],
            )?;
            repo.cleanup_state()?;
        }

        Ok(())
    }
}
