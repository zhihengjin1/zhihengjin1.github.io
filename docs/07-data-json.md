# data.json：完整维护规则

`data.json` 是主页结构化内容的唯一正式数据源，包含六个顶层部分：

```json
{
  "profile": {},
  "publications": [],
  "talks": [],
  "education": [],
  "experience": [],
  "service": []
}
```

## 基础模板

完整可复制示例位于：

```text
examples/data-sections.example.json
```

它是合法 JSON，但不会被主页读取。建议只复制所需部分，避免覆盖正式数据。

## JSON 语法

- 字段名和字符串必须使用英文双引号；
- 对象使用 `{}`，数组使用 `[]`；
- 相邻项目之间有逗号；
- 最后一项后面不能有逗号；
- `true`、`false` 和数字不加引号；
- JSON 不支持注释，不要写 `// explanation`。

## 第一条和第二条记录

第一条：

```json
"talks": [
  {
    "title": "First Talk"
  }
]
```

第二条要在两个对象之间加逗号：

```json
"talks": [
  {
    "title": "First Talk"
  },
  {
    "title": "Second Talk"
  }
]
```

## 空内容

- 整个区域没有内容：使用 `[]`；
- 可选文字没有内容：使用 `""`；
- 不要放只含空字段的对象；
- 不要把示例姓名、机构或论文当成真实内容发布。

## 检查

提交后查看 **Actions → Update content indexes**。若失败，通常是少了逗号、多了尾逗号、双引号不成对或括号没有闭合。

