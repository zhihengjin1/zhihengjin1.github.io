# Education、Experience 与 Service

这三部分都维护在 `data.json` 中，并按数组当前顺序显示。

## Education

每项包括：

- `period`：时间；
- `school`：学校；
- `location`：地点；
- `degree`：学位和专业；
- `meta`：导师、毕业论文等补充信息。

`meta` 中的 `label` 是标签，`value` 是内容，`url` 非空时内容会成为链接。

## Experience

每项包括：

- `period`：时间；
- `org`：机构；
- `location`：地点；
- `role`：角色；
- `meta`：导师、项目主页等补充信息；
- `highlights`：工作内容列表。

没有补充信息时使用 `"meta": []`；没有工作描述时使用 `"highlights": []`。不要保留只有一个字母或空内容的对象。

## Academic Service & Teaching

`service` 先按 `category` 分组，例如 `Teaching Experience` 或 `Academic Service`。每组的 `items` 中填写：

- `title`：角色或服务名称；
- `period`：时间；
- `url`：可选链接；
- `detail`：简短说明。

没有确认内容时，可以删除整个空分组或保持 `"service": []`，不要使用 `Ongoing` 作为无内容占位。

## 排序

Education、Experience 和 Service 不会自动按日期排序。需要调整顺序时，移动整个 `{ ... }` 对象，通常把最新内容放在最前面。

