#!/usr/bin/env python3
"""Validate manifests, Markdown metadata, enums, and local assets."""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODULES = ["profile", "news", "about", "statement", "publications", "opensource", "presentations", "teaching", "service", "education", "experience", "contact"]
PUB_TYPES = {"Journal", "Conference"}
PUB_STATUSES = {"Submitted", "Under Review", "Major Revision", "Minor Revision", "Accepted", "In Press", "Published"}
PRESENTATION_TYPES = {"Talk", "Poster"}
AUTO_DISCOVER_MODULES = {"news", "publications", "opensource", "presentations", "teaching", "service", "education", "experience"}
PLACEHOLDER_MARKERS = ("VIDEO_ID", "BV_ID", "example.com", "presentation-2027-example")
errors, seen_pub_ids, seen_presentation_ids, seen_news = [], set(), set(), set()

def frontmatter(text):
    parts = re.split(r"(?m)^---\s*$", text.strip(), maxsplit=2)
    meta = {}
    if len(parts) >= 3:
        for line in parts[1].splitlines():
            if ":" in line:
                key, value = line.split(":", 1); meta[key.strip()] = value.strip()
    return meta

def discover_markdown(module):
    base = os.path.join(ROOT, "content", module)
    found = []
    for directory, dirnames, filenames in os.walk(base):
        dirnames[:] = sorted(name for name in dirnames if not name.startswith("_"))
        for filename in sorted(filenames):
            if not filename.endswith(".md") or filename in {"example.md", "README.md"}: continue
            rel = os.path.relpath(os.path.join(directory, filename), ROOT).replace(os.sep, "/")
            if "/entries/" in rel or "/items/" in rel: found.append(rel)
    return found

for module in MODULES:
    base = os.path.join(ROOT, "content", module)
    manifest_path = os.path.join(base, "index.json")
    if not os.path.isfile(os.path.join(base, "example.md")): errors.append(f"content/{module}: missing example.md")
    try: manifest = json.load(open(manifest_path, encoding="utf-8"))
    except Exception as exc: errors.append(f"content/{module}/index.json: {exc}"); continue
    if set(manifest) != {"items"} or not isinstance(manifest.get("items"), list):
        errors.append(f"content/{module}/index.json must contain only one 'items' array"); continue
    listed = manifest["items"]
    if len(listed) != len(set(listed)): errors.append(f"content/{module}/index.json: duplicate paths")
    items = list(dict.fromkeys(listed))
    if module in AUTO_DISCOVER_MODULES:
        items.extend(rel for rel in discover_markdown(module) if rel not in items)
    for rel in items:
        if not isinstance(rel, str) or not rel.startswith(f"content/{module}/") or ".." in rel:
            errors.append(f"content/{module}/index.json: unsafe path: {rel}"); continue
        full = os.path.join(ROOT, rel)
        if not os.path.isfile(full): errors.append(f"content/{module}/index.json: missing file: {rel}"); continue
        try: text = open(full, encoding="utf-8").read()
        except UnicodeDecodeError as exc: errors.append(f"{rel}: not UTF-8 ({exc})"); continue
        meta = frontmatter(text)
        if any(marker in text for marker in PLACEHOLDER_MARKERS):
            errors.append(f"{rel}: contains an example placeholder; replace or remove it")
        for key in ("image", "avatar", "logo"):
            val = meta.get(key, "")
            if val and not val.startswith(("http://", "https://", "data:")) and not os.path.isfile(os.path.join(ROOT, val)):
                errors.append(f"{rel}: missing {key}: {val}")
        if module == "publications":
            for key in ("id", "title", "authors", "type", "status", "year"):
                if not meta.get(key): errors.append(f"{rel}: missing '{key}'")
            if meta.get("id") in seen_pub_ids: errors.append(f"{rel}: duplicate publication id '{meta.get('id')}'")
            seen_pub_ids.add(meta.get("id"))
            if meta.get("type") not in PUB_TYPES: errors.append(f"{rel}: type must be Journal or Conference")
            if meta.get("status") not in PUB_STATUSES: errors.append(f"{rel}: unsupported status '{meta.get('status')}'")
            arxiv = meta.get("arxiv_url", "")
            if arxiv and not re.match(r"^https://(www\.)?arxiv\.org/(abs|pdf)/", arxiv): errors.append(f"{rel}: invalid arxiv_url")
        if module == "news":
            for key in ("date", "title"):
                if not meta.get(key): errors.append(f"{rel}: missing '{key}'")
            fingerprint = (meta.get("date", ""), meta.get("title", "").casefold())
            if fingerprint in seen_news: errors.append(f"{rel}: duplicate news date and title")
            seen_news.add(fingerprint)
        if module == "presentations":
            for key in ("id", "type", "title", "event", "location", "date", "date_sort"):
                if not meta.get(key): errors.append(f"{rel}: missing '{key}'")
            if meta.get("id") in seen_presentation_ids: errors.append(f"{rel}: duplicate presentation id '{meta.get('id')}'")
            seen_presentation_ids.add(meta.get("id"))
            if meta.get("type") not in PRESENTATION_TYPES: errors.append(f"{rel}: type must be Talk or Poster")
            if meta.get("date_sort") and not re.match(r"^\d{4}-\d{2}-\d{2}$", meta["date_sort"]): errors.append(f"{rel}: date_sort must use YYYY-MM-DD")
            val = meta.get("pdf_url", "")
            if val and not val.startswith(("http://", "https://")) and not os.path.isfile(os.path.join(ROOT, val)):
                errors.append(f"{rel}: missing pdf_url: {val}")
            for val in [v.strip() for v in meta.get("pictures", "").split(",") if v.strip()]:
                if not val.startswith(("http://", "https://", "data:")) and not os.path.isfile(os.path.join(ROOT, val)):
                    errors.append(f"{rel}: missing picture: {val}")
            replay_match = re.search(r"(?ms)^## Replays\s*$\n(.*?)(?=^## |\Z)", text)
            if replay_match:
                for line in [x.strip() for x in replay_match.group(1).splitlines() if x.strip().startswith("-")]:
                    parts = [x.strip() for x in line[1:].split("|", 1)]
                    if len(parts) != 2 or not parts[0] or not re.match(r"^https://", parts[1]):
                        errors.append(f"{rel}: replay must use '- Platform | https://...' format")

if errors:
    print("VALIDATION FAILED")
    for error in errors: print(" -", error)
    sys.exit(1)
print(f"VALIDATION PASSED: {len(MODULES)} modules; {len(seen_pub_ids)} publications; {len(seen_presentation_ids)} presentations.")
