#!/usr/bin/env python3
"""Validate all content/<module>/index.json manifests, linked UTF-8 .md files, and local image/figure paths."""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODULES = [
    "profile", "news", "about", "statement", "publications",
    "opensource", "skills", "talks", "teaching", "service",
    "education", "experience"
]

errors = []
total_md = 0
total_img = 0

for mod in MODULES:
    mod_dir = os.path.join(ROOT, "content", mod)
    manifest_path = os.path.join(mod_dir, "index.json")
    example_path = os.path.join(mod_dir, "example.md")

    if not os.path.isfile(manifest_path):
        errors.append(f"Missing manifest: content/{mod}/index.json")
        continue
    if not os.path.isfile(example_path):
        errors.append(f"Missing template: content/{mod}/example.md")

    try:
        manifest = json.loads(open(manifest_path, "r", encoding="utf-8").read())
    except Exception as exc:
        errors.append(f"Invalid JSON in content/{mod}/index.json: {exc}")
        continue

    items = manifest.get("items")
    if not isinstance(items, list):
        errors.append(f"content/{mod}/index.json must contain an 'items' array")
        continue

    for rel in items:
        md_full = os.path.join(ROOT, rel)
        if not os.path.isfile(md_full):
            errors.append(f"Broken link in content/{mod}/index.json -> {rel} does not exist")
            continue
        try:
            text = open(md_full, "r", encoding="utf-8").read()
        except UnicodeDecodeError as exc:
            errors.append(f"UTF-8 encoding error in {rel}: {exc}")
            continue
        if "\ufffd" in text:
            errors.append(f"Replacement character (mojibake) detected in {rel}")

        # Verify local image / avatar / logo paths exist
        for key in ("image", "avatar", "logo"):
            m = re.search(rf"(?m)^{key}:[ \t]*([^\r\n]+)$", text)
            if m:
                val = m.group(1).strip()
                if val and not val.startswith(("http://", "https://", "data:")):
                    img_full = os.path.join(ROOT, val)
                    if not os.path.isfile(img_full):
                        errors.append(f"Missing local image in {rel} ({key}: {val})")
                    else:
                        total_img += 1
        total_md += 1

if errors:
    print("VALIDATION FAILED:")
    for e in errors:
        print("  -", e)
    sys.exit(1)

print(f"ALL {len(MODULES)} MODULE MANIFESTS, {total_md} UTF-8 MARKDOWN FILES & {total_img} LOCAL FIGURES PASSED.")
