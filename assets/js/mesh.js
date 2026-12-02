window.PolyMesh = (function () {
  function init(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0, nodes = [], rafId = null, running = true;
    const mouse = { x: -9999, y: -9999, active: false };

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
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      const count = Math.min(82, Math.max(36, Math.floor((width * height) / 14500)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.36,
        vy: (Math.random() - 0.5) * 0.36,
        r: Math.random() * 1.8 + 1.4
      }));
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.classList.contains('dark');
      const lineRgb = isDark ? '147, 197, 253' : '30, 64, 118';
      const facetRgb = isDark ? '96, 165, 250' : '29, 99, 220';
      const dotColor = isDark ? 'rgba(147, 197, 253, 0.52)' : 'rgba(30, 64, 118, 0.38)';
      const nearMouse = [];

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (mouse.active) {
          const mdx = mouse.x - n.x;
          const mdy = mouse.y - n.y;
          const mdist = Math.hypot(mdx, mdy);
          if (mdist < 190) {
            nearMouse.push({ node: n, dist: mdist });
            if (mdist > 34) {
              n.x += mdx * 0.0024;
              n.y += mdy * 0.0024;
            }
          }
        }

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < 155) {
            const alpha = (1 - dist / 155) * (isDark ? 0.28 : 0.22);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${lineRgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.0;
            ctx.stroke();
          }
        }
      }

      if (mouse.active && nearMouse.length >= 2) {
        nearMouse.sort((a, b) => a.dist - b.dist);
        const active = nearMouse.slice(0, 7);
        for (let i = 0; i < active.length; i++) {
          const a = active[i].node;
          const dA = active[i].dist;
          const edgeAlpha = (1 - dA / 190) * (isDark ? 0.52 : 0.42);
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(a.x, a.y);
          ctx.strokeStyle = `rgba(${facetRgb}, ${edgeAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.stroke();

          for (let j = i + 1; j < active.length; j++) {
            const b = active[j].node;
            if (Math.hypot(a.x - b.x, a.y - b.y) < 165) {
              const faceAlpha = (1 - Math.max(dA, active[j].dist) / 190) * (isDark ? 0.14 : 0.11);
              ctx.beginPath();
              ctx.moveTo(mouse.x, mouse.y);
              ctx.lineTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.closePath();
              ctx.fillStyle = `rgba(${facetRgb}, ${faceAlpha.toFixed(3)})`;
              ctx.fill();
            }
          }
        }
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${facetRgb}, 0.55)`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    rafId = requestAnimationFrame(draw);
  }
  return { init };
})();
