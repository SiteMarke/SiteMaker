/* Домострой.kz: золотая лента со стен офиса. Одни и те же полосы складываются в узор стены, план квартиры, карту районов и шкалу бюджета. */
(() => {
'use strict';
const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const DK = [150, 116, 56], MD = [216, 182, 108], HI = [255, 246, 218];
const rgb = (a, b, t, al) => `rgba(${Math.round(mix(a[0], b[0], t))},${Math.round(mix(a[1], b[1], t))},${Math.round(mix(a[2], b[2], t))},${al})`;
const seed = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

window.Tape = (cv) => {
  const g = cv.getContext('2d'); let W = 0, H = 0, D = 1, S = [], thin = [], fills = [], fclip = null, t0 = 0, dur = 0, stag = 0, raf = 0, thinA = 1, thinFrom = 1, alive = true;
  const L = { x: 0, y: 0, tx: 0, ty: 0, h: 150 };
  const size = (w, h) => { D = Math.min(2, window.devicePixelRatio || 1); W = w; H = h; cv.width = Math.round(w * D); cv.height = Math.round(h * D); cv.style.width = w + 'px'; cv.style.height = h + 'px'; };
  const pol = (s) => { const dx = s[2] - s[0], dy = s[3] - s[1]; return { cx: (s[0] + s[2]) / 2, cy: (s[1] + s[3]) / 2, an: Math.atan2(dy, dx), len: Math.hypot(dx, dy), w: s[4], a: s[5] == null ? 1 : s[5] }; };
  const now = (s, t) => {
    const k = dur ? ease(clamp((t - t0 - s.dl) / dur, 0, 1)) : 1, a = s.f, b = s.t, r = { an: mix(a.an, b.an, k), len: mix(a.len, b.len, k), w: mix(a.w, b.w, k), a: mix(a.a, b.a, k) };
    if (s.gr) { const e = mix(a.len, b.len, k) / 2, q = s.gr; r.cx = q[0] + Math.cos(b.an) * e; r.cy = q[1] + Math.sin(b.an) * e; r.an = b.an; } else { r.cx = mix(a.cx, b.cx, k); r.cy = mix(a.cy, b.cy, k); }
    return r;
  };
  function to(list, o) {
    o = o || {}; const t = performance.now(), A = S.map((s) => ({ ...now(s, t), z: s.z })).filter((s) => s.a > 0.02 && s.len > 0.5), B = list.map(pol), used = new Set(), done = new Set(), P = [];
    if (!o.now && !o.lay) { A.forEach((a, i) => B.forEach((b, j) => { let d = b.an - a.an; d -= PI * Math.round(d / PI); P.push([Math.hypot(a.cx - b.cx, a.cy - b.cy) + Math.abs(d) * 46 + Math.abs(a.len - b.len) * 0.22, i, j, d]); })); P.sort((x, y) => x[0] - y[0]); }
    const N = [], rk = (c) => stag * clamp((c.cx / (W || 1)) * 0.7 + (c.cy / (H || 1)) * 0.3, 0, 1);
    dur = o.now ? 0 : o.dur || 720; stag = o.now ? 0 : o.stag == null ? 260 : o.stag; t0 = t + (o.wait || 0);
    for (const [, i, j, d] of P) if (!used.has(i) && !done.has(j)) { used.add(i); done.add(j); const a = A[i], b = B[j]; N.push({ f: { ...a }, t: { ...b, an: a.an + d }, dl: rk(b), z: a.z, j }); }
    A.forEach((a, i) => { if (!used.has(i) && !o.now) N.push({ f: a, t: { ...a, len: 0, a: 0 }, dl: rk(a) * 0.5, z: a.z, j: 999 }); });
    B.forEach((b, j) => { if (done.has(j)) return; const s = list[j]; N.push(o.now ? { f: b, t: b, dl: 0, z: seed(j), j } : { f: { ...b, len: 0 }, t: b, dl: o.lay ? j * (o.gap || 60) : rk(b) + stag * 0.4, gr: [s[0], s[1]], z: seed(j), j }); });
    S = N.sort((a, b) => a.j - b.j); thinFrom = o.now ? 1 : 0; thinA = o.now ? 1 : 0; run();
  }
  const setThin = (l) => { thin = l || []; }, setFills = (l, c) => { fills = l || []; fclip = c || null; run(); };
  const quad = (c, s, w, e, k) => { const ux = Math.cos(s.an), uy = Math.sin(s.an), h = w / 2, l = s.len / 2, a = (k - 0.5) * h * 0.9, b = (seed(k * 97) - 0.5) * h * 0.9; c.beginPath(); c.moveTo(s.cx - ux * (l + a) - uy * -h + e[0], s.cy - uy * (l + a) + ux * -h + e[1]); c.lineTo(s.cx + ux * (l + b) - uy * -h + e[0], s.cy + uy * (l + b) + ux * -h + e[1]); c.lineTo(s.cx + ux * (l - b) - uy * h + e[0], s.cy + uy * (l - b) + ux * h + e[1]); c.lineTo(s.cx - ux * (l - a) - uy * h + e[0], s.cy - uy * (l - a) + ux * h + e[1]); c.closePath(); };
  function strip(s, z) {
    if (s.len < 0.8 || s.a < 0.01) return; const ux = Math.cos(s.an), uy = Math.sin(s.an), x1 = s.cx - ux * s.len / 2, y1 = s.cy - uy * s.len / 2, px = L.x - x1, py = L.y - y1, al = (px * ux + py * uy) / s.len, ds = Math.abs(px * uy - py * ux);
    const Z = 170 + W * 0.17, pk = 1 / (1 + (ds / Z) * (ds / Z)), sp = clamp((80 + ds * 0.5) / s.len, 0.05, 4), base = clamp(0.34 + 0.5 * Math.abs(ux * 0.36 + uy * 0.93) + (z - 0.5) * 0.2, 0, 1);
    g.globalAlpha = s.a; g.fillStyle = 'rgba(14,20,22,.34)'; quad(g, s, s.w, [s.w * 0.14, s.w * 0.24], z); g.fill();
    const G = g.createLinearGradient(x1, y1, x1 + ux * s.len, y1 + uy * s.len), col = (t) => { const v = Math.exp(-Math.pow((t - al) / sp, 2)) * pk; return v > 0.001 ? rgb([mix(DK[0], MD[0], base), mix(DK[1], MD[1], base), mix(DK[2], MD[2], base)], HI, clamp(v, 0, 1) * 0.94, 1) : rgb(DK, MD, base, 1); };
    for (let i = 0; i <= 8; i++) G.addColorStop(i / 8, col(i / 8)); if (al > 0 && al < 1) G.addColorStop(al, col(al));
    g.fillStyle = G; quad(g, s, s.w, [0, 0], z); g.fill(); g.globalAlpha = 1;
  }
  function draw(t) {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    g.save(); if (fclip) { g.beginPath(); g.rect(fclip[0], fclip[1], fclip[2] - fclip[0], fclip[3] - fclip[1]); g.clip(); } for (const f of fills) { if (f.a < 0.004) continue; g.globalAlpha = f.a; g.fillStyle = f.c; g.beginPath(); f.p.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); g.globalAlpha = 1; } g.restore();
    if (thinA > 0.01) for (const q of thin) { g.globalAlpha = thinA * (q.a == null ? 1 : q.a); g.strokeStyle = q.c || '#fff'; g.lineWidth = q.w || 1; g.lineJoin = g.lineCap = 'round'; g.setLineDash(q.d || []); g.beginPath(); if (q.r) g.arc(q.x, q.y, q.r, q.s || 0, q.e == null ? 2 * PI : q.e); else q.p.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (q.z) g.closePath(); if (q.f) { g.fillStyle = q.f; g.fill(); } else g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
    for (const s of S) strip(now(s, t), s.z);
  }
  function frame(t) {
    raf = 0; if (!alive) return; L.x = mix(L.x, L.tx, 0.12); L.y = mix(L.y, L.ty, 0.12);
    const end = t0 + stag + dur + 40, moving = t < end || S.some((s) => t < t0 + s.dl + dur), lm = Math.abs(L.x - L.tx) + Math.abs(L.y - L.ty) > 0.6; let fm = false;
    if (!moving && thinA < 1) thinA = Math.min(1, thinA + 0.09);
    for (const f of fills) if (f.a !== f.to) { f.a = Math.abs(f.to - f.a) < 0.01 ? f.to : mix(f.a, f.to, 0.2); fm = true; }
    draw(t); if (moving || lm || fm || thinA < 1) run();
  }
  const run = () => { if (!raf && alive) raf = requestAnimationFrame(frame); };
  const light = (x, y, now1) => { L.tx = x; L.ty = y; if (now1) { L.x = x; L.y = y; } run(); };
  const end = () => t0 + Math.max(0, ...S.map((s) => s.dl)) + dur - performance.now();
  return { size, to, setThin, setFills, light, run, draw: () => draw(performance.now()), end, kill: () => { alive = false; cancelAnimationFrame(raf); }, get W() { return W; }, get H() { return H; } };
};

/* ---------- узор стены: линии как в офисе ---------- */
window.wallLines = (W, H) => {
  const p = W < H ? [[78, -4, 18, 104, 1], [104, 17, 53, 41, 1], [31, -4, 47, 52, 0.9], [-4, 30, 38.5, 67, 0.9], [104, 52, 42, 61, 1], [66, 17.5, 104, 70, 0.8], [82, 39.6, 60, 104, 1], [-4, 82, 71, 70.5, 0.9], [27, 87, 44, 104, 0.8], [104, 84, 64.5, 91, 0.9], [-4, 9, 36, 13, 0.7]]
    : [[36, -6, 22, 106, 1], [58, -6, 83, 106, 1], [104, 6, 63, 18, 1], [70.500, 50, 104, 30, 1], [-4, 26, 31.5, 34, 0.9], [27, 66, 78, 82, 0.9], [92, -6, 87, 41, 0.8], [-4, 88, 24.5, 78, 0.9], [47, 73, 40, 106, 0.8], [104, 72, 80.500, 95, 0.9], [44, -6, 60.500, 5, 0.7], [12, -6, 7, 28, 0.7]];
  const w = W < H ? 6 : 8; return p.map((q) => [q[0] * W / 100, q[1] * H / 100, q[2] * W / 100, q[3] * H / 100, w * q[4]]);
};

/* ---------- план квартиры ---------- */
window.planOf = (n, o) => {
  const H = n > 3 ? 7.6 : 6.9, c1 = 3.8, c2 = n > 3 ? 5.7 : 5.1, L = n > 2 ? 3.5 : 0, R = n > 1 ? 3.3 : 0, xA = 4.4, xB = 7.4, x0 = -L, x1 = xB + R, S = [], T = [], lab = [], win = 'rgba(255,255,255,.72)', fur = 'rgba(255,255,255,.34)';
  const seg = (h, k, a, b, gaps, w, ov) => {
    let s = a; const put = (u, v) => { if (v - u > 0.05) S.push(h ? [u, k, v, k, w] : [k, u, k, v, w]); };
    (gaps || []).slice().sort((p, q) => p[0] - q[0]).forEach(([u, v, t, sd]) => {
      put(s === a ? s - (ov || 0) : s, u); s = v;
      if (t === 'w') [-0.07, 0.07].forEach((d) => T.push({ p: h ? [[u, k + d], [v, k + d]] : [[k + d, u], [k + d, v]], c: win, w: 1.2 }));
      else { const r = v - u, q = sd || 1; T.push(h ? { x: u, y: k, r, s: q > 0 ? 0 : -PI / 2, e: q > 0 ? PI / 2 : 0, c: fur, w: 1 } : { x: k, y: u, r, s: q > 0 ? 0 : PI / 2, e: q > 0 ? PI / 2 : PI, c: fur, w: 1 }); T.push({ p: h ? [[u, k], [u, k + q * r]] : [[k, u], [k + q * r, u]], c: fur, w: 1 }); }
    });
    put(s === a ? s - (ov || 0) : s, b + (ov || 0));
  };
  const h = (y, a, b, gp, w, ov) => seg(1, y, a, b, gp, w || 0.62, ov), v = (x, a, b, gp, w, ov) => seg(0, x, a, b, gp, w || 0.62, ov);
  h(0, x0, x1, [[1.2, 3.3, 'w'], [5.2, 6.7, 'w']].concat(n > 1 ? [[xB + 0.9, x1 - 0.8, 'w']] : []), 1, 0.34);
  h(H, x0, x1, [[0.75, 1.75, 'd', -1]], 1, 0.34);
  v(x0, 0, H, n > 3 ? [[1.300, 3.1, 'w'], [5.5, 6.8, 'w']] : n > 2 ? [[2.200, 4.400, 'w']] : [], 1, 0.34);
  v(x1, 0, H, n > 1 ? [[2.600, 4.700, 'w']] : [], 1, 0.34);
  if (!o.open) v(xA, 0, c1);
  if (n > 1) v(xB, 0, H, [[c1 + 0.2, c1 + 1.1, 'd']]);
  h(c1, 0, xB, o.open ? [[2.9, 4.1, 'd', -1]] : [[2.7, 3.6, 'd', -1], [5.2, 6.1, 'd', -1]]);
  const y5 = c2, dg = o.split ? [[2.65, 3.35, 'd'], [4.05, 4.75, 'd']] : [[3.2, 4.0, 'd']];
  if (o.ward) h(y5, 2.4, xB, dg.concat([[5.75, 6.55, 'd']])); else h(y5, 2.4, 5, dg);
  v(2.4, y5, H); v(5, y5, H); if (o.split) v(3.700, y5, H);
  if (n > 2) { if (n > 3) { const m = (c1 + c2) / 2; v(0, 0, H, [[c1 + 0.08, m - 0.12, 'd', -1], [m + 0.12, c2 - 0.02, 'd', -1]]); h(m, x0, 0); } else v(0, 0, H, [[c1 + 0.2, c1 + 1.1, 'd', -1]]); }
  if (o.balc) { v(xA, -1.4, 0, 0, 0.55); h(-1.4, xA, xB, 0, 0.55, 0.12); v(xB, -1.4, 0, 0, 0.55); lab.push(['balc', (xA + xB) / 2, -0.7]); }
  const rc = (a, b, c, d) => T.push({ p: [[a, b], [c, b], [c, d], [a, d]], z: 1, c: fur, w: 1 }), ci = (x, y, r) => T.push({ x, y, r, c: fur, w: 1 });
  if (n > 1) { const bx = x1 - 0.28; rc(bx - 2.000, 5.05, bx, H - 0.28); rc(bx - 0.5, 5.2, bx - 0.12, 5.82); rc(bx - 0.5, H - 1.05, bx - 0.12, H - 0.43); }
  rc(6.78, 0.28, 7.14, 3.35); ci(6.96, 1.1, 0.1); ci(6.96, 1.4, 0.1); rc(6.84, 2.2, 7.08, 2.7);
  if (n < 3) { rc(0.26, 1, 1, 3); T.push({ p: [[0.46, 1], [0.46, 3]], c: fur, w: 1 }); }
  if (o.open) { ci(5.1, 2.75, 0.42); }
  if (o.split) { rc(3.92, H - 0.85, 4.8, H - 0.25); ci(3.05, H - 0.62, 0.2); } else rc(2.600, H - 0.85, 3.9, H - 0.25);
  lab.push(o.open ? [n < 2 ? 'all' : 'kl', n < 3 ? 3.6 : 3.4, 1.55] : [n < 2 ? 'room' : 'liv', n < 3 ? 2.65 : 2.2, 1.9]); if (!o.open) lab.push(['kit', 5.6, 1.9]);
  if (n > 1) lab.push(['bed', (xB + x1) / 2, 1.9]); if (n === 3) lab.push(['kid', x0 / 2, 1.300]); if (n > 3) { lab.push(['kid', x0 / 2, 2.1]); lab.push(['off', x0 / 2, 6.15]); }
  if (!o.split) lab.push(['bath', 3.7, (c2 + H) / 2 - 0.15]); if (o.ward) lab.push(['ward', 6.2, (c2 + H) / 2 + 0.15]);
  return { S, T, lab, x0, x1, y0: o.balc ? -1.5 : -0.3, y1: H + 0.1, c1, c2 };
};
})();
