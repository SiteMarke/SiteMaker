// Карта Шымкента: линии OpenStreetMap, единица = 4 метра, ноль в точке 42.48 с. ш., 69.42 в. д.
export const K = Math.cos(42.34 * Math.PI / 180) * 111320 / 4;
export const proj = (ll) => [(ll[1] - 69.42) * K, (42.48 - ll[0]) * 110950 / 4];
export function decode(b) {
  let i = 0; const out = [], V = () => { let n = 0, s = 0, x; do { x = b[i++]; n |= (x & 127) << s; s += 7; } while (x > 127); return (n >> 1) ^ -(n & 1); };
  while (i < b.length) { const t = b[i++], n = V(), p = []; let x = 0, y = 0; for (let k = 0; k < n; k++) { x += V(); y += V(); p.push([x, y]); } out.push([t, p]); }
  return out; // t: 1 улица, 2 магистраль, 3 трасса, 4 железная дорога, 5 река, 6 вода, 7 парк
}
