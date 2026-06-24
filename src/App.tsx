import { useState } from "react";
import { AppLayout } from "./components/layout/AppLayout";
import { GitHubTest } from "./components/github/GitHubTest";
import { RepoProvider } from "./stores/repoStore";

function App() {
  const [showGitHubTest, setShowGitHubTest] = useState(false);

  return (
    <RepoProvider>
      <div style={{ position: "fixed", top: 8, right: 8, zIndex: 1000 }}>
        <button
          onClick={() => setShowGitHubTest(!showGitHubTest)}
          style={{
            padding: "4px 12px",
            background: showGitHubTest ? "#f14c4c" : "#007acc",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
            fontSize: 12,
          }}
        >
          {showGitHubTest ? "返回主界面" : "GitHub API 测试"}
        </button>
      </div>
      {showGitHubTest ? <GitHubTest /> : <AppLayout />}
    </RepoProvider>
  );
}

export default App;
