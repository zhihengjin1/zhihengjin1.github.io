# Publications：维护论文与筛选

论文正式信息写在 `data.json` 的 `publications` 数组；论文 PDF 和 Slides 可以放在 `papers/`。

## 新增论文

1. 打开 `examples/data-sections.example.json`。
2. 复制 `publications` 数组中的一个完整对象。
3. 打开 `data.json`，粘贴到 `publications` 数组内。
4. 替换所有示例字段。
5. 如果已有论文，在两个论文对象之间加入英文逗号。

## 主要字段

| 字段 | 写法 | 作用 |
| --- | --- | --- |
| `id` | 唯一英文短名 | 控制摘要和 BibTeX 展开，不能与其他论文重复 |
| `type` | `journal` 或 `conference` | 录用后决定进入 Journal 或 Conference |
| `status` | `Submitted`、`Under Review`、`Accepted`、`Published`、`In Press` | 卡片显示真实状态 |
| `selected` | `true` / `false` | 是否显示 `★ Selected` |
| `year` | 四位数字 | 显示年份标签 |
| `venueShort` | 期刊/会议简称 | 卡片标签 |
| `venueFull` | 完整投稿或出版信息 | 卡片正文 |
| `title` | 论文题目 | 论文标题 |
| `authors` | 作者数组 | 本人姓名会自动加粗并加下划线 |
| `keywords` | 关键词数组 | 与论文操作按钮同一行靠右显示，并生成顶部关键词下拉筛选 |
| `abstract` | 摘要；可为空 | 非空时出现 Abstract 按钮 |
| `bibtex` | BibTeX 字符串 | BibTeX 按钮内容 |
| `links` | arXiv、PDF、Slides、Code | 非空时出现对应按钮 |

## 添加 Abstract

把正式英文摘要粘贴到论文对象的 `abstract` 字段：

```json
"abstract": "Paste the official abstract here."
```

只要该字段不是空字符串，论文卡片就会自动出现 **Abstract** 按钮，点击后在当前卡片下方展开。请使用论文的正式摘要，不要根据题目临时编写。摘要中如有英文双引号，需要写成 `\"`；普通逗号、句号和括号可以直接使用。

## 添加 Keywords

每篇论文使用数组维护关键词：

```json
"keywords": [
  "System Identification",
  "Multi-Agent Systems",
  "Diffusion Models"
]
```

关键词会在论文卡片底部与 Abstract、BibTeX、PDF 等按钮位于同一行：操作按钮靠左，关键词区域固定靠右下角。空间不足时，关键词只在右侧区域内部换行，并向上增加行数，不会移动到左侧按钮之前。关键词会自动汇总到 Publications 顶部的胶囊筛选器；点击胶囊后，选项面板以原胶囊中心为锚点向上下同时展开，选择关键词后自动收起并筛选论文。每篇论文建议只保留少量核心关键词，不要把摘要涉及的所有术语都列出。不同论文涉及同一方向时应统一拼写和大小写。

## 筛选规则

- `Accepted`、`Published` 或 `In Press`：根据 `type` 进入 Journal 或 Conference。
- 其他状态，包括 `Submitted` 和 `Under Review`：进入 Submitted。
- 只要 `links.arxiv` 非空：同时进入 Preprint。
- 因此 Preprint 可以与 Journal、Conference 或 Submitted 共存。

## 本地文件链接

```json
"links": {
  "arxiv": "https://arxiv.org/abs/xxxx.xxxxx",
  "pdf": "papers/paper-name.pdf",
  "slides": "papers/paper-slides.pdf",
  "code": "https://github.com/account/repository"
}
```

文件名区分大小写。建议只使用英文、数字和短横线。

## 只上传文件

如果 PDF 或 Slides 暂时不对应某一条论文，可以直接上传到 `papers/`。Actions 会递归更新 `papers/index.json`，文件随后列在 Publications 下方。

没有正式论文时保持：

```json
"publications": []
```

页面会自动隐藏筛选控件和占位卡片。

