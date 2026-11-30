# Zhiheng Jin — Academic Homepage

Live site: https://zhihengjin1.github.io/

## Directory Structure

- `index.html` — Main homepage and display code. It automatically reads the structured content below.
- `data.json` — Profile, research interests, publications, talks, education, internship experience, and teaching/service entries.
- `news/` — Standalone Markdown (`.md`) news posts. Add a new file here to publish it under **News**.
- `assets/` — Profile photo (`avatar.JPG`) and images used by the site or Markdown posts.
- `files/` — General downloadable files such as `cv.pdf`.
- `papers/` — Paper PDFs and slides. Supported files appear below **Publications** automatically.
- `talks/` — Slides, notes, posters, and other files linked from the **Talks** section.
- `examples/` — Copy-ready maintenance examples that are not loaded as live website content.
- `docs/` — 中文分模块维护教程及发布检查清单。
- `scripts/update-content-index.mjs` — Validates `data.json` and regenerates the News/Papers file indexes.
- `.github/workflows/content-index.yml` — Runs the index update automatically after relevant files are changed on GitHub.
- `instruction.md` — 中文维护说明，包含新增 News、分享文章、上传论文和修改主页资料的具体步骤。

The generated `news/index.json` and `papers/index.json` files provide a reliable fallback when the public GitHub API is delayed or rate-limited. Do not edit these two index files manually.
  
