import { useRepoStore } from "../../stores/repoStore";
import { FileList } from "./FileList";
import { DiffViewer } from "./DiffViewer";
import { CommitForm } from "./CommitForm";

export function ChangesView() {
  const { files, selectedFile, diff } = useRepoStore();
  const stagedFiles = files.filter((f) => f.staged);
  const unstagedFiles = files.filter((f) => !f.staged);

  return (
    <div className="changes-view">
      <div className="changes-panel">
        <CommitForm />

        {stagedFiles.length > 0 && (
          <div className="file-section">
            <div className="section-header">
              <span>已暂存 ({stagedFiles.length})</span>
              <button
                className="btn-link"
                onClick={() => useRepoStore.getState().unstageAll()}
              >
                全部取消暂存
              </button>
            </div>
            <FileList files={stagedFiles} type="staged" />
          </div>
        )}

        <div className="file-section">
          <div className="section-header">
            <span>更改 ({unstagedFiles.length})</span>
            {unstagedFiles.length > 0 && (
              <button
                className="btn-link"
                onClick={() => useRepoStore.getState().stageAll()}
              >
                全部暂存
              </button>
            )}
          </div>
          {unstagedFiles.length > 0 ? (
            <FileList files={unstagedFiles} type="unstaged" />
          ) : (
            <div className="empty-state">没有未提交的更改</div>
          )}
        </div>
      </div>

      <div className="diff-panel">
        {selectedFile && diff.length > 0 ? (
          <DiffViewer diff={diff} />
        ) : (
          <div className="diff-empty">
            选择一个文件查看差异
          </div>
        )}
      </div>
    </div>
  );
}
