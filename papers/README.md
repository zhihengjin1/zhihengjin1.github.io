# Papers

This directory stores paper PDFs and preprint files.

After uploading `.pdf`, `.ppt`, or `.pptx` files to this folder, a clickable list will automatically appear below **Publications** on the homepage. The generated `index.json` is maintained automatically.

## Configuring `data.json`

You can also link each publication entry in `data.json` to its arXiv page and local PDF path:

```json
{
  "title": "Your Paper Title",
  "links": {
    "arxiv": "https://arxiv.org/abs/xxxx.xxxxx",
    "pdf": "papers/xxx.pdf",
    "slides": "",
    "code": ""
  }
}
```
