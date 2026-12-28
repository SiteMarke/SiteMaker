// Дома рисуются по данным объявления: сколько этажей в доме, на каком этаже квартира,
// сколько в ней комнат (столько окон и горит). Ничего случайного в смысле нет, случайны только мелочи фасада.

export const rng = (s) => { s = (s * 9301 + 49297) % 233280 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const n1 = (v) => Math.round(v * 10) / 10;

// лицо дома (верх, низ), боковая стена в закатном свете, детали, стекло
const PAL = [
  { f: ['#5D666A', '#434F55'], s: ['#D49A6A', '#8C6A58'], t: '#7C878B', g: '#182E39', g2: '#35515E' },
  { f: ['#3E5965', '#2B434E'], s: ['#C98B62', '#7D5F54'], t: '#5C7682', g: '#11262F', g2: '#2C4A57' },
  { f: ['#665C55', '#4B4643'], s: ['#DDA06B', '#93694F'], t: '#8A7F76', g: '#1C2B33', g2: '#3B4E57' },
  { f: ['#4F4B5A', '#383947'], s: ['#CF8D6C', '#80605F'], t: '#6E6A7C', g: '#181F31', g2: '#363F55' },
  { f: ['#6B6F6B', '#4E5654'], s: ['#E2AC79', '#967059'], t: '#8F958F', g: '#1A2C33', g2: '#3A525A' },
];

const rects = (a) => a.map(([x, y, w, h]) => `M${n1(x)} ${n1(y)}h${n1(w)}v${n1(h)}h${n1(-w)}z`).join('');

/**
 * Многоэтажный дом. Начало координат: левый верхний угол фасада, земля на y = H.
 * o: {F, f, lit, seed, from, to, shop}  f=0 цоколь, from/to: горят этажи целиком
 */
export function tower(o) {
  const { F, f = 0, seed = 1 } = o;
  const r = rng(seed);
  const p = PAL[Math.floor(r() * PAL.length)];
  const style = F <= 5 ? 'panel' : F <= 9 ? 'brick' : 'high';
  const lit = Math.max(1, o.lit || 1);
  const fh = 20;
  let cols = style === 'panel' ? 7 + Math.floor(r() * 2) : style === 'brick' ? 6 + Math.floor(r() * 2) : 5 + Math.floor(r() * 2);
  if (o.cols) cols = o.cols;
  cols = Math.max(cols, lit + 1);
  const cp = style === 'panel' ? 21 : style === 'brick' ? 21 : 20;
  const mx = style === 'high' ? 9 : 8;
  const W = mx * 2 + cols * cp;
  const plinth = 7, roof = style === 'high' ? 9 : 6;
  const H = roof + F * fh + plinth;
  const sw = style === 'high' ? 24 : 28, so = style === 'high' ? 15 : 12;
  const id = o.id || 'b' + seed;
  const yOf = (fl) => roof + (F - fl) * fh;
  const bal = new Set();
  const every = style === 'panel' ? 3 : 2, off = Math.floor(r() * every);
  for (let c = 0; c < cols; c++) if (c % every === off) bal.add(c);
  const c0 = o.c0 != null ? o.c0 : Math.floor(r() * (cols - lit + 1));
  const isLit = (fl, c) => (o.from ? fl >= o.from && fl <= o.to : fl === f && c >= c0 && c < c0 + lit);
  const doors = [];
  if (!(f === 1 || f === 0 || o.from === 1)) { doors.push(1 + Math.floor(r() * (cols - 2))); if (cols > 6) doors.push((doors[0] + 3) % cols); }

  const win = (fl, c) => {
    const b = bal.has(c), wide = style === 'high' ? 13 : b ? 15 : 12;
    const h = style === 'high' ? 14 : 12;
    return [mx + c * cp + (cp - wide) / 2, yOf(fl) + 4, wide, h];
  };
  const dark = [], shine = [], slab = [], rail = [], ac = [], litR = [];
  for (let fl = 1; fl <= F; fl++) for (let c = 0; c < cols; c++) {
    const w = win(fl, c);
    if (fl === 1 && doors.includes(c)) continue;
    if (isLit(fl, c)) litR.push(w); else {
      dark.push(w);
      if (r() < .42) shine.push([w[0] + 1, w[1] + 1, w[2] * .42, w[3] * .5]);
    }
    if (bal.has(c) && !(fl === 1)) { slab.push([w[0] - 2.5, w[1] + w[3] * .56, w[2] + 5, w[3] * .52]); rail.push([w[0] - 2.5, w[1] + w[3] * .56, w[2] + 5, 1.1]); }
    else if (r() < .13 && !isLit(fl, c)) ac.push([w[0] + w[2] + 1, w[1] + 7, 4.4, 3.2]);
  }
  const seams = [];
  if (style === 'panel') { for (let fl = 1; fl < F; fl++) seams.push([0, yOf(fl) - .4, W, .8]); for (let c = 1; c < cols; c++) seams.push([mx + c * cp - .4, roof, .8, F * fh]); }
  if (style === 'brick') for (let fl = 1; fl < F; fl += 2) seams.push([0, yOf(fl) - .6, W, 1.2]);
  const fins = [];
  if (style === 'high') for (let c = 0; c <= cols; c++) fins.push([mx + c * cp - 1, roof - 3, 2, F * fh + 3]);

  // боковая стена с наклонными линиями этажей, как в логотипе агентства
  const hatch = []; for (let i = 1; i <= F; i++) { const k = i / F; hatch.push(`M${-sw} ${n1(so + (H - so) * k)}L-3 ${n1(roof + (H - roof) * k - 2)}`); }

  // крыша
  let top = `<rect x="-2" y="-1" width="${W + 4}" height="4" fill="${p.t}"/>`;
  if (style === 'panel') top += `<path d="M${n1(W * .2)} -1v-7h16v7zM${n1(W * .7)} -1v-9h20v9z" fill="${p.f[1]}"/><path d="M${n1(W * .28)} -8v-13m-5 4h10m-8 4h6" stroke="${p.t}" stroke-width="1.1" fill="none"/>`;
  if (style === 'brick') top += `<path d="M6 -1l7 -10h${n1(W - 26)}l7 10z" fill="${p.f[1]}"/><path d="M13 -11h${n1(W - 26)}" stroke="${p.t}" stroke-width="1.6"/>`;
  if (style === 'high') top += `<path d="M${n1(W * .18)} -1v-10h${n1(W * .64)}v10z" fill="${p.f[1]}"/><path d="M${n1(W * .18) - 2} -11h${n1(W * .64) + 4}" stroke="${p.t}" stroke-width="2"/><path d="M${n1(W * .5)} -12v-16" stroke="${p.t}" stroke-width="1.4"/><circle cx="${n1(W * .5)}" cy="-29" r="1.7" fill="#FF6A3D"/>`;
  if (o.terrace) top += `<path d="M${n1(W * .1)} -1v-5h${n1(W * .8)}v5" fill="none" stroke="${p.t}" stroke-width="1.2"/>`;

  const L = litR.length ? { x: Math.min(...litR.map((w) => w[0])), y: Math.min(...litR.map((w) => w[1])), x2: Math.max(...litR.map((w) => w[0] + w[2])), y2: Math.max(...litR.map((w) => w[1] + w[3])) } : null;
  const doorS = doors.map((c) => { const x = mx + c * cp + 4; return `<path d="M${x} ${H - 19}h13v19h-13z" fill="${p.g}"/><path d="M${x - 3} ${H - 21}h19v2.4h-19z" fill="${p.t}"/><circle cx="${x + 6.5}" cy="${H - 17}" r="1.1" fill="#FFCE7A"/>`; }).join('');
  let shop = '', shopLit = null;
  if (o.shop) { // помещение на первом этаже или в цоколе
    const n = Math.min(cols, o.shop), x = mx + Math.max(0, Math.min(cols - n, c0)) * cp + 1, w = n * cp - 2, y = H - 21;
    const k = Math.max(2, Math.round(w / 15));
    shop = `<g class="lit"><path d="M${x} ${y}h${w}v18h${-w}z" fill="url(#lw)"/>${Array.from({ length: k - 1 }, (_, i) => `<path d="M${n1(x + (w / k) * (i + 1))} ${y}v18" stroke="#A9581A" stroke-width="1.2"/>`).join('')}</g><path d="M${x - 4} ${y - 5}h${w + 8}l-3 6h${-w - 2}z" fill="#FF7A1F"/><path d="M${x - 1} ${y + 1}h${w + 2}" stroke="#B94C0B" stroke-width="1"/>`;
    shopLit = { x, y, x2: x + w, y2: y + 18 };
  }
  const box = o.shop ? shopLit : L;
  const glow = box ? `<ellipse class="glow" cx="${n1((box.x + box.x2) / 2)}" cy="${n1((box.y + box.y2) / 2)}" rx="${n1((box.x2 - box.x) / 2 + 26)}" ry="${n1((box.y2 - box.y) / 2 + 24)}" fill="url(#gl)"/>` : '';
  const litS = o.shop ? shop : litR.length ? `<g class="lit"><path d="${rects(litR)}" fill="url(#lw)"/><path d="${litR.map(([x, y, w, h]) => `M${n1(x + w / 2)} ${n1(y)}v${h}M${n1(x)} ${n1(y + h * .38)}h${w}`).join('')}" stroke="#B4621B" stroke-width=".9" fill="none"/></g>` : '';
  const svg = `<defs><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.f[0]}"/><stop offset="1" stop-color="${p.f[1]}"/></linearGradient><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.s[0]}"/><stop offset="1" stop-color="${p.s[1]}"/></linearGradient></defs>`
    + `<path d="M${-sw} ${so}L0 0V${H}H${-sw}z" fill="url(#${id}s)"/><path d="${hatch.join('')}" stroke="#2B1A12" stroke-opacity=".34" stroke-width="1.5" stroke-linecap="round" fill="none"/>`
    + top + `<path d="M0 0h${W}v${H}h${-W}z" fill="url(#${id}f)"/>`
    + (seams.length ? `<path d="${rects(seams)}" fill="#0B1B22" fill-opacity=".2"/>` : '')
    + (fins.length ? `<path d="${rects(fins)}" fill="${p.t}" fill-opacity=".55"/>` : '')
    + `<path d="${rects(dark)}" fill="${p.g}"/><path d="${rects(shine)}" fill="${p.g2}"/>`
    + (ac.length ? `<path d="${rects(ac)}" fill="${p.t}"/>` : '')
    + `<path d="M0 ${H - plinth}h${W}v${plinth}h${-W}z" fill="#0B1B22" fill-opacity=".28"/>` + doorS
    + glow + litS
    + (slab.length ? `<path d="${rects(slab)}" fill="${p.f[0]}" fill-opacity=".93"/><path d="${rects(rail)}" fill="${p.t}"/>` : '');
  return { svg, ext: [-sw - 2, W + 4], w: W + sw, W, H, sw, top: style === 'high' ? 30 : style === 'panel' ? 22 : 12, lit: box, fh, roof };
}

/** Частный дом: горят окна по числу комнат, за забором участок. */
export function house(o) {
  const r = rng(o.seed || 3), n = Math.min(5, Math.max(3, o.lit || 4));
  const W = 34 + n * 30, H = 46, id = o.id || 'h' + (o.seed || 3);
  const lit = []; const dr = Math.floor(n / 2);
  let x = 14; for (let i = 0; i < n; i++) { if (i === dr) x += 24; lit.push([x, 15, 17, 16]); x += 27; }
  const W2 = x + 2;
  const box = { x: lit[0][0], y: 15, x2: lit[n - 1][0] + 17, y2: 31 };
  const fx = -46, fw = W2 + 92;
  const posts = []; for (let i = fx; i <= fx + fw; i += 15) posts.push([i, H - 15, 2, 15]);
  const svg = `<defs><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7D766B"/><stop offset="1" stop-color="#57544F"/></linearGradient><linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#C46A3C"/><stop offset=".45" stop-color="#7C3F2C"/><stop offset="1" stop-color="#5A3029"/></linearGradient></defs>`
    + `<path d="M${W2 * .74} -18v-22h12v22z" fill="#6B5C50"/><path d="M${W2 * .74 - 2} -40h16v3h-16z" fill="#8A7766"/>`
    + `<path d="M-14 2L${n1(W2 * .22)} -30H${n1(W2 * .8)}L${W2 + 14} 2z" fill="url(#${id}r)"/><path d="M${n1(W2 * .22)} -30H${n1(W2 * .8)}" stroke="#E08A56" stroke-width="1.6"/>`
    + `<path d="${Array.from({ length: 9 }, (_, i) => { const k = (i + 1) / 10; return `M${n1(W2 * .22 + (W2 * .58) * k)} -30L${n1(-14 + (W2 + 28) * k)} 2`; }).join('')}" stroke="#2A1512" stroke-opacity=".35" stroke-width="1"/>`
    + `<path d="M0 2h${W2}v${H - 2}h${-W2}z" fill="url(#${id}f)"/><path d="M0 2h${W2}v3h${-W2}z" fill="#2A2321" fill-opacity=".45"/>`
    + `<path d="M${lit[dr][0] - 23} 14h16v${H - 14}h-16z" fill="#33241D"/><path d="M${lit[dr][0] - 26} 11h22v3h-22z" fill="#8A7766"/><circle cx="${lit[dr][0] - 15}" cy="9" r="1.4" fill="#FFCE7A"/>`
    + `<ellipse class="glow" cx="${n1((box.x + box.x2) / 2)}" cy="23" rx="${n1((box.x2 - box.x) / 2 + 26)}" ry="34" fill="url(#gl)"/>`
    + `<path d="${rects(lit.map(([a, b, c, d]) => [a - 1.6, b - 1.6, c + 3.2, d + 3.2]))}" fill="#A79C8D"/><g class="lit"><path d="${rects(lit)}" fill="url(#lw)"/><path d="${lit.map(([a, b, c, d]) => `M${a + c / 2} ${b}v${d}M${a} ${b + 6}h${c}`).join('')}" stroke="#B4621B" stroke-width="1" fill="none"/></g>`
    + `<path d="M${fx} ${H - 12}h${fw * .36}v12h${-fw * .36}zM${n1(fx + fw * .58)} ${H - 12}h${n1(fw * .42)}v12h${n1(-fw * .42)}z" fill="#3E4C51"/><path d="${rects(posts.filter((q) => q[0] < fx + fw * .36 + 2 || q[0] > fx + fw * .57))}" fill="#6D7A7D"/>`
    + tree(fx + 14, H, 26, r) + tree(fx + fw - 12, H, 34, r);
  return { svg, ext: [-50, W2 + 50], w: W2 + 28, W: W2, H, sw: 14, top: 42, lit: box, fh: 20, roof: 0 };
}

/** Склад или производство на участке. */
export function hangar(o) {
  const W = 230, H = 62, id = o.id || 'k' + (o.seed || 1);
  const box = { x: 82, y: 18, x2: 142, y2: 62 };
  const ribs = Array.from({ length: 22 }, (_, i) => `M${6 + i * 10.4} 6V${H}`).join('');
  const svg = `<defs><linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#C08860"/><stop offset=".16" stop-color="#58686E"/><stop offset="1" stop-color="#36474F"/></linearGradient></defs>`
    + `<path d="M0 6Q${W / 2} -46 ${W} 6V${H}H0z" fill="url(#${id}f)"/><path d="${ribs}" stroke="#0B1B22" stroke-opacity=".2"/><path d="M0 6Q${W / 2} -46 ${W} 6" fill="none" stroke="#9FB0B4" stroke-width="2"/>`
    + `<ellipse class="glow" cx="112" cy="42" rx="62" ry="44" fill="url(#gl)"/><path d="M78 14h68v${H - 14}h-68z" fill="#24343B"/><g class="lit"><path d="M82 18h60v44h-60z" fill="url(#lw)"/><path d="M112 18v44M82 32h60M82 46h60" stroke="#B4621B" stroke-width="1.2"/></g>`
    + `<path d="${rects([[18, 22, 22, 10], [46, 22, 22, 10], [156, 22, 22, 10], [186, 22, 22, 10]])}" fill="#14262E"/>`
    + `<path d="M-40 ${H - 11}h34v11h-34zM${W + 6} ${H - 11}h34v11h-34z" fill="#3E4C51"/>`;
  return { svg, ext: [-42, W + 42], w: W + 20, W, H, sw: 10, top: 28, lit: box, fh: 20, roof: 0 };
}

/** Медцентр: отдельное здание, светится целиком. */
export function clinic(o) {
  const t = tower({ ...o, F: 3, from: 1, to: 3, cols: 9, seed: o.seed });
  t.svg += `<g transform="translate(${n1(t.W / 2)} -14)"><rect x="-13" y="-13" width="26" height="26" rx="5" fill="#fff"/><path d="M-3-8h6v5h5v6h-5v5h-6v-5h-5v-6h5z" fill="#E5531A"/></g>`;
  t.top = 30; return t;
}

export function tree(x, y, h, r = Math.random) {
  const a = h * .34;
  return `<g transform="translate(${n1(x)} ${n1(y)})"><path d="M0 0V${n1(-h * .5)}" stroke="#2A2320" stroke-width="1.8"/><ellipse cx="0" cy="${n1(-h * .68)}" rx="${n1(a)}" ry="${n1(h * .38)}" fill="#1D3B36"/><ellipse cx="${n1(-a * .3)}" cy="${n1(-h * .76)}" rx="${n1(a * .55)}" ry="${n1(h * .22)}" fill="#3C5A47" fill-opacity=".8"/></g>`;
}

/** Дом с маяком на крыше: 4-й микрорайон, дом 9. Стоит в городе на самом деле, поэтому он есть и на рисунке. */
export function lighthouse() {
  const t = tower({ F: 11, f: -1, seed: 77, cols: 5, id: 'mayak', lit: 1 });
  const cx = t.W / 2;
  t.svg = t.svg.replace(/<ellipse class="glow".*?\/>/, '') + `<g transform="translate(${n1(cx)} 0)">`
    + `<path d="M-13 0L-9-34H9L13 0z" fill="#E9E4DA"/><path d="M-13 0L-9-34H-3L-5 0z" fill="#F0B483"/><path d="M-11.6-12h23.2l-.9-8h-21.4z" fill="#D9481C"/>`
    + `<path d="M-13-34h26v3.4h-26z" fill="#3B4A50"/><path d="M-7-34v-13h14v13z" fill="#FFE2A6"/><path d="M-7-47h14M-2.4-47v13M2.4-47v13" stroke="#3B4A50" stroke-width="1.2"/><path d="M-9-47L0-57 9-47z" fill="#D9481C"/><path d="M0-57v-5" stroke="#E9E4DA" stroke-width="1.4"/></g>`;
  t.top = 64; t.lamp = { x: cx, y: -40 }; t.lit = null; return t;
}

/** Общие градиенты: один раз на страницу. */
export const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="lw" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFE08A"/><stop offset="1" stop-color="#FF9A2B"/></linearGradient><radialGradient id="gl"><stop stop-color="#FFB347" stop-opacity=".85"/><stop offset=".45" stop-color="#FF8A1F" stop-opacity=".32"/><stop offset="1" stop-color="#FF8A1F" stop-opacity="0"/></radialGradient></defs></svg>`;

/** Подбирает рисунок к объявлению. */
export function building(o, opt = {}) {
  const seed = (o.id * 131 + (parseInt(o.house) || 5) * 17) % 9973 + 1;
  const id = (opt.pre || 'x') + o.id;
  if (o.kind === 'house') return house({ lit: o.rooms, seed, id });
  if (o.kind === 'commercial') {
    if (o.use === 'hangar') return hangar({ seed, id });
    if (o.use === 'clinic') return clinic({ seed, id });
    if (o.use === 'big') return tower({ F: 10, from: 1, to: 2, seed, id });
    if (o.use === 'office') return tower({ F: o.floors, f: o.floor, lit: 5, seed, id, cols: 8 });
    return tower({ F: o.floors || 5, f: 0, shop: Math.max(3, Math.round(o.area / 26)), seed, id });
  }
  return tower({ F: o.floors, f: o.floor, lit: Math.min(7, o.rooms), seed, id, terrace: (o.t || []).includes('terrace') || (o.t || []).includes('penthouse') });
}

function rule(o, b, bx, by, k) {
  let g = ''; const x = bx + (b.W + 12) * k;
  for (let i = 1; i <= o.floors; i++) { const y = by + (b.roof + (o.floors - i) * b.fh + 13) * k, on = i === o.floor; g += `<text x="${n1(x + (on ? 4 : 0))}" y="${n1(y)}" class="${on ? 'on' : ''}">${i}</text>`; }
  const y = by + (b.roof + (o.floors - o.floor) * b.fh + 10) * k;
  return `<g class="rul">${g}<path d="M${n1(bx + b.lit.x2 * k + 6)} ${n1(y)}H${n1(x - 3)}" stroke="#FFC861" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/></g>`;
}

const SKY = [
  ['#0C2A38', '#1D5566', '#E98A4E'], ['#132339', '#3A4A6B', '#F09A5C'], ['#0A2F36', '#1F6466', '#F2A860'],
  ['#1B2138', '#54466A', '#F08A5A'], ['#0B2536', '#28566F', '#F4B06C'], ['#10303A', '#2F5B5C', '#E9744A'],
];

export const skyTop = (o) => SKY[(o.id * 7) % SKY.length][0];

/** Обложка карточки: небо, соседние дома, дом из объявления крупно. */
export function cover(o, { w = 400, h = 300, pre = 'c', big = .74, x = null, ruler = false, maxk = 2.1, part = .5 } = {}) {
  const b = building(o, { pre }), seed = o.id * 37 + 11, r = rng(seed), s = SKY[(o.id * 7) % SKY.length], id = pre + o.id;
  const ground = h - 20;
  const k = Math.min((h * big) / (b.H + b.top * .7), (w * (o.kind === 'flat' ? part : part + .12)) / b.w, maxk);
  const bx = x != null ? x : w - b.W * k - w * .07, by = ground - b.H * k;
  let back = ''; let cx = -10;
  while (cx < w) { const bw = 26 + r() * 46, bh = 26 + r() * h * .3; back += `M${n1(cx)} ${ground}v${n1(-bh)}h${n1(bw)}v${n1(bh)}z`; cx += bw + 4 + r() * 22; }
  const stars = Array.from({ length: 16 }, () => `M${n1(r() * w)} ${n1(r() * h * .42)}h.01`).join('');
  return `<svg class="cov" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs><linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${s[0]}"/><stop offset=".62" stop-color="${s[1]}"/><stop offset=".97" stop-color="${s[2]}"/></linearGradient></defs>`
    + `<path d="M0 0h${w}v${h}H0z" fill="url(#${id}k)"/><path d="${stars}" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>`
    + `<path d="${back}" fill="${s[0]}" fill-opacity=".5"/>`
    + `<g transform="translate(${n1(bx)} ${n1(by)}) scale(${n1(k * 100) / 100})">${b.svg}</g>` + (ruler && o.floors > 1 && o.floor && o.kind !== 'commercial' ? rule(o, b, bx, by, k) : '')
    + `<path d="M0 ${ground}h${w}v${h - ground}H0z" fill="#0A1D25"/><path d="M0 ${ground}h${w}" stroke="#F3A162" stroke-opacity=".35"/></svg>`;
}
