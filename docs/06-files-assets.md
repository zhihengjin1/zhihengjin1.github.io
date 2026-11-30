# 文件、图片、PDF 与 Slides

## 文件夹用途

| 文件夹 | 用途 |
| --- | --- |
| `assets/` | 头像、News 插图和网页图片 |
| `files/` | CV、通用附件和下载文件 |
| `papers/` | 论文 PDF 与论文 Slides |
| `talks/` | 报告 Slides、海报、讲稿和其他分享附件 |

## 命名建议

- 使用英文、数字、短横线；
- 避免空格、中文括号和特殊符号；
- 文件名区分大小写；
- Slides 建议加入日期或论文短名。

示例：

```text
assets/multi-agent-architecture.png
files/cv.pdf
papers/2026-diffusion-planning.pdf
talks/2026-11-30-control-seminar-slides.pdf
```

## GitHub 网页上传

进入目标文件夹，选择 **Add file → Upload files**，拖入文件并提交。GitHub 网页通常不适合上传超过 25 MB 的文件；较大文件应使用本地 Git，特别大的长期文件可考虑 Git LFS 或外部存储链接。

## 替换文件

上传同名文件并提交，即可保持原链接不变。例如更新 CV 时继续使用 `files/cv.pdf`。

## 删除或重命名

删除或改名后，必须同步修改 `data.json` 或 Markdown 中引用它的路径，否则按钮或图片会失效。

