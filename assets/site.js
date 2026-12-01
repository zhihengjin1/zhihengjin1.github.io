const state = {
  data: null,
  news: [],
  pubType: 'all',
  keyword: '',
  keywordOpen: false,
  routeDirection: '',
  toolbarBuilt: false,
  cardObserver: null
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>'"]/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));
const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function route() {
  const name = location.hash.replace('#', '') === 'workspace' ? 'workspace' : 'about';
  const mobile = matchMedia('(max-width: 700px)').matches;
  $$('[data-page]').forEach(el => {
    el.classList.remove('slide-from-right', 'slide-from-left');
    el.hidden = !mobile && el.dataset.page !== name;
    if (!mobile && el.dataset.page === name && state.routeDirection) {
      void el.offsetWidth;
      el.classList.add(state.routeDirection === 'right' ? 'slide-from-right' : 'slide-from-left');
    }
  });
  state.routeDirection = '';
  if (!mobile) {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }
  if (name === 'workspace' || mobile) {
    requestAnimationFrame(() => {
      positionFilterIndicator(false);
      syncIslandWidth(false);
      updateWorkspaceToc();
      observeWorkspaceCards();
    });
  }
}

function renderProfile() {
  const p = state.data.profile || {};
  $('#profile-name').textContent = p.name || 'Zhiheng Jin';
  $('#profile-name-zh').textContent = p.nameZh || '';
  $('#profile-role').textContent = p.role || '';
  $('#profile-affiliation').textContent = p.affiliation || '';
  $('#profile-bio').innerHTML = (p.bio || []).map(x => `<p>${esc(x)}</p>`).join('');
  $('#interest-list').innerHTML = (p.interests || []).map(x => `<span class="chip">${esc(x)}</span>`).join('');
  $('#profile-avatar').src = p.avatar || 'assets/avatar.JPG';
  const labels = {
    github: 'GitHub',
    linkedin: 'LinkedIn',
    youtube: 'YouTube',
    website: 'Website',
    cv: 'CV (PDF)',
    orcid: 'ORCID',
    scholar: 'Google Scholar',
    bilibili: 'Bilibili'
  };
  $('#profile-links').innerHTML = [
    p.email
      ? `<button class="action-link email-copy" type="button" data-copy-email="${esc(p.email)}" aria-label="Copy email address ${esc(p.email)}">Email</button>`
      : '',
    ...Object.entries(p.links || {})
      .filter(([, v]) => v)
      .map(([k, v]) => `<a class="action-link" href="${esc(v)}" target="_blank" rel="noopener">${esc(labels[k.toLowerCase()] || k)}</a>`)
  ].join('');
}

function timeline(items, kind) {
  return (items || []).map(x => `
    <article class="timeline-item">
      <h3>${esc(kind === 'education' ? x.school : x.org)}</h3>
      <div class="timeline-meta">${esc(kind === 'education' ? x.degree : x.role)}</div>
      <div class="timeline-sub">${esc([x.location, x.period].filter(Boolean).join(' · '))}</div>
      ${(x.meta || []).filter(m => m.value).map(m => `
        <div class="timeline-sub">
          ${m.label ? `<strong>${esc(m.label)}:</strong> ` : ''}${m.url ? `<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.value)}</a>` : esc(m.value)}
        </div>
      `).join('')}
    </article>
  `).join('');
}

function parseFrontmatter(file, text) {
  let body = text.replace(/\r/g, '').trim();
  const meta = {};
  if (body.startsWith('---\n')) {
    const end = body.indexOf('\n---', 4);
    if (end > -1) {
      body.slice(4, end).split('\n').forEach(line => {
        const i = line.indexOf(':');
        if (i > 0) meta[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim().replace(/^['"]|['"]$/g, '');
      });
      body = body.slice(end + 4).trim();
    }
  }
  const heading = body.match(/^#\s+(.+)$/m);
  const title = meta.title || (heading ? heading[1] : file.replace(/\.md$/i, '').replace(/^\d{4}-\d{2}-\d{2}-?/, '').replace(/-/g, ' '));
  if (heading && heading[1] === title) body = body.replace(/^#\s+.+\n?/, '').trim();
  return { file, title, date: meta.date || file.slice(0, 10), summary: meta.summary || '', body };
}

function inlineMd(s) {
  return esc(s)
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function markdown(md) {
  const out = [];
  let list = null;
  let code = false;
  let buf = [];
  const close = () => {
    if (list) {
      out.push(`</${list}>`);
      list = null;
    }
  };
  for (const raw of md.split('\n')) {
    const t = raw.trim();
    if (t.startsWith('```')) {
      close();
      if (code) {
        out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`);
        buf = [];
      }
      code = !code;
      continue;
    }
    if (code) {
      buf.push(raw);
      continue;
    }
    if (!t) {
      close();
      continue;
    }
    if (/^### /.test(t)) {
      close();
      out.push(`<h3>${inlineMd(t.slice(4))}</h3>`);
    } else if (/^## /.test(t)) {
      close();
      out.push(`<h2>${inlineMd(t.slice(3))}</h2>`);
    } else if (/^# /.test(t)) {
      close();
      out.push(`<h1>${inlineMd(t.slice(2))}</h1>`);
    } else if (/^> /.test(t)) {
      close();
      out.push(`<blockquote>${inlineMd(t.slice(2))}</blockquote>`);
    } else if (/^[-*+] /.test(t)) {
      if (list !== 'ul') {
        close();
        list = 'ul';
        out.push('<ul>');
      }
      out.push(`<li>${inlineMd(t.slice(2))}</li>`);
    } else if (/^\d+\. /.test(t)) {
      if (list !== 'ol') {
        close();
        list = 'ol';
        out.push('<ol>');
      }
      out.push(`<li>${inlineMd(t.replace(/^\d+\. /, ''))}</li>`);
    } else {
      close();
      out.push(`<p>${inlineMd(t)}</p>`);
    }
  }
  close();
  return out.join('');
}

async function loadStatement() {
  const box = $('#statement-content');
  try {
    const r = await fetch(`statement.md?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) throw Error('statement.md');
    const parsed = parseFrontmatter('statement.md', await r.text());
    box.innerHTML = markdown(parsed.body);
  } catch {
    box.innerHTML = '<p>Statement will appear here after <code>statement.md</code> is updated.</p>';
  }
}

function positionTocLiquid(activeItem) {
  const toc = $('.workspace-toc');
  const liquid = $('.toc-liquid', toc);
  if (!toc || !liquid || !activeItem) return;
  liquid.style.transform = `translateY(${activeItem.offsetTop - 8}px)`;
  liquid.style.height = `${activeItem.offsetHeight}px`;
}

let tocQueued = false;
function updateWorkspaceToc() {
  tocQueued = false;
  const items = $$('.toc-item');
  const sections = items
    .map(item => document.getElementById(item.dataset.workspaceTarget)?.closest('.workspace-section'))
    .filter(Boolean);
  if (!sections.length) return;
  let current = sections[0];
  const marker = innerHeight * 0.34;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= marker) current = section;
  }
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) {
    current = sections.at(-1);
  }
  const activeId = current.querySelector('h2')?.id;
  let activeBtn = items[0];
  items.forEach(item => {
    const isActive = item.dataset.workspaceTarget === activeId;
    item.classList.toggle('active', isActive);
    if (isActive) activeBtn = item;
  });
  positionTocLiquid(activeBtn);
}

function initWorkspaceToc() {
  addEventListener('scroll', () => {
    if (!tocQueued) {
      tocQueued = true;
      requestAnimationFrame(updateWorkspaceToc);
    }
  }, { passive: true });
  addEventListener('resize', updateWorkspaceToc);
  updateWorkspaceToc();
}

function observeWorkspaceCards() {
  const cards = $$('#workspace-page .work-card');
  if (!cards.length) return;
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    cards.forEach(c => c.classList.add('is-visible'));
    return;
  }
  if (state.cardObserver) state.cardObserver.disconnect();
  state.cardObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        state.cardObserver.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -20px 0px', threshold: 0.02 });

  cards.forEach((card, idx) => {
    card.style.setProperty('--stagger', `${Math.min(idx % 6, 5) * 45}ms`);
    state.cardObserver.observe(card);
  });
  setTimeout(() => {
    cards.forEach(c => c.classList.add('is-visible'));
  }, 850);
}

function attachLiquidPointerSheen() {
  let rafId = 0;
  let lastEvent = null;
  document.addEventListener('pointermove', e => {
    const card = e.target.closest('.work-card, .glass-panel, .workspace-toc, .page-peek');
    if (!card) return;
    lastEvent = { card, x: e.clientX, y: e.clientY };
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      if (!lastEvent) return;
      const { card: target, x, y } = lastEvent;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--mx', `${((x - rect.left) / rect.width) * 100}%`);
      target.style.setProperty('--my', `${((y - rect.top) / rect.height) * 100}%`);
    });
  }, { passive: true });
}

async function loadNews() {
  let names = [];
  try {
    const r = await fetch(`news/index.json?t=${Date.now()}`, { cache: 'no-store' });
    if (r.ok) names = await r.json();
  } catch {}
  const posts = (await Promise.all(names.filter(n => /\.md$/i.test(n)).map(async file => {
    try {
      const r = await fetch(`news/${file}?t=${Date.now()}`, { cache: 'no-store' });
      return r.ok ? parseFrontmatter(file, await r.text()) : null;
    } catch {
      return null;
    }
  }))).filter(Boolean).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  state.news = posts;
  $('#news-list').innerHTML = posts.length
    ? posts.map((p, i) => `
        <button class="news-item" type="button" data-news="${i}">
          <span class="news-date">${esc(p.date)}</span>
          <span class="news-title">${esc(p.title)}</span>
        </button>
      `).join('')
    : '<p class="news-empty">No updates yet.</p>';
}

function openNews(i) {
  const p = state.news[i];
  if (!p) return;
  $('#article-date').textContent = p.date;
  $('#article-title').textContent = p.title;
  $('#article-body').innerHTML = markdown(p.body);
  $('#article-modal').hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeNews() {
  $('#article-modal').hidden = true;
  document.body.style.overflow = '';
}

function pubMatch(p) {
  const accepted = ['accepted', 'published', 'in press'].includes(String(p.status || '').toLowerCase());
  const arxiv = Boolean(p.links?.arxiv);
  if (state.pubType === 'journal' && !(accepted && p.type === 'journal')) return false;
  if (state.pubType === 'conference' && !(accepted && p.type === 'conference')) return false;
  if (state.pubType === 'submitted' && accepted) return false;
  if (state.pubType === 'preprint' && !arxiv) return false;
  if (state.keyword && !(p.keywords || []).includes(state.keyword)) return false;
  return true;
}

function positionFilterIndicator(animate = true) {
  const group = $('.filter-group');
  const indicator = $('.filter-indicator', group);
  const active = $('.filter-button.active', group);
  if (!group || !indicator || !active) return;
  if (!active.offsetWidth) return;
  if (!animate) indicator.style.transition = 'none';
  indicator.style.width = `${active.offsetWidth}px`;
  indicator.style.height = `${active.offsetHeight}px`;
  indicator.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
  indicator.style.opacity = '1';
  if (!animate) {
    void indicator.offsetWidth;
    indicator.style.transition = '';
  }
}

function syncIslandWidth(animate = true) {
  const island = $('.filter-island');
  const bar = $('.island-bar', island);
  const menuInner = $('.filter-menu-inner', island);
  if (!island || !bar) return;
  const barWidth = Math.ceil(bar.scrollWidth);
  if (!barWidth) return;
  const menuWidth = menuInner ? Math.ceil(menuInner.scrollWidth) + 12 : 0;
  const targetWidth = state.keywordOpen
    ? Math.max(barWidth + 28, menuWidth, 212)
    : barWidth + 2;
  if (!animate) island.style.transition = 'none';
  island.style.width = `${targetWidth}px`;
  if (!animate) {
    void island.offsetWidth;
    island.style.transition = '';
  }
}

function setKeywordIslandOpen(open) {
  state.keywordOpen = Boolean(open);
  const island = $('.filter-island');
  const trigger = $('#keyword-trigger');
  const menu = $('.filter-menu', island);
  if (!island || !trigger || !menu) return;
  island.classList.toggle('open', state.keywordOpen);
  trigger.setAttribute('aria-expanded', String(state.keywordOpen));
  menu.setAttribute('aria-hidden', String(!state.keywordOpen));
  syncIslandWidth(true);
}

function syncPublicationToolbar() {
  const toolbar = $('#publication-toolbar');
  if (!toolbar) return;
  $$('[data-pub-type]', toolbar).forEach(btn => {
    btn.classList.toggle('active', btn.dataset.pubType === state.pubType);
  });
  const island = $('.filter-island', toolbar);
  const label = $('.island-label', toolbar);
  const clearBtn = $('.island-clear', toolbar);
  if (island) {
    island.classList.toggle('has-filter', Boolean(state.keyword));
  }
  if (label) {
    label.textContent = state.keyword || 'Keywords';
  }
  if (clearBtn) {
    clearBtn.hidden = !state.keyword;
  }
  $$('[data-keyword]', toolbar).forEach(opt => {
    const active = opt.dataset.keyword === state.keyword;
    opt.classList.toggle('active', active);
    opt.setAttribute('aria-selected', String(active));
  });
  requestAnimationFrame(() => {
    positionFilterIndicator(true);
    syncIslandWidth(true);
  });
}

function buildPublicationToolbar() {
  const pubs = state.data.publications || [];
  const types = ['all', 'journal', 'conference', 'preprint', 'submitted'];
  const keys = [...new Set(pubs.flatMap(p => p.keywords || []))].sort();
  $('#publication-toolbar').innerHTML = `
    <div class="filter-group" role="tablist" aria-label="Publication categories">
      <span class="filter-indicator" aria-hidden="true"></span>
      ${types.map(t => `<button class="filter-button ${state.pubType === t ? 'active' : ''}" data-pub-type="${t}" type="button">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}
    </div>
    <div class="filter-island ${state.keyword ? 'has-filter' : ''}">
      <div class="island-bar">
        <button id="keyword-trigger" class="island-trigger" type="button" aria-expanded="false" aria-haspopup="listbox" aria-controls="keyword-menu">
          <span class="island-dot" aria-hidden="true"></span>
          <span class="island-label">${esc(state.keyword || 'Keywords')}</span>
          <span class="filter-chevron" aria-hidden="true">
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <path d="M2.5 4.25L6 7.75L9.5 4.25" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
        </button>
        <button class="island-clear" type="button" data-clear-keyword aria-label="Clear keyword filter" ${state.keyword ? '' : 'hidden'}>×</button>
      </div>
      <div id="keyword-menu" class="filter-menu" role="listbox" aria-hidden="true">
        <div class="filter-menu-inner">
          ${['', ...keys].map((k, idx) => `
            <button class="key-option ${state.keyword === k ? 'active' : ''}" data-keyword="${esc(k)}" style="--i:${idx}" type="button" role="option" aria-selected="${state.keyword === k}">
              <span class="key-option-text">${esc(k || 'All Keywords')}</span>
              <span class="key-option-check" aria-hidden="true">✓</span>
            </button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
  state.toolbarBuilt = true;
}

function formatTypeLabel(type) {
  if (!type) return 'Work';
  const s = String(type);
  return s[0].toUpperCase() + s.slice(1);
}

function renderPublicationList() {
  const pubs = state.data.publications || [];
  const visible = pubs.filter(pubMatch);
  const listEl = $('#publication-list');
  listEl.innerHTML = visible.length
    ? visible.map((p, i) => `
        <article class="work-card liquid-card">
          <div class="badge-row">
            <div class="badge-group-left">
              ${p.venueShort ? `<span class="badge venue-badge">${esc(p.venueShort)}</span>` : ''}
              ${p.selected ? `<span class="badge selected-badge">★ Selected</span>` : ''}
              <span class="badge">${esc(formatTypeLabel(p.type))}</span>
              ${p.status ? `<span class="badge status-badge">${esc(p.status)}</span>` : ''}
              ${p.year ? `<span class="badge year-badge">${esc(p.year)}</span>` : ''}
            </div>
            ${(p.keywords || []).length ? `
              <div class="badge-group-right">
                ${(p.keywords || []).map(k => `<button class="badge keyword-badge ${state.keyword === k ? 'active' : ''}" type="button" data-card-keyword="${esc(k)}">${esc(k)}</button>`).join('')}
              </div>
            ` : ''}
          </div>
          <h3>${esc(p.title)}</h3>
          <p class="work-meta">${esc((p.authors || []).join(', '))}</p>
          ${p.venueFull ? `<p class="work-meta work-venue">${esc(p.venueFull)}</p>` : ''}
          <div class="card-actions">
            ${p.abstract ? `<button class="small-button" data-abstract="${i}" type="button">Abstract</button>` : ''}
            ${p.bibtex ? `<button class="small-button" data-bibtex="${i}" type="button">BibTeX</button>` : ''}
            ${Object.entries(p.links || {}).filter(([, v]) => v).map(([k, v]) => `<a class="small-button" href="${esc(v)}" target="_blank" rel="noopener">${esc(k)}</a>`).join('')}
          </div>
          <div class="inline-detail"></div>
        </article>
      `).join('')
    : '<div class="empty-card">No publications match this view.</div>';
  observeWorkspaceCards();
}

function renderPublications() {
  if (!state.toolbarBuilt) buildPublicationToolbar();
  syncPublicationToolbar();
  renderPublicationList();
}

function renderTalks() {
  const talks = state.data.talks || [];
  $('#talk-list').innerHTML = talks.length
    ? talks.map(t => `
        <article class="work-card liquid-card">
          <div class="badge-row">
            <div class="badge-group-left">
              <span class="badge venue-badge">${esc(t.type || 'Talk')}</span>
            </div>
          </div>
          <h3>${esc(t.title)}</h3>
          <p class="work-meta">${esc([t.date || t.year, t.location, t.event].filter(Boolean).join(' · '))}</p>
          ${t.description ? `<p class="work-desc">${esc(t.description)}</p>` : ''}
          <div class="card-actions">
            ${t.links?.slides ? `<a class="small-button" href="${esc(t.links.slides)}" target="_blank" rel="noopener">Slides</a>` : ''}
            ${t.links?.replay?.youtube ? `<a class="small-button" href="${esc(t.links.replay.youtube)}" target="_blank" rel="noopener">YouTube</a>` : ''}
            ${t.links?.replay?.bilibili ? `<a class="small-button" href="${esc(t.links.replay.bilibili)}" target="_blank" rel="noopener">Bilibili</a>` : ''}
            ${t.links?.event ? `<a class="small-button" href="${esc(t.links.event)}" target="_blank" rel="noopener">Event</a>` : ''}
          </div>
        </article>
      `).join('')
    : '<div class="empty-card">Talks will appear here after they are added to <code>data.json</code>.</div>';
}

function renderService() {
  const groups = state.data.service || [];
  const teaching = groups.find(g => /teaching/i.test(g.category))?.items || [];
  const service = groups
    .filter(g => !/teaching/i.test(g.category))
    .flatMap(g => g.items || [])
    .filter(x => x.title || x.detail);
  const cards = xs => xs.length
    ? xs.map(x => `
        <article class="work-card liquid-card">
          <h3>${esc(x.title)}</h3>
          ${x.period ? `<p class="work-meta">${esc(x.period)}</p>` : ''}
          ${x.detail ? `<p class="work-desc">${esc(x.detail)}</p>` : ''}
        </article>
      `).join('')
    : '<div class="empty-card">Entries will appear here after they are added to <code>data.json</code>.</div>';
  $('#teaching-list').innerHTML = cards(teaching);
  $('#service-list').innerHTML = cards(service);
}

async function init() {
  route();
  attachLiquidPointerSheen();
  try {
    const r = await fetch(`data.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) throw Error('data.json');
    state.data = await r.json();
    renderProfile();
    $('#education-list').innerHTML = timeline(state.data.education, 'education');
    $('#experience-list').innerHTML = timeline(state.data.experience, 'experience');
    renderPublications();
    renderTalks();
    renderService();
    observeWorkspaceCards();
  } catch (e) {
    console.error(e);
    $('#publication-list').innerHTML = '<div class="empty-card">Content could not be loaded. Please verify <code>data.json</code>.</div>';
  }
  await Promise.all([loadNews(), loadStatement()]);
  initWorkspaceToc();
}

addEventListener('hashchange', route);
$('#theme-toggle').addEventListener('click', () => {
  document.documentElement.classList.toggle('dark');
  localStorage.setItem('site-theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
});
if (localStorage.getItem('site-theme') === 'dark') {
  document.documentElement.classList.add('dark');
}

document.addEventListener('click', async e => {
  const toc = e.target.closest('[data-workspace-target]');
  if (toc) {
    const items = $$('.toc-item');
    items.forEach(item => item.classList.toggle('active', item === toc));
    positionTocLiquid(toc);
    document.getElementById(toc.dataset.workspaceTarget)?.closest('.workspace-section')?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start'
    });
    return;
  }

  const nav = e.target.closest('[data-navigate]');
  if (nav) {
    const target = nav.dataset.navigate;
    state.routeDirection = target === 'workspace' ? 'right' : 'left';
    setKeywordIslandOpen(false);
    if (!matchMedia('(max-width: 700px)').matches && !prefersReducedMotion()) {
      nav.classList.add(target === 'workspace' ? 'rail-expand-right' : 'rail-expand-left');
      setTimeout(() => {
        nav.classList.remove('rail-expand-right', 'rail-expand-left');
        location.hash = target;
      }, 280);
    } else {
      location.hash = target;
    }
    return;
  }

  const email = e.target.closest('[data-copy-email]');
  if (email) {
    const value = email.dataset.copyEmail;
    const old = email.textContent;
    try {
      await navigator.clipboard.writeText(value);
      email.textContent = 'Copied';
      email.classList.add('copied');
    } catch {
      email.textContent = value;
    }
    setTimeout(() => {
      email.textContent = old;
      email.classList.remove('copied');
    }, 1600);
    return;
  }

  const n = e.target.closest('[data-news]');
  if (n) {
    openNews(Number(n.dataset.news));
    return;
  }

  if (e.target.closest('[data-close-modal]')) {
    closeNews();
    return;
  }

  const clearKw = e.target.closest('[data-clear-keyword]');
  if (clearKw) {
    state.keyword = '';
    setKeywordIslandOpen(false);
    syncPublicationToolbar();
    renderPublicationList();
    return;
  }

  if (e.target.closest('#keyword-trigger')) {
    setKeywordIslandOpen(!state.keywordOpen);
    return;
  }

  const kw = e.target.closest('[data-keyword]');
  if (kw) {
    state.keyword = kw.dataset.keyword;
    setKeywordIslandOpen(false);
    syncPublicationToolbar();
    renderPublicationList();
    return;
  }

  const cardKw = e.target.closest('[data-card-keyword]');
  if (cardKw) {
    const chosen = cardKw.dataset.cardKeyword;
    state.keyword = state.keyword === chosen ? '' : chosen;
    setKeywordIslandOpen(false);
    syncPublicationToolbar();
    renderPublicationList();
    return;
  }

  if (state.keywordOpen && !e.target.closest('.filter-island')) {
    setKeywordIslandOpen(false);
  }

  const pt = e.target.closest('[data-pub-type]');
  if (pt) {
    state.pubType = pt.dataset.pubType;
    syncPublicationToolbar();
    renderPublicationList();
    return;
  }

  const a = e.target.closest('[data-abstract]');
  if (a) {
    const p = (state.data.publications || []).filter(pubMatch)[Number(a.dataset.abstract)];
    const box = a.closest('.work-card').querySelector('.inline-detail');
    const isSame = box.dataset.openType === 'abstract';
    box.dataset.openType = isSame ? '' : 'abstract';
    box.innerHTML = isSame ? '' : `<div class="abstract-panel">${esc(p.abstract)}</div>`;
    return;
  }

  const b = e.target.closest('[data-bibtex]');
  if (b) {
    const p = (state.data.publications || []).filter(pubMatch)[Number(b.dataset.bibtex)];
    const box = b.closest('.work-card').querySelector('.inline-detail');
    const isSame = box.dataset.openType === 'bibtex';
    box.dataset.openType = isSame ? '' : 'bibtex';
    box.innerHTML = isSame ? '' : `<pre class="bibtex-panel">${esc(p.bibtex)}</pre>`;
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeNews();
    if (state.keywordOpen) setKeywordIslandOpen(false);
  }
});

addEventListener('resize', () => {
  route();
  positionFilterIndicator(false);
  syncIslandWidth(false);
  updateWorkspaceToc();
});

init();