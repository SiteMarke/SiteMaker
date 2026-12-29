// Пример без сервера: тот же серверный код отвечает прямо в браузере, база лежит в памяти телефона.
// Сотрудники, клиенты и числа придуманы, телефоны ненастоящие. Объекты настоящие: те же, что на сайте.
import { handle, token } from 'uyut-server'; // сервер подставляет сборка: server/uyut-uralsk-api.js
import { OWNER, OBJS } from '../seed.mjs';
import { dayOf, addD, dow, hm } from '../core.mjs';

const KEY = 'ur_demo', H1 = 36e5, D1 = 864e5; let mem = null;
const read = () => { try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) { /* память закрыта */ } return null; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* останется в этой вкладке */ } };
const base = () => { const s = read(); if (s) mem = s; if (!mem || Date.now() - mem.made > 2 * D1) { mem = seed(); save(); } return mem; };

const store = {
  async kv(k) { return base().kv[k] ?? null; }, async kvSet(k, v) { base().kv[k] = v; save(); }, async kvDel(k) { delete base().kv[k]; save(); }, async inc(k, from) { const b = base(); b.kv[k] = b.kv[k] == null ? String(from) : String(+b.kv[k] + 1); save(); return +b.kv[k]; },
  async get(c, id) { const r = base().docs[c + '/' + id]; return r && r.v ? structuredClone(r.v) : null; },
  async put(c, d, was) { const b = base(), k = c + '/' + d.id, r = b.docs[k]; if (was != null && (!r || r.u !== was)) return false; b.docs[k] = { v: structuredClone(d), u: d.u }; save(); return true; },
  async del(c, id) { base().docs[c + '/' + id] = { v: null, u: Date.now() }; save(); }, async all(c) { return Object.entries(base().docs).filter(([k, r]) => k.startsWith(c + '/') && r.v).map(([, r]) => structuredClone(r.v)); },
  async since(u) { return Object.entries(base().docs).filter(([k, r]) => r.u > u && !k.startsWith('ps/')).map(([k, r]) => [k.slice(0, 2), k.slice(3), r.v ? structuredClone(r.v) : null]); },
  async lim() { return false; }, async unlim() {}, async sweep() {},
  async hit(k, a) { const b = base(), d = dayOf(), x = b.hits.find((h) => h.d === d && h.k === k && h.a === (a || '')); if (x) x.n++; else b.hits.push({ d, k, a: a || '', n: 1 }); save(); }, async hits(from) { return base().hits.filter((h) => h.d >= from); },
  async views() { const o = {}; base().hits.forEach((h) => { if (h.a) { const k = h.k + '|' + h.a; o[k] = (o[k] || 0) + h.n; } }); return Object.entries(o).map(([k, n]) => ({ k: k.split('|')[0], a: k.split('|')[1], n })); },
  async log(who, x) { const b = base(); b.log.unshift({ ts: Date.now(), who, x }); b.log.length = Math.min(300, b.log.length); save(); }, async logs(n) { return base().log.slice(0, n); },
};

/* ---------- фото: в IndexedDB, а если она закрыта, то в памяти ---------- */
const PH = new Map(); let idb = null; const db = () => idb || (idb = new Promise((ok) => { try { const r = indexedDB.open('uyut-demo', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch (e) { ok(null); } }));
const tx = async (m, f) => { const d = await db(); if (!d) return null; return new Promise((ok) => { const r = f(d.transaction('p', m).objectStore('p')); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); };
const PHOTOS = { async put(k, a) { const b = new Blob([a], { type: 'image/jpeg' }); PH.set(k, b); await tx('readwrite', (s) => s.put(b, k)); }, async get(k) { const b = PH.get(k) || (await tx('readonly', (s) => s.get(k))); return b ? { body: b } : null; }, async delete(k) { PH.delete(k); await tx('readwrite', (s) => s.delete(k)); } };
const URLS = {};

window.UyutDemo = {
  async fetch(path, o = {}) { base(); return handle(new Request('https://demo.local' + path, { method: o.method || (o.body ? 'POST' : 'GET'), headers: o.headers, body: o.body }), { PHOTOS }, { waitUntil() {} }, store); },
  async pic(k) { if (!URLS[k]) { const o = await PHOTOS.get(k); URLS[k] = o ? URL.createObjectURL(o.body) : ''; } return URLS[k]; },
  async as(id) { return token(store, id, base().kv['pw:' + id]); }, reset() { mem = seed(); save(); },
};

/* ---------- придуманные данные ---------- */
function seed() {
  const T = Date.now(), today = dayOf(T), docs = {}, put = (c, d) => { d.u = d.u || T - 60000; docs[c + '/' + d.id] = { v: d, u: d.u }; }, h = (hours) => Math.round(T - hours * H1), E = (hours, by, k, x) => ({ t: h(hours), by, k, ...(x ? { x } : {}) });
  put('st', { ...OWNER, n: 'Асель', nk: 'Әсел', web: 0, ts: T - 30 * D1, last: T }); [['s1', 'Айгерим', 'Айгерім', 1, 3], ['s2', 'Нурлан', 'Нұрлан', 2, 0.6], ['s3', 'Динара', 'Динара', 3, 27]].forEach(([id, n, nk, i, l]) => put('st', { id, n, nk, ph: '7700000000' + i, t: 'Риелтор', tk: 'Риелтор', acc: 1, last: h(l), ts: T - 20 * D1 + i, by: 'own' }));
  const OWN = ['own', 's1', 's2', 's3']; OBJS.forEach((o, i) => put('ob', { ...structuredClone(o), own: OWN[(i * 7 + 1) % 4] }));
  put('ob', { id: 38, st: 'draft', deal: 'sale', kind: 'flat', rooms: 3, area: 62, floor: 3, floors: 5, dist: 'sv2', price: 16500000, own: 's1', by: 's1', ts: h(20), pv: { on: 'Сауле', op: '77000000111', com: '2%', note: 'Фото сделать в субботу' } });
  const soon = (() => { const m = Math.ceil((+hm(T).slice(0, 2) * 60 + +hm(T).slice(3) + 100) / 30) * 30; return m < 20.5 * 60 ? [today, String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')] : [addD(today, 1), '11:00']; })(), dm = (d, t) => d.slice(8) + '.' + d.slice(5, 7) + ' в ' + t, L = (no, d) => put('ld', { id: 'l' + no, no, lang: 'ru', src: 'site', ph: '77000000' + no, u: (d.h || []).reduce((m, x) => Math.max(m, x.t), d.ts), ...d }), tm = addD(today, 1);
  L(114, { n: 'Гульнара', k: 'show', t: 'buy', st: 'new', own: 'own', ob: '13', ask: { d: tm, tm: '16:00' }, ts: h(0.12), h: [E(0.12, 'site', 'new', `Хочет посмотреть: 2-комн., ул. Гагарина, 1/3, № 13, ${dm(tm, '16:00')}`)] });
  L(113, { n: 'Ерлан', k: 'pick', t: 'buy', st: 'new', want: { t: 'buy', kind: ['flat'], rooms: [2], fl: 'nn', max: 14000000, pay: 'loan' }, ts: h(0.7), h: [E(0.7, 'site', 'new', 'Ищет: 2 комн., не первый и не последний этаж, до 14 млн, ипотека')] });
  L(112, { n: 'Камила', k: 'show', t: 'rent', st: 'new', ob: '4', ask: { d: tm, tm: '12:00' }, ts: h(1.6), h: [E(1.6, 'site', 'new', `Хочет посмотреть: 2-комн., ул. Курмангазы, 167, № 4, ${dm(tm, '12:00')}`)] });
  L(111, { n: 'Сауле', k: 'sell', t: 'sell', st: 'work', own: 's1', note: 'Квартира, Северо-Восток, 62 м². Хочет продать до весны', ts: h(26), ta: h(25.8), h: [E(26, 'site', 'new', 'Хочет продать: Квартира, Северо-Восток, 62 м²'), E(25.8, 's1', 'take'), E(25.7, 's1', 'call'), E(25.6, 's1', 'note', 'Поедем смотреть в субботу, сделаем фото')] });
  L(110, { n: 'Марат', t: 'buy', st: 'show', own: 'own', ob: '13', src: 'insta', want: { t: 'buy', kind: ['flat'], rooms: [2, 3], max: 23000000, pay: 'cash' }, ts: h(50), ta: h(49.6), h: [E(50, 'own', 'made', 'Написал в Instagram, увидел квартиру на Гагарина, 1/3'), E(49.6, 'own', 'wa'), E(22, 'own', 'show', dm(...soon)), E(22, 'own', 'st', 'show')] });
  L(109, { n: 'Айбек', lang: 'kk', k: 'pick', t: 'buy', st: 'work', own: 's2', want: { t: 'buy', kind: ['flat'], rooms: [3], max: 22000000, pay: 'otbasy' }, ts: h(31), ta: h(30.9), h: [E(31, 'site', 'new', 'Ищет: 3 комн., до 22 млн, Отбасы банк'), E(30.9, 's2', 'take'), E(30.8, 's2', 'call', '')] });
  L(108, { n: 'Татьяна', t: 'buy', st: 'dep', own: 's3', src: 'krisha', note: '1-комнатная на Ярославской, документы собирает банк', ts: h(200), ta: h(199), h: [E(200, 's3', 'made'), E(150, 's3', 'show', dm(addD(today, -6), '15:00')), E(100, 's3', 'did', 'Показ: Понравилось'), E(54, 's3', 'st', 'dep'), E(54, 's3', 'note', 'Задаток: 200 000')] });
  L(107, { n: 'Жанар', t: 'buy', st: 'won', own: 's1', src: 'ref', sum: 12400000, com: 250000, ts: h(500), ta: h(499), cts: h(96), h: [E(500, 's1', 'made'), E(420, 's1', 'st', 'show'), E(200, 's1', 'st', 'dep'), E(96, 's1', 'st', 'won')] });
  L(106, { n: 'Руслан', t: 'sell', st: 'won', own: 'own', src: 'gis', sum: 14200000, com: 300000, ts: h(610), ta: h(609), cts: h(290), h: [E(610, 'own', 'made'), E(520, 'own', 'st', 'show'), E(400, 'own', 'st', 'dep'), E(290, 'own', 'st', 'won')] });
  L(105, { n: 'Алексей', k: 'pick', t: 'buy', st: 'lost', own: 's2', why: 'Купил в другом месте', want: { t: 'buy', rooms: [1], max: 9000000 }, ts: h(330), ta: h(329.5), cts: h(140), h: [E(330, 'site', 'new', 'Ищет: 1 комн., до 9 млн'), E(329.5, 's2', 'take'), E(240, 's2', 'st', 'show'), E(140, 's2', 'st', 'lost: Купил в другом месте')] });
  L(104, { n: 'Бауыржан', t: 'buy', st: 'work', own: 'own', src: 'wa', want: { t: 'buy', kind: ['flat'], rooms: [2], max: 13500000 }, ts: h(170), ta: h(169), h: [E(170, 'own', 'made'), E(169, 'own', 'call', ''), E(121, 'own', 'note', 'Ждёт одобрения ипотеки, обещал написать')] });
  L(103, { t: 'rent', k: 'pick', st: 'lost', own: 's3', why: 'Не отвечает', want: { t: 'rent', kind: ['flat'], rooms: [1], max: 90000 }, ts: h(260), ta: h(259), cts: h(190), h: [E(260, 'site', 'new', 'Ищет: 1 комн., снять до 90 тысяч в месяц'), E(259, 's3', 'take'), E(190, 's3', 'st', 'lost: Не отвечает')] });
  const K = (id, d) => put('tk', { id, ts: h(22), by: d.own, ...d }); K('t1', { t: 'show', d: soon[0], tm: soon[1], ld: 'l110', ob: '13', own: 'own' }); K('t2', { t: 'call', x: 'Уточнить у банка сроки по Татьяне', d: today, tm: '', ld: 'l108', own: 's3' }); K('t3', { t: 'other', x: 'Отдать договор хозяину с Гагарина, 1/3', d: addD(today, -1), own: 'own' }); K('t4', { t: 'show', d: addD(today, 2), tm: '11:30', ld: 'l111', own: 's1' }); K('t5', { t: 'show', d: addD(today, -1), tm: '14:00', ld: 'l110', ob: '13', own: 'own', done: 1, dts: h(25), res: 'Понравилось. Хочет приехать ещё раз с женой' }); K('t6', { t: 'call', x: 'Позвонить Айбеку, отправить варианты', d: tm, tm: '10:00', ld: 'l109', own: 's2' });
  const hits = []; for (let i = 29; i >= 0; i--) { const d = addD(today, -i), v = 16 + ((i * 7 + 3) % 17) + (dow(d) === 7 ? -7 : 0) + (i < 9 ? 11 - i : 0); hits.push({ d, k: 'visit', a: '', n: v }); [13, 6, 25, 9, 12, 23, 33, 4, 2, 37].forEach((id, j) => { const n = Math.round((v * (0.42 - j * 0.035)) * (0.7 + ((i * (j + 3)) % 7) / 10)); if (n > 0) hits.push({ d, k: 'ob', a: String(id), n }); if ((i + j) % 6 === 0) hits.push({ d, k: 'wa', a: String(id), n: 1 }); if ((i * 3 + j) % 17 === 0) hits.push({ d, k: 'call', a: String(id), n: 1 }); }); }
  return { made: T, docs, hits, kv: { 'seq:ld': '114', 'seq:ob': '38', secret: 'demo-secret', opt: '{"mode":"free"}', ...Object.fromEntries(['own', 's1', 's2', 's3'].map((x) => ['pw:' + x, 'demo-password-' + x])) }, log: [{ ts: h(20), who: 'Айгерим', x: 'добавил(а) объект: 3-комн., № 38' }, { ts: h(25.8), who: 'Айгерим', x: 'взял(а) заявку № 111' }, { ts: h(96), who: 'Айгерим', x: 'заявка № 107: Задаток → Сделка' }] };
}
