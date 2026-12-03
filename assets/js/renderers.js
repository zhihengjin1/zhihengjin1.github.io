window.Renderers = (function () {
  const { svg } = window.Icons;
  const { stripComments, escapeHtml, inlineMd, parseFrontmatterBlock, parseHeadingSections, extractCodeBlock } = window.MdParser;

  function monogramSvg(initials) {
    return `<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="${escapeHtml(initials)}">
      <defs><linearGradient id="avGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#0f2544"/><stop offset="100%" stop-color="#1d63dc"/></linearGradient></defs>
      <rect width="120" height="120" fill="url(#avGrad)"/>
      <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.2" stroke-dasharray="4 4"/>
      <ellipse cx="60" cy="60" rx="42" ry="17" fill="none" stroke="rgba(147,197,253,0.42)" stroke-width="1.2" transform="rotate(-24 60 60)"/>
      <circle cx="94" cy="44" r="3" fill="#93c5fd"/>
      <text x="60" y="69" text-anchor="middle" fill="#ffffff" font-family="Lora, Georgia, serif" font-size="36" font-weight="700">${escapeHtml(initials)}</text>
    </svg>`;
  }

  function paperDiagramSvg(type) {
    if (type === 'diffusion-arms') {
      return `<svg viewBox="0 0 260 155" width="100%" height="100%" style="display:block">
        <rect width="260" height="155" fill="rgba(15,37,68,0.03)"/>
        <g stroke="#94a3b8" stroke-opacity="0.18" stroke-width="0.7">
          <line x1="0" y1="38" x2="260" y2="38"/><line x1="0" y1="77" x2="260" y2="77"/><line x1="0" y1="116" x2="260" y2="116"/>
          <line x1="65" y1="0" x2="65" y2="155"/><line x1="130" y1="0" x2="130" y2="155"/><line x1="195" y1="0" x2="195" y2="155"/>
        </g>
        <circle cx="132" cy="78" r="18" fill="#1d63dc" fill-opacity="0.10" stroke="#1d63dc" stroke-dasharray="3 3" stroke-width="1.2"/>
        <path d="M 32 122 C 75 95, 95 40, 140 46 C 175 51, 198 42, 228 34" fill="none" stroke="#60a5fa" stroke-opacity="0.45" stroke-width="1.4" stroke-dasharray="3 2"/>
        <path d="M 32 122 C 80 120, 110 112, 155 104 C 188 98, 208 62, 228 34" fill="none" stroke="#60a5fa" stroke-opacity="0.45" stroke-width="1.4" stroke-dasharray="3 2"/>
        <path d="M 32 122 C 78 86, 102 44, 144 48 C 180 52, 202 44, 228 34" fill="none" stroke="#1d63dc" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M 36 36 C 85 45, 95 106, 145 112 C 185 117, 204 108, 226 118" fill="none" stroke="#0f2544" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="32" cy="122" r="4.5" fill="#1d63dc"/><circle cx="228" cy="34" r="4.5" fill="#1d63dc"/>
        <circle cx="36" cy="36" r="4.5" fill="#0f2544"/><circle cx="226" cy="118" r="4.5" fill="#0f2544"/>
        <text x="14" y="144" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="8.5">DIFFUSION + FLOW MATCHING</text>
      </svg>`;
    }
    if (type === 'payload-mpc') {
      return `<svg viewBox="0 0 260 155" width="100%" height="100%" style="display:block">
        <rect width="260" height="155" fill="rgba(15,37,68,0.03)"/>
        <rect x="22" y="54" width="62" height="36" rx="8" fill="#ffffff" fill-opacity="0.92" stroke="#1d63dc" stroke-width="1.4"/>
        <text x="53" y="70" text-anchor="middle" fill="#0f2544" font-family="Inter, sans-serif" font-size="8.5" font-weight="700">Diffusion</text>
        <text x="53" y="81" text-anchor="middle" fill="#475467" font-family="Inter, sans-serif" font-size="7.5">Prior Init</text>
        <rect x="102" y="54" width="60" height="36" rx="8" fill="#0f2544" stroke="#0f2544" stroke-width="1.4"/>
        <text x="132" y="70" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="8.5" font-weight="700">Payload</text>
        <text x="132" y="81" text-anchor="middle" fill="#93c5fd" font-family="Inter, sans-serif" font-size="7.5">Identifier</text>
        <rect x="180" y="54" width="58" height="36" rx="8" fill="#ffffff" fill-opacity="0.92" stroke="#1d63dc" stroke-width="1.4"/>
        <text x="209" y="70" text-anchor="middle" fill="#0f2544" font-family="Inter, sans-serif" font-size="8.5" font-weight="700">MPC</text>
        <text x="209" y="81" text-anchor="middle" fill="#475467" font-family="Inter, sans-serif" font-size="7.5">Controller</text>
        <path d="M 84 72 L 100 72" stroke="#1d63dc" stroke-width="1.8" fill="none"/><polygon points="98,68 103,72 98,76" fill="#1d63dc"/>
        <path d="M 162 72 L 178 72" stroke="#1d63dc" stroke-width="1.8" fill="none"/><polygon points="176,68 181,72 176,76" fill="#1d63dc"/>
        <path d="M 209 90 L 209 118 L 132 118 L 132 94" stroke="#60a5fa" stroke-width="1.5" stroke-dasharray="4 3" fill="none"/>
        <polygon points="128,96 132,91 136,96" fill="#60a5fa"/>
        <text x="14" y="144" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="8.5">PAYLOAD ID · PREDICTIVE CONTROL</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 260 155" width="100%" height="100%" style="display:block">
      <rect width="260" height="155" fill="rgba(15,37,68,0.04)"/>
      <circle cx="130" cy="77" r="34" fill="none" stroke="#1d63dc" stroke-opacity="0.35" stroke-dasharray="4 4" stroke-width="1.4"/>
      <text x="130" y="81" text-anchor="middle" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="9">RESEARCH FIGURE</text>
    </svg>`;
  }

  function renderProfile(docs) {
    const raw = (docs && docs[0]) || '';
    const { meta, body } = parseFrontmatterBlock(stripComments(raw));
    const sections = parseHeadingSections(body);
    const initials = meta.avatar_initials || 'ZJ';
    const avatarHtml = meta.avatar
      ? `<img src="${escapeHtml(meta.avatar)}" alt="${escapeHtml(meta.name_en || '')}" onerror="this.style.display='none';this.nextElementSibling.style.display='block';"><div style="display:none;width:100%;height:100%">${monogramSvg(initials)}</div>`
      : monogramSvg(initials);

    const linkLines = Object.values(sections).flatMap(block =>
      block.split(/\r?\n/).map(l => l.trim()).filter(l => l.startsWith('-'))
    );
    const linksHtml = linkLines.map(line => {
        const parts = line.replace(/^-\s*/, '').split('|').map(s => s.trim());
        const [label, icon, rawUrl, style, viewer] = parts;
        const isEmail = icon === 'mail' || (rawUrl || '').startsWith('mailto:');
        const isPdfViewer = viewer === 'pdf' || (rawUrl || '').toLowerCase().endsWith('.pdf');
        const href = isPdfViewer ? `cv.html?file=${encodeURIComponent(rawUrl || 'assets/files/cv.pdf')}` : (rawUrl || '#');
        const target = (!isPdfViewer && href.startsWith('http')) ? ' target="_blank" rel="noopener noreferrer"' : '';
        if (isEmail) {
          const email = (rawUrl || '').replace(/^mailto:/i, '').split('?')[0];
          return `<button type="button" class="social-pill apple-spring" data-copy-email="${escapeHtml(email)}">${svg(icon || 'mail', 12)}<span>${escapeHtml(label || '')}</span></button>`;
        }
        return `<a href="${escapeHtml(href)}"${target} class="social-pill apple-spring">${svg(icon || 'link', 12)}<span>${escapeHtml(label || '')}</span></a>`;
      }).join('');

    document.getElementById('profile-root').innerHTML = `
      <div class="avatar-frame apple-spring"><div class="avatar-inner">${avatarHtml}</div></div>
      <h1 class="profile-name">
        <span>${escapeHtml(meta.name_en || 'Zhiheng Jin')}</span>
        ${meta.name_zh ? `<span class="profile-name-zh">${escapeHtml(meta.name_zh)}</span>` : ''}
      </h1>
      <div class="profile-meta">
        ${meta.role ? `<p class="profile-role">${escapeHtml(meta.role)}</p>` : ''}
        ${meta.major ? `<p class="profile-major">${escapeHtml(meta.major)}</p>` : ''}
        ${meta.affiliation ? `<p class="profile-affil">${escapeHtml(meta.affiliation)}</p>` : ''}
      </div>
      <div class="profile-links profile-link-flow">${linksHtml}</div>
    `;
    if (meta.footer_copyright) {
      document.getElementById('footer-copy').textContent = meta.footer_copyright;
    }
  }

  function renderContact(docs) {
    const raw = (docs && docs[0]) || '';
    const cleaned = stripComments(raw).trim();
    const sections = parseHeadingSections(cleaned);
    const firstHeading = cleaned.search(/^##\s+/m);
    const preamble = (firstHeading >= 0 ? cleaned.slice(0, firstHeading) : cleaned).trim();
    const intro = (sections.Intro || preamble || 'For research inquiries and collaboration, please write by email.').trim();
    const email = (sections.Email || '').trim().replace(/^mailto:/i, '');
    const addressSource = (sections.Address || '').trim();
    const addressFields = {};
    addressSource.split(/\r?\n/).forEach(line => {
      if (!line.includes('|') || /^\s*\|?\s*[-:]+/.test(line)) return;
      const cells = line.split('|').map(cell => cell.trim()).filter(Boolean);
      if (cells.length < 2 || /^field$/i.test(cells[0])) return;
      const key = cells[0].toLowerCase();
      if (['building', 'facility', 'city', 'country'].includes(key)) addressFields[key] = cells.slice(1).join(' | ');
    });
    const hasStructuredAddress = Object.keys(addressFields).length > 0;
    const address = hasStructuredAddress
      ? [
          [addressFields.building, addressFields.facility].filter(Boolean).join('  '),
          [addressFields.city, addressFields.country].filter(Boolean).join('  ')
        ].filter(Boolean)
      : addressSource.split(/\r?\n/).map(line => line.trim()).filter(Boolean);

    document.getElementById('contact-root').innerHTML = `
      <div class="contact-grid">
        <div class="contact-message">${inlineMd(intro)}</div>
        <div class="contact-address-line">${address[0] ? escapeHtml(address[0]) : '<span class="contact-empty">To be added</span>'}</div>
        <section class="contact-block contact-email-block" aria-label="Email address">
          ${email ? `<button type="button" class="contact-email apple-spring" data-copy-email="${escapeHtml(email)}">${svg('mail', 16)}<strong>${escapeHtml(email)}</strong></button>` : '<span class="contact-empty">To be added</span>'}
        </section>
        <div class="contact-address-line">${address[1] ? escapeHtml(address[1]) : ''}</div>
      </div>
    `;
  }

  function renderPresentations(docs) {
    function normalizeImageUrl(src) {
      const value = String(src || '').trim();
      const match = value.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^?#]+)(?:[?#].*)?$/i);
      return match ? `https://raw.githubusercontent.com/${match[1]}/${match[2]}/${match[3]}` : value;
    }
    const entries = (docs || []).map(r => parseFrontmatterBlock(stripComments(r)))
      .sort((a, b) => String(b.meta.date_sort || '').localeCompare(String(a.meta.date_sort || '')));
    const root = document.getElementById('presentations-root');
    const bar = document.getElementById('presentation-category-bar');
    const countEl = document.getElementById('presentations-count');
    const counts = {
      All: entries.length,
      Talk: entries.filter(e => e.meta.type === 'Talk').length,
      Poster: entries.filter(e => e.meta.type === 'Poster').length
    };
    let active = 'All';

    function renderBar() {
      bar.innerHTML = ['All', 'Talk', 'Poster'].map(type => {
        const label = type === 'Talk' ? 'Talks' : type === 'Poster' ? 'Posters' : 'All';
        return `<button type="button" class="filter-btn${active === type ? ' active' : ''}" data-presentation-type="${type}" aria-pressed="${active === type}">${label} (${counts[type]})</button>`;
      }).join('');
      bar.querySelectorAll('[data-presentation-type]').forEach(btn => btn.addEventListener('click', () => {
        active = btn.dataset.presentationType;
        renderBar();
        renderList();
      }));
    }

    function renderList() {
      const visible = active === 'All' ? entries : entries.filter(e => e.meta.type === active);
      if (countEl) countEl.textContent = `Showing ${visible.length} of ${entries.length}`;
      if (!visible.length) {
        root.innerHTML = `<div class="liquid-card empty-card">${entries.length ? `No ${active.toLowerCase()} presentations yet.` : 'Talks and posters will appear here.'}</div>`;
        return;
      }
      root.innerHTML = `<div class="card-stack presentation-stack">${visible.map(e => {
        const m = e.meta;
        const pictures = String(m.pictures || '').split(',').map(x => x.trim()).filter(Boolean);
        const sections = parseHeadingSections(e.body || '');
        const summary = (sections.Summary || (Object.keys(sections).length ? '' : e.body) || '').trim();
        const replayLines = (sections.Replays || '').split(/\r?\n/).map(line => line.trim()).filter(line => line.startsWith('-'));
        const replays = replayLines.map(line => {
          const parts = line.replace(/^-\s*/, '').split('|').map(x => x.trim());
          return { label: parts.shift() || 'Replay', url: parts.join('|').trim() };
        }).filter(item => item.url);
        if (!replays.length && m.video_url) replays.push({ label: m.video_label || 'Video', url: m.video_url });
        const details = [m.role, m.event, m.event_short ? `(${m.event_short})` : '', m.location, m.date].filter(Boolean);
        const pdf = m.pdf_url ? `<a class="action-pill" href="${escapeHtml(m.pdf_url)}" target="_blank" rel="noopener noreferrer">${svg('file-text', 13)}PDF</a>` : '';
        const replay = replays.length ? `<details class="replay-island">
          <summary class="action-pill replay-trigger">${svg('maximize-2', 13)}<span>Replay</span><span class="replay-count">${replays.length}</span></summary>
          <div class="replay-menu">${replays.map(item => {
            const key = item.label.toLowerCase();
            const platform = key.includes('youtube') ? 'youtube' : key.includes('bilibili') || key.includes('哔哩') ? 'bilibili' : key.includes('drive') || key.includes('cloud') || key.includes('网盘') ? 'cloud' : 'other';
            const icon = platform === 'youtube' ? 'youtube' : platform === 'bilibili' ? 'bilibili' : 'link';
            return `<a class="replay-option replay-${platform}" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${svg(icon, 15)}<span>${escapeHtml(item.label)}</span>${svg('arrow-up-right', 12)}</a>`;
          }).join('')}</div>
        </details>` : '';
        const gallery = pictures.length ? `<div class="presentation-gallery">${pictures.map((src, i) => {
          const imageSrc = normalizeImageUrl(src);
          const viewer = `image.html?src=${encodeURIComponent(imageSrc)}&title=${encodeURIComponent(`${m.title || 'Presentation'} — picture ${i + 1}`)}`;
          return `<a href="${escapeHtml(viewer)}" aria-label="Enlarge presentation picture ${i + 1}"><img src="${escapeHtml(imageSrc)}" alt="${escapeHtml(m.title || 'Presentation')} — picture ${i + 1}" loading="lazy"><span class="gallery-zoom">${svg('maximize-2', 14)}</span></a>`;
        }).join('')}</div>` : '';
        return `<article class="liquid-card apple-spring entry-card presentation-card">
          <div class="entry-head">
            <div class="presentation-heading"><span class="badge-blue">${escapeHtml(m.type || '')}</span><h3 class="entry-title">${escapeHtml(m.title || '')}</h3></div>
            ${m.date_sort ? `<span class="period-pill${String(m.highlight).toLowerCase() === 'true' ? ' highlight' : ''}">${escapeHtml(m.date_sort.slice(0, 4))}</span>` : ''}
          </div>
          <p class="presentation-meta">${details.map(escapeHtml).join(' · ')}</p>
          ${summary ? `<p class="entry-desc presentation-summary">${inlineMd(summary)}</p>` : ''}
          ${pdf || replay ? `<div class="pub-actions presentation-actions">${pdf}${replay}</div>` : ''}
          ${gallery}
        </article>`;
      }).join('')}</div>`;
      root.querySelectorAll('.replay-island').forEach(island => island.addEventListener('toggle', () => {
        if (!island.open) return;
        root.querySelectorAll('.replay-island[open]').forEach(other => { if (other !== island) other.open = false; });
      }));
      root.querySelectorAll('.presentation-gallery a').forEach(link => link.addEventListener('click', () => {
        root.querySelectorAll('.presentation-gallery img.is-transitioning').forEach(img => img.classList.remove('is-transitioning'));
        const image = link.querySelector('img');
        if (image) image.classList.add('is-transitioning');
      }));
    }

    renderBar();
    renderList();
  }

  function parseNewsDocs(docs) {
    return (docs || []).map((raw, idx) => {
      const { meta, body } = parseFrontmatterBlock(stripComments(raw));
      return {
        id: `news-${idx + 1}`,
        date: meta.date || '',
        tag: meta.tag || 'Update',
        title: meta.title || '',
        detail: body || ''
      };
    }).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  function renderAbout(docs, onTagClick) {
    const raw = (docs && docs[0]) || '';
    const sections = parseHeadingSections(raw);
    const bioParas = (sections.Bio || '').split(/\r?\n\s*\r?\n/).filter(Boolean)
      .map(p => `<p>${inlineMd(p.trim())}</p>`).join('');
    const interests = (sections.Interests || '').split(/\r?\n/)
      .map(l => l.trim()).filter(l => l.startsWith('-'))
      .map((l, i) => {
        const tag = l.replace(/^-\s*/, '').trim();
        return `<button type="button" class="research-tag elastic-tag interest-pill" style="--i:${i}" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`;
      }).join('');

    const root = document.getElementById('about-root');
    root.innerHTML = `<div class="prose-stack">${bioParas}</div><div class="tag-group" style="margin-top:1.15rem">${interests}</div>`;
    root.querySelectorAll('.research-tag').forEach(btn => {
      btn.addEventListener('click', () => onTagClick(btn, btn.getAttribute('data-tag')));
    });
  }

  function renderStatement(docs) {
    const raw = (docs && docs[0]) || '';
    const sections = parseHeadingSections(raw);
    const introHtml = (sections.Intro || '').split(/\r?\n\s*\r?\n/).filter(Boolean)
      .map(p => `<p>${inlineMd(p.trim())}</p>`).join('');

    const ruleBlocks = (sections.Rules || '').split(/(?=^-\s*if:)/m).map(s => s.trim()).filter(Boolean);
    const rulesHtml = ruleBlocks.map(blk => {
      const ifM = blk.match(/^-\s*if:\s*(.+)$/m);
      const thenM = blk.match(/^\s*then:\s*(.+)$/m);
      if (!ifM || !thenM) return '';
      return `<div class="statement-rule"><span class="code-kw">&gt;&gt; if</span><div>${inlineMd(ifM[1].trim())} <span class="code-kw">then</span> ${inlineMd(thenM[1].trim())}</div></div>`;
    }).join('');

    const closingHtml = sections.Closing ? `<p class="statement-closing">${inlineMd(sections.Closing)}</p>` : '';
    document.getElementById('statement-root').innerHTML = `
      <div class="prose-stack">${introHtml}</div>
      ${rulesHtml ? `<div class="statement-box">${rulesHtml}</div>` : ''}
      ${closingHtml}
    `;
  }

  function parsePublicationDocs(docs) {
    return (docs || []).map((raw, idx) => {
      const { meta: m, body } = parseFrontmatterBlock(stripComments(raw));
      const sections = parseHeadingSections(body);
      const keywords = (m.keywords || '').split(',').map(s => s.trim()).filter(Boolean);
      const venueHtml = m.venue_journal
        ? `${escapeHtml(m.venue_prefix || '')} <strong class="pub-journal-bold">${escapeHtml(m.venue_journal)}</strong>`.trim()
        : inlineMd(m.venue_full || '');
      const status = (m.status || '').trim();
      const type = (m.type || m.category || '').trim();
      const acceptedStatuses = ['Accepted', 'In Press', 'Published'];
      const arxivUrl = (m.arxiv_url || '').trim();
      const categories = [];
      if (acceptedStatuses.includes(status) && ['Journal', 'Conference'].includes(type)) categories.push(type);
      if (status === 'Submitted') categories.push('Submitted');
      if (arxivUrl) categories.push('Preprint');
      return {
        id: m.id || `pub-${idx + 1}`,
        title: m.title || '',
        authorsHtml: (m.authors || '').replace(/\*\*([^*]+)\*\*/g, '<span class="author-self">$1</span>'),
        venueShort: m.venue_short || '',
        venueHtml,
        type,
        categories,
        status,
        year: m.year || '',
        keywords,
        diagram: m.diagram || 'generic',
        image: m.image || '',
        paperUrl: m.paper_url || '',
        arxivUrl,
        codeUrl: m.code_url || '',
        abstract: (sections.Abstract || m.abstract || '').trim(),
        bibtex: extractCodeBlock(sections.BibTeX || body)
      };
    });
  }

  function renderOpenSource(docs) {
    const entries = (docs || []).map(r => parseFrontmatterBlock(stripComments(r)));
    const root = document.getElementById('opensource-root');
    if (!entries.length) {
      root.innerHTML = `<div class="liquid-card empty-card">Open-source projects will appear here.</div>`;
      return;
    }
    root.innerHTML = `<div class="list-stack">${entries.map((e, i) => {
      const m = e.meta;
      const url = m.url || '#';
      const target = url.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${escapeHtml(url)}"${target} class="list-row row-split">
        <div style="min-width:0">
          <div class="os-head">
            <h3 class="os-title">${escapeHtml(m.title || '')}</h3>
            ${m.badge ? `<span class="elastic-tag badge-blue" style="--i:${i}">${escapeHtml(m.badge)}</span>` : ''}
            ${m.meta ? `<span class="count-mono" style="font-size:0.69rem">${escapeHtml(m.meta)}</span>` : ''}
          </div>
          <p class="os-desc">${inlineMd(e.body)}</p>
        </div>
        <span class="os-action"><span>${escapeHtml(m.action || 'View')}</span>${svg('arrow-up-right', 13)}</span>
      </a>`;
    }).join('')}</div>`;
  }

  function renderSkills(docs) {
    const entries = (docs || []).map(r => parseFrontmatterBlock(stripComments(r)));
    const countEl = document.getElementById('skills-count');
    if (countEl) countEl.textContent = `(${entries.length})`;
    const root = document.getElementById('skills-root');
    if (!entries.length) {
      root.innerHTML = `<div class="liquid-card empty-card">Open-source Agent Skills will appear here once published.</div>`;
      return;
    }
    root.innerHTML = `<div class="list-stack">${entries.map((e, i) => {
      const m = e.meta;
      const url = m.url || (m.github_repo ? `https://github.com/${m.github_repo}` : '#');
      const target = url.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
      const showStars = String(m.show_stars).toLowerCase() !== 'false' && m.github_repo;
      const badgeImg = showStars
        ? `<img class="gh-stars-badge" src="https://img.shields.io/github/stars/${encodeURIComponent(m.github_repo).replace('%2F','/')}?style=social" alt="GitHub stars" loading="lazy" onerror="this.style.display='none';" />`
        : '';
      return `<div class="list-row agent-skill-row">
        <div class="agent-skill-head">
          <a href="${escapeHtml(url)}"${target} class="agent-skill-link">${escapeHtml(m.name || '')}</a>
          ${badgeImg}
          ${m.tag ? `<span class="elastic-tag badge-blue" style="--i:${i}">${escapeHtml(m.tag)}</span>` : ''}
        </div>
        ${e.body ? `<p class="os-desc">${inlineMd(e.body)}</p>` : ''}
      </div>`;
    }).join('')}</div>`;
  }

  function renderSimpleEntries(docs, rootId, countId, emptyMsg, isTalk) {
    const entries = (docs || []).map(r => parseFrontmatterBlock(stripComments(r)));
    const countEl = document.getElementById(countId);
    if (countEl) countEl.textContent = `(${entries.length})`;
    const root = document.getElementById(rootId);
    if (!entries.length) {
      root.innerHTML = `<div class="liquid-card empty-card">${escapeHtml(emptyMsg)}</div>`;
      return;
    }
    root.innerHTML = `<div class="card-stack">${entries.map(e => {
      const m = e.meta;
      const hi = String(m.highlight).toLowerCase() === 'true';
      const title = isTalk ? m.title : m.role;
      const period = isTalk ? m.date : m.period;
      return `<div class="liquid-card apple-spring entry-card">
        <div class="entry-head">
          <h3 class="entry-title">${escapeHtml(title || '')}</h3>
          ${period ? `<span class="period-pill${hi ? ' highlight' : ''}">${escapeHtml(period)}</span>` : ''}
        </div>
        ${isTalk && m.venue ? `<p class="entry-sub">${escapeHtml(m.venue)}</p>` : ''}
        ${e.body ? `<p class="entry-desc">${inlineMd(e.body)}</p>` : ''}
      </div>`;
    }).join('')}</div>`;
  }

  function renderTimelineCards(docs, rootId, isEdu) {
    const entries = (docs || []).map(r => parseFrontmatterBlock(stripComments(r)));
    const root = document.getElementById(rootId);
    root.innerHTML = `<div class="card-stack">${entries.map(e => {
      const m = e.meta;
      const hi = String(m.highlight).toLowerCase() === 'true';
      const abbr = escapeHtml(m.fallback_abbr || 'ORG');
      const sub = m.fallback_sub ? `<span class="emblem-sub">${escapeHtml(m.fallback_sub)}</span>` : '';
      const emblem = m.logo
        ? `<img src="${escapeHtml(m.logo)}" alt="${abbr}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"><div class="emblem-fallback" style="display:none"><span>${abbr}</span>${sub}</div>`
        : `<div class="emblem-fallback"><span>${abbr}</span>${sub}</div>`;
      const subtitle = isEdu ? m.degree : m.role;
      const bodyLines = (e.body || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const bodyHtml = bodyLines.length
        ? `<div class="entry-desc-lines">${bodyLines.map(l => `<p class="entry-desc">${inlineMd(l)}</p>`).join('')}</div>`
        : '';

      return `<div class="liquid-card apple-spring entry-card">
        <div class="entry-card-row">
          <div class="emblem-box">${emblem}</div>
          <div style="flex:1;min-width:0">
            <div class="entry-head">
              <h3 class="entry-title">${escapeHtml(m.institution || '')}</h3>
              ${m.period ? `<span class="period-pill${hi ? ' highlight' : ''}">${escapeHtml(m.period)}</span>` : ''}
            </div>
            ${subtitle ? `<p class="entry-sub">${escapeHtml(subtitle)}</p>` : ''}
            ${m.location ? `<p class="entry-loc">${escapeHtml(m.location)}</p>` : ''}
            ${bodyHtml}
          </div>
        </div>
      </div>`;
    }).join('')}</div>`;
  }

  return {
    paperDiagramSvg,
    renderProfile,
    renderContact,
    renderPresentations,
    parseNewsDocs,
    renderAbout,
    renderStatement,
    parsePublicationDocs,
    renderOpenSource,
    renderSkills,
    renderSimpleEntries,
    renderTimelineCards
  };
})();
