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
    drawerByPub: {}, // { [pubId]: 'abstract' | 'bibtex' | null }
    activeNewsId: null
  };

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    document.getElementById('toast-text').textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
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
        sib.style.setProperty('--wave-delay', `${dist * 60}ms`);
        void sib.offsetWidth;
        sib.classList.add('tag-wave');
      }
    });
  }

  function bindCardGlare(root = document) {
    root.querySelectorAll('.liquid-card').forEach(card => {
      if (card.dataset.glare) return;
      card.dataset.glare = '1';
      let rafPending = false;
      card.addEventListener('mousemove', (e) => {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
          card.style.setProperty('--my', `${e.clientY - rect.top}px`);
          rafPending = false;
        });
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
    slider.style.transform = `translate3d(${pillRect.left - navRect.left + nav.scrollLeft}px, 0, 0)`;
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

  // Publications Filters & Silky Dynamic Island
  function getCategoryCount(cat) {
    if (cat === 'All') return state.publications.length;
    return state.publications.filter(p => p.categories.includes(cat)).length;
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

  function buildKeywordChips() {
    const options = document.getElementById('kw-options');
    options.innerHTML = getKeywords().map((kw, idx) => {
      const cnt = kw === 'All' ? state.publications.length : state.publications.filter(p => p.keywords.includes(kw)).length;
      return `<button type="button" data-kw="${escapeHtml(kw)}" class="kw-chip${state.pubKeyword === kw ? ' active' : ''}" style="--ci:${idx}">
        <span>${kw === 'All' ? 'All Keywords' : escapeHtml(kw)}</span>
        <span class="kw-chip-cnt">${cnt}</span>
      </button>`;
    }).join('');
    options.querySelectorAll('[data-kw]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.pubKeyword = btn.getAttribute('data-kw');
        state.kwOpen = false;
        syncKeywordIslandState();
        renderPublications();
      });
    });
  }

  // Pure container-spring Dynamic Island (exact pixel bounds -> natural swell & settle with zero text distortion)
  function syncKeywordIslandState() {
    const toggle = document.getElementById('kw-toggle');
    const island = document.getElementById('kw-island');
    const bar = island.querySelector('.kw-island-bar');
    const expand = island.querySelector('.kw-island-expand');
    const clearBtn = document.getElementById('kw-clear');
    const label = document.getElementById('kw-label');
    const chevron = document.getElementById('kw-chevron');

    label.textContent = state.pubKeyword === 'All' ? 'Keywords' : state.pubKeyword;
    toggle.setAttribute('aria-expanded', String(state.kwOpen));
    chevron.style.transform = state.kwOpen ? 'rotate(180deg)' : 'rotate(0deg)';
    clearBtn.classList.toggle('hidden', !(state.pubKeyword !== 'All' && !state.kwOpen));

    document.querySelectorAll('#kw-options [data-kw]').forEach(chip => {
      chip.classList.toggle('active', chip.getAttribute('data-kw') === state.pubKeyword);
    });

    bar.style.minWidth = '0';
    const collapsedW = Math.max(106, Math.ceil(bar.getBoundingClientRect().width) + 2);
    bar.style.minWidth = '100%';

    if (state.kwOpen) {
      const listW = Math.ceil(expand.scrollWidth) + 2;
      const targetW = Math.max(collapsedW, listW, 184);
      const targetH = 36 + Math.ceil(expand.scrollHeight);
      island.style.width = `${targetW}px`;
      island.style.height = `${targetH}px`;
      island.classList.add('open');
    } else {
      island.classList.remove('open');
      island.style.width = `${collapsedW}px`;
      island.style.height = '36px';
    }
  }

  function buildDrawerContent(pub, mode) {
    if (mode === 'abstract') {
      return `
        <div class="pub-drawer-head">
          <span class="pub-drawer-label"><span class="kw-dot"></span>Abstract</span>
          <button type="button" data-drawer-close="${pub.id}" class="kw-clear" aria-label="Close">${svg('x', 10)}</button>
        </div>
        <p class="pub-abstract-text">${inlineMd(pub.abstract)}</p>
      `;
    }
    if (mode === 'bibtex') {
      return `
        <div class="pub-drawer-head">
          <span class="pub-drawer-label"><span class="kw-dot"></span>BibTeX Citation</span>
          <div style="display:flex;align-items:center;gap:0.4rem">
            <button type="button" data-bib-copy="${pub.id}" class="bibtex-copy-btn apple-spring" style="position:static">Copy</button>
            <button type="button" data-drawer-close="${pub.id}" class="kw-clear" aria-label="Close">${svg('x', 10)}</button>
          </div>
        </div>
        <pre class="pub-bibtex-pre">${escapeHtml(pub.bibtex)}</pre>
      `;
    }
    return '';
  }

  // Silky in-place Full-Width Island Drawer Toggle (no card DOM rebuild!)
  function togglePubDrawer(pubId, mode) {
    const pub = state.publications.find(p => p.id === pubId);
    if (!pub) return;
    const card = document.querySelector(`[data-pub-card="${pubId}"]`);
    if (!card) return;
    const drawer = card.querySelector('.pub-drawer');
    const island = card.querySelector('.pub-drawer-island');
    const current = state.drawerByPub[pubId] || null;
    const next = current === mode ? null : mode;
    state.drawerByPub[pubId] = next;

    // Update active pill states smoothly
    card.querySelectorAll('[data-drawer-toggle]').forEach(btn => {
      const m = btn.getAttribute('data-drawer-mode');
      btn.classList.toggle('active-pill', m === next);
    });

    if (next) {
      island.innerHTML = buildDrawerContent(pub, next);
      drawer.classList.add('open');
      const closeBtn = island.querySelector('[data-drawer-close]');
      if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePubDrawer(pubId, next); });
      const copyBtn = island.querySelector('[data-bib-copy]');
      if (copyBtn) copyBtn.addEventListener('click', (e) => { e.stopPropagation(); copyText(pub.bibtex, 'BibTeX copied'); });
    } else {
      drawer.classList.remove('open');
    }
  }

  function renderPublications() {
    const list = document.getElementById('pub-list');
    const countEl = document.getElementById('pub-count');
    const filtered = state.publications.filter(p => {
      const matchCat = state.pubCategory === 'All' || p.categories.includes(state.pubCategory);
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
        syncKeywordIslandState();
        renderPublications();
      });
      return;
    }

    list.innerHTML = filtered.map(pub => {
      const activeMode = state.drawerByPub[pub.id] || null;
      const thumb = pub.image
        ? `<img src="${escapeHtml(pub.image)}" alt="${escapeHtml(pub.title)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='block';"><div style="display:none;width:100%;height:100%">${R.paperDiagramSvg(pub.diagram)}</div>`
        : R.paperDiagramSvg(pub.diagram);

      return `<article class="liquid-card pub-card" data-pub-card="${pub.id}">
        <div class="pub-top-row">
          <div class="pub-thumb">
            ${thumb}
            ${pub.venueShort ? `<span class="pub-venue-badge">${escapeHtml(pub.venueShort)}</span>` : ''}
          </div>
          <div class="pub-body">
            <div class="pub-tags-row">
              <div class="pub-tag-set">
                ${pub.type ? `<span class="badge-muted">${escapeHtml(pub.type)}</span>` : ''}
                ${pub.status ? `<span class="badge-muted">${escapeHtml(pub.status)}</span>` : ''}
                ${pub.arxivUrl ? `<span class="badge-muted">Preprint</span>` : ''}
                ${pub.year ? `<span class="badge-muted font-mono">${escapeHtml(pub.year)}</span>` : ''}
              </div>
              <div class="pub-tag-set">
                ${pub.keywords.map(k => `<button type="button" class="pub-keyword-chip apple-spring${state.pubKeyword === k ? ' active' : ''}" data-pub-keyword="${escapeHtml(k)}" aria-pressed="${state.pubKeyword === k}" aria-label="Filter publications by ${escapeHtml(k)}">${escapeHtml(k)}</button>`).join('')}
              </div>
            </div>
            <h3 class="pub-title">${escapeHtml(pub.title)}</h3>
            <p class="pub-authors">${pub.authorsHtml}</p>
            <p class="pub-venue">${pub.venueHtml}</p>
            <div class="pub-actions">
              ${pub.abstract ? `<button type="button" data-drawer-toggle="${pub.id}" data-drawer-mode="abstract" class="action-pill apple-spring${activeMode === 'abstract' ? ' active-pill' : ''}">${svg('file-text', 12)}<span>Abstract</span></button>` : ''}
              ${pub.bibtex ? `<button type="button" data-drawer-toggle="${pub.id}" data-drawer-mode="bibtex" class="action-pill apple-spring${activeMode === 'bibtex' ? ' active-pill' : ''}">${svg('quote', 12)}<span>BibTeX</span></button>` : ''}
              ${pub.paperUrl ? `<a href="${escapeHtml(pub.paperUrl)}" target="_blank" rel="noopener noreferrer" class="action-pill apple-spring">${svg('link', 12)}<span>Paper</span></a>` : ''}
              ${pub.arxivUrl ? `<a href="${escapeHtml(pub.arxivUrl)}" target="_blank" rel="noopener noreferrer" class="action-pill apple-spring">${svg('file-text', 12)}<span>arXiv</span></a>` : ''}
              ${pub.codeUrl ? `<a href="${escapeHtml(pub.codeUrl)}" target="_blank" rel="noopener noreferrer" class="action-pill apple-spring">${svg('github', 12)}<span>Code</span></a>` : ''}
            </div>
          </div>
        </div>
        <div class="pub-drawer${activeMode ? ' open' : ''}">
          <div class="pub-drawer-inner">
            <div class="pub-drawer-island">${activeMode ? buildDrawerContent(pub, activeMode) : ''}</div>
          </div>
        </div>
      </article>`;
    }).join('');

    bindCardGlare(list);
    list.querySelectorAll('[data-drawer-toggle]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePubDrawer(btn.getAttribute('data-drawer-toggle'), btn.getAttribute('data-drawer-mode'));
      });
    });
    list.querySelectorAll('[data-pub-keyword]').forEach(btn => {
      btn.addEventListener('click', () => {
        const keyword = btn.getAttribute('data-pub-keyword');
        state.pubKeyword = state.pubKeyword === keyword ? 'All' : keyword;
        state.kwOpen = false;
        buildKeywordChips();
        syncKeywordIslandState();
        renderPublications();
      });
    });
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
    const data = await window.ContentLoader.loadAll();

    safeRender('profile', () => {
      R.renderProfile(data.profile || []);
      document.querySelectorAll('[data-copy-email]').forEach(btn => btn.addEventListener('click', () => copyText(btn.dataset.copyEmail, 'Email copied')));
    }, 'profile-root');
    safeRender('news', () => { state.news = R.parseNewsDocs(data.news || []); renderNewsSidebar(); }, 'sidebar-news-list');
    safeRender('about', () => R.renderAbout(data.about || [], (btn, tag) => {
      triggerElasticTagWave(btn);
      if (getKeywords().includes(tag)) {
        state.pubCategory = 'All';
        state.pubKeyword = tag;
        renderCategoryBar();
        syncKeywordIslandState();
        renderPublications();
        setTimeout(() => document.getElementById('publications').scrollIntoView({ behavior: 'smooth' }), 160);
      }
    }), 'about-root');
    safeRender('statement', () => R.renderStatement(data.statement || []), 'statement-root');
    safeRender('publications', () => {
      state.publications = R.parsePublicationDocs(data.publications || []);
      renderCategoryBar();
      buildKeywordChips();
      syncKeywordIslandState();
      renderPublications();
    }, 'pub-list');
    safeRender('opensource', () => R.renderOpenSource(data.opensource || []), 'opensource-root');
    safeRender('talks', () => R.renderSimpleEntries(data.talks || [], 'talks-root', 'talks-count', 'Talks and invited presentations will appear here.', true), 'talks-root');
    safeRender('teaching', () => R.renderSimpleEntries(data.teaching || [], 'teaching-root', 'teaching-count', 'Teaching activities will appear here.', false), 'teaching-root');
    safeRender('service', () => R.renderSimpleEntries(data.service || [], 'service-root', 'service-count', 'Academic service and peer-review activities will appear here.', false), 'service-root');
    safeRender('education', () => R.renderTimelineCards(data.education || [], 'education-root', true), 'education-root');
    safeRender('experience', () => R.renderTimelineCards(data.experience || [], 'experience-root', false), 'experience-root');
    safeRender('contact', () => {
      R.renderContact(data.profile || []);
      document.querySelectorAll('#contact-root [data-copy-email]').forEach(btn => btn.addEventListener('click', () => copyText(btn.dataset.copyEmail, 'Email copied')));
    }, 'contact-root');

    bindCardGlare(document);
  }

  function initObservers() {
    const sections = Array.from(document.querySelectorAll('main .section-group[id]'));
    const navPills = Array.from(document.querySelectorAll('#desktop-nav .nav-pill'));
    let activeId = 'about-me';
    let clickLockUntil = 0;
    let scrollRaf = false;

    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.04 });
    sections.forEach(s => revealObs.observe(s));

    function setActiveNav(id) {
      if (!id || id === activeId) return;
      activeId = id;
      let targetPill = null;
      navPills.forEach(p => {
        const isAct = p.getAttribute('data-section') === id;
        p.classList.toggle('active', isAct);
        if (isAct) targetPill = p;
      });
      if (targetPill) moveNavSlider(targetPill);
    }

    function updateSpyOnScroll() {
      scrollRaf = false;
      if (performance.now() < clickLockUntil) return;
      const anchorY = window.scrollY + 140;
      let current = sections[0]?.id || 'about-me';
      for (let i = 0; i < sections.length; i++) {
        if (sections[i].offsetTop <= anchorY) {
          current = sections[i].id;
        } else {
          break;
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        current = sections[sections.length - 1]?.id || current;
      }
      setActiveNav(current);
    }

    window.addEventListener('scroll', () => {
      if (scrollRaf) return;
      scrollRaf = true;
      requestAnimationFrame(updateSpyOnScroll);
    }, { passive: true });

    navPills.forEach(p => {
      p.addEventListener('click', () => {
        clickLockUntil = performance.now() + 750;
        setActiveNav(p.getAttribute('data-section'));
      });
    });

    requestAnimationFrame(() => moveNavSlider(document.querySelector('#desktop-nav .nav-pill.active')));
    window.addEventListener('resize', () => moveNavSlider(document.querySelector('#desktop-nav .nav-pill.active')), { passive: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('mobile-menu-icon').innerHTML = svg('menu', 14);
    document.getElementById('news-expand-icon').innerHTML = svg('maximize-2', 11);
    document.getElementById('kw-chevron').innerHTML = svg('chevron-down', 13);
    document.getElementById('kw-clear').innerHTML = svg('x', 10);
    document.getElementById('back-top-icon').innerHTML = svg('arrow-up', 13);
    document.getElementById('close-news-btn').innerHTML = svg('x', 15);
    renderThemeIcon();

    document.getElementById('theme-toggle').addEventListener('click', () => {
      const dark = document.documentElement.classList.toggle('dark');
      try { localStorage.setItem('zj-theme', dark ? 'dark' : 'light'); } catch (e) {}
      renderThemeIcon();
    });

    const mobileMenu = document.getElementById('mobile-menu');
    document.getElementById('mobile-menu-btn').addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
    document.querySelectorAll('.mobile-nav-link').forEach(a => a.addEventListener('click', () => mobileMenu.classList.add('hidden')));

    document.getElementById('kw-toggle').addEventListener('click', (e) => {
      e.stopPropagation();
      state.kwOpen = !state.kwOpen;
      syncKeywordIslandState();
    });
    document.getElementById('kw-clear').addEventListener('click', (e) => {
      e.stopPropagation();
      state.pubKeyword = 'All';
      state.kwOpen = false;
      syncKeywordIslandState();
      renderPublications();
    });
    document.addEventListener('click', (e) => {
      const wrap = document.getElementById('keyword-dropdown');
      if (state.kwOpen && wrap && !wrap.contains(e.target)) {
        state.kwOpen = false;
        syncKeywordIslandState();
      }
    });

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
