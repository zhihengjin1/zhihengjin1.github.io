# 发布检查与常见问题

## 每次修改后的检查顺序

1. 打开仓库 **Actions**。
2. 如果修改了 `data.json`、News 或 papers，确认 **Update content indexes** 成功。
3. 确认 **pages build and deployment** 成功。
4. 打开 `https://zhihengjin1.github.io/` 并强制刷新。
5. 测试本次新增的图片、PDF、Slides、外部链接和 News。
6. 桌面端检查导航和左右布局；手机端检查菜单、正文宽度和图片是否溢出。

## 常见问题

### 网页还是旧内容

Pages 和浏览器缓存可能有延迟。等待一两分钟后强制刷新：macOS 使用 `Command + Shift + R`，Windows 使用 `Ctrl + F5`。

### Actions 中 JSON 检查失败

检查逗号、英文双引号和括号。可以把正式内容与 `examples/data-sections.example.json` 对照。

### News 构建失败

检查 frontmatter 是否由上下两条 `---` 包围，`date` 是否为真实的 `YYYY-MM-DD`。

### 图片或文件打不开

检查路径、文件名大小写和扩展名。仓库相对路径不要以电脑本地目录开头。

### 新 PDF 没有出现在首页

确认文件位于 `papers/`，格式为 `.pdf`、`.ppt` 或 `.pptx`，并等待 **Update content indexes** 更新 `papers/index.json`。

### 不应显示的空项目出现了

删除 `data.json` 中只含空字段的对象。没有内容的区域应使用空数组 `[]`。

