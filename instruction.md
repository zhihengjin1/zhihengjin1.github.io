# 网站维护说明

本站是 `zhihengjin1/zhihengjin1.github.io` 仓库对应的 GitHub Pages 个人主页。本文件说明各类内容应该修改或上传到哪里。通常不需要修改 `index.html`。

更完整的分模块教程位于 `docs/README.md`。它分别说明 Profile、Publications、Talks、News、Education、Experience、Service、图片与文件上传、`data.json` 语法以及发布检查。本文件保留为日常维护总说明。

## 1. 文件与页面的对应关系

| 内容 | 修改位置 | 说明 |
| --- | --- | --- |
| 姓名、简介、邮箱、研究兴趣、社交链接 | `data.json` → `profile` | 保存后首页自动读取 |
| 论文条目 | `data.json` → `publications` | 标题、作者、状态、摘要、BibTeX 和链接均在这里维护 |
| 会议报告、讲座和技术分享 | `data.json` → `talks` | 按日期自动倒序显示在 Talks 区域 |
| 教育经历 | `data.json` → `education` | 按数组顺序显示 |
| 实习/研究经历 | `data.json` → `experience` | 按数组顺序显示 |
| 教学与学术服务 | `data.json` → `service` | 按分组显示 |
| News 文章 | `news/*.md` | 每篇文章一个 Markdown 文件 |
| 论文 PDF、Slides | `papers/` | 上传后自动列在 Publications 下方 |
| 头像和文章图片 | `assets/` | 当前头像文件为 `assets/avatar.JPG` |
| CV 和通用下载 | `files/` | 当前 CV 链接预留为 `files/cv.pdf` |
| 页面布局与功能 | `index.html` | 只有需要修改样式或功能时才编辑 |
| 各区域填写样例 | `examples/` | 样例不会被网页读取，可复制后再替换内容 |
| 分模块 Markdown 教程 | `docs/` | 从 `docs/README.md` 进入各部分教程 |

## 2. 先从模板复制，不要直接猜字段

仓库中的 `examples/` 是统一维护模板：

- `examples/data-sections.example.json`：包含主页资料、论文、Talks、教育、经历和学术服务的完整字段样例；
- `examples/news-post.example.md`：News 文章模板。

这些文件位于正式数据目录之外，不会被首页加载，也不会成为正式内容。需要新增记录时，只复制对应的一个对象到 `data.json` 的同名数组；某一部分暂时没有真实内容时，保持空数组，例如 `"talks": []`。空数组不会显示占位卡片或虚构内容。

数组中有两项以上时，只在相邻对象之间加入英文逗号；最后一项后面不能有逗号。修改完成后由 Actions 自动检查 JSON 格式。

Publications 顶部筛选分为“录用状态”和“预印本状态”两层：

1. **Journal / Conference / Submitted** 三者互斥：状态为 `Accepted`、`Published` 或 `In Press` 的条目，根据 `type` 进入 Journal 或 Conference；其余尚未接受的条目进入 Submitted。
2. **Preprint** 是独立附加分类：只要填写了 arXiv 链接就会进入 Preprint，因此它可以和 Journal、Conference 或 Submitted 共存。

顶部分类不会改写论文卡片中的真实 `status`。例如，处于审稿阶段且已经上传 arXiv 的论文，卡片仍显示 `Under Review`，并且会同时出现在 Submitted 和 Preprint 筛选中。

每篇论文的年份通过 publication 条目中的 `year` 字段维护，例如 `"year": 2026`。填写后，年份会显示在论文卡片的 `★ Selected` 后方；即使该论文未标记为 Selected，年份也会正常显示在徽标行中。

当前页面正文、导航、标签、论文与时间线等文字已统一提高一级字号；首页姓名标题 `Zhiheng Jin / 靳志衡` 的桌面端和移动端字号保持不变。后续调整样式时请继续保留这一例外。

## 3. 修改主页资料

在 GitHub 中打开 `data.json`，点击铅笔图标编辑。它必须保持为合法 JSON：

- 字符串使用英文双引号；
- 同一组中的项目用逗号分隔；
- 最后一个项目后面不能有逗号；
- 不要删除外层的 `{}` 或数组的 `[]`。

提交后，仓库中的 **Actions → Update content indexes** 会检查 `data.json`。绿色对勾表示格式正确；红色叉号通常表示 JSON 标点有误，点进运行记录即可查看行号。

主页、论文、Talks、教育、经历和服务的字段写法都可以从 `examples/data-sections.example.json` 复制。不要把整个样例文件替换成正式 `data.json`，只复制需要的对象，避免覆盖现有内容。

## 4. 新增 News

在网页端进入 `news/`，选择 **Add file → Create new file**，文件名建议使用：

```text
YYYY-MM-DD-short-title.md
```

复制 `examples/news-post.example.md` 的内容，或使用以下模板：

```markdown
---
title: "Article title"
date: "YYYY-MM-DD"
summary: "A short summary shown in the News list."
---

Write the full article here. Standard Markdown headings, lists, links, images,
blockquotes, inline code and fenced code blocks are supported.
```

提交后，自动流程会更新 `news/index.json`，GitHub Pages 随后重新发布。一般不需要手动修改索引文件。News 按 frontmatter 中的 `date` 倒序显示；同一天的文章再按文件名排序。

### 分享单篇 News

部署完成后，在首页打开该 News，点击弹窗中的 **Copy link**。得到的链接形式为：

```text
https://zhihengjin1.github.io/#news/文件名.md
```

访问者打开该链接时，页面会自动打开对应文章。

## 5. 在 Markdown 中插入本地图片

先把图片上传到 `assets/`，文件名尽量使用英文、数字和短横线，例如 `control-diagram.png`。然后在 News 中写：

```markdown
![Control diagram](/assets/control-diagram.png)
```

图片与文章一起存放在仓库中，GitHub Pages 发布后即可显示。不要使用电脑上的本地路径。

## 6. 新增论文条目、PDF 或 Slides

### 只上传文件并自动列出

把 `.pdf`、`.ppt` 或 `.pptx` 上传到 `papers/`。自动流程会更新 `papers/index.json`，文件随后显示在首页 Publications 下方。

### 把文件关联到某一篇论文

同时在 `data.json` 的对应 publication 中填写：

```json
"links": {
  "arxiv": "https://arxiv.org/abs/xxxx.xxxxx",
  "pdf": "papers/paper-name.pdf",
  "slides": "papers/slides-name.pdf",
  "code": "https://github.com/your-account/your-repository"
}
```

论文状态通过该条目的 `status` 字段填写，例如：

```json
"status": "Submitted"
```

如果已经进入审稿阶段，应填写 `"status": "Under Review"`。它会归入顶部的 Submitted 整体筛选，但论文卡片仍显示 Under Review。

没有的链接保留空字符串即可。`papers/` 可以建立子文件夹，自动索引会递归识别其中的论文和演示文稿。

新增论文前可直接复制 `examples/data-sections.example.json` 中 `publications` 数组里的单个对象。没有正式论文时保持 `"publications": []`，筛选栏和占位卡片会自动隐藏。

论文摘要写入对应条目的 `abstract` 字段，例如 `"abstract": "Official abstract text."`。字段非空时，论文卡片自动出现 **Abstract** 按钮；保持 `"abstract": ""` 时不显示按钮。摘要必须使用正式版本，不要用占位文本发布。

每篇论文的关键词写在 `keywords` 数组中，例如 `"keywords": ["Robot", "Motion Planning"]`。每篇论文只保留少量核心关键词。关键词会以蓝色胶囊固定在卡片右下角，Abstract、BibTeX、PDF 等按钮位于左侧；空间不足时，关键词只在右侧向上换行。它们也会自动成为 Publications 顶部胶囊筛选器的选项；点击筛选胶囊后通过灵动岛式面板选择。相同关键词必须保持完全一致的拼写，才能合并为同一个筛选项。

## 7. 新增 Talks

Talks 用于记录会议报告、受邀讲座、研讨会、Workshop 和其他技术分享。先把 Slides、讲稿、海报等文件上传到 `talks/`，建议使用日期开头的文件名，例如：

```text
talks/2026-11-30-control-seminar-slides.pdf
```

然后在 `data.json` 的 `talks` 数组中增加一项：

```json
{
  "date": "2026-11-30",
  "type": "Conference Talk",
  "title": "Title of the Talk",
  "event": "Conference or Seminar Name",
  "location": "Nanjing, China",
  "description": "A short description of the presentation.",
  "links": {
    "slides": "talks/2026-11-30-control-seminar-slides.pdf",
      "replay": {
        "youtube": "https://www.youtube.com/watch?v=...",
        "bilibili": "https://www.bilibili.com/video/..."
      },
    "event": "https://example.com/event"
  }
}
```

仓库内也提供了可直接复制的 `talks/example.json`。该文件不会被网页读取，因此不会作为正式内容显示。新增第一条记录时，把样例中的对象复制到数组中：

```json
"talks": [
  {
    "date": "2026-11-30",
    "type": "Conference Talk",
    "title": "Title of the Talk",
    "event": "Conference or Seminar Name",
    "location": "Nanjing, China",
    "description": "A short description of the presentation.",
    "links": {
      "slides": "talks/2026-11-30-control-seminar-slides.pdf",
      "replay": {
        "youtube": "",
        "bilibili": ""
      },
      "event": ""
    }
  }
]
```

有多条记录时，在相邻的两个对象之间加英文逗号。没有正式内容时保持 `"talks": []`，页面不会显示占位文字。

页面会显示时间、地点、活动名称，并按 `date` 倒序排列。只有年份时可以使用 `"year": 2026`。`type` 可填写 `Conference Talk`、`Invited Talk`、`Seminar`、`Workshop` 或 `Technical Sharing`。Replay 支持 `youtube` 和 `bilibili` 两个平台；点击 **Replay** 后，平台选择器会从原胶囊中心向上下同时展开，并使用 YouTube 红色播放图标和 Bilibili 浅蓝色电视图标。没有的链接保留空字符串即可；填写后会分别出现 **Slides**、**Replay** 和 **Event** 按钮。

## 8. 教育、经历和学术服务

这三个区域都在 `data.json` 中维护：

- `education`：每项填写时间、学校、地点、学位；导师、论文等放入 `meta`；
- `experience`：每项填写时间、机构、地点、角色；补充链接可放入 `meta`，工作内容放入 `highlights`；
- `service`：先按 `category` 分组，再在 `items` 中添加教学或学术服务记录。

可以从 `examples/data-sections.example.json` 分别复制完整对象。尚无内容的数组保持 `[]`；某个可选字段没有内容时优先使用空数组或空字符串，不要为了保持版式填写无意义的字母或占位经历。

## 9. 上传 CV 或其他下载文件

把 CV 上传为 `files/cv.pdf`，现有主页中的 CV 链接即可生效。其他通用下载文件也可以放在 `files/`，再从 `data.json` 或 Markdown 中添加相对链接。

## 10. 样式与版式维护原则

当前页面保持原有模块顺序和相对布局：顶部导航、About 左文右图、News、Publications、Talks、Education、Experience、Service & Teaching。样式采用较宽正文和“正文衬线字体 + 导航/标签无衬线字体”的组合；首页姓名标题的桌面端 `34px` 和移动端 `28px` 不变。

后续若只调整视觉效果，应优先修改 `index.html` 顶部 CSS 中的 `.container`、字体变量和各文字字号，不要移动 HTML 中的 section 顺序，也不要改变 `.hero-grid` 的左右结构。移动端仍由 `@media (max-width: 768px)` 自动改为上下排列。

## 11. 自动更新与发布检查

每次修改后依次检查：

1. 仓库 **Actions → Update content indexes** 是否为绿色；
2. 仓库 **Actions** 中 GitHub Pages 的部署是否成功；
3. 打开 `https://zhihengjin1.github.io/` 并强制刷新；
4. 新增 News 时，打开文章并测试 **Copy link**；
5. 新增图片、PDF 或 Slides 时，点击对应链接确认可以访问。

如果网页仍显示旧内容，通常是 Pages 部署或浏览器缓存尚未更新。等待一两分钟后强制刷新即可。不要手动编辑 `news/index.json` 或 `papers/index.json`；它们由自动流程根据文件夹实际内容生成。
