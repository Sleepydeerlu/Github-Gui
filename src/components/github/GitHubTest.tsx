import { useState } from "react";

interface GitHubRepo {
  full_name: string;
  description: string;
  stargazers_count: number;
  forks_count: number;
  language: string;
}

interface GitHubIssue {
  number: number;
  title: string;
  state: string;
  user: { login: string };
  created_at: string;
}

export function GitHubTest() {
  const [token, setToken] = useState("");
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [issues, setIssues] = useState<GitHubIssue[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [testRepo, setTestRepo] = useState("facebook/react");

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github.v3+json",
  };

  const testUserInfo = async () => {
    if (!token) { setError("请输入 GitHub Token"); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("https://api.github.com/user", { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      alert(`认证成功！用户: ${data.login}`);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  const fetchRepos = async () => {
    if (!token) { setError("请输入 GitHub Token"); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("https://api.github.com/user/repos?sort=updated&per_page=10", { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setRepos(data);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  const fetchIssues = async () => {
    if (!token) { setError("请输入 GitHub Token"); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`https://api.github.com/repos/${testRepo}/issues?state=open&per_page=10`, { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setIssues(data);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20, color: "#ccc", maxWidth: 800 }}>
      <h2>GitHub API 测试</h2>

      <div style={{ marginBottom: 16 }}>
        <label>GitHub Personal Access Token:</label>
        <input
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="ghp_xxxxx"
          style={{ width: "100%", padding: 8, marginTop: 4, background: "#333", color: "#ccc", border: "1px solid #555", borderRadius: 4 }}
        />
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button onClick={testUserInfo} disabled={loading} style={btnStyle}>
          测试认证
        </button>
        <button onClick={fetchRepos} disabled={loading} style={btnStyle}>
          获取仓库列表
        </button>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            value={testRepo}
            onChange={(e) => setTestRepo(e.target.value)}
            placeholder="owner/repo"
            style={{ padding: 8, background: "#333", color: "#ccc", border: "1px solid #555", borderRadius: 4, width: 200 }}
          />
          <button onClick={fetchIssues} disabled={loading} style={btnStyle}>
            获取 Issues
          </button>
        </div>
      </div>

      {error && <div style={{ color: "#f14c4c", marginBottom: 16 }}>错误: {error}</div>}
      {loading && <div style={{ color: "#007acc", marginBottom: 16 }}>加载中...</div>}

      {repos.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <h3>最近仓库</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #555" }}>
                <th style={thStyle}>名称</th>
                <th style={thStyle}>描述</th>
                <th style={thStyle}>Stars</th>
                <th style={thStyle}>语言</th>
              </tr>
            </thead>
            <tbody>
              {repos.map((r) => (
                <tr key={r.full_name} style={{ borderBottom: "1px solid #333" }}>
                  <td style={tdStyle}>{r.full_name}</td>
                  <td style={tdStyle}>{r.description?.substring(0, 50)}</td>
                  <td style={tdStyle}>{r.stargazers_count}</td>
                  <td style={tdStyle}>{r.language}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {issues.length > 0 && (
        <div>
          <h3>Issues ({testRepo})</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #555" }}>
                <th style={thStyle}>#</th>
                <th style={thStyle}>标题</th>
                <th style={thStyle}>状态</th>
                <th style={thStyle}>作者</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((i) => (
                <tr key={i.number} style={{ borderBottom: "1px solid #333" }}>
                  <td style={tdStyle}>{i.number}</td>
                  <td style={tdStyle}>{i.title.substring(0, 60)}</td>
                  <td style={tdStyle}>{i.state}</td>
                  <td style={tdStyle}>{i.user.login}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  padding: "8px 16px",
  background: "#007acc",
  color: "white",
  border: "none",
  borderRadius: 4,
  cursor: "pointer",
};

const thStyle: React.CSSProperties = { textAlign: "left", padding: "8px 4px" };
const tdStyle: React.CSSProperties = { padding: "8px 4px" };
