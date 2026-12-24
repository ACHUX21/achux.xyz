/**
 * Atmospheric catenary power-line & lavender signal-pulse canvas for the hero.
 * Inspired by dusk Dalian utility wires and Serial Experiments Lain.
 * Automatically pauses when offscreen or under prefers-reduced-motion.
 */

export function initWiredCanvas(canvasEl) {
  if (!canvasEl) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let isVisible = true;
  let pointerX = 0.5;
  let pointerY = 0.5;

  // Overhead catenary wire anchors (normalized coordinates matching dusk plate)
  const wires = [
    { x0: -0.04, y0: 0.14, x1: 1.04, y1: 0.04, sag: 0.11, alpha: 0.22 },
    { x0: -0.02, y0: 0.24, x1: 1.04, y1: 0.12, sag: 0.14, alpha: 0.16 },
    { x0: 0.18,  y0: -0.02, x1: 1.04, y1: 0.28, sag: 0.10, alpha: 0.14 },
    { x0: -0.04, y0: 0.36, x1: 0.72, y1: 0.08, sag: 0.09, alpha: 0.12 },
  ];

  // Luminous lavender signal packets traveling smoothly along wires
  const pulses = [
    { wire: 0, t: 0.12, speed: 0.0018, len: 0.08, size: 2.2 },
    { wire: 1, t: 0.58, speed: 0.0014, len: 0.07, size: 1.9 },
    { wire: 2, t: 0.34, speed: 0.0021, len: 0.09, size: 2.1 },
    { wire: 3, t: 0.78, speed: 0.0016, len: 0.06, size: 1.8 },
    { wire: 0, t: 0.68, speed: 0.0013, len: 0.06, size: 1.6 },
  ];

  function quadPoint(wire, t, sway) {
    const x0 = wire.x0 * width;
    const y0 = wire.y0 * height;
    const x1 = wire.x1 * width;
    const y1 = wire.y1 * height;
    const cx = (x0 + x1) * 0.5 + sway * 14;
    const cy = Math.max(y0, y1) + wire.sag * height + sway * 10;
    const mt = 1 - t;
    return {
      x: mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
      y: mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
    };
  }

  function resize() {
    const rect = canvasEl.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvasEl.width = Math.round(width * dpr);
    canvasEl.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduced) drawFrame(0);
  }

  function drawFrame(time) {
    ctx.clearRect(0, 0, width, height);
    const sway = reduced ? 0 : (pointerX - 0.5) * 0.7 + Math.sin(time * 0.0007) * 0.15;

    // Subtle overhead catenary wires
    wires.forEach((w) => {
      const x0 = w.x0 * width;
      const y0 = w.y0 * height;
      const x1 = w.x1 * width;
      const y1 = w.y1 * height;
      const cx = (x0 + x1) * 0.5 + sway * 14;
      const cy = Math.max(y0, y1) + w.sag * height + sway * 10;

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.strokeStyle = `rgba(200, 162, 255, ${w.alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    if (reduced) return;

    // Traveling lavender packet sparks along the catenary curves
    pulses.forEach((p) => {
      p.t = (p.t + p.speed) % 1.18;
      if (p.t > 1) return;

      const w = wires[p.wire];
      const head = quadPoint(w, p.t, sway);
      const tailT = Math.max(0, p.t - p.len);
      const tail = quadPoint(w, tailT, sway);

      const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
      grad.addColorStop(0, 'rgba(167, 116, 255, 0)');
      grad.addColorStop(0.65, 'rgba(200, 162, 255, 0.45)');
      grad.addColorStop(1, 'rgba(244, 240, 249, 0.92)');

      ctx.beginPath();
      ctx.moveTo(tail.x, tail.y);
      const mid = quadPoint(w, (p.t + tailT) * 0.5, sway);
      ctx.quadraticCurveTo(mid.x, mid.y, head.x, head.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Soft node halo
      const halo = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, p.size * 5);
      halo.addColorStop(0, 'rgba(225, 204, 255, 0.85)');
      halo.addColorStop(0.45, 'rgba(167, 116, 255, 0.30)');
      halo.addColorStop(1, 'rgba(167, 116, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(head.x, head.y, p.size * 5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function loop(time) {
    if (!isVisible) {
      rafId = null;
      return;
    }
    drawFrame(time);
    rafId = requestAnimationFrame(loop);
  }

  const heroSection = canvasEl.closest('.hero');
  if (heroSection && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible && !reduced && !rafId) {
          rafId = requestAnimationFrame(loop);
        }
      },
      { threshold: 0.02 }
    );
    io.observe(heroSection);

    heroSection.addEventListener(
      'pointermove',
      (e) => {
        const r = heroSection.getBoundingClientRect();
        pointerX = (e.clientX - r.left) / Math.max(1, r.width);
        pointerY = (e.clientY - r.top) / Math.max(1, r.height);
      },
      { passive: true }
    );
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();
  if (!reduced) {
    rafId = requestAnimationFrame(loop);
  }
}
