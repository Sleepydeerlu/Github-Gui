# GitHub GUI

面向开发者的轻量级 GitHub GUI 客户端，使用 Tauri + React 构建。内存占用远低于 Electron（~5MB vs ~150MB）。

## 功能

- Git 仓库管理（克隆、打开）
- 文件状态查看、暂存/取消暂存
- 提交、推送、拉取
- 分支管理（创建、切换、删除）
- 可视化 Diff 查看（unified/split 视图）
- 提交历史浏览
- GitHub API 测试（Issues、仓库列表）

## 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | Tauri v2 (Rust) |
| 前端 | React 18 + TypeScript + Vite |
| 状态管理 | Zustand |
| Git 操作 | git2-rs (libgit2) |
| GitHub API | octocrab |
| 样式 | CSS 变量 (Dark 主题) |

---

## Windows 运行指南

### 1. 安装 Rust

下载 [rustup-init.exe](https://win.rustup.rs/x86_64) 并运行，或：

```powershell
winget install Rustlang.Rustup
```

### 2. 安装 Node.js (18+)

```powershell
winget install OpenJS.NodeJS.LTS
```

### 3. 安装 Visual Studio Build Tools

下载 [VS Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)

安装时勾选 **"使用 C++ 的桌面开发"** 工作负载。

### 4. 克隆并运行

```powershell
git clone https://github.com/<你的用户名>/GithubGui.git
cd GithubGui
npm install
npm run tauri dev
```

Windows 自带 WebView2，无需额外安装 GUI 依赖。

---

## macOS 运行指南

### 1. 安装依赖

```bash
# Xcode Command Line Tools
xcode-select --install

# Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Node.js
brew install node
```

### 2. 运行

```bash
git clone https://github.com/<你的用户名>/GithubGui.git
cd GithubGui
npm install
npm run tauri dev
```

---

## Linux 运行指南

### 1. 安装系统依赖

```bash
# Ubuntu/Debian
sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev libdbus-1-dev \
  libayatana-appindicator3-dev libssl-dev build-essential pkg-config \
  curl wget file libxdo-dev librsvg2-dev

# Arch
sudo pacman -S webkit2gtk-4.1 gtk3 dbus libayatana-appindicator openssl

# Fedora
sudo dnf install webkit2gtk4.1-devel gtk3-devel dbus-devel
```

### 2. 安装 Rust 和 Node.js

```bash
# Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Node.js (18+)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install nodejs
```

### 3. 运行

```bash
git clone https://github.com/<你的用户名>/GithubGui.git
cd GithubGui
npm install
npm run tauri dev
```

---

## 构建生产版本

```bash
npm run tauri build
```

构建产物位于 `src-tauri/target/release/bundle/`。

## 项目结构

```
GithubGui/
├── src/                        # React 前端
│   ├── api/                   # Tauri invoke 封装
│   ├── components/            # UI 组件
│   │   ├── layout/           # AppLayout, Sidebar, Toolbar, StatusBar
│   │   ├── changes/          # ChangesView, FileList, DiffViewer, CommitForm
│   │   ├── history/          # HistoryView, CommitList
│   │   └── github/           # GitHubTest
│   ├── stores/                # Zustand 状态管理
│   └── styles.css             # 全局样式 (Dark 主题)
├── src-tauri/                  # Rust 后端
│   └── src/
│       ├── commands/          # Tauri 命令入口
│       ├── git/               # Git 核心操作 (git2-rs)
│       ├── github/            # GitHub API (octocrab)
│       └── state/             # 应用状态
├── package.json
└── vite.config.ts
```

## License

MIT
