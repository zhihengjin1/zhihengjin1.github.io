window.ContentLoader = (function () {
  const MODULES = [
    ['profile', 'content/profile/index.json'],
    ['news', 'content/news/index.json'],
    ['about', 'content/about/index.json'],
    ['statement', 'content/statement/index.json'],
    ['publications', 'content/publications/index.json'],
    ['opensource', 'content/opensource/index.json'],
    ['presentations', 'content/presentations/index.json'],
    ['teaching', 'content/teaching/index.json'],
    ['service', 'content/service/index.json'],
    ['education', 'content/education/index.json'],
    ['experience', 'content/experience/index.json'],
    ['contact', 'content/contact/index.json']
  ];

  const utf8Decoder = new TextDecoder('utf-8');

  async function fetchUtf8(path) {
    const res = await fetch(path, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status} (${path})`);
    const buf = await res.arrayBuffer();
    return utf8Decoder.decode(buf).replace(/^\uFEFF/, '');
  }

  async function fetchManifestDocs(manifestPath) {
    const manifest = JSON.parse(await fetchUtf8(manifestPath));
    const paths = Array.isArray(manifest.items) ? manifest.items : [];
    const settled = await Promise.allSettled(paths.map(p => fetchUtf8(p)));
    return settled.filter(r => r.status === 'fulfilled').map(r => r.value);
  }

  async function loadAll() {
    const forceLive = new URLSearchParams(window.location.search).get('live') === '1';
    if (!forceLive && window.__CONTENT_BUNDLE__ && typeof window.__CONTENT_BUNDLE__ === 'object') {
      return window.__CONTENT_BUNDLE__;
    }
    const settled = await Promise.allSettled(MODULES.map(([, path]) => fetchManifestDocs(path)));
    const data = {};
    MODULES.forEach(([key], idx) => {
      data[key] = settled[idx].status === 'fulfilled' ? settled[idx].value : [];
    });
    return data;
  }

  return { loadAll };
})();
