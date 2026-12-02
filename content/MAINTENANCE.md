# 内容维护手册（Content Maintenance Guide）

本仓库将**网页程序代码**（`index.html`、`assets/`）与**个人展示内容**（`content/`）彻底解耦。
日常更新主页时，**完全不需要碰任何 HTML / CSS / JS 代码**，只需要修改 `content/` 对应模块的 `.md` 文件即可。

## 模块对照表

| 模块 | 正式维护文件（网站读取） | 参考示例模板 | 说明 |
| :--- | :--- | :--- | :--- |
| 侧边栏个人信息 | `content/profile/profile.md` | `content/profile/profile.example.md` | 姓名、身份/专业/学校、头像、社交链接 |
| 动态新闻 | `content/news/news.md` | `content/news/news.example.md` | 侧栏展示最新 2 条，点击弹窗展示全部时间线 |
| 个人简介与兴趣 | `content/about/about.md` | `content/about/about.example.md` | Bio 段落与研究兴趣标签 |
| 研究陈述 | `content/statement/statement.md` | `content/statement/statement.example.md` | 研究观点与 `>> if ... then ...` 引导规则 |
| 论文发表 | `content/publications/publications.md` | `content/publications/publications.example.md` | 论文条目、分类/关键词自动计数与 BibTeX |
| 开源与项目 | `content/opensource/opensource.md` | `content/opensource/opensource.example.md` | 逐行罗列的开源仓库、课件与写作 |
| 技能清单 | `content/skills/skills.md` | `content/skills/skills.example.md` | 逐行分类技能标签 |
| 学术报告 | `content/talks/talks.md` | `content/talks/talks.example.md` | Talks 独立板块（空时自动优雅提示） |
| 教学经历 | `content/teaching/teaching.md` | `content/teaching/teaching.example.md` | Teaching 独立板块 |
| 学术服务 | `content/service/service.md` | `content/service/service.example.md` | Service 独立板块（空时自动优雅提示） |
| 教育背景 | `content/education/education.md` | `content/education/education.example.md` | 含校徽路径与字母自动兜底 |
| 实习与工作 | `content/experience/experience.md` | `content/experience/experience.example.md` | 含机构徽标路径与简称自动兜底 |

## 防错与推送前自检

1. **单模块故障隔离**：每个模块独立异步加载并带有容错捕获，即使某一个 `.md` 文件格式写错，也不会导致整个主页白屏或影响其他模块。
2. **一键格式校验**：推送到 GitHub 前，在仓库根目录运行：
   ```bash
   python3 scripts/validate_content.py
   ```
   若输出 `ALL MODULES PASSED`，即可放心 `git push` 上线。
