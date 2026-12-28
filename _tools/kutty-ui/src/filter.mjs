// Отбор объектов. Одни и те же правила на сервере сборки и в браузере.
export const has = (o, t) => (o.t || []).includes(t);
export const parse = (sp) => {
  const g = (k) => sp.get(k) || '', l = (k) => g(k).split(',').filter(Boolean);
  return { k: g('k'), r: l('r').map(Number), m: l('m'), from: +g('from') || 0, to: +g('to') || 0, a: +g('a') || 0, p: l('p'), fl: l('fl'), q: g('q').trim(), s: g('s') || 'new', x: l('x'), v: g('v') };
};
export const str = (f) => {
  const p = new URLSearchParams();
  if (f.k) p.set('k', f.k); if (f.r.length) p.set('r', f.r.join(',')); if (f.m.length) p.set('m', f.m.join(','));
  if (f.from) p.set('from', f.from); if (f.to) p.set('to', f.to); if (f.a) p.set('a', f.a); if (f.p.length) p.set('p', f.p.join(',')); if (f.fl.length) p.set('fl', f.fl.join(','));
  if (f.x.length) p.set('x', f.x.join(',')); if (f.q) p.set('q', f.q); if (f.s && f.s !== 'new') p.set('s', f.s); if (f.v) p.set('v', f.v);
  return p.toString().replace(/%2C/g, ',');
};
const low = (s) => s.toLowerCase().replace(/[ёә]/g, (c) => ({ ё: 'е', ә: 'а' })[c]).replace(/[қ]/g, 'к').replace(/[ңһ]/g, (c) => (c === 'ң' ? 'н' : 'х')).replace(/[ғ]/g, 'г').replace(/[ө]/g, 'о').replace(/[ұү]/g, 'у').replace(/[і]/g, 'и').replace(/ы/g, 'и').replace(/[«»"'.,]/g, ' ');
const LAT = { green: 'грин', plaza: 'плаза', grand: 'гранд', avenue: 'авеню', manhattan: 'манхэттен манхеттен', jasyl: 'жасил', dala: 'дала', boon: 'бун', soho: 'сохо', sport: 'спорт', city: 'сити', premium: 'премиум', sarmat: 'сармат', zelmar: 'зелмар зельмар', residence: 'резиденс', english: 'инглиш', house: 'хаус', qazyna: 'казина', alma: 'алма', aparts: 'апартс' };
export const hay = (o) => {
  const parts = [o.id, '№' + o.id];
  if (o.mkr) { const m = o.mkr.replace('Ш', 'шыгыс-'); parts.push(`${m}-${o.house}`, `${m} ${o.house}`, `${m} мкр`, `${m} ш/а`); }
  if (o.cx) { parts.push(o.cx.kk, o.cx.ru); o.cx.kk.toLowerCase().split(' ').forEach((w) => LAT[w] && parts.push(LAT[w])); }
  if (o.adr) parts.push(o.adr.kk, o.adr.ru);
  return low(parts.join(' ').toLowerCase());
};
export const match = (o, f) => {
  if (f.k && o.kind !== f.k) return false;
  if (f.r.length && !(o.kind !== 'commercial' && f.r.some((n) => (n >= 4 ? o.rooms >= 4 : o.rooms === n)))) return false;
  if (f.m.length && !f.m.includes(o.mkr || '-')) return false;
  if (f.from && o.price < f.from * 1e6) return false;
  if (f.to && o.price > f.to * 1e6) return false;
  if (f.a && !(o.area >= f.a)) return false;
  for (const p of f.p) if (p === 'ip' ? o.pay !== 'ip' : p === 'swap' ? !has(o, 'swap') : false) return false;
  for (const p of f.fl) if (o.kind !== 'flat' || (p === 'nf' ? o.floor === 1 : o.floor === o.floors)) return false;
  for (const p of f.x) if (p === 'drop' ? !o.old : p === 'fin' ? !has(o, 'final') : p === 'new' ? !(o.year >= 2020) : false) return false;
  if (f.q) { const h = hay(o); if (!low(f.q.toLowerCase()).split(/\s+/).filter(Boolean).every((w) => h.includes(w))) return false; }
  return true;
};
export const sorts = { new: (a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : b.id - a.id), low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, m2: (a, b) => (a.price / (a.area || 1)) - (b.price / (b.area || 1)) };
export const EMPTY = () => parse(new URLSearchParams());
const ord = (m) => (m[0] === 'Ш' ? 900 + +m[1] : parseInt(m) * 10 + ('АБВ'.indexOf(m.slice(-1)) + 1));
export const districts = (items) => { const M = {}; items.forEach((o) => { const k = o.mkr || '-'; (M[k] = M[k] || { m: k, n: 0, min: 1e12 }).n++; M[k].min = Math.min(M[k].min, o.price); }); return Object.values(M).sort((a, b) => (a.m === '-') - (b.m === '-') || ord(a.m) - ord(b.m)); };
export const pmt = (loan, rate, yrs) => { const i = rate / 1200, n = yrs * 12; return i ? loan * i / (1 - (1 + i) ** -n) : loan / n; };
export const loanBy = (pay, rate, yrs) => { const i = rate / 1200, n = yrs * 12; return i ? pay * (1 - (1 + i) ** -n) / i : pay * n; };
export const similar = (o, items, n = 4) => items.filter((x) => x.id !== o.id && x.kind === o.kind).map((x) => [Math.abs(Math.log(x.price / o.price)) * 2 + (x.mkr === o.mkr ? 0 : .5) + Math.abs((x.rooms || 0) - (o.rooms || 0)) * .5, x]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
