import type { CommitInfo } from "../../api/git";

interface CommitListProps {
  commits: CommitInfo[];
}

export function CommitList({ commits }: CommitListProps) {
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString("zh-CN", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatSha = (sha: string) => sha.substring(0, 7);

  return (
    <div className="commit-list">
      {commits.map((commit) => (
        <div key={commit.sha} className="commit-item">
          <div className="commit-info">
            <div className="commit-message">{commit.message.split("\n")[0]}</div>
            <div className="commit-meta">
              <span className="commit-author">{commit.author}</span>
              <span className="commit-date">{formatDate(commit.timestamp)}</span>
            </div>
          </div>
          <div className="commit-sha">{formatSha(commit.sha)}</div>
        </div>
      ))}
    </div>
  );
}
