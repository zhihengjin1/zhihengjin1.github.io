# 网站维护教程总目录

本目录按页面模块拆分维护教程。日常更新通常只需修改 `data.json`、添加 Markdown，或上传文件；无需修改 `index.html`。

## 按任务选择教程

| 想完成的操作 | 教程 |
| --- | --- |
| 修改姓名、简介、邮箱、研究兴趣和外部链接 | [01-profile.md](01-profile.md) |
| 新增或更新论文，理解筛选规则 | [02-publications.md](02-publications.md) |
| 新增会议报告、Slides、地点和回放 | [03-talks.md](03-talks.md) |
| 新增 News、插图及分享文章链接 | [04-news.md](04-news.md) |
| 更新教育、研究/实习经历和学术服务 | [05-timeline-service.md](05-timeline-service.md) |
| 上传头像、图片、CV、PDF 和 Slides | [06-files-assets.md](06-files-assets.md) |
| 理解 `data.json`、复制模板和检查 JSON | [07-data-json.md](07-data-json.md) |
| 检查 Actions、Pages 部署和常见错误 | [08-publish-checklist.md](08-publish-checklist.md) |
| 调整页面宽度、字体和响应式样式 | [09-style-layout.md](09-style-layout.md) |

## 最常用的文件

- `data.json`：主页资料、论文、Talks、教育、经历和服务的正式数据。
- `examples/data-sections.example.json`：完整、合法且不会被主页加载的基础示例。
- `news/*.md`：每篇 News 的正文。
- `assets/`：头像及 Markdown 图片。
- `papers/`：论文 PDF、论文 Slides。
- `talks/`：报告 Slides、海报、讲稿等。
- `files/`：CV 和其他通用下载文件。

## 三条基本规则

1. 没有真实内容的列表保持 `[]`，不要填写占位经历。
2. 不要手动修改 `news/index.json` 和 `papers/index.json`，它们由 Actions 自动生成。
3. 修改后先看 Actions 是否全部成功，再打开网站强制刷新并测试链接。


