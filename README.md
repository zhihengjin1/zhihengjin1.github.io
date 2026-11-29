# 个人学术主页 (Personal Academic Website)

本仓库用于托管个人学术主页（基于 GitHub Pages）。

## 目录结构

- `index.html`：网站主页面及样式脚本
- `data.json`：中英双语数据配置文件（包含 `profile`、`news`、`publications`、`education`、`experience`、`service` 六个字段）
- `assets/`：存放个人头像（`avatar.jpg`）及网站图片资源
- `files/`：存放个人简历（`cv.pdf`）及论文 PDF 文件

## 使用说明

1. **发布新动态 / 更新论文与个人资料**：
   直接编辑根目录下的 `data.json` 文件，在 `news`、`publications` 等对应字段中添加或修改中英文内容并提交（Commit）即可。
2. **上传个人头像**：
   将头像图片命名为 `avatar.jpg` 并上传至 `assets/` 目录。
3. **上传个人简历与论文 PDF**：
   将个人简历命名为 `cv.pdf` 上传至 `files/` 目录；论文 PDF 也可放入 `files/` 目录并在 `data.json` 的 `paperUrl` 中引用（如 `files/paper.pdf`）。
