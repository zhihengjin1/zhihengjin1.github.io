#!/usr/bin/env python3
"""Validate all Markdown content modules under content/ before pushing to GitHub Pages."""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT_DIR = os.path.join(ROOT, "content")

EXPECTED_MODULES = [
    ("profile", "profile.md", "profile.example.md"),
    ("news", "news.md", "news.example.md"),
    ("about", "about.md", "about.example.md"),
    ("statement", "statement.md", "statement.example.md"),
    ("publications", "publications.md", "publications.example.md"),
    ("opensource", "opensource.md", "opensource.example.md"),
    ("skills", "skills.md", "skills.example.md"),
    ("talks", "talks.md", "talks.example.md"),
    ("teaching", "teaching.md", "teaching.example.md"),
    ("service", "service.md", "service.example.md"),
    ("education", "education.md", "education.example.md"),
    ("experience", "experience.md", "experience.example.md"),
]

errors = []
checked = 0

for mod, md_file, ex_file in EXPECTED_MODULES:
    mod_dir = os.path.join(CONTENT_DIR, mod)
    md_path = os.path.join(mod_dir, md_file)
    ex_path = os.path.join(mod_dir, ex_file)

    if not os.path.isfile(md_path):
        errors.append(f"Missing live file: content/{mod}/{md_file}")
        continue
    if not os.path.isfile(ex_path):
        errors.append(f"Missing example file: content/{mod}/{ex_file}")

    raw = open(md_path, "r", encoding="utf-8").read()
    # Strip HTML comments
    cleaned = re.sub(r"<!--.*?-->", "", raw, flags=re.S).strip()

    # Check balanced frontmatter fences in multi-entry files
    if mod in ("publications", "opensource", "teaching", "education", "experience", "talks", "service") and cleaned:
        entries = [e.strip() for e in re.split(r"(?m)^===\s*$", cleaned) if e.strip()]
        for idx, entry in enumerate(entries, 1):
            if entry.startswith("---"):
                parts = entry.split("---", 2)
                if len(parts) < 3:
                    errors.append(f"content/{mod}/{md_file} entry #{idx}: unclosed '---' frontmatter block")
    elif mod == "profile":
        if not cleaned.startswith("---") or len(cleaned.split("---", 2)) < 3:
            errors.append(f"content/{mod}/{md_file}: missing valid '---' frontmatter block")
    elif mod == "news":
        headings = re.findall(r"(?m)^##\s+(.+)$", cleaned)
        for h in headings:
            if len([p.strip() for p in h.split("|")]) < 3:
                errors.append(f"content/{mod}/{md_file}: heading '{h}' must follow '## YYYY-MM-DD | Tag | Title'")

    checked += 1

if errors:
    print("VALIDATION FAILED:")
    for e in errors:
        print("  -", e)
    sys.exit(1)

print(f"ALL {checked} MODULES PASSED — ready to deploy to GitHub Pages.")
