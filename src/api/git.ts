import { invoke } from "@tauri-apps/api/core";

export interface RepoInfo {
  path: string;
  head: string;
  branch: string;
  remote_url: string | null;
  is_clean: boolean;
}

export interface FileStatus {
  path: string;
  status: string;
  staged: boolean;
}

export interface BranchInfo {
  name: string;
  is_current: boolean;
  is_remote: boolean;
  commit_sha: string;
}

export interface CommitInfo {
  sha: string;
  message: string;
  author: string;
  email: string;
  timestamp: number;
  parent_shas: string[];
}

export interface DiffLine {
  old_lineno: number | null;
  new_lineno: number | null;
  content: string;
  origin: string;
}

export interface DiffHunk {
  old_start: number;
  old_lines: number;
  new_start: number;
  new_lines: number;
  lines: DiffLine[];
  header: string;
}

export interface FileDiff {
  old_file: string;
  new_file: string;
  status: string;
  hunks: DiffHunk[];
  is_binary: boolean;
  additions: number;
  deletions: number;
}

export async function openRepository(path: string): Promise<RepoInfo> {
  return invoke("open_repository", { path });
}

export async function cloneRepository(url: string, path: string): Promise<RepoInfo> {
  return invoke("clone_repository", { url, path });
}

export async function getStatus(path: string): Promise<FileStatus[]> {
  return invoke("get_status", { path });
}

export async function stageFile(path: string, filePath: string): Promise<void> {
  return invoke("stage_file", { path, filePath });
}

export async function unstageFile(path: string, filePath: string): Promise<void> {
  return invoke("unstage_file", { path, filePath });
}

export async function stageAll(path: string): Promise<void> {
  return invoke("stage_all", { path });
}

export async function unstageAll(path: string): Promise<void> {
  return invoke("unstage_all", { path });
}

export async function createCommit(
  path: string,
  message: string,
  name: string,
  email: string
): Promise<string> {
  return invoke("create_commit", { path, message, name, email });
}

export async function getDiff(
  path: string,
  filePath?: string,
  staged: boolean = false
): Promise<FileDiff[]> {
  return invoke("get_diff", { path, filePath, staged });
}

export async function listBranches(path: string): Promise<BranchInfo[]> {
  return invoke("list_branches", { path });
}

export async function createBranch(
  path: string,
  name: string,
  targetSha: string
): Promise<void> {
  return invoke("create_branch", { path, name, targetSha });
}

export async function switchBranch(path: string, name: string): Promise<void> {
  return invoke("switch_branch", { path, name });
}

export async function deleteBranch(path: string, name: string): Promise<void> {
  return invoke("delete_branch", { path, name });
}

export async function getCommitHistory(
  path: string,
  offset: number = 0,
  limit: number = 100
): Promise<CommitInfo[]> {
  return invoke("get_commit_history", { path, offset, limit });
}

export async function gitFetch(path: string, remote: string): Promise<void> {
  return invoke("git_fetch", { path, remote });
}

export async function gitPush(
  path: string,
  remote: string,
  branch: string
): Promise<void> {
  return invoke("git_push", { path, remote, branch });
}

export async function gitPull(
  path: string,
  remote: string,
  branch: string
): Promise<void> {
  return invoke("git_pull", { path, remote, branch });
}

export async function getCommitDiff(
  path: string,
  commitSha: string
): Promise<FileDiff[]> {
  return invoke("get_commit_diff", { path, commitSha });
}
