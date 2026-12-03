#!/usr/bin/env python3
"""Validate single-file Markdown modules, metadata enums, and local assets."""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT_FILES = {
    "profile": "content/profile/profile.md",
    "news": "content/news/news.md",
    "about": "content/about/about.md",
    "statement": "content/statement/statement.md",
    "publications": "content/publications/publications.md",
    "opensource": "content/opensource/opensource.md",
    "presentations": "content/presentations/presentations.md",
    "teaching": "content/teaching/teaching.md",
    "service": "content/service/service.md",
    "education": "content/education/education.md",
    "experience": "content/experience/experience.md",
    "contact": "content/contact/contact.md",
}
MULTI_ENTRY_MODULES = {
    "news", "publications", "opensource", "presentations",
    "teaching", "service", "education", "experience",
}
PUB_TYPES = {"Journal", "Conference"}
PUB_STATUSES = {"Submitted", "Under Review", "Major Revision", "Minor Revision", "Accepted", "In Press", "Published"}
PRESENTATION_TYPES = {"Talk", "Poster"}
PLACEHOLDER_MARKERS = ("VIDEO_ID", "BV_ID", "example.com", "presentation-2027-example")
errors = []
seen_pub_ids = set()
seen_presentation_ids = set()
seen_news = set()
counts = {module: 0 for module in CONTENT_FILES}


def frontmatter(text):
    parts = re.split(r"(?m)^---\s*$", text.strip(), maxsplit=2)
    meta = {}
    if len(parts) >= 3:
        for line in parts[1].splitlines():
            if ":" in line:
                key, value = line.split(":", 1)
                meta[key.strip()] = value.strip()
    return meta


def split_entries(text):
    if "<!-- CONTENT START -->" not in text:
        return []
    content = text.split("<!-- CONTENT START -->", 1)[1]
    return [part.strip() for part in content.split("<!-- ITEM -->")[1:] if part.strip()]


def resolve_local(module, value):
    if value.startswith("media/"):
        return os.path.join(ROOT, "content", module, value)
    return os.path.join(ROOT, value)


for module, rel in CONTENT_FILES.items():
    full = os.path.join(ROOT, rel)
    if not os.path.isfile(full):
        errors.append(f"{rel}: required module file is missing")
        continue
    try:
        text = open(full, encoding="utf-8").read()
    except UnicodeDecodeError as exc:
        errors.append(f"{rel}: not UTF-8 ({exc})")
        continue
    if "\ufffd" in text:
        errors.append(f"{rel}: contains a replacement character (encoding problem)")

    docs = split_entries(text) if module in MULTI_ENTRY_MODULES else [text]
    counts[module] = len(docs)
    if module in MULTI_ENTRY_MODULES and not docs and module != "service":
        errors.append(f"{rel}: no entries found below '<!-- CONTENT START -->'")

    for position, doc in enumerate(docs, 1):
        label = f"{rel} item #{position}"
        meta = frontmatter(doc)
        if any(marker in doc for marker in PLACEHOLDER_MARKERS):
            errors.append(f"{label}: contains an example placeholder; replace or remove it")

        for key in ("image", "avatar", "logo"):
            value = meta.get(key, "")
            if value and not value.startswith(("http://", "https://", "data:")) and not os.path.isfile(resolve_local(module, value)):
                errors.append(f"{label}: missing {key}: {value}")

        if module == "publications":
            for key in ("id", "title", "authors", "type", "status", "year"):
                if not meta.get(key): errors.append(f"{label}: missing '{key}'")
            pub_id = meta.get("id", "")
            if pub_id in seen_pub_ids: errors.append(f"{label}: duplicate publication id '{pub_id}'")
            seen_pub_ids.add(pub_id)
            if meta.get("type") not in PUB_TYPES: errors.append(f"{label}: type must be Journal or Conference")
            if meta.get("status") not in PUB_STATUSES: errors.append(f"{label}: unsupported status '{meta.get('status')}'")
            arxiv = meta.get("arxiv_url", "")
            if arxiv and not re.match(r"^https://(www\.)?arxiv\.org/(abs|pdf)/", arxiv): errors.append(f"{label}: invalid arxiv_url")
            paper = meta.get("paper_url", "")
            if paper and not paper.startswith(("http://", "https://")) and not os.path.isfile(resolve_local(module, paper)):
                errors.append(f"{label}: missing paper_url: {paper}")

        if module == "news":
            for key in ("date", "title"):
                if not meta.get(key): errors.append(f"{label}: missing '{key}'")
            fingerprint = (meta.get("date", ""), meta.get("title", "").casefold())
            if fingerprint in seen_news: errors.append(f"{label}: duplicate news date and title")
            seen_news.add(fingerprint)

        if module == "presentations":
            for key in ("id", "type", "title", "event", "location", "date", "date_sort"):
                if not meta.get(key): errors.append(f"{label}: missing '{key}'")
            item_id = meta.get("id", "")
            if item_id in seen_presentation_ids: errors.append(f"{label}: duplicate presentation id '{item_id}'")
            seen_presentation_ids.add(item_id)
            if meta.get("type") not in PRESENTATION_TYPES: errors.append(f"{label}: type must be Talk or Poster")
            if meta.get("date_sort") and not re.match(r"^\d{4}-\d{2}-\d{2}$", meta["date_sort"]): errors.append(f"{label}: date_sort must use YYYY-MM-DD")
            pdf = meta.get("pdf_url", "")
            if pdf and not pdf.startswith(("http://", "https://")) and not os.path.isfile(resolve_local(module, pdf)):
                errors.append(f"{label}: missing pdf_url: {pdf}")
            for picture in [value.strip() for value in meta.get("pictures", "").split(",") if value.strip()]:
                if not picture.startswith(("http://", "https://", "data:")) and not os.path.isfile(resolve_local(module, picture)):
                    errors.append(f"{label}: missing picture: {picture}")
            replay_match = re.search(r"(?ms)^## Replays\s*$\n(.*?)(?=^## |\Z)", doc)
            if replay_match:
                for line in [value.strip() for value in replay_match.group(1).splitlines() if value.strip().startswith("-")]:
                    parts = [value.strip() for value in line[1:].split("|", 1)]
                    if len(parts) != 2 or not parts[0] or not re.match(r"^https://", parts[1]):
                        errors.append(f"{label}: replay must use '- Platform | https://...' format")

if errors:
    print("VALIDATION FAILED")
    for error in errors:
        print(" -", error)
    sys.exit(1)

print(
    "VALIDATION PASSED: "
    + "; ".join(f"{module}={count}" for module, count in counts.items())
)
