# zhihengjin1.github.io

Minimalist **Liquid Glass** academic homepage for **Zhiheng Jin (靳志衡)** — built with zero runtime framework dependencies for instant loading on GitHub Pages, with every section decoupled into structured Markdown files under `content/`.

## Key Highlights
- **Zero-Build & Low Latency**: Pure handcrafted CSS + inline SVG icons + parallel `fetch()` with module-level error isolation (no heavy runtime CSS compiler or third-party icon CDN blocking).
- **Pure White Liquid Glass + Interactive Polyhedron Mesh**: Crystal-transparent glass modules over a mouse-following geometric mesh, with automatic Light/Dark mode and responsive Desktop / Tablet (2-column) / Mobile (vertical stacked) layouts.
- **Markdown-Driven Maintenance (`content/`)**: All 12 modules (`profile`, `news`, `about`, `statement`, `publications`, `opensource`, `skills`, `talks`, `teaching`, `service`, `education`, `experience`) each have their own `<module>.md` and `<module>.example.md`.

## Quick Start (Local Preview)
```bash
# Validate all content Markdown files
python3 scripts/validate_content.py

# Start a local static server (required for fetch() of content/*.md)
python3 -m http.server 8000
# Open http://localhost:8000
```

## Deploying to `zhihengjin1.github.io`
1. Place your real avatar photo at `assets/images/avatar.jpg` (optional — falls back to the `ZJ` monogram if omitted) and your CV PDF at `assets/files/cv.pdf`.
2. Update your exact external URLs in `content/profile/profile.md`, `content/statement/statement.md`, and `content/opensource/opensource.md`.
3. Run `python3 scripts/validate_content.py`, commit, and push to the `main` branch of `zhihengjin1/zhihengjin1.github.io`.

See [`content/MAINTENANCE.md`](content/MAINTENANCE.md) for the complete Chinese/English module maintenance guide.
