# 页面样式与布局维护

页面样式写在根目录 `index.html` 顶部的 `<style>` 中。普通内容更新不需要修改这里。

## 当前必须保留的布局

- 页面模块顺序：About、News、Publications、Talks、Education、Experience、Academic Service & Teaching；
- About 桌面端保持左侧文字、右侧头像；
- 手机端由媒体查询自动改为上下排列；
- 首页姓名桌面端保持 `34px`，手机端保持 `28px`。

## 调整页面宽度

查找：

```css
.container {
  max-width: 1040px;
  margin: 0 auto;
  padding: 0 28px;
}
```

只修改 `max-width` 会调整整体内容宽度；不要通过移动 section 或改写 HTML 顺序实现宽度变化。

## 调整字体

字体集中定义为：

```css
--font-serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif;
--font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, Helvetica, Arial, sans-serif;
```

正文使用 `--font-serif`，导航、标签、日期和按钮使用 `--font-sans`。调整时优先修改变量或对应选择器，不要逐段加入内联样式。

## 手机端

手机布局位于：

```css
@media (max-width: 768px) {
  /* mobile rules */
}
```

修改后至少检查：导航是否切换为菜单、正文是否横向溢出、头像是否过大、筛选按钮是否能换行，以及本地图片是否超出屏幕。

## 安全修改原则

1. 修改前记录原数值；
2. 每次只调整一类属性；
3. 不改变 section 的相对位置；
4. 同时检查亮色和暗色模式；
5. Pages 部署成功后再在桌面和手机浏览器检查。

