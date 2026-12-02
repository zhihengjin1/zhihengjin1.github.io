window.MdParser = (function () {
  function stripComments(text) {
    return (text || '').replace(/<!--[\s\S]*?-->/g, '').trim();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function inlineMd(text) {
    let s = escapeHtml(text || '');
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
      const safeUrl = url.trim();
      const target = safeUrl.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${safeUrl}"${target}>${label}</a>`;
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return s;
  }

  function parseFrontmatterBlock(raw) {
    const trimmed = raw.trim();
    if (!trimmed.startsWith('---')) {
      return { meta: {}, body: trimmed };
    }
    const parts = trimmed.split(/^---\s*$/m);
    if (parts.length < 3) {
      return { meta: {}, body: trimmed };
    }
    const metaLines = parts[1].trim().split(/\r?\n/);
    const meta = {};
    for (const line of metaLines) {
      const idx = line.indexOf(':');
      if (idx === -1) continue;
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim();
      if (key) meta[key] = val;
    }
    const body = parts.slice(2).join('---').trim();
    return { meta, body };
  }

  function parseMultiEntries(raw) {
    const cleaned = stripComments(raw);
    if (!cleaned) return [];
    return cleaned
      .split(/^===\s*$/m)
      .map(chunk => chunk.trim())
      .filter(Boolean)
      .map(parseFrontmatterBlock);
  }

  function parseHeadingSections(raw) {
    const cleaned = stripComments(raw);
    const sections = {};
    let current = null;
    for (const line of cleaned.split(/\r?\n/)) {
      const m = line.match(/^##\s+(.+)$/);
      if (m) {
        current = m[1].trim();
        sections[current] = [];
      } else if (current !== null) {
        sections[current].push(line);
      }
    }
    const out = {};
    for (const [k, lines] of Object.entries(sections)) {
      out[k] = lines.join('\n').trim();
    }
    return out;
  }

  function extractCodeBlock(body) {
    const m = (body || '').match(/```[a-zA-Z0-9_-]*\r?\n([\s\S]*?)```/);
    return m ? m[1].trim() : '';
  }

  return {
    stripComments,
    escapeHtml,
    inlineMd,
    parseFrontmatterBlock,
    parseMultiEntries,
    parseHeadingSections,
    extractCodeBlock
  };
})();
