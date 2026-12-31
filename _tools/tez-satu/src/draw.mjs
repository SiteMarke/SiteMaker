// Схемы объектов в масштабе. Все дома в одном масштабе, все квартиры в одном, вся земля в одной.
import { T, m2, landS, num } from './i18n.mjs';
import { proj } from './geo.mjs';
const r1 = (n) => Math.round(n * 10) / 10;
const grid = (x, y, w, h, s) => { let d = ''; for (let i = s; i < w - .5; i += s) d += `M${r1(x + i)} ${r1(y)}v${r1(h)}`; for (let i = s; i < h - .5; i += s) d += `M${r1(x)} ${r1(y + i)}h${r1(w)}`; return `<path class="gr" d="${d}"/>`; };
const rect = (c, x, y, w, h) => `<rect class="${c}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"/>`;
const txt = (x, y, s, c = '', a = 'middle') => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${a}" class="${c}">${s}</text>`;
const dimH = (x, y, w, s) => `<path class="dm" d="M${r1(x)} ${y - 4}v8M${r1(x + w)} ${y - 4}v8M${r1(x)} ${y}h${r1(w)}"/>${txt(x + w / 2, y + 15, s, 'ds')}`;

export const hasPlan = (o) => !!(o.area || o.land);
let geo = null; export const setGeo = (g) => { geo = g; };

function flat(o, l, W, H) {
  const S = 11, k = 1.22, h = Math.sqrt(o.area / k), w = h * k, pw = w * S, ph = h * S, ruler = o.floor ? 46 : 0, x = (W - pw - ruler) / 2, y = (H - ph) / 2;
  let s = rect('hs', x, y, pw, ph) + grid(x, y, pw, ph, S) + txt(x + pw / 2, y + ph / 2 + 7, m2(o.area), 'bg');
  if (o.floor) { // линейка этажей
    const n = o.floors || o.floor, g = Math.min(13, (H - 44) / n), X = x + pw + 30, Y = (H + n * g) / 2;
    for (let i = 1; i <= n; i++) s += rect(i === o.floor ? 'fl on' : 'fl', X, Y - i * g, 16, g - 2.4);
    s += txt(X + 22, Y - o.floor * g + g / 2 + 3, o.floor, 'fn', 'start');
  }
  return s;
}
function house(o, l, W, H) {
  const S = 5.6, t = T[l]; const lot = o.land ? [o.land >= 9 ? 40 : 40, o.land * 100 / 40] : null; const foot = o.area ? o.area / (o.floors || 1) : 0; const hh = o.dim ? o.dim[0] : foot ? Math.sqrt(foot / 1.1) : 0, hw = o.dim ? o.dim[1] : hh * 1.1;
  const pw = lot ? lot[0] * S : hw * S, ph = lot ? lot[1] * S : hh * S, x = (W - pw) / 2, y = (H - ph) / 2 - (lot ? 8 : 0); let s = '';
  if (lot) { s += rect('lt', x, y, pw, ph) + grid(x, y, pw, ph, 10 * S); }
  const hx = lot ? x + pw - hw * S - 14 : x, hy = lot ? y + Math.max(6, (ph - hh * S) / 2) : y;
  if (foot || o.dim) s += rect('hs', hx, hy, hw * S, hh * S) + txt(hx + hw * S / 2, hy + hh * S / 2 + 5, m2(o.area), hw * S < 74 ? 'bs' : 'bg');
  if (lot && o.ex) { let ex = x + 14; o.ex.forEach((e, i) => { const w = (e === 'shop' ? 9 : 10) * S, h = 6 * S, yy = y + 12 + i * (h + 8); if (yy + h < y + ph) s += rect('ex', ex, yy, w, h) + txt(ex + w / 2, yy + h / 2 + 4, t.lb[e], 'es'); }); }
  if (lot) s += dimH(x, y + ph + 13, pw, landS(o.land, l)); return s;
}
function land(o, l, W, H) {
  const far = o.land > 1000, S = far ? .24 : 1.12, A = o.land * 100, k = far ? 1.2 : 1.5, h = Math.sqrt(A / k), w = h * k, pw = w * S, ph = h * S, x = (W - pw) / 2, y = (H - ph) / 2 - 8, fw = 105 * S, fh = 68 * S;
  return rect('hs lo', x, y, pw, ph) + rect('ff', x + (far ? 8 : (pw - fw) / 2), y + (far ? 8 : (ph - fh) / 2), fw, fh) + (far ? '' : `<path class="ff" d="M${r1(W / 2)} ${r1(y + (ph - fh) / 2)}v${r1(fh)}"/><circle class="ff" cx="${W / 2}" cy="${r1(y + ph / 2)}" r="${r1(9 * S)}"/>`) + dimH(x, y + ph + 13, pw, landS(o.land, l));
}
function biz(o, l, W, H) {
  if (!o.area) return land(o, l, W, H);
  if (o.cells) { const n = o.cells, c = 5, cw = 38, ch = 40, rows = Math.ceil(n / c), x = (W - c * cw) / 2, y = (H - rows * ch) / 2; let s = ''; for (let i = 0; i < n; i++) s += rect('hs', x + (i % c) * cw, y + Math.floor(i / c) * ch, cw - 4, ch - 4) + txt(x + (i % c) * cw + cw / 2 - 2, y + Math.floor(i / c) * ch + ch / 2 + 3, i + 1, 'cn'); return s; }
  if (o.floors) { const n = o.floors, a = o.area / n, h = Math.sqrt(a / 1.3), w = h * 1.3 * 7, ph = 34, x = (W - w) / 2, y = (H - n * ph) / 2; let s = ''; for (let i = 0; i < n; i++) s += rect('hs', x, y + i * ph, w, ph - 5) + txt(x + w / 2, y + i * ph + 20, i === 1 ? m2(o.area) : '', 'bg'); return s; }
  const S = o.area < 100 ? 11 : 4.6, h = Math.sqrt(o.area / 1.3), pw = h * 1.3 * S, ph = h * S, x = (W - pw) / 2, y = (H - ph) / 2; return rect('hs', x, y, pw, ph) + grid(x, y, pw, ph, (o.area < 100 ? 1 : 5) * S) + txt(W / 2, H / 2 + 7, m2(o.area), 'bg');
}
export function snippet(o, W, H) { // нет размеров: показываем место на карте
  const [cx, cy] = proj(o.ll), S = o.ap ? .5 : .72, bx = W / 2 / S + 40, by = H / 2 / S + 40, d = { 1: '', 2: '', 3: '', 5: '' };
  for (const [t, p] of geo) { if (!(t in d)) continue; let on = false; for (let i = 0; i < p.length; i++) { const x = p[i][0] - cx, y = p[i][1] - cy, q = p[i + 1], In = (a, b) => Math.abs(a) < bx && Math.abs(b) < by; const seg = q && (In(x, y) || In(q[0] - cx, q[1] - cy) || (Math.min(x, q[0] - cx) < bx && Math.max(x, q[0] - cx) > -bx && Math.min(y, q[1] - cy) < by && Math.max(y, q[1] - cy) > -by)); const P = `${Math.round(W / 2 + x * S)} ${Math.round(H / 2 + y * S)}`; if (seg && !on) { d[t] += 'M' + P; on = true; } else if (on) { d[t] += 'L' + P; if (!seg) on = false; } } }
  return [5, 1, 2, 3].map((t) => (d[t] ? `<path class="r${t}" d="${d[t]}"/>` : '')).join('') + `<circle class="hl" cx="${W / 2}" cy="${H / 2}" r="${o.ap ? 34 : 17}"/><circle class="pt" cx="${W / 2}" cy="${H / 2}" r="6"/>`;
}
export function plan(o, l, { W = 320, H = 200, cls = '' } = {}) {
  let b, k = 'pl'; if (hasPlan(o)) b = { flat, house, land, biz }[o.kind](o, l, W, H); else if (o.ll) { b = snippet(o, W, H); k = 'sn'; } else b = txt(W / 2, H / 2 + 2, o.cx || '', 'nm') + txt(W / 2, H / 2 + 24, T[l].stub, 'ds');
  return `<svg class="${k} ${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid ${k === 'sn' ? 'slice' : 'meet'}" aria-hidden="true">${b}</svg>`;
}
