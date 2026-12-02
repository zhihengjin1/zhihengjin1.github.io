# Website Maintenance Guide / 网站维护手册

日常维护只改 `content/`。每个模块都有 `index.json`（展示清单）和 `example.md`（字段模板）。网页优先读取构建后的 `assets/data/bundle.js`，因此修改后必须运行构建命令。JSON 只负责列出 Markdown 路径，正文和字段都写在 Markdown 中，可最大限度减少 JSON 标点错误。

For routine updates, edit only `content/`. Every module contains an `index.json` manifest and an `example.md` template. JSON only lists Markdown paths; all real content stays in Markdown.

## Standard workflow / 标准流程

1. 复制对应模块的 `example.md` 到一个新的主题文件夹。
2. 把图片、PDF 等放进该主题自己的 `media/`。
3. 在模块的 `index.json` 的 `items` 数组中加入 Markdown 路径；顺序就是网页顺序。
4. 在仓库根目录运行：

```bash
python3 scripts/build_content.py
```

5. 看到 `VALIDATION PASSED` 和带版本号的 `BUILT assets/data/bundle.js?v=...` 后再提交。构建脚本会同步更新 `index.html` 中的内容版本，避免刷新后继续读取旧内容；若字段拼错、枚举越界、文件丢失或 JSON 无效，构建会直接失败，不会生成半成品网站。

## Recommended folder pattern / 推荐目录

```text
content/
├── publications/
│   ├── index.json
│   ├── example.md
│   └── items/<paper-slug>/
│       ├── index.md
│       └── media/figure.png
├── presentations/
│   ├── index.json
│   ├── example.md
│   └── items/<presentation-slug>/
│       ├── index.md
│       └── media/             # slides/poster PDF, event photographs
├── education/items/<school-slug>/
│   ├── index.md
│   └── media/                 # logo, thesis PDF, photos
└── experience/items/<job-slug>/
    ├── index.md
    └── media/                 # logo, report PDF, photos
```

不要复用别的主题的 `media/` 路径。删除条目前，先从 `index.json` 移除路径；只想暂时隐藏时，不必删除文件。

## Publication rules / 论文分类规则

每篇论文只写一个 `type`，允许值只有：

- `Journal`
- `Conference`

二者互斥。`type` 是投稿目标类型，不代表已经进入对应筛选。

`status` 允许值只有：

- `Submitted`
- `Under Review`
- `Major Revision`
- `Minor Revision`
- `Accepted`
- `In Press`
- `Published`

网页分类由字段自动推导：

| 条件 | 进入的筛选 |
|---|---|
| `status: Submitted` | `Submitted` |
| `status: Accepted` / `In Press` / `Published` 且 `type: Journal` | `Journal` |
| `status: Accepted` / `In Press` / `Published` 且 `type: Conference` | `Conference` |
| `arxiv_url` 有有效链接 | `Preprint` |

`Preprint` 可与 `Submitted`、`Journal` 或 `Conference` 共存。`Under Review` 和修回状态只显示状态，不计入 `Submitted`，也不提前计入 Journal/Conference。不要再使用旧字段 `category` 或 `submitted`。

必填字段：`id`、`title`、`authors`、`type`、`status`、`year`。常用可选字段：`keywords`（英文逗号分隔，自动生成关键词筛选）、`image`、`paper_url`、`arxiv_url`、`code_url`、`venue_short`、`venue_prefix`、`venue_journal`、`diagram`。摘要放在 `## Abstract`，引用放在 `## BibTeX` 的代码块中。

示例：

~~~~markdown
---
id: my-paper-2027
title: Paper Title
authors: **Zhiheng Jin**, Coauthor
type: Journal
status: Submitted
year: 2027
keywords: Robot, Motion Planning
image: content/publications/items/my-paper-2027/media/figure.png
paper_url:
arxiv_url: https://arxiv.org/abs/0000.00000
code_url:
---

## Abstract
Write the abstract here.

## BibTeX
```bibtex
@article{jin2027example,
  title={Paper Title},
  author={Jin, Zhiheng},
  year={2027}
}
```
~~~~

## Profile links / 左栏链接

`content/profile/profile.md` 中每行格式：

```markdown
- Label | icon | URL | style | viewer
```

图标允许：`mail`、`github`、`linkedin`、`youtube`、`bilibili`、`globe`、`book-open`、`file-text`、`link`。Email 使用 `mailto:`，点击后自动复制并在右下角提示。PDF 的 `viewer` 写 `pdf`。所有按钮使用同一 Liquid Glass 样式，不再设置 CV 高亮。`## Row` 标题只用于整理 Markdown，网页会把所有链接汇总到同一个自由流式容器中，根据文字长度自动组合、换行和缩放。

页面底部 Contact 不再复用这些社交链接。它只读取 `content/contact/contact.md`：`## Intro` 写两栏上方的联系说明，`## Email` 写左栏邮箱，`## Address` 写右栏地址；Address 中每一行会在网页右栏独立换行显示。点击左侧邮箱仍会复制并显示右下角提示。手机端两栏自动上下堆叠。不要把 GitHub、YouTube、LinkedIn 等链接重复写进 Contact。

The bottom contact panel is maintained independently in `content/contact/contact.md`. `## Email` renders in the left column and remains copyable; every non-empty line under `## Address` renders as a separate line in the right column. The two columns stack on mobile. Social and profile links remain in the left profile panel and must not be duplicated in Contact.

## Presentations / 报告与海报

原 `talks` 模块已经替换为 `presentations`。网页自动生成 `All`、`Talks`、`Posters` 三个筛选，并按照 `date_sort` 从新到旧排序。每场活动单独建立：

The former `talks` module has been replaced by `presentations`. The page automatically builds the `All`, `Talks`, and `Posters` filters and sorts entries by `date_sort` in descending order. Store each event in its own folder:

```text
content/presentations/items/<presentation-slug>/
├── index.md
└── media/
    ├── slides.pdf             # 或 poster.pdf
    ├── photo-01.jpg
    └── photo-02.jpg
```

允许字段如下：

| Field | Required | Allowed value / meaning |
|---|---:|---|
| `id` | Yes | Unique English identifier, for example `icra-2027-talk` |
| `type` | Yes | Only `Talk` or `Poster`; controls automatic classification |
| `title` | Yes | Presentation or poster title |
| `role` | No | For example `Invited Talk`, `Oral Presentation`, `Poster Presentation`, `Co-Poster Presentation` |
| `event` | Yes | Full conference, seminar, retreat, or meeting name |
| `event_short` | No | Official abbreviation, such as `ICRA 2027`; omit if none |
| `location` | Yes | City and country/region |
| `date` | Yes | Human-readable display date, for example `May 10–14, 2027` |
| `date_sort` | Yes | Exact `YYYY-MM-DD`; used only for automatic descending order |
| `highlight` | No | `true` or `false` |
| `pdf_url` | No | Local PDF path under the same `media/`, or an HTTPS URL |
| `pictures` | No | Comma-separated local/remote image paths, displayed as a gallery and opened in the separate image viewer |

回放链接不限制平台，也不写在 front matter 中。在正文的 `## Replays` 下，每个平台写一行：

```markdown
## Replays
- YouTube | https://www.youtube.com/watch?v=VIDEO_ID
- Bilibili | https://www.bilibili.com/video/BV_ID
- Cloud Drive | https://example.com/shared-video-link
- Conference Replay | https://conference.example/replay
```

The replay list accepts any HTTPS video or cloud-storage platform. Add one `Platform | URL` line per source under `## Replays`. The page combines all sources into one animated Replay island; visitors expand it and then choose YouTube, Bilibili, a cloud drive, or any other supplied platform. The platform count is unlimited.

Minimal example:

```markdown
---
id: icra-2027-talk
type: Talk
title: Presentation Title
role: Invited Talk
event: IEEE International Conference on Robotics and Automation
event_short: ICRA 2027
location: City, Country
date: May 10–14, 2027
date_sort: 2027-05-10
highlight: false
pdf_url: content/presentations/items/icra-2027-talk/media/slides.pdf
pictures: content/presentations/items/icra-2027-talk/media/photo-01.jpg
---

## Summary
Optional short description.

## Replays
- YouTube | https://www.youtube.com/watch?v=VIDEO_ID
- Bilibili | https://www.bilibili.com/video/BV_ID
- Cloud Drive | https://example.com/shared-video-link
```

将该 Markdown 路径加入 `content/presentations/index.json` 后运行构建命令。`type` 拼错、日期格式错误、回放行格式错误、PDF 或照片路径不存在时，验证会失败，以免发布残缺页面。`content/presentations/items/_example/` 是不会发布的完整目录样板，可以直接复制并改名。

照片会先作为缩略图显示在对应 Presentation 卡片内。点击缩略图后，图片会以 Apple 风格的共享元素动画从原位置展开到 `image.html` 独立大图页；图片默认按屏幕完整显示，再点击图片可进一步放大并滚动查看。点击右上角 `×`、图片外的空白区域或按 `Esc`，会返回原页面和原缩略图位置。无需手工创建图片页面，只需维护 `pictures` 路径。

`pictures` 同时支持：

- 仓库内路径：`content/presentations/items/.../media/photo.jpg`
- 普通 HTTPS 图片直链
- GitHub 图片的 `https://github.com/<owner>/<repo>/blob/<branch>/<path>` 链接；前端会自动转换为 raw 图片地址

如果图片就在当前网站仓库中，优先使用仓库内相对路径，加载更稳定。多个图片路径仍使用英文逗号分隔。

Pictures first appear as thumbnails inside the relevant presentation card. A same-tab shared-element transition expands the selected thumbnail into the `image.html` viewer. Click the image to zoom; click `×`, the surrounding empty area, or press `Esc` to return to the original thumbnail position. Repository-relative paths, HTTPS image URLs, and GitHub `blob` image URLs are supported. Do not create a separate HTML file for each picture.

## Education and experience / 教育与经历

每个学校或经历独立一个主题文件夹。Markdown 头部沿用对应 `example.md`：

- Education: `institution`, `degree`, `period`, `location`, `highlight`, `logo`, `fallback_abbr`, `fallback_sub`
- Experience: `institution`, `role`, `period`, `location`, `highlight`, `logo`, `fallback_abbr`, `fallback_sub`

`logo` 可用网址，也可把图片放在该主题的 `media/` 后填写本地路径。论文、成绩单、报告或照片也放入同一个 `media/`；正文可用 `[Thesis](media path or URL)` 添加链接。现有头像保留为 `assets/avatar.JPG`，SVG 字母头像仍作为加载失败时的备用资源；现有论文图已经迁移到各论文自己的 `media/`。

## Other modules / 其他模块

| Module | Markdown content |
|---|---|
| `news` | `date`, `tag`, `title` + detail body; newest first in `index.json` |
| `about` | `## Bio`, `## Interests`; interest names can trigger matching publication keywords |
| `statement` | `## Intro`, `## Rules`, `## Closing` |
| `opensource` | `title`, `badge`, `meta`, `action`, `url` + description |
| `presentations` | `Talk` / `Poster`; structured event, location, date, PDF, video, and picture fields described above |
| `teaching` / `service` | use each module's `example.md` exactly |

## Page geometry / 页面几何分组

导航只对应四个外层区域：`About Me`、`Research`、`Experience`、`Open Source`。About 与 Statement 归入 About Me；Publications 与 Presentations 归入 Research；Education、Experience、Teaching、Service 归入 Experience。页面底部 Contact 单独读取 `content/contact/contact.md`，不出现在导航栏。

## Images and PDFs / 图片与 PDF

- Recommended images: PNG/JPG/WebP/SVG; keep each image below about 1–2 MB when possible.
- Use repository-relative paths beginning with `content/` or `assets/`.
- Large PDFs can be kept in the topic `media/` folder if GitHub accepts the size; for files over GitHub's normal web upload limit, use Git LFS or an external archival link.
- Never rename or move an asset without updating its Markdown path and rebuilding.

## Pre-publish checklist / 发布前检查

- Run `python3 scripts/build_content.py`.
- Confirm no invalid status/type, duplicate publication ID, broken manifest path, missing image, or UTF-8 error.
- Check desktop and mobile layouts, Email copy toast, category counts, keyword filter, Abstract/BibTeX drawers, and all external links.
