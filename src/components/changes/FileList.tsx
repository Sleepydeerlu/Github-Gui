import { useRepoStore } from "../../stores/repoStore";
import type { FileStatus } from "../../api/git";

interface FileListProps {
  files: FileStatus[];
  type: "staged" | "unstaged";
}

export function FileList({ files, type }: FileListProps) {
  const { selectedFile, selectFile, stageFile, unstageFile } = useRepoStore();

  const handleClick = (file: FileStatus) => {
    selectFile(file.path);
  };

  const handleToggle = async (e: React.MouseEvent, file: FileStatus) => {
    e.stopPropagation();
    if (type === "staged") {
      await unstageFile(file.path);
    } else {
      await stageFile(file.path);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "new": return "A";
      case "modified": return "M";
      case "deleted": return "D";
      case "renamed": return "R";
      default: return "?";
    }
  };

  return (
    <div className="file-list">
      {files.map((file) => (
        <div
          key={`${file.path}-${file.staged}`}
          className={`file-item ${selectedFile === file.path ? "selected" : ""}`}
          onClick={() => handleClick(file)}
        >
          <button
            className="file-toggle"
            onClick={(e) => handleToggle(e, file)}
            title={type === "staged" ? "取消暂存" : "暂存"}
          >
            {type === "staged" ? "−" : "+"}
          </button>
          <span className={`file-status status-${file.status}`}>
            {getStatusIcon(file.status)}
          </span>
          <span className="file-path">{file.path}</span>
        </div>
      ))}
    </div>
  );
}
