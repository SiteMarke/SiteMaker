// Карта города на canvas: дороги и вода из OpenStreetMap, сверху ценники объектов.
import { proj, decode } from './geo.mjs';
import { PLACES } from './data.mjs';
import { pinP } from './i18n.mjs';
let geo; const load = (r) => (geo ||= fetch(r + 'a/geo.bin').then((x) => { if (!x.ok) throw 0; return x.arrayBuffer(); }).then((b) => {
  const P = {}; for (const [t, p] of decode(new Uint8Array(b))) { const q = (P[t] ||= new Path2D()); p.forEach((c, i) => (i ? q.lineTo(c[0], c[1]) : q.moveTo(c[0], c[1]))); if (t > 5) q.closePath(); } return P; }));
const PAL = { light: { bg: '#E9EDE2', park: '#CFE0B8', water: '#B4CFD8', rail: '#BCC4B0', case: '#CBD3BF', road: '#FFFFFF', txt: '#57614F', halo: '#E9EDE2', pin: '#FFFFFF', pt: '#15191B', bd: '#15191B', dot: '#6BA42E', on: '#6BA42E', ont: '#0E1310' }, dark: { bg: '#171D19', park: '#22301E', water: '#1D333B', rail: '#333C34', case: '#0F1411', road: '#2E3831', txt: '#93A08F', halo: '#171D19', pin: '#EDF1EA', pt: '#12170F', bd: '#0B0F0C', dot: '#7FBF3A', on: '#7FBF3A', ont: '#0E1310' } };
const FF = 'Montserrat,sans-serif', MIN = .035, MAX = .75;

export class CityMap {
  constructor(box, { items = [], lang, root, focus = null, office = null, pad = () => [40, 40, 40, 40], onSel = () => {} }) {
    Object.assign(this, { box, items, lang, focus, office, pad, onSel, sel: null, hov: null, v: { x: 3900, y: 3000, s: .1 } });
    this.cv = box.querySelector('canvas'); this.g = this.cv.getContext('2d');
    load(root).then((P) => { this.P = P; box.classList.add('ok'); this.size(); this.home(false); this.bind(); }).catch(() => { const e = box.querySelector('.mw'); if (e) e.textContent = '—'; });
  }
  pts() { return this.items.filter((o) => o.ll).map((o) => ({ o, c: proj(o.ll) })); }
  set(items) { this.items = items; if (this.sel && !items.includes(this.sel)) this.pick(null); if (this.P) this.home(); }
  size() { const r = this.box.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1); this.w = r.width; this.h = r.height; this.d = d; this.cv.width = r.width * d; this.cv.height = r.height * d; }
  fit(C, max = .3) { const [t, r, b, l] = this.pad(), X = C.map((c) => c[0]), Y = C.map((c) => c[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), s = Math.max(MIN, Math.min(max, (this.w - l - r) / Math.max(1, x1 - x0), (this.h - t - b) / Math.max(1, y1 - y0))); return { s, x: (x0 + x1) / 2 - (l - r) / 2 / s, y: (y0 + y1) / 2 - (t - b) / 2 / s }; }
  home(an = true) {
    if (this.focus) { const c = proj(this.focus.ll); return this.go({ x: c[0], y: c[1], s: this.focus.ap ? .2 : .3 }, an); }
    if (this.office) { const c = proj(this.office); return this.go({ x: c[0], y: c[1], s: .3 }, an); }
    let C = this.pts().map((p) => p.c); if (!C.length) C = [[2600, 1200], [5200, 4600]];
    if (C.length > 12) { const m = C.filter((c) => c[0] > 1000 && c[0] < 6700 && c[1] > 1500); if (m.length > 8) C = m; } // город крупно, дальние объекты по кнопкам
    this.go(this.fit(C), an);
  }
  go(v, an = true) {
    cancelAnimationFrame(this.af); if (!an || matchMedia('(prefers-reduced-motion:reduce)').matches) { this.v = v; return this.draw(); }
    const a = { ...this.v }, t0 = performance.now(), f = (t) => { const k = Math.min(1, (t - t0) / 520), e = 1 - (1 - k) ** 3, s = Math.exp(Math.log(a.s) + (Math.log(v.s) - Math.log(a.s)) * e); this.v = { x: a.x + (v.x - a.x) * e, y: a.y + (v.y - a.y) * e, s }; this.draw(); if (k < 1) this.af = requestAnimationFrame(f); }; this.af = requestAnimationFrame(f);
  }
  zoom(f, px = this.w / 2, py = this.h / 2) { const v = this.v, s = Math.max(MIN, Math.min(MAX, v.s * f)), wx = v.x + (px - this.w / 2) / v.s, wy = v.y + (py - this.h / 2) / v.s; this.v = { s, x: wx - (px - this.w / 2) / s, y: wy - (py - this.h / 2) / s }; this.clamp(); this.draw(); }
  clamp() { this.v.x = Math.max(0, Math.min(9050, this.v.x)); this.v.y = Math.max(0, Math.min(7800, this.v.y)); }
  scr(c) { return [(c[0] - this.v.x) * this.v.s + this.w / 2, (c[1] - this.v.y) * this.v.s + this.h / 2]; }
  pick(o) { this.sel = o; this.onSel(o); this.draw(); }
  draw() { if (!this.P || this.q) return; this.q = 1; requestAnimationFrame(() => { this.q = 0; this.paint(); }); }
  paint() {
    const { g, P, v, d, w, h } = this, C = PAL[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'], px = 1 / v.s; if (!w) return;
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = C.bg; g.fillRect(0, 0, w, h); g.setTransform(d * v.s, 0, 0, d * v.s, d * (w / 2 - v.x * v.s), d * (h / 2 - v.y * v.s)); g.lineJoin = g.lineCap = 'round';
    const st = (p, c, lw, dash) => { if (!p) return; g.strokeStyle = c; g.lineWidth = lw * px; g.setLineDash(dash ? dash.map((n) => n * px) : []); g.stroke(p); };
    if (P[7]) { g.fillStyle = C.park; g.fill(P[7]); } if (P[6]) { g.fillStyle = C.water; g.fill(P[6]); }
    const z = Math.min(2.6, Math.max(.7, v.s / .11)) ** .8; st(P[5], C.water, 2 * z); st(P[4], C.rail, 1.2 * z, [6, 4]);
    st(P[1], C.road, 1.7 * z); st(P[2], C.case, 4 * z); st(P[2], C.road, 2.8 * z); st(P[3], C.case, 6.4 * z); st(P[3], C.road, 4.8 * z); g.setLineDash([]);
    g.setTransform(d, 0, 0, d, 0, 0); g.textBaseline = 'middle'; g.textAlign = 'center'; const boxes = [], free = (x, y, W, H) => !boxes.some((b) => Math.abs(b[0] - x) < (b[2] + W) / 2 && Math.abs(b[1] - y) < (b[3] + H) / 2);
    this.hits = [];
    // ценники: сначала выбранный и новые, остальные точкой, если не помещаются
    const pins = this.focus ? [{ o: this.focus, c: proj(this.focus.ll) }] : this.pts(), sm = w < 560, fs = sm ? 12.5 : 13.5, hh = sm ? 25 : 28; const L = [];
    const act = this.sel || this.hov, ord = [...pins].sort((a, b) => (b.o === act) - (a.o === act)); g.font = `700 ${fs}px ${FF}`;
    for (const p of ord) { const [x, y] = this.scr(p.c); if (x < -60 || y < -10 || x > w + 60 || y > h + 60) continue; const s = pinP(p.o, this.lang), W = g.measureText(s).width + (sm ? 14 : 18), yy = y - hh / 2 - 8; const ok = p.o === act || (free(x, yy, W + 3, hh + 3) && free(x, y, 12, 12)); if (ok) boxes.push([x, yy, W, hh]); boxes.push([x, y, 13, 13]); L.push({ p, x, y, yy, W, s, ok }); }
    // подписи районов
    for (const [kk, ru, la, lo, r] of PLACES) { if (r === 3 && v.s < .13) continue; if (r === 2 && v.s < .085) continue; const [x, y] = this.scr(proj([la, lo])); if (x < 0 || y < 0 || x > w || y > h) continue; const s = this.lang === 'kk' ? kk : ru; g.font = `600 ${r === 1 ? 12.5 : 11.5}px Golos,sans-serif`; const W = g.measureText(s).width; const Y = [y, y + 22, y - 24, y + 42].find((q) => free(x, q, W + 8, 16)); if (Y === undefined || (this.keep && this.keep(x, Y))) continue; boxes.push([x, Y, W, 14]); g.lineWidth = 3.4; g.strokeStyle = C.halo; g.strokeText(s, x, Y); g.fillStyle = C.txt; g.fillText(s, x, Y); }
    for (const q of [...L].reverse()) {
      const { p, x, y, yy, W, s, ok } = q, on = p.o === act || this.focus;
      if (this.focus && p.o.ap) { g.fillStyle = C.dot; g.globalAlpha = .22; g.beginPath(); g.arc(x, y, 150 * v.s, 0, 7); g.fill(); g.globalAlpha = 1; }
      g.fillStyle = on ? C.on : C.dot; g.strokeStyle = C.pin; g.lineWidth = 2; g.beginPath(); g.arc(x, y, on ? 6.5 : 5, 0, 7); g.fill(); g.stroke();
      if (ok) { g.fillStyle = on ? C.on : C.pin; g.strokeStyle = on ? C.on : C.bd; g.lineWidth = 1; g.beginPath(); g.roundRect(x - W / 2, yy - hh / 2, W, hh, 4); g.fill(); g.stroke(); g.font = `700 ${fs}px ${FF}`; g.fillStyle = on ? C.ont : C.pt; g.fillText(s, x, yy + .8); this.hits.push([x, (yy + y) / 2, W, hh + 24, p.o]); } else this.hits.push([x, y, 30, 30, p.o]);
    }
    if (this.office) { const [x, y] = this.scr(proj(this.office)); g.fillStyle = C.on; g.beginPath(); g.roundRect(x - 40, y - 42, 80, 30, 4); g.fill(); g.beginPath(); g.moveTo(x - 7, y - 13); g.lineTo(x + 7, y - 13); g.lineTo(x, y - 3); g.fill(); g.font = `800 13px ${FF}`; g.fillStyle = C.ont; g.fillText('TEZ SATU', x, y - 26.500); }
  }
  at(e) { const r = this.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  hit(x, y) { const H = [...(this.hits || [])].reverse(); return (H.find((h) => Math.abs(x - h[0]) < h[2] / 2 && Math.abs(y - h[1]) < h[3] / 2) || [])[4]; }
  bind() {
    const c = this.cv, A = new Map(); let mv = 0, pd = 0;
    new ResizeObserver(() => { const a = this.w; this.size(); if (Math.abs(a - this.w) > 40) this.home(false); else this.draw(); }).observe(this.box); document.fonts?.ready.then(() => this.draw());
    document.fonts?.load(`700 14px ${FF}`).then(() => this.draw(), () => {});
    c.addEventListener('pointerdown', (e) => { A.set(e.pointerId, [e.clientX, e.clientY]); if (A.size === 1) mv = 0; pd = 0; cancelAnimationFrame(this.af); if (e.pointerType === 'mouse') c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', (e) => {
      const q = A.get(e.pointerId); if (!q) { if (e.pointerType === 'mouse' && !this.focus) { const o = this.hit(...this.at(e)) || null; c.style.cursor = o ? 'pointer' : ''; if (o !== this.hov) { this.hov = o; this.draw(); } } return; }
      const dx = e.clientX - q[0], dy = e.clientY - q[1]; mv += Math.abs(dx) + Math.abs(dy); A.set(e.pointerId, [e.clientX, e.clientY]);
      if (A.size === 2) { const [a, b] = [...A.values()], D = Math.hypot(a[0] - b[0], a[1] - b[1]), r = c.getBoundingClientRect(); if (pd) this.zoom(D / pd, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pd = D; return; }
      if (mv > 5) { this.v.x -= dx / this.v.s; this.v.y -= dy / this.v.s; this.clamp(); this.draw(); } });
    const up = (e) => { A.delete(e.pointerId); pd = 0; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', () => { if (this.hov) { this.hov = null; this.draw(); } });
    c.addEventListener('click', (e) => { this.wh = 1; if (mv >= 8 || this.focus || this.office) return; const o = this.hit(...this.at(e)); this.pick(o || null); }); c.addEventListener('mouseleave', () => { this.wh = 0; });
    c.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey && !this.wh) return; e.preventDefault(); this.zoom(Math.exp(-e.deltaY * .0016), ...this.at(e)); }, { passive: false });
    c.addEventListener('keydown', (e) => { const s = 60 / this.v.s, k = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (k) { e.preventDefault(); this.v.x += k[0]; this.v.y += k[1]; this.clamp(); this.draw(); } else if (e.key === '+' || e.key === '=') this.zoom(1.4); else if (e.key === '-') this.zoom(1 / 1.4); });
    this.box.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => { const s = Math.max(MIN, Math.min(MAX, this.v.s * (b.dataset.z > 0 ? 1.7 : 1 / 1.7))), [t, r, bb, l] = this.pad(), ox = (l - r) / 2, oy = (t - bb) / 2; this.go({ s, x: this.v.x + ox / this.v.s - ox / s, y: this.v.y + oy / this.v.s - oy / s }); }));
    this.box.querySelector('[data-all]')?.addEventListener('click', () => { this.pick(null); this.home(); });
    new MutationObserver(() => this.draw()).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  }
}
