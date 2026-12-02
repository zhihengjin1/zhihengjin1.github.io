window.PolyMesh = (function () {
  function init(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    let width = 0, height = 0, nodes = [], rafId = null, running = true;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };

    const LINK_DIST = 165;
    const LINK_DIST_SQ = LINK_DIST * LINK_DIST;
    const GRAB_DIST = 230;
    const GRAB_DIST_SQ = GRAB_DIST * GRAB_DIST;
    const FACET_DIST_SQ = 175 * 175;

    window.addEventListener('mousemove', (e) => {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
      if (!mouse.active) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }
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
      const count = Math.min(108, Math.max(46, Math.floor((width * height) / 11500)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.24,
        ox: 0,
        oy: 0,
        r: Math.random() * 1.6 + 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.018
      }));
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      if (mouse.active) {
        mouse.x += (mouse.tx - mouse.x) * 0.18;
        mouse.y += (mouse.ty - mouse.y) * 0.18;
      }

      const isDark = document.documentElement.classList.contains('dark');
      const lineRgb = isDark ? '147, 197, 253' : '25, 58, 112';
      const grabRgb = isDark ? '96, 165, 250' : '29, 99, 220';
      const len = nodes.length;
      const nearMouse = [];

      for (let i = 0; i < len; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        n.phase += n.speed;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        let targetOx = 0;
        let targetOy = 0;
        let boost = 0;
        if (mouse.active) {
          const mdx = mouse.x - n.x;
          const mdy = mouse.y - n.y;
          const md2 = mdx * mdx + mdy * mdy;
          if (md2 < GRAB_DIST_SQ) {
            const dist = Math.sqrt(md2);
            const ratio = 1 - dist / GRAB_DIST;
            const pull = ratio * 0.12;
            targetOx = mdx * pull;
            targetOy = mdy * pull;
            boost = ratio;
            nearMouse.push({ node: n, dist });
          }
        }
        n.ox += (targetOx - n.ox) * 0.11;
        n.oy += (targetOy - n.oy) * 0.11;
        n.rx = n.x + n.ox;
        n.ry = n.y + n.oy;

        const twinkle = 0.72 + 0.28 * Math.sin(n.phase);
        const dotAlpha = ((isDark ? 0.58 : 0.48) * twinkle + boost * 0.32).toFixed(3);
        const radius = n.r + boost * 1.15;

        ctx.beginPath();
        ctx.arc(n.rx, n.ry, radius, 0, 6.283185);
        ctx.fillStyle = boost > 0.15 ? `rgba(${grabRgb},${dotAlpha})` : `rgba(${lineRgb},${dotAlpha})`;
        ctx.fill();
      }

      // Calm constellation lines between nearby dots
      for (let i = 0; i < len; i++) {
        const n = nodes[i];
        for (let j = i + 1; j < len; j++) {
          const m = nodes[j];
          const dx = n.rx - m.rx;
          const dy = n.ry - m.ry;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK_DIST_SQ) {
            const alpha = (1 - Math.sqrt(d2) / LINK_DIST) * (isDark ? 0.34 : 0.26);
            ctx.beginPath();
            ctx.moveTo(n.rx, n.ry);
            ctx.lineTo(m.rx, m.ry);
            ctx.strokeStyle = `rgba(${lineRgb},${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.0;
            ctx.stroke();
          }
        }
      }

      // Clear, lively mouse grab-lines + subtle translucent polyhedron facets
      if (mouse.active && nearMouse.length > 0) {
        nearMouse.sort((a, b) => a.dist - b.dist);
        const cap = Math.min(9, nearMouse.length);

        for (let i = 0; i < cap; i++) {
          const a = nearMouse[i].node;
          const dA = nearMouse[i].dist;
          const edgeAlpha = (1 - dA / GRAB_DIST) * (isDark ? 0.62 : 0.54);
          ctx.beginPath();
          ctx.moveTo(a.rx, a.ry);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${grabRgb},${edgeAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.3;
          ctx.stroke();

          for (let j = i + 1; j < cap; j++) {
            const b = nearMouse[j].node;
            const abx = a.rx - b.rx;
            const aby = a.ry - b.ry;
            if (abx * abx + aby * aby < FACET_DIST_SQ) {
              const faceAlpha = (1 - Math.max(dA, nearMouse[j].dist) / GRAB_DIST) * (isDark ? 0.11 : 0.085);
              ctx.beginPath();
              ctx.moveTo(mouse.x, mouse.y);
              ctx.lineTo(a.rx, a.ry);
              ctx.lineTo(b.rx, b.ry);
              ctx.closePath();
              ctx.fillStyle = `rgba(${grabRgb},${faceAlpha.toFixed(3)})`;
              ctx.fill();
            }
          }
        }

        // Subtle cursor vertex glow
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 2.8, 0, 6.283185);
        ctx.fillStyle = `rgba(${grabRgb}, 0.62)`;
        ctx.fill();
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
