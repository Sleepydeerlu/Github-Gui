import { createContext, useContext, ReactNode } from "react";
import { create } from "zustand";
import * as api from "../api/git";
import type { RepoInfo, FileStatus, BranchInfo, CommitInfo, FileDiff } from "../api/git";

interface RepoState {
  currentRepo: RepoInfo | null;
  files: FileStatus[];
  branches: BranchInfo[];
  commits: CommitInfo[];
  selectedFile: string | null;
  diff: FileDiff[];
  loading: boolean;
  error: string | null;

  openRepo: (path: string) => Promise<void>;
  refreshStatus: () => Promise<void>;
  stageFile: (filePath: string) => Promise<void>;
  unstageFile: (filePath: string) => Promise<void>;
  stageAll: () => Promise<void>;
  unstageAll: () => Promise<void>;
  commit: (message: string) => Promise<void>;
  selectFile: (filePath: string | null) => Promise<void>;
  refreshBranches: () => Promise<void>;
  switchBranch: (name: string) => Promise<void>;
  loadCommits: () => Promise<void>;
  fetch: () => Promise<void>;
  push: () => Promise<void>;
  pull: () => Promise<void>;
}

const useRepoStore = create<RepoState>((set, get) => ({
  currentRepo: null,
  files: [],
  branches: [],
  commits: [],
  selectedFile: null,
  diff: [],
  loading: false,
  error: null,

  openRepo: async (path: string) => {
    set({ loading: true, error: null });
    try {
      const repo = await api.openRepository(path);
      const [files, branches] = await Promise.all([
        api.getStatus(path),
        api.listBranches(path),
      ]);
      set({ currentRepo: repo, files, branches, loading: false });
    } catch (e) {
      set({ error: String(e), loading: false });
    }
  },

  refreshStatus: async () => {
    const { currentRepo } = get();
    if (!currentRepo) return;
    try {
      const files = await api.getStatus(currentRepo.path);
      set({ files });
    } catch (e) {
      set({ error: String(e) });
    }
  },

  stageFile: async (filePath: string) => {
    const { currentRepo } = get();
    if (!currentRepo) return;
    try {
      await api.stageFile(currentRepo.path, filePath);
      await get().refreshStatus();
    } catch (e) {
      set({ error: String(e) });
    }
  },

  unstageFile: async (filePath: string) => {
    const { currentRepo } = get();
    if (!currentRepo) return;
    try {
      await api.unstageFile(currentRepo.path, filePath);
      await get().refreshStatus();
    } catch (e) {
      set({ error: String(e) });
    }
  },

  stageAll: async () => {
    const { currentRepo } = get();
    if (!currentRepo) return;
    try {
      await api.stageAll(currentRepo.path);
      await get().refreshStatus();
    } catch (e) {
      set({ error: String(e) });
    }
  },

  unstageAll: async () => {
    const { currentRepo } = get();
    if (!currentRepo) return;
    try {
      await api.unstageAll(currentRepo.path);
      await get().refreshStatus();
    } catch (e) {
      set({ error: String(e) });
    }
  },

  commit: async (message: string) => {
    const { currentRepo } = get();
    if (!currentRepo) return;
    try {
      await api.createCommit(currentRepo.path, message, "GitHub GUI", "github-gui@local");
      await get().refreshStatus();
      await get().loadCommits();
    } catch (e) {
      set({ error: String(e) });
    }
  },

  selectFile: async (filePath: string | null) => {
    const { currentRepo } = get();
    set({ selectedFile: filePath });
    if (!currentRepo || !filePath) {
      set({ diff: [] });
      return;
    }
    try {
      const diff = await api.getDiff(currentRepo.path, filePath, false);
      set({ diff });
    } catch (e) {
      set({ error: String(e) });
    }
  },

  refreshBranches: async () => {
    const { currentRepo } = get();
    if (!currentRepo) return;
    try {
      const branches = await api.listBranches(currentRepo.path);
      set({ branches });
    } catch (e) {
      set({ error: String(e) });
    }
  },

  switchBranch: async (name: string) => {
    const { currentRepo } = get();
    if (!currentRepo) return;
    try {
      await api.switchBranch(currentRepo.path, name);
      await get().openRepo(currentRepo.path);
    } catch (e) {
      set({ error: String(e) });
    }
  },

  loadCommits: async () => {
    const { currentRepo } = get();
    if (!currentRepo) return;
    try {
      const commits = await api.getCommitHistory(currentRepo.path);
      set({ commits });
    } catch (e) {
      set({ error: String(e) });
    }
  },

  fetch: async () => {
    const { currentRepo } = get();
    if (!currentRepo?.remote_url) return;
    try {
      await api.gitFetch(currentRepo.path, "origin");
    } catch (e) {
      set({ error: String(e) });
    }
  },

  push: async () => {
    const { currentRepo } = get();
    if (!currentRepo) return;
    try {
      await api.gitPush(currentRepo.path, "origin", currentRepo.branch);
    } catch (e) {
      set({ error: String(e) });
    }
  },

  pull: async () => {
    const { currentRepo } = get();
    if (!currentRepo) return;
    try {
      await api.gitPull(currentRepo.path, "origin", currentRepo.branch);
      await get().refreshStatus();
    } catch (e) {
      set({ error: String(e) });
    }
  },
}));

const RepoContext = createContext<ReturnType<typeof useRepoStore> | null>(null);

export function RepoProvider({ children }: { children: ReactNode }) {
  return <RepoContext.Provider value={useRepoStore}>{children}</RepoContext.Provider>;
}

export function useRepo() {
  const store = useContext(RepoContext);
  if (!store) throw new Error("useRepo must be used within RepoProvider");
  return store;
}

export { useRepoStore };
