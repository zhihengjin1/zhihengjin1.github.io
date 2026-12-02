# 个人学术主页完整维护说明书（Maintenance Guide）

本仓库将**前端展示代码**（`index.html`、`cv.html`、`assets/`）与**个人内容数据**（`content/`）完全解耦。日常更新主页时，**无需修改任何 HTML、CSS 或 JavaScript 代码**，只需在 `content/` 对应模块文件夹内用 Markdown 编写内容，并把文件路径登记到该模块的 `index.json` 即可。

---

## 一、整体架构与标准更新流程

### 1. 目录结构说明

```text
zhihengjin1.github.io/
├── index.html                    # 主页入口（标题固定为 Zhiheng Jin）
├── cv.html                       # CV 专属 PDF 全屏阅读页（支持本地 PDF 与 GitHub 链接自动转直链）
├── assets/
│   ├── css/styles.css            # Liquid Glass 样式与响应式布局
│   ├── js/                       # 解析器、渲染器与多面体背景脚本（日常无需修改）
│   ├── images/                   # 存放头像 (avatar.jpg)、校徽/机构徽标、论文配图
│   └── files/                    # 存放简历 PDF (cv.pdf)
├── scripts/
│   └── validate_content.py       # 推送前一键校验脚本（检查 JSON、路径与 UTF-8 编码）
└── content/                      # 【日常唯一需要维护的文件夹】
    ├── MAINTENANCE.md            # 本维护说明书
    ├── profile/                  # 左侧个人信息与社交链接（含 media/ 头像文件夹）
    ├── news/                     # 新闻动态（侧栏显示最新 2 条，弹窗显示全部时间线）
    ├── about/                    # 个人简介与研究兴趣标签
    ├── statement/                # 研究陈述与 >> if ... then ... 引导块
    ├── publications/             # 论文发表（含 figures/ 论文配图文件夹与 entries/ 条目）
    ├── opensource/               # 开源项目、课件与写作（逐行列表）
    ├── skills/                   # 技能清单（逐行分类标签）
    ├── talks/                    # 学术报告（独立板块）
    ├── teaching/                 # 教学经历（独立板块）
    ├── service/                  # 学术服务（独立板块）
    ├── education/                # 教育背景（含 logos/ 校徽文件夹与字母兜底）
    └── experience/               # 实习与工作经历（含机构徽标与简称兜底）
```

### 2. 新增 / 修改 / 隐藏内容的 3 步标准流程

1. **写内容**：进入对应模块目录（例如 `content/publications/`），参考同目录下的 `example.md`，在 `entries/` 下新建一个 `.md` 文件（**务必以 UTF-8 编码保存**）。
2. **贴链接到 JSON**：打开该模块的 `index.json`，把新 `.md` 文件的相对路径贴入 `"items"` 数组中想要展示的位置（**数组顺序即网页显示顺序**）：
   ```json
   {
     "items": [
       "content/publications/entries/2027-new-paper.md",
       "content/publications/entries/2026-multi-arm-diffusion.md",
       "content/publications/entries/2026-payload-identification.md"
     ]
   }
   ```
3. **校验并推送**：在仓库根目录运行自检脚本，确认通过后推送到 GitHub：
   ```bash
   python3 scripts/build_content.py
   git add .
   git commit -m "update: add new paper"
   git push
   ```

> **快捷维护技巧**：
> - **临时隐藏某条内容**：直接从对应 `index.json` 的 `"items"` 中删掉那一行路径，无需删除原 `.md` 文件。
> - **调整展示顺序**：直接上下调换 `index.json` 中的路径顺序即可（如把最新新闻或置顶论文移到第一行）。
> - **单模块故障隔离**：每个模块通过 `Promise.allSettled` 独立加载与容错渲染，单个 `.md` 出错不会导致全站崩溃。

---

## 二、通用编写规范与防乱码说明

1. **Frontmatter 头部语法**：多条目模块的 `.md` 文件顶部使用 `---` 包裹键值对：
   - 键名与冒号紧贴，冒号后保留一个英文空格，例如：`status: Under Review`。
   - 可选字段留空时直接写 `image:` 即可，不要填 `null` 或 `""`。
2. **正文支持的行内 Markdown 语法**：
   - 加粗：`**文字**`
   - 斜体：`*文字*`
   - 超链接：`[显示文字](https://example.com)`（以 `http` 开头的链接会自动在新标签页打开）
3. **彻底防止中文乱码**：
   - 所有 `.json` 与 `.md` 文件请统一使用 **UTF-8** 编码保存（VS Code 右下角可确认编码为 `UTF-8`）。
   - 前端读取时已强制使用 `TextDecoder('utf-8')` 解码并自动剥离 UTF-8 BOM，避免因服务器响应头缺失导致乱码。
   - `scripts/validate_content.py` 会自动扫描所有链接到的 `.md` 文件是否存在非 UTF-8 字节或乱码替换符（``）。

---

## 三、全部 12 个模块字段字典（事无巨细版）

---

### 模块 1：`profile`（左侧个人信息、头像与社交按钮）

- **索引文件**：`content/profile/index.json`（指向 `content/profile/profile.md`）
- **模板文件**：`content/profile/example.md`

#### Frontmatter 字段表

| 字段名 | 是否必填 | 说明与可选值 | 示例 |
| :--- | :---: | :--- | :--- |
| `name_en` | 必填 | 英文名（侧边栏主显示） | `Zhiheng Jin` |
| `name_zh` | 选填 | 中文名（紧跟英文名同行显示，留空则隐藏） | `靳志衡` |
| `role` | 选填 | 第一行身份（蓝色高亮） | `Master Student` |
| `major` | 选填 | 第二行专业 | `Control Science and Engineering` |
| `affiliation` | 选填 | 第三行学校/机构 | `Nanjing University of Aeronautics and Astronautics (NUAA)` |
| `avatar` | 选填 | 头像图片路径（统一存放于 `content/profile/media/`，默认已内置 `avatar.svg`，直接替换为你的 `avatar.jpg` 即可） | `content/profile/media/avatar.svg` |
| `avatar_initials` | 选填 | 头像兜底字母（默认 `ZJ`） | `ZJ` |
| `footer_copyright` | 选填 | 页脚版权信息 | `© 2026 Zhiheng Jin · Built on GitHub Pages` |

#### 社交与 CV 按钮行（`## Row 1` / `## Row 2` / `## Row 3`）

每个 `## Row N` 代表一行居中排列的按钮组，单行按钮语法为：
```markdown
- 按钮文字 | 图标名 | 链接地址 | 样式（可选） | 预览模式（可选）
```

| 参数位 | 可选值与说明 |
| :--- | :--- |
| **图标名** | 内置零延迟 SVG 图标，可选：`mail`、`github`、`linkedin`、`youtube`、`globe`、`book-open`、`file-text`、`link` |
| **样式** | 填 `primary` 显示深海蓝实心高亮胶囊（如 `CV`）；留空为透明 Liquid Glass 胶囊 |
| **预览模式** | 填 `pdf`（或链接以 `.pdf` 结尾）时，点击会直接跳入站内 `cv.html` 全屏 PDF 展示页；即使填的是 GitHub `blob` 链接，也会自动转为直链内嵌预览而不跳进 GitHub 代码页 |

---

### 模块 2：`news`（新闻动态与面中面时间线弹窗）

- **索引文件**：`content/news/index.json`（按时间倒序把最新文件放最上面）
- **条目目录**：`content/news/entries/*.md`
- **模板文件**：`content/news/example.md`
- **展示逻辑**：左侧栏自动只展示 `index.json` 中前 **2 条**；点击任意一条或 `Timeline` 按钮，居中放大弹出全部时间线与详细说明。

| 字段名 | 是否必填 | 说明与推荐可选值 | 示例 |
| :--- | :---: | :--- | :--- |
| `date` | 必填 | 日期字符串，推荐 `YYYY-MM-DD` 或 `YYYY-MM` | `2027-01-25` |
| `tag` | 选填 | 右侧灰底分类小标签，推荐值：`Paper`、`Internship`、`Milestone`、`Award`、`Talk`、`Release`、`Service`（也支持任意自定义短词） | `Internship` |
| `title` | 必填 | 新闻标题（侧栏与弹窗均展示） | `I finished my internship in JITRI` |
| 正文区域 | 选填 | 仅在点击展开“面中面”时间线弹窗后显示的详细说明，支持加粗/斜体/链接 | `Concluded my research internship at...` |

---

### 模块 3：`about`（个人简介与研究兴趣）

- **索引文件**：`content/about/index.json`（指向 `content/about/about.md`）
- **模板文件**：`content/about/example.md`

| 章节标题 | 写法说明 | 交互特性 |
| :--- | :--- | :--- |
| `## Bio` | 直接写自然段，空一行分段，支持 `**加粗**`、`*斜体*`、`[链接](URL)` | 纯阅读展示 |
| `## Interests` | 每行 `- 标签名` | 带入场延迟与轻柔弹性波浪动效；**如果某个标签与论文里的 `keywords` 完全同名（例如 `Robot`），点击该标签会自动筛选论文并平滑滚动至 `Publications` 板块** |

---

### 模块 4：`statement`（研究陈述与 `>> if ... then ...` 引导块）

- **索引文件**：`content/statement/index.json`（指向 `content/statement/statement.md`）
- **模板文件**：`content/statement/example.md`

| 章节标题 | 写法说明 |
| :--- | :--- |
| `## Intro` | 研究理念段落，空一行分段 |
| `## Rules` | 严格采用两行一组格式：<br>`- if: 条件前半句`<br>`  then: 结果后半句，可放 [外链 ↗](https://...)` |
| `## Closing` | 底部斜体合作邀请语（可选） |

---

### 模块 5：`publications`（论文发表 — 核心字段全解）

- **索引文件**：`content/publications/index.json`
- **条目目录**：`content/publications/entries/*.md`
- **模板文件**：`content/publications/example.md`

| 字段名 | 是否必填 | 可选值与渲染规则 | 示例 |
| :--- | :---: | :--- | :--- |
| `id` | 必填 | 唯一英文标识（不可重复，用于控制 BibTeX 展开与复制） | `pub-1` |
| `title` | 必填 | 论文完整标题 | `Scalable Multi-Arm Trajectory Planning...` |
| `authors` | 必填 | 作者列表；**用 `**你的名字**` 包裹会自动加粗并带蓝色下划线** | `**Zhiheng Jin**, Dan Yu` |
| `venue_short` | 选填 | 左侧配图左上角深蓝色角标简称 | `PIMechE Part I` / `CTT` / `ICRA 2027` |
| `venue_prefix` | 选填 | 投稿/发表状态前缀（浅灰斜体），常用：`Submitted to`、`Accepted to`、`Published in`、`Preprint on`、`To appear in` | `Submitted to` |
| `venue_journal` | 必填 | **期刊或会议全称（自动加粗突出显示以区别于前缀）** | `PIMechE Part I: Journal of Systems and Control Engineering` |
| `category` | 必填 | **严格影响顶部分类筛选按钮与括号计数**，必须填写以下 3 个值之一：<br>- `Journal`（计入 `Journal (N)`）<br>- `Conference`（计入 `Conference (N)`）<br>- `Preprint`（计入 `Preprint (N)`） | `Journal` |
| `status` | 选填 | 论文状态徽章（浅灰胶囊），推荐标准值：<br>- `Under Review`（审稿中）<br>- `Major Revision` / `Minor Revision`（大修/小修）<br>- `Accepted`（已录用）<br>- `Published`（已正式发表）<br>- `In Press`（待刊）<br>- `Preprint`（预印本）<br>*(该字段为纯展示徽章，也可填其他自定义英文状态)* | `Under Review` |
| `submitted` | 选填 | **布尔值：`true` 或 `false`**。<br>设为 `true` 时，该论文会被计入顶部 `Submitted (N)` 筛选标签；录用/发表后改为 `false` 即可 | `true` |
| `year` | 必填 | 年份（等宽字体胶囊） | `2026` |
| `keywords` | 选填 | 主题关键词，多个词用**英文逗号 `,`** 分隔。所有论文的关键词会自动汇总到右上角**灵动岛**中并自动统计数量 | `Robot, Motion Planning` |
| `diagram` | 选填 | 未放自定义图片时使用的内置矢量示意图，可选值：<br>- `diffusion-arms`（多臂扩散轨迹示意图）<br>- `payload-mpc`（负载辨识与预测控制框图）<br>- `generic`（通用科研占位框图） | `diffusion-arms` |
| `image` | 选填 | **论文配图路径（统一存放于 `content/publications/figures/`，支持 `.png` / `.jpg` / `.svg` / `.webp`）**。目前两篇论文已内置矢量图文件，日后直接替换为你的真实论文架构图即可 | `content/publications/figures/2026-multi-arm-diffusion.svg` |
| `paper_url` | 选填 | 论文原文 / arXiv / DOI 链接；填写后自动出现 `Paper` 按钮，留空不显示 | *(可留空)* |
| `code_url` | 选填 | 论文代码仓库链接；填写后自动出现 `Code` 按钮，留空不显示 | *(可留空)* |
| 正文 `## Abstract` | 选填 | 论文摘要；填写后自动显示 `Abstract` 胶囊按钮，点击后在**整张论文卡片下方全宽灵动岛平滑展开** | 见 `example.md` |
| 正文 `## BibTeX` | 选填 | 用 ```` ```bibtex ... ``` ```` 代码块包裹；点击后在**整张论文卡片下方全宽灵动岛平滑展开**并支持一键复制 | 见 `example.md` |

---

### 模块 6：`opensource`（开源项目、课件与技术写作）

- **索引文件**：`content/opensource/index.json`
- **条目目录**：`content/opensource/entries/*.md`
- **模板文件**：`content/opensource/example.md`
- **排版样式**：上下逐行列表（无方块边框），整行可点击跳转。

| 字段名 | 是否必填 | 说明与推荐可选值 | 示例 |
| :--- | :---: | :--- | :--- |
| `title` | 必填 | 项目或专栏名称 | `Control Theory Agent` |
| `badge` | 选填 | 蓝色分类小标签，推荐值：`Master's Research`、`AI Agent`、`Open Source`、`Package`、`Courseware`、`Writing`、`Dataset` | `AI Agent` |
| `meta` | 选填 | 等宽字体短元信息（如语言、平台或方向） | `Robotics · Trajectory` |
| `action` | 选填 | 右侧蓝色跳转文字，推荐值：`Repository`、`Explore`、`Materials`、`Read`、`Demo`、`Docs`（留空默认 `View`） | `Repository` |
| `url` | 必填 | 点击跳转的目标链接 | `https://github.com/zhihengjin1` |
| 正文区域 | 必填 | 一句话项目简介 | `Experimental project integrating AI agents...` |

---

### 模块 7：`skills`（AI Agent Skills — 借鉴 liranmao.github.io 写法）

- **索引文件**：`content/skills/index.json`（当前暂未公开 Skill，默认 `"items": []`，页面自动显示 `(0)` 与待发布提示）
- **条目目录**：`content/skills/entries/*.md`（已内置完整示范文件 `entries/_demo-control-skill.example.md`）
- **模板文件**：`content/skills/example.md`

#### 字段表

| 字段名 | 是否必填 | 说明与可选值 | 示例 |
| :--- | :---: | :--- | :--- |
| `name` | 必填 | Skill 仓库名（渲染为第一行蓝色主超链接入口） | `control-theory-agent-skill` |
| `github_repo` | 选填 | GitHub 仓库路径（`用户名/仓库名`），填写后自动在名称右侧渲染实时 GitHub Stars 双段徽章 | `zjin73/control-theory-agent-skill` |
| `url` | 选填 | 点击名称跳转的链接（留空时自动拼接 `https://github.com/<github_repo>`） | `https://github.com/zjin73/control-theory-agent-skill` |
| `tag` | 选填 | 可选蓝色小标签（如 `Agent Skill` / `Control · Agent` / `Claude Code`） | `Agent Skill` |
| `show_stars` | 选填 | `true`（默认，显示实时 GitHub Stars 徽章）或 `false`（隐藏徽章） | `true` |
| 正文区域 | 必填 | 第二行单句英文功能描述（严格控制在 1–2 行内，句末带英文句号） | `Turns transfer functions into verified stability reports...` |

#### 推荐写法公式（借鉴 `liranmao.github.io` 的高转化表达）

- **结构**：`第三人称一般现在时强动词` + `核心输入` + `自动化处理动作` + `最终产出物` + 句号。
- **高频起手动词**：`Turns... into...`、`Automates...`、`Generates...`、`Discovers...`、`Provides...`、`Extracts...`。
- **结合你研究方向的示范写法**：
  - `Automates dynamical system modeling, stability analysis, and controller prototyping directly inside AI coding agents.`
  - `Turns transfer functions or state-space equations into verified stability reports, root-locus plots, and ready-to-run simulation scripts.`
- **上线步骤**：当你以后在 `https://github.com/zjin73` 公开第一个 Agent Skill 后，复制 `content/skills/example.md` 到 `content/skills/entries/你的skill名.md`，把路径贴进 `content/skills/index.json` 并推送，网页就会自动渲染蓝色链接、实时 Stars 徽章与一句话说明。

---

### 模块 8：`talks`（学术报告 — 位于 `Teaching` 之前）

- **索引文件**：`content/talks/index.json`（暂无数据时保持 `"items": []`，页面自动显示 `(0)` 与待更新提示）
- **模板文件**：`content/talks/example.md`

| 字段名 | 是否必填 | 说明与可选值 | 示例 |
| :--- | :---: | :--- | :--- |
| `title` | 必填 | 报告题目 | `Invited Talk on Multi-Arm Trajectory Planning` |
| `date` | 选填 | 报告时间 | `2026-11` |
| `venue` | 选填 | 报告地点 / 会议 / 研讨会名称 | `Control & Robotics Seminar, NUAA` |
| `highlight` | 选填 | `true`（时间胶囊高亮蓝色）或 `false`（灰色） | `true` |
| 正文区域 | 选填 | 一句话摘要 | `Brief overview of the talk.` |

---

### 模块 9：`teaching`（教学经历）

- **索引文件**：`content/teaching/index.json`
- **条目目录**：`content/teaching/entries/*.md`
- **模板文件**：`content/teaching/example.md`

| 字段名 | 是否必填 | 说明与可选值 | 示例 |
| :--- | :---: | :--- | :--- |
| `role` | 必填 | 助教/授课身份与课程名 | `Teaching Assistant · Automatic Control Theory` |
| `period` | 选填 | 授课学期 | `2025 Fall, 2026 Fall` |
| `highlight` | 选填 | `true`（蓝底高亮）或 `false`（灰底） | `true` |
| 正文区域 | 选填 | 课程涵盖知识点或助教职责 | `Transfer Functions, Time-Domain Analysis...` |

---

### 模块 10：`service`（学术服务 — 位于 `Teaching` 之后）

- **索引文件**：`content/service/index.json`（暂无数据时保持 `"items": []`）
- **模板文件**：`content/service/example.md`
- **字段表**：与 `teaching` 完全一致（`role`、`period`、`highlight`、`正文`）。

---

### 模块 11：`education`（教育背景）

- **索引文件**：`content/education/index.json`
- **条目目录**：`content/education/entries/*.md`
- **模板文件**：`content/education/example.md`

| 字段名 | 是否必填 | 说明与可选值 | 示例 |
| :--- | :---: | :--- | :--- |
| `institution` | 必填 | 学校全称 | `Nanjing University of Aeronautics and Astronautics (NUAA)` |
| `degree` | 必填 | 学位与专业 | `Master of Engineering in Control Science and Engineering` |
| `period` | 选填 | 就读时间 | `Sept 2024 – Present` |
| `location` | 选填 | 城市与国家 | `Nanjing, China` |
| `highlight` | 选填 | `true`（在读/最新经历蓝色高亮）或 `false` | `true` |
| `logo` | 选填 | 校徽 URL 或本地路径（**推荐下载存为 `assets/images/nuaa.png` 以获得最低延迟与离线稳定性**） | `assets/images/nuaa.png` |
| `fallback_abbr` | 选填 | 校徽留空或加载失败时显示的字母徽章 | `NUAA` |
| 正文区域 | 选填 | 导师、毕业论文、奖学金等补充信息（会自动以 `·` 拼接在 `location` 后方） | `Supervisor: Lecturer Dan Yu` |

---

### 模块 12：`experience`（实习与工作经历）

- **索引文件**：`content/experience/index.json`
- **条目目录**：`content/experience/entries/*.md`
- **模板文件**：`content/experience/example.md`

| 字段名 | 是否必填 | 说明与可选值 | 示例 |
| :--- | :---: | :--- | :--- |
| `institution` | 必填 | 机构或公司名称 | `Jiangsu Industrial Technology Research Institute (JITRI)` |
| `role` | 必填 | 职位头衔 | `Research Intern` |
| `period` | 选填 | 起止时间 | `Oct 2025 – Jan 2027` |
| `location` | 选填 | 工作地点 | `Taixing, China` |
| `highlight` | 选填 | `true` 或 `false` | `true` |
| `logo` | 选填 | 机构 Logo 图片路径或 URL；若无图直接留空 | *(可留空)* |
| `fallback_abbr` | 选填 | 无图时的简称主文字 | `LGARI` |
| `fallback_sub` | 选填 | 无图时的简称第二行小字（可留空） | `AVIA` |
| 正文区域 | 选填 | 工作简述（留空则不占多余空行） | *(可留空)* |

---

## 四、本地调试与常见问题排查（FAQ）

1. **为什么在本地直接双击 `index.html` 内容加载不出来？**
   - 浏览器安全策略会拦截 `file://` 协议下的 `fetch()` 请求。本地预览请务必在仓库根目录运行：
     ```bash
     python3 -m http.server 8000
     ```
     然后在浏览器访问 `http://localhost:8000`（部署到 GitHub Pages 后为正常 `https://`，无需任何额外配置）。
2. **点击 `CV` 提示 PDF 未找到怎么办？**
   - 请确认你的简历已放入 `assets/files/cv.pdf`（文件名区分大小写）；如果你把 PDF 放在其他仓库，也可以直接在 `content/profile/profile.md` 里填它的完整 URL，并在行尾保留 `| pdf`，`cv.html` 会自动内嵌渲染。
3. **推送后页面没有立刻更新？**
   - GitHub Pages 构建通常需要 30–60 秒；推送后按 `Cmd+Shift+R`（Mac）或 `Ctrl+F5`（Windows）强制刷新浏览器缓存即可。
4. **运行 `validate_content.py` 报错怎么看？**
   - `Invalid JSON`：检查 `index.json` 是否漏了逗号、多了尾随逗号（JSON 最后一项后面不能有逗号）或引号未闭合。
   - `Broken link`：`index.json` 里写的路径与实际文件名不一致（注意大小写与 `.md` 后缀）。
   - `UTF-8 encoding error / mojibake`：用编辑器将对应 `.md` 文件另存为 `UTF-8` 编码即可。
