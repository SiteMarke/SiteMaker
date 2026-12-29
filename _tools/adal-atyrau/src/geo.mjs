// Карта Атырау: река, дороги, берега, районы, что рядом. Работает и при сборке, и в браузере.
import { WATER, CANAL, LAKE, MID, R1, R2, R3, R4, RL, RW, PK, POI } from './geo-data.mjs';

const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', IX = {}; [...A].forEach((c, i) => { IX[c] = i; });
export const LON0 = 51.78, LAT1 = 47.18, KX = 111320 * Math.cos(47.1125 * Math.PI / 180) / 5, KY = 111180 / 5; // единица карты: 5 метров
export const toXY = (lat, lon) => [Math.round((lon - LON0) * KX), Math.round((LAT1 - lat) * KY)];
export const toLL = (x, y) => [+(LAT1 - y / KY).toFixed(6), +(LON0 + x / KX).toFixed(6)];
export const W = 3334, H = 3002;

export function dec(s) {
  const out = []; let n = 0, sh = 0;
  for (const c of s) { const d = IX[c]; n |= (d & 31) << sh; sh += 5; if (!(d & 32)) { out.push(n & 1 ? -((n + 1) >> 1) : n >> 1); n = 0; sh = 0; } }
  const p = []; let x = 0, y = 0; for (let i = 0; i + 1 < out.length; i += 2) { x += out[i]; y += out[i + 1]; p.push([x, y]); } return p;
}
export const path = (p, z) => { let [x, y] = p[0], s = `M${x} ${y}l`; for (let i = 1; i < p.length; i++) { const a = p[i][0] - x, b = p[i][1] - y; s += (i > 1 && a >= 0 ? ' ' : '') + a + (b < 0 ? '' : ' ') + b; [x, y] = p[i]; } return s + (z ? 'z' : ''); };
const many = (s) => s.split('.').map((x) => path(dec(x))).join('');

const mid = [...dec(MID[0]), ...dec(MID[1]).slice(1)];
const ASIA = [...mid, [mid[mid.length - 1][0], 6000], [6000, 6000], [6000, mid[0][1]]];
const inside = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c; } return c; };
export const side = (x, y) => (inside(x, y, ASIA) ? 'as' : 'eu');
export const midPath = () => path([...mid].reverse()); // с юга на север: так подпись реки читается слева направо

export const layers = () => ({
  asia: path(ASIA, 1), water: WATER.map((w) => path(dec(w), 1)).join(''), canal: CANAL.map((w) => path(dec(w), 1)).join(''), lake: path(dec(LAKE), 1),
  park: PK.split('.').map((x) => path(dec(x), 1)).join(''), r1: many(R1), r2: many(R2), r3: many(R3), r4: many(R4), rail: many(RL), run: many(RW), mid: path(mid),
});
// вся карта одним куском, цвета берёт из стилей страницы
export function city() {
  const l = layers();
  return `<path class="g-as" d="${l.asia}"/><path class="g-pk" d="${l.park}"/><path class="g-r4" d="${l.r4}"/><path class="g-r3" d="${l.r3}"/><path class="g-rw" d="${l.run}"/><path class="g-rl" d="${l.rail}"/><path class="g-cn" d="${l.canal}"/><path class="g-w" d="${l.water}"/><path class="g-r2" d="${l.r2}"/><path class="g-r1" d="${l.r1}"/>`;
}

// Районы: ключ, русское и казахское название, место
const D = [
  ['nursaya', 'Нурсая', 'Нұрсая', 47.1122, 51.8561], ['samal', 'Самал', 'Самал', 47.1276, 51.8591], ['zheruyik', 'Жеруйык', 'Жерұйық', 47.1144, 51.8803], ['atamura', 'Атамура', 'Атамұра', 47.1232, 51.8952],
  ['centr', 'Центр', 'Орталық', 47.1068, 51.9034], ['saryarka', 'Сары-Арка', 'Сарыарқа', 47.1072, 51.907], ['dostyk', 'Достык', 'Достық', 47.1033, 51.8973], ['kaspiy', 'Каспий', 'Каспий', 47.1011, 51.91],
  ['leshoz', 'Лесхоз', 'Орман шаруашылығы', 47.099, 51.8639], ['avangard', 'Авангард', 'Авангард', 47.0966, 51.882], ['akshagala', 'Ак Шагала', 'Ақ шағала', 47.0917, 51.8885], ['sarykamys', 'Сарыкамыс', 'Сарықамыс', 47.0925, 51.8597],
  ['rembaza', 'Рембаза', 'Рембаза', 47.0868, 51.8676], ['orken', 'Оркен', 'Өркен', 47.081, 51.8493], ['zhumysker', 'Жумыскер', 'Жұмыскер', 47.0786, 51.8625], ['atyrau', 'мкр Атырау', 'Атырау ш/а', 47.1365, 51.9103], ['atyrau2', 'мкр Атырау-2', 'Атырау-2 ш/а', 47.1475, 51.9214],
  ['zhilgorodok', 'Жилгородок', 'Жилгородок', 47.0966, 51.9015], ['centralny', 'мкр Центральный', 'Орталық ш/а', 47.107, 51.9286], ['almagul', 'Алмагуль', 'Алмагүл', 47.1187, 51.9446], ['privokz', 'Привокзальный', 'Вокзал маңы', 47.1262, 51.9478],
  ['smp163', 'СМП-163', 'СМП-163', 47.1204, 51.9648], ['smp136', 'СМП-136', 'СМП-136', 47.111, 51.9512], ['myaso', 'Мясокомбинат', 'Ет комбинаты', 47.1187, 51.9554], ['him', 'Химпосёлок', 'Химпоселок', 47.0958, 51.9432],
  ['munaishy', 'Мунайшы', 'Мұнайшы', 47.136, 51.9305], ['ardager', 'Ардагер', 'Ардагер', 47.1406, 51.9331], ['bereke', 'Береке', 'Береке', 47.1376, 51.9564], ['geolog', 'Геолог', 'Геолог', 47.1521, 51.9424], ['birlik', 'Бирлик', 'Бірлік', 47.1442, 51.9849], ['zhuldyz', 'Жулдыз', 'Жұлдыз', 47.1567, 51.9879],
  ['balykshi', 'Балыкши', 'Балықшы', 47.0811, 51.8774], ['tolkyn', 'Толкын', 'Толқын', 47.0815, 51.8937], ['kursai', 'Курсай', 'Құрсай', 47.0658, 51.8883], ['akzhaiyk', 'Акжайык', 'Ақжайық', 47.0668, 51.8718], ['vodnikov', 'Водников', 'Водниктер', 47.0603, 51.8967], ['baitak', 'Байтак', 'Байтақ', 47.0575, 51.8987], ['kokarna', 'Кокарна', 'Көкарна', 47.0522, 51.8702], ['sokol', 'Сокол', 'Сокол', 47.0681, 51.9595], ['tomarly', 'Томарлы', 'Томарлы', 47.1635, 51.954],
];
export const DIST = D.map(([k, ru, kk, la, lo]) => { const [x, y] = toXY(la, lo); return { k, ru, kk, x, y, s: side(x, y) }; });
export const distBy = Object.fromEntries(DIST.map((d) => [d.k, d]));
export const OFFICE = toXY(47.104855, 51.902939), SQUARE = [1863, 1626], BRIDGE = toXY(47.1049, 51.9191);

// Что рядом с точкой. Расстояние по прямой, в метрах
const PK_ = { s: ['Школа', 'Мектеп'], k: ['Детский сад', 'Балабақша'], m: ['Супермаркет', 'Супермаркет'], t: ['Торговый центр', 'Сауда орталығы'], c: ['Поликлиника', 'Емхана'], h: ['Больница', 'Аурухана'], u: ['Колледж или вуз', 'Колледж не ЖОО'], p: ['Парк', 'Саябақ'], b: ['Рынок', 'Базар'], f: ['Спорткомплекс', 'Спорт кешені'], w: ['Аквапарк', 'Аквапарк'] };
let poi; const pois = () => poi || (poi = POI.split(';').map((s) => { const [h, ru, kk] = s.split('|'), [x, y] = h.slice(1).split(',').map(Number); return { k: h[0], x, y, ru: ru || '', kk: kk || ru || '' }; }));
export function near(x, y, kz) {
  const G = [['s', 2], ['k', 1], ['mt', 1], ['ch', 1], ['p', 1], ['b', 1]], out = [];
  for (const [ks, n] of G) pois().filter((p) => ks.includes(p.k)).map((p) => ({ ...p, d: Math.hypot(p.x - x, p.y - y) * 5 })).sort((a, b) => a.d - b.d).filter((p) => p.d < 2500).slice(0, n).forEach((p) => out.push({ t: (kz ? p.kk : p.ru) || PK_[p.k][kz ? 1 : 0], g: PK_[p.k][kz ? 1 : 0], named: !!p.ru, d: p.d }));
  return out.sort((a, b) => a.d - b.d).slice(0, 6);
}
export const far = (m, kz) => (m < 950 ? Math.max(50, Math.round(m / 50) * 50) + '\u00a0м' : String(Math.round(m / 100) / 10).replace('.', ',') + '\u00a0км');
