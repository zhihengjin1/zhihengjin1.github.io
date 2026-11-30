# Talks Files

本目录用于存放会议报告、讲座和技术分享相关的 Slides、讲稿、海报及其他附件。

建议文件名以日期开头，例如：

```text
2026-11-30-control-seminar-slides.pdf
```

上传文件后，在根目录 `data.json` 的 `talks` 数组中填写对应的相对路径，例如：

```json
"slides": "talks/2026-11-30-control-seminar-slides.pdf"
```

完整填写样例见 [`example.json`](example.json)。它只是模板，不会显示在网站上。需要新增 Talk 时，把其中 `{ ... }` 的一整项复制到根目录 `data.json` 的 `"talks": []` 中。
