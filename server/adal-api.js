// «Адал» (Атырау): сервер сайта и CRM, Cloudflare Worker.
// Привязки: DB (D1, общая база sites, таблицы ad_*), PHOTOS (R2, adal-photos), SIGN (Durable Object, класс Signer: ждёт подпись из eGov Mobile). Расписание: раз в 10 минут (напоминания о показах, утренний план).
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
const phf = (p) => String(p || '').replace(/^(\d)(\d{3})(\d{3})(\d{2})(\d{2})$/, '+$1 $2 $3 $4 $5');
const body = async (r, max = 400000) => { const t = await r.text(); if (t.length > max) throw new Err('big', 413); const d = jp(t || '{}'); if (!d || typeof d !== 'object') throw new Err('bad'); return d; };

/* ---------- справочники ---------- */
const OST = ['draft', 'check', 'on', 'dep', 'sold', 'pause', 'off'], KIND = ['flat', 'house', 'room', 'land', 'com', 'dacha'], DEAL = ['sale', 'rent', 'day'];
const STG = ['new', 'work', 'show', 'dep', 'won', 'lost'], OPEN = ['new', 'work', 'show', 'dep'], TYPE = ['buy', 'sell', 'rent', 'lease', 'ask'], SRC = ['site', 'insta', 'wa', 'gis', 'krisha', 'tiktok', 'ref', 'office', 'call', 'other'];
const TSK = ['show', 'call', 'doc', 'other'], LK = ['pick', 'sell', 'lease', 'show', 'price', 'ask', 'call', 'loan', 'new'], HIT = ['visit', 'ob', 'wa', 'call', 'map', 'st', 'vd', 'nb'];
const PAYS = ['cash', 'loan', 'otbasy'], CK = ['dep', 'docs', 'sign', 'money', 'reg', 'keys']; // чем платил покупатель и шаги сделки до ключей
const STN = { new: 'Новая', work: 'В работе', show: 'Показ', dep: 'Задаток', won: 'Сделка', lost: 'Отказ' }, OSN = { draft: 'в черновики', check: 'на проверку', on: 'на сайт', dep: 'в задаток', sold: 'в проданные', pause: 'на паузу', off: 'в архив' };
const DRE = /^20\d\d-[01]\d-[0-3]\d$/, TRE = /^[0-2]\d:[0-5]\d$/, KEY = /^[0-9a-f-]{36}\.(jpg|png)$/, VKEY = /^[0-9a-f-]{36}\.mp4$/, PIC = /^(g\/\d{1,4}\/[\w-]{1,20}\.webp|[0-9a-f-]{36}\.jpg)$/, MRE = /^20\d\d-[01]\d$/, REP = ['day', 'wd', 'week', 'month'], PAL = ['navy', 'teal', 'green', 'wine', 'graph'], IDR = /^[\w-]{1,40}$/, CODE = /^[a-z0-9]{1,14}$/;
const id_ = (v) => (IDR.test(String(v ?? '')) ? String(v) : ''), dt = (v) => (DRE.test(v || '') ? v : ''), one = (a) => (v) => (a.includes(v) ? v : ''), str = (n) => (v) => S(v, n), num = (hi, d) => (v) => N(v, hi, d), bit = (v) => (v ? 1 : 0);
const list = (a, max, f) => (Array.isArray(a) ? a.slice(0, max).map(f).filter((x) => x !== '' && x != null) : []);
const two = (n) => (o) => { const r = { ru: S(o && o.ru, n), kk: S(o && o.kk, n) }; if (!r.ru) delete r.ru; if (!r.kk) delete r.kk; return Object.keys(r).length ? r : ''; };
const url = (v) => { const u = S(v, 400); if (!u) return ''; try { const x = new URL(/^https?:/i.test(u) ? u : 'https://' + u); return /^https?:$/.test(x.protocol) && x.hostname.includes('.') ? x.href : ''; } catch (e) { return ''; } };
const obj = (f) => (v) => { if (!v || typeof v !== 'object') return ''; const o = {}; Object.keys(f).forEach((k) => { const x = f[k](v[k]); if (!nil(x)) o[k] = x; }); return Object.keys(o).length ? o : ''; };
const nil = (v) => v === '' || v == null || v === 0 || (Array.isArray(v) && !v.length);
// документы лежат отдельно от фото: по /p/ их не отдаём, открыть можно только из CRM по короткой ссылке
const DT = ['own', 'tp', 'dkp', 'rent', 'dep', 'id', 'sig', 'oth'], DMAX = 2.5e7, DALL = 3e9, DMIME = { pdf: 'application/pdf', jpg: 'image/jpeg', png: 'image/png', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
const dext = (v, n) => { const h = [...v.slice(0, 4)].map((x) => x.toString(16).padStart(2, '0')).join(''), e = (/\.(\w{3,4})$/.exec(n) || [])[1]; return h === '25504446' ? 'pdf' : h.startsWith('ffd8') ? 'jpg' : h === '89504e47' ? 'png' : h === '504b0304' && /^(docx|xlsx)$/i.test(e || '') ? e.toLowerCase() : h === 'd0cf11e0' && /^(doc|xls)$/i.test(e || '') ? e.toLowerCase() : ''; };
const PKC = /^[0-9a-f]{10}$/, VPART = 6e6, VMAX = 1.5e8, VALL = 5e9; // видео: частями по 6 МБ, одно до 150 МБ, все вместе до 5 ГБ
// какие поля можно записать в карточку и какого они вида
const F = {
  ob: { deal: one(DEAL), kind: one(KIND), rooms: num(50, 1), area: num(1e6, 1), kit: num(1e4, 1), land: num(1e6, 2), floor: num(200), floors: num(200), year: num(2100), price: num(1e12), cx: str(80), addr: two(160), dist: (v) => (CODE.test(v || '') ? v : ''), side: one(['eu', 'as']), at: (v) => (Array.isArray(v) && N(v[0], 9999) && N(v[1], 9999) ? [N(v[0], 9999), N(v[1], 9999)] : ''),
    cond: str(60), mat: str(40), ceil: num(20, 2), bath: str(40), furn: str(40), heat: str(40), has: (v) => list(v, 24, (x) => (CODE.test(x || '') ? x : '')), mort: bit, barg: bit, swap: bit, hot: bit, gar: num(1e9), util: str(40), perm: str(160), title: str(120), titlek: str(120), tx: two(5000), vid: url,
    ph: (v) => list(v, 40, (p) => (p && PIC.test(p.b || '') ? { b: p.b, t: PIC.test(p.t || '') ? p.t : p.b, w: N(p.w, 9999), h: N(p.h, 9999), ...(CODE.test(p.l || '') ? { l: p.l } : {}) } : null)), vd: (v) => list(v, 3, (p) => (p && VKEY.test(p.b || '') && PIC.test(p.t || '') ? { b: p.b, t: p.t, s: N(p.s, 3600), w: N(p.w, 9999), h: N(p.h, 9999), z: N(p.z, VMAX) } : null)), st: one(OST), why: str(160), till: dt, own: id_, pv: obj({ on: str(80), op: phone, net: num(1e12), com: str(80), key: str(120), note: str(2000) }) },
  ld: { n: str(80), ph: phone, ph2: phone, lang: one(['ru', 'kk']), t: one(TYPE), ob: id_, src: one(SRC), own: id_, st: one(STG), why: str(160), note: str(2000), sum: num(1e12), com: num(1e12), pay: one(PAYS), dd: dt, ck: (v) => list(v, 8, one(CK)), zd: obj({ s: num(1e12), d: dt, x: str(160) }), pc: num(100, 1), my: num(1e12), pd: dt, hot: bit, nb: id_, ask: obj({ d: dt, tm: (v) => (TRE.test(v || '') ? v : '') }), obs: (v) => list(v, 60, id_),
    want: obj({ t: one(['buy', 'rent']), day: bit, kind: (v) => list(v, 6, one(KIND)), rooms: (v) => list(v, 6, (x) => N(x, 9, 1)), min: num(1e12), max: num(1e12), area: num(1e5), side: one(['eu', 'as']), dist: (v) => list(v, 20, (x) => (CODE.test(x || '') ? x : '')), pay: one(PAYS), x: str(600) }) },
  tk: { t: one(TSK), x: str(300), d: dt, tm: (v) => (TRE.test(v || '') ? v : ''), ld: id_, ob: id_, own: id_, done: bit, res: str(600), hot: bit, rep: one(REP) }, // rep: повторяется каждый день, по будням, каждую неделю или месяц
  nt: { x: str(6000) }, // заметка дня в планере: своя у каждого, чужую не видит никто
  gl: { deals: num(999), com: num(1e12), shows: num(9999), calls: num(9999), leads: num(9999), obs: num(9999) }, // цели на месяц: сотрудника или всего центра (own: 'all')
  // web показывать на сайте, cen звонки на номер центра; ab о себе, sv услуги и цены, rev отзывы: это личная страница; pic фото, pb оно же крупно
  // pc: сколько процентов комиссии получает сотрудник, видит он сам и руководитель
  st: { n: str(60), nk: str(60), f: str(60), ph: phone, t: str(60), tk: str(60), pc: num(100, 1), off: bit, all: bit, chk: bit, web: bit, cen: bit, pic: (v) => (PIC.test(v || '') ? v : ''), pb: (v) => (PIC.test(v || '') ? v : ''), ab: two(1500), insta: (v) => nick(v),
    sv: (v) => list(v, 12, (x) => { const n = two(90)(x && x.n), p = two(50)(x && x.p); return n ? { n, ...(p ? { p } : {}) } : null; }), rev: (v) => revs(v) },
  dc: { n: str(120), t: one(DT) }, // документ к объекту или сделке: сам файл приходит через /crm/doc, здесь только название и вид
  // застройщик-партнёр и его жилой комплекс: на сайте это раздел «Новостройки». fl: самое дешёвое по числу комнат, площадь и цена «от»
  pt: { n: str(80), nk: str(80), tx: two(600), pic: (v) => (KEY.test(v || '') ? v : ''), st: one(['on', 'off']) },
  // pm и gr: разрешение на привлечение денег дольщиков и договор о гарантии, uk уполномоченная компания. Без них строящийся дом рекламировать нельзя (закон № 486-V, статья 23)
  nb: { n: str(80), pt: id_, uk: str(120), pm: obj({ n: str(60), d: dt }), gr: obj({ n: str(60), d: dt }), addr: two(160), q: num(4), y: num(2100), done: bit, inst: bit, mort: bit, cnt: num(9999), tx: two(5000), terms: two(600), st: one(['draft', 'on', 'off']), own: id_,
    fl: (v) => list(v, 12, (x) => { const r = N(x && x.r, 9, 1), a = N(x && x.a, 1e4, 2), p = N(x && x.p, 1e12); return r && (a || p) ? { r, ...(a ? { a } : {}), ...(p ? { p } : {}) } : null; }) },
  // урок для сотрудников: курс, текст, видео по ссылке, вопросы (первый ответ верный). lp: кто какой урок прошёл
  ls: { cr: str(80), n: str(120), x: str(20000), vid: url, go: (v) => (/^#\/[\w/]{1,30}$/.test(v || '') ? v : ''), no: num(999), st: one(['on', 'draft']), qz: (v) => list(v, 8, (q) => { const t = S(q && q.q, 300), a = list(q && q.a, 4, (x) => S(x, 200)); return t && a.length > 1 ? { q: t, a } : null; }) },
  lp: { ls: id_, ok: num(20), of: num(20) },
  sg: { n: str(120), st: one(['wait', 'off']) }, // договор на подпись: создаёт его /crm/sign, здесь только название и отмена
  pk: { ld: id_, obs: (v) => list(v, 20, id_), lang: one(['ru', 'kk']) }, // подборка: несколько объектов одному клиенту по одной ссылке, id это код в ссылке
  // отзыв клиента по ссылке: текст и оценку не правим, только показываем или скрываем. Перенесённый руками (man) можно исправить; old: оставлен, когда сотрудник работал в другом агентстве
  rv: { st: one(['new', 'on', 'off']), own: id_, n: str(60), t: str(1500), s: (v) => Math.round(N(v, 5)), d: (v) => (dt(v) && v <= day() ? v : ''), src: one(['gis', 'google', 'insta', 'wa', 'other']), old: bit, lang: one(['ru', 'kk']) },
};
for (const k of ['ph', 'at', 'dist', 'side']) F.nb[k] = F.ob[k]; F.ls.ph = F.ob.ph;
const MYPAGE = ['n', 'nk', 'f', 'pic', 'pb', 'ab', 'insta', 'sv', 'rev']; // что сотрудник меняет в своей карточке сам, остальное только руководитель
const revs = (v) => list(v, 30, (r) => (r && S(r.t, 900) ? { n: S(r.n, 60), d: dt(r.d), t: S(r.t, 900), s: S(r.s, 30) } : null));
const HRS = (h) => { const o = {}; for (let i = 1; i < 8; i++) { const x = h && h[i]; if (Array.isArray(x) && TRE.test(x[0] || '') && TRE.test(x[1] || '') && x[0] < x[1]) o[i] = [x[0], x[1]]; } return o; };
const nick = (v) => S(v, 80).replace(/^.*(instagram|tiktok)\.com\/@?/i, '').replace(/^@/, '').replace(/[/?].*$/, '').replace(/[^\w.]/g, '').slice(0, 40);
// реквизиты того, кто отвечает за персональные данные; resp на сайт не уходит
const LAW = obj({ n: str(120), id: (v) => { const d = S(v, 20).replace(/\D/g, ''); return d.length === 12 ? d : ''; }, addr: str(200), mail: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S(v, 80)) ? S(v, 80) : ''), resp: str(120) });
function cleanCfg(b) {
  const o = { phone: phone(b.phone), wa: phone(b.wa), insta: nick(b.insta), tiktok: nick(b.tiktok), gis: /^https:\/\/([\w-]+\.)*2gis\.\w+\//.test(S(b.gis, 300)) ? S(b.gis, 300) : '', addr: two(200)(b.addr), way: two(200)(b.way), h1: two(90)(b.h1), sub: two(280)(b.sub), at: F.ob.at(b.at), hrs: HRS(b.hrs), rate: S(b.rate, 5), raten: N(b.raten, 1e5), pal: one(PAL)(b.pal), logo: KEY.test(b.logo || '') ? b.logo : '', law: LAW(b.law) };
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
    async unlog(f) { for (const r of (await q('SELECT id,x FROM ad_log').all()).results || []) { const x = f(r.x); if (x !== r.x) await q('UPDATE ad_log SET x=? WHERE id=?', x, r.id).run(); } },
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
  const v = await vapid(db), u = new URL(sub.ep), h = b64(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64(enc.encode(JSON.stringify({ aud: u.origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://sitemakerkz.com/adal-atyrau/' })));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']), enc.encode(h));
  const r = await fetch(sub.ep, { method: 'POST', headers: { Authorization: `vapid t=${h}.${b64(sig)}, k=${v.pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high' }, body: await seal(sub, JSON.stringify(msg)) });
  if (r.status === 404 || r.status === 410) await db.del('ps', sub.id); return r.status;
}
async function tg(env, text) { if (!env.TG_TOKEN || !env.TG_CHAT) return; try { await fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: env.TG_CHAT, text: text.slice(0, 3500), disable_web_page_preview: true }) }); } catch (e) { /* бот молчит: заявка всё равно в CRM */ } }
// кому: ответственному и руководителю, ничьи заявки видят все
async function notify(db, msg, own, only) { try { const [subs, st] = [await db.all('ps'), await db.all('st')], to = new Set(st.filter((x) => !x.off && (only ? x.id === own : x.id === 'own' || !own || x.id === own || x.all)).map((x) => x.id)); return await Promise.all(subs.filter((x) => to.has(x.st)).slice(0, 40).map((x) => pushOne(db, x, msg).catch(() => 0))); } catch (e) { return []; } }

/* ---------- заявка с сайта ---------- */
const KN = { flat: 'квартира', house: 'дом', room: 'комната', land: 'участок', com: 'помещение', dacha: 'дача' };
const oName = (o) => (o ? [o.kind === 'flat' && o.rooms ? (o.rooms === 0.5 ? 'студия' : o.rooms + '-комн.') : KN[o.kind] || 'объект', o.cx || (o.addr || {}).ru || '', '№ ' + o.id].filter(Boolean).join(', ') : '');
const wName = (w) => (w ? [w.kind && w.kind[0] !== 'flat' && KN[w.kind[0]], w.rooms && w.rooms.map((r) => (r === 4 ? '4+' : r === 0.5 ? 'студия' : r)).join(', ') + ' комн.', w.max && 'до ' + (w.t === 'rent' ? String(w.max).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (w.day ? ' ₸ в сутки' : ' ₸ в месяц') : String(Math.round(w.max / 1e5) / 10).replace('.', ',') + ' млн'), w.day && !w.max && 'посуточно', w.x].filter(Boolean).join(', ') : '');
const WHAT = { pick: 'Ищет', rent: 'Хочет снять', sell: 'Хочет продать', lease: 'Хочет сдать', show: 'Хочет посмотреть', price: 'Спрашивает цену', ask: 'Вопрос', call: 'Просит перезвонить', loan: 'Про ипотеку', new: 'Новостройка' };
const zName = (z) => (z ? 'ЖК ' + z.n.replace(/^\s*жк\s+/i, '') : '');
const ev = (d, by, k, x) => { d.h = [...(d.h || []), { t: Date.now(), by, k, ...(x ? { x: S(x, 1500) } : {}) }].slice(-300); };
// повтор: открытая заявка с тем же телефоном и на той же стороне. Кто продаёт и сам ищет квартиру, у того две разные заявки, это не повтор
const side = (t) => (t === 'sell' || t === 'lease' ? 's' : t === 'ask' ? '' : 'b'), near = (a, b) => !side(a) || !side(b) || side(a) === side(b);
const twin = (a, b) => a.id !== b.id && [a.ph, a.ph2].some((p) => p && (p === b.ph || p === b.ph2)) && near(a.t, b.t);
const canIn = async (db, s) => s.id === 'own' || !!(await db.kv('pw:' + s.id)); // у сотрудника уже есть пароль, заявку он увидит
async function nextOwner(db, o, to) { // to: клиент пишет с личной страницы сотрудника
  if (to) return (await canIn(db, to)) ? to.id : 'own'; if (o && o.own) { const s = await db.get('st', o.own); if (s && !s.off) return (await canIn(db, s)) ? s.id : 'own'; }
  const opt = jp(await db.kv('opt'), {}); if (opt.mode === 'boss') return 'own'; if (opt.mode !== 'turn') return '';
  const L = []; for (const x of (await db.all('st')).sort((a, b) => a.ts - b.ts)) if (!x.off && (x.id !== 'own' || opt.me) && (await canIn(db, x))) L.push(x); if (!L.length) return 'own'; return L[(await db.inc('turn', 0)) % L.length].id;
}
async function newLead(db, env, ctx, b) {
  const ph = phone(b.ph); if (!ph) throw new Err('phone'); if (!DRE.test(b.cs || '')) throw new Err('consent'); const cs = { t: Date.now(), v: b.cs, l: b.lang === 'kk' ? 'kk' : 'ru', by: 'site' }, k = LK.includes(b.k) ? b.k : 'ask', z0 = b.nb ? await db.get('nb', S(b.nb, 12)) : null, z = z0 && z0.st === 'on' ? z0 : null, o = b.ob ? await db.get('ob', S(b.ob, 12)) : null, seen = o && (o.st === 'on' || o.st === 'dep') ? o : null, want = F.ld.want(b.want), ask = F.ld.ask(b.ask), x = S(b.x, 1000), n = S(b.n, 80), rent = seen && seen.deal !== 'sale', t0 = id_(b.to) && (await db.get('st', id_(b.to))), to = t0 && t0.web && !t0.off ? t0 : null;
  const say = [WHAT[k === 'pick' && want && want.t === 'rent' ? 'rent' : k], [seen ? oName(seen) : zName(z), wName(want), ask && ask.d ? ask.d.slice(8) + '.' + ask.d.slice(5, 7) + (ask.tm ? ' в ' + ask.tm : '') : '', x].filter(Boolean).join(', ')].filter(Boolean).join(': ') + (to ? '. Со страницы: ' + to.n : '');
  const own1 = k === 'sell' || k === 'lease', T = own1 ? k : k === 'ask' && !seen ? 'ask' : (want && want.t) || (rent ? 'rent' : 'buy'), his = (await db.all('ld')).filter((l) => OPEN.includes(l.st) && (l.ph === ph || l.ph2 === ph)), old = his.find((l) => near(l.t, T)); let d;
  if (old) { // человек уже есть: дописываем в его карточку, а не заводим вторую
    d = { ...old, cs, u: Date.now(), re: Date.now() }; if (n && !d.n) d.n = n; if (d.t === 'ask') d.t = T; if (seen) { d.obs = [...new Set([...(d.obs || []), ...(d.ob ? [d.ob] : []), String(seen.id)])].slice(-60); d.ob = String(seen.id); } if (z) d.nb = String(z.id); if (want && !d.want) d.want = want; if (ask) d.ask = ask; if (to && !d.own) d.own = await nextOwner(db, null, to); ev(d, 'site', 'again', say); await db.put('ld', d);
  } else {
    d = { id: 'l' + Date.now().toString(36) + rnd(3), no: await db.inc('seq:ld', 101), ts: Date.now(), u: Date.now(), k, st: 'new', ph, t: T, src: 'site', lang: b.lang === 'kk' ? 'kk' : 'ru', cs };
    if (n) d.n = n; if (seen) d.ob = String(seen.id); if (z) d.nb = String(z.id); if (want) d.want = want; if (ask) d.ask = ask; if (x) d.note = x; const r = S(b.ref, 20); if (SRC.includes(r)) d.ref = r; const own = (his.find((l) => l.own) || {}).own || (await nextOwner(db, own1 ? null : seen || z, to)); if (own) d.own = own; // у человека уже есть другая заявка: отвечает тот же сотрудник
    ev(d, 'site', 'new', say); await db.put('ld', d);
  }
  const msg = { t: old ? 'Клиент написал снова' : 'Новая заявка № ' + d.no, b: [d.n, phf(ph), say].filter(Boolean).join('\n'), u: '#/lead/' + d.id, g: 'l' + d.no }, go = Promise.all([notify(db, msg, d.own), tg(env, msg.t + '\n' + msg.b)]); if (ctx && ctx.waitUntil) ctx.waitUntil(go); else await go; return { ok: 1, no: d.no };
}

/* ---------- что видит сайт ---------- */
const PUB = ({ pv, oc, u, h, by, rem, why, till, ...o }) => o, LESS = ['id', 'st', 'kind', 'deal', 'title', 'titlek', 'rooms', 'area', 'floor', 'floors', 'cx', 'dist', 'side', 'at', 'sat'];
async function site(db, env = {}) {
  const [obs, st, cfg, rv, nb, pt] = await Promise.all([db.all('ob'), db.all('st'), db.kv('cfg'), db.all('rv'), db.all('nb'), db.all('pt')]), on = (x) => x.st === 'on', bare = ({ u, by, ts, st: s, ...x }) => x, cf = jp(cfg); if (cf && cf.law) { const { resp, ...l } = cf.law; cf.law = l; } obs.sort((a, b) => (b.pts || b.ts) - (a.pts || a.ts));
  return { objs: obs.filter((o) => o.st === 'on' || o.st === 'dep').slice(0, 1500).map(PUB), sold: obs.filter((o) => o.st === 'sold' && o.sat).sort((a, b) => b.sat - a.sat).slice(0, 12).map((o) => { const r = {}; LESS.forEach((k) => { if (o[k] != null) r[k] = o[k]; }); if ((o.ph || [])[0]) r.ph = [o.ph[0]]; return r; }), team: st.filter((x) => x.web && !x.off).sort((a, b) => a.ts - b.ts).map((x) => ({ id: x.id, n: x.n, nk: x.nk, f: x.f, t: x.t, tk: x.tk, ph: x.cen ? undefined : x.ph, pic: x.pic, pb: x.pb, ab: x.ab, insta: x.insta, sv: x.sv, rev: x.rev })), rv: rv.filter((x) => x.st === 'on').sort((a, b) => String(b.d || '').localeCompare(a.d || '') || b.ts - a.ts).slice(0, 200).map(({ id, n, t, s, d, own, src, old, lang }) => ({ id, n, t, s, d, own, src, old, lang })), nb: nb.filter(on).sort((a, b) => b.ts - a.ts).slice(0, 200).map(bare), pt: pt.filter(on).sort((a, b) => a.ts - b.ts).slice(0, 60).map(bare), cfg: cf, kz: env.PLACE === 'kz' ? 1 : 0 };
}

/* ---------- актуализация: раз в две недели каждый объект проверяют заново ---------- */
const DUE = 14, days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), ageD = (o, t) => days(day(o.cts || o.pts || o.ts), t), toSun = (t) => (7 - new Date(t + 'T00:00:00Z').getUTCDay()) % 7, inUse = (o, t) => o.st === 'on' || o.st === 'dep' || (o.st === 'pause' && (!o.till || o.till <= t)), stale = (o, t) => inUse(o, t) && ageD(o, t) >= DUE, soon = (o, t) => inUse(o, t) && !stale(o, t) && ageD(o, t) + toSun(t) >= DUE; // stale просрочен, soon срок до воскресенья

/* ---------- CRM: права ---------- */
const boss = (me) => me.id === 'own', wide = (me) => boss(me) || !!me.all;
const sees = (me, c, d, opt) => d.lk && !boss(me) ? false : c === 'nt' ? d.own === me.id : c === 'ob' || c === 'st' || c === 'nb' || c === 'pt' || (c === 'ls' && d.st === 'on') || (c === 'dc' && d.ls) || wide(me) || d.own === me.id || d.by === me.id || (c === 'ld' && !d.own && d.st === 'new' && opt.mode !== 'boss');
const view = (me, c, d) => { if (c === 'ob' && (d.pv || d.oc) && !wide(me) && d.own !== me.id) { const { pv, oc, ...o } = d; return o; } if (c === 'st' && !boss(me) && d.id !== me.id) { const { id, n, f, ph, t, off, ts, pic, web } = d; return { id, n, f, ph, t, off, ts, pic, web }; } if (c === 'sg' && !wide(me)) { const { ka, ...s } = d; return s; } if (c === 'ld' && !boss(me) && d.own !== me.id && (d.my || d.pc)) { const { my, pc, pd, ...l } = d; return l; } return d; }; // чужую долю видит только руководитель
const keys = (o) => { const s = new Set(); [...((o && o.ph) || []), ...((o && o.vd) || [])].forEach((p) => [p.b, p.t].forEach((k) => { if (KEY.test(k || '') || VKEY.test(k || '')) s.add(k); })); return s; };
const space = async (db) => (await db.all('ob')).reduce((n, o) => n + (o.vd || []).reduce((m, p) => m + (p.z || 0), 0), 0); // сколько места занимают видео

// когда повторить дело: после его дня и не раньше завтрашнего
const nextDay = (d, rep, rd) => {
  const now = day(), iso = (t) => new Date(t).toISOString().slice(0, 10), t = Date.parse(d + 'T00:00:00Z'), Y = +d.slice(0, 4), M = +d.slice(5, 7) - 1; let r = d;
  for (let i = 1; i < 4000; i++) { r = rep === 'month' ? iso(Date.UTC(Y, M + i, Math.min(rd || +d.slice(8), new Date(Date.UTC(Y, M + i + 1, 0)).getUTCDate()))) : iso(t + i * (rep === 'week' ? 7 : 1) * 864e5); if (r > now && !(rep === 'wd' && [0, 6].includes(new Date(r + 'T00:00:00Z').getUTCDay()))) break; }
  return r;
};

// персональные данные: удалить заявки со всем, что к ним приложено. Сделку закон велит хранить пять лет, заявку храним три года после последнего обращения
const YR = 365.25 * 864e5, KL = 3 * YR, KD = 5 * YR, lastOf = (l) => Math.max(l.ts || 0, l.re || 0, l.cts || 0, ...(l.h || []).map((y) => y.t)), kept = (l, now = Date.now()) => l.st === 'won' && now - (l.cts || l.ts) < KD;
async function purge(db, env, L, out = []) {
  const ids = new Set(L.map((l) => l.id)), del = async (c, id) => { await db.del(c, id); out.push([c, String(id), null]); }, W = new Set(L.flatMap((l) => [l.n, l.ph, phf(l.ph), l.ph2, phf(l.ph2)]).filter((x) => x && x.length > 2)); if (!ids.size) return out;
  for (const y of await db.all('sg')) if (ids.has(y.ld)) { await sgClean(env, db, y.id); await del('sg', y.id); }
  for (const y of await db.all('dc')) if (ids.has(y.ld)) { await env.PHOTOS.delete(y.k); W.add(y.n); await del('dc', y.id); }
  for (const c of ['tk', 'pk', 'rv']) for (const y of await db.all(c)) if (ids.has(y.ld)) await del(c, y.id);
  for (const l of await db.all('ld')) { if (ids.has(l.id)) { await del('ld', l.id); continue; } const T = (l.tw || []).filter((y) => !ids.has(y.id)); if (T.length !== (l.tw || []).length || ids.has(l.sl) || ids.has(l.bl)) { const z = { ...l, tw: T, u: Date.now() }; if (!T.length) delete z.tw; for (const k of ['sl', 'bl']) if (ids.has(z[k])) delete z[k]; await db.put('ld', z); out.push(['ld', z.id, z]); } }
  const A = [...W].sort((a, b) => b.length - a.length); await db.unlog((x) => A.reduce((s, w) => s.split(w).join('(удалено)'), x)); return out;
}

async function ops(db, env, me, L) {
  const out = [], opt = jp(await db.kv('opt'), {}); let cfg, stamp = Date.now();
  const tick = () => (stamp = Math.max(stamp + 1, Date.now())), touch = () => db.kvSet('cu', String(tick()));
  const save = async (c, d, was) => { d.u = tick(); if (!(await db.put(c, d, was))) throw new Err('late', 409); out.push([c, String(d.id), sees(me, c, d, opt) ? view(me, c, d) : null]); return d; };
  const active = async (id) => { const s = id && (await db.get('st', id)); return s && !s.off ? s.id : ''; };
  const deny = () => { throw new Err('deny', 403); }, dm = (d) => d.d.slice(8) + '.' + d.d.slice(5, 7) + (d.tm ? ' в ' + d.tm : '');
  const fill = (c, d, x, only) => { for (const k of Object.keys(x)) if (F[c][k] && (!only || only.includes(k))) { const v = F[c][k](x[k]); if (nil(v)) delete d[k]; else d[k] = v; } };

  async function setOb(d, was, x, ok, say) {
    if (was && !wide(me) && was.own !== me.id) deny(); fill('ob', d, x);
    const fresh = []; if ('vd' in x) { const had = (was && was.vd) || [], L = []; for (const p of d.vd || []) { const o = had.find((y) => y.b === p.b), k = !o && (await db.kv('vd:' + p.b)); if (o) L.push(o); else if (k) { L.push({ ...p, z: +k.split(':')[0] }); fresh.push(p.b); } } if (L.length) d.vd = L; else delete d.vd; } // берём только видео, которое пришло через /crm/video
    if ((d.st === 'on' || d.st === 'dep') && (d.deal || 'sale') === 'sale' && d.year > +day().slice(0, 4) && !d.perm) throw new Err('operm'); // дом ещё строится: без номера разрешения такую рекламу закон запрещает
    if (!was) d.id = await db.inc('seq:ob', 1); d.kind = d.kind || 'flat'; d.deal = d.deal || 'sale'; d.st = d.st || 'draft';
    if (!wide(me)) d.own = (was && was.own) || me.id; else if (!(await active(d.own))) d.own = me.id;
    const up = (o) => o && (o.st === 'on' || o.st === 'dep'); if (d.oc && was && (was.pv || {}).op !== (d.pv || {}).op) delete d.oc; if (up(d) && !up(was) && me.chk && !wide(me)) d.st = 'check'; // сотрудник «с проверкой»: сначала смотрит руководитель
    if (d.st !== 'pause') delete d.till; if (d.st !== 'pause' && d.st !== 'off') delete d.why; const back = was && up(d) && (was.st === 'pause' || was.st === 'off' || (was.st === 'sold' && d.deal !== 'sale')); // сданная квартира освободилась: в каталоге она снова новая
    if (up(d)) d.pts = back ? Date.now() : d.pts || Date.now(); if (up(d) || d.st === 'pause') if (!was || was.st !== d.st || ok || was.price !== d.price || was.till !== d.till) d.cts = Date.now(); // cts: когда объект последний раз проверяли
    say = S(say, 800); const til = d.till ? 'до ' + d.till.slice(8) + '.' + d.till.slice(5, 7) : ''; if (!was) ev(d, me.id, 'made'); else {
      if (was.st !== d.st || (was.till || '') !== (d.till || '')) ev(d, me.id, 'st', d.st + ': ' + [til, d.why, say].filter(Boolean).join('. ')); else if (ok) ev(d, me.id, 'ok', say); if ((was.price || 0) !== (d.price || 0)) ev(d, me.id, 'price', (was.price || 0) + '>' + (d.price || 0)); if (was.own !== d.own) { ev(d, me.id, 'own', d.own); for (const c2 of ['dc', 'sg']) for (const y of await db.all(c2)) if (y.ob === String(d.id) && !y.ld) await patch(c2, y.id, (w) => { w.own = d.own; }); }
    } if (d.h) d.h = d.h.slice(-120);
    if (d.st === 'sold') d.sat = d.sat || Date.now(); else delete d.sat;
    if (was && was.price && d.price && d.price !== was.price) { if (d.price < was.price) d.old = was.price; else delete d.old; } if (!d.price) delete d.old;
    await save('ob', d, was && was.u); if (was) { const keep = keys(d); for (const k of keys(was)) if (!keep.has(k)) await env.PHOTOS.delete(k); } for (const k of fresh) await db.kvDel('vd:' + k);
    const nm = oName(d); await db.log(me.n, !was ? 'добавил(а) объект: ' + nm : was.st !== d.st ? `перевёл(а) ${OSN[d.st]}: ${nm}` : was.price !== d.price ? 'изменил(а) цену: ' + nm : ok ? 'проверил(а) объект: ' + nm : fresh.length ? 'добавил(а) видео: ' + nm : 'изменил(а) объект: ' + nm);
    if (d.st === 'check' && !(was && was.st === 'check')) await notify(db, { t: 'Объект ждёт проверки', b: me.n + ': ' + nm, u: '#/object/' + d.id, g: 'o' + d.id }, 'own', 1);
    else if (!was && !boss(me)) await notify(db, { t: 'Новый объект', b: me.n + ' добавил(а): ' + nm + (up(d) ? '. Уже на сайте' : '. Пока черновик'), u: '#/object/' + d.id, g: 'o' + d.id }, 'own', 1); // руководитель видит всё, что добавляют сотрудники
  }
  // комментарий к объекту: пишут и видят все сотрудники, на сайт не попадает
  async function note(o, d, was) {
    if (o.op === 'unev') { const e = (d.h || []).find((y) => y.t === N(o.t, 1e15) && y.k === 'note'); if (!e) throw new Err('notfound', 404); if (!boss(me) && e.by !== me.id) deny(); d.h = d.h.filter((y) => y !== e); return save('ob', d, was.u); }
    const x = S(o.x, 800); if (!x) throw new Err('bad'); ev(d, me.id, 'note', x); d.h = d.h.slice(-120); await save('ob', d, was.u); if (d.own && d.own !== me.id) await notify(db, { t: 'Комментарий к объекту № ' + d.id, b: me.n + ': ' + x.slice(0, 200), u: '#/object/' + d.id, g: 'c' + d.id }, d.own, 1);
  }
  // открытые заявки с одним номером знают друг о друге, даже если их ведут разные сотрудники: tw это список [{id, no, own}]
  async function pair(d, open = OPEN.includes(d.st)) {
    const L = (await db.all('ld')).filter((l) => l.id !== d.id && OPEN.includes(l.st)), nm = Object.fromEntries((await db.all('st')).map((s) => [s.id, s.n])), at = (l) => ({ id: l.id, no: l.no, own: l.own || '' }), txt = (l) => `№ ${l.no}, ${nm[l.own] || 'никто не взял'}`, T = open ? L.filter((l) => twin(l, d)) : [], soft = (id, f) => patch('ld', id, f).catch(() => null), put = (z, W) => { if (JSON.stringify(W) === JSON.stringify(z.tw || [])) return false; if (W.length) z.tw = W; else delete z.tw; return true; }, fresh = [];
    for (const l of L) { const is = T.includes(l), had = (l.tw || []).some((y) => y.id === d.id); if (is && !had) fresh.push(l); if (is || had) await soft(l.id, (z) => { if (!put(z, [...(z.tw || []).filter((y) => y.id !== d.id), ...(is ? [at(d)] : [])])) return false; if (is && !had) ev(z, me.id, 'twin', txt(d)); }); }
    if (open || (d.tw || []).length) await soft(d.id, (z) => { const W = T.map(at); if (!put(z, W)) return false; fresh.forEach((l) => ev(z, me.id, 'twin', txt(l))); });
    if (fresh.length && !boss(me)) await notify(db, { t: 'Повтор заявки', b: [d.n || phf(d.ph), ...[...fresh, d].map(txt)].join('\n'), u: '#/lead/' + d.id, g: 'tw' + d.no }, 'own', 1);
  }
  async function setLd(d, was, x, id, dup) {
    fill('ld', d, x); if (!d.ph) throw new Err('phone');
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
    if (moved) for (const c2 of ['dc', 'sg']) for (const y of await db.all(c2)) if (y.ld === d.id && d.own) await patch(c2, y.id, (w) => { w.own = d.own; }); // документы идут за тем, кто ведёт
    if (d.pd && !(was && was.pd) && d.own && d.own !== me.id) await notify(db, { t: 'Комиссия выплачена', b: [d.my ? String(d.my).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸' : '', d.ob ? oName(await db.get('ob', d.ob)) : d.n].filter(Boolean).join('\n'), u: '#/money', g: 'pd' + d.id }, d.own, 1);
    await save('ld', d, was && was.u); if (!was) await db.log(me.n, 'завёл(а) заявку № ' + d.no); else if (was.st !== d.st) await db.log(me.n, `заявка № ${d.no}: ${STN[was.st]} → ${STN[d.st]}`);
    if (d.own && d.own !== me.id && (moved || !was)) await notify(db, { t: 'Вам передали заявку № ' + d.no, b: [d.n, phf(d.ph)].filter(Boolean).join('\n'), u: '#/lead/' + d.id, g: 'l' + d.no }, d.own, 1);
    if (OPEN.includes(d.st) ? !was || was.ph !== d.ph || was.ph2 !== d.ph2 || was.t !== d.t || !OPEN.includes(was.st) || (d.tw && moved) : d.tw) await pair(d);
  }
  const patch = async (c, id, f) => { for (let i = 0; ; i++) { const a = await db.get(c, id); if (!a) return null; const b = { ...a }; if (f(b) === false) return a; try { return await save(c, b, a.u); } catch (e) { if (e.message !== 'late' || i > 2) throw e; } } };
  // закрыть сделку одним действием: покупатель, квартира уходит в проданные, заявка хозяина закрывается сама
  async function deal(o, x, id) {
    if (!id && phone(x.ph)) { const q = (await db.all('ld')).find((l) => OPEN.includes(l.st) && twin(l, { id: '', ph: phone(x.ph), t: x.t || 'buy' })); if (q && sees(me, 'ld', q, opt)) id = q.id; else if (q) await patch('ld', q.id, (z) => ev(z, me.id, 'note', 'С этим клиентом закрыл(а) сделку ' + me.n)); } // покупатель уже есть в базе: вторую карточку не заводим
    const was = id ? await db.get('ld', id) : null, y = { st: 'won' }; if (id && !was) throw new Err('notfound', 404); if (was && !sees(me, 'ld', was, opt)) deny(); for (const k of ['n', 'ph', 'ob', 'sum', 'com', 'pay', 'dd', 'own', 'src', 't']) if (k in x) y[k] = x[k];
    const d = was ? { ...was } : { ts: Date.now(), by: me.id }; if (was && !was.own) d.own = me.id; await setLd(d, was, y, id); const b = d.ob ? await db.get('ob', d.ob) : null, nm = oName(b), nf = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸';
    if (b && o.sold && b.st !== 'sold') { await patch('ob', String(b.id), (q) => { q.st = 'sold'; q.sat = Date.now(); delete q.why; delete q.till; ev(q, me.id, 'st', 'sold: '); }); if (b.own && b.own !== me.id && b.own !== 'own') await notify(db, { t: b.deal === 'sale' ? 'Ваш объект продан' : 'Ваш объект сдан', b: me.n + ' закрыл(а) сделку: ' + nm, u: '#/object/' + b.id, g: 'o' + b.id }, b.own, 1); }
    const op = b && b.pv && b.pv.op, L = side(d.t) === 's' ? [] : (await db.all('ld')).filter((l) => l.id !== d.id && OPEN.includes(l.st) && side(l.t) === 's'), s = x.sl === '-' ? null : id_(x.sl) ? L.find((l) => l.id === x.sl && sees(me, 'ld', l, opt)) : L.find((l) => (op && l.ph === op) || (b && l.ob === String(b.id))); // продавца выбрали в окне или нашли по телефону хозяина
    if (s) { const z1 = await patch('ld', s.id, (z) => { z.st = 'won'; z.dd = d.dd; z.cts = d.cts; if (d.ob) z.ob = d.ob; z.own = z.own || (b && b.own) || d.own; z.bl = d.id; z.rk = z.rk || rnd(5); ev(z, me.id, 'st', 'won'); }); await patch('ld', d.id, (z) => { z.sl = s.id; }); if (z1.tw) await pair(z1, false); }
    await db.log(me.n, 'закрыл(а) сделку: ' + [d.n || phf(d.ph), nm, d.sum ? nf(d.sum) : ''].filter(Boolean).join(', ')); if (!boss(me)) await notify(db, { t: 'Сделка закрыта', b: [me.n + (nm ? ': ' + nm : ''), [d.sum ? nf(d.sum) : '', d.com ? 'комиссия ' + nf(d.com) : ''].filter(Boolean).join(', ')].filter(Boolean).join('\n'), u: '#/lead/' + d.id, g: 'l' + d.no }, 'own', 1);
  }
  // две заявки одного клиента становятся одной: история, показы и заметки вместе, номер остаётся у той, в которую объединяем
  async function join(d, x) {
    const z = await db.get('ld', id_(x.from) || '-'), idx = (s) => OPEN.indexOf(s); if (!z || z.id === d.id) throw new Err('notfound', 404); if (!wide(me) && !(d.own === me.id && z.own === me.id)) deny(); if (idx(d.st) < 0 || idx(z.st) < 0) throw new Err('bad');
    const q = { ...d }, uniq = (L) => [...new Set(L.filter(Boolean).map(String))], P = uniq([d.ph, d.ph2, z.ph, z.ph2]), O = uniq([...(d.obs || []), ...(z.obs || []), d.ob, z.ob]), K = uniq([...(d.ck || []), ...(z.ck || [])]);
    for (const k of ['n', 'lang', 'want', 'ask', 'ob', 'ref', 'pay', 'hot', 'rk']) if (nil(q[k]) && !nil(z[k])) q[k] = z[k]; if (q.t === 'ask') q.t = z.t; q.ph = P[0]; if (P[1]) q.ph2 = P[1]; if (O.length) q.obs = O.slice(-60); if (K.length) q.ck = K; if (z.note && z.note !== q.note) q.note = S([q.note, z.note].filter(Boolean).join('\n'), 2000);
    if (idx(z.st) > idx(q.st)) q.st = z.st; if (d.ta || z.ta) q.ta = Math.min(d.ta || z.ta, z.ta || d.ta); if (d.re || z.re) q.re = Math.max(d.re || 0, z.re || 0); q.own = (wide(me) && (await active(id_(x.own)))) || d.own || z.own || me.id; if (!q.own) delete q.own; delete q.tw;
    q.h = [...(d.h || []), ...(z.h || [])].filter((y) => y.k !== 'twin').sort((a, b) => a.t - b.t).slice(-299); ev(q, me.id, 'join', '№ ' + z.no); await save('ld', q, d.u);
    for (const c of ['tk', 'rv', 'dc', 'sg']) for (const y of await db.all(c)) if (y.ld === z.id) await patch(c, y.id, (w) => { w.ld = q.id; if (c === 'dc' || c === 'sg' || (c === 'tk' && !w.done)) w.own = q.own; }); for (const y of await db.all('pk')) if (y.ld === z.id) await patch('pk', y.id, (w) => { w.ld = q.id; }); await db.del('ld', z.id); out.push(['ld', z.id, null]); await pair(z, false); await pair(q);
    await db.log(me.n, `объединил(а) заявки № ${q.no} и № ${z.no}`); for (const s of uniq([d.own, z.own])) if (s !== me.id) await notify(db, { t: 'Заявки объединили', b: [`${q.n || phf(q.ph)}, № ${q.no}`, s === q.own ? 'Клиента ведёте вы' : 'Клиента ведёт ' + ((await db.get('st', q.own)) || {}).n].join('\n'), u: s === q.own ? '#/lead/' + q.id : '#/leads', g: 'l' + q.no }, s, 1);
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
    if (!wide(me)) d.own = (was && was.own) || me.id; else if (!(await active(d.own))) d.own = me.id;
    if (was && (was.d !== d.d || was.tm !== d.tm)) delete d.rem; if (d.done && !(was && was.done)) d.dts = Date.now(); if (!d.done) delete d.dts; if (d.t === 'show') delete d.rep; if (d.rep === 'month') { if (!was || was.d !== d.d || !d.rd) d.rd = +d.d.slice(8); } else delete d.rd;
    const { rep, rd } = d, again = rep && d.done && !(was && was.done); if (again) { delete d.rep; delete d.rd; } await save('tk', d, was && was.u);
    if (again) { const { x: tx, tm, ld, ob, hot } = d; await save('tk', JSON.parse(JSON.stringify({ id: 't' + Date.now().toString(36) + rnd(3), ts: Date.now(), by: d.by, own: d.own, t: d.t, x: tx, tm, ld, ob, hot, rep, rd, d: nextDay(d.d, rep, rd) }))); } // сделали: ставим следующее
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
    if (!was) d.id = await db.inc('seq:nb', 1);     await save('nb', d, was && was.u); if (was) { const keep = keys(d); for (const k of keys(was)) if (!keep.has(k)) await env.PHOTOS.delete(k); } await db.log(me.n, (!was ? 'добавил(а) новостройку: ' : was.st !== d.st ? (d.st === 'on' ? 'выложил(а) новостройку: ' : 'убрал(а) с сайта новостройку: ') : 'изменил(а) новостройку: ') + zName(d));
  }
  async function setPt(d, was, x) {
    if (!wide(me)) deny(); fill('pt', d, x); if (!d.n) throw new Err('pname'); if (!was) d.id = 'z' + Date.now().toString(36) + rnd(2); d.st = d.st || 'on'; await save('pt', d, was && was.u); if (was && was.pic && was.pic !== d.pic) await env.PHOTOS.delete(was.pic); await db.log(me.n, (was ? 'изменил(а) застройщика: ' : 'добавил(а) застройщика: ') + d.n);
  }
  // уроки: пишет руководитель или тот, кто «видит всё». Прошёл сотрудник весь курс: руководителю приходит уведомление
  async function setLs(d, was, x, quiet) {
    if (!wide(me)) deny(); fill('ls', d, x); if (!d.n) throw new Err('lname'); d.cr = d.cr || 'Уроки'; if (!was) d.id = 'u' + Date.now().toString(36) + rnd(3); d.st = d.st || 'on'; if (!d.no) d.no = Math.max(0, ...(await db.all('ls')).filter((y) => y.cr === d.cr && y.id !== d.id).map((y) => y.no || 0)) + 1; await save('ls', d, was && was.u); if (was) { const keep = keys(d); for (const k of keys(was)) if (!keep.has(k)) await env.PHOTOS.delete(k); }
    if (quiet) return; await db.log(me.n, (was ? 'изменил(а) урок: ' : 'добавил(а) урок: ') + d.n); if (d.st === 'on' && !(was && was.st === 'on')) await notify(db, { t: 'Новый урок', b: d.cr + ': ' + d.n, u: '#/lesson/' + d.id, g: 'ls' });
  }
  async function setLp(x) {
    const l = await db.get('ls', id_(x.ls) || '-'); if (!l || !sees(me, 'ls', l, opt)) throw new Err('notfound', 404); const id = me.id + '_' + l.id, was = await db.get('lp', id), d = was ? { ...was } : { id, own: me.id, ts: Date.now() }; fill('lp', d, was ? { ls: l.id } : { ...x, ls: l.id }); await save('lp', d, was && was.u); if (was || boss(me)) return;
    const L = (await db.all('ls')).filter((y) => y.cr === l.cr && y.st === 'on'), P = new Set((await db.all('lp')).filter((y) => y.own === me.id).map((y) => y.ls)); if (L.every((y) => P.has(y.id))) { await db.log(me.n, 'прошёл(а) курс: ' + l.cr); await notify(db, { t: 'Курс пройден', b: `${me.n}: ${l.cr}, ${L.length} из ${L.length}`, u: '#/learn', g: 'lp' + me.id }, 'own', 1); }
  }
  async function setSg(d, was, x) { if (!was || was.st === 'done') throw new Err('bad'); fill('sg', d, x); d.n = d.n || was.n; d.st = d.st || was.st; await save('sg', d, was.u); if (was.st !== d.st) await db.log(me.n, (d.st === 'off' ? 'отменил(а) подписание: ' : 'вернул(а) на подпись: ') + d.n); }
  const unsign = async (dc) => { for (const y of await db.all('sg')) if (y.dc === dc) { await sgClean(env, db, y.id); await db.del('sg', y.id); out.push(['sg', y.id, null]); } }; // документ удалили: подписывать больше нечего
  async function setDc(d, was, x) { if (!was) throw new Err('bad'); if (d.ls && !wide(me)) deny(); fill('dc', d, x); if (!d.n) d.n = was.n; if (!d.t) d.t = 'oth'; await save('dc', d, was.u); }
  async function setNt(x) { const q = dt(x.d); if (!q) throw new Err('bad'); const id = me.id + '_' + q, was = await db.get('nt', id), d = was ? { ...was } : { id, own: me.id, d: q, ts: Date.now() }; fill('nt', d, x); if (d.x) return save('nt', d, was && was.u); await db.del('nt', id); out.push(['nt', id, null]); }
  async function setGl(x) { // цели от руководителя сотрудник видит, но не меняет
    const m = MRE.test(x.m || '') ? x.m : ''; if (!m) throw new Err('bad'); const own = !wide(me) ? me.id : x.own === 'all' ? 'all' : (await active(x.own)) || me.id, id = own + '_' + m, was = await db.get('gl', id), nm = own === 'all' ? 'центр' : own === me.id ? 'себе' : ((await db.get('st', own)) || {}).n; if (was && was.by !== me.id && !wide(me)) deny();
    const d = { id, own, m, by: me.id, ts: was ? was.ts : Date.now() }; fill('gl', d, x); if (Object.keys(F.gl).some((k) => d[k])) await save('gl', d, was && was.u); else { await db.del('gl', id); out.push(['gl', id, null]); return; }
    if (own !== me.id) await db.log(me.n, `поставил(а) цели на ${m.slice(5)}.${m.slice(0, 4)}: ${nm}`); if (own !== me.id && own !== 'all') await notify(db, { t: 'Цели на месяц', b: me.n + ' поставил(а) вам цели. Они в планере, «Месяц»', u: '#/calendar', g: id }, own, 1);
  }
  async function setSt(d, was, x) {
    if (!boss(me) && !(was && was.id === me.id)) deny(); fill('st', d, x, boss(me) ? null : MYPAGE);
    if (!was) { d.id = 's' + rnd(4); if (!('web' in x)) d.web = 1; } if (d.id === 'own') { delete d.off; delete d.all; delete d.chk; } if (!d.n) throw new Err('name'); if (!d.ph) throw new Err('phone');
    if ((await db.all('st')).some((s) => s.id !== d.id && s.ph === d.ph)) throw new Err('dup');
    await save('st', d, was && was.u); if (was) for (const k of ['pic', 'pb']) if (KEY.test(was[k] || '') && was[k] !== d[k]) await env.PHOTOS.delete(was[k]);
    await touch(); const say = !was ? 'добавил(а) сотрудника ' + d.n : !!was.off !== !!d.off ? (d.off ? 'отключил(а) сотрудника ' : 'снова включил(а) сотрудника ') + d.n : ['ab', 'sv', 'rev', 'insta', 'pb'].some((k) => k in x) ? (was.id === me.id ? 'обновил(а) свою страницу' : 'обновил(а) страницу: ' + d.n) : 'изменил(а) карточку: ' + d.n, last = (await db.logs(1))[0]; if (!last || last.who !== me.n || last.x !== say || Date.now() - last.ts > 36e5) await db.log(me.n, say); // десять правок страницы подряд это одна строка журнала
  }
  const undoc = async (k, id, other) => { for (const y of await db.all('dc')) if (y[k] === id) { if (y[other]) await patch('dc', y.id, (w) => { delete w[k]; }); else { await env.PHOTOS.delete(y.k); await unsign(y.id); await db.del('dc', y.id); out.push(['dc', y.id, null]); } } }; // удалили объект: его документы тоже, но договор сделки остаётся у клиента
  async function drop(c, d, id) {
    if (c === 'st') {
      if (!boss(me) || id === 'own') deny(); for (const k of ['ob', 'ld', 'tk', 'dc', 'nb', 'sg']) for (const y of await db.all(k)) if (y.own === id) await save(k, { ...y, own: 'own' }, y.u); for (const k of ['nt', 'gl', 'lp']) for (const y of await db.all(k)) if (y.own === id) await db.del(k, y.id);
      for (const y of await db.all('ps')) if (y.st === id) await db.del('ps', y.id); for (const k of [d.pic, d.pb]) if (KEY.test(k || '')) await env.PHOTOS.delete(k); await db.kvDel('pw:' + id); await db.kvDel('inv:' + id); await db.log(me.n, 'удалил(а) сотрудника ' + d.n); await touch();
    } else if (c === 'ob') { if (!wide(me) && !(d.own === me.id && d.st === 'draft')) deny(); for (const k of keys(d)) await env.PHOTOS.delete(k); await undoc('ob', id, 'ld'); await db.log(me.n, 'удалил(а) объект: ' + oName(d)); }
    else if (c === 'nb') { if (!wide(me)) deny(); for (const k of keys(d)) await env.PHOTOS.delete(k); await db.log(me.n, 'удалил(а) новостройку: ' + zName(d)); }
    else if (c === 'pt') { if (!wide(me)) deny(); if ((await db.all('nb')).some((y) => y.pt === id)) throw new Err('used', 409); if (d.pic) await env.PHOTOS.delete(d.pic); await db.log(me.n, 'удалил(а) застройщика: ' + d.n); }
    else if (c === 'ls') { if (!wide(me)) deny(); for (const k of keys(d)) await env.PHOTOS.delete(k); await undoc('ls', id); for (const y of await db.all('lp')) if (y.ls === id) { await db.del('lp', y.id); out.push(['lp', y.id, null]); } await db.log(me.n, 'удалил(а) урок: ' + d.n); }
    else if (c === 'dc') { if (!wide(me) && !(d.by === me.id && Date.now() - d.ts < 864e5)) deny(); await env.PHOTOS.delete(d.k); await unsign(id); await db.log(me.n, 'удалил(а) документ: ' + d.n); }
    else if (c === 'sg') { if (!wide(me) && d.by !== me.id) deny(); await sgClean(env, db, id); await db.log(me.n, 'удалил(а) подписание: ' + d.n); } // сотрудник удаляет только своё и в первые сутки: загрузил не то
    else if (c === 'rv') { if (!boss(me) && !(d.man && d.by === me.id && d.st === 'new')) deny(); await db.log(me.n, 'удалил(а) отзыв: ' + (d.n || 'без имени')); }
    else if (c === 'ld') { if (!wide(me)) deny(); for (const y of await db.all('tk')) if (y.ld === id) { await db.del('tk', y.id); out.push(['tk', y.id, null]); } if (d.tw) await pair(d, false); await undoc('ld', id, 'ob'); await db.log(me.n, 'удалил(а) заявку № ' + d.no); }
    else if (!wide(me) && d.own !== me.id) deny();
    await db.del(c, id); out.push([c, id, null]);
  }
  // согласие: попросили ссылкой (ask), подписали на бумаге (doc) или ответили «согласен» в переписке (chat). У клиента лежит в cs, у хозяина объекта в oc
  async function setCs(c, d, was, o) {
    const how = one(['ask', 'doc', 'chat', 'yes', 'off'])(o.how), cs = { t: Date.now(), v: DRE.test(o.v || '') ? o.v : '', by: me.id, how };
    if (c === 'st') { if (d.id !== me.id || !['yes', 'off'].includes(how)) deny(); d.cs = cs; if (how === 'off') delete d.web; await save('st', d, was.u); await touch(); return db.log(me.n, how === 'off' ? 'согласился(ась) на обработку данных, но без страницы на сайте' : 'дал(а) согласие на обработку данных и показ на сайте'); }
    if (!['ask', 'doc', 'chat'].includes(how) || (c !== 'ld' && c !== 'ob') || (c === 'ob' && !wide(me) && d.own !== me.id)) deny(); const k = PKC.test(o.k || '') ? o.k : rnd(5);
    if (c === 'ob') { if (!(d.pv || {}).op) throw new Err('phone'); d.oc = how === 'ask' ? { ...(d.oc || {}), k: (d.oc || {}).k || k } : { ...(d.oc || {}), ...cs }; } else if (how === 'ask') { d.ak = d.ak || k; d.ta = d.ta || Date.now(); d.own = d.own || me.id; if (d.st === 'new') d.st = 'work'; } else d.cs = cs;
    ev(d, me.id, how === 'ask' ? 'csq' : 'cs', { doc: 'на бумаге', chat: 'в переписке' }[how] || ''); if (c === 'ob') d.h = d.h.slice(-120); return save(c, d, was.u);
  }
  async function lock(d, was, on) { // клиент спорит с тем, что о нём записано: пока разбираемся, карточку видит только руководитель
    if (!boss(me)) deny(); if (on) d.lk = 1; else delete d.lk; ev(d, me.id, 'lk', on ? 1 : 0); await save('ld', d, was.u); for (const c of ['dc', 'sg', 'tk']) for (const y of await db.all(c)) if (y.ld === d.id) await patch(c, y.id, (w) => { if (on) w.lk = 1; else delete w.lk; }); await db.log(me.n, (on ? 'закрыл(а) доступ к заявке № ' : 'открыл(а) доступ к заявке № ') + d.no);
  }
  let told; async function wipe(o) { // человек попросил удалить его данные: ищем по телефону везде
    if (!boss(me)) deny(); const p0 = phone(o.ph); if (!p0) throw new Err('phone'); const all1 = await db.all('ld'), P = new Set([p0]); for (let n = 0; n !== P.size; ) { n = P.size; for (const l of all1) if (P.has(l.ph) || P.has(l.ph2)) [l.ph, l.ph2].forEach((p) => p && P.add(p)); }
    const his = all1.filter((l) => P.has(l.ph) || P.has(l.ph2)), keep = his.filter((l) => kept(l)), go = his.filter((l) => !kept(l)), N1 = his.map((l) => l.n).filter((n) => n && n.length > 4), OB = (await db.all('ob')).filter((b) => b.pv && P.has(b.pv.op)); await purge(db, env, go, out);
    for (const b of OB) { for (const y of await db.all('dc')) if (y.ob === String(b.id) && !keep.some((l) => l.id === y.ld)) { await env.PHOTOS.delete(y.k); await unsign(y.id); await db.del('dc', y.id); out.push(['dc', y.id, null]); } if (b.pv.on && b.pv.on.length > 4) N1.push(b.pv.on); await patch('ob', String(b.id), (z) => { const { on, op, note: nt, ...pv } = z.pv; if (Object.keys(pv).length) z.pv = pv; else delete z.pv; delete z.oc; ev(z, me.id, 'cs0'); z.h = z.h.slice(-120); }); }
    const T = [...P].map((p) => p.slice(1)), left = []; for (const c of ['ob', 'tk', 'nt', 'ld']) for (const y of await db.all(c)) { const s = JSON.stringify(y), d = s.replace(/[\s()+-]/g, ''); if (!keep.some((l) => l.id === y.id) && (T.some((p) => d.includes(p)) || N1.some((n) => s.includes(n)))) left.push([c, String(y.id), y.own || '']); }
    told = { gone: go.map((l) => l.no), kept: keep.map((l) => ({ id: l.id, no: l.no, d: l.dd || day(l.cts || l.ts) })), obs: OB.map((b) => b.id), left: left.slice(0, 40) }; await db.log(me.n, `удалил(а) данные человека по его просьбе${go.length ? ': заявк' + (go.length > 1 ? 'и' : 'а') + ' № ' + go.map((l) => l.no).join(', ') : ''}${OB.length ? ', хозяин объекта № ' + OB.map((b) => b.id).join(', ') : ''}`);
  }
  async function run(o) {
    const c = o.c, id = S(o.id, 40), x = o.d && typeof o.d === 'object' ? o.d : {};
    if (o.op === 'cfg') { if (!boss(me)) deny(); const old = jp(await db.kv('cfg'), {}); cfg = cleanCfg(x); await db.kvSet('cfg', JSON.stringify(cfg)); if (KEY.test(old.logo || '') && old.logo !== cfg.logo) await env.PHOTOS.delete(old.logo); await touch(); return db.log(me.n, (old.pal || 'navy') !== (cfg.pal || 'navy') ? 'поменял(а) цвет сайта' : (old.logo || '') !== (cfg.logo || '') ? 'поменял(а) логотип' : 'изменил(а) контакты сайта'); }
    if (o.op === 'opt') { if (!boss(me)) deny(); if (['free', 'turn', 'boss'].includes(x.mode)) opt.mode = x.mode; if ('me' in x) opt.me = bit(x.me); if (x.steps) opt.steps = 1; await db.kvSet('opt', JSON.stringify(opt)); return touch(); }
    if (o.op === 'wipe') return wipe(o); if (!F[c] || (id && !IDR.test(id))) throw new Err('bad'); if (c === 'nt' || c === 'gl' || c === 'lp') { if (o.op !== 'set') throw new Err('bad'); return c === 'nt' ? setNt(x) : c === 'lp' ? setLp(x) : setGl(x); } if (o.op === 'deal') return deal(o, x, id); const was = id ? await db.get(c, id) : null; if (was && !sees(me, c, was, opt)) deny(); if (!was && o.op !== 'set') throw new Err('notfound', 404);
    const d = was ? { ...was } : { ts: Date.now(), by: me.id };
    if (o.op === 'set') return c === 'ob' ? setOb(d, was, x, o.ok, o.x) : c === 'ld' ? setLd(d, was, x, id, o.dup) : c === 'tk' ? setTk(d, was, x, id) : c === 'rv' ? setRv(d, was, x) : c === 'pk' ? setPk(d, was, x, id) : c === 'dc' ? setDc(d, was, x) : c === 'nb' ? setNb(d, was, x) : c === 'pt' ? setPt(d, was, x) : c === 'ls' ? setLs(d, was, x, o.quiet) : c === 'sg' ? setSg(d, was, x) : setSt(d, was, x);
    if (o.op === 'del') return drop(c, d, id); if (o.op === 'cs') return setCs(c, d, was, o); if (o.op === 'lock' && c === 'ld') return lock(d, was, o.on); if (c === 'ob' && (o.op === 'ev' || o.op === 'unev')) return note(o, d, was); if (c !== 'ld') throw new Err('bad'); if (o.op === 'join') return join(d, x);
    if (o.op === 'take') { if (d.own && d.own !== me.id) throw new Err('taken', 409); d.own = me.id; if (d.st === 'new') { d.st = 'work'; d.ta = d.ta || Date.now(); } ev(d, me.id, 'take'); await save('ld', d, was.u); if (d.tw) await pair(d); return db.log(me.n, 'взял(а) заявку № ' + d.no); }
    if (o.op === 'ev') { const k = one(['note', 'call', 'wa', 'sent', 'rvq'])(o.k) || 'note'; if (k === 'rvq') { d.rq = Date.now(); d.rk = d.rk || rnd(5); ev(d, me.id, 'rvq'); return save('ld', d, was.u); } if (k !== 'note') { d.ta = d.ta || Date.now(); d.own = d.own || me.id; if (d.st === 'new') d.st = 'work'; } if (k === 'sent' && o.ob) d.obs = [...new Set([...(d.obs || []), S(o.ob, 12)])]; ev(d, me.id, k, o.x); return save('ld', d, was.u); }
    throw new Err('bad');
  }
  for (const o of L) for (let i = 0; ; i++) { try { await run(o); break; } catch (e) { if (e.message !== 'late' || i > 2) throw e; } } // карточку успели поменять: читаем заново и повторяем
  return { ok: 1, docs: out, ...(cfg ? { cfg } : {}), ...(told ? { told } : {}), opt };
}

// видео отдаём кусками: плеер просит нужное место, а iPhone без этого не играет вовсе
async function film(req, env, k, m) {
  const h = { ...CORS, 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable' }, o = await env.PHOTOS.head(k), R = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('Range') || ''); if (!o) return new Response('not found', { status: 404, headers: CORS });
  if (!R || (!R[1] && !R[2])) return new Response(m === 'HEAD' ? null : (await env.PHOTOS.get(k)).body, { headers: { ...h, 'Content-Length': String(o.size) } });
  const a = R[1] ? +R[1] : Math.max(0, o.size - +R[2]), b = R[1] && R[2] ? Math.min(o.size - 1, +R[2]) : o.size - 1; if (a > b) return new Response(null, { status: 416, headers: { ...h, 'Content-Range': 'bytes */' + o.size } });
  return new Response(m === 'HEAD' ? null : (await env.PHOTOS.get(k, { range: { offset: a, length: b - a + 1 } })).body, { status: 206, headers: { ...h, 'Content-Range': `bytes ${a}-${b}/${o.size}`, 'Content-Length': String(b - a + 1) } });
}

/* ---------- договор онлайн: ЭЦП в eGov Mobile, подпись проверяет и хранит казахстанский сервис SIGEX ---------- */
// sg: { n, dc документ, ld, ob, own, by, kc ключ клиента, ka ключ центра, st: wait|done|off, sx номер в SIGEX, mute проба без уведомлений, a и c: { t когда, n кто, id подпись }, card подписанный PDF }
const SGMAX = 3.5e6, SURL = 'https://sitemakerkz.com/adal-atyrau/', js = (d) => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }), bin = (a) => ({ method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: a });
const toB64 = (u) => { if (u.toBase64) return u.toBase64(); let s = ''; for (let i = 0; i < u.length; i += 32766) s += btoa(String.fromCharCode(...u.subarray(i, i + 32766))); return s; }, unB64 = (s) => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); const x = atob(s), u = new Uint8Array(x.length); for (let i = 0; i < x.length; i++) u[i] = x.charCodeAt(i); return u; };
async function sx(env, path, o) { let r, j; try { r = await fetch((env.SIGEX || 'https://sigex.kz') + path, { ...o, signal: AbortSignal.timeout(60000) }); j = await r.json(); } catch (e) { throw new Err('sigex', 502); } if (!r.ok || j.message) { const e = new Err('sigex', 502); e.x = { say: S(j.message, 300) }; throw e; } return j; }
const sgKey = (id) => `doc/sg-${id}.json`, sgClean = async (env, db, id) => { for (const k of [sgKey(id), `doc/sg-${id}-a.p7s`, `doc/sg-${id}-c.p7s`]) await env.PHOTOS.delete(k); for (const s of ['a', 'c']) await db.kvDel(`op:${id}:${s}`); };
// «CN=ИВАНОВ ИВАН,GIVENNAME=ИВАНОВИЧ,O=ТОО Адал» это «Иванов Иван Иванович, ТОО Адал»
export const signer = (s) => { const g = (k) => ((new RegExp('(?:^|[,+/;]\\s*)' + k + '\\s*=\\s*([^,+/;]+)', 'i').exec(s || '') || [])[1] || '').trim().replace(/^"(.*)"$/, '$1'), n = [g('CN'), g('GIVENNAME') || g('G')].filter(Boolean).join(' ').toLowerCase().replace(/(^|[\s-])(\S)/g, (x, a, b) => a + b.toUpperCase()); return S([n, g('O')].filter(Boolean).join(', '), 160); };
// ждём человека в eGov Mobile: отдаём документ, когда приложение за ним придёт, потом забираем подпись. SIGEX ничего не хранит, поэтому запрос всё время открыт
export async function signJob(env, j, store) {
  const db = store || d1(env.DB), key = `op:${j.id}:${j.side}`, cur = async () => { const o = jp(await db.kv(key)); return o && o.op === j.op && Date.now() < o.exp - 2000 ? o : null; }, set = async (x) => { const o = await cur(); if (o) await db.kvSet(key, JSON.stringify({ ...o, ...x })); }, left = (o) => AbortSignal.timeout(Math.max(1000, Math.min(50000, o.exp - Date.now()))); let o, r = null, d = null;
  const f = await env.PHOTOS.get(sgKey(j.id)); if (!f) return set({ st: 'er' }); const file = await f.arrayBuffer();
  while (!r && (o = await cur())) try { r = await fetch(o.data, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: file, signal: left(o) }); } catch (e) { r = null; await new Promise((ok) => setTimeout(ok, 150)); } if (!r) return; if (!r.ok) return set({ st: 'er', er: S((await r.json().catch(() => ({}))).message, 300) }); await set({ st: 'open' });
  while (!d && (o = await cur())) try { const q = await fetch(o.sign, { signal: left(o) }); d = await q.json(); } catch (e) { d = null; await new Promise((ok) => setTimeout(ok, 150)); } if (!d) return; if (d.message) return set({ st: 'er', er: S(d.message, 300) }); const cms = d.status !== 'CANCELED' && (((d.documentsToSign || [])[0] || {}).document || {}).file; if (!cms || !cms.data) return set({ st: 'no' });
  await set({ st: 'got' }); try { await signSave(env, db, j.id, j.side, cms.data); await db.kvDel(key); } catch (e) { console.error(e && e.stack); await set({ st: 'er', er: (e.x && e.x.say) || '' }); }
}
async function signSave(env, db, id, side, cms) {
  let s = await db.get('sg', id); if (!s || s.st !== 'wait' || s[side]) return; const d = await db.get('dc', s.dc), f = d && (await env.PHOTOS.get(d.k)); if (!f) throw new Err('notfound', 404); const pdf = await f.arrayBuffer(); await env.PHOTOS.put(`doc/sg-${id}-${side}.p7s`, cms); let num = s.sx, sid;
  if (!num) { const q = await sx(env, '/api', js({ title: s.n.replace(/\.pdf$/i, '') + '.pdf', description: 'Центр недвижимости «Адал», Атырау', signType: 'cms', signature: cms, settings: { signaturesLimit: 2 } })); num = q.documentId; sid = q.signId; await sx(env, `/api/${num}/data`, bin(pdf)); } else { sid = (await sx(env, '/api/' + num, js({ signType: 'cms', signature: cms }))).signId; await sx(env, `/api/${num}/verify`, bin(pdf)); }
  const L = (await sx(env, '/api/' + num, {})).signatures || [], g = L.find((x) => x.signId === sid) || L[L.length - 1] || {}, who1 = signer(g.subject); let q; for (let i = 0; i < 5; i++) { s = await db.get('sg', id); if (!s || s[side]) return; q = { ...s, sx: num, [side]: { t: Date.now(), n: who1, id: sid }, u: Date.now() }; if (q.a && q.c) q.st = 'done'; if (await db.put('sg', q, s.u)) break; }
  const say = `${side === 'c' ? 'Клиент подписал' : 'Центр подписал'}: ${q.n}${who1 ? ', ' + who1 : ''}`; for (const c of ['ld', 'ob']) if (q[c]) { const l = await db.get(c, q[c]); if (l) { const w = { ...l, u: Date.now() }; ev(w, 'site', 'sgn', say); await db.put(c, w, l.u); } } if (q.st === 'done') await signCard(env, db, q, pdf).catch((e) => console.error(e && e.stack));
  if (!q.mute) await notify(db, { t: q.st === 'done' ? 'Договор подписан обеими сторонами' : side === 'c' ? 'Клиент подписал договор' : 'Договор подписан со стороны центра', b: [q.n, q.st === 'done' ? '' : side === 'c' ? 'Осталась подпись центра' : 'Осталась подпись клиента'].filter(Boolean).join('\n'), u: q.ld ? '#/lead/' + q.ld : q.ob ? '#/object/' + q.ob : '#/today', g: 'sg' + q.id }, q.own);
}
// карточка SIGEX: тот же договор, в нём видно, кто и когда подписал. Ложится рядом с документом
async function signCard(env, db, s, pdf) {
  const u = unB64((await sx(env, `/api/${s.sx}/buildDDC?fileName=dogovor.pdf&language=kk%2Fru&withLabelVerified=true&qrWithIDLink=true`, bin(pdf))).ddc || ''); if (!u.length) throw new Err('sigex', 502); const k = 'doc/' + crypto.randomUUID() + '.pdf', d = { id: 'd' + Date.now().toString(36) + rnd(3), k, x: 'pdf', n: S(s.n.replace(/\.pdf$/i, ''), 100) + ', подписан.pdf', t: 'sig', z: u.length, ...(s.ob ? { ob: s.ob } : {}), ...(s.ld ? { ld: s.ld } : {}), own: s.own, by: 'site', ts: Date.now(), u: Date.now() };
  await env.PHOTOS.put(k, u, { httpMetadata: { contentType: DMIME.pdf } }); await db.put('dc', d); for (let i = 0; i < 5; i++) { const w = await db.get('sg', s.id); if (!w || (await db.put('sg', { ...w, card: d.id, u: Date.now() }, w.u))) break; } return d;
}
export class Signer { constructor(ctx, env) { this.ctx = ctx; this.env = env; } async fetch(req) { await this.ctx.storage.put('job', await req.json()); await this.ctx.storage.setAlarm(Date.now()); return new Response('ok'); } async alarm() { const j = await this.ctx.storage.get('job'); if (!j) return; await this.ctx.storage.deleteAll(); await signJob(this.env, j); } } // работает до 15 минут, даже если телефон закрыл страницу

/* ---------- запросы ---------- */
export async function handle(req, env, ctx, store) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '') || '/', m = req.method, ip0 = req.headers.get('CF-Connecting-IP') || '0', Q = (k) => u.searchParams.get(k) || '', db = store || d1(env.DB); let ip1; const ipk = async () => ip1 || (ip1 = (await mac(await secret(db), day() + ip0)).slice(0, 20)); // от спама бережёт отпечаток IP: сам адрес не записываем, завтра отпечаток будет другим
  try {
    if (p.startsWith('/p/') && VKEY.test(p.slice(3)) && (m === 'GET' || m === 'HEAD')) return film(req, env, p.slice(3), m);
    if (p.startsWith('/p/') && m === 'GET') { const k = p.slice(3), o = KEY.test(k) ? await env.PHOTOS.get(k) : null; return o ? new Response(o.body, { headers: { ...CORS, 'Content-Type': k.endsWith('png') ? 'image/png' : 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } }) : new Response('not found', { status: 404, headers: CORS }); }
    if (p.startsWith('/d/') && m === 'GET') { // документ по короткой ссылке из CRM: живёт десять минут, подделать или подобрать нельзя
      const [id, exp, sig] = p.slice(3).split('.'); if (!id || !sig || !(+exp > Date.now()) || !same(sig, await mac(await secret(db), 'doc.' + id + '.' + exp))) return new Response('Ссылка устарела. Откройте документ из CRM ещё раз.', { status: 403, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      const d = await db.get('dc', id), o = d && (await env.PHOTOS.get(d.k)); if (!o) return new Response('not found', { status: 404 }); const show = ['pdf', 'jpg', 'png'].includes(d.x), nm = d.n + (new RegExp('\\.' + d.x + '$', 'i').test(d.n) ? '' : '.' + d.x);
      return new Response(o.body, { headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': DMIME[d.x], 'Content-Disposition': `${show ? 'inline' : 'attachment'}; filename="document.${d.x}"; filename*=UTF-8''${encodeURIComponent(nm)}`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' } });
    }
    /* сайт */
    if (p === '/data' && m === 'GET') return J(await site(db, env));
    if (p === '/hit' && m === 'POST') { const b = await body(req, 300); if (HIT.includes(b.k) && !(await db.lim('h' + (await ipk()), 400, 36e5))) await db.hit(b.k, id_(b.a).slice(0, 12)); return J({ ok: 1 }); }
    if (p === '/lead' && m === 'POST') { const b = await body(req, 8000); if (b.web) return J({ ok: 1, no: 0 }); if (!phone(b.ph)) throw new Err('phone'); if ((await db.lim('q' + (await ipk()), 15, 36e5)) || (await db.lim('qp' + phone(b.ph), 8, 36e5))) throw new Err('many', 429); return J(await newLead(db, env, ctx, b)); } // web: скрытое поле, его заполняют только роботы
    if (p === '/review' && (m === 'GET' || m === 'POST')) { // отзыв клиента: по личной ссылке после сделки (k) или по общей. На сайт попадает, когда его посмотрит руководитель
      const b = m === 'POST' ? await body(req, 9000) : { k: Q('k') }, k = /^[0-9a-f]{10}$/.test(b.k || '') ? b.k : ''; if (b.web) return J({ ok: 1 }); if (await db.lim('rv' + (await ipk()), 30, 36e5)) throw new Err('many', 429);
      const l = k ? (await db.all('ld')).find((x) => x.rk === k) : null, id = l ? 'r' + k : 'r' + Date.now().toString(36) + rnd(3), a = await db.get('st', (l && l.own) || id_(b.a) || '-'), who1 = a && a.web && !a.off ? a : null;
      if (m === 'GET') { if (!l) throw new Err('code', 404); return J({ n: (l.n || '').split(' ')[0], a: who1 ? who1.id : '', done: (await db.get('rv', id)) ? 1 : 0 }); }
      const t = S(b.t, 1500), s = Math.round(N(b.s, 5)), n = S(b.n, 60) || (l && l.n) || ''; if (!s) throw new Err('stars'); if (t.length < 3) throw new Err('text'); if (!DRE.test(b.cs || '')) throw new Err('consent'); const own = l ? l.own : who1 ? who1.id : '';
      await db.put('rv', { id, n, t, s, d: day(), lang: b.lang === 'kk' ? 'kk' : 'ru', st: 'new', cs: { t: Date.now(), v: b.cs, by: 'site' }, ...(own ? { own } : {}), ...(l ? { ld: l.id } : {}), ...(l && l.ob ? { ob: l.ob } : {}), ts: Date.now(), u: Date.now() }); if (l) { const q = { ...l, u: Date.now() }; ev(q, 'site', 'rv', s + ' из 5'); await db.put('ld', q, l.u); }
      const go = Promise.all([notify(db, { t: `Новый отзыв, ${s} из 5`, b: (n ? n + ': ' : '') + t.slice(0, 160), u: '#/reviews', g: id }, own || 'own'), tg(env, `Новый отзыв, ${s} из 5\n${n ? n + ': ' : ''}${t}`)]); if (ctx && ctx.waitUntil) ctx.waitUntil(go); else await go; return J({ ok: 1 });
    }
    if (p === '/agree' && (m === 'GET' || m === 'POST')) { // человек позвонил или пришёл: согласие даёт по ссылке из WhatsApp. Клиент лежит в ld, хозяин объекта в ob
      const b = m === 'POST' ? await body(req, 500) : { k: Q('k') }, k = PKC.test(b.k || '') ? b.k : ''; if (await db.lim('ag' + (await ipk()), 60, 36e5)) throw new Err('many', 429);
      const find = async () => { const l = k && (await db.all('ld')).find((x) => x.ak === k), o = k && !l && (await db.all('ob')).find((x) => x.oc && x.oc.k === k), r = l ? { c: 'ld', d: l, n: l.n, ph: l.ph, cs: l.cs } : o ? { c: 'ob', d: o, n: (o.pv || {}).on, ph: (o.pv || {}).op, cs: o.oc.t && o.oc } : null; if (!r) throw new Err('code', 404); return r; }; let r = await find();
      if (m === 'POST') {
        const n = S(b.n, 80), cs = { t: Date.now(), v: b.cs, l: b.lang === 'kk' ? 'kk' : 'ru', by: 'link' }; if (!n) throw new Err('who'); if (!DRE.test(b.cs || '')) throw new Err('consent');
        for (let i = 0; i < 4; i++) { const q = { ...r.d, u: Date.now() }; if (r.c === 'ld') { q.n = n; q.cs = cs; } else { q.pv = { ...q.pv, on: n }; const { how, ...oc } = q.oc; q.oc = { ...oc, ...cs }; } ev(q, 'site', 'cs', 'по ссылке'); if (r.c === 'ob') q.h = q.h.slice(-120); if (await db.put(r.c, q, r.d.u)) break; r = await find(); }
        r = await find(); const go = notify(db, { t: 'Согласие получено', b: n, u: (r.c === 'ld' ? '#/lead/' : '#/object/') + r.d.id, g: 'cs' + r.d.id }, r.d.own || 'own', 1); if (ctx && ctx.waitUntil) ctx.waitUntil(go); else await go;
      }
      return J({ n: r.n || '', ph: phf(r.ph).replace(/^(\+\d \d{3}) \d{3} \d{2}/, '$1 ••• ••'), done: r.cs ? r.cs.t : 0 });
    }
    if (p === '/pick' && (m === 'GET' || m === 'POST')) { // подборка глазами клиента: что открыл и что понравилось, видит его сотрудник
      const b = m === 'POST' ? await body(req, 500) : { k: Q('k') }, d = PKC.test(b.k || '') ? await db.get('pk', b.k) : null; if (!d) throw new Err('code', 404); if (await db.lim('pk' + (await ipk()), 200, 36e5)) throw new Err('many', 429);
      const l = d.ld ? await db.get('ld', d.ld) : null, a = await db.get('st', d.own), n = (l && l.n) || '', out = () => ({ n: n.split(' ')[0], a: a && a.web && !a.off ? a.id : '', obs: d.obs, like: d.like || [], no: d.no || [] }), put = async (k, x, msg) => { d.u = Date.now(); await db.put('pk', d); if (l) { const q = { ...l, u: Date.now() }; ev(q, 'site', k, x); await db.put('ld', q, l.u); } if (msg) { const go = notify(db, { t: msg, b: [n || (l && phf(l.ph)) || 'Подборка без клиента', x].filter(Boolean).join('\n'), u: l ? '#/lead/' + l.id : '#/objects', g: 'pk' + d.id }, (l && l.own) || d.own, 1); if (ctx && ctx.waitUntil) ctx.waitUntil(go); else await go; } };
      if (m === 'GET') { if (!Q('me') && Date.now() - (d.last || 0) > 18e5) { const first = !d.seen; d.seen = d.seen || Date.now(); d.last = Date.now(); d.cnt = (d.cnt || 0) + 1; if (first) await put('pko', '', 'Клиент открыл подборку'); else { d.u = Date.now(); await db.put('pk', d); } } return J(out()); } // me: ссылку проверяет сам сотрудник
      const i = id_(b.o), v = N(b.v, 2); if (!d.obs.includes(i)) throw new Err('bad'); const had = (d.like || []).includes(i) ? 1 : (d.no || []).includes(i) ? 2 : 0; if (had !== v) { d.like = (d.like || []).filter((x) => x !== i); d.no = (d.no || []).filter((x) => x !== i); if (v === 1) d.like.push(i); if (v === 2) d.no.push(i); for (const k of ['like', 'no']) if (!d[k].length) delete d[k]; const nm = oName(await db.get('ob', i)); if (v) await put(v === 1 ? 'pkl' : 'pkn', nm, v === 1 ? 'Клиенту понравилось' : ''); else { d.u = Date.now(); await db.put('pk', d); } } return J(out());
    }
    if (p === '/sign' && (m === 'GET' || m === 'POST')) { // страница подписи: ключ в ссылке свой у клиента и у центра
      const b = m === 'POST' ? await body(req, 500) : { k: Q('k') }, [i, key] = S(b.k, 60).split('-'), s = /^[0-9a-f]{12}$/.test(i || '') ? await db.get('sg', i) : null, side = s && key ? (same(key, s.kc) ? 'c' : same(key, s.ka) ? 'a' : '') : ''; if (await db.lim('sg' + (await ipk()), 3000, 36e5)) throw new Err('many', 429); if (!side) throw new Err('code', 404); const kk = `op:${s.id}:${side}`; let o = jp(await db.kv(kk)); if (o && (o.exp < Date.now() || s[side])) o = null;
      if (m === 'POST') { if (s.st !== 'wait' || s[side]) throw new Err('bad'); if (await db.lim('sgn' + (await ipk()), 40, 36e5)) throw new Err('many', 429); const q = await sx(env, '/api/egovQr', js({ description: `${s.n.replace(/\.pdf$/i, '').slice(0, 90)}. Центр недвижимости «Адал»`, whenDone: { backUrl: SURL + 'podpis/?k=' + b.k } })); o = { op: rnd(6), exp: +q.expireAt || Date.now() + 6e5, data: q.dataURL, sign: q.signURL, link: q.eGovMobileLaunchLink, biz: q.eGovBusinessLaunchLink, qr: q.qrCode, st: 'wait' }; await db.kvSet(kk, JSON.stringify(o)); if (side === 'c' && s.ld && DRE.test(b.cs || '')) { const l = await db.get('ld', s.ld); if (l && !l.cs) await db.put('ld', { ...l, cs: { t: Date.now(), v: b.cs, by: 'sign' }, u: Date.now() }, l.u); } const job = { id: s.id, side, op: o.op }; if (env.SIGN) await env.SIGN.get(env.SIGN.idFromName(s.id + side + o.op)).fetch('https://sign/', js(job)); else { const go = signJob(env, job, store); if (ctx && ctx.waitUntil) ctx.waitUntil(go); } }
      const url1 = async (x) => { const d = x && (await db.get('dc', x)), e = Date.now() + 6e5; return d ? `/d/${d.id}.${e}.${await mac(await secret(db), 'doc.' + d.id + '.' + e)}` : ''; }, by = (y) => (y ? { t: y.t, n: y.n } : null); return J({ n: s.n, side, st: s.st, a: by(s.a), c: by(s.c), doc: await url1(s.dc), card: await url1(s.card), op: o ? { st: o.st, er: o.er, link: o.link, biz: o.biz, exp: o.exp, ...(m === 'POST' || Q('q') ? { qr: o.qr } : {}) } : null });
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
      const since = N(Q('since'), 1e15), now = Date.now(), opt = jp(await db.kv('opt'), {}), docs = [], rows = await db.since(since ? since - 2000 : 0);
      rows.forEach(([c, id, d]) => { if (d && sees(me, c, d, opt)) docs.push([c, id, view(me, c, d)]); else if (since) docs.push([c, id, null]); });
      if (!since || now - (me.last || 0) > 3e5) await db.put('st', { ...me, last: now, u: me.u }, me.u); const r = { now, me: { ...me, last: now }, docs, today: day(now), kz: env.PLACE === 'kz' ? 1 : 0 };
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
      if (await db.lim('dc' + me.id, 200, 36e5)) throw new Err('many', 429); const ob = id_(Q('ob')), ld = id_(Q('ld')), ls = id_(Q('ls')), o = ob && (await db.get('ob', ob)), l = ld && (await db.get('ld', ld)), u1 = ls && (await db.get('ls', ls)); if (!o && !l && !u1) throw new Err('notfound', 404); if (!wide(me) && !(o && o.own === me.id) && !(l && l.own === me.id)) throw new Err('deny', 403);
      const z0 = +req.headers.get('Content-Length') || 0; if (z0 > DMAX) throw new Err('dbig', 413); const a = await req.arrayBuffer(), n = S(Q('n'), 120) || 'Документ', x = dext(new Uint8Array(a.slice(0, 8)), n); if (!a.byteLength || a.byteLength > DMAX) throw new Err('dbig', 413); if (!x) throw new Err('dtype');
      const L = await db.all('dc'); if (L.reduce((s, y) => s + (y.z || 0), 0) + a.byteLength > DALL) throw new Err('dfull', 409); if (L.filter((y) => (o && y.ob === ob) || (l && y.ld === ld) || (u1 && y.ls === ls)).length >= 60) throw new Err('dmany', 409);
      const k = 'doc/' + crypto.randomUUID() + '.' + x, d = { id: 'd' + Date.now().toString(36) + rnd(3), k, x, n, t: one(DT)(Q('t')) || 'oth', z: a.byteLength, ...(o ? { ob } : {}), ...(l ? { ld } : {}), ...(u1 ? { ls } : {}), own: (l && l.own) || (o && o.own) || me.id, by: me.id, ts: Date.now(), u: Date.now() }; await env.PHOTOS.put(k, a, { httpMetadata: { contentType: DMIME[x] } }); await db.put('dc', d); const docs = [['dc', d.id, d]];
      for (const [c, y] of [['ld', l], ['ob', o]]) if (y) { const q = { ...y, u: Date.now() }; ev(q, me.id, 'doc', d.t + ': ' + n); if (c === 'ob') q.h = q.h.slice(-120); if (await db.put(c, q, y.u)) docs.push([c, String(q.id), sees(me, c, q, {}) ? view(me, c, q) : null]); } await db.log(me.n, 'добавил(а) документ: ' + n + (o ? ', ' + oName(o) : l ? ', заявка № ' + l.no : u1 ? ', урок «' + u1.n + '»' : '')); return J({ ok: 1, id: d.id, docs });
    }
    if (p === '/crm/sign' && m === 'POST') { // отправить PDF на подпись обеим сторонам
      const b = await body(req, 300), d = await db.get('dc', id_(b.dc) || '-'); if (!d) throw new Err('notfound', 404); if (d.ls || !sees(me, 'dc', d, {})) throw new Err('deny', 403); if (d.x !== 'pdf') throw new Err('spdf'); if (d.z > SGMAX) throw new Err('sbig', 413); const old = (await db.all('sg')).find((y) => y.dc === d.id && y.st !== 'off'); if (old) return J({ ok: 1, id: old.id, docs: [['sg', old.id, view(me, 'sg', old)]] });
      const id = rnd(6), f = await env.PHOTOS.get(d.k), n = d.n.replace(/\.pdf$/i, ''); if (!f) throw new Err('notfound', 404); await env.PHOTOS.put(sgKey(id), JSON.stringify({ signMethod: 'CMS_SIGN_ONLY', version: 1, documentsToSign: [{ id: 1, nameRu: n, nameKz: n, nameEn: n, meta: [], document: { file: { mime: '@file/pdf', data: toB64(new Uint8Array(await f.arrayBuffer())) } } }] }));
      const s = { id, n, dc: d.id, ...(d.ld ? { ld: d.ld } : {}), ...(d.ob ? { ob: d.ob } : {}), own: d.own, by: me.id, kc: rnd(8), ka: rnd(8), st: 'wait', ts: Date.now(), u: Date.now() }; await db.put('sg', s); await db.log(me.n, 'отправил(а) на подпись: ' + n); if (!wide(me)) await notify(db, { t: 'Договор ждёт вашей подписи', b: me.n + ': ' + n, u: d.ld ? '#/lead/' + d.ld : '#/object/' + d.ob, g: 'sg' + id }, 'own', 1); return J({ ok: 1, id, docs: [['sg', id, view(me, 'sg', s)]] });
    }
    if (p === '/crm/sign/card' && m === 'POST') { const s = await db.get('sg', id_((await body(req, 300)).id) || '-'); if (!s || !sees(me, 'sg', s, {})) throw new Err('notfound', 404); if (s.st !== 'done') throw new Err('bad'); if (s.card && (await db.get('dc', s.card))) return J({ ok: 1, docs: [] }); const d = await db.get('dc', s.dc), f = d && (await env.PHOTOS.get(d.k)); if (!f) throw new Err('notfound', 404); const c = await signCard(env, db, s, await f.arrayBuffer()); return J({ ok: 1, docs: [['dc', c.id, c], ['sg', s.id, view(me, 'sg', await db.get('sg', s.id))]] }); }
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
  const db = store || d1(env.DB), t = day(now), c = clock(now), hour = clock(now + 65 * 6e4), [tk, ld, ob] = [await db.all('tk'), await db.all('ld'), await db.all('ob')], lead = (id) => ld.find((x) => x.id === id), od = (id) => ob.find((x) => String(x.id) === String(id));
  const line = (x) => [x.tm, x.t === 'show' ? 'показ' : x.t === 'call' ? 'позвонить' : x.x || 'напоминание', x.t === 'show' && x.ob ? oName(od(x.ob)) : '', (lead(x.ld) || {}).n || ''].filter(Boolean).join(', ');
  for (const x of tk) if (!x.done && !x.rem && x.d === t && x.tm && x.tm >= c && x.tm <= hour && hour > c) { await db.put('tk', { ...x, rem: 1, u: Date.now() }, x.u); await notify(db, { t: x.t === 'show' ? 'Скоро показ' : 'Не забудьте', b: line(x), u: '#/calendar', g: x.id }, x.own || 'own', 1); }
  if (c >= '09:00' && c < '21:00') for (const l of ld) if (l.st === 'new' && !l.ta && !l.rem && now - l.ts > 20 * 6e4 && now - l.ts < 864e5) { await db.put('ld', { ...l, rem: 1, u: Date.now() }, l.u); await notify(db, { t: 'Заявка ждёт ответа', b: [l.n, phf(l.ph), 'уже ' + Math.round((now - l.ts) / 6e4) + ' мин'].filter(Boolean).join('\n'), u: '#/lead/' + l.id, g: 'l' + l.no }, l.own); }
  if (c >= '09:00' && c < '10:00' && (await db.kv('morning')) !== t) { // план на день каждому своё
    await db.kvSet('morning', t); await db.sweep(); for (const r of await db.kvs('vd:')) if (now - +r.v.split(':')[1] > 2 * 864e5) { await env.PHOTOS.delete(r.k.slice(3)); await db.kvDel(r.k); } // видео загрузили, а объект так и не сохранили
    for (const y of await db.all('pk')) if (now - y.ts > 120 * 864e5) await db.del('pk', y.id); // старые подборки
    for (const r of await db.kvs('op:')) if ((jp(r.v) || {}).exp < now) await db.kvDel(r.k); // брошенные попытки подписать
    const old = ld.filter((l) => (l.st === 'won' ? !kept(l, now) : now - lastOf(l) > KL)); if (old.length) { await purge(db, env, old); await db.log('CRM', 'удалила данные, срок хранения которых вышел: заявок ' + old.length); }
    const nw = ld.filter((x) => x.st === 'new' && !old.includes(x));
    for (const s of (await db.all('st')).filter((x) => !x.off)) { const T = tk.filter((x) => !x.done && x.d <= t && x.own === s.id).sort((a, b) => (a.d + (a.tm || '')).localeCompare(b.d + (b.tm || ''))), L = nw.filter((x) => s.id === 'own' || s.all || !x.own || x.own === s.id), Z = ld.filter((x) => x.own === s.id && ['work', 'show', 'dep'].includes(x.st) && !tk.some((y) => !y.done && y.ld === x.id) && now - Math.max(x.ts, ...(x.h || []).map((y) => y.t)) > 3 * 864e5); const E = ob.filter((x) => x.own === s.id && x.st === 'pause' && x.till && x.till <= t); if (T.length || L.length || Z.length || E.length) await notify(db, { t: 'План на сегодня', b: [E.length ? 'Пауза закончилась: ' + E.slice(0, 2).map(oName).join('; ') : '', L.length ? 'Новых заявок: ' + L.length : '', Z.length ? 'Давно не связывались: ' + Z.slice(0, 3).map((x) => x.n || phf(x.ph)).join(', ') + (Z.length > 3 ? ' и ещё ' + (Z.length - 3) : '') : '', ...T.slice(0, 5).map(line)].filter(Boolean).join('\n'), u: '#/today', g: 'day' }, s.id, 1); }
  }
  const wd = new Date(t + 'T00:00:00Z').getUTCDay(); if ((wd === 1 || wd === 5) && c >= '10:00' && c < '11:00' && (await db.kv('act')) !== t) { // понедельник и пятница: просроченные и те, у кого срок на этой неделе, а руководителю в пятницу итог
    await db.kvSet('act', t); const sum = [];
    for (const s of (await db.all('st')).filter((x) => !x.off)) { const q = dueMsg(ob.filter((o) => o.own === s.id), t); if (q.all) sum.push(`${s.n}: ${q.late ? `просрочено ${q.late} из ${q.all}` : `всё проверено, ${q.all}`}`); if (q.msg) await notify(db, q.msg, s.id, 1); }
    if (wd === 5 && sum.length > 1) await notify(db, { t: 'Актуализация по сотрудникам', b: sum.join('\n'), u: '#/actual', g: 'act2' }, 'own', 1);
  }
}
export default { fetch: (req, env, ctx) => handle(req, env, ctx), scheduled: (e, env, ctx) => ctx.waitUntil(tickle(env)) };
