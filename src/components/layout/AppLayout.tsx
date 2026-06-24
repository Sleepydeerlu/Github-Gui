import { Sidebar } from "./Sidebar";
import { Toolbar } from "./Toolbar";
import { StatusBar } from "./StatusBar";
import { ChangesView } from "../changes/ChangesView";
import { HistoryView } from "../history/HistoryView";
import { useRepoStore } from "../../stores/repoStore";
import { useState } from "react";

type Tab = "changes" | "history";

export function AppLayout() {
  const { currentRepo, error } = useRepoStore();
  const [activeTab, setActiveTab] = useState<Tab>("changes");

  return (
    <div className="app-layout">
      <div className="app-sidebar">
        <Sidebar />
      </div>
      <div className="app-main">
        <Toolbar activeTab={activeTab} onTabChange={setActiveTab} />
        {error && <div className="error-banner">{error}</div>}
        <div className="app-content">
          {currentRepo ? (
            activeTab === "changes" ? (
              <ChangesView />
            ) : (
              <HistoryView />
            )
          ) : (
            <div className="welcome">
              <h2>GitHub GUI</h2>
              <p>打开或克隆一个仓库开始工作</p>
            </div>
          )}
        </div>
        <StatusBar />
      </div>
    </div>
  );
}
