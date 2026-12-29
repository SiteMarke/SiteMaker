// Карта Уральска: реки, дороги, рощи, районы, что рядом. Работает и при сборке, и в браузере.
import { WATER, RIV, WOOD, PARK, R1, R2, R3, R4, RL, POI } from './geo-data.mjs';

const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', IX = {}; [...A].forEach((c, i) => { IX[c] = i; });
export const LON0 = 51.29, LAT1 = 51.285, KX = 111320 * Math.cos(51.225 * Math.PI / 180) / 5, KY = 111180 / 5; // единица карты: 5 метров
export const toXY = (lat, lon) => [Math.round((lon - LON0) * KX), Math.round((LAT1 - lat) * KY)];
export const toLL = (x, y) => [+(LAT1 - y / KY).toFixed(6), +(LON0 + x / KX).toFixed(6)];
export const W = 2928, H = 2668;

export function dec(s) {
  const out = []; let n = 0, sh = 0;
  for (const c of s) { const d = IX[c]; n |= (d & 31) << sh; sh += 5; if (!(d & 32)) { out.push(n & 1 ? -((n + 1) >> 1) : n >> 1); n = 0; sh = 0; } }
  const p = []; let x = 0, y = 0; for (let i = 0; i + 1 < out.length; i += 2) { x += out[i]; y += out[i + 1]; p.push([x, y]); } return p;
}
export const path = (p, z) => { let [x, y] = p[0], s = `M${x} ${y}l`; for (let i = 1; i < p.length; i++) { const a = p[i][0] - x, b = p[i][1] - y; s += (i > 1 && a >= 0 ? ' ' : '') + a + (b < 0 ? '' : ' ') + b; [x, y] = p[i]; } return s + (z ? 'z' : ''); };
const many = (s) => s.split('.').map((x) => path(dec(x))).join('');
export const layers = () => ({
  water: WATER.map((w) => path(dec(w), 1)).join(''), wood: WOOD.map((w) => path(dec(w), 1)).join(''), park: PARK.map((w) => path(dec(w), 1)).join(''),
  r1: many(R1), r2: many(R2), r3: many(R3), r4: many(R4), rail: many(RL), riv: RIV.map(([n, s]) => ({ n, d: dec(s) })),
});
// вся карта одним куском, цвета берёт из стилей страницы
export function city() {
  const l = layers();
  return `<path class="g-wd" d="${l.wood}"/><path class="g-pk" d="${l.park}"/><path class="g-r4" d="${l.r4}"/><path class="g-r3" d="${l.r3}"/><path class="g-rl" d="${l.rail}"/><path class="g-w" d="${l.water}"/><path class="g-r2" d="${l.r2}"/><path class="g-r1" d="${l.r1}"/>`;
}

// Районы города так, как их называют в объявлениях: ключ, русское и казахское название, место
const D = [
  ['astana', 'мкр Астана', 'Астана ш/а', 51.254, 51.4383], ['orda', 'мкр Жана Орда', 'Жаңа Орда ш/а', 51.2565, 51.4465], ['kunaev', 'мкр Кунаева', 'Қонаев ш/а', 51.2475, 51.4447], ['zhenis', 'мкр Женис', 'Жеңіс ш/а', 51.2468, 51.4368],
  ['mkr4', '4-й микрорайон', '4-шағын аудан', 51.2437, 51.4306], ['mkr5', 'мкр Кадыра Мырза Али', 'Қадыр Мырза Әли ш/а', 51.2523, 51.4262], ['stroitel', 'мкр Строитель', 'Құрылысшы ш/а', 51.2478, 51.4195], ['sv2', 'Северо-Восток 2', 'Солтүстік-Шығыс 2', 51.2405, 51.423], ['baiterek', 'мкр Байтерек', 'Бәйтерек ш/а', 51.2502, 51.4505],
  ['avtopark', 'Автопарк', 'Автопарк маңы', 51.2345, 51.4365], ['tulen', 'Сергея Тюленина', 'Сергей Тюленин', 51.2402, 51.4075], ['aigul', 'Айгуль', 'Айгүл маңы', 51.2441, 51.4015], ['tec', 'ТЭЦ', 'ЖЭО маңы', 51.2242, 51.4175],
  ['ntb', 'НТБ', 'НТБ маңы', 51.2251, 51.3965], ['depo', 'Депо', 'Депо маңы', 51.231, 51.3868], ['city', 'Сити, Универмаг', 'Сити, Универмаг', 51.2203, 51.3862], ['vokzal', 'Вокзал', 'Вокзал маңы', 51.2262, 51.3752], ['kaz', 'Казииту', 'ҚазИИТУ маңы', 51.2217, 51.3757],
  ['sokol', 'Юбилейная', 'Юбилейная', 51.2222, 51.3648], ['omega', 'Омега', 'Омега маңы', 51.234, 51.3665], ['hleb', 'Хлебзавод', 'Нан зауыты', 51.2246, 51.356], ['dombyt', 'Дом быта', 'Дом быта маңы', 51.2172, 51.3725], ['diana', '7-я школа', '№ 7 мектеп маңы', 51.2135, 51.3815],
  ['samal', 'Самал', 'Самал', 51.2494, 51.3676], ['nefte', 'Нефтебаза', 'Мұнай базасы', 51.2412, 51.3585], ['derkul', 'Деркул', 'Деркөл', 51.254, 51.2985], ['zach', 'Зачаганск', 'Зашаған', 51.181, 51.3057], ['kureni', 'Курени', 'Көрен', 51.183, 51.3753], ['uralsk2', 'Уральск-2', 'Орал-2', 51.2486, 51.3089], ['rech', 'Речник', 'Өзенші', 51.2243, 51.4655],
];
export const DIST = D.map(([k, ru, kk, la, lo]) => { const [x, y] = toXY(la, lo); return { k, ru, kk, x, y }; });
// реки и роща: подписи на карте
export const NAT = [['wt1', 'Жайык', 'Жайық', 1826, 1690], ['wt1', 'Жайык', 'Жайық', 1276, 2230], ['wt1', 'Чаган', 'Шаған', 640, 985], ['wt1', 'Чаган', 'Шаған', 770, 1690], ['gn1', 'Ханская роща', 'Хан тоғайы', 1640, 1600]].map(([c, ru, kk, x, y]) => ({ c, ru, kk, x, y }));
export const distBy = Object.fromEntries(DIST.map((d) => [d.k, d]));
export const nearDist = (x, y) => [...DIST].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
export const OFFICE = toXY(51.206088, 51.376635), VOKZAL = [1112, 1250];

// Что рядом с точкой. Расстояние по прямой, в метрах
const PK_ = { s: ['Школа', 'Мектеп'], k: ['Детский сад', 'Балабақша'], m: ['Супермаркет', 'Супермаркет'], t: ['Торговый центр', 'Сауда орталығы'], c: ['Поликлиника', 'Емхана'], h: ['Больница', 'Аурухана'], u: ['Колледж или вуз', 'Колледж не ЖОО'], p: ['Парк', 'Саябақ'], b: ['Рынок', 'Базар'], v: ['Вокзал', 'Вокзал'] };
let poi; const pois = () => poi || (poi = POI.split(';').map((s) => { const [h, ru, kk] = s.split('|'), [x, y] = h.slice(1).split(',').map(Number); return { k: h[0], x, y, ru: ru || '', kk: kk || ru || '' }; }));
const called = (p, kz) => ({ m: kz ? `«${p.kk}» дүкені` : `Магазин «${p.ru}»`, b: kz ? `«${p.kk}» базары` : `Рынок «${p.ru}»`, t: kz ? `«${p.kk}» СҮ` : `ТД «${p.ru}»` }[p.k] || (kz ? p.kk : p.ru));
export function near(x, y, kz) {
  const G = [['s', 2], ['k', 1], ['mt', 1], ['ch', 1], ['p', 1], ['b', 1]], out = [];
  for (const [ks, n] of G) pois().filter((p) => ks.includes(p.k)).map((p) => ({ ...p, d: Math.hypot(p.x - x, p.y - y) * 5 })).sort((a, b) => a.d - b.d).filter((p) => p.d < 2500).slice(0, n).forEach((p) => out.push({ t: p.ru ? called(p, kz) : PK_[p.k][kz ? 1 : 0], g: PK_[p.k][kz ? 1 : 0], named: !!p.ru, d: p.d }));
  return out.sort((a, b) => a.d - b.d).slice(0, 6);
}
export const far = (m, kz) => (m < 950 ? Math.max(50, Math.round(m / 50) * 50) + '\u00a0м' : String(Math.round(m / 100) / 10).replace('.', ',') + '\u00a0км');
