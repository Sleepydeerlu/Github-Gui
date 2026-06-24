import { useRepoStore } from "../../stores/repoStore";

interface ToolbarProps {
  activeTab: "changes" | "history";
  onTabChange: (tab: "changes" | "history") => void;
}

export function Toolbar({ activeTab, onTabChange }: ToolbarProps) {
  const { currentRepo, push, pull, fetch } = useRepoStore();

  return (
    <div className="toolbar">
      <div className="toolbar-tabs">
        <button
          className={`tab-btn ${activeTab === "changes" ? "active" : ""}`}
          onClick={() => onTabChange("changes")}
        >
          更改
        </button>
        <button
          className={`tab-btn ${activeTab === "history" ? "active" : ""}`}
          onClick={() => onTabChange("history")}
        >
          历史
        </button>
      </div>

      {currentRepo && (
        <div className="toolbar-actions">
          <button className="btn btn-sm" onClick={fetch} title="获取远程更新">
            Fetch
          </button>
          <button className="btn btn-sm" onClick={pull} title="拉取">
            Pull
          </button>
          <button className="btn btn-sm btn-primary" onClick={push} title="推送">
            Push
          </button>
        </div>
      )}
    </div>
  );
}
