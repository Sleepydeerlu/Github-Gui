import { useState } from "react";
import { useRepoStore } from "../../stores/repoStore";

export function CommitForm() {
  const { files, commit } = useRepoStore();
  const [message, setMessage] = useState("");
  const stagedCount = files.filter((f) => f.staged).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || stagedCount === 0) return;
    await commit(message.trim());
    setMessage("");
  };

  return (
    <form className="commit-form" onSubmit={handleSubmit}>
      <textarea
        className="commit-input"
        placeholder="提交信息..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={3}
      />
      <button
        type="submit"
        className="btn btn-primary commit-btn"
        disabled={!message.trim() || stagedCount === 0}
      >
        提交 ({stagedCount})
      </button>
    </form>
  );
}
