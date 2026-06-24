import { useEffect } from "react";
import { useRepoStore } from "../../stores/repoStore";
import { CommitList } from "./CommitList";

export function HistoryView() {
  const { commits, loadCommits, currentRepo } = useRepoStore();

  useEffect(() => {
    if (currentRepo) {
      loadCommits();
    }
  }, [currentRepo, loadCommits]);

  return (
    <div className="history-view">
      <div className="history-panel">
        <div className="history-header">
          <h3>提交历史</h3>
        </div>
        <CommitList commits={commits} />
      </div>
      <div className="commit-detail-panel">
        <div className="commit-detail-empty">
          选择一个提交查看详情
        </div>
      </div>
    </div>
  );
}
