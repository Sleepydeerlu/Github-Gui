import { useRepoStore } from "../../stores/repoStore";
import { open } from "@tauri-apps/plugin-dialog";
import { invoke } from "@tauri-apps/api/core";

export function Sidebar() {
  const { currentRepo, branches, switchBranch } = useRepoStore();

  const handleOpenRepo = async () => {
    try {
      const selected = await open({
        directory: true,
        multiple: false,
        title: "选择 Git 仓库",
      });
      if (selected) {
        await useRepoStore.getState().openRepo(selected as string);
      }
    } catch (e) {
      console.error("Failed to open dialog:", e);
    }
  };

  const handleCloneRepo = async () => {
    const url = prompt("输入仓库 URL:");
    if (!url) return;
    const dir = await open({
      directory: true,
      multiple: false,
      title: "选择克隆目录",
    });
    if (!dir) return;
    const name = url.split("/").pop()?.replace(".git", "") || "repo";
    const path = `${dir}/${name}`;
    try {
      await invoke("clone_repository", { url, path });
      await useRepoStore.getState().openRepo(path);
    } catch (e) {
      console.error("Clone failed:", e);
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h3>仓库</h3>
      </div>

      <div className="sidebar-actions">
        <button onClick={handleOpenRepo} className="btn btn-primary">
          打开仓库
        </button>
        <button onClick={handleCloneRepo} className="btn btn-secondary">
          克隆仓库
        </button>
      </div>

      {currentRepo && (
        <div className="sidebar-section">
          <div className="repo-name">
            {currentRepo.path.split("/").pop()}
          </div>
          <div className="repo-branch">
            分支: {currentRepo.branch}
          </div>

          <div className="sidebar-section-title">分支列表</div>
          <div className="branch-list">
            {branches
              .filter((b) => !b.is_remote)
              .map((b) => (
                <div
                  key={b.name}
                  className={`branch-item ${b.is_current ? "current" : ""}`}
                  onClick={() => !b.is_current && switchBranch(b.name)}
                >
                  <span className="branch-icon">⬡</span>
                  <span className="branch-name">{b.name}</span>
                  {b.is_current && <span className="current-badge">当前</span>}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
