// Живая карта города: двигать, приближать, ставить метки. На сайте рисованная, в CRM при приближении подгружаются улицы OpenStreetMap.
import { city, W, H, DIST, NAT, toLL, toXY, LON0, LAT1, KX, KY } from './geo.mjs';

const mercY = (la) => (1 - Math.asinh(Math.tan((la * Math.PI) / 180)) / Math.PI) / 2, unY = (y) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;
export class CityMap {
  constructor(el, o = {}) {
    this.el = el; this.o = o; this.pins = []; this.cx = 1500; this.cy = 1100; this.k = 0.3; this.min = 0.1; this.max = o.tiles ? 11 : 1.6;
    el.innerHTML = `<svg class="live" aria-hidden="true"><g class="lc">${city()}</g><g class="lt"></g></svg><div class="ll"></div>`; this.svg = el.firstChild; this.lt = el.querySelector('.lt'); this.ll = el.querySelector('.ll');
    if (o.labels !== false) this.ll.innerHTML = LAB.map((d) => `<i class="dl ${d.c || ''}">${o.kz ? d.kk : d.ru}</i>`).join(''); this.lab = [...this.ll.children].map((e, i) => ({ e, d: LAB[i], w: e.offsetWidth / 2, r: LAB[i].c || MAIN.includes(LAB[i].k) ? 0 : 1 }));
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el); this.size(1); this.bind();
  }
  size(q) { const r = this.el.getBoundingClientRect(); this.w = r.width || 300; this.h = r.height || 300; if (!this.o.tiles) this.min = Math.max(0.1, this.w / W); if (!q) this.set(this.cx, this.cy, this.k); }
  set(x, y, k) { // на сайте рисованный город не уводим за край
    if (k) this.k = Math.min(this.max, Math.max(this.min, k)); const go = (v, s, all) => { const h = this.o.tiles ? 0 : s / 2 / this.k; return Math.min(Math.max(h, all - h), Math.max(Math.min(h, all - h), v)); }; this.cx = go(x, this.w, W); this.cy = go(y, this.h, H); this.draw();
  }
  fly(x, y, k = this.k) { cancelAnimationFrame(this.raf); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return this.set(x, y, k); const a = [this.cx, this.cy, Math.log(this.k)], b = [x, y, Math.log(Math.min(this.max, Math.max(this.min, k)))], t0 = performance.now(); const f = (t) => { const p = Math.min(1, (t - t0) / 380), e = 1 - (1 - p) ** 3; this.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, Math.exp(a[2] + (b[2] - a[2]) * e)); if (p < 1) this.raf = requestAnimationFrame(f); }; this.raf = requestAnimationFrame(f); }
  fit(P, pad = [70, 40, 190, 40], max = 0.62) { if (!P.length) return; const X = P.map((p) => p[0]), Y = P.map((p) => p[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y), k = Math.min(max, (this.w - pad[1] - pad[3]) / Math.max(1, b - a), (this.h - pad[0] - pad[2]) / Math.max(1, d - c)); this.fly((a + b) / 2 + (pad[1] - pad[3]) / 2 / k, (c + d) / 2 + (pad[2] - pad[0]) / 2 / k, k); }
  px(x, y) { return [(x - this.cx) * this.k + this.w / 2, (y - this.cy) * this.k + this.h / 2]; }
  xy(px, py) { return [(px - this.w / 2) / this.k + this.cx, (py - this.h / 2) / this.k + this.cy]; }
  // метки в одном доме раздвигаем, чтобы были видны обе
  pin(e, x, y) { this.el.append(e); const n = this.pins.filter((p) => Math.hypot(p.x - x, p.y - y) < 4).length; this.pins.push({ e, x, y, s: n * 20, w: this.o.thin ? e.offsetWidth : 0 }); return e; }
  clear() { this.pins.forEach((p) => p.e.remove()); this.pins = []; }
  // где ценникам тесно, вместо лишних остаются светлые окошки; при приближении они раскрываются
  place() {
    const B = [], P = this.pins.map((p) => { const [x, y] = this.px(p.x, p.y), c = p.e.classList; p.e.style.transform = `translate(${(x + p.s).toFixed(1)}px,${y.toFixed(1)}px)`; return { c, w: p.w, x: x + p.s, y, on: c.contains('on'), of: c.contains('of') }; }); if (!this.o.thin) return B;
    const hit = (r) => B.some((b) => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1]), over = (r, me) => P.some((q) => q !== me && !q.of && q.x > r[0] - 8 && q.x < r[2] + 8 && q.y > r[1] + 1 && q.y < r[3] + 17);
    for (const q of [...P].sort((a, b) => b.of - a.of || b.on - a.on)) {
      if (q.of) { B.push([q.x - 25, q.y - 25, q.x + 25, q.y + 25]); continue; }
      const { x, y, w } = q, R = [x - 2, y - 40, x + w + 2, y - 2], L = [x - w - 2, y - 40, x + 2, y - 2], ok = (r) => !hit(r) && !over(r, q), side = q.on ? (x + w > this.w - 8 ? 'l' : 'r') : ok(R) ? 'r' : ok(L) ? 'l' : '';
      q.c.toggle('dot', !side); q.c.toggle('lf', side === 'l'); B.push(side === 'r' ? R : side === 'l' ? L : [x - 9, y - 19, x + 9, y + 1]);
    }
    return B;
  }
  draw() {
    if (this.q) return; this.q = requestAnimationFrame(() => {
      this.q = 0; const { cx, cy, k, w, h } = this, vw = w / k, vh = h / k; this.svg.setAttribute('viewBox', `${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`);
      const B = this.place();
      const tl = this.tiles(); for (const { e, d, r, w: g } of this.lab) { const on = !tl && k > (r ? 0.36 : 0.16), [x, y] = on ? this.px(d.x, d.y) : [0, 0], v = on && x > -60 && y > -20 && x < w + 60 && y < h + 20 && !B.some((b) => x - g < b[2] && x + g > b[0] && y - 8 < b[3] && y + 8 > b[1]); e.hidden = !v; if (v) { e.style.left = x + 'px'; e.style.top = y + 'px'; } }
      if (this.o.onMove) this.o.onMove(this);
    });
  }
  tiles() { // улицы и дома OpenStreetMap: только в CRM, когда приблизили
    if (!this.o.tiles) return false; const z = Math.min(19, Math.round(Math.log2((98037 * this.k) / 5) + (devicePixelRatio > 1 ? 0.6 : 0))); if (z < 13) { if (this.lt.childNodes.length) this.lt.textContent = ''; this.z = 0; return false; }
    const n = 2 ** z, [a, b] = this.xy(0, 0), [c, d] = this.xy(this.w, this.h), [la1, lo1] = toLL(a, b), [la2, lo2] = toLL(c, d), x0 = Math.floor(((lo1 + 180) / 360) * n), x1 = Math.floor(((lo2 + 180) / 360) * n), y0 = Math.floor(mercY(la1) * n), y1 = Math.floor(mercY(la2) * n);
    if (this.z !== z) { this.old = [...this.lt.children]; this.z = z; this.have = new Map(); clearTimeout(this.tm); this.tm = setTimeout(() => { (this.old || []).forEach((e) => e.remove()); this.old = null; }, 900); }
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const key = x + '/' + y; if (this.have.has(key)) continue; const f = (la, lo) => [(lo - LON0) * KX, (LAT1 - la) * KY], [p, q] = f(unY(y / n), (x / n) * 360 - 180), [r, s] = f(unY((y + 1) / n), ((x + 1) / n) * 360 - 180); const e = document.createElementNS('http://www.w3.org/2000/svg', 'image'); e.setAttribute('x', p); e.setAttribute('y', q); e.setAttribute('width', (r - p) * 1.002); e.setAttribute('height', (s - q) * 1.002); e.setAttribute('preserveAspectRatio', 'none'); e.onerror = () => { e.remove(); this.bad = (this.bad || 0) + 1; }; e.setAttribute('href', `https://tile.openstreetmap.org/${z}/${x}/${y}.png`); this.lt.append(e); this.have.set(key, e); }
    if (this.have.size > 140) for (const [key, e] of this.have) { const [x, y] = key.split('/').map(Number); if (x < x0 - 1 || x > x1 + 1 || y < y0 - 1 || y > y1 + 1) { e.remove(); this.have.delete(key); } }
    return !this.bad;
  }
  zoom(f, px = this.w / 2, py = this.h / 2) { const [x, y] = this.xy(px, py), k = Math.min(this.max, Math.max(this.min, this.k * f)); this.set(x - (px - this.w / 2) / k, y - (py - this.h / 2) / k, k); }
  bind() {
    const P = new Map(), el = this.el, at = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; let moved = 0, vx = 0, vy = 0, lt = 0;
    el.addEventListener('pointerdown', (e) => { if (e.button) return; cancelAnimationFrame(this.raf); P.set(e.pointerId, at(e)); moved = 0; vx = vy = 0; });
    const mv = (e) => {
      if (!P.has(e.pointerId)) return; const a = at(e), b = P.get(e.pointerId), dx = a[0] - b[0], dy = a[1] - b[1];
      if (P.size === 1) { moved += Math.abs(dx) + Math.abs(dy); if (moved > 6) { if (!el.hasPointerCapture(e.pointerId)) try { el.setPointerCapture(e.pointerId); } catch (x) {} this.set(this.cx - dx / this.k, this.cy - dy / this.k); const t = performance.now(), d = Math.max(8, t - lt); vx = 0.6 * vx + 0.4 * (dx / d); vy = 0.6 * vy + 0.4 * (dy / d); lt = t; } }
      else if (P.size === 2) { const o = [...P.entries()].find(([k]) => k !== e.pointerId)[1], d0 = Math.hypot(b[0] - o[0], b[1] - o[1]) || 1, d1 = Math.hypot(a[0] - o[0], a[1] - o[1]), mx = (a[0] + o[0]) / 2, my = (a[1] + o[1]) / 2, m0 = (b[0] + o[0]) / 2, n0 = (b[1] + o[1]) / 2; moved = 99; this.zoom(d1 / d0, mx, my); this.set(this.cx - (mx - m0) / this.k, this.cy - (my - n0) / this.k); }
      P.set(e.pointerId, a);
    };
    const up = (e) => { if (!P.delete(e.pointerId)) return; if (moved <= 6 && this.o.onTap) { const a = at(e); this.o.onTap(...this.xy(...a), e); } else if (!P.size && moved > 6 && performance.now() - lt < 60 && Math.hypot(vx, vy) > 0.15 && !matchMedia('(prefers-reduced-motion:reduce)').matches) { const g = () => { vx *= 0.93; vy *= 0.93; this.set(this.cx - (vx * 16) / this.k, this.cy - (vy * 16) / this.k); if (Math.hypot(vx, vy) > 0.02) this.raf = requestAnimationFrame(g); }; this.raf = requestAnimationFrame(g); } };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', (e) => P.delete(e.pointerId)); el.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true); el.addEventListener('dragstart', (e) => e.preventDefault());
    el.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016)), ...at(e)); }, { passive: false });
    el.addEventListener('keydown', (e) => { const s = 60 / this.k, k = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (k) { e.preventDefault(); this.fly(this.cx + k[0], this.cy + k[1]); } else if (e.key === '+' || e.key === '=') this.zoom(1.3); else if (e.key === '-') this.zoom(1 / 1.3); });
  }
}
const LAB = [...DIST, ...NAT], MAIN = ['astana', 'stroitel', 'avtopark', 'aigul', 'tulen', 'depo', 'omega', 'hleb', 'kaz', 'city', 'tec', 'diana', 'zach', 'derkul', 'kureni', 'samal'];
export { toLL, toXY };
