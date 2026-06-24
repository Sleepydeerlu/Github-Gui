use git2::{Repository, DiffOptions, DiffDelta, DiffHunk as GitDiffHunk, DiffLine as GitDiffLine};
use serde::{Deserialize, Serialize};
use std::cell::RefCell;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DiffLine {
    pub old_lineno: Option<u32>,
    pub new_lineno: Option<u32>,
    pub content: String,
    pub origin: char,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DiffHunk {
    pub old_start: u32,
    pub old_lines: u32,
    pub new_start: u32,
    pub new_lines: u32,
    pub lines: Vec<DiffLine>,
    pub header: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FileDiff {
    pub old_file: String,
    pub new_file: String,
    pub status: String,
    pub hunks: Vec<DiffHunk>,
    pub is_binary: bool,
    pub additions: u32,
    pub deletions: u32,
}

pub struct DiffService;

impl DiffService {
    pub fn get_workdir_diff(repo_path: &str, file_path: Option<&str>) -> Result<Vec<FileDiff>, super::repo::GitError> {
        let repo = Repository::open(repo_path)?;
        let mut opts = DiffOptions::new();
        opts.include_untracked(true);

        if let Some(path) = file_path {
            opts.pathspec(path);
        }

        let diff = repo.diff_index_to_workdir(None, Some(&mut opts))?;
        Self::parse_diff(&diff)
    }

    pub fn get_staged_diff(repo_path: &str, file_path: Option<&str>) -> Result<Vec<FileDiff>, super::repo::GitError> {
        let repo = Repository::open(repo_path)?;
        let head = repo.head()?.peel_to_tree()?;
        let mut opts = DiffOptions::new();

        if let Some(path) = file_path {
            opts.pathspec(path);
        }

        let diff = repo.diff_tree_to_index(Some(&head), None, Some(&mut opts))?;
        Self::parse_diff(&diff)
    }

    pub fn get_commit_diff(repo_path: &str, commit_sha: &str) -> Result<Vec<FileDiff>, super::repo::GitError> {
        let repo = Repository::open(repo_path)?;
        let oid = git2::Oid::from_str(commit_sha)?;
        let commit = repo.find_commit(oid)?;
        let commit_tree = commit.tree()?;

        let parent_tree = if commit.parent_count() > 0 {
            Some(commit.parent(0)?.tree()?)
        } else {
            None
        };

        let mut opts = DiffOptions::new();
        let diff = repo.diff_tree_to_tree(
            parent_tree.as_ref(),
            Some(&commit_tree),
            Some(&mut opts),
        )?;

        Self::parse_diff(&diff)
    }

    fn parse_diff(diff: &git2::Diff) -> Result<Vec<FileDiff>, super::repo::GitError> {
        let file_diffs = RefCell::new(Vec::new());

        diff.foreach(
            &mut |delta: DiffDelta, _progress: f32| {
                let old_file = delta.old_file().path()
                    .map(|p| p.to_string_lossy().to_string())
                    .unwrap_or_default();
                let new_file = delta.new_file().path()
                    .map(|p| p.to_string_lossy().to_string())
                    .unwrap_or_default();
                let is_binary = delta.flags().contains(git2::DiffFlags::BINARY);

                let status = match delta.status() {
                    git2::Delta::Added => "added",
                    git2::Delta::Deleted => "deleted",
                    git2::Delta::Modified => "modified",
                    git2::Delta::Renamed => "renamed",
                    git2::Delta::Copied => "copied",
                    _ => "unknown",
                }.to_string();

                file_diffs.borrow_mut().push(FileDiff {
                    old_file,
                    new_file,
                    status,
                    hunks: Vec::new(),
                    is_binary,
                    additions: 0,
                    deletions: 0,
                });

                true
            },
            None,
            None,
            Some(&mut |_delta: DiffDelta, hunk: Option<GitDiffHunk>, line: GitDiffLine| {
                let mut diffs = file_diffs.borrow_mut();
                if let Some(file) = diffs.last_mut() {
                    if let Some(hunk) = hunk {
                        if file.hunks.is_empty()
                            || file.hunks.last().map_or(true, |h| {
                                h.old_start != hunk.old_start() || h.new_start != hunk.new_start()
                            })
                        {
                            file.hunks.push(DiffHunk {
                                old_start: hunk.old_start(),
                                old_lines: hunk.old_lines(),
                                new_start: hunk.new_start(),
                                new_lines: hunk.new_lines(),
                                lines: Vec::new(),
                                header: String::new(),
                            });
                        }
                    }

                    if let Some(current_hunk) = file.hunks.last_mut() {
                        let origin = match line.origin() {
                            '+' => { file.additions += 1; '+' }
                            '-' => { file.deletions += 1; '-' }
                            c => c,
                        };

                        current_hunk.lines.push(DiffLine {
                            old_lineno: line.old_lineno(),
                            new_lineno: line.new_lineno(),
                            content: String::from_utf8_lossy(line.content()).to_string(),
                            origin,
                        });
                    }
                }
                true
            }),
        )?;

        Ok(file_diffs.into_inner())
    }
}
