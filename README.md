# zhihengjin1.github.io

Minimalist **Liquid Glass** academic homepage for **Zhiheng Jin (靳志衡)** — built with zero runtime framework dependencies for instant loading on GitHub Pages, with every section decoupled into structured Markdown files under `content/`.

## Key Highlights
- **Low Latency**: Pure CSS, inline SVG icons, and a generated static content bundle; no runtime framework or third-party icon CDN.
- **Pure White Liquid Glass + Interactive Polyhedron Mesh**: Crystal-transparent glass modules over a mouse-following geometric mesh, with automatic Light/Dark mode and responsive Desktop / Tablet (2-column) / Mobile (vertical stacked) layouts.
- **Markdown-Driven Maintenance (`content/`)**: All 12 modules have a small `index.json` manifest, an `example.md`, and Markdown content. Publications, education, and experience keep each topic and its media together.

## Quick Start (Local Preview)
```bash
# Validate content and rebuild assets/data/bundle.js
python3 scripts/build_content.py

# Start a local static server
python3 -m http.server 8000
# Open http://localhost:8000
```

## Deploying to `zhihengjin1.github.io`
1. Keep the existing avatar or replace the file referenced by `content/profile/profile.md`; put the CV at `assets/files/cv.pdf`.
2. Update Markdown under `content/` and register new items in the matching `index.json`.
3. Run `python3 scripts/build_content.py`, commit, and push to the `main` branch.

See [`content/MAINTENANCE.md`](content/MAINTENANCE.md) for the complete Chinese/English module maintenance guide.
