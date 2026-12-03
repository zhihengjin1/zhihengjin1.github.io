# Website Maintenance / 网站维护

The website uses **one Markdown file per module**. No `index.json`, `items/`, or `entries/` maintenance is required.

网站采用**每个模块一个 Markdown 文件**的结构，不再需要维护 `index.json`、`items/` 或 `entries/`。

## 1. Core rule / 核心规则

For a multi-entry module, open its Markdown file and insert the new entry directly below:

```md
<!-- CONTENT START -->
```

Each entry begins with:

```md
<!-- ITEM -->
```

Always add the newest entry at the top, immediately below `CONTENT START`. Do not edit the generated `assets/data/bundle.js` manually.

多条目模块的新内容始终添加在 `CONTENT START` 下方、已有内容上方。每条内容用 `ITEM` 标记开始。不要手动修改自动生成的 `bundle.js`。

## 2. Files / 文件位置

| Module | File | Local media |
|---|---|---|
| Profile | `content/profile/profile.md` | `assets/` |
| About | `content/about/about.md` | — |
| Statement | `content/statement/statement.md` | — |
| News | `content/news/news.md` | `content/news/media/` |
| Publications | `content/publications/publications.md` | `content/publications/media/` |
| Presentations | `content/presentations/presentations.md` | `content/presentations/media/` |
| Education | `content/education/education.md` | `content/education/media/` |
| Experience | `content/experience/experience.md` | `content/experience/media/` |
| Teaching | `content/teaching/teaching.md` | `content/teaching/media/` |
| Service | `content/service/service.md` | `content/service/media/` |
| Open Source | `content/opensource/opensource.md` | `content/opensource/media/` |
| Contact | `content/contact/contact.md` | — |

## 3. Normal update workflow / 日常更新流程

1. Open the module Markdown file on GitHub.
2. Copy one complete existing `ITEM` block or the template at the top.
3. Paste it immediately below `CONTENT START`.
4. Replace every field with the new information.
5. If needed, upload files into that module's sibling `media/` folder.
6. Reference local files as `media/filename.ext`.
7. Commit the Markdown and media files.
8. GitHub Actions validates, rebuilds, cache-busts, and publishes automatically.

1. 在 GitHub 网页中打开对应模块的 Markdown。
2. 复制一整段已有 `ITEM`，或使用文件顶部的模板。
3. 粘贴到 `CONTENT START` 的正下方。
4. 替换所有字段。
5. 如需图片或 PDF，上传到该模块同级的 `media/` 文件夹。
6. 在 Markdown 中写 `media/文件名.扩展名`。
7. 提交 Markdown 和媒体文件。
8. GitHub Actions 会自动校验、生成数据、刷新缓存并发布。

## 4. Publication fields / 论文可用字段

```md
<!-- ITEM -->
---
id: unique-paper-id
title: Paper Title
authors: **Zhiheng Jin**, Coauthor
venue_short: RA-L
venue_prefix: Submitted to
venue_journal: IEEE Robotics and Automation Letters
type: Journal
status: Submitted
year: 2026
keywords: Robot, Motion Planning
image: media/figure.svg
paper_url: media/paper.pdf
arxiv_url:
code_url:
---

## Abstract
Abstract text.

## BibTeX
```bibtex
@article{...}
```
```

Allowed `type` values:

- `Journal`
- `Conference`

Allowed `status` values:

- `Submitted`
- `Under Review`
- `Major Revision`
- `Minor Revision`
- `Accepted`
- `In Press`
- `Published`

`keywords` accepts a comma-separated list. The keyword pills and filter island are generated automatically. `arxiv_url` may coexist with any status and automatically adds the Preprint category.

`keywords` 使用英文逗号分隔，关键词胶囊和筛选器会自动生成。只要填写 `arxiv_url`，无论论文处于何种状态，都同时进入 Preprint 分类。

## 5. News / 动态

```md
<!-- ITEM -->
---
date: YYYY-MM-DD
tag: Paper
title: Short headline
---
Detailed text.
```

News is sorted by `date` from newest to oldest, regardless of accidental file order. Still add new entries at the top for easier maintenance.

News 会依据 `date` 自动倒序；即使如此，仍建议始终在文件顶部添加，方便手动查看。

## 6. Presentations / 报告与海报

```md
<!-- ITEM -->
---
id: unique-event-id
type: Talk
title: Presentation Title
role: Invited Talk
event: Full Event Name
event_short: Short Name
location: City, Country
date: Month DD–DD, YYYY
date_sort: YYYY-MM-DD
highlight: false
pdf_url: media/slides.pdf
pictures: media/photo-01.jpg, media/photo-02.jpg
---

## Summary
Optional description.

## Replays
- YouTube | https://youtube.com/...
- Bilibili | https://bilibili.com/...
- Cloud Drive | https://...
```

Allowed `type`: `Talk` or `Poster`. `pdf_url`, `pictures`, `Summary`, and `Replays` are optional. Local pictures open in the full-screen gallery; clicking outside or the close button exits.

`type` 只能填写 `Talk` 或 `Poster`。PDF、图片、简介和回放链接均可省略。

## 7. Other list modules / 其他列表模块

Education, Experience, Teaching, Service, and Open Source use the same rule: one `ITEM` block per entry, newest entry at the top. Copy a working block and change only its values.

Education、Experience、Teaching、Service 和 Open Source 都遵循同一规则：一条内容对应一个 `ITEM`，新内容放在最上方。

## 8. Profile and contact / 个人信息与联系

- Edit `content/profile/profile.md` for the name, role, affiliation, avatar, and profile links.
- Edit `content/contact/contact.md` for the contact sentence, email, and address.
- Edit `content/about/about.md` and `content/statement/statement.md` directly; they do not use `ITEM` markers.

- 姓名、身份、头像和个人链接：修改 `profile.md`。
- 联系说明、邮箱和地址：修改 `contact.md`。
- About 与 Statement 直接修改正文，不使用 `ITEM`。

## 9. Validation and recovery / 校验与排错

The build intentionally stops before publishing malformed content. The Actions log names the module and item number, for example:

```text
content/publications/publications.md item #1: missing 'title'
```

Common causes:

| Problem | Fix |
|---|---|
| New entry does not appear | Confirm it is below `CONTENT START` and begins with `ITEM` |
| Local image/PDF is missing | Upload it to the same module's `media/` folder and use `media/name.ext` |
| Publication is rejected | Check `type`, `status`, unique `id`, and required fields |
| Presentation is rejected | Check `type`, `date_sort`, unique `id`, and media paths |
| Old content appears after refresh | Wait for both Actions jobs to finish; cache versions update automatically |

自动构建会在错误内容上线前停止，并直接报告“模块文件 + 第几条内容”。修正后再次提交即可，不需要修改程序文件。

## 10. Before committing / 提交前检查

- [ ] New entry is immediately below `CONTENT START`.
- [ ] Entry begins with `<!-- ITEM -->`.
- [ ] No template placeholders remain.
- [ ] IDs are unique.
- [ ] Dates use the required format.
- [ ] Local files exist in the sibling `media/` folder.
- [ ] Keywords use English commas.

- [ ] 新内容位于 `CONTENT START` 正下方。
- [ ] 内容以 `ITEM` 标记开始。
- [ ] 未保留示例占位符。
- [ ] ID 不重复。
- [ ] 日期格式正确。
- [ ] 本地文件位于同模块 `media/` 文件夹。
- [ ] 关键词使用英文逗号。
