# 个人学术主页 (Personal Academic Website)

本仓库用于托管个人学术主页（基于 GitHub Pages）。

## 目录结构

- `index.html`：网站主页面及样式脚本
- `data.json`：纯英文数据配置文件（包含 `profile`、`publications`、`education`、`experience`、`service` 五个字段）
- `news/`：存放 Markdown 格式的新闻动态文件（`.md`），只需上传带 frontmatter 的 `.md` 文件即可自动发布新动态
- `assets/`：存放个人头像（`avatar.JPG`）及网站图片资源
- `files/`：存放个人简历（`cv.pdf`）及论文 PDF 文件

## 使用说明

1. **发布新动态（News）**：
   只需在 `news/` 目录下创建或上传 `.md` 文件（包含 `title`、`date`、`summary` frontmatter 及正文），提交后即可自动发布到主页。详细格式参见 `news/README.md`。
2. **更新论文与个人资料**：
   直接编辑根目录下的 `data.json` 文件，在 `profile`、`publications`、`education`、`experience`、`service` 等对应字段中添加或修改内容并提交（Commit）即可。
3. **上传个人头像**：
   将头像图片上传至 `assets/` 目录（当前为 `assets/avatar.JPG`），并确保 `data.json` 中 `profile.avatar` 路径与之保持一致。
4. **上传个人简历与论文 PDF**：
   将个人简历命名为 `cv.pdf` 上传至 `files/` 目录；论文 PDF 也可放入 `files/` 目录并在 `data.json` 的 `paperUrl` 中引用（如 `files/paper.pdf`）。
