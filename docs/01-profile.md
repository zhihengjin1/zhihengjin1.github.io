# Profile：修改首页基本资料

首页姓名、身份、学校、邮箱、简介、研究兴趣、头像和外部链接都来自 `data.json` 的 `profile`。

## 字段说明

| 字段 | 页面作用 | 示例 |
| --- | --- | --- |
| `name` | 英文姓名和浏览器标题 | `"Zhiheng Jin"` |
| `nameZh` | 姓名后的中文名 | `"靳志衡"` |
| `role` | 姓名下方身份 | `"Master student"` |
| `affiliation` | 学校、城市和国家 | `"University, City, Country"` |
| `email` | 邮箱按钮 | `"name@example.com"` |
| `avatar` | 头像相对路径 | `"assets/avatar.JPG"` |
| `bio` | 简介段落数组 | 每个字符串显示一段 |
| `interests` | 研究兴趣标签 | 每个字符串显示一个标签 |
| `links` | GitHub、CV 等按钮 | 链接为空时不显示按钮 |

## 修改步骤

1. 打开仓库根目录的 `data.json`。
2. 点击右上角铅笔图标。
3. 找到最上方的 `"profile": { ... }`。
4. 只修改英文双引号中的文字，不要删除字段名、冒号和逗号。
5. 点击 **Commit changes**，提交到 `main`。

## 增加简介段落

```json
"bio": [
  "First paragraph.",
  "Second paragraph.",
  "New third paragraph."
]
```

相邻段落之间必须有逗号，最后一段后面不能有逗号。

## 增加研究兴趣

```json
"interests": [
  "Control Theory",
  "System Identification",
  "Multi-Agent Systems"
]
```

## 外部链接

可以在 `links` 中使用 `github`、`linkedin`、`youtube`、`x`、`substack`、`zhihu`、`bilibili`、`scholar`、`orcid`、`researchgate` 和 `cv`。没有的链接写成空字符串 `""`，按钮会自动隐藏。

CV 建议固定上传为 `files/cv.pdf`，这样以后替换同名文件即可，不需要再次修改 `data.json`。

