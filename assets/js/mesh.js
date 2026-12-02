window.PolyMesh = (function () {
  function init(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    let width = 0, height = 0, nodes = [], rafId = null, running = true;
    const mouse = { x: -9999, y: -9999, active: false };

    const LINK_DIST = 152;
    const LINK_DIST_SQ = LINK_DIST * LINK_DIST;
    const MOUSE_DIST = 185;
    const MOUSE_DIST_SQ = MOUSE_DIST * MOUSE_DIST;
    const FACET_DIST_SQ = 160 * 160;

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    }, { passive: true });
    window.addEventListener('mouseleave', () => { mouse.active = false; });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
      } else {
        running = true;
        rafId = requestAnimationFrame(draw);
      }
    });

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(54, Math.max(26, Math.floor((width * height) / 22000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        r: Math.random() * 1.5 + 1.3
      }));
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.classList.contains('dark');
      const lineRgb = isDark ? '147, 197, 253' : '30, 64, 118';
      const facetRgb = isDark ? '96, 165, 250' : '29, 99, 220';
      const dotColor = isDark ? 'rgba(147, 197, 253, 0.50)' : 'rgba(30, 64, 118, 0.36)';
      const nearMouse = [];
      const len = nodes.length;

      ctx.fillStyle = dotColor;
      for (let i = 0; i < len; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (mouse.active) {
          const mdx = mouse.x - n.x;
          const mdy = mouse.y - n.y;
          const md2 = mdx * mdx + mdy * mdy;
          if (md2 < MOUSE_DIST_SQ) {
            nearMouse.push({ node: n, d2: md2 });
            if (md2 > 1156) {
              n.x += mdx * 0.0022;
              n.y += mdy * 0.0022;
            }
          }
        }

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, 6.283185);
        ctx.fill();

        for (let j = i + 1; j < len; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK_DIST_SQ) {
            const alpha = (1 - Math.sqrt(d2) / LINK_DIST) * (isDark ? 0.26 : 0.20);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${lineRgb},${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.95;
            ctx.stroke();
          }
        }
      }

      if (mouse.active && nearMouse.length >= 2) {
        nearMouse.sort((a, b) => a.d2 - b.d2);
        const cap = Math.min(6, nearMouse.length);
        for (let i = 0; i < cap; i++) {
          const a = nearMouse[i].node;
          const dA = Math.sqrt(nearMouse[i].d2);
          const edgeAlpha = (1 - dA / MOUSE_DIST) * (isDark ? 0.48 : 0.38);
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(a.x, a.y);
          ctx.strokeStyle = `rgba(${facetRgb},${edgeAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.15;
          ctx.stroke();

          for (let j = i + 1; j < cap; j++) {
            const b = nearMouse[j].node;
            const abx = a.x - b.x;
            const aby = a.y - b.y;
            if (abx * abx + aby * aby < FACET_DIST_SQ) {
              const dB = Math.sqrt(nearMouse[j].d2);
              const faceAlpha = (1 - Math.max(dA, dB) / MOUSE_DIST) * (isDark ? 0.13 : 0.10);
              ctx.beginPath();
              ctx.moveTo(mouse.x, mouse.y);
              ctx.lineTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.closePath();
              ctx.fillStyle = `rgba(${facetRgb},${faceAlpha.toFixed(3)})`;
              ctx.fill();
            }
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    }

    resize();
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    }, { passive: true });
    rafId = requestAnimationFrame(draw);
  }
  return { init };
})();
