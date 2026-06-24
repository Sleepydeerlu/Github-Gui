import { useRepoStore } from "../../stores/repoStore";

export function StatusBar() {
  const { currentRepo, files, loading } = useRepoStore();
  const staged = files.filter((f) => f.staged).length;
  const modified = files.filter((f) => !f.staged).length;

  return (
    <div className="status-bar">
      {currentRepo ? (
        <>
          <span className="status-item">
            {currentRepo.branch}
          </span>
          <span className="status-item">
            {staged > 0 && `${staged} 已暂存`}
            {staged > 0 && modified > 0 && " · "}
            {modified > 0 && `${modified} 未暂存`}
            {staged === 0 && modified === 0 && "工作区干净"}
          </span>
          {currentRepo.remote_url && (
            <span className="status-item status-remote">
              {currentRepo.remote_url}
            </span>
          )}
        </>
      ) : (
        <span className="status-item">未打开仓库</span>
      )}
      {loading && <span className="status-item status-loading">加载中...</span>}
    </div>
  );
}
