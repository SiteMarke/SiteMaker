// Карта Актау на canvas: настоящие контуры домов из OpenStreetMap, дома с объявлениями горят.
import { mkrShort, mlnShort } from './i18n.mjs';
const K = 0.7236;
export const proj = (ll) => [ll[0] === undefined ? 0 : Math.round(ll[1] * K), Math.round(-ll[0])];
let geo;
export const load = (root) => (geo ||= fetch(root + 'a/geo.json').then((r) => r.json()).then(prep));

const un = (a, i = 0) => { const p = [[a[i], a[i + 1]]]; for (let k = i + 2; k < a.length; k += 2) { const q = p[p.length - 1]; p.push([q[0] + a[k], q[1] + a[k + 1]]); } return p; };
const path = (P, pts, close = true) => { pts.forEach((q, i) => (i ? P.lineTo(q[0], q[1]) : P.moveTo(q[0], q[1]))); if (close) P.closePath(); };
function prep(g) {
  const o = { h: g.h, m: {}, sea: new Path2D(), r: [new Path2D(), new Path2D(), new Path2D()], b: new Path2D(), d: new Path2D(), poly: g.b.map((b) => un(b, 1)) };
  path(o.sea, un(g.s)); g.r.forEach((r) => path(o.r[r[0]], un(r, 1), false)); o.poly.forEach((p) => path(o.b, p));
  un(g.d).forEach(([x, y]) => o.d.rect(x - 5, y - 5, 10, 10));
  o.all = new Path2D(); g.m.forEach(([k, c, p]) => { const P = new Path2D(), pts = un(p); path(P, pts); path(o.all, pts); if (k[0] !== '~') o.m[k] = { c, P, pts, box: pts.reduce((b, q) => [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])], [1e9, 1e9, -1e9, -1e9]) }; });
  // микрорайоны, которых нет в OpenStreetMap: только точка подписи
  o.m['41'] = { c: [2790, -8690] }; o.m['20А'] = { c: [2660, -8160] };
  return o;
}

export class CityMap {
  constructor(box, { items, lang, root, focus = null, office = null, onPick = () => {}, onItem = () => {}, free = false }) {
    Object.assign(this, { box, items, lang, focus, office, onPick, onItem, sel: null, hov: null, v: { x: 4500, y: -7000, s: .1 } });
    this.cv = box.querySelector('canvas'); this.g = this.cv.getContext('2d'); if (free) this.cv.style.touchAction = 'none';
    load(root).then((G) => { this.G = G; this.group(); box.classList.add('ok'); this.size(); this.home(false); this.bind(); }).catch(() => { box.querySelector('.mw').textContent = '—'; });
  }
  group() {
    this.cnt = {}; this.houses = {};
    for (const o of this.items) { if (!o.mkr) continue; (this.cnt[o.mkr] ||= []).push(o); const b = this.G.h[o.id]; const c = o.ll ? proj(o.ll) : null; if (c) { const k = c.join(); (this.houses[k] ||= { c, b, L: [] }).L.push(o); } }
  }
  set(items) { this.items = items; this.group(); this.draw(); }
  size() { const r = this.box.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1); this.w = r.width; this.ht = r.height; this.d = d; this.cv.width = r.width * d; this.cv.height = r.height * d; }
  fit(b, pad = 50, max = .9) { const s = Math.min((this.w - pad * 2) / (b[2] - b[0]), (this.ht - pad * 2) / (b[3] - b[1]), max); return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, s }; }
  home(an = true) {
    if (this.focus) { const o = this.focus, m = this.G.m[o.mkr], c = o.ll ? proj(o.ll) : m && m.c; const v = o.ll ? { x: c[0], y: c[1], s: .55 } : m && m.box ? this.fit(m.box, 40, .5) : { x: c[0], y: c[1], s: .28 }; return this.go(v, an); }
    if (this.office) return this.go({ x: this.office[0], y: this.office[1], s: .42 }, an);
    this.sel = null; this.go(this.fit([2150, -9420, 6900, -4250], this.w < 500 ? 12 : 26), an);
  }
  go(v, an = true) {
    cancelAnimationFrame(this.af); if (!an || matchMedia('(prefers-reduced-motion:reduce)').matches) { this.v = v; return this.draw(); }
    const a = { ...this.v }, t0 = performance.now(), T = 620; const f = (t) => { const k = Math.min(1, (t - t0) / T), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; const s = Math.exp(Math.log(a.s) + (Math.log(v.s) - Math.log(a.s)) * e); this.v = { x: a.x + (v.x - a.x) * e, y: a.y + (v.y - a.y) * e, s }; this.draw(); if (k < 1) this.af = requestAnimationFrame(f); }; this.af = requestAnimationFrame(f);
  }
  pick(m, an = true) { this.sel = m; const q = this.G && this.G.m[m]; if (!q) return this.draw(); this.go(q.box ? this.fit(q.box, 46, .62) : { x: q.c[0], y: q.c[1], s: .3 }, an); }
  zoom(f, px = this.w / 2, py = this.ht / 2) { const v = this.v, s = Math.max(.045, Math.min(1.6, v.s * f)), wx = v.x + (px - this.w / 2) / v.s, wy = v.y + (py - this.ht / 2) / v.s; this.v = { s, x: wx - (px - this.w / 2) / s, y: wy - (py - this.ht / 2) / s }; this.clamp(); this.draw(); }
  clamp() { this.v.x = Math.max(300, Math.min(9000, this.v.x)); this.v.y = Math.max(-11000, Math.min(-1500, this.v.y)); }
  scr(c) { return [(c[0] - this.v.x) * this.v.s + this.w / 2, (c[1] - this.v.y) * this.v.s + this.ht / 2]; }

  draw() { if (!this.G || this.q) return; this.q = 1; requestAnimationFrame(() => { this.q = 0; this.paint(); }); }
  paint() {
    const { g, G, v, d, w, ht } = this, px = 1 / v.s; if (!w) return;
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#17394460'; g.fillStyle = '#163843'; g.fillRect(0, 0, w, ht);
    const world = () => g.setTransform(d * v.s, 0, 0, d * v.s, d * (w / 2 - v.x * v.s), d * (ht / 2 - v.y * v.s));
    world(); g.lineJoin = g.lineCap = 'round';
    g.fillStyle = 'rgba(255,255,255,.035)'; g.fill(G.all);
    if (this.sel && G.m[this.sel]?.P) { g.fillStyle = 'rgba(255,122,31,.2)'; g.fill(G.m[this.sel].P); g.strokeStyle = '#FF7A1F'; g.lineWidth = 2 * px; g.stroke(G.m[this.sel].P); }
    if (this.hov && this.hov !== this.sel && G.m[this.hov]?.P) { g.fillStyle = 'rgba(255,255,255,.08)'; g.fill(G.m[this.hov].P); }
    if (this.focus && G.m[this.focus.mkr]?.P) { g.fillStyle = 'rgba(255,122,31,.13)'; g.fill(G.m[this.focus.mkr].P); }
    g.strokeStyle = '#0F2D38'; g.lineWidth = Math.max(9, 1.6 * px); g.stroke(G.r[0]); g.lineWidth = Math.max(17, 2.6 * px); g.stroke(G.r[1]); g.lineWidth = Math.max(24, 3.4 * px); g.stroke(G.r[2]);
    if (v.s > .11) { g.fillStyle = '#254B58'; g.fill(G.d); }
    g.fillStyle = v.s > .16 ? '#41697A' : '#365C6A'; g.fill(G.b);
    // море и свет вдоль берега
    g.save(); g.fillStyle = '#0A2530'; g.fill(G.sea); g.clip(G.sea); [[150, .05], [80, .07], [34, .12]].forEach(([a, o]) => { g.strokeStyle = `rgba(126,196,206,${o})`; g.lineWidth = a * 2; g.stroke(G.sea); }); g.restore(); g.strokeStyle = 'rgba(190,226,230,.4)'; g.lineWidth = 1.2 * px; g.stroke(G.sea);
    // горящие дома
    const H = Object.values(this.houses); this.hits = [];
    for (const h of H) { const on = !this.sel || h.L.some((o) => o.mkr === this.sel), me = this.focus ? h.L.some((o) => o.id === this.focus.id) : true; const [x, y] = h.c, r = Math.max(70, 19 * px); g.globalAlpha = (on ? 1 : .35) * (me ? 1 : .4); const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,170,70,.75)'); q.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = '#FFC861'; if (h.b != null) { g.beginPath(); this.G.poly[h.b].forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); g.strokeStyle = '#FFC861'; g.lineWidth = 1.6 * px; g.stroke(); } else { g.beginPath(); g.arc(x, y, Math.max(11, 4 * px), 0, 7); g.fill(); } g.globalAlpha = 1; }
    g.setTransform(d, 0, 0, d, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
    const F = (s, wg = 600) => { g.font = `${wg} ${s}px Rubik,RubikT,sans-serif`; };
    if (v.s < .3) { const [sx, sy] = this.scr([1750, -5200]); F(14, 500); g.fillStyle = 'rgba(160,200,208,.55)'; g.save(); g.translate(sx, sy); g.rotate(.95); g.fillText(this.lang === 'kk' ? 'Каспий теңізі' : 'Каспийское море', 0, 0); g.restore(); }
    // подписи микрорайонов: свободные раздвигаются, чтобы не закрывать друг друга
    const LB = [], sm = w < 500, f1 = sm ? 13 : 14, f2 = sm ? 10.5 : 11, hh = sm ? 24 : 27;
    for (const [k, m] of Object.entries(G.m)) {
      const L = this.cnt[k], [x, y] = this.scr(m.c); if (x < -30 || y < -30 || x > w + 30 || y > ht + 30) continue;
      if (!L) { if (v.s > .085) { F(11, 500); g.fillStyle = 'rgba(190,214,219,.5)'; g.fillText(mkrShort(k, this.lang), x, y); } continue; }
      if (this.focus || this.office) { F(13, 600); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(mkrShort(k, this.lang), x, y); continue; }
      if (v.s > .24 && this.sel === k) continue;
      const s = mkrShort(k, this.lang); F(f1, 700); const tw = g.measureText(s).width; F(f2, 600); const nw = g.measureText(L.length).width; LB.push({ k, s, n: L.length, tw, W: tw + nw + (sm ? 19 : 23), x, y, x0: x, y0: y });
    }
    for (let it = 0; it < 26; it++) for (let i = 0; i < LB.length; i++) { const a = LB[i]; for (let j = i + 1; j < LB.length; j++) { const b = LB[j], dx = b.x - a.x, dy = b.y - a.y, ox = (a.W + b.W) / 2 + 3 - Math.abs(dx), oy = hh + 3 - Math.abs(dy); if (ox > 0 && oy > 0) { if (ox * .7 < oy) { const q = ox / 2 * (dx < 0 ? -1 : 1); a.x -= q; b.x += q; } else { const q = oy / 2 * (dy < 0 ? -1 : 1); a.y -= q; b.y += q; } } } a.x += (a.x0 - a.x) * .04; a.y += (a.y0 - a.y) * .04; if (a.x0 > 0 && a.x0 < w) a.x = Math.max(a.W / 2 + 5, Math.min(w - a.W / 2 - 5, a.x)); }
    for (const b of LB) {
      const { k, x, y, W } = b, on = this.sel === k || this.hov === k;
      if (Math.hypot(b.x0 - x, b.y0 - y) > hh * .8) { g.strokeStyle = 'rgba(255,200,97,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(b.x0, b.y0); g.stroke(); }
      g.fillStyle = on ? '#FF7A1F' : 'rgba(8,28,38,.9)'; g.beginPath(); g.roundRect(x - W / 2, y - hh / 2, W, hh, 9); g.fill(); g.strokeStyle = on ? '#FF7A1F' : 'rgba(255,200,97,.55)'; g.lineWidth = 1; g.stroke();
      g.textAlign = 'left'; F(f1, 700); g.fillStyle = on ? '#1B0E05' : '#fff'; g.fillText(b.s, x - W / 2 + (sm ? 7 : 9), y + .5); F(f2, 600); g.fillStyle = on ? '#1B0E05' : '#FFC861'; g.fillText(b.n, x - W / 2 + (sm ? 11 : 14) + b.tw, y + .5); g.textAlign = 'center'; this.hits.push({ x, y, w: W + 6, h: 36, m: k });
    }
    // цены на домах
    if (v.s > .24 && !this.office) for (const h of H) { const [x, y] = this.scr(h.c); if (x < -60 || x > w + 60 || y < -20 || y > ht + 40) continue; const me = this.focus && h.L.some((o) => o.id === this.focus.id); if (this.focus && !me && v.s < .7) continue; const s = `${h.L[0].mkr}-${h.L[0].house}  ` + (h.L.length > 1 ? `${h.L.length} ×` : mlnShort(h.L[0].price)); F(13, 600); const W = g.measureText(s).width + 20, yy = y - 30; g.fillStyle = me || !this.focus ? '#fff' : 'rgba(255,255,255,.7)'; g.beginPath(); g.roundRect(x - W / 2, yy - 14, W, 27, 8); g.fill(); g.beginPath(); g.moveTo(x - 6, yy + 13); g.lineTo(x + 6, yy + 13); g.lineTo(x, yy + 20); g.fill(); g.fillStyle = '#14110D'; g.fillText(s, x, yy); this.hits.push({ x, y: yy, w: W, h: 44, L: h.L }); }
    if (this.office) { const [x, y] = this.scr(this.office); g.fillStyle = '#FF7A1F'; g.beginPath(); g.arc(x, y - 22, 17, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 11, y - 10); g.lineTo(x + 11, y - 10); g.lineTo(x, y + 3); g.fill(); g.strokeStyle = '#1B0E05'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 7.5, y - 21); g.lineTo(x, y - 28); g.lineTo(x + 7.5, y - 21); g.moveTo(x - 5, y - 22); g.lineTo(x - 5, y - 15); g.lineTo(x + 5, y - 15); g.lineTo(x + 5, y - 22); g.stroke(); }
    const all = this.box.querySelector('[data-all]'); if (all) all.hidden = !!(this.focus || this.office) || (!this.sel && v.s < .13);
  }
  at(e) { const r = this.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  hit(x, y) { return [...(this.hits || [])].reverse().find((h) => Math.abs(x - h.x) < h.w / 2 && Math.abs(y - h.y) < h.h / 2); }
  dist(x, y) { const wx = this.v.x + (x - this.w / 2) / this.v.s, wy = this.v.y + (y - this.ht / 2) / this.v.s; for (const k in this.cnt) { const p = this.G.m[k]?.pts; if (!p) continue; let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { if ((p[i][1] > wy) !== (p[j][1] > wy) && wx < (p[j][0] - p[i][0]) * (wy - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; } if (r) return k; } return null; }
  bind() {
    const c = this.cv, P = new Map(); let mv = 0, pd = 0;
    new ResizeObserver(() => { const a = this.w; this.size(); if (!a || Math.abs(a - this.w) > 60) (this.sel ? this.pick(this.sel, false) : this.home(false)); else this.draw(); }).observe(this.box);
    document.fonts?.ready.then(() => this.draw());
    c.addEventListener('pointerdown', (e) => { P.set(e.pointerId, [e.clientX, e.clientY]); mv = 0; pd = 0; cancelAnimationFrame(this.af); if (e.pointerType === 'mouse') c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', (e) => {
      const q = P.get(e.pointerId); if (!q) { if (e.pointerType === 'mouse') { const [x, y] = this.at(e), h = this.hit(x, y), k = h ? h.m : this.focus || this.office ? null : this.dist(x, y); c.classList.toggle('hit', !!(h || k)); if (k !== this.hov) { this.hov = k; this.draw(); } } return; }
      const dx = e.clientX - q[0], dy = e.clientY - q[1]; mv += Math.abs(dx) + Math.abs(dy); P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size === 2) { const [a, b] = [...P.values()], D = Math.hypot(a[0] - b[0], a[1] - b[1]), r = c.getBoundingClientRect(); if (pd) this.zoom(D / pd, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pd = D; return; }
      if (mv > 5) { this.v.x -= dx / this.v.s; this.v.y -= dy / this.v.s; this.clamp(); this.draw(); }
    });
    const up = (e) => { P.delete(e.pointerId); pd = 0; };
    // выбор идёт по click: он приходит последним, и касание не попадает на ссылку, которая появилась под пальцем
    c.addEventListener('click', (e) => { this.wh = 1; if (mv >= 8) return; const [x, y] = this.at(e), h = this.hit(x, y); if (h && h.L) return this.onItem(h.L); if (this.focus || this.office) return; const k = h ? h.m : this.dist(x, y); if (k) { this.pick(k); this.onPick(k); } });
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', () => { if (this.hov) { this.hov = null; this.draw(); } });
    c.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey && !this.wh) return; e.preventDefault(); const [x, y] = this.at(e); this.zoom(Math.exp(-e.deltaY * .0016), x, y); }, { passive: false }); c.addEventListener('mouseleave', () => { this.wh = 0; });
    c.addEventListener('keydown', (e) => { const s = 60 / this.v.s, k = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (k) { e.preventDefault(); this.v.x += k[0]; this.v.y += k[1]; this.clamp(); this.draw(); } else if (e.key === '+' || e.key === '=') this.zoom(1.4); else if (e.key === '-') this.zoom(1 / 1.4); });
    this.box.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => { const v = this.v, s = Math.max(.045, Math.min(1.6, v.s * (b.dataset.z > 0 ? 1.7 : 1 / 1.7))); this.go({ ...v, s }); }));
    this.box.querySelector('[data-all]')?.addEventListener('click', () => { this.home(); this.onPick(null); });
  }
}
