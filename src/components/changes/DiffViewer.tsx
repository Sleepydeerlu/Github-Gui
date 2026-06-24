import type { FileDiff } from "../../api/git";

interface DiffViewerProps {
  diff: FileDiff[];
}

export function DiffViewer({ diff }: DiffViewerProps) {
  if (diff.length === 0) return null;

  return (
    <div className="diff-viewer">
      {diff.map((file, i) => (
        <div key={i} className="diff-file">
          <div className="diff-file-header">
            <span className="diff-file-name">{file.new_file || file.old_file}</span>
            <span className="diff-stats">
              <span className="additions">+{file.additions}</span>
              <span className="deletions">-{file.deletions}</span>
            </span>
          </div>
          {file.is_binary ? (
            <div className="diff-binary">二进制文件</div>
          ) : (
            <div className="diff-hunks">
              {file.hunks.map((hunk, hi) => (
                <div key={hi} className="diff-hunk">
                  <div className="hunk-header">{hunk.header}</div>
                  <table className="diff-table">
                    <tbody>
                      {hunk.lines.map((line, li) => (
                        <tr
                          key={li}
                          className={`diff-line diff-line-${line.origin === "+" ? "add" : line.origin === "-" ? "del" : "context"}`}
                        >
                          <td className="line-no old">
                            {line.old_lineno ?? ""}
                          </td>
                          <td className="line-no new">
                            {line.new_lineno ?? ""}
                          </td>
                          <td className="line-origin">{line.origin}</td>
                          <td className="line-content">
                            <pre>{line.content}</pre>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
