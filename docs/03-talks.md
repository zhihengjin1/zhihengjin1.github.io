# Talks：维护报告、分享与 Slides

Talks 用于会议报告、受邀讲座、Seminar、Workshop 和技术分享。信息写在 `data.json` 的 `talks` 数组，相关文件放在 `talks/`。

## 推荐流程

1. 先上传 Slides，例如 `talks/2026-11-30-control-seminar-slides.pdf`。
2. 从 `examples/data-sections.example.json` 复制 talk 对象。
3. 粘贴到 `data.json` 的 `talks` 数组。
4. 填写日期、类型、题目、活动、地点和链接。
5. 提交后检查 Slides、Replay 和 Event 按钮。

## 字段说明

| 字段 | 说明 |
| --- | --- |
| `date` | 推荐 `YYYY-MM-DD`，页面按此倒序排列 |
| `year` | 只有年份时可代替 `date` |
| `type` | 如 `Conference Talk`、`Invited Talk`、`Seminar`、`Workshop` |
| `title` | 报告题目 |
| `event` | 会议、学校或研讨会名称 |
| `location` | 城市、国家或 `Online` |
| `description` | 简短说明；没有可写空字符串 |
| `links.slides` | 本地 Slides 或外部链接 |
| `links.replay` | 回放链接 |
| `links.event` | 活动主页 |

只有填写的链接才会显示按钮。没有 Talks 时保持 `"talks": []`，页面只保留 Talks 标题，不显示虚构样例或占位文字。

