// Пример без сервера: тот же серверный код отвечает прямо в браузере, база лежит в памяти телефона.
// Сотрудники, клиенты и числа придуманы, телефоны ненастоящие. Квартиры настоящие: те, что на сайте.
import { handle, token } from 'adal-server'; // сервер подставляет сборка: server/adal-api.js
import { STAFF, OBJS, DRAFTS } from '../seed.mjs';
import { dayOf, addD, hm } from '../core.mjs';
import { COURSE } from './course.mjs';

const KEY = 'ad_demo', H1 = 36e5, D1 = 864e5; let mem = null;
const read = () => { try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) { /* память закрыта */ } return null; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* останется в этой вкладке */ } };
const base = () => { const s = read(); if (s) mem = s; if (!mem || Date.now() - mem.made > 2 * D1) { mem = seed(); save(); } return mem; };

const store = {
  async kv(k) { return base().kv[k] ?? null; }, async kvSet(k, v) { base().kv[k] = v; save(); }, async kvDel(k) { delete base().kv[k]; save(); }, async kvs(p) { return Object.entries(base().kv).filter(([k]) => k.startsWith(p)).map(([k, v]) => ({ k, v })); }, async inc(k, from) { const b = base(); b.kv[k] = b.kv[k] == null ? String(from) : String(+b.kv[k] + 1); save(); return +b.kv[k]; },
  async get(c, id) { const r = base().docs[c + '/' + id]; return r && r.v ? structuredClone(r.v) : null; },
  async put(c, d, was) { const b = base(), k = c + '/' + d.id, r = b.docs[k]; if (was != null && (!r || r.u !== was)) return false; b.docs[k] = { v: structuredClone(d), u: d.u }; save(); return true; },
  async del(c, id) { base().docs[c + '/' + id] = { v: null, u: Date.now() }; save(); }, async all(c) { return Object.entries(base().docs).filter(([k, r]) => k.startsWith(c + '/') && r.v).map(([, r]) => structuredClone(r.v)); },
  async since(u) { return Object.entries(base().docs).filter(([k, r]) => r.u > u && !k.startsWith('ps/')).map(([k, r]) => [k.slice(0, 2), k.slice(3), r.v ? structuredClone(r.v) : null]); },
  async lim() { return false; }, async unlim() {}, async sweep() {},
  async hit(k, a) { const b = base(), d = dayOf(), x = b.hits.find((h) => h.d === d && h.k === k && h.a === (a || '')); if (x) x.n++; else b.hits.push({ d, k, a: a || '', n: 1 }); save(); }, async hits(from) { return base().hits.filter((h) => h.d >= from); },
  async views() { const o = {}; base().hits.forEach((h) => { if (h.a) { const k = h.k + '|' + h.a; o[k] = (o[k] || 0) + h.n; } }); return Object.entries(o).map(([k, n]) => ({ k: k.split('|')[0], a: k.split('|')[1], n })); },
  async log(who, x) { const b = base(); b.log.unshift({ ts: Date.now(), who, x }); b.log.length = Math.min(300, b.log.length); save(); }, async logs(n) { return base().log.slice(0, n); }, async unlog(f) { base().log.forEach((r) => { r.x = f(r.x); }); save(); },
};

/* ---------- фото: в IndexedDB, а если она закрыта, то в памяти ---------- */
const PH = new Map(); let idb = null; const db = () => idb || (idb = new Promise((ok) => { try { const r = indexedDB.open('adal-demo', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch (e) { ok(null); } }));
const tx = async (m, f) => { const d = await db(); if (!d) return null; return new Promise((ok) => { const r = f(d.transaction('p', m).objectStore('p')); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); };
const PHOTOS = { async put(k, a, o) { const b = new Blob([a], { type: ((o || {}).httpMetadata || {}).contentType || (k.endsWith('png') ? 'image/png' : 'image/jpeg') }); PH.set(k, b); await tx('readwrite', (s) => s.put(b, k)); }, async get(k) { const b = PH.get(k) || (await tx('readonly', (s) => s.get(k))); return b ? { body: b } : null; }, async delete(k) { PH.delete(k); await tx('readwrite', (s) => s.delete(k)); } };
const URLS = {};

window.AdalDemo = {
  async fetch(path, o = {}) { base(); return handle(new Request('https://demo.local' + path, { method: o.method || (o.body ? 'POST' : 'GET'), headers: o.headers, body: o.body }), { PHOTOS }, { waitUntil() {} }, store); },
  async pic(k) { if (!URLS[k]) { const o = await PHOTOS.get(k); URLS[k] = o ? URL.createObjectURL(o.body) : ''; } return URLS[k]; },
  async as(id) { return token(store, id, base().kv['pw:' + id]); }, reset() { mem = seed(); save(); },
};

/* ---------- придуманные данные ---------- */
function seed() {
  const T = Date.now(), today = dayOf(T), docs = {}, put = (c, d) => { d.u = d.u || T - 60000; docs[c + '/' + d.id] = { v: d, u: d.u }; }, h = (hours) => Math.round(T - hours * H1), E = (hours, by, k, x) => ({ t: h(hours), by, k, ...(x ? { x } : {}) });
  STAFF.forEach((s) => put('st', { ...s, last: T })); [['s1', 'Айгерим', 'Айгерім', 1, 3], ['s2', 'Нурлан', 'Нұрлан', 2, 0.6], ['s3', 'Динара', 'Динара', 3, 27]].forEach(([id, n, nk, i, l]) => put('st', { id, n, nk, ph: '7700000000' + i, t: 'Риелтор', tk: 'Риелтор', acc: 1, last: h(l), ts: T - 20 * D1 + i, by: 'own' }));
  [...OBJS, ...DRAFTS].forEach((o) => put('ob', structuredClone(o))); put('ob', { id: 8, st: 'draft', deal: 'sale', kind: 'flat', rooms: 3, area: 86, floor: 4, floors: 9, dist: 'avangard', side: 'eu', price: 34500000, own: 's2', by: 's2', ts: h(20), pv: { on: 'Хозяйка', op: '77000000099', com: '2%', note: 'Фото сделать в субботу' } });
  const soon = (() => { const m = Math.ceil((+hm(T).slice(0, 2) * 60 + +hm(T).slice(3) + 100) / 30) * 30; return m < 20.5 * 60 ? [today, String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')] : [addD(today, 1), '11:00']; })(), dm = (d, t) => d.slice(8) + '.' + d.slice(5, 7) + ' в ' + t, L = (no, d) => put('ld', { id: 'l' + no, no, lang: 'ru', src: 'site', ph: '77000000' + no, u: (d.h || []).reduce((m, x) => Math.max(m, x.t), d.ts), ...d }), tm = addD(today, 1);
  L(113, { n: 'Гульнара', k: 'show', t: 'buy', st: 'new', own: 'own', ob: '1', ask: { d: tm, tm: '16:00' }, ts: h(0.12), h: [E(0.12, 'site', 'new', `Хочет посмотреть: 2-комн., Caspian Park, ${dm(tm, '16:00')}`)] });
  L(112, { n: 'Ерлан', k: 'pick', t: 'buy', st: 'new', want: { t: 'buy', kind: ['flat'], rooms: [2], side: 'eu', max: 30000000, pay: 'loan' }, ts: h(0.7), h: [E(0.7, 'site', 'new', 'Ищет: 2 комн., до 30 млн, европейский берег, ипотека')] });
  L(111, { n: 'Сауле', k: 'sell', t: 'sell', st: 'work', own: 's1', note: 'Дом в Балыкши, 120 м², 8 соток. Хочет продать до весны', ts: h(26), ta: h(25.8), h: [E(26, 'site', 'new', 'Хочет продать: дом, Балыкши, 120 м²'), E(25.8, 's1', 'take'), E(25.7, 's1', 'call'), E(25.6, 's1', 'note', 'Поедем смотреть дом в четверг')] });
  L(110, { n: 'Марат', t: 'buy', st: 'show', own: 'own', ob: '1', src: 'insta', want: { t: 'buy', kind: ['flat'], rooms: [2, 3], side: 'eu', max: 40000000, pay: 'cash' }, ts: h(50), ta: h(49.6), h: [E(50, 'own', 'made', 'Написал в Instagram, увидел Caspian Park'), E(49.6, 'own', 'wa'), E(22, 'own', 'show', dm(...soon)), E(22, 'own', 'st', 'show')] });
  L(109, { n: 'Айбек', lang: 'kk', k: 'pick', t: 'buy', st: 'work', own: 's2', want: { t: 'buy', kind: ['flat'], rooms: [3], side: 'as', max: 38000000, pay: 'otbasy' }, ts: h(31), ta: h(30.9), h: [E(31, 'site', 'new', 'Ищет: 3 комн., до 38 млн, азиатский берег, Отбасы банк'), E(30.9, 's2', 'take'), E(30.8, 's2', 'call', '')] });
  L(108, { n: 'Татьяна', t: 'buy', st: 'dep', own: 's3', src: 'krisha', note: '1-комнатная в Авангарде, документы собирает банк', ts: h(200), ta: h(199), h: [E(200, 's3', 'made'), E(150, 's3', 'show', dm(addD(today, -6), '15:00')), E(100, 's3', 'did', 'Показ: Понравилось'), E(54, 's3', 'st', 'dep'), E(54, 's3', 'note', 'Задаток: 200 000')] });
  L(107, { n: 'Жанар', t: 'buy', st: 'won', own: 's1', src: 'ref', sum: 24500000, com: 490000, ts: h(500), ta: h(499), cts: h(96), h: [E(500, 's1', 'made'), E(420, 's1', 'st', 'show'), E(200, 's1', 'st', 'dep'), E(96, 's1', 'st', 'won')] });
  L(106, { n: 'Руслан', t: 'sell', st: 'won', own: 'own', src: 'gis', sum: 31000000, com: 620000, ts: h(610), ta: h(609), cts: h(290), h: [E(610, 'own', 'made'), E(520, 'own', 'st', 'show'), E(400, 'own', 'st', 'dep'), E(290, 'own', 'st', 'won')] });
  L(105, { n: 'Алексей', k: 'pick', t: 'buy', st: 'lost', own: 's2', why: 'Купил в другом месте', want: { t: 'buy', rooms: [1], max: 18000000 }, ts: h(330), ta: h(329.5), cts: h(140), h: [E(330, 'site', 'new', 'Ищет: 1 комн., до 18 млн'), E(329.5, 's2', 'take'), E(240, 's2', 'st', 'show'), E(140, 's2', 'st', 'lost: Купил в другом месте')] });
  L(104, { n: 'Бауыржан', t: 'buy', st: 'work', own: 'own', src: 'wa', want: { t: 'buy', kind: ['flat'], rooms: [2], max: 27000000 }, ts: h(170), ta: h(169), h: [E(170, 'own', 'made'), E(169, 'own', 'call', ''), E(121, 'own', 'note', 'Ждёт одобрения ипотеки, обещал написать')] });
  L(103, { t: 'rent', k: 'pick', st: 'lost', own: 's3', why: 'Не отвечает', ts: h(260), ta: h(259), cts: h(190), h: [E(260, 'site', 'new', 'Снять: 1 комн.'), E(259, 's3', 'take'), E(190, 's3', 'st', 'lost: Не отвечает')] });
  const K = (id, d) => put('tk', { id, ts: h(22), by: d.own, ...d }); K('t1', { t: 'show', d: soon[0], tm: soon[1], ld: 'l110', ob: '1', own: 'own' }); K('t2', { t: 'call', x: 'Уточнить у банка сроки по Татьяне', d: today, tm: '', ld: 'l108', own: 's3' }); K('t3', { t: 'other', x: 'Отдать договор хозяину Caspian Park', d: addD(today, -1), own: 'own' }); K('t4', { t: 'show', d: addD(today, 2), tm: '11:30', ld: 'l111', own: 's1' }); K('t5', { t: 'show', d: addD(today, -1), tm: '14:00', ld: 'l110', ob: '1', own: 'own', done: 1, dts: h(25), res: 'Понравилось. Хочет приехать ещё раз с женой' }); K('t6', { t: 'call', x: 'Позвонить Айбеку, отправить варианты', d: tm, tm: '10:00', ld: 'l109', own: 's2' }); K('t7', { t: 'other', x: 'Поднять объявления на Крыше', d: today, own: 'own', rep: 'day', hot: 1 });
  const no = {}; COURSE.forEach((l, i) => { put('ls', { ...l, id: 'u' + (i + 1), no: (no[l.cr] = (no[l.cr] || 0) + 1), st: 'on', ts: h(400) + i, by: 'own' }); [['s1', 9], ['s2', 5], ['s3', 2]].forEach(([s, n]) => { if (i < n) put('lp', { id: s + '_u' + (i + 1), own: s, ls: 'u' + (i + 1), ts: h(300 - i * 9), ok: (l.qz || []).length - (i === 3 ? 1 : 0), of: (l.qz || []).length }); }); });
  const M = today.slice(0, 7), G = (own, d) => put('gl', { id: own + '_' + M, own, m: M, by: 'own', ts: h(300), ...d }); G('own', { deals: 3, com: 1500000, shows: 12 }); G('s1', { deals: 2, shows: 10, calls: 30 }); G('all', { deals: 8, com: 4000000, shows: 40 });
  const hits = []; for (let i = 29; i >= 0; i--) { const d = addD(today, -i), v = 9 + ((i * 37 + 11) % 17) + (i < 9 ? 12 - i : 0); hits.push({ d, k: 'visit', a: '', n: v }, { d, k: 'ob', a: '1', n: Math.round(v * 0.46) }); if (i % 3 !== 1) hits.push({ d, k: 'wa', a: '1', n: 1 + (i % 3) }); if (i % 5 === 0) hits.push({ d, k: 'call', a: '1', n: 1 }); }
  return { made: T, docs, hits, kv: { 'seq:ld': '113', 'seq:ob': '8', secret: 'demo-secret', opt: '{"mode":"free"}', ...Object.fromEntries(['own', 's1', 's2', 's3'].map((x) => ['pw:' + x, 'demo-password-' + x])) }, log: [{ ts: h(20), who: 'Нурлан', x: 'добавил(а) объект: 3-комн., № 8' }, { ts: h(25.8), who: 'Айгерим', x: 'взял(а) заявку № 111' }, { ts: h(96), who: 'Айгерим', x: 'заявка № 107: Задаток → Сделка' }] };
}
