window.PolyMesh = (function () {
  function init(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    let width = 0, height = 0, nodes = [], rafId = null, running = true;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };

    const LINK_DIST = 148;
    const LINK_DIST_SQ = LINK_DIST * LINK_DIST;
    const GRAB_DIST = 175;
    const GRAB_DIST_SQ = GRAB_DIST * GRAB_DIST;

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
      const count = Math.min(58, Math.max(28, Math.floor((width * height) / 21000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        ox: 0,
        oy: 0,
        r: Math.random() * 1.2 + 1.2
      }));
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      // Smoothly ease cursor position for gentle, non-jittery follow
      if (mouse.active) {
        mouse.x += (mouse.tx - mouse.x) * 0.14;
        mouse.y += (mouse.ty - mouse.y) * 0.14;
      }

      const isDark = document.documentElement.classList.contains('dark');
      const lineRgb = isDark ? '147, 197, 253' : '30, 64, 118';
      const grabRgb = isDark ? '96, 165, 250' : '29, 99, 220';
      const dotColor = isDark ? 'rgba(147, 197, 253, 0.45)' : 'rgba(30, 64, 118, 0.32)';
      const len = nodes.length;

      ctx.fillStyle = dotColor;
      for (let i = 0; i < len; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        // Subtle bounded magnetic follow (max ~10px offset, smoothly returns when cursor leaves)
        let targetOx = 0;
        let targetOy = 0;
        if (mouse.active) {
          const mdx = mouse.x - n.x;
          const mdy = mouse.y - n.y;
          const md2 = mdx * mdx + mdy * mdy;
          if (md2 < GRAB_DIST_SQ) {
            const dist = Math.sqrt(md2);
            const pull = (1 - dist / GRAB_DIST) * 0.08;
            targetOx = mdx * pull;
            targetOy = mdy * pull;
          }
        }
        n.ox += (targetOx - n.ox) * 0.08;
        n.oy += (targetOy - n.oy) * 0.08;
        n.rx = n.x + n.ox;
        n.ry = n.y + n.oy;

        ctx.beginPath();
        ctx.arc(n.rx, n.ry, n.r, 0, 6.283185);
        ctx.fill();
      }

      // Calm geometric constellation lines between nearby nodes
      for (let i = 0; i < len; i++) {
        const n = nodes[i];
        for (let j = i + 1; j < len; j++) {
          const m = nodes[j];
          const dx = n.rx - m.rx;
          const dy = n.ry - m.ry;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK_DIST_SQ) {
            const alpha = (1 - Math.sqrt(d2) / LINK_DIST) * (isDark ? 0.24 : 0.18);
            ctx.beginPath();
            ctx.moveTo(n.rx, n.ry);
            ctx.lineTo(m.rx, m.ry);
            ctx.strokeStyle = `rgba(${lineRgb},${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        // Delicate grab-lines connecting nearby nodes to cursor (Mao-style)
        if (mouse.active) {
          const mdx = mouse.x - n.rx;
          const mdy = mouse.y - n.ry;
          const md2 = mdx * mdx + mdy * mdy;
          if (md2 < GRAB_DIST_SQ) {
            const alpha = (1 - Math.sqrt(md2) / GRAB_DIST) * (isDark ? 0.38 : 0.28);
            ctx.beginPath();
            ctx.moveTo(n.rx, n.ry);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${grabRgb},${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.95;
            ctx.stroke();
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
