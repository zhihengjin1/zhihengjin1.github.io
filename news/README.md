# News & Updates

Upload or create a `.md` file in this directory to publish a new update on the homepage. The GitHub Action updates `index.json` automatically; do not edit the index by hand.

## File Format

Name your file with a date prefix (e.g., `YYYY-MM-DD-title.md`) and include YAML frontmatter at the top:

```markdown
---
title: "Your News Title"
date: "YYYY-MM-DD"
summary: "A brief one-sentence summary of the update."
---

Write your full news content here in standard Markdown.
```

Images can be stored in `assets/` and inserted with an absolute site path such as:

```markdown
![Description](/assets/example.png)
```

After deployment, open the News item and use **Copy link** to obtain its direct share link. More detailed instructions are available in the root `instruction.md`.
