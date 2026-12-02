# Markdown-Driven Academic Website Template

A lightweight, responsive academic website template for GitHub Pages. The project uses plain HTML, CSS, JavaScript, and structured Markdown content without a runtime framework or database.

The visual system includes a Liquid Glass interface, responsive desktop/mobile layouts, publication filtering, automatically collected keyword filters, Markdown-rendered content sections, and lightweight motion with reduced-motion support.

## Maintenance

Routine updates should be made under `content/`. Every module contains:

- `index.json` — a small ordered list of Markdown files displayed by the website;
- `example.md` — a complete field template;
- Markdown content files — the actual information rendered on the page;
- optional `media/` folders — images, diagrams, PDFs, and other files belonging to one topic.

After editing content, run:

```bash
python3 scripts/build_content.py
```

The command validates manifests, field values, paths, UTF-8 encoding, publication metadata, and local media before rebuilding `assets/data/bundle.js`. It also writes content-derived versions for the bundle, CSS, and JavaScript into `index.html`, preventing stale mixed-version pages while retaining fast browser caching.

See [`content/MAINTENANCE.md`](content/MAINTENANCE.md) for the complete Chinese/English maintenance guide, allowed publication values, folder conventions, examples, and the pre-publish checklist.

## Project structure

```text
├── index.html
├── assets/                  # Styles, scripts, generated bundle, shared files
├── content/                 # Markdown-first content maintenance
│   ├── <module>/index.json
│   ├── <module>/example.md
│   └── <module>/items/...   # Topic content and local media
├── scripts/                 # Validation and bundle generation
└── .github/workflows/       # Automatic content build
```

## Reuse

This template may be used, copied, adapted, and redistributed for personal, academic, or organizational websites. Replace the content and media with your own material, retain the included license notice, and review all links before publishing.

Released under the [MIT License](LICENSE).
