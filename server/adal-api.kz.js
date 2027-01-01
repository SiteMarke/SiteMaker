// «Адал» (Атырау): сервер сайта и CRM, Cloudflare Worker.
// Привязки: DB (D1, общая база sites, таблицы ad_*), PHOTOS (R2, adal-photos). Расписание: раз в 10 минут (напоминания о показах, утренний план).
// Сайт не спрашивает имя и телефон: человек пишет в WhatsApp сам, а сюда приходит, что ему нужно, и код из его сообщения.
// По желанию секреты TG_TOKEN и TG_CHAT: тогда заявки приходят ещё и в Telegram.
// Таблицы создаёт adal-setup.sql, первые данные кладёт adal-seed.json. Пароли, секрет подписи и код первого входа лежат только в базе и только хешем.
// Этот же код работает прямо в браузере в режиме примера (src/crm/demo.mjs), там вместо базы своё хранилище.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', 'Access-Control-Max-Age': '86400' };
const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
class Err extends Error { constructor(code, s = 400) { super(code); this.s = s; } }
const enc = new TextEncoder(), hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''), rnd = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const jp = (s, d = null) => { try { return JSON.parse(s) ?? d; } catch (e) { return d; } };
const S = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const N = (v, hi, d = 0) => { const x = Number(String(v == null ? '' : v).replace(',', '.').replace(/[^\d.-]/g, '')); return Number.isFinite(x) ? +Math.min(hi, Math.max(0, x)).toFixed(d) : 0; };
const day = (t = Date.now()) => new Date(t + 5 * 36e5).toISOString().slice(0, 10), clock = (t = Date.now()) => new Date(t + 5 * 36e5).toISOString().slice(11, 16);
const phone = (v) => { let d = S(v, 40).replace(/\D/g, ''); if (d.length === 10) d = '7' + d; if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); return d.length >= 11 && d.length <= 15 ? d : ''; };
const full = (p) => String(p || '').length > 9, tel = (v) => phone(v) || ((/^\D*(\d{4})$/.exec(S(v, 20)) || [])[1] || ''); // номер клиента или хозяина: целиком либо 4 последние цифры
const phf = (p) => String(p || '').replace(/^(\d)(\d{3})(\d{3})(\d{2})(\d{2})$/, '+$1 $2 $3 $4 $5');
const body = async (r, max = 400000) => { const t = await r.text(); if (t.length > max) throw new Err('big', 413); const d = jp(t || '{}'); if (!d || typeof d !== 'object') throw new Err('bad'); return d; };

/* ---------- справочники ---------- */
const OST = ['draft', 'check', 'on', 'dep', 'sold', 'pause', 'off'], KIND = ['flat', 'house', 'room', 'land', 'com', 'dacha'], DEAL = ['sale', 'rent', 'day'];
const STG = ['new', 'work', 'show', 'dep', 'won', 'lost'], OPEN = ['new', 'work', 'show', 'dep'], TYPE = ['buy', 'sell', 'rent', 'lease', 'ask'], SRC = ['site', 'insta', 'wa', 'gis', 'krisha', 'tiktok', 'ref', 'office', 'call', 'other'];
const TSK = ['show', 'call', 'doc', 'other'], LK = ['pick', 'sell', 'lease', 'show', 'price', 'ask', 'call', 'loan', 'new'], HIT = ['visit', 'ob', 'wa', 'call', 'map', 'st', 'vd', 'nb'];
const PAYS = ['cash', 'loan', 'otbasy'], CK = ['dep', 'docs', 'sign', 'money', 'reg', 'keys']; // чем платил покупатель и шаги сделки до ключей
// ипотека: этапы от заявки до завершения сделки, документы клиента. Раздел видит и меняет только руководитель (HID), сотрудникам сервер его не отдаёт
const MST = ['new', 'calc', 'docs', 'bank', 'ok', 'val', 'sign', 'reg', 'done', 'lost'], MOPEN = MST.slice(0, 8), MDK = ['id', 'inc', 'pen', 'mar', 'dep', 'crd', 'own', 'eval', 'ins'], HID = ['mg', 'bk'];
const MSN = { new: 'Новая', calc: 'Консультация и расчёт', docs: 'Сбор документов', bank: 'Заявка в банке', ok: 'Банк одобрил', val: 'Оценка жилья', sign: 'Подписание договоров', reg: 'Регистрация и выдача денег', done: 'Сделка завершена', lost: 'Отказ' };
const STN = { new: 'Новая', work: 'В работе', show: 'Показ', dep: 'Задаток', won: 'Сделка', lost: 'Отказ' }, OSN = { draft: 'в черновики', check: 'на проверку', on: 'на сайт', dep: 'в задаток', sold: 'в проданные', pause: 'на паузу', off: 'в архив' };
const DRE = /^20\d\d-[01]\d-[0-3]\d$/, TRE = /^[0-2]\d:[0-5]\d$/, KEY = /^[0-9a-f-]{36}\.(jpg|png)$/, VKEY = /^[0-9a-f-]{36}\.mp4$/, PIC = /^(g\/\d{1,4}\/[\w-]{1,20}\.webp|[0-9a-f-]{36}\.jpg)$/, MRE = /^20\d\d-[01]\d$/, REP = ['day', 'wd', 'week', 'month'], PAL = ['navy', 'teal', 'green', 'wine', 'graph'], IDR = /^[\w-]{1,40}$/, CODE = /^[a-z0-9]{1,14}$/;
const id_ = (v) => (IDR.test(String(v ?? '')) ? String(v) : ''), dt = (v) => (DRE.test(v || '') ? v : ''), one = (a) => (v) => (a.includes(v) ? v : ''), str = (n) => (v) => S(v, n), num = (hi, d) => (v) => N(v, hi, d), bit = (v) => (v ? 1 : 0);
const list = (a, max, f) => (Array.isArray(a) ? a.slice(0, max).map(f).filter((x) => x !== '' && x != null) : []);
const two = (n) => (o) => { const r = { ru: S(o && o.ru, n), kk: S(o && o.kk, n) }; if (!r.ru) delete r.ru; if (!r.kk) delete r.kk; return Object.keys(r).length ? r : ''; };
const url = (v) => { const u = S(v, 400); if (!u) return ''; try { const x = new URL(/^https?:/i.test(u) ? u : 'https://' + u); return /^https?:$/.test(x.protocol) && x.hostname.includes('.') ? x.href : ''; } catch (e) { return ''; } };
const obj = (f) => (v) => { if (!v || typeof v !== 'object') return ''; const o = {}; Object.keys(f).forEach((k) => { const x = f[k](v[k]); if (!nil(x)) o[k] = x; }); return Object.keys(o).length ? o : ''; };
const nil = (v) => v === '' || v == null || v === 0 || (Array.isArray(v) && !v.length);
// платёж по ипотеке. a: кредит дают на всю стоимость, а свои деньги лежат на депозите (1 платёж со всей суммы, 2 долг гасят без депозита, проценты идут на всё)
const ann = (s, r, n) => { const i = r / 1200; return s <= 0 || !n ? 0 : i ? (s * i) / (1 - (1 + i) ** -n) : s / n; }, tng = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸', mlnT = (n) => String(Math.round(n / 1e4) / 100).replace('.', ',') + ' млн', keep = (o, x, f) => { for (const k of Object.keys(f)) { const v = f[k](x[k]); if (!nil(v)) o[k] = v; } return o; };
const calc1 = (x) => { const p = N(x && x.p, 1e12), d = Math.min(p, N(x && x.d, 1e12)), y = N(x && x.y, 50), r = N(x && x.r, 100, 2), a = x && [1, 2].includes(x.a) ? x.a : 0; return p && y ? keep({ id: id_(x.id) || rnd(4), t: N(x.t, 1e15) || Date.now(), p, d, y, r, m: Math.round(ann(a === 1 ? p : p - d, r, y * 12) + (a === 2 ? (d * r) / 1200 : 0)), ...(a ? { a } : {}) }, x, { b: str(60), n: str(100), k: id_, w: bit }) : null; };
const bank1 = (x) => { const b = S(x && x.b, 60); return b ? keep({ id: id_(x.id) || rnd(4), b, st: one(['sent', 'ok', 'no'])(x.st) || 'sent', d: dt(x.d) || day() }, x, { n: str(100), k: id_, a: dt, s: num(1e12), r: num(100, 2), e: dt, x: str(300) }) : null; };
// документы лежат отдельно от фото: по /p/ их не отдаём, открыть можно только из CRM по короткой ссылке
const DMAX = 2.5e7, DALL = 3e9, DMIME = { pdf: 'application/pdf', jpg: 'image/jpeg', png: 'image/png', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
const dext = (v, n) => { const h = [...v.slice(0, 4)].map((x) => x.toString(16).padStart(2, '0')).join(''), e = (/\.(\w{3,4})$/.exec(n) || [])[1]; return h === '25504446' ? 'pdf' : h.startsWith('ffd8') ? 'jpg' : h === '89504e47' ? 'png' : h === '504b0304' && /^(docx|xlsx)$/i.test(e || '') ? e.toLowerCase() : h === 'd0cf11e0' && /^(doc|xls)$/i.test(e || '') ? e.toLowerCase() : ''; };
const PKC = /^[0-9a-f]{10}$/, VPART = 6e6, VMAX = 1.5e8, VALL = 5e9; // видео: частями по 6 МБ, одно до 150 МБ, все вместе до 5 ГБ
// какие поля можно записать в карточку и какого они вида
const F = {
  ob: { deal: one(DEAL), kind: one(KIND), rooms: num(50, 1), area: num(1e6, 1), kit: num(1e4, 1), land: num(1e6, 2), floor: num(200), floors: num(200), year: num(2100), price: num(1e12), cx: str(80), addr: two(160), dist: (v) => (CODE.test(v || '') ? v : ''), side: one(['eu', 'as']), at: (v) => (Array.isArray(v) && N(v[0], 9999) && N(v[1], 9999) ? [N(v[0], 9999), N(v[1], 9999)] : ''),
    cond: str(60), mat: str(40), ceil: num(20, 2), bath: str(40), furn: str(40), heat: str(40), has: (v) => list(v, 24, (x) => (CODE.test(x || '') ? x : '')), mort: bit, barg: bit, swap: bit, hot: bit, gar: num(1e9), util: str(40), perm: str(160), title: str(120), titlek: str(120), tx: two(5000), vid: url,
    ph: (v) => list(v, 40, (p) => (p && PIC.test(p.b || '') ? { b: p.b, t: PIC.test(p.t || '') ? p.t : p.b, w: N(p.w, 9999), h: N(p.h, 9999), ...(CODE.test(p.l || '') ? { l: p.l } : {}) } : null)), vd: (v) => list(v, 3, (p) => (p && VKEY.test(p.b || '') && PIC.test(p.t || '') ? { b: p.b, t: p.t, s: N(p.s, 3600), w: N(p.w, 9999), h: N(p.h, 9999), z: N(p.z, VMAX) } : null)), st: one(OST), why: str(160), till: dt, own: id_, ld: id_, opn: one(['st', 'co']), pv: obj({ on: str(80), op: tel, net: num(1e12), com: str(80), key: str(120), note: str(2000) }) },
  ld: { n: str(80), ph: tel, ph2: tel, lang: one(['ru', 'kk']), t: one(TYPE), ob: id_, src: one(SRC), own: id_, st: one(STG), why: str(160), note: str(2000), sum: num(1e12), com: num(1e12), pay: one(PAYS), dd: dt, ck: (v) => list(v, 8, one(CK)), zd: obj({ s: num(1e12), d: dt, x: str(160) }), pc: num(100, 1), my: num(1e12), pd: dt, hot: bit, nb: id_, ask: obj({ d: dt, tm: (v) => (TRE.test(v || '') ? v : '') }), obs: (v) => list(v, 60, id_),
    want: obj({ t: one(['buy', 'rent']), day: bit, kind: (v) => list(v, 6, one(KIND)), rooms: (v) => list(v, 6, (x) => N(x, 9, 1)), min: num(1e12), max: num(1e12), area: num(1e5), side: one(['eu', 'as']), dist: (v) => list(v, 20, (x) => (CODE.test(x || '') ? x : '')), pay: one(PAYS), x: str(600) }) },
  tk: { mg: id_, t: one(TSK), x: str(300), d: dt, tm: (v) => (TRE.test(v || '') ? v : ''), ld: id_, ob: id_, own: id_, done: bit, res: str(600), hot: bit, rep: one(REP) }, // rep: повторяется каждый день, по будням, каждую неделю или месяц
  // ипотека: клиент и его доход, жильё, расчёты cs, ответы банков bs, собранные документы dk. fst свои деньги на первый взнос, dep депозит в Отбасы банке, debt платежи по другим кредитам
  mg: { n: str(80), ph: tel, ph2: tel, lang: one(['ru', 'kk']), src: one(SRC), st: one(MST), why: str(160), note: str(2000), ld: id_, ob: id_, hs: str(200), kd: one(['new', 'old', 'house']), pr: num(1e12), fst: num(1e12), inc: num(1e10), debt: num(1e10), dep: num(1e12), job: one(['emp', 'bud', 'mil', 'ip', 'pen', 'none']), fam: one(['one', 'mar', 'div']), kids: num(20), nohs: bit, que: bit, cn: str(80), cph: tel, cinc: num(1e10),
    dk: (v) => [...new Set(list(v, 20, one(MDK)))], cs: (v) => list(v, 30, calc1), bs: (v) => list(v, 20, bank1), sum: num(1e12), com: num(1e12), dd: dt },
  // программа банка: готовый список лежит в src/crm/banks.mjs, здесь только то, что руководитель поправил (тот же id), добавил или скрыл (hid)
  bk: { b: str(60), n: str(100), k: one(['gov', 'bank', 'save', 'pled']), r: num(100, 2), r2: num(100, 2), f: num(100, 1), y: num(50), s: num(1e12), lim: num(1e12), m: (v) => list(v, 3, one(['new', 'old', 'house'])), st: one(['on', 'wait']), g: str(60), w: str(60), x: str(600), l: url, d: dt, a: (v) => ([1, 2].includes(v) ? v : 0), ot: bit, hid: bit, rt: (v) => list(v, 8, (q) => (Array.isArray(q) && N(q[0], 100, 1) && N(q[1], 100, 2) ? [N(q[0], 100, 1), N(q[1], 100, 2)] : null)) },
  nt: { x: str(6000) }, // заметка дня в планере: своя у каждого, чужую не видит никто
  gl: { deals: num(999), com: num(1e12), shows: num(9999), calls: num(9999), leads: num(9999), obs: num(9999) }, // цели на месяц: сотрудника или всего центра (own: 'all')
  // web показывать на сайте, cen звонки на номер центра; ab о себе, sv услуги и цены, rev отзывы: это личная страница; pic фото, pb оно же крупно
  // pc: сколько процентов комиссии получает сотрудник, видит он сам и руководитель
  st: { n: str(60), nk: str(60), f: str(60), ph: phone, t: str(60), tk: str(60), pc: num(100, 1), off: bit, all: bit, chk: bit, web: bit, cen: bit, pic: (v) => (PIC.test(v || '') ? v : ''), pb: (v) => (PIC.test(v || '') ? v : ''), ab: two(1500), insta: (v) => nick(v),
    sv: (v) => list(v, 12, (x) => { const n = two(90)(x && x.n), p = two(50)(x && x.p); return n ? { n, ...(p ? { p } : {}) } : null; }), rev: (v) => revs(v) },
  dc: { n: str(120) }, // PDF к объекту, клиенту, уроку или общий для всех (all): сам файл приходит через /crm/doc, здесь только название
  // застройщик-партнёр и его жилой комплекс: на сайте это раздел «Новостройки». fl: самое дешёвое по числу комнат, площадь и цена «от»
  pr: { n: str(80), k: one(['bank', 'ag', 'doc', 'val', 'fix', 'oth']), pn: str(80), ph: phone, com: str(300), note: str(2000) }, // партнёры: только для сотрудников
  pt: { n: str(80), nk: str(80), tx: two(600), pic: (v) => (KEY.test(v || '') ? v : ''), st: one(['on', 'off']) },
  // pm и gr: разрешение на привлечение денег дольщиков и договор о гарантии, uk уполномоченная компания. Без них строящийся дом рекламировать нельзя (закон № 486-V, статья 23)
  nb: { n: str(80), pt: id_, uk: str(120), pm: obj({ n: str(60), d: dt }), gr: obj({ n: str(60), d: dt }), addr: two(160), q: num(4), y: num(2100), done: bit, inst: bit, mort: bit, cnt: num(9999), tx: two(5000), terms: two(600), st: one(['draft', 'on', 'off']), own: id_,
    fl: (v) => list(v, 12, (x) => { const r = N(x && x.r, 9, 1), a = N(x && x.a, 1e4, 2), p = N(x && x.p, 1e12); return r && (a || p) ? { r, ...(a ? { a } : {}), ...(p ? { p } : {}) } : null; }) },
  // урок для сотрудников: курс, текст, видео по ссылке, вопросы (первый ответ верный). lp: кто какой урок прошёл
  ls: { cr: str(80), n: str(120), x: str(20000), vid: url, go: (v) => (/^#\/[\w/]{1,30}$/.test(v || '') ? v : ''), no: num(999), st: one(['on', 'draft']), qz: (v) => list(v, 8, (q) => { const t = S(q && q.q, 300), a = list(q && q.a, 4, (x) => S(x, 200)); return t && a.length > 1 ? { q: t, a } : null; }) },
  lp: { ls: id_, ok: num(20), of: num(20) },
  pk: { ld: id_, obs: (v) => list(v, 20, id_), lang: one(['ru', 'kk']) }, // подборка: несколько объектов одному клиенту по одной ссылке, id это код в ссылке
  // отзыв клиента по ссылке: текст и оценку не правим, только показываем или скрываем. Перенесённый руками (man) можно исправить; old: оставлен, когда сотрудник работал в другом агентстве
  rv: { st: one(['new', 'on', 'off']), own: id_, n: str(60), t: str(1500), s: (v) => Math.round(N(v, 5)), d: (v) => (dt(v) && v <= day() ? v : ''), src: one(['gis', 'google', 'insta', 'wa', 'other']), old: bit, lang: one(['ru', 'kk']) },
};
for (const k of ['ph', 'at', 'dist', 'side']) F.nb[k] = F.ob[k]; F.ls.ph = F.ob.ph;
const MYPAGE = ['n', 'nk', 'f', 'pic', 'pb', 'ab', 'insta', 'sv', 'rev']; // что сотрудник меняет в своей карточке сам, остальное только руководитель
const revs = (v) => list(v, 30, (r) => (r && S(r.t, 900) ? { n: S(r.n, 60), d: dt(r.d), t: S(r.t, 900), s: S(r.s, 30) } : null));
const HRS = (h) => { const o = {}; for (let i = 1; i < 8; i++) { const x = h && h[i]; if (Array.isArray(x) && TRE.test(x[0] || '') && TRE.test(x[1] || '') && x[0] < x[1]) o[i] = [x[0], x[1]]; } return o; };
const nick = (v) => S(v, 80).replace(/^.*(instagram|tiktok)\.com\/@?/i, '').replace(/^@/, '').replace(/[/?].*$/, '').replace(/[^\w.]/g, '').slice(0, 40);
function cleanCfg(b) {
  const o = { phone: phone(b.phone), wa: phone(b.wa), insta: nick(b.insta), tiktok: nick(b.tiktok), gis: /^https:\/\/([\w-]+\.)*2gis\.\w+\//.test(S(b.gis, 300)) ? S(b.gis, 300) : '', addr: two(200)(b.addr), way: two(200)(b.way), h1: two(90)(b.h1), sub: two(280)(b.sub), at: F.ob.at(b.at), hrs: HRS(b.hrs), rate: S(b.rate, 5), raten: N(b.raten, 1e5), pal: one(PAL)(b.pal), logo: KEY.test(b.logo || '') ? b.logo : '' };
  o.rev = revs(b.rev);
  Object.keys(o).forEach((k) => { if (k !== 'hrs' && k !== 'rev' && nil(o[k])) delete o[k]; }); return o;
}

/* ---------- хранилище D1 ---------- */
export function d1(DB) {
  const q = (s, ...a) => DB.prepare(s).bind(...a);
  return {
    async kv(k) { const r = await q('SELECT v FROM ad_kv WHERE k=?', k).first(); return r ? r.v : null; },
    kvSet: (k, v) => q('INSERT INTO ad_kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, v).run(),
    kvDel: (k) => q('DELETE FROM ad_kv WHERE k=?', k).run(),
    async inc(k, from) { return +(await q('INSERT INTO ad_kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=CAST(v AS INTEGER)+1 RETURNING v', k, String(from)).first()).v; },
    async get(c, id) { const r = await q('SELECT v FROM ad_docs WHERE c=? AND id=?', c, id).first(); return r && r.v ? jp(r.v) : null; },
    // запись с проверкой: если карточку успели поменять, вернёт false
    async put(c, d, was) { if (was == null) { await q('INSERT INTO ad_docs(c,id,v,u) VALUES(?,?,?,?) ON CONFLICT(c,id) DO UPDATE SET v=excluded.v,u=excluded.u', c, String(d.id), JSON.stringify(d), d.u).run(); return true; } const r = await q('UPDATE ad_docs SET v=?,u=? WHERE c=? AND id=? AND u=?', JSON.stringify(d), d.u, c, String(d.id), was).run(); return (r.meta || {}).changes > 0; },
    del: (c, id) => q("UPDATE ad_docs SET v='',u=? WHERE c=? AND id=?", Date.now(), c, String(id)).run(),
    async all(c) { return ((await q("SELECT v FROM ad_docs WHERE c=? AND v<>''", c).all()).results || []).map((r) => jp(r.v)).filter(Boolean); },
    async since(u) { return ((await q("SELECT c,id,v FROM ad_docs WHERE u>? AND c<>'ps'", u).all()).results || []).map((r) => [r.c, r.id, r.v ? jp(r.v) : null]); },
    async lim(k, max, ms) { const now = Date.now(), r = await q('SELECT n,t FROM ad_rl WHERE k=?', k).first(); if (!r || now - r.t > ms) { await q('INSERT INTO ad_rl(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=1,t=excluded.t', k, now).run(); return false; } if (r.n >= max) return true; await q('UPDATE ad_rl SET n=n+1 WHERE k=?', k).run(); return false; },
    unlim: (k) => q('DELETE FROM ad_rl WHERE k=?', k).run(),
    async kvs(p) { return (await q('SELECT k,v FROM ad_kv WHERE substr(k,1,?)=?', p.length, p).all()).results || []; }, // все записи с таким началом ключа
    hit: (k, a) => q('INSERT INTO ad_hits(d,k,a,n) VALUES(?,?,?,1) ON CONFLICT(d,k,a) DO UPDATE SET n=n+1', day(), k, a || '').run(),
    async hits(from) { return (await q('SELECT d,k,a,n FROM ad_hits WHERE d>=? ORDER BY d LIMIT 20000', from).all()).results || []; },
    async views() { return (await q("SELECT k,a,SUM(n) n FROM ad_hits WHERE a<>'' GROUP BY k,a").all()).results || []; },
    async log(who, x) { await DB.batch([q('INSERT INTO ad_log(ts,who,x) VALUES(?,?,?)', Date.now(), who, S(x, 300)), q('DELETE FROM ad_log WHERE id < (SELECT MAX(id) FROM ad_log) - 600')]); },
    async logs(n) { return (await q('SELECT ts,who,x FROM ad_log ORDER BY id DESC LIMIT ?', n).all()).results || []; },
    sweep: () => q('DELETE FROM ad_rl WHERE t<?', Date.now() - 2 * 864e5).run(),
  };
}

/* ---------- пароли и вход ---------- */
async function pbk(pw, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, k, 256)); }
const same = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const mkPw = async (pw) => { const s = rnd(16); return s + ':' + (await pbk(pw, s)); }, okPw = async (h, pw) => { const [s, x] = String(h || ':').split(':'); return !!s && !!x && same(x, await pbk(pw, s)); };
async function mac(sec, t) { const k = await crypto.subtle.importKey('raw', enc.encode(sec), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode(t))); }
export const sha = async (t) => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));
async function secret(db) { let s = await db.kv('secret'); if (!s) { s = rnd(32); await db.kvSet('secret', s); } return s; }
export async function token(db, id, h) { const p = [id, h.slice(0, 10), Date.now() + 60 * 864e5].join('.'); return p + '.' + (await mac(await secret(db), p)); }
async function who(req, db) {
  const t = (req.headers.get('Authorization') || '').replace(/^Bearer /, '').split('.'); if (t.length !== 4 || !(+t[2] > Date.now())) throw new Err('auth', 401);
  if (!same(t[3], await mac(await secret(db), t.slice(0, 3).join('.')))) throw new Err('auth', 401);
  const [h, me] = await Promise.all([db.kv('pw:' + t[0]), db.get('st', t[0])]); if (!me || me.off || !h || h.slice(0, 10) !== t[1]) throw new Err('auth', 401); return me;
}

/* ---------- уведомления: телефон (Web Push) и Telegram ---------- */
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), unb = (s) => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const cat = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; a.forEach((x) => { r.set(x, i); i += x.length; }); return r; };
const EC = { name: 'ECDH', namedCurve: 'P-256' }, hkdf = async (salt, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
async function vapid(db) { let v = jp(await db.kv('vapid')); if (!v) { const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); v = { pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)), jwk: await crypto.subtle.exportKey('jwk', k.privateKey) }; await db.kvSet('vapid', JSON.stringify(v)); } return v; }
export async function seal(sub, text) {
  const ua = unb(sub.p), k = await crypto.subtle.generateKey(EC, true, ['deriveBits']), pub = new Uint8Array(await crypto.subtle.exportKey('raw', k.publicKey)), sh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, EC, false, []) }, k.privateKey, 256));
  const ikm = await hkdf(unb(sub.a), sh, cat(enc.encode('WebPush: info\0'), ua, pub), 32), salt = crypto.getRandomValues(new Uint8Array(16)), cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16), iv = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const b = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), cat(enc.encode(text), new Uint8Array([2])))); return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), pub, b);
}
const PHOST = /(^|\.)(googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
async function pushOne(db, sub, msg) {
  const v = await vapid(db), u = new URL(sub.ep), h = b64(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64(enc.encode(JSON.stringify({ aud: u.origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://adal-atyrau.com/' })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']), enc.encode(h));
  const r = await fetch(sub.ep, { method: 'POST', headers: { Authorization: `vapid t=${h}.${b64(sig)}, k=${v.pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high' }, body: await seal(sub, JSON.stringify(msg)) });
  if (r.status === 404 || r.status === 410) await db.del('ps', sub.id); return r.status;
}
async function tg(env, text) { if (!env.TG_TOKEN || !env.TG_CHAT) return; try { await fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: env.TG_CHAT, text: text.slice(0, 3500), disable_web_page_preview: true }) }); } catch (e) { /* бот молчит: заявка всё равно в CRM */ } }
// кому: ответственному и руководителю
async function notify(db, msg, own, only) { try { const [subs, st] = [await db.all('ps'), await db.all('st')], to = new Set(st.filter((x) => !x.off && (only ? x.id === own : x.id === 'own' || x.id === own || x.all)).map((x) => x.id)); return await Promise.all(subs.filter((x) => to.has(x.st)).slice(0, 40).map((x) => pushOne(db, x, msg).catch(() => 0))); } catch (e) { return []; } }

/* ---------- заявка с сайта ---------- */
const KN = { flat: 'квартира', house: 'дом', room: 'комната', land: 'участок', com: 'помещение', dacha: 'дача' };
const oName = (o) => (o ? [o.kind === 'flat' && o.rooms ? (o.rooms === 0.5 ? 'студия' : o.rooms + '-комн.') : KN[o.kind] || 'объект', o.cx || (o.addr || {}).ru || '', '№ ' + o.id].filter(Boolean).join(', ') : '');
const wName = (w) => (w ? [w.kind && w.kind[0] !== 'flat' && KN[w.kind[0]], w.rooms && w.rooms.map((r) => (r === 4 ? '4+' : r === 0.5 ? 'студия' : r)).join(', ') + ' комн.', w.max && 'до ' + (w.t === 'rent' ? String(w.max).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (w.day ? ' ₸ в сутки' : ' ₸ в месяц') : String(Math.round(w.max / 1e5) / 10).replace('.', ',') + ' млн'), w.day && !w.max && 'посуточно', w.x].filter(Boolean).join(', ') : '');
const WHAT = { pick: 'Ищет', rent: 'Хочет снять', sell: 'Хочет продать', lease: 'Хочет сдать', show: 'Хочет посмотреть', price: 'Спрашивает цену', ask: 'Вопрос', call: 'Просит перезвонить', loan: 'Про ипотеку', new: 'Новостройка' };
const zName = (z) => (z ? 'ЖК ' + z.n.replace(/^\s*жк\s+/i, '') : '');
const ev = (d, by, k, x) => { d.h = [...(d.h || []), { t: Date.now(), by, k, ...(x ? { x: S(x, 1500) } : {}) }].slice(-300); };
// повтор: открытая заявка с тем же телефоном и на той же стороне. Кто продаёт и сам ищет квартиру, у того две разные заявки, это не повтор
const side = (t) => (t === 'sell' || t === 'lease' ? 's' : t === 'ask' ? '' : 'b'), near = (a, b) => !side(a) || !side(b) || side(a) === side(b);
// один и тот же человек: номера совпали целиком, а если в базе только 4 цифры, то и имя не спорит
const nm1 = (n) => String(n || '').trim().split(/\s+/)[0].toLowerCase(), sameP = (p, q, n, w) => !!p && !!q && (full(p) && full(q) ? p === q : p.slice(-4) === q.slice(-4) && (!nm1(n) || !nm1(w) || nm1(n) === nm1(w)));
const twin = (a, b) => a.id !== b.id && near(a.t, b.t) && [a.ph, a.ph2].some((p) => [b.ph, b.ph2].some((q) => sameP(p, q, a.n, b.n)));
const phs = (p) => (full(p) ? phf(p) : p ? '•• ' + p : ''), nameC = (d) => d.n || phs(d.ph) || (d.wc ? 'Клиент с сайта, код ' + d.wc : 'Клиент № ' + d.no);
const PHR = /(?:\+?7|8)[\s(-]{0,2}7\d\d[\s)-]{0,2}\d{3}[\s-]?\d\d[\s-]?\d\d(?!\d)/g, hide = (s) => (s ? String(s).replace(PHR, (x) => '•• ' + x.replace(/\D/g, '').slice(-4)) : s); // номер, вписанный в текст
// opt.l4: телефонов клиентов и хозяев в базе нет, только 4 последние цифры. Полный номер у сотрудника в контактах
function bare(c, d) {
  const cut = (o, K, f) => { for (const k of K) if (o[k]) o[k] = f(o[k]); return o; }, l4 = (p) => (full(p) ? p.slice(-4) : p);
  if (c === 'ld') { cut(d, ['ph', 'ph2'], l4); if (d.ph2 === d.ph) delete d.ph2; cut(d, ['n', 'note', 'why'], hide); for (const k of ['zd', 'want']) if (d[k] && d[k].x) d[k] = { ...d[k], x: hide(d[k].x) }; }
  if (c === 'ob' && d.pv) d.pv = cut(cut({ ...d.pv }, ['op'], l4), ['on', 'note', 'key'], hide); if (c === 'tk') cut(d, ['x', 'res'], hide); if (c === 'nt') cut(d, ['x'], hide);
  if ((c === 'ld' || c === 'ob') && d.h) d.h = d.h.map((e) => (e.x ? { ...e, x: hide(e.x) } : e)); return d;
}
const canIn = async (db, s) => s.id === 'own' || !!(await db.kv('pw:' + s.id)); // у сотрудника уже есть пароль, заявку он увидит
const inTurn = async (db, opt) => { const L = []; for (const x of (await db.all('st')).sort((a, b) => a.ts - b.ts)) if (!x.off && (x.id !== 'own' || opt.me) && (await canIn(db, x))) L.push(x); return L; };
async function nextOwner(db, o, to, nx) { // to: клиент пишет с личной страницы сотрудника
  if (to) return (await canIn(db, to)) ? to.id : 'own'; if (o && o.own) { const s = await db.get('st', o.own); if (s && !s.off) return (await canIn(db, s)) ? s.id : 'own'; }
  const opt = jp(await db.kv('opt'), {}); if (opt.mode !== 'turn') return 'own'; // без очереди заявку получает руководитель и сам передаёт её
  const L = await inTurn(db, opt); if (!L.length) return 'own'; const i = (await db.inc('turn', 0)) % L.length; return (L.find((x) => x.id === nx) || L[i]).id; // nx: кому сайт уже открыл WhatsApp
}
async function newLead(db, env, ctx, b) {
  const k = LK.includes(b.k) ? b.k : 'ask', z0 = b.nb ? await db.get('nb', S(b.nb, 12)) : null, z = z0 && z0.st === 'on' ? z0 : null, o = b.ob ? await db.get('ob', S(b.ob, 12)) : null, seen = o && (o.st === 'on' || o.st === 'dep') ? o : null, want = F.ld.want(b.want), ask = F.ld.ask(b.ask), x = hide(S(b.x, 1000)), wc = /^[1-9]\d{3}$/.test(b.wc || '') ? String(b.wc) : '', w0 = id_(b.wa) && (await db.get('st', id_(b.wa))), w = w0 && w0.web && !w0.off ? w0 : null, rent = seen && seen.deal !== 'sale', t0 = id_(b.to) && (await db.get('st', id_(b.to))), to = t0 && t0.web && !t0.off ? t0 : null;
  const say = [WHAT[k === 'pick' && want && want.t === 'rent' ? 'rent' : k], [seen ? oName(seen) : zName(z), wName(want), ask && ask.d ? ask.d.slice(8) + '.' + ask.d.slice(5, 7) + (ask.tm ? ' в ' + ask.tm : '') : '', x].filter(Boolean).join(', ')].filter(Boolean).join(': ') + (to ? '. Со страницы: ' + to.n : '');
  const own1 = k === 'sell' || k === 'lease', T = own1 ? k : k === 'ask' && !seen ? 'ask' : (want && want.t) || (rent ? 'rent' : 'buy'), old = wc && (await db.all('ld')).find((l) => OPEN.includes(l.st) && l.wc === wc && near(l.t, T) && Date.now() - (l.re || l.ts) < 3 * 864e5); let d;
  if (old) { // тот же человек с того же телефона: дописываем в его карточку, а не заводим вторую
    d = { ...old, u: Date.now(), re: Date.now() }; if (w) d.wa = w.id; else delete d.wa; if (d.t === 'ask') d.t = T; if (seen) { d.obs = [...new Set([...(d.obs || []), ...(d.ob ? [d.ob] : []), String(seen.id)])].slice(-60); d.ob = String(seen.id); } if (z) d.nb = String(z.id); if (want && !d.want) d.want = want; if (ask) d.ask = ask; if (to && !d.own) d.own = await nextOwner(db, null, to); ev(d, 'site', 'again', say); await db.put('ld', d);
  } else {
    d = { id: 'l' + Date.now().toString(36) + rnd(3), no: await db.inc('seq:ld', 101), ts: Date.now(), u: Date.now(), k, st: 'new', ...(wc ? { wc } : {}), ...(w ? { wa: w.id } : {}), t: T, src: 'site', lang: b.lang === 'kk' ? 'kk' : 'ru' };
    if (seen) d.ob = String(seen.id); if (z) d.nb = String(z.id); if (want) d.want = want; if (ask) d.ask = ask; if (x) d.note = x; const r = S(b.ref, 20); if (SRC.includes(r)) d.ref = r; const own = await nextOwner(db, own1 ? null : seen || z, to, id_(b.nx)); if (own) d.own = own;
    ev(d, 'site', 'new', say); await db.put('ld', d);
  }
  const msg = { t: old ? 'Клиент пишет снова' : 'Новая заявка № ' + d.no, b: [say, wc && `Напишет в WhatsApp${w ? ' (' + w.n + ')' : ' центра'}, в сообщении код ${wc}`].filter(Boolean).join('\n'), u: '#/lead/' + d.id, g: 'l' + d.no }, go = Promise.all([notify(db, msg, d.own), tg(env, msg.t + '\n' + msg.b)]); if (ctx && ctx.waitUntil) ctx.waitUntil(go); else await go; return { ok: 1, no: d.no };
}

// ипотека с сайта: сразу в свой раздел и только руководителю, в общую очередь и к сотрудникам не попадает. Имя и телефон берём только с согласием (agr: когда дали и редакция текста). Код wc бывает у страниц, открытых до 01.01.2027: там человек писал в WhatsApp
async function newMg(db, ctx, b) {
  const o = b.ob ? await db.get('ob', S(b.ob, 12)) : null, seen = o && (o.st === 'on' || o.st === 'dep') ? o : null, z0 = b.nb ? await db.get('nb', S(b.nb, 12)) : null, z = z0 && z0.st === 'on' ? z0 : null, wc = /^[1-9]\d{3}$/.test(b.wc || '') ? String(b.wc) : '', n = S(b.n, 60), ph = phone(b.ph), now = Date.now(); if ((n || b.ph) && !b.ok) throw new Err('agree'); if (!ph && (b.ph || !wc)) throw new Err('phone');
  const x = ph ? S(b.x, 1000) : hide(S(b.x, 1000)), q = calc1({ ...(b.calc && typeof b.calc === 'object' ? { p: b.calc.p, d: b.calc.d, y: b.calc.y, r: b.calc.r } : {}), w: 1 });
  const say = [seen ? oName(seen) : zName(z), q ? `Жильё ${mlnT(q.p)}, взнос ${mlnT(q.d)}, срок ${q.y} лет, ставка ${String(q.r).replace('.', ',')}%, платёж ${tng(q.m)}` : '', x].filter(Boolean).join('. '), old = (await db.all('mg')).find((g) => MOPEN.includes(g.st) && (ph ? [g.ph, g.ph2].includes(ph) : g.wc === wc && now - (g.re || g.ts) < 3 * 864e5)), fresh = !old || old.st === 'new'; let d;
  if (old) { // тот же человек посчитал ещё раз: новый расчёт в ту же заявку
    d = { ...old, u: now, re: now }; if (q && !(d.cs || []).some((y) => ['p', 'd', 'y', 'r'].every((k) => y[k] === q[k]))) d.cs = [...(d.cs || []), q].slice(-30); ev(d, 'site', 'again', say);
  } else { const r = S(b.ref, 20); d = { id: 'g' + now.toString(36) + rnd(3), no: await db.inc('seq:mg', 1), ts: now, u: now, st: 'new', sd: { new: day() }, src: 'site', lang: b.lang === 'kk' ? 'kk' : 'ru', ...(ph ? { ph } : { wc }), ...(SRC.includes(r) ? { ref: r } : {}), ...(x ? { note: x } : {}), ...(q ? { cs: [q] } : {}) }; ev(d, 'site', 'new', say); }
  if (n && !d.n) d.n = n; if (ph) d.agr = { t: now, v: S(b.cv, 12) }; if (fresh || !(d.ob || d.hs)) { if (seen) d.ob = String(seen.id); else if (z) d.hs = zName(z); } if (q && (fresh || !d.pr)) { d.pr = q.p; d.fst = q.d; } await db.put('mg', d); // заявка уже в работе: цену и жильё, которые вписал руководитель, сайт не трогает
  const go = notify(db, { t: old ? 'Ипотека: клиент посчитал ещё раз' : 'Новая заявка на ипотеку № ' + d.no, b: [ph ? [d.n, phs(ph)].filter(Boolean).join(', ') : '', say, !ph && 'Напишет в WhatsApp, в сообщении код ' + wc].filter(Boolean).join('\n'), u: '#/loan/' + d.id, g: 'mg' + d.no }, 'own', 1); if (ctx && ctx.waitUntil) ctx.waitUntil(go); else await go; return { ok: 1, no: d.no };
}

/* ---------- что видит сайт ---------- */
const PUB = ({ pv, u, h, by, rem, why, till, ld, opn, ...o }) => o, LESS = ['id', 'st', 'kind', 'deal', 'title', 'titlek', 'rooms', 'area', 'floor', 'floors', 'cx', 'dist', 'side', 'at', 'sat'];
async function site(db) {
  const opt = jp(await db.kv('opt'), {}), T = opt.mode === 'turn' ? await inTurn(db, opt) : [], tn = T.length ? await db.kv('turn') : null, nx = T.length ? T[(tn == null ? 0 : +tn + 1) % T.length].id : ''; // чья очередь: ему сайт и откроет WhatsApp
  const [obs, st, cfg, rv, nb, pt] = await Promise.all([db.all('ob'), db.all('st'), db.kv('cfg'), db.all('rv'), db.all('nb'), db.all('pt')]), on = (x) => x.st === 'on', bare = ({ u, by, ts, st: s, ...x }) => x; obs.sort((a, b) => (b.pts || b.ts) - (a.pts || a.ts));
  return { objs: obs.filter((o) => o.st === 'on' || o.st === 'dep').slice(0, 1500).map(PUB), sold: obs.filter((o) => o.st === 'sold' && o.sat).sort((a, b) => b.sat - a.sat).slice(0, 12).map((o) => { const r = {}; LESS.forEach((k) => { if (o[k] != null) r[k] = o[k]; }); if ((o.ph || [])[0]) r.ph = [o.ph[0]]; return r; }), team: st.filter((x) => x.web && !x.off).sort((a, b) => a.ts - b.ts).map((x) => ({ id: x.id, n: x.n, nk: x.nk, f: x.f, t: x.t, tk: x.tk, ph: x.cen ? undefined : x.ph, pic: x.pic, pb: x.pb, ab: x.ab, insta: x.insta, sv: x.sv, rev: x.rev })), rv: rv.filter((x) => x.st === 'on').sort((a, b) => String(b.d || '').localeCompare(a.d || '') || b.ts - a.ts).slice(0, 200).map(({ id, n, t, s, d, own, src, old, lang }) => ({ id, n, t, s, d, own, src, old, lang })), nb: nb.filter(on).sort((a, b) => b.ts - a.ts).slice(0, 200).map(bare), pt: pt.filter(on).sort((a, b) => a.ts - b.ts).slice(0, 60).map(bare), cfg: jp(cfg), ...(nx ? { nx } : {}) };
}

/* ---------- актуализация: раз в две недели каждый объект проверяют заново ---------- */
const DUE = 14, days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), ageD = (o, t) => days(day(o.cts || o.pts || o.ts), t), toSun = (t) => (7 - new Date(t + 'T00:00:00Z').getUTCDay()) % 7, inUse = (o, t) => o.st === 'on' || o.st === 'dep' || (o.st === 'pause' && (!o.till || o.till <= t)), stale = (o, t) => inUse(o, t) && ageD(o, t) >= DUE, soon = (o, t) => inUse(o, t) && !stale(o, t) && ageD(o, t) + toSun(t) >= DUE; // stale просрочен, soon срок до воскресенья

/* ---------- CRM: права ---------- */
const boss = (me) => me.id === 'own', wide = (me) => boss(me) || !!me.all;
// ипотеку и дела по ней видит только руководитель, даже «Полный доступ» её не открывает. Заявки сотрудник видит только свои. Объекты: свои целиком, чужие только те, что на сайте, без хозяина и истории и без права менять. Руководитель и тот, кто «видит всё», видят всё
const sees = (me, c, d, opt) => HID.includes(c) || (c === 'tk' && d.mg) ? boss(me) : c === 'nt' ? d.own === me.id : c === 'ob' || c === 'ld' ? wide(me) || d.own === me.id || (c === 'ob' && (d.st === 'on' || d.st === 'dep')) : c === 'pr' || c === 'st' || c === 'nb' || c === 'pt' || (c === 'ls' && d.st === 'on') || (c === 'dc' && (d.ls || d.all)) || wide(me) || d.own === me.id || d.by === me.id;
const view = (me, c, d) => { if (c === 'ob' && !wide(me) && d.own !== me.id) { const { pv, h, by, ld, opn, why, till, rem, ...o } = d; return o; } if (c === 'st' && !boss(me) && d.id !== me.id) { const { id, n, f, ph, t, off, ts, pic, web } = d; return { id, n, f, ph, t, off, ts, pic, web }; } if (c === 'ld' && !boss(me) && d.own !== me.id && (d.my || d.pc)) { const { my, pc, pd, ...l } = d; return l; } return d; }; // чужую долю видит только руководитель
const keys = (o) => { const s = new Set(); [...((o && o.ph) || []), ...((o && o.vd) || [])].forEach((p) => [p.b, p.t].forEach((k) => { if (KEY.test(k || '') || VKEY.test(k || '')) s.add(k); })); return s; };
const space = async (db) => (await db.all('ob')).reduce((n, o) => n + (o.vd || []).reduce((m, p) => m + (p.z || 0), 0), 0); // сколько места занимают видео

// когда повторить дело: после его дня и не раньше завтрашнего
const nextDay = (d, rep, rd) => {
  const now = day(), iso = (t) => new Date(t).toISOString().slice(0, 10), t = Date.parse(d + 'T00:00:00Z'), Y = +d.slice(0, 4), M = +d.slice(5, 7) - 1; let r = d;
  for (let i = 1; i < 4000; i++) { r = rep === 'month' ? iso(Date.UTC(Y, M + i, Math.min(rd || +d.slice(8), new Date(Date.UTC(Y, M + i + 1, 0)).getUTCDate()))) : iso(t + i * (rep === 'week' ? 7 : 1) * 864e5); if (r > now && !(rep === 'wd' && [0, 6].includes(new Date(r + 'T00:00:00Z').getUTCDay()))) break; }
  return r;
};

async function ops(db, env, me, L) {
  const out = [], opt = jp(await db.kv('opt'), {}); let cfg, stamp = Date.now();
  const tick = () => (stamp = Math.max(stamp + 1, Date.now())), touch = () => db.kvSet('cu', String(tick()));
  const save = async (c, d, was) => { if (opt.l4) bare(c, d); d.u = tick(); if (!(await db.put(c, d, was))) throw new Err('late', 409); out.push([c, String(d.id), sees(me, c, d, opt) ? view(me, c, d) : null]); return d; };
  const active = async (id) => { const s = id && (await db.get('st', id)); return s && !s.off ? s.id : ''; };
  const deny = () => { throw new Err('deny', 403); }, dm = (d) => d.d.slice(8) + '.' + d.d.slice(5, 7) + (d.tm ? ' в ' + d.tm : '');
  const fill = (c, d, x, only) => { for (const k of Object.keys(x)) if (F[c][k] && (!only || only.includes(k))) { const v = F[c][k](x[k]); if (nil(v)) delete d[k]; else d[k] = v; } };

  async function setOb(d, was, x, ok, say) {
    if (was && !wide(me) && was.own !== me.id) deny(); fill('ob', d, x);
    // объект заводят по заявке: opn говорит, кто её открыл, сотрудник (st) или сама компания (co)
    if (!wide(me)) { if (was && was.opn) d.opn = was.opn; else delete d.opn; if (was && was.ld) d.ld = was.ld; } const l0 = d.ld && (!was || was.ld !== d.ld) ? await db.get('ld', d.ld) : null; if (d.ld && (!was || was.ld !== d.ld) && !(l0 && side(l0.t) === 's' && sees(me, 'ld', l0, opt))) delete d.ld; if (!was && !d.opn) d.opn = d.ld ? (l0.src === 'site' || !l0.by || l0.by === 'own' ? 'co' : 'st') : boss(me) ? 'co' : 'st';
    const fresh = []; if ('vd' in x) { const had = (was && was.vd) || [], L = []; for (const p of d.vd || []) { const o = had.find((y) => y.b === p.b), k = !o && (await db.kv('vd:' + p.b)); if (o) L.push(o); else if (k) { L.push({ ...p, z: +k.split(':')[0] }); fresh.push(p.b); } } if (L.length) d.vd = L; else delete d.vd; } // берём только видео, которое пришло через /crm/video
    if ((d.st === 'on' || d.st === 'dep') && (d.deal || 'sale') === 'sale' && d.year > +day().slice(0, 4) && !d.perm) throw new Err('operm'); // дом ещё строится: без номера разрешения такую рекламу закон запрещает
    if (!was) d.id = await db.inc('seq:ob', 1); d.kind = d.kind || 'flat'; d.deal = d.deal || 'sale'; d.st = d.st || 'draft';
    if (!wide(me)) d.own = (was && was.own) || me.id; else if (!(await active(d.own))) d.own = me.id;
    const up = (o) => o && (o.st === 'on' || o.st === 'dep'); if (up(d) && !up(was) && me.chk && !wide(me)) d.st = 'check'; // сотрудник «с проверкой»: сначала смотрит руководитель
    if (d.st !== 'pause') delete d.till; if (d.st !== 'pause' && d.st !== 'off') delete d.why; const back = was && up(d) && (was.st === 'pause' || was.st === 'off' || (was.st === 'sold' && d.deal !== 'sale')); // сданная квартира освободилась: в каталоге она снова новая
    if (up(d)) d.pts = back ? Date.now() : d.pts || Date.now(); if (up(d) || d.st === 'pause') if (!was || was.st !== d.st || ok || was.price !== d.price || was.till !== d.till) d.cts = Date.now(); // cts: когда объект последний раз проверяли
    say = S(say, 800); const til = d.till ? 'до ' + d.till.slice(8) + '.' + d.till.slice(5, 7) : ''; if (!was) ev(d, me.id, 'made'); else {
      if (was.st !== d.st || (was.till || '') !== (d.till || '')) ev(d, me.id, 'st', d.st + ': ' + [til, d.why, say].filter(Boolean).join('. ')); else if (ok) ev(d, me.id, 'ok', say); if ((was.price || 0) !== (d.price || 0)) ev(d, me.id, 'price', (was.price || 0) + '>' + (d.price || 0)); if (was.own !== d.own) { ev(d, me.id, 'own', d.own); for (const y of await db.all('dc')) if (y.ob === String(d.id) && !y.ld) await patch('dc', y.id, (w) => { w.own = d.own; }); }
    } if (d.h) d.h = d.h.slice(-120);
    if (d.st === 'sold') d.sat = d.sat || Date.now(); else delete d.sat;
    if (was && was.price && d.price && d.price !== was.price) { if (d.price < was.price) d.old = was.price; else delete d.old; } if (!d.price) delete d.old;
    await save('ob', d, was && was.u); if (was) { const keep = keys(d); for (const k of keys(was)) if (!keep.has(k)) await env.PHOTOS.delete(k); } for (const k of fresh) await db.kvDel('vd:' + k);
    const nm = oName(d); await db.log(me.n, !was ? 'добавил(а) объект: ' + nm : was.st !== d.st ? `перевёл(а) ${OSN[d.st]}: ${nm}` : was.price !== d.price ? 'изменил(а) цену: ' + nm : ok ? 'проверил(а) объект: ' + nm : fresh.length ? 'добавил(а) видео: ' + nm : 'изменил(а) объект: ' + nm);
    if (d.st === 'check' && !(was && was.st === 'check')) await notify(db, { t: 'Объект ждёт проверки', b: me.n + ': ' + nm, u: '#/object/' + d.id, g: 'o' + d.id }, 'own', 1);
    else if (!was && !boss(me)) await notify(db, { t: 'Новый объект', b: me.n + ' добавил(а): ' + nm + (up(d) ? '. Уже на сайте' : '. Пока черновик'), u: '#/object/' + d.id, g: 'o' + d.id }, 'own', 1); // руководитель видит всё, что добавляют сотрудники
  }
  // комментарий к объекту: пишут и видят руководитель и тот, кто ведёт, на сайт не попадает
  async function note(o, d, was) {
    if (!wide(me) && was.own !== me.id) deny();
    if (o.op === 'unev') { const e = (d.h || []).find((y) => y.t === N(o.t, 1e15) && y.k === 'note'); if (!e) throw new Err('notfound', 404); if (!boss(me) && e.by !== me.id) deny(); d.h = d.h.filter((y) => y !== e); return save('ob', d, was.u); }
    const x = S(o.x, 800); if (!x) throw new Err('bad'); ev(d, me.id, 'note', x); d.h = d.h.slice(-120); await save('ob', d, was.u); if (d.own && d.own !== me.id) await notify(db, { t: 'Комментарий к объекту № ' + d.id, b: me.n + ': ' + x.slice(0, 200), u: '#/object/' + d.id, g: 'c' + d.id }, d.own, 1);
  }
  // открытые заявки с одним номером знают друг о друге, даже если их ведут разные сотрудники: tw это список [{id, no, own}]
  async function pair(d, open = OPEN.includes(d.st)) {
    const L = (await db.all('ld')).filter((l) => l.id !== d.id && OPEN.includes(l.st)), nm = Object.fromEntries((await db.all('st')).map((s) => [s.id, s.n])), at = (l) => ({ id: l.id, no: l.no, own: l.own || '' }), txt = (l) => `№ ${l.no}, ${nm[l.own] || 'никто не взял'}`, T = open ? L.filter((l) => twin(l, d)) : [], soft = (id, f) => patch('ld', id, f).catch(() => null), put = (z, W) => { if (JSON.stringify(W) === JSON.stringify(z.tw || [])) return false; if (W.length) z.tw = W; else delete z.tw; return true; }, fresh = [];
    for (const l of L) { const is = T.includes(l), had = (l.tw || []).some((y) => y.id === d.id); if (is && !had) fresh.push(l); if (is || had) await soft(l.id, (z) => { if (!put(z, [...(z.tw || []).filter((y) => y.id !== d.id), ...(is ? [at(d)] : [])])) return false; if (is && !had) ev(z, me.id, 'twin', txt(d)); }); }
    if (open || (d.tw || []).length) await soft(d.id, (z) => { const W = T.map(at); if (!put(z, W)) return false; fresh.forEach((l) => ev(z, me.id, 'twin', txt(l))); });
    if (fresh.length && !boss(me)) await notify(db, { t: 'Повтор заявки', b: [nameC(d), ...[...fresh, d].map(txt)].join('\n'), u: '#/lead/' + d.id, g: 'tw' + d.no }, 'own', 1);
  }
  async function setLd(d, was, x, id, dup) {
    fill('ld', d, x); if (!d.ph && !d.n && !d.wc) throw new Err('who');
    if (!was && !dup && d.st !== 'won' && d.st !== 'lost') { const q = (await db.all('ld')).find((l) => OPEN.includes(l.st) && twin(l, { ...d, t: d.t || 'buy' })); if (q) { const e = new Err('twin', 409); e.x = { twin: { no: q.no, own: q.own || '', st: q.st, ts: q.ts, ...(sees(me, 'ld', q, opt) ? { id: q.id } : {}) } }; throw e; } } // такой клиент уже есть: сначала спросим
    if (!was) { d.id = id || 'l' + Date.now().toString(36) + rnd(3); d.no = await db.inc('seq:ld', 101); d.st = d.st || 'work'; d.t = d.t || 'buy'; d.src = d.src || 'other'; if (!wide(me)) d.own = me.id; ev(d, me.id, 'made', d.note); if (d.st === 'won') { d.ta = Date.now(); ev(d, me.id, 'st', 'won'); } }
    if (was && !wide(me) && d.own !== was.own && was.own !== me.id) d.own = was.own || me.id; // чужую заявку передать нельзя, свою можно
    if (d.own && !(await active(d.own))) d.own = me.id;
    // доля сотрудника от комиссии: процент берём из его карточки в день сделки, поправить и отметить выплату может только руководитель
    if (!boss(me)) { for (const k of ['pc', 'my', 'pd']) if (was && was[k] != null) d[k] = was[k]; else delete d[k]; if (was && was.pd) d.com = was.com; }
    if (d.st !== 'won') { delete d.pc; delete d.my; delete d.pd; } else if (!(boss(me) && 'my' in x) && (!was || was.st !== 'won' || was.own !== d.own || was.com !== d.com || 'pc' in x)) { const p = boss(me) && 'pc' in x ? d.pc : (was && was.st === 'won' && was.own === d.own && was.pc) || (d.own !== 'own' && ((await db.get('st', d.own)) || {}).pc) || 0; if (p && d.com) { d.pc = p; d.my = Math.round((d.com * p) / 100); } else { delete d.pc; delete d.my; } }
    if (was && was.st !== d.st) {
      ev(d, me.id, 'st', d.st + (d.st === 'lost' && d.why ? ': ' + d.why : '')); if (!d.ta) d.ta = Date.now(); if (!d.own) d.own = me.id;
      if (d.st === 'won' || d.st === 'lost') d.cts = Date.now(); else { delete d.cts; delete d.dd; } if (d.st !== 'lost') delete d.why;
      if (was.st === 'won') for (const k of ['sl', 'bl']) if (d[k]) { const o2 = d[k]; delete d[k]; await patch('ld', o2, (z) => { delete z[k === 'sl' ? 'bl' : 'sl']; if (k === 'sl' && z.st === 'won') { z.st = 'work'; delete z.cts; delete z.dd; ev(z, me.id, 'st', 'work'); } }); } // сделка сорвалась: заявка продавца тоже снова в работе
    }
    if (d.st === 'won') { const t = day(); if (!d.dd || d.dd > t) d.dd = t; d.cts = d.dd === t ? d.cts || Date.now() : Date.parse(d.dd + 'T07:00:00Z'); d.rk = d.rk || rnd(5); } // rk: код ссылки, по которой клиент оставит отзыв
    if (was && JSON.stringify(was.zd || '') !== JSON.stringify(d.zd || '')) ev(d, me.id, 'zd', d.zd ? [d.zd.s ? String(d.zd.s).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸' : '', d.zd.d ? d.zd.d.slice(8) + '.' + d.zd.d.slice(5, 7) : '', d.ob ? oName(await db.get('ob', d.ob)) : '', d.zd.x].filter(Boolean).join(', ') : ''); // задаток: сумма, день, объект
    const moved = was && (was.own || '') !== (d.own || ''); if (moved) ev(d, me.id, 'own', d.own || '');
    if (moved) for (const y of await db.all('dc')) if (y.ld === d.id && d.own) await patch('dc', y.id, (w) => { w.own = d.own; }); // документы идут за тем, кто ведёт
    await save('ld', d, was && was.u); if (!was) await db.log(me.n, 'завёл(а) заявку № ' + d.no); else if (was.st !== d.st) await db.log(me.n, `заявка № ${d.no}: ${STN[was.st]} → ${STN[d.st]}`);
    if (d.own && d.own !== me.id && (moved || !was)) await notify(db, { t: 'Вам передали заявку № ' + d.no, b: [d.n, phs(d.ph)].filter(Boolean).join('\n') || nameC(d), u: '#/lead/' + d.id, g: 'l' + d.no }, d.own, 1);
    if (OPEN.includes(d.st) ? !was || was.ph !== d.ph || was.ph2 !== d.ph2 || was.t !== d.t || !OPEN.includes(was.st) || (d.tw && moved) : d.tw) await pair(d);
  }
  const patch = async (c, id, f) => { for (let i = 0; ; i++) { const a = await db.get(c, id); if (!a) return null; const b = { ...a }; if (f(b) === false) return a; try { return await save(c, b, a.u); } catch (e) { if (e.message !== 'late' || i > 2) throw e; } } };
  // закрыть сделку одним действием: покупатель, квартира уходит в проданные, заявка хозяина закрывается сама
  async function deal(o, x, id) {
    if (!id && tel(x.ph)) { const q = (await db.all('ld')).find((l) => OPEN.includes(l.st) && twin(l, { id: '', n: S(x.n, 80), ph: tel(x.ph), t: x.t || 'buy' })); if (q && sees(me, 'ld', q, opt)) id = q.id; else if (q) await patch('ld', q.id, (z) => ev(z, me.id, 'note', 'С этим клиентом закрыл(а) сделку ' + me.n)); } // покупатель уже есть в базе: вторую карточку не заводим
    const was = id ? await db.get('ld', id) : null, y = { st: 'won' }; if (id && !was) throw new Err('notfound', 404); if (was && !sees(me, 'ld', was, opt)) deny(); for (const k of ['n', 'ph', 'ob', 'sum', 'com', 'pay', 'dd', 'own', 'src', 't']) if (k in x) y[k] = x[k];
    const d = was ? { ...was } : { ts: Date.now(), by: me.id }; if (was && !was.own) d.own = me.id; await setLd(d, was, y, id); const b = d.ob ? await db.get('ob', d.ob) : null, nm = oName(b), nf = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸';
    const my = b && (wide(me) || b.own === me.id); if (b && !my && b.own && b.st !== 'sold') await notify(db, { t: 'По вашему объекту закрыли сделку', b: me.n + ': ' + nm + '. Проверьте и отметьте, что он продан', u: '#/object/' + b.id, g: 'o' + b.id }, b.own); // чужой объект сотрудник не меняет, снимет с сайта тот, кто ведёт
    if (my && o.sold && b.st !== 'sold') { await patch('ob', String(b.id), (q) => { q.st = 'sold'; q.sat = Date.now(); delete q.why; delete q.till; ev(q, me.id, 'st', 'sold: '); }); if (b.own && b.own !== me.id && b.own !== 'own') await notify(db, { t: b.deal === 'sale' ? 'Ваш объект продан' : 'Ваш объект сдан', b: me.n + ' закрыл(а) сделку: ' + nm, u: '#/object/' + b.id, g: 'o' + b.id }, b.own, 1); }
    const op = b && b.pv && b.pv.op, L = side(d.t) === 's' ? [] : (await db.all('ld')).filter((l) => l.id !== d.id && OPEN.includes(l.st) && side(l.t) === 's'), s = x.sl === '-' ? null : id_(x.sl) ? L.find((l) => l.id === x.sl && sees(me, 'ld', l, opt)) : !my ? null : L.find((l) => sameP(op, l.ph, b && b.pv && b.pv.on, l.n) || (b && l.ob === String(b.id))); // продавца выбрали в окне или нашли по телефону хозяина
    if (s) { const z1 = await patch('ld', s.id, (z) => { z.st = 'won'; z.dd = d.dd; z.cts = d.cts; if (d.ob) z.ob = d.ob; z.own = z.own || (b && b.own) || d.own; z.bl = d.id; z.rk = z.rk || rnd(5); ev(z, me.id, 'st', 'won'); }); await patch('ld', d.id, (z) => { z.sl = s.id; }); if (z1.tw) await pair(z1, false); }
    await db.log(me.n, 'закрыл(а) сделку: ' + [nameC(d), nm, d.sum ? nf(d.sum) : ''].filter(Boolean).join(', ')); if (!boss(me)) await notify(db, { t: 'Сделка закрыта', b: [me.n + (nm ? ': ' + nm : ''), [d.sum ? nf(d.sum) : '', d.com ? 'комиссия ' + nf(d.com) : ''].filter(Boolean).join(', ')].filter(Boolean).join('\n'), u: '#/lead/' + d.id, g: 'l' + d.no }, 'own', 1);
  }
  // две заявки одного клиента становятся одной: история, показы и заметки вместе, номер остаётся у той, в которую объединяем
  async function join(d, x) {
    const z = await db.get('ld', id_(x.from) || '-'), idx = (s) => OPEN.indexOf(s); if (!z || z.id === d.id) throw new Err('notfound', 404); if (!wide(me) && !(d.own === me.id && z.own === me.id)) deny(); if (idx(d.st) < 0 || idx(z.st) < 0) throw new Err('bad');
    const q = { ...d }, uniq = (L) => [...new Set(L.filter(Boolean).map(String))], P = uniq([d.ph, d.ph2, z.ph, z.ph2]), O = uniq([...(d.obs || []), ...(z.obs || []), d.ob, z.ob]), K = uniq([...(d.ck || []), ...(z.ck || [])]);
    for (const k of ['n', 'lang', 'want', 'ask', 'ob', 'ref', 'pay', 'hot', 'rk']) if (nil(q[k]) && !nil(z[k])) q[k] = z[k]; if (q.t === 'ask') q.t = z.t; q.ph = P[0]; if (P[1]) q.ph2 = P[1]; if (O.length) q.obs = O.slice(-60); if (K.length) q.ck = K; if (z.note && z.note !== q.note) q.note = S([q.note, z.note].filter(Boolean).join('\n'), 2000);
    if (idx(z.st) > idx(q.st)) q.st = z.st; if (d.ta || z.ta) q.ta = Math.min(d.ta || z.ta, z.ta || d.ta); if (d.re || z.re) q.re = Math.max(d.re || 0, z.re || 0); q.own = (wide(me) && (await active(id_(x.own)))) || d.own || z.own || me.id; if (!q.own) delete q.own; delete q.tw;
    q.h = [...(d.h || []), ...(z.h || [])].filter((y) => y.k !== 'twin').sort((a, b) => a.t - b.t).slice(-299); ev(q, me.id, 'join', '№ ' + z.no); await save('ld', q, d.u);
    for (const c of ['tk', 'rv', 'dc']) for (const y of await db.all(c)) if (y.ld === z.id) await patch(c, y.id, (w) => { w.ld = q.id; if (c === 'dc' || (c === 'tk' && !w.done)) w.own = q.own; }); for (const y of await db.all('pk')) if (y.ld === z.id) await patch('pk', y.id, (w) => { w.ld = q.id; }); for (const g of await db.all('mg')) if (g.ld === z.id) await db.put('mg', { ...g, ld: q.id, u: tick() }, g.u); await db.del('ld', z.id); out.push(['ld', z.id, null]); await pair(z, false); await pair(q);
    await db.log(me.n, `объединил(а) заявки № ${q.no} и № ${z.no}`); for (const s of uniq([d.own, z.own])) if (s !== me.id) await notify(db, { t: 'Заявки объединили', b: [`${nameC(q)}, № ${q.no}`, s === q.own ? 'Клиента ведёте вы' : 'Клиента ведёт ' + ((await db.get('st', q.own)) || {}).n].join('\n'), u: s === q.own ? '#/lead/' + q.id : '#/leads', g: 'l' + q.no }, s, 1);
  }
  async function setRv(d, was, x) {
    if (!was) { // перенесли отзыв из 2ГИС или WhatsApp: руководитель ставит сразу на сайт, сотрудник добавляет про себя и ждёт проверки
      fill('rv', d, x); if (!d.t || d.t.length < 3) throw new Err('text'); if (!d.s) throw new Err('stars'); d.id = 'm' + Date.now().toString(36) + rnd(3); d.man = 1; d.d = d.d || day(); d.lang = d.lang || (/[әғқңөұүһі]/i.test(d.t) ? 'kk' : 'ru'); if (boss(me)) { d.st = d.st || 'on'; if (d.own && !(await active(d.own))) delete d.own; } else { d.own = me.id; d.st = 'new'; }
      await save('rv', d); await db.log(me.n, 'добавил(а) отзыв: ' + (d.n || 'без имени')); if (!boss(me)) await notify(db, { t: 'Отзыв ждёт проверки', b: me.n + ' добавил(а) отзыв: ' + d.t.slice(0, 160), u: '#/reviews', g: d.id }, 'own', 1); return;
    }
    if (!boss(me)) deny(); fill('rv', d, x, was.man ? null : ['st', 'own']); if (!d.t || !d.s) throw new Err('bad'); await save('rv', d, was.u); if (was.st !== d.st) await db.log(me.n, (d.st === 'on' ? 'показал(а) на сайте отзыв: ' : 'скрыл(а) отзыв: ') + (d.n || 'без имени'));
  }
  async function setTk(d, was, x, id) {
    fill('tk', d, x); if (!was) d.id = id || 't' + Date.now().toString(36) + rnd(3); d.t = d.t || 'other'; d.d = d.d || day();
    const g0 = d.mg && boss(me) ? await db.get('mg', d.mg) : null; if (d.mg && !g0) delete d.mg;
    if (!wide(me)) d.own = (was && was.own) || me.id; else if (g0 || !(await active(d.own))) d.own = me.id;
    if (was && (was.d !== d.d || was.tm !== d.tm)) delete d.rem; if (d.done && !(was && was.done)) d.dts = Date.now(); if (!d.done) delete d.dts; if (d.t === 'show') delete d.rep; if (d.rep === 'month') { if (!was || was.d !== d.d || !d.rd) d.rd = +d.d.slice(8); } else delete d.rd;
    const { rep, rd } = d, again = rep && d.done && !(was && was.done); if (again) { delete d.rep; delete d.rd; } await save('tk', d, was && was.u);
    if (again) { const { x: tx, tm, ld, ob, mg, hot } = d; await save('tk', JSON.parse(JSON.stringify({ id: 't' + Date.now().toString(36) + rnd(3), ts: Date.now(), by: d.by, own: d.own, t: d.t, x: tx, tm, ld, ob, mg, hot, rep, rd, d: nextDay(d.d, rep, rd) }))); } // сделали: ставим следующее
    if (g0 && (!was || (d.done && !was.done))) await patch('mg', g0.id, (g) => { ev(g, me.id, d.done ? 'did' : 'plan', d.done ? (d.x || 'Сделано') + (d.res ? ': ' + d.res : '') : (d.x ? d.x + ', ' : '') + dm(d)); });
    const l0 = d.ld && (await db.get('ld', d.ld)); if (l0 && sees(me, 'ld', l0, opt)) { // показ двигает заявку и остаётся в её истории
      const l = { ...l0 }; if (!was) {
        if (d.done) ev(l, me.id, 'did', (d.t === 'show' ? 'Показ ' + dm(d) + (d.ob ? ', ' + oName(await db.get('ob', d.ob)) : '') : d.x || 'Сделано') + (d.res ? ': ' + d.res : '')); else ev(l, me.id, d.t === 'show' ? 'show' : 'plan', (d.t === 'show' || !d.x ? '' : d.x + ', ') + dm(d)); if (!l.own) l.own = d.own;
        if (d.t === 'show') { delete l.ask; if (d.ob) l.obs = [...new Set([...(l.obs || []), d.ob])]; if (l.st === 'new' || l.st === 'work') { l.st = 'show'; l.ta = l.ta || Date.now(); ev(l, me.id, 'st', 'show'); } }
      } else if (d.done && !was.done) ev(l, me.id, 'did', (d.t === 'show' ? 'Показ' : d.x || 'Сделано') + (d.res ? ': ' + d.res : '')); else if (d.t === 'show' && !d.done && (was.d !== d.d || was.tm !== d.tm)) ev(l, me.id, 'moved', dm(d));
      if (l.h !== l0.h) await save('ld', l, l0.u);
    }
    if (!was && d.own !== me.id) await notify(db, { t: d.t === 'show' ? 'Вам назначен показ' : 'Вам поставили задачу', b: [dm(d), d.x].filter(Boolean).join(', '), u: '#/calendar', g: d.id }, d.own, 1);
  }
  async function setPk(d, was, x, id) { // ссылка уже ушла клиенту, поэтому подборку только создают, а отмечает в ней клиент
    if (was) throw new Err('bad'); if (!PKC.test(id)) throw new Err('bad'); fill('pk', d, x); const N1 = []; d.obs = [...new Set(d.obs || [])]; for (const i of [...d.obs]) { const o = await db.get('ob', i); if (o) N1.push(oName(o)); else d.obs = d.obs.filter((y) => y !== i); } if (!d.obs.length) throw new Err('bad'); d.id = id; d.own = me.id; const l0 = d.ld && (await db.get('ld', d.ld)); if (!l0 || !sees(me, 'ld', l0, opt)) delete d.ld; await save('pk', d);
    if (d.ld) { await patch('ld', d.ld, (l) => { l.obs = [...new Set([...(l.obs || []), ...d.obs])].slice(-60); l.ta = l.ta || Date.now(); l.own = l.own || me.id; if (l.st === 'new') l.st = 'work'; ev(l, me.id, 'pack', N1.filter(Boolean).join('; ')); }); }
  }
  // новостройки и застройщики: заполняет руководитель или тот, кто «видит всё», смотрят все
  async function setNb(d, was, x) {
    if (!wide(me)) deny(); fill('nb', d, x); if (!d.n) throw new Err('nname'); if (d.pt && !(await db.get('pt', d.pt))) delete d.pt; d.st = d.st || 'draft'; if (d.own && !(await active(d.own))) delete d.own; if (d.done) for (const k of ['q', 'y', 'pm', 'gr', 'uk']) delete d[k]; if (d.st === 'on' && !d.done) { const ok = (x) => x && x.n && x.d; if (!ok(d.pm) && !ok(d.gr)) throw new Err('nperm'); if (!d.uk || !d.pt) throw new Err('nuk'); } // дом строится: в рекламе обязательны номер и дата разрешения или гарантии, застройщик и уполномоченная компания
    if (!was) d.id = await db.inc('seq:nb', 1); await save('nb', d, was && was.u); if (was) { const keep = keys(d); for (const k of keys(was)) if (!keep.has(k)) await env.PHOTOS.delete(k); } await db.log(me.n, (!was ? 'добавил(а) новостройку: ' : was.st !== d.st ? (d.st === 'on' ? 'выложил(а) новостройку: ' : 'убрал(а) с сайта новостройку: ') : 'изменил(а) новостройку: ') + zName(d));
  }
  async function setPt(d, was, x) {
    if (!wide(me)) deny(); fill('pt', d, x); if (!d.n) throw new Err('pname'); if (!was) d.id = 'z' + Date.now().toString(36) + rnd(2); d.st = d.st || 'on'; await save('pt', d, was && was.u); if (was && was.pic && was.pic !== d.pic) await env.PHOTOS.delete(was.pic); await db.log(me.n, (was ? 'изменил(а) застройщика: ' : 'добавил(а) застройщика: ') + d.n);
  }
  async function setPr(d, was, x) { if (!wide(me)) deny(); fill('pr', d, x); if (!d.n) throw new Err('prname'); d.k = d.k || 'oth'; if (!was) d.id = 'p' + Date.now().toString(36) + rnd(2); await save('pr', d, was && was.u); await db.log(me.n, (was ? 'изменил(а) партнёра: ' : 'добавил(а) партнёра: ') + d.n); }
  // ипотека: расчёты, ответы банков и этапы сами попадают в историю. sd: когда начался каждый этап
  async function setMg(d, was, x) {
    const nm = (q) => [q.b, q.n].filter(Boolean).join(', '), old = (k, id) => ((was && was[k]) || []).find((y) => y.id === id); fill('mg', d, x); if (!d.n && !d.ph && !d.wc) throw new Err('who'); if (d.ld && !(was && was.ld === d.ld) && !(await db.get('ld', d.ld))) delete d.ld;
    if (!was) { d.id = 'g' + Date.now().toString(36) + rnd(3); d.no = await db.inc('seq:mg', 1); d.st = d.st || 'new'; d.src = d.src || 'other'; d.ta = Date.now(); d.sd = { [d.st]: day() }; ev(d, me.id, 'made'); }
    for (const q of d.cs || []) if (!old('cs', q.id)) ev(d, me.id, 'calc', [nm(q), `${mlnT(q.p)}, взнос ${mlnT(q.d)}, ${q.y} лет, ${String(q.r).replace('.', ',')}%: ${tng(q.m)} в месяц`].filter(Boolean).join('. '));
    for (const q of d.bs || []) { const y = old('bs', q.id); if (!y || y.st !== q.st) ev(d, me.id, 'bank', `${nm(q)}: ${q.st === 'ok' ? 'одобрил' + (q.s ? ' ' + tng(q.s) : '') : q.st === 'no' ? 'отказал' : 'подали заявку'}${q.st !== 'sent' && q.x ? '. ' + q.x : ''}`); }
    if (was && was.st !== d.st) {
      const i = MST.indexOf(d.st), sd = { ...(was.sd || {}) }; if (d.st !== 'lost') for (const k of Object.keys(sd)) if (MST.indexOf(k) > i) delete sd[k]; sd[d.st] = day(); d.sd = sd; d.ta = d.ta || Date.now(); // вернулись на шаг назад: даты следующих этапов больше не верны
      if (d.st !== 'lost') delete d.why; if (d.st === 'done') d.dd = d.dd || day(); else delete d.dd; ev(d, me.id, 'st', d.st + (d.st === 'lost' && d.why ? ': ' + d.why : ''));
    }
    await save('mg', d, was && was.u); if (!was) await db.log(me.n, 'завёл(а) заявку на ипотеку № ' + d.no); else if (was.st !== d.st) await db.log(me.n, `ипотека № ${d.no}: ${MSN[was.st]} → ${MSN[d.st]}`);
  }
  async function setBk(d, was, x, id) { fill('bk', d, x); if (!d.b) throw new Err('bname'); if (!d.n) throw new Err('pgname'); if (!was) d.id = id || 'k' + Date.now().toString(36) + rnd(2); d.st = d.st || 'on'; await save('bk', d, was && was.u); await db.log(me.n, (d.hid ? 'скрыл(а) программу: ' : 'изменил(а) программу банка: ') + d.b + ', ' + d.n); }
  // уроки: пишет руководитель или тот, кто «видит всё». Прошёл сотрудник весь курс: руководителю приходит уведомление
  async function setLs(d, was, x, quiet) {
    if (!wide(me)) deny(); fill('ls', d, x); if (!d.n) throw new Err('lname'); d.cr = d.cr || 'Уроки'; if (!was) d.id = 'u' + Date.now().toString(36) + rnd(3); d.st = d.st || 'on'; if (!d.no) d.no = Math.max(0, ...(await db.all('ls')).filter((y) => y.cr === d.cr && y.id !== d.id).map((y) => y.no || 0)) + 1; await save('ls', d, was && was.u); if (was) { const keep = keys(d); for (const k of keys(was)) if (!keep.has(k)) await env.PHOTOS.delete(k); }
    if (quiet) return; await db.log(me.n, (was ? 'изменил(а) урок: ' : 'добавил(а) урок: ') + d.n); if (d.st === 'on' && !(was && was.st === 'on')) await notify(db, { t: 'Новый урок', b: d.cr + ': ' + d.n, u: '#/lesson/' + d.id, g: 'ls' });
  }
  async function setLp(x) {
    const l = await db.get('ls', id_(x.ls) || '-'); if (!l || !sees(me, 'ls', l, opt)) throw new Err('notfound', 404); const id = me.id + '_' + l.id, was = await db.get('lp', id), d = was ? { ...was } : { id, own: me.id, ts: Date.now() }; fill('lp', d, was ? { ls: l.id } : { ...x, ls: l.id }); await save('lp', d, was && was.u); if (was || boss(me)) return;
    const L = (await db.all('ls')).filter((y) => y.cr === l.cr && y.st === 'on'), P = new Set((await db.all('lp')).filter((y) => y.own === me.id).map((y) => y.ls)); if (L.every((y) => P.has(y.id))) { await db.log(me.n, 'прошёл(а) курс: ' + l.cr); await notify(db, { t: 'Курс пройден', b: `${me.n}: ${l.cr}, ${L.length} из ${L.length}`, u: '#/learn', g: 'lp' + me.id }, 'own', 1); }
  }
  async function setDc(d, was, x) { if (!was) throw new Err('bad'); if ((d.ls || d.all) && !wide(me)) deny(); fill('dc', d, x); if (!d.n) d.n = was.n; await save('dc', d, was.u); }
  async function setNt(x) { const q = dt(x.d); if (!q) throw new Err('bad'); const id = me.id + '_' + q, was = await db.get('nt', id), d = was ? { ...was } : { id, own: me.id, d: q, ts: Date.now() }; fill('nt', d, x); if (d.x) return save('nt', d, was && was.u); await db.del('nt', id); out.push(['nt', id, null]); }
  async function setGl(x) { // цели от руководителя сотрудник видит, но не меняет
    const m = MRE.test(x.m || '') ? x.m : ''; if (!m) throw new Err('bad'); const own = !wide(me) ? me.id : x.own === 'all' ? 'all' : (await active(x.own)) || me.id, id = own + '_' + m, was = await db.get('gl', id), nm = own === 'all' ? 'центр' : own === me.id ? 'себе' : ((await db.get('st', own)) || {}).n; if (was && was.by !== me.id && !wide(me)) deny();
    const d = { id, own, m, by: me.id, ts: was ? was.ts : Date.now() }; fill('gl', d, x); if (Object.keys(F.gl).some((k) => d[k])) await save('gl', d, was && was.u); else { await db.del('gl', id); out.push(['gl', id, null]); return; }
    if (own !== me.id) await db.log(me.n, `поставил(а) цели на ${m.slice(5)}.${m.slice(0, 4)}: ${nm}`); if (own !== me.id && own !== 'all') await notify(db, { t: 'Цели на месяц', b: me.n + ' поставил(а) вам цели. Они в планере, «Месяц»', u: '#/calendar', g: id }, own, 1);
  }
  async function setSt(d, was, x) {
    if (!boss(me) && !(was && was.id === me.id)) deny(); fill('st', d, x, boss(me) ? null : MYPAGE);
    if (!was) { d.id = 's' + rnd(4); if (!('web' in x)) d.web = 1; } if (d.id === 'own') { delete d.off; delete d.all; delete d.chk; } if (was && !!was.all !== !!d.all) d.rt = Date.now(); if (!d.n) throw new Err('name'); if (!d.ph) throw new Err('phone');
    if ((await db.all('st')).some((s) => s.id !== d.id && s.ph === d.ph)) throw new Err('dup');
    await save('st', d, was && was.u); if (was) for (const k of ['pic', 'pb']) if (KEY.test(was[k] || '') && was[k] !== d[k]) await env.PHOTOS.delete(was[k]);
    await touch(); const say = !was ? 'добавил(а) сотрудника ' + d.n : !!was.off !== !!d.off ? (d.off ? 'отключил(а) сотрудника ' : 'снова включил(а) сотрудника ') + d.n : ['ab', 'sv', 'rev', 'insta', 'pb'].some((k) => k in x) ? (was.id === me.id ? 'обновил(а) свою страницу' : 'обновил(а) страницу: ' + d.n) : 'изменил(а) карточку: ' + d.n, last = (await db.logs(1))[0]; if (!last || last.who !== me.n || last.x !== say || Date.now() - last.ts > 36e5) await db.log(me.n, say); // десять правок страницы подряд это одна строка журнала
  }
  const undoc = async (k, id, other) => { for (const y of await db.all('dc')) if (y[k] === id) { if (y[other]) await patch('dc', y.id, (w) => { delete w[k]; }); else { await env.PHOTOS.delete(y.k); await db.del('dc', y.id); out.push(['dc', y.id, null]); } } }; // удалили объект: его документы тоже, но договор сделки остаётся у клиента
  async function drop(c, d, id) {
    if (c === 'st') {
      if (!boss(me) || id === 'own') deny(); for (const k of ['ob', 'ld', 'tk', 'dc', 'nb']) for (const y of await db.all(k)) if (y.own === id) await save(k, { ...y, own: 'own' }, y.u); for (const k of ['nt', 'gl', 'lp']) for (const y of await db.all(k)) if (y.own === id) await db.del(k, y.id);
      for (const y of await db.all('ps')) if (y.st === id) await db.del('ps', y.id); for (const k of [d.pic, d.pb]) if (KEY.test(k || '')) await env.PHOTOS.delete(k); await db.kvDel('pw:' + id); await db.kvDel('inv:' + id); await db.log(me.n, 'удалил(а) сотрудника ' + d.n); await touch();
    } else if (c === 'ob') { if (!wide(me) && !(d.own === me.id && d.st === 'draft')) deny(); for (const k of keys(d)) await env.PHOTOS.delete(k); await undoc('ob', id, 'ld'); await save('dl', { id: 'x' + id, ob: id, n: oName(d), own: d.own || 'own', by: me.id, ts: Date.now(), ...(d.price ? { price: d.price } : {}) }); await db.log(me.n, 'удалил(а) объект: ' + oName(d)); }
    else if (c === 'nb') { if (!wide(me)) deny(); for (const k of keys(d)) await env.PHOTOS.delete(k); await db.log(me.n, 'удалил(а) новостройку: ' + zName(d)); }
    else if (c === 'pt') { if (!wide(me)) deny(); if ((await db.all('nb')).some((y) => y.pt === id)) throw new Err('used', 409); if (d.pic) await env.PHOTOS.delete(d.pic); await db.log(me.n, 'удалил(а) застройщика: ' + d.n); }
    else if (c === 'mg') { for (const y of await db.all('tk')) if (y.mg === id) { await db.del('tk', y.id); out.push(['tk', y.id, null]); } await db.log(me.n, 'удалил(а) заявку на ипотеку № ' + d.no); }
    else if (c === 'bk') await db.log(me.n, 'убрал(а) правку программы: ' + d.b + ', ' + d.n);
    else if (c === 'pr') { if (!wide(me)) deny(); await db.log(me.n, 'удалил(а) партнёра: ' + d.n); }
    else if (c === 'ls') { if (!wide(me)) deny(); for (const k of keys(d)) await env.PHOTOS.delete(k); await undoc('ls', id); for (const y of await db.all('lp')) if (y.ls === id) { await db.del('lp', y.id); out.push(['lp', y.id, null]); } await db.log(me.n, 'удалил(а) урок: ' + d.n); }
    else if (c === 'dc') { if (!wide(me) && !(d.by === me.id && Date.now() - d.ts < 864e5)) deny(); await env.PHOTOS.delete(d.k); await db.log(me.n, 'удалил(а) документ: ' + d.n); } // сотрудник удаляет только своё и в первые сутки: загрузил не то
    else if (c === 'rv') { if (!boss(me) && !(d.man && d.by === me.id && d.st === 'new')) deny(); await db.log(me.n, 'удалил(а) отзыв: ' + (d.n || 'без имени')); }
    else if (c === 'ld') { if (!wide(me)) deny(); for (const y of await db.all('tk')) if (y.ld === id) { await db.del('tk', y.id); out.push(['tk', y.id, null]); } if (d.tw) await pair(d, false); await undoc('ld', id, 'ob'); await db.log(me.n, 'удалил(а) заявку № ' + d.no); }
    else if (!wide(me) && d.own !== me.id) deny();
    await db.del(c, id); out.push([c, id, null]);
  }
  async function run(o) {
    const c = o.c, id = S(o.id, 40), x = o.d && typeof o.d === 'object' ? o.d : {};
    if (o.op === 'cfg') { if (!boss(me)) deny(); const old = jp(await db.kv('cfg'), {}); cfg = cleanCfg(x); await db.kvSet('cfg', JSON.stringify(cfg)); if (KEY.test(old.logo || '') && old.logo !== cfg.logo) await env.PHOTOS.delete(old.logo); await touch(); return db.log(me.n, (old.pal || 'navy') !== (cfg.pal || 'navy') ? 'поменял(а) цвет сайта' : (old.logo || '') !== (cfg.logo || '') ? 'поменял(а) логотип' : 'изменил(а) контакты сайта'); }
    if (o.op === 'opt') { if (!boss(me)) deny(); if (['turn', 'boss'].includes(x.mode)) opt.mode = x.mode; if ('me' in x) opt.me = bit(x.me); if (x.steps) opt.steps = 1; await db.kvSet('opt', JSON.stringify(opt)); return touch(); }
    if (!F[c] || (id && !IDR.test(id))) throw new Err('bad'); if (HID.includes(c) && !boss(me)) deny(); if (c === 'nt' || c === 'gl' || c === 'lp') { if (o.op !== 'set') throw new Err('bad'); return c === 'nt' ? setNt(x) : c === 'lp' ? setLp(x) : setGl(x); } if (o.op === 'deal') return deal(o, x, id); const was = id ? await db.get(c, id) : null; if (was && !sees(me, c, was, opt)) deny(); if (!was && o.op !== 'set') throw new Err('notfound', 404);
    const d = was ? { ...was } : { ts: Date.now(), by: me.id };
    if (o.op === 'set') return c === 'ob' ? setOb(d, was, x, o.ok, o.x) : c === 'ld' ? setLd(d, was, x, id, o.dup) : c === 'tk' ? setTk(d, was, x, id) : c === 'rv' ? setRv(d, was, x) : c === 'pk' ? setPk(d, was, x, id) : c === 'dc' ? setDc(d, was, x) : c === 'nb' ? setNb(d, was, x) : c === 'pt' ? setPt(d, was, x) : c === 'pr' ? setPr(d, was, x) : c === 'mg' ? setMg(d, was, x) : c === 'bk' ? setBk(d, was, x, id) : c === 'ls' ? setLs(d, was, x, o.quiet) : setSt(d, was, x);
    if (o.op === 'del') return drop(c, d, id); if (c === 'ob' && (o.op === 'ev' || o.op === 'unev')) return note(o, d, was);
    if (c === 'mg' && o.op === 'ev') { const k = one(['note', 'call', 'wa', 'sent'])(o.k) || 'note'; if (k !== 'note') { d.ta = d.ta || Date.now(); if (d.st === 'new') { d.st = 'calc'; d.sd = { ...(d.sd || {}), calc: day() }; } } ev(d, me.id, k, o.x); return save('mg', d, was.u); } // ответили клиенту: новая заявка становится консультацией
    if (c !== 'ld') throw new Err('bad'); if (o.op === 'join') return join(d, x);
    if (o.op === 'take') { if (d.own && d.own !== me.id) throw new Err('taken', 409); d.own = me.id; if (d.st === 'new') { d.st = 'work'; d.ta = d.ta || Date.now(); } ev(d, me.id, 'take'); await save('ld', d, was.u); if (d.tw) await pair(d); return db.log(me.n, 'взял(а) заявку № ' + d.no); }
    if (o.op === 'ev') { const k = one(['note', 'call', 'wa', 'sent', 'rvq'])(o.k) || 'note'; if (k === 'rvq') { d.rq = Date.now(); d.rk = d.rk || rnd(5); ev(d, me.id, 'rvq'); return save('ld', d, was.u); } if (k !== 'note') { d.ta = d.ta || Date.now(); d.own = d.own || me.id; if (d.st === 'new') d.st = 'work'; } if (k === 'sent' && o.ob) d.obs = [...new Set([...(d.obs || []), S(o.ob, 12)])]; ev(d, me.id, k, o.x); return save('ld', d, was.u); }
    throw new Err('bad');
  }
  for (const o of L) for (let i = 0; ; i++) { try { await run(o); break; } catch (e) { if (e.message !== 'late' || i > 2) throw e; } } // карточку успели поменять: читаем заново и повторяем
  return { ok: 1, docs: out, ...(cfg ? { cfg } : {}), opt };
}

// видео отдаём кусками: плеер просит нужное место, а iPhone без этого не играет вовсе
async function film(req, env, k, m) {
  const h = { ...CORS, 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable' }, o = await env.PHOTOS.head(k), R = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('Range') || ''); if (!o) return new Response('not found', { status: 404, headers: CORS });
  if (!R || (!R[1] && !R[2])) return new Response(m === 'HEAD' ? null : (await env.PHOTOS.get(k)).body, { headers: { ...h, 'Content-Length': String(o.size) } });
  const a = R[1] ? +R[1] : Math.max(0, o.size - +R[2]), b = R[1] && R[2] ? Math.min(o.size - 1, +R[2]) : o.size - 1; if (a > b) return new Response(null, { status: 416, headers: { ...h, 'Content-Range': 'bytes */' + o.size } });
  return new Response(m === 'HEAD' ? null : (await env.PHOTOS.get(k, { range: { offset: a, length: b - a + 1 } })).body, { status: 206, headers: { ...h, 'Content-Range': `bytes ${a}-${b}/${o.size}`, 'Content-Length': String(b - a + 1) } });
}

/* ---------- запросы ---------- */
const CUT = Date.parse('2026-12-31T06:15:00Z'); // с этого часа каждый сотрудник видит только своё
let once = false; // один раз снимаем со всех сотрудников «видит всё»: руководитель попросил, чтобы каждый видел только своё. Вернуть можно в карточке сотрудника
export async function own1(db) { if (once) return; if (!(await db.kv('m:own1'))) { for (const s of await db.all('st')) if (s.id !== 'own' && s.all) { const { all, ...d } = s; await db.put('st', { ...d, rt: Date.now(), u: Date.now() }, s.u); await db.log('CRM', 'сняла «Видит всё»: ' + s.n); } await db.kvSet('m:own1', '1'); } once = true; }
export async function handle(req, env, ctx, store) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '') || '/', m = req.method, ip0 = req.headers.get('CF-Connecting-IP') || '0', Q = (k) => u.searchParams.get(k) || '', db = store || d1(env.DB); let ip1; const ipk = async () => ip1 || (ip1 = (await mac(await secret(db), day() + ip0)).slice(0, 20)); // от спама бережёт отпечаток IP: сам адрес не записываем, завтра отпечаток будет другим
  try {
    if (p.startsWith('/crm')) await own1(db);
    if (p.startsWith('/p/') && VKEY.test(p.slice(3)) && (m === 'GET' || m === 'HEAD')) return film(req, env, p.slice(3), m);
    if (p.startsWith('/p/') && m === 'GET') { const k = p.slice(3), o = KEY.test(k) ? await env.PHOTOS.get(k) : null; return o ? new Response(o.body, { headers: { ...CORS, 'Content-Type': k.endsWith('png') ? 'image/png' : 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } }) : new Response('not found', { status: 404, headers: CORS }); }
    if (p.startsWith('/d/') && m === 'GET') { // документ по короткой ссылке из CRM: живёт десять минут, подделать или подобрать нельзя
      const [id, exp, sig] = p.slice(3).split('.'); if (!id || !sig || !(+exp > Date.now()) || !same(sig, await mac(await secret(db), 'doc.' + id + '.' + exp))) return new Response('Ссылка устарела. Откройте документ из CRM ещё раз.', { status: 403, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      const d = await db.get('dc', id), o = d && (await env.PHOTOS.get(d.k)); if (!o) return new Response('not found', { status: 404 }); const show = ['pdf', 'jpg', 'png'].includes(d.x), nm = d.n + (new RegExp('\\.' + d.x + '$', 'i').test(d.n) ? '' : '.' + d.x);
      return new Response(o.body, { headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': DMIME[d.x], 'Content-Disposition': `${show ? 'inline' : 'attachment'}; filename="document.${d.x}"; filename*=UTF-8''${encodeURIComponent(nm)}`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' } });
    }
    /* сайт */
    if (p === '/data' && m === 'GET') return J(await site(db));
    if (p === '/hit' && m === 'POST') { const b = await body(req, 300); if (HIT.includes(b.k) && !(await db.lim('h' + (await ipk()), 400, 36e5))) await db.hit(b.k, id_(b.a).slice(0, 12)); return J({ ok: 1 }); }
    if (p === '/lead' && m === 'POST') { const b = await body(req, 8000); if (b.web) return J({ ok: 1, no: 0 }); if (b.k !== 'loan' && (b.ph || b.n || b.cs)) throw new Err('old', 410); if (await db.lim('q' + (await ipk()), 15, 36e5)) throw new Err('many', 429); return J(b.k === 'loan' ? await newMg(db, ctx, b) : await newLead(db, env, ctx, b)); } // web: скрытое поле, его заполняют только роботы. Старая страница с телефоном: не записываем, она сама предложит WhatsApp
    if (p === '/review' && (m === 'GET' || m === 'POST')) { // отзыв клиента: по личной ссылке после сделки (k) или по общей. На сайт попадает, когда его посмотрит руководитель
      const b = m === 'POST' ? await body(req, 9000) : { k: Q('k') }, k = /^[0-9a-f]{10}$/.test(b.k || '') ? b.k : ''; if (b.web) return J({ ok: 1 }); if (await db.lim('rv' + (await ipk()), 30, 36e5)) throw new Err('many', 429);
      const l = k ? (await db.all('ld')).find((x) => x.rk === k) : null, id = l ? 'r' + k : 'r' + Date.now().toString(36) + rnd(3), a = await db.get('st', (l && l.own) || id_(b.a) || '-'), who1 = a && a.web && !a.off ? a : null;
      if (m === 'GET') { if (!l) throw new Err('code', 404); return J({ n: (l.n || '').split(' ')[0], a: who1 ? who1.id : '', done: (await db.get('rv', id)) ? 1 : 0 }); }
      const t = S(b.t, 1500), s = Math.round(N(b.s, 5)), n = (S(b.n, 60) || (l && l.n) || '').split(/\s+/)[0]; if (!s) throw new Err('stars'); if (t.length < 3) throw new Err('text'); const own = l ? l.own : who1 ? who1.id : '';
      await db.put('rv', { id, n, t, s, d: day(), lang: b.lang === 'kk' ? 'kk' : 'ru', st: 'new', ...(own ? { own } : {}), ...(l ? { ld: l.id } : {}), ...(l && l.ob ? { ob: l.ob } : {}), ts: Date.now(), u: Date.now() }); if (l) { const q = { ...l, u: Date.now() }; ev(q, 'site', 'rv', s + ' из 5'); await db.put('ld', q, l.u); }
      const go = Promise.all([notify(db, { t: `Новый отзыв, ${s} из 5`, b: (n ? n + ': ' : '') + t.slice(0, 160), u: '#/reviews', g: id }, own || 'own'), tg(env, `Новый отзыв, ${s} из 5\n${n ? n + ': ' : ''}${t}`)]); if (ctx && ctx.waitUntil) ctx.waitUntil(go); else await go; return J({ ok: 1 });
    }
    if (p === '/pick' && (m === 'GET' || m === 'POST')) { // подборка глазами клиента: что открыл и что понравилось, видит его сотрудник
      const b = m === 'POST' ? await body(req, 500) : { k: Q('k') }, d = PKC.test(b.k || '') ? await db.get('pk', b.k) : null; if (!d) throw new Err('code', 404); if (await db.lim('pk' + (await ipk()), 200, 36e5)) throw new Err('many', 429);
      const l = d.ld ? await db.get('ld', d.ld) : null, a = await db.get('st', d.own), n = (l && l.n) || '', out = () => ({ n: n.split(' ')[0], a: a && a.web && !a.off ? a.id : '', obs: d.obs, like: d.like || [], no: d.no || [] }), put = async (k, x, msg) => { d.u = Date.now(); await db.put('pk', d); if (l) { const q = { ...l, u: Date.now() }; ev(q, 'site', k, x); await db.put('ld', q, l.u); } if (msg) { const go = notify(db, { t: msg, b: [(l && nameC(l)) || 'Подборка без клиента', x].filter(Boolean).join('\n'), u: l ? '#/lead/' + l.id : '#/objects', g: 'pk' + d.id }, (l && l.own) || d.own, 1); if (ctx && ctx.waitUntil) ctx.waitUntil(go); else await go; } };
      if (m === 'GET') { if (!Q('me') && Date.now() - (d.last || 0) > 18e5) { const first = !d.seen; d.seen = d.seen || Date.now(); d.last = Date.now(); d.cnt = (d.cnt || 0) + 1; if (first) await put('pko', '', 'Клиент открыл подборку'); else { d.u = Date.now(); await db.put('pk', d); } } return J(out()); } // me: ссылку проверяет сам сотрудник
      const i = id_(b.o), v = N(b.v, 2); if (!d.obs.includes(i)) throw new Err('bad'); const had = (d.like || []).includes(i) ? 1 : (d.no || []).includes(i) ? 2 : 0; if (had !== v) { d.like = (d.like || []).filter((x) => x !== i); d.no = (d.no || []).filter((x) => x !== i); if (v === 1) d.like.push(i); if (v === 2) d.no.push(i); for (const k of ['like', 'no']) if (!d[k].length) delete d[k]; const nm = oName(await db.get('ob', i)); if (v) await put(v === 1 ? 'pkl' : 'pkn', nm, v === 1 ? 'Клиенту понравилось' : ''); else { d.u = Date.now(); await db.put('pk', d); } } return J(out());
    }
    /* вход */
    if (p === '/setup' && m === 'POST') { // одноразовая ссылка: у руководителя ключ setup, у сотрудника inv:ID; пароль человек придумывает сам
      const b = await body(req, 2000), c = S(b.code, 80); if (await db.lim('s' + (await ipk()), 20, 9e5)) throw new Err('many', 429); const h = await sha(c), hit = (x) => !!x && same(x, h); let id = hit(await db.kv('setup')) ? 'own' : '';
      if (!id && c) for (const x of await db.all('st')) if (!x.off && x.id !== 'own' && hit(await db.kv('inv:' + x.id))) { id = x.id; break; }
      const me = id && ((await db.get('st', id)) || (id === 'own' ? { id, ts: Date.now() } : null)); if (!me) throw new Err('code', 403); if (b.check) return J({ ok: 1, n: me.n || '', ph: me.ph || '' });
      const ph = phone(b.ph), pw = String(b.pw || '').slice(0, 100); if (!ph) throw new Err('phone'); if (pw.length < 8) throw new Err('short'); if ((await db.all('st')).some((x) => x.id !== id && x.ph === ph)) throw new Err('dup');
      const pass = await mkPw(pw), { inv, ...m0 } = me; await db.put('st', { ...m0, n: S(b.n, 60) || me.n || 'Руководитель', ph, ...(id === 'own' ? {} : { acc: 1 }), u: Date.now() }); await db.kvSet('pw:' + id, pass); await db.kvDel(id === 'own' ? 'setup' : 'inv:' + id); await db.log(me.n || 'Руководитель', id === 'own' ? 'задал(а) пароль руководителя' : 'придумал(а) себе пароль'); return J({ token: await token(db, id, pass) });
    }
    if (p === '/login' && m === 'POST') {
      const b = await body(req, 2000), ph = phone(b.ph); if (!ph) throw new Err('phone'); if ((await db.lim('l' + (await ipk()), 20, 9e5)) || (await db.lim('lp' + ph, 8, 9e5))) throw new Err('many', 429);
      const s = (await db.all('st')).find((x) => x.ph === ph), h = s && (await db.kv('pw:' + s.id)), ok = await okPw(h || 'x:' + '0'.repeat(64), String(b.pw || '').slice(0, 100)); if (!s || !h || !ok) throw new Err('wrong', 401); if (s.off) throw new Err('off', 403); await db.unlim('lp' + ph); return J({ token: await token(db, s.id, h) });
    }
    if (!p.startsWith('/crm')) throw new Err('notfound', 404);

    /* CRM */
    const me = await who(req, db);
    if (p === '/crm/sync' && m === 'GET') {
      const since = N(Q('since'), 1e15), now = Date.now(), opt = jp(await db.kv('opt'), {}), docs = [], old = since && since < Math.max(CUT, me.rt || 0), rows = await db.since(since && !old ? since - 2000 : 0); // права поменялись: открытая страница получает всё заново, чужое с неё исчезает
      rows.forEach(([c, id, d]) => { if (d && sees(me, c, d, opt)) docs.push([c, id, view(me, c, d)]); else if (since && (boss(me) || !HID.includes(c))) docs.push([c, id, null]); });
      if (!since || now - (me.last || 0) > 3e5) await db.put('st', { ...me, last: now, u: me.u }, me.u); const r = { now, me: { ...me, last: now }, docs, today: day(now) };
      if (!since || +((await db.kv('cu')) || 0) > since - 2000) { r.cfg = jp(await db.kv('cfg')); r.opt = opt; } if (!since || Q('v')) r.views = await db.views(); return J(r);
    }
    if (p === '/crm/ops' && m === 'POST') { const b = await body(req); if (!Array.isArray(b.ops) || !b.ops.length || b.ops.length > 40) throw new Err('bad'); return J(await ops(db, env, me, b.ops)); }
    if (p === '/crm/photo' && m === 'POST') { if (await db.lim('ph' + me.id, 900, 36e5)) throw new Err('many', 429); const a = await req.arrayBuffer(), v = new Uint8Array(a); if (!a.byteLength || a.byteLength > 6e6) throw new Err('file', 413); const png = [0x89, 0x50, 0x4e, 0x47].every((x, i) => v[i] === x) && a.byteLength < 2e6; if (!png && (v[0] !== 0xff || v[1] !== 0xd8)) throw new Err('jpeg'); const k = crypto.randomUUID() + (png ? '.png' : '.jpg'); await env.PHOTOS.put(k, a, { httpMetadata: { contentType: png ? 'image/png' : 'image/jpeg' } }); /* PNG нужен логотипу: прозрачный фон */ return J({ key: k }); }
    if (p === '/crm/video' && m === 'GET') return J({ z: await space(db), all: VALL });
    if (p === '/crm/video' && m === 'POST') { const b = await body(req, 500), z = N(b.z, 1e12); if (await db.lim('vd' + me.id, 60, 36e5)) throw new Err('many', 429); if (!z || z > VMAX) throw new Err('vbig', 413); if ((await space(db)) + z > VALL) throw new Err('vfull', 409); const k = crypto.randomUUID() + '.mp4', q = await env.PHOTOS.createMultipartUpload(k, { httpMetadata: { contentType: 'video/mp4' } }); return J({ k, u: q.uploadId, part: VPART }); }
    if (p === '/crm/video/part' && m === 'POST') { // связь пропала: повторяется только эта часть
      const k = Q('k'), n = N(Q('n'), 40), z = +req.headers.get('Content-Length') || 0; if (!VKEY.test(k) || !n || !z || z > VPART) throw new Err('bad'); return J({ n, e: (await env.PHOTOS.resumeMultipartUpload(k, S(Q('u'), 2000)).uploadPart(n, req.body)).etag }); // тело уходит в хранилище потоком, сервер его не держит в памяти
    }
    if (p === '/crm/video/done' && m === 'POST') { const b = await body(req, 20000); if (!VKEY.test(b.k || '')) throw new Err('bad'); const o = await env.PHOTOS.resumeMultipartUpload(b.k, S(b.u, 2000)).complete(list(b.parts, 40, (x) => (x ? { partNumber: N(x.n, 40), etag: S(x.e, 200) } : null))); const hd = o.size > 12 && new Uint8Array(await (await env.PHOTOS.get(b.k, { range: { offset: 0, length: 12 } })).arrayBuffer()), mp4 = hd && String.fromCharCode(...hd.slice(4, 8)) === 'ftyp'; if (!mp4 || o.size > VMAX) { await env.PHOTOS.delete(b.k); throw new Err(mp4 ? 'vbig' : 'video', 413); } await db.kvSet('vd:' + b.k, o.size + ':' + Date.now()); return J({ k: b.k, z: o.size }); }
    if (p === '/crm/doc' && m === 'POST') { // договор, техпаспорт, фото документа: к объекту и (или) к заявке
      if (await db.lim('dc' + me.id, 200, 36e5)) throw new Err('many', 429); const ob = id_(Q('ob')), ld = id_(Q('ld')), ls = id_(Q('ls')), all1 = Q('all') === '1' && wide(me), o = ob && (await db.get('ob', ob)), l = ld && (await db.get('ld', ld)), u1 = ls && (await db.get('ls', ls)); if (!o && !l && !u1 && !all1) throw new Err('notfound', 404); if (!wide(me) && !(o && o.own === me.id) && !(l && l.own === me.id)) throw new Err('deny', 403);
      const z0 = +req.headers.get('Content-Length') || 0; if (z0 > DMAX) throw new Err('dbig', 413); const a = await req.arrayBuffer(), n = S(Q('n'), 120) || 'Документ', x = dext(new Uint8Array(a.slice(0, 8)), n); if (!a.byteLength || a.byteLength > DMAX) throw new Err('dbig', 413); if (!x) throw new Err('dtype');
      const L = await db.all('dc'); if (L.reduce((s, y) => s + (y.z || 0), 0) + a.byteLength > DALL) throw new Err('dfull', 409); if (L.filter((y) => (o && y.ob === ob) || (l && y.ld === ld) || (u1 && y.ls === ls) || (all1 && y.all)).length >= 60) throw new Err('dmany', 409);
      const k = 'doc/' + crypto.randomUUID() + '.' + x, d = { id: 'd' + Date.now().toString(36) + rnd(3), k, x, n, z: a.byteLength, ...(o ? { ob } : {}), ...(l ? { ld } : {}), ...(u1 ? { ls } : {}), ...(all1 ? { all: 1 } : {}), own: (l && l.own) || (o && o.own) || me.id, by: me.id, ts: Date.now(), u: Date.now() }; await env.PHOTOS.put(k, a, { httpMetadata: { contentType: DMIME[x] } }); await db.put('dc', d); const docs = [['dc', d.id, d]];
      for (const [c, y] of [['ld', l], ['ob', o]]) if (y) { const q = { ...y, u: Date.now() }; ev(q, me.id, 'doc', n); if (c === 'ob') q.h = q.h.slice(-120); if (await db.put(c, q, y.u)) docs.push([c, String(q.id), sees(me, c, q, {}) ? view(me, c, q) : null]); } await db.log(me.n, 'добавил(а) документ: ' + n + (o ? ', ' + oName(o) : l ? ', заявка № ' + l.no : u1 ? ', урок «' + u1.n + '»' : ', для всех')); return J({ ok: 1, id: d.id, docs });
    }
    if (p === '/crm/doc/link' && m === 'POST') { const b = await body(req, 300), d = await db.get('dc', id_(b.id) || '-'); if (!d) throw new Err('notfound', 404); if (!sees(me, 'dc', d, {})) throw new Err('deny', 403); const e = Date.now() + 6e5; return J({ u: `/d/${d.id}.${e}.${await mac(await secret(db), 'doc.' + d.id + '.' + e)}`, n: d.n }); }
    if (p === '/crm/password' && m === 'POST') { const b = await body(req, 2000), pw = String(b.pw || '').slice(0, 100); if (await db.lim('cp' + me.id, 8, 9e5)) throw new Err('many', 429); if (!(await okPw(await db.kv('pw:' + me.id), String(b.old || '').slice(0, 100)))) throw new Err('old'); if (pw.length < 8) throw new Err('short'); const h = await mkPw(pw); await db.kvSet('pw:' + me.id, h); return J({ ok: 1, token: await token(db, me.id, h) }); }
    if (p === '/crm/login' && m === 'POST') { const b = await body(req, 500), ph = phone(b.ph); if (!ph) throw new Err('phone'); if (!(await okPw(await db.kv('pw:' + me.id), String(b.pw || '').slice(0, 100)))) throw new Err('old'); if ((await db.all('st')).some((s) => s.id !== me.id && s.ph === ph)) throw new Err('dup'); const d = { ...me, ph, u: Date.now() }; await db.put('st', d); await db.kvSet('cu', String(d.u)); return J({ ok: 1, me: d }); }
    if (p === '/crm/access' && m === 'POST') { // новый пароль сотруднику: показываем один раз, в базе остаётся только хеш
      if (!boss(me)) throw new Err('deny', 403); const b = await body(req, 500), s = await db.get('st', S(b.id, 40)); if (!s || s.id === 'own') throw new Err('notfound', 404); const A = 'abcdefghkmnpqrstuvwxyz23456789', pw = [...crypto.getRandomValues(new Uint8Array(9))].map((x) => A[x % A.length]).join(''); await db.kvSet('pw:' + s.id, await mkPw(pw)); await db.kvDel('inv:' + s.id); const { inv, ...s0 } = s; await db.put('st', { ...s0, acc: 1, u: Date.now() }); await db.unlim('lp' + s.ph); await db.log(me.n, 'выдал(а) пароль: ' + s.n); return J({ ok: 1, pw });
    }
    if (p === '/crm/push') {
      if (m === 'GET') return J({ key: (await vapid(db)).pub }); const b = m === 'POST' ? await body(req, 3000) : { ep: Q('ep') }, id = 'p' + (await sha(S(b.ep, 600))).slice(0, 30); if (m === 'DELETE') { await db.del('ps', id); return J({ ok: 1 }); }
      if (b.test) { const r = await Promise.all((await db.all('ps')).filter((x) => x.st === me.id).map((x) => pushOne(db, x, { t: 'Адал CRM', b: 'Уведомления включены. Новая заявка придёт так же.', u: '#/today', g: 'test' }).catch(() => 0))); return J({ ok: 1, n: r.filter((x) => x >= 200 && x < 300).length }); }
      let e; try { e = new URL(b.ep); } catch (x) { throw new Err('bad'); } if (e.protocol !== 'https:' || !PHOST.test(e.hostname) || S(b.p, 120).length < 80 || S(b.a, 40).length < 16) throw new Err('bad'); await db.put('ps', { id, st: me.id, ep: S(b.ep, 600), p: S(b.p, 120), a: S(b.a, 40), ts: Date.now(), u: Date.now() }); return J({ ok: 1 });
    }
    if (p === '/crm/hits' && m === 'GET') { if (!wide(me)) throw new Err('deny', 403); return J({ hits: await db.hits(day(Date.now() - Math.min(400, N(Q('days'), 400) || 30) * 864e5)) }); }
    if (p === '/crm/log' && m === 'GET') { if (!boss(me)) throw new Err('deny', 403); return J({ log: await db.logs(200) }); }
    throw new Err('notfound', 404);
  } catch (e) { if (e instanceof Err) return J({ error: e.message, ...(e.x || {}) }, e.s); console.error(e && e.stack); return J({ error: 'server' }, 500); }
}

/* ---------- раз в 10 минут: напоминания ---------- */
export function dueMsg(M, t) { // объекты одного сотрудника: сколько просрочено и что ему написать
  const A = M.filter((o) => inUse(o, t)), L = A.filter((o) => stale(o, t)), N = A.filter((o) => soon(o, t)), msg = L.length || N.length ? { t: L.length ? 'Просрочена актуализация: ' + L.length : 'Пора проверить объекты: ' + N.length, b: [L.length ? 'Больше двух недель не проверяли: ' + L.slice(0, 3).map(oName).join('; ') : '', 'Спросите хозяев: ещё продаётся, цена та же?'].filter(Boolean).join('\n'), u: '#/actual', g: 'act' } : null;
  return { all: A.length, late: L.length, soon: N.length, msg };
}
export async function tickle(env, store, now = Date.now()) {
  const db = store || d1(env.DB), t = day(now), c = clock(now), hour = clock(now + 65 * 6e4), [tk, ld, ob, mg] = [await db.all('tk'), await db.all('ld'), await db.all('ob'), await db.all('mg')], lead = (id) => ld.find((x) => x.id === id), gName = (g) => g.n || phs(g.ph) || (g.wc ? 'код ' + g.wc : '№ ' + g.no), od = (id) => ob.find((x) => String(x.id) === String(id));
  const line = (x) => [x.tm, x.t === 'show' ? 'показ' : x.t === 'call' ? 'позвонить' : x.x || 'напоминание', x.t === 'show' && x.ob ? oName(od(x.ob)) : '', (lead(x.ld) || {}).n || '', x.mg && mg.some((g) => g.id === x.mg) ? 'ипотека: ' + gName(mg.find((g) => g.id === x.mg)) : ''].filter(Boolean).join(', ');
  for (const x of tk) if (!x.done && !x.rem && x.d === t && x.tm && x.tm >= c && x.tm <= hour && hour > c) { await db.put('tk', { ...x, rem: 1, u: Date.now() }, x.u); await notify(db, { t: x.t === 'show' ? 'Скоро показ' : 'Не забудьте', b: line(x), u: '#/calendar', g: x.id }, x.own || 'own', 1); }
  if (c >= '09:00' && c < '21:00') for (const l of ld) if (l.st === 'new' && !l.ta && !l.rem && now - l.ts > 20 * 6e4 && now - l.ts < 864e5) { await db.put('ld', { ...l, rem: 1, u: Date.now() }, l.u); await notify(db, { t: 'Заявка ждёт ответа', b: [nameC(l), 'уже ' + Math.round((now - l.ts) / 6e4) + ' мин'].filter(Boolean).join('\n'), u: '#/lead/' + l.id, g: 'l' + l.no }, l.own); }
  if (c >= '09:00' && c < '21:00') for (const g of mg) if (g.st === 'new' && !g.ta && !g.rem && now - g.ts > 20 * 6e4 && now - g.ts < 864e5) { await db.put('mg', { ...g, rem: 1, u: Date.now() }, g.u); await notify(db, { t: 'Заявка на ипотеку ждёт ответа', b: [gName(g), 'уже ' + Math.round((now - g.ts) / 6e4) + ' мин'].join('\n'), u: '#/loan/' + g.id, g: 'mg' + g.no }, 'own', 1); }
  if (c >= '09:00' && c < '10:00' && (await db.kv('morning')) !== t) { // план на день каждому своё
    await db.kvSet('morning', t); await db.sweep(); for (const r of await db.kvs('vd:')) if (now - +r.v.split(':')[1] > 2 * 864e5) { await env.PHOTOS.delete(r.k.slice(3)); await db.kvDel(r.k); } // видео загрузили, а объект так и не сохранили
    for (const y of await db.all('pk')) if (now - y.ts > 120 * 864e5) await db.del('pk', y.id); // старые подборки
    const nw = ld.filter((x) => x.st === 'new');
    for (const s of (await db.all('st')).filter((x) => !x.off)) { const T = tk.filter((x) => !x.done && x.d <= t && x.own === s.id).sort((a, b) => (a.d + (a.tm || '')).localeCompare(b.d + (b.tm || ''))), L = nw.filter((x) => s.id === 'own' || s.all || !x.own || x.own === s.id), Z = ld.filter((x) => x.own === s.id && ['work', 'show', 'dep'].includes(x.st) && !tk.some((y) => !y.done && y.ld === x.id) && now - Math.max(x.ts, ...(x.h || []).map((y) => y.t)) > 3 * 864e5); const E = ob.filter((x) => x.own === s.id && x.st === 'pause' && x.till && x.till <= t), G = s.id === 'own' ? mg.filter((g) => g.st === 'new') : [], Y = s.id === 'own' ? mg.filter((g) => MOPEN.includes(g.st)).flatMap((g) => (g.bs || []).filter((q) => q.st === 'ok' && q.e && q.e >= t && days(t, q.e) <= 7).map((q) => `${gName(g)}, ${q.b}, до ${q.e.slice(8)}.${q.e.slice(5, 7)}`)) : []; if (T.length || L.length || Z.length || E.length || G.length || Y.length) await notify(db, { t: 'План на сегодня', b: [E.length ? 'Пауза закончилась: ' + E.slice(0, 2).map(oName).join('; ') : '', L.length ? 'Новых заявок: ' + L.length : '', G.length ? 'Новых заявок на ипотеку: ' + G.length : '', Y.length ? 'Одобрение банка заканчивается: ' + Y.slice(0, 3).join('; ') : '', Z.length ? 'Давно не связывались: ' + Z.slice(0, 3).map(nameC).join(', ') + (Z.length > 3 ? ' и ещё ' + (Z.length - 3) : '') : '', ...T.slice(0, 5).map(line)].filter(Boolean).join('\n'), u: '#/today', g: 'day' }, s.id, 1); }
  }
  const wd = new Date(t + 'T00:00:00Z').getUTCDay(); if ((wd === 1 || wd === 5) && c >= '10:00' && c < '11:00' && (await db.kv('act')) !== t) { // понедельник и пятница: просроченные и те, у кого срок на этой неделе, а руководителю в пятницу итог
    await db.kvSet('act', t); const sum = [];
    for (const s of (await db.all('st')).filter((x) => !x.off)) { const q = dueMsg(ob.filter((o) => o.own === s.id), t); if (q.all) sum.push(`${s.n}: ${q.late ? `просрочено ${q.late} из ${q.all}` : `всё проверено, ${q.all}`}`); if (q.msg) await notify(db, q.msg, s.id, 1); }
    if (wd === 5 && sum.length > 1) await notify(db, { t: 'Актуализация по сотрудникам', b: sum.join('\n'), u: '#/actual', g: 'act2' }, 'own', 1);
  }
}
// один раз правим слова в готовых уроках: раздел теперь называется «Заявки», и каждый видит только своё
export async function words(db) {
  if (await db.kv('m:zayavki')) return; const R = [['«Клиенты»', '«Заявки»'], ['«Клиентах»', '«Заявках»'], ['1. Нажмите «Беру», чтобы коллеги видели, что клиентом занимаетесь вы.', '1. Откройте её: в списке только ваши заявки, чужих вы не видите. Заявки без ответственного раздаёт руководитель.'], ['Нажать «Беру» и сразу ответить в WhatsApp', 'Открыть её и сразу ответить в WhatsApp'], ['Договоритесь с коллегой, кто его ведёт.', 'Напишите руководителю: он решит, кто ведёт клиента.'], ['Договориться с коллегой, кто его ведёт', 'Написать руководителю']];
  for (const d of await db.all('ls')) { const a = JSON.stringify(d); let b = a; for (const [x, y] of R) b = b.split(JSON.stringify(x).slice(1, -1)).join(JSON.stringify(y).slice(1, -1)); if (b !== a) await db.put('ls', { ...JSON.parse(b), u: Date.now() }, d.u); }
  await db.kvSet('m:zayavki', '1');
}
const kzApp = { fetch: (req, env, ctx) => handle(req, env, ctx), scheduled: (e, env, ctx) => ctx.waitUntil(tickle(env).then(() => words(d1(env.DB)))) };
// прежняя версия привязала к серверу этот класс, без него Cloudflare не примет код. Больше ничего не делает
export class Signer { fetch() { return new Response('', { status: 410 }); } alarm() {} }

const KZ_SITE = "adal-api";
const KZ_TABLES = /ad_(docs|log)/;
/* ===== Заявки хранятся в Казахстане (Hoster.kz). Модуль один для всех сайтов. ===== */
const KZ_URL = "https://zayavki.sitemakerkz.com/db.php";
const KZ_T = "kz_st_" + KZ_SITE.replace(/\W/g, "_"); // база бывает общая на несколько сайтов
const kzHex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const kzSha = async (t) => kzHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)));
let kzS = null, kzAt = 0;
async function kzState(db, fresh) {
  if (!fresh && kzS && Date.now() - kzAt < (kzS.on === "1" ? 60000 : 10000)) return kzS;
  try { const { results } = await db.prepare("SELECT k,v FROM " + KZ_T).all(); kzS = Object.fromEntries(results.map((r) => [r.k, r.v])); }
  catch (e) { if (!/no such table/i.test(String(e))) throw e; kzS = {}; }
  kzAt = Date.now(); return kzS;
}
async function kzSend(key, body) {
  let last;
  for (let i = 0; i < 2; i++) {
    let r; try { r = await fetch(KZ_URL, { method: "POST", headers: { "Content-Type": "application/json", "X-Site": KZ_SITE, "X-Key": key || "" }, body: JSON.stringify(body) }); }
    catch (e) { last = e; if (body.w) break; continue; } // запись не повторяем: могла пройти
    const j = await r.json().catch(() => ({}));
    if (r.ok) return j; last = new Error("KZ " + r.status + ": " + (j.error || "")); if (r.status < 500 || body.w) break;
  }
  throw last;
}
const kzArg = (v) => { if (v === undefined) throw new Error("D1_TYPE_ERROR: undefined"); if (v !== null && typeof v === "object") throw new Error("KZ: двоичные данные не поддерживаются"); return v; };
const kzRes = (x) => ({ success: true, results: x.r, meta: { changes: x.c, last_row_id: x.i, rows_read: 0, rows_written: x.c, duration: 0 } });
async function kzRun(key, list) { const w = list.some((q) => !/^\s*(SELECT|WITH)\b/i.test(q.s)); return (await kzSend(key, { q: list, w })).res.map(kzRes); }
class KzStmt {
  constructor(db, sql, args) { this.db = db; this.sql = sql; this.args = args || []; this.kz = KZ_TABLES.test(sql); }
  bind(...a) { return new KzStmt(this.db, this.sql, a); }
  native() { const s = this.db.prepare(this.sql); return this.args.length ? s.bind(...this.args) : s; }
  q() { return { s: this.sql, a: this.args.map(kzArg) }; }
  async go() { if (this.kz) { const st = await kzState(this.db); if (st.on === "1") return (await kzRun(st.key, [this.q()]))[0]; } return null; }
  async all() { return (await this.go()) || this.native().all(); }
  async run() { return (await this.go()) || this.native().run(); }
  async first(c) { const r = await this.go(); if (!r) return c === undefined ? this.native().first() : this.native().first(c); const x = r.results[0]; return x === undefined ? null : c === undefined ? x : x[c]; }
  async raw(o) { const r = await this.go(); if (!r) return this.native().raw(o); return r.results.map((x) => Object.values(x)); }
}
function kzDb(db) {
  return { prepare: (s) => new KzStmt(db, s), exec: (s) => db.exec(s), dump: () => db.dump(),
    async batch(list) {
      const st = list.some((s) => s.kz) ? await kzState(db) : {}; const far = st.on === "1" ? list.filter((s) => s.kz) : [];
      if (!far.length) return db.batch(list.map((s) => s.native()));
      const near = list.filter((s) => !s.kz), out = new Map();
      const a = await kzRun(st.key, far.map((s) => s.q())); far.forEach((s, i) => out.set(s, a[i]));
      if (near.length) { const b = await db.batch(near.map((s) => s.native())); near.forEach((s, i) => out.set(s, b[i])); }
      return list.map((s) => out.get(s));
    } };
}
const kzJ = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
async function kzRoute(req, db, env) {
  const p = new URL(req.url).pathname; if (!p.startsWith("/__kz/") || req.method !== "POST") return null;
  if (p === "/__kz/check") { const { h } = await req.json().catch(() => ({})); const st = await kzState(db, true); return kzJ({ mine: !!st.key && h === await kzSha(st.key) }); }
  if (p === "/__kz/docs" && typeof kzDocs === "function") return kzJ(await kzDocs(env.PHOTOS, db));
  if (p === "/__kz/move") { // перенос: безопасно повторять, ничего не удаляет
    let st = await kzState(db, true);
    if (!st.key) {
      await db.prepare("CREATE TABLE IF NOT EXISTS " + KZ_T + " (k TEXT PRIMARY KEY, v TEXT)").run();
      await db.prepare("INSERT OR IGNORE INTO " + KZ_T + "(k,v) VALUES('key',?)").bind(kzHex(crypto.getRandomValues(new Uint8Array(32)))).run(); st = await kzState(db, true);
    }
    if (st.on === "1" && st.done === "1") return kzJ({ ok: true, already: true });
    if (st.reg !== "1") { await kzSend("", { reg: st.key }); await db.prepare("INSERT OR REPLACE INTO " + KZ_T + "(k,v) VALUES('reg','1')").run(); }
    const { results: ms } = await db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_master WHERE sql IS NOT NULL ORDER BY type DESC").all();
    const tabs = ms.filter((m) => m.type === "table" && KZ_TABLES.test(m.name)); const rep = {};
    if (!tabs.length) return kzJ({ ok: false, error: "нет таблиц" }, 500);
    const copy = async () => {
      let same = true;
      for (const t of tabs) {
        const N = '"' + t.name + '"'; let from = 0, n = 0;
        for (;;) {
          const { results: rows } = await db.prepare("SELECT rowid AS __r, * FROM " + N + " WHERE rowid>? ORDER BY rowid LIMIT 200").bind(from).all(); if (!rows.length) break;
          from = rows[rows.length - 1].__r; const cols = Object.keys(rows[0]).filter((c) => c !== "__r");
          await kzRun(st.key, rows.map((r) => ({ s: "INSERT OR IGNORE INTO " + N + "(rowid," + cols.map((c) => '"' + c + '"').join(",") + ") VALUES(?" + ",?".repeat(cols.length) + ")", a: [r.__r, ...cols.map((c) => kzArg(r[c]))] })));
          const back = (await kzRun(st.key, [{ s: "SELECT rowid AS __r, * FROM " + N + " WHERE rowid>=? AND rowid<=? ORDER BY rowid", a: [rows[0].__r, from] }]))[0].results;
          const m = new Map(back.map((r) => [r.__r, r])); for (const r of rows) { n++; const y = m.get(r.__r); if (!y || cols.some((c) => y[c] !== r[c])) { same = false; rep.diff = (rep.diff || 0) + 1; } }
        }
        rep[t.name] = n;
      }
      return same;
    };
    if (st.on !== "1") {
      const S = (x) => x.replace(/^CREATE (UNIQUE )?(TABLE|INDEX) (?!IF NOT)/i, "CREATE $1$2 IF NOT EXISTS ");
      await kzRun(st.key, ms.filter((m) => KZ_TABLES.test(m.tbl_name) && /^(table|index)$/.test(m.type)).map((m) => ({ s: S(m.sql), a: [] })));
      if (!(await copy())) return kzJ({ ok: false, error: "не совпало", rep }, 500);
      await db.prepare("INSERT OR REPLACE INTO " + KZ_T + "(k,v) VALUES('on','1')").run(); await kzState(db, true);
      return kzJ({ ok: true, step: 1, rep });
    }
    // второй проход через минуту: то, что успело прийти в старую базу во время переключения
    await copy(); await db.prepare("INSERT OR REPLACE INTO " + KZ_T + "(k,v) VALUES('done','1')").run(); await kzState(db, true);
    return kzJ({ ok: true, step: 2, rep });
  }
  return null;
}
export default {
  ...kzApp,
  async fetch(req, env, ctx) { const db = env.DB; if (db) { const r = await kzRoute(req, db, env).catch((e) => kzJ({ ok: false, error: String(e && e.message || e).slice(0, 300) }, 500)); if (r) return r; } return kzApp.fetch(req, db ? new Proxy(env, { get: (t, k) => k === "DB" ? kzDb(db) : k === "PHOTOS" && typeof kzFiles === "function" ? kzFiles(t[k], db) : t[k] }) : env, ctx); },
  ...(kzApp.scheduled ? { async scheduled(e, env, ctx) { return kzApp.scheduled(e, env.DB ? new Proxy(env, { get: (t, k) => k === "DB" ? kzDb(env.DB) : k === "PHOTOS" && typeof kzFiles === "function" ? kzFiles(t[k], env.DB) : t[k] }) : env, ctx); } } : {}),
};

/* Документы CRM (ключи doc/…) лежат в Казахстане, рядом с базой. Фото и видео объектов остаются в R2: они и так открыты на сайте. */
const KZ_FILE = "https://zayavki.sitemakerkz.com/file.php";
const kzDoc = (k) => typeof k === "string" && k.startsWith("doc/");
async function kzFile(db, m, k, body, q) {
  const st = await kzState(db), h = { "X-Site": KZ_SITE, "X-Key": st.key || "" }; if (body) { h["Content-Type"] = "application/octet-stream"; h["X-Sha256"] = kzHex(await crypto.subtle.digest("SHA-256", body)); }
  const r = await fetch(KZ_FILE + "?k=" + encodeURIComponent(k) + (q || ""), { method: m, headers: h, body }); if (r.ok) return r; if (r.status === 404 && m === "GET") return null;
  throw new Error("KZ файл " + r.status + ": " + (await r.text()).slice(0, 200));
}
function kzFiles(r2, db) {
  const F = {
    put: async (k, v, o) => (kzDoc(k) ? void (await kzFile(db, "PUT", k, v)) : r2.put(k, v, o)),
    get: async (k, o) => (kzDoc(k) ? (await kzFile(db, "GET", k)) || r2.get(k) : o === undefined ? r2.get(k) : r2.get(k, o)), // чего ещё нет в Казахстане, берём из старой копии
    delete: async (k) => { if (kzDoc(k)) await kzFile(db, "DELETE", k); return r2.delete(k); },
  };
  return new Proxy(r2, { get: (t, n) => F[n] || (typeof t[n] === "function" ? t[n].bind(t) : t[n]) });
}
// перенос прежних документов: копируем и сверяем, ничего не удаляем, повторять безопасно
async function kzDocs(r2, db) {
  const rep = { r2: 0, same: 0, sent: 0, left: 0 }; let cursor, room = 6e7;
  do {
    const L = await r2.list({ prefix: "doc/", cursor }); cursor = L.truncated ? L.cursor : null;
    for (const x of L.objects) {
      rep.r2++; if (room < x.size) { rep.left++; continue; } const a = await (await r2.get(x.key)).arrayBuffer(); room -= a.byteLength; const h = kzHex(await crypto.subtle.digest("SHA-256", a));
      const stat = async () => { const r = await kzFile(db, "GET", x.key, undefined, "&stat=1"), j = r && (await r.json()); return !!j && j.n === a.byteLength && j.h === h; };
      if (!(await stat())) { await kzFile(db, "PUT", x.key, a); rep.sent++; } if (await stat()) rep.same++;
    }
  } while (cursor);
  return { ok: rep.r2 === rep.same, ...rep };
}
