import { DK } from './data.mjs';
export const parse = (q) => { const g = (k) => q.get(k) || '', l = (k) => g(k).split(',').filter(Boolean); return { k: g('k'), r: l('r').map(Number), m: l('m'), from: +g('from') || 0, to: +g('to') || 0, t: l('t'), q: g('q').trim(), s: g('s') || 'new', v: g('v') }; };
export const EMPTY = () => parse(new URLSearchParams());
export const str = (f) => { const p = new URLSearchParams(); if (f.k) p.set('k', f.k); if (f.r.length) p.set('r', f.r.join()); if (f.m.length) p.set('m', f.m.join()); if (f.from) p.set('from', f.from); if (f.to) p.set('to', f.to); if (f.t.length) p.set('t', f.t.join()); if (f.q) p.set('q', f.q); if (f.s !== 'new') p.set('s', f.s); if (f.v) p.set('v', f.v); return p.toString().replace(/%2C/g, ','); };
const low = (s) => s.toLowerCase().replace(/[ёә]/g, (c) => ({ ё: 'е', ә: 'а' })[c]).replace(/қ/g, 'к').replace(/ң/g, 'н').replace(/һ/g, 'х').replace(/ғ/g, 'г').replace(/ө/g, 'о').replace(/[ұү]/g, 'у').replace(/[іы]/g, 'и').replace(/й/g, 'и').replace(/[«»"'.,]/g, ' ');
const EXTRA = { Latifa: 'латифа', Salem: 'салем', 'Flora Gardens': 'флора гарденс', 'Атамұра': 'атамура', 'Көкжайлау': 'кокжайлау' };
const hay = (o) => (o._h ||= low([o.id, '№' + o.id, ...o.a, ...(o.nm || []), ...DK[o.dk], EXTRA[o.cx] || ''].join(' ')));
export const match = (o, f) => {
  if (f.k && o.kind !== f.k) return false; if (f.r.length && !f.r.some((n) => (n >= 5 ? o.rooms >= 5 : o.rooms === n))) return false; if (f.m.length && !f.m.includes(o.dk)) return false;
  if ((f.from || f.to) && (o.price == null || o.rent)) return false; if (f.from && o.price < f.from * 1e6) return false; if (f.to && o.price > f.to * 1e6) return false;
  for (const t of f.t) if (!(o.t || []).includes(t) && !(t === 'drop' && (o.old || o.fall))) return false;
  if (f.q && !low(f.q).split(/\s+/).filter(Boolean).every((w) => hay(o).includes(w))) return false; return true;
};
const P = (o, x) => (o.price == null || o.rent ? x : o.price), sq = (o) => (o.kind === 'land' ? o.land * 100 : o.area || 0);
export const sorts = { new: (a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : b.id - a.id), low: (a, b) => P(a, 9e12) - P(b, 9e12), high: (a, b) => P(b, -1) - P(a, -1), area: (a, b) => sq(b) - sq(a) };
export const pmt = (loan, rate, y) => { const i = rate / 1200, n = y * 12; return loan * i / (1 - (1 + i) ** -n); };
export const loanBy = (pay, rate, y) => { const i = rate / 1200, n = y * 12; return pay * (1 - (1 + i) ** -n) / i; };
export const similar = (o, I, n = 4) => I.filter((x) => x.id !== o.id && x.kind === o.kind).map((x) => [(o.price && x.price ? Math.abs(Math.log(x.price / o.price)) * 2 : 2) + (x.dk === o.dk ? 0 : .5) + Math.abs((x.rooms || 3) - (o.rooms || 3)) * .3, x]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
