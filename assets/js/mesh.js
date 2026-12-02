window.PolyMesh = (function () {
  function init(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    let width = 0, height = 0, nodes = [], rafId = null, running = true;
    const mouse = { x: -9999, y: -9999, active: false };

    const PAD = 56;
    const LINK_DIST = 152;
    const LINK_DIST_SQ = LINK_DIST * LINK_DIST;
    const GRAB_DIST = 215;
    const GRAB_DIST_SQ = GRAB_DIST * GRAB_DIST;
    const REPEL_DIST_SQ = 58 * 58; // Soft anti-clumping keeps dots evenly dispersed

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('pointerleave', () => { mouse.active = false; });
    window.addEventListener('blur', () => { mouse.active = false; });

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

      // Stratified jittered grid spawning -> evenly dispersed across entire viewport & edges
      const targetCount = Math.min(96, Math.max(52, Math.floor((width * height) / 12000)));
      const totalW = width + PAD * 2;
      const totalH = height + PAD * 2;
      const aspect = totalW / Math.max(1, totalH);
      const cols = Math.max(5, Math.round(Math.sqrt(targetCount * aspect)));
      const rows = Math.max(4, Math.round(targetCount / cols));
      const cellW = totalW / cols;
      const cellH = totalH / rows;

      nodes = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          nodes.push({
            x: -PAD + (c + 0.15 + Math.random() * 0.7) * cellW,
            y: -PAD + (r + 0.15 + Math.random() * 0.7) * cellH,
            vx: (Math.random() - 0.5) * 0.42,
            vy: (Math.random() - 0.5) * 0.42,
            r: Math.random() * 1.15 + 1.35
          });
        }
      }
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains('dark');
      const lineRgb = isDark ? '147, 197, 253' : '30, 64, 118';
      const grabRgb = isDark ? '96, 165, 250' : '29, 99, 220';
      const len = nodes.length;
      const minX = -PAD, maxX = width + PAD;
      const minY = -PAD, maxY = height + PAD;

      // 1. Update positions + single batched path for all dots
      ctx.beginPath();
      for (let i = 0; i < len; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (mouse.active) {
          const mdx = mouse.x - n.x;
          const mdy = mouse.y - n.y;
          const md2 = mdx * mdx + mdy * mdy;
          if (md2 < GRAB_DIST_SQ && md2 > 2800) {
            n.x += mdx * 0.007;
            n.y += mdy * 0.007;
          }
        }

        if (n.x < minX) { n.x = minX; n.vx = Math.abs(n.vx); }
        else if (n.x > maxX) { n.x = maxX; n.vx = -Math.abs(n.vx); }
        if (n.y < minY) { n.y = minY; n.vy = Math.abs(n.vy); }
        else if (n.y > maxY) { n.y = maxY; n.vy = -Math.abs(n.vy); }

        ctx.moveTo(n.x + n.r, n.y);
        ctx.arc(n.x, n.y, n.r, 0, 6.283185);
      }
      ctx.fillStyle = isDark ? 'rgba(147, 197, 253, 0.56)' : 'rgba(30, 64, 118, 0.44)';
      ctx.fill();

      // 2. Bucketed batched strokes + soft anti-clump dispersion
      const b0 = [], b1 = [], b2 = [];
      for (let i = 0; i < len; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < len; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK_DIST_SQ) {
            if (d2 < REPEL_DIST_SQ && d2 > 1) {
              const push = 0.0018;
              a.x += dx * push;
              a.y += dy * push;
              b.x -= dx * push;
              b.y -= dy * push;
            }
            const ratio = 1 - d2 / LINK_DIST_SQ;
            if (ratio > 0.66) b2.push(a.x, a.y, b.x, b.y);
            else if (ratio > 0.33) b1.push(a.x, a.y, b.x, b.y);
            else b0.push(a.x, a.y, b.x, b.y);
          }
        }
      }

      const tiers = [
        [b0, isDark ? 0.11 : 0.085],
        [b1, isDark ? 0.21 : 0.165],
        [b2, isDark ? 0.33 : 0.26]
      ];
      ctx.lineWidth = 0.92;
      for (let t = 0; t < tiers.length; t++) {
        const segs = tiers[t][0];
        if (!segs.length) continue;
        ctx.beginPath();
        for (let k = 0; k < segs.length; k += 4) {
          ctx.moveTo(segs[k], segs[k + 1]);
          ctx.lineTo(segs[k + 2], segs[k + 3]);
        }
        ctx.strokeStyle = `rgba(${lineRgb},${tiers[t][1]})`;
        ctx.stroke();
      }

      // 3. Instant crisp mouse grab-lines
      if (mouse.active) {
        ctx.lineWidth = 1.15;
        for (let i = 0; i < len; i++) {
          const n = nodes[i];
          const dx = mouse.x - n.x;
          const dy = mouse.y - n.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < GRAB_DIST_SQ) {
            const alpha = (1 - Math.sqrt(d2) / GRAB_DIST) * (isDark ? 0.56 : 0.46);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${grabRgb},${alpha.toFixed(3)})`;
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
      resizeTimer = setTimeout(resize, 100);
    }, { passive: true });
    rafId = requestAnimationFrame(draw);
  }
  return { init };
})();
