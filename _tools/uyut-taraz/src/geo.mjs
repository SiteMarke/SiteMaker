// Собирает карту Тараза из geo-raw.txt и geo-bld.txt (OpenStreetMap, упрощено). Единица карты = 4 метра.
import fs from 'node:fs';
const here = new URL('.', import.meta.url);
export function mapSVG() {
  const raw = fs.readFileSync(new URL('geo-raw.txt', here), 'utf8'), g = {}; let k = '';
  raw.split('\n').forEach((l) => { l = l.trim(); if (!l) return; if (l[0] === '#') { k = l.slice(1); g[k] = []; } else g[k].push(l); });
  const line = (s) => 'M' + s.split(' ').join('L'), poly = (s) => line(s) + 'Z', P = (k, f) => g[k].map(f).join('');
  const mk = g.MKR.map((l) => { const [n, p] = l.split('|'); return `<path class="mk" data-n="${n}" d="${poly(p)}"/>`; }).join('');
  let b = '';
  fs.readFileSync(new URL('geo-bld.txt', here), 'utf8').trim().split('\n').forEach((l) => {
    const [a, r] = l.split(':'), c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
    r.split(' ').forEach((x) => { const [cx, cy, L, W = 3] = x.split(',').map(Number), u = L / 2, v = Math.max(W, 3.4) / 2; const q = [[-u, -v], [u, -v], [u, v], [-u, v]].map(([i, j]) => (cx + i * c - j * s).toFixed(1).replace(/\.0$/, '') + ' ' + (cy + i * s + j * c).toFixed(1).replace(/\.0$/, '')); b += 'M' + q[0] + 'L' + q.slice(1).join(' ') + 'Z'; });
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3600 2400"><g id="mg"><path class="pk" d="${P('PARK', poly)}"/>${mk}<path class="cn" d="${P('CANAL', line)}"/><path class="rv" d="${P('RIVER', line)}"/><path class="wt" d="${P('WATER', poly)}"/><path class="r3" d="${P('R3', line)}"/><path class="r2" d="${P('R2', line)}"/><path class="r1" d="${P('R1', line)}"/><path class="rl" d="${P('RAIL', line)}"/><path class="rl2" d="${P('RAIL', line)}"/><path class="bl" d="${b}"/></g></svg>`;
}
