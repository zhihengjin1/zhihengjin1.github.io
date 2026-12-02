(function () {
  const { svg } = window.Icons;
  const { inlineMd, escapeHtml } = window.MdParser;
  const R = window.Renderers;

  const CATEGORIES = ['All', 'Journal', 'Conference', 'Preprint', 'Submitted'];

  const state = {
    news: [],
    publications: [],
    pubCategory: 'All',
    pubKeyword: 'All',
    kwOpen: false,
    openBibtexId: null,
    activeNewsId: null
  };

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    document.getElementById('toast-text').textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
  }

  function copyText(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(msg), () => fallbackCopy(text, msg));
    } else {
      fallbackCopy(text, msg);
    }
  }
  function fallbackCopy(text, msg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(msg); } catch (e) {}
    document.body.removeChild(ta);
  }

  function triggerElasticTagWave(target) {
    if (!target) return;
    target.classList.remove('tag-bounce', 'tag-wave');
    void target.offsetWidth;
    target.classList.add('tag-bounce');
    const group = target.closest('.tag-group');
    if (!group) return;
    const tags = Array.from(group.querySelectorAll('.elastic-tag'));
    const idx = tags.indexOf(target);
    tags.forEach((sib, i) => {
      const dist = Math.abs(i - idx);
      if (i !== idx && dist <= 3) {
        sib.classList.remove('tag-wave');
        sib.style.setProperty('--wave-delay', `${dist * 65}ms`);
        void sib.offsetWidth;
        sib.classList.add('tag-wave');
      }
    });
  }

  function bindCardGlare(root = document) {
    root.querySelectorAll('.liquid-card').forEach(card => {
      if (card.dataset.glare) return;
      card.dataset.glare = '1';
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }, { passive: true });
    });
  }

  function moveNavSlider(activePill) {
    const slider = document.getElementById('nav-slider');
    const nav = document.getElementById('desktop-nav');
    if (!slider || !nav || !activePill) return;
    const navRect = nav.getBoundingClientRect();
    const pillRect = activePill.getBoundingClientRect();
    if (!pillRect.width) return;
    slider.style.width = `${pillRect.width}px`;
    slider.style.transform = `translateX(${pillRect.left - navRect.left + nav.scrollLeft}px)`;
  }

  function renderThemeIcon() {
    const isDark = document.documentElement.classList.contains('dark');
    document.getElementById('theme-toggle').innerHTML = svg(isDark ? 'sun' : 'moon', 15);
  }

  // News Rendering & Face-in-Face Modal
  function renderNewsSidebar() {
    const list = document.getElementById('sidebar-news-list');
    const latest = state.news.slice(0, 2);
    list.innerHTML = latest.map(item => `
      <button type="button" data-news-id="${item.id}" class="news-item-btn apple-spring">
        <div class="news-item-meta">
          <span class="news-date">${escapeHtml(item.date)}</span>
          <span class="news-tag">${escapeHtml(item.tag)}</span>
        </div>
        <div class="news-title">${escapeHtml(item.title)}</div>
      </button>
    `).join('');
    list.querySelectorAll('[data-news-id]').forEach(btn => {
      btn.addEventListener('click', () => openNewsModal(btn.getAttribute('data-news-id')));
    });
  }

  function openNewsModal(highlightId = null) {
    state.activeNewsId = highlightId;
    const tl = document.getElementById('modal-news-timeline');
    tl.innerHTML = state.news.map(item => `
      <article id="modal-${item.id}" class="timeline-item">
        <span class="timeline-node"></span>
        <div class="liquid-card timeline-card${highlightId === item.id ? ' highlighted' : ''}">
          <div class="news-item-meta" style="margin-bottom:0.4rem">
            <span class="news-date" style="font-size:0.75rem">${escapeHtml(item.date)}</span>
            <span class="news-tag">${escapeHtml(item.tag)}</span>
          </div>
          <h3 class="entry-title" style="margin-bottom:0.35rem">${escapeHtml(item.title)}</h3>
          <p class="entry-desc" style="margin:0;color:var(--text-secondary)">${inlineMd(item.detail)}</p>
        </div>
      </article>
    `).join('');
    bindCardGlare(tl);
    document.getElementById('news-modal').classList.add('open');
    document.body.style.overflow = 'hidden';
    if (highlightId) {
      setTimeout(() => {
        const el = document.getElementById(`modal-${highlightId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
    }
  }

  function closeNewsModal() {
    document.getElementById('news-modal').classList.remove('open');
    document.body.style.overflow = '';
  }

  // Publications Rendering & Filters
  function getCategoryCount(cat) {
    if (cat === 'All') return state.publications.length;
    if (cat === 'Submitted') return state.publications.filter(p => p.submitted).length;
    return state.publications.filter(p => p.category === cat).length;
  }

  function getKeywords() {
    const set = new Set();
    state.publications.forEach(p => p.keywords.forEach(k => set.add(k)));
    return ['All', ...Array.from(set)];
  }

  function renderCategoryBar() {
    const bar = document.getElementById('pub-category-bar');
    bar.innerHTML = CATEGORIES.map(cat => `
      <button type="button" data-category="${cat}" class="filter-btn${state.pubCategory === cat ? ' active' : ''}">
        ${cat} <span class="font-mono" style="opacity:0.78">(${getCategoryCount(cat)})</span>
      </button>
    `).join('');
    bar.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.pubCategory = btn.getAttribute('data-category');
        renderCategoryBar();
        renderPublications();
      });
    });
  }

  function renderKeywordDropdown() {
    const toggle = document.getElementById('kw-toggle');
    const island = document.getElementById('kw-island');
    const clearBtn = document.getElementById('kw-clear');
    const label = document.getElementById('kw-label');
    const chevron = document.getElementById('kw-chevron');
    const options = document.getElementById('kw-options');

    label.textContent = state.pubKeyword === 'All' ? 'Keywords' : state.pubKeyword;
    toggle.setAttribute('aria-expanded', String(state.kwOpen));
    island.classList.toggle('open', state.kwOpen);
    chevron.style.transform = state.kwOpen ? 'rotate(180deg)' : 'rotate(0deg)';

    const showClear = state.pubKeyword !== 'All' && !state.kwOpen;
    clearBtn.classList.toggle('hidden', !showClear);

    options.innerHTML = getKeywords().map((kw, idx) => {
      const cnt = kw === 'All' ? state.publications.length : state.publications.filter(p => p.keywords.includes(kw)).length;
      return `<button type="button" data-kw="${escapeHtml(kw)}" class="kw-chip${state.pubKeyword === kw ? ' active' : ''}" style="--ci:${idx}">
        <span>${kw === 'All' ? 'All' : escapeHtml(kw)}</span>
        <span class="font-mono" style="font-size:0.66rem;opacity:0.75">(${cnt})</span>
      </button>`;
    }).join('');

    options.querySelectorAll('[data-kw]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.pubKeyword = btn.getAttribute('data-kw');
        state.kwOpen = false;
        renderKeywordDropdown();
        renderPublications();
      });
    });
  }

  function renderPublications() {
    const list = document.getElementById('pub-list');
    const countEl = document.getElementById('pub-count');
    const filtered = state.publications.filter(p => {
      const matchCat = state.pubCategory === 'All' || p.category === state.pubCategory || (state.pubCategory === 'Submitted' && p.submitted);
      const matchKw = state.pubKeyword === 'All' || p.keywords.includes(state.pubKeyword);
      return matchCat && matchKw;
    });
    countEl.textContent = `Showing ${filtered.length} of ${state.publications.length}`;

    if (!filtered.length) {
      list.innerHTML = `<div class="liquid-card empty-card">
        <p style="margin:0 0 0.75rem">No publications match this filter yet.</p>
        <button type="button" id="reset-pub-filters" class="modal-done-btn apple-spring">Reset Filters</button>
      </div>`;
      const rb = document.getElementById('reset-pub-filters');
      if (rb) rb.addEventListener('click', () => {
        state.pubCategory = 'All';
        state.pubKeyword = 'All';
        renderCategoryBar();
        renderKeywordDropdown();
        renderPublications();
      });
      return;
    }

    list.innerHTML = filtered.map(pub => {
      const isBib = state.openBibtexId === pub.id;
      const thumb = pub.image
        ? `<img src="${escapeHtml(pub.image)}" alt="${escapeHtml(pub.title)}" onerror="this.style.display='none';this.nextElementSibling.style.display='block';"><div style="display:none;width:100%;height:100%">${R.paperDiagramSvg(pub.diagram)}</div>`
        : R.paperDiagramSvg(pub.diagram);

      return `<article class="liquid-card apple-spring pub-card">
        <div class="pub-thumb">
          ${thumb}
          ${pub.venueShort ? `<span class="pub-venue-badge">${escapeHtml(pub.venueShort)}</span>` : ''}
        </div>
        <div class="pub-body">
          <div class="pub-tags-row">
            <div class="pub-tag-set">
              <span class="badge-blue">${escapeHtml(pub.category)}</span>
              ${pub.status ? `<span class="badge-muted">${escapeHtml(pub.status)}</span>` : ''}
              ${pub.year ? `<span class="badge-muted font-mono">${escapeHtml(pub.year)}</span>` : ''}
            </div>
            <div class="pub-tag-set">
              ${pub.keywords.map(k => `<span class="badge-muted">${escapeHtml(k)}</span>`).join('')}
            </div>
          </div>
          <h3 class="pub-title">${escapeHtml(pub.title)}</h3>
          <p class="pub-authors">${pub.authorsHtml}</p>
          <p class="pub-venue">${pub.venueHtml}</p>
          <div class="pub-actions">
            ${pub.paperUrl ? `<a href="${escapeHtml(pub.paperUrl)}" target="_blank" rel="noopener noreferrer" class="action-pill apple-spring">${svg('file-text', 12)}<span>Paper</span></a>` : ''}
            ${pub.codeUrl ? `<a href="${escapeHtml(pub.codeUrl)}" target="_blank" rel="noopener noreferrer" class="action-pill apple-spring">${svg('github', 12)}<span>Code</span></a>` : ''}
            ${pub.bibtex ? `<button type="button" data-bib-toggle="${pub.id}" class="action-pill apple-spring">${svg('quote', 12)}<span>${isBib ? 'Hide BibTeX' : 'BibTeX'}</span></button>` : ''}
          </div>
          ${isBib ? `<div class="bibtex-box"><button type="button" data-bib-copy="${pub.id}" class="bibtex-copy-btn apple-spring">Copy</button><pre>${escapeHtml(pub.bibtex)}</pre></div>` : ''}
        </div>
      </article>`;
    }).join('');

    bindCardGlare(list);
    list.querySelectorAll('[data-bib-toggle]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-bib-toggle');
        state.openBibtexId = state.openBibtexId === id ? null : id;
        renderPublications();
      });
    });
    list.querySelectorAll('[data-bib-copy]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const p = state.publications.find(x => x.id === btn.getAttribute('data-bib-copy'));
        if (p) copyText(p.bibtex, 'BibTeX copied');
      });
    });
  }

  const utf8Decoder = new TextDecoder('utf-8');

  async function fetchUtf8Text(path) {
    const res = await fetch(path, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${path}`);
    const buf = await res.arrayBuffer();
    return utf8Decoder.decode(buf).replace(/^\uFEFF/, '');
  }

  async function fetchModuleFromManifest(manifestPath) {
    const rawJson = await fetchUtf8Text(manifestPath);
    const manifest = JSON.parse(rawJson);
    const paths = Array.isArray(manifest.items) ? manifest.items : [];
    const results = await Promise.allSettled(paths.map(p => fetchUtf8Text(p)));
    return results
      .filter(r => r.status === 'fulfilled')
      .map(r => r.value);
  }

  function safeRender(name, fn, fallbackRootId) {
    try {
      fn();
    } catch (err) {
      console.error(`[Module ${name}] render error:`, err);
      const el = fallbackRootId && document.getElementById(fallbackRootId);
      if (el) el.innerHTML = `<div class="liquid-card empty-card">Unable to load ${escapeHtml(name)} module.</div>`;
    }
  }

  async function loadAllContent() {
    const modules = [
      ['profile', 'content/profile/index.json'],
      ['news', 'content/news/index.json'],
      ['about', 'content/about/index.json'],
      ['statement', 'content/statement/index.json'],
      ['publications', 'content/publications/index.json'],
      ['opensource', 'content/opensource/index.json'],
      ['skills', 'content/skills/index.json'],
      ['talks', 'content/talks/index.json'],
      ['teaching', 'content/teaching/index.json'],
      ['service', 'content/service/index.json'],
      ['education', 'content/education/index.json'],
      ['experience', 'content/experience/index.json']
    ];

    const settled = await Promise.allSettled(modules.map(([, path]) => fetchModuleFromManifest(path)));
    const data = {};
    modules.forEach(([key], idx) => {
      if (settled[idx].status === 'fulfilled') data[key] = settled[idx].value;
      else console.warn(`[Module ${key}] manifest load failed:`, settled[idx].reason);
    });

    safeRender('profile', () => R.renderProfile(data.profile || []), 'profile-root');
    safeRender('news', () => { state.news = R.parseNewsDocs(data.news || []); renderNewsSidebar(); }, 'sidebar-news-list');
    safeRender('about', () => R.renderAbout(data.about || [], (btn, tag) => {
      triggerElasticTagWave(btn);
      if (getKeywords().includes(tag)) {
        state.pubCategory = 'All';
        state.pubKeyword = tag;
        renderCategoryBar();
        renderKeywordDropdown();
        renderPublications();
        setTimeout(() => document.getElementById('publications').scrollIntoView({ behavior: 'smooth' }), 180);
      }
    }), 'about-root');
    safeRender('statement', () => R.renderStatement(data.statement || []), 'statement-root');
    safeRender('publications', () => {
      state.publications = R.parsePublicationDocs(data.publications || []);
      renderCategoryBar();
      renderKeywordDropdown();
      renderPublications();
    }, 'pub-list');
    safeRender('opensource', () => R.renderOpenSource(data.opensource || []), 'opensource-root');
    safeRender('skills', () => R.renderSkills(data.skills || []), 'skills-root');
    safeRender('talks', () => R.renderSimpleEntries(data.talks || [], 'talks-root', 'talks-count', 'Talks and invited presentations will appear here.', true), 'talks-root');
    safeRender('teaching', () => R.renderSimpleEntries(data.teaching || [], 'teaching-root', 'teaching-count', 'Teaching activities will appear here.', false), 'teaching-root');
    safeRender('service', () => R.renderSimpleEntries(data.service || [], 'service-root', 'service-count', 'Academic service and peer-review activities will appear here.', false), 'service-root');
    safeRender('education', () => R.renderTimelineCards(data.education || [], 'education-root', true), 'education-root');
    safeRender('experience', () => R.renderTimelineCards(data.experience || [], 'experience-root', false), 'experience-root');

    bindCardGlare(document);
  }

  function initObservers() {
    const sections = document.querySelectorAll('main section[id]');
    const navPills = document.querySelectorAll('#desktop-nav .nav-pill');

    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.06 });
    sections.forEach(s => revealObs.observe(s));

    const spyObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const id = e.target.getAttribute('id');
          navPills.forEach(p => {
            const act = p.getAttribute('data-section') === id;
            p.classList.toggle('active', act);
            if (act) moveNavSlider(p);
          });
        }
      });
    }, { rootMargin: '-22% 0px -62% 0px' });
    sections.forEach(s => spyObs.observe(s));

    navPills.forEach(p => {
      p.addEventListener('click', () => {
        navPills.forEach(x => x.classList.remove('active'));
        p.classList.add('active');
        moveNavSlider(p);
      });
    });

    requestAnimationFrame(() => moveNavSlider(document.querySelector('#desktop-nav .nav-pill.active')));
    window.addEventListener('resize', () => moveNavSlider(document.querySelector('#desktop-nav .nav-pill.active')), { passive: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Hydrate static UI icons
    document.getElementById('mobile-menu-icon').innerHTML = svg('menu', 14);
    document.getElementById('news-expand-icon').innerHTML = svg('maximize-2', 11);
    document.getElementById('kw-chevron').innerHTML = svg('chevron-down', 13);
    document.getElementById('kw-clear').innerHTML = svg('x', 10);
    document.getElementById('back-top-icon').innerHTML = svg('arrow-up', 13);
    document.getElementById('close-news-btn').innerHTML = svg('x', 15);
    renderThemeIcon();

    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', () => {
      const dark = document.documentElement.classList.toggle('dark');
      try { localStorage.setItem('zj-theme', dark ? 'dark' : 'light'); } catch (e) {}
      renderThemeIcon();
    });

    // Mobile menu
    const mobileMenu = document.getElementById('mobile-menu');
    document.getElementById('mobile-menu-btn').addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
    document.querySelectorAll('.mobile-nav-link').forEach(a => a.addEventListener('click', () => mobileMenu.classList.add('hidden')));

    // Morphing Liquid Glass Keyword Island
    document.getElementById('kw-toggle').addEventListener('click', (e) => {
      e.stopPropagation();
      state.kwOpen = !state.kwOpen;
      renderKeywordDropdown();
    });
    document.getElementById('kw-clear').addEventListener('click', (e) => {
      e.stopPropagation();
      state.pubKeyword = 'All';
      state.kwOpen = false;
      renderKeywordDropdown();
      renderPublications();
    });
    document.addEventListener('click', (e) => {
      const wrap = document.getElementById('keyword-dropdown');
      if (state.kwOpen && wrap && !wrap.contains(e.target)) {
        state.kwOpen = false;
        renderKeywordDropdown();
      }
    });

    // News modal
    document.getElementById('open-news-btn').addEventListener('click', () => openNewsModal(null));
    document.getElementById('close-news-btn').addEventListener('click', closeNewsModal);
    document.getElementById('close-news-footer-btn').addEventListener('click', closeNewsModal);
    document.getElementById('news-modal').addEventListener('click', (e) => { if (e.target.id === 'news-modal') closeNewsModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeNewsModal(); });

    window.PolyMesh.init('constellation-canvas');
    initObservers();
    loadAllContent();
  });
})();
