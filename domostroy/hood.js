/* Домострой.kz: квартал вокруг офиса. Дома и улицы настоящие (OpenStreetMap), карту можно повернуть. */
window.Hood = (cv, G, o) => {
  'use strict';
  const g = cv.getContext('2d'), P = cv.parentNode; let W = 0, H = 0, D = 1, a = -0.62, va = 0, raf = 0, drag = null, dead = false, seen = o.calm ? 1 : 0;
  const TL = 0.56, ZT = 0.83, HG = 3, B = G.bld.map((b, i) => { const p = []; let ar = 0; for (let j = 0; j < b.length; j += 2) p.push([b[j], b[j + 1]]); p.forEach((q, j) => { const r = p[(j + 1) % p.length]; ar += q[0] * r[1] - r[0] * q[1]; }); if (ar < 0) p.reverse(); const c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]); return { p, c, h: Math.max(1, G.lev[i] || 2) * HG + 1.5, n: G.lev[i] || 2, me: i === G.off }; }).filter((b) => Math.hypot(b.c[0], b.c[1]) < 520);
  const RW = { s: 24, t: 14, r: 7 }, GL = { s: 3.4, t: 2.4, r: 0 };
  const NM = [['Сатпаева', -92, 283, -46, 181], ['Сатпаева', 60, -52, 120, -184], ['Куйши Дина', 90, 70, 230, 134], ['Куйши Дина', -300, -13, -170, -29], ['Майлина', -170, -281, -20, -212], ['Майлина', 230, -97, 380, -29], ['Петрова', -330, 327, -190, 327], ['Жирентаева', 215, 316, 262, 201]];
  const size = () => { W = P.clientWidth; H = P.clientHeight; D = Math.min(2, window.devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; cv.style.width = W + 'px'; cv.style.height = H + 'px'; };
  const tape = (x1, y1, x2, y2) => { const q = g.createLinearGradient(x1, y1, x2, y2); q.addColorStop(0, '#9A7433'); q.addColorStop(0.42, '#D9B765'); q.addColorStop(0.55, '#F6E3B0'); q.addColorStop(0.7, '#CDA650'); q.addColorStop(1, '#9A7433'); return q; };
  function draw() {
    const s = Math.max(W / (W > 700 ? 640 : 470), H / 560), ca = Math.cos(a), sa = Math.sin(a), cx = W * 0.5, cy = H * 0.6, k = seen;
    const pr = (x, y, z) => { const xr = x * ca - y * sa, yr = x * sa + y * ca; return [cx + xr * s, cy - yr * s * TL - (z || 0) * k * s * ZT]; }, dep = (x, y) => x * sa + y * ca;
    g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = '#364145'; g.fillRect(0, 0, W, H); g.lineJoin = 'round'; g.lineCap = 'round';
    const road = (r, w, c) => { g.beginPath(); for (let i = 0; i < r.length; i += 2) { const q = pr(r[i], r[i + 1]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
    G.roads.forEach(([c, , r]) => road(r, RW[c] * s * 0.78, '#48555A')); G.roads.forEach(([c, , r]) => { if (GL[c]) road(r, GL[c], tape(0, H * 0.1, W, H * 0.9)); });
    B.sort((p, q) => dep(q.c[0], q.c[1]) - dep(p.c[0], p.c[1])).forEach((b) => {
      const n = b.p.length, z = b.h, top = b.p.map((q) => pr(q[0], q[1], z)); if (top.every((q) => q[0] < -60 || q[0] > W + 60 || q[1] > H + 160 || q[1] < -60)) return;
      for (let i = 0; i < n; i++) {
        const p = b.p[i], q = b.p[(i + 1) % n], nx = q[1] - p[1], ny = -(q[0] - p[0]), l = Math.hypot(nx, ny) || 1, vy = (nx * sa + ny * ca) / l, vx = (nx * ca - ny * sa) / l; if (vy >= -0.02) continue;
        const e = pr(p[0], p[1]), f = pr(q[0], q[1]), t = top[(i + 1) % n], u = top[i], v = 0.5 + 0.5 * vx; g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(f[0], f[1]); g.lineTo(t[0], t[1]); g.lineTo(u[0], u[1]); g.closePath();
        const m = (A, C) => `rgb(${A.map((x, j) => Math.round(x + (C[j] - x) * v)).join(',')})`; g.fillStyle = b.me ? m([196, 178, 138], [246, 232, 200]) : m([66, 78, 82], [112, 126, 130]); g.fill();
        if (k > 0.6) { g.lineWidth = 1; g.strokeStyle = b.me ? 'rgba(60,45,20,.28)' : 'rgba(20,28,30,.2)'; g.beginPath(); for (let j = 1; j < b.n; j++) { const y = j * HG, c = pr(p[0], p[1], y), d = pr(q[0], q[1], y); g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); } g.stroke(); }
        if (b.me) { const c = pr(p[0], p[1], 9), d = pr(q[0], q[1], 9), c2 = pr(p[0], p[1], 12), d2 = pr(q[0], q[1], 12); g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.lineTo(d2[0], d2[1]); g.lineTo(c2[0], c2[1]); g.closePath(); g.fillStyle = '#C48A1E'; g.fill(); }
      }
      g.beginPath(); top.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = b.me ? '#FBF0D4' : '#8A999D'; g.fill(); if (b.me) { g.lineWidth = 2; g.strokeStyle = '#C9A557'; g.stroke(); }
    });
    g.font = `600 ${W > 700 ? 14 : 12.500}px "Dt", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lw = W > 700 ? 82 : 70, e0 = pr(-5, -6, 25.5), ly = e0[1] - (W > 700 ? 94 : 76) * k;
    NM.forEach(([n, x1, y1, x2, y2]) => { let p = pr(x1, y1), q = pr(x2, y2); if (q[0] < p[0]) [p, q] = [q, p]; const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; if (x < 34 || x > W - 34 || y < 14 || y > H - 10 || (Math.abs(x - e0[0]) < lw + 26 && Math.abs(y - ly) < 44) || Math.hypot(x - e0[0], y - e0[1]) < 34) return; g.save(); g.translate(x, y); g.rotate(Math.atan2(q[1] - p[1], q[0] - p[0])); g.lineWidth = 4; g.strokeStyle = 'rgba(38,46,49,.9)'; g.strokeText(o.st[n] || n, 0, 0); g.fillStyle = '#fff'; g.fillText(o.st[n] || n, 0, 0); g.restore(); });
    const e = pr(-5, -6, 25.5), y = e[1] - (W > 700 ? 74 : 58) * k; g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(e[0], y); g.lineWidth = 3; g.strokeStyle = '#D9B765'; g.stroke(); g.font = `600 ${W > 700 ? 19 : 16}px "Dt", sans-serif`; const w = g.measureText(o.name).width + 28, h = W > 700 ? 38 : 33, x = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, e[0]));
    g.beginPath(); g.moveTo(x - w / 2 + 5, y - h); g.lineTo(x + w / 2 + 5, y - h); g.lineTo(x + w / 2 - 5, y); g.lineTo(x - w / 2 - 5, y); g.closePath(); g.fillStyle = tape(x - w / 2, y, x + w / 2, y - h); g.fill(); g.fillStyle = '#1D2527'; g.fillText(o.name, x, y - h / 2 + 1);
  }
  const loop = () => { raf = 0; if (dead) return; let more = false; if (seen > 0 && seen < 1) { seen = Math.min(1, seen + 0.035 * (1.4 - seen)); more = true; } if (!drag && Math.abs(va) > 0.0004) { a += va; va *= 0.93; more = true; } draw(); if (more) run(); }, run = () => { if (!raf && !dead) raf = requestAnimationFrame(loop); };
  const dn = (e) => { drag = { x: e.clientX, a }; va = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} }, mv = (e) => { if (!drag) return; const n = drag.a + (e.clientX - drag.x) * 0.0075; va = (n - a) * 0.6; a = n; run(); }, upp = () => { if (drag) { drag = null; run(); } };
  cv.addEventListener('pointerdown', dn); cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', upp); cv.addEventListener('pointercancel', upp);
  size(); draw(); const ro = new ResizeObserver(() => { if (P.clientWidth !== W || P.clientHeight !== H) { size(); run(); } }); ro.observe(P);
  const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); if (!seen) seen = 0.02; run(); } }, { threshold: 0.25 }); io.observe(cv); if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
  return { kill: () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); } };
};
