# News：发布 Markdown 文章

每篇 News 是 `news/` 中独立的 Markdown 文件。文章会按日期倒序出现在首页，可用于动态、研究记录和文章分享。

## 网页端新增步骤

1. 进入仓库的 `news/` 文件夹。
2. 点击 **Add file → Create new file**。
3. 文件名填写 `YYYY-MM-DD-short-title.md`。
4. 复制 `examples/news-post.example.md`，修改标题、日期、摘要和正文。
5. 点击 **Commit changes**。

## 必需的开头

```markdown
---
title: "Article title"
date: "2026-11-30"
summary: "A short summary shown in the News list."
---
```

日期必须是真实的 `YYYY-MM-DD`，不要把 `YYYY-MM-DD` 原样提交，否则 Pages 构建可能失败。

## 正文写法

````markdown
## Heading

Normal paragraph with a [link](https://example.com/).

- Item one
- Item two

> A quotation.

```python
print("code block")
```
````

## 插入本地图片

先上传 `assets/control-diagram.png`，然后写：

```markdown
![Control diagram](/assets/control-diagram.png)
```

路径以 `/assets/` 开头，不能使用电脑本地路径。

## 分享单篇文章

部署成功后在首页打开文章，点击 **Copy link**。链接格式类似：

```text
https://zhihengjin1.github.io/#news/2026-11-30-short-title.md
```

不要手动修改 `news/index.json`。Actions 会根据文件夹内容自动生成索引。

