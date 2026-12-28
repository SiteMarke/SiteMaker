// Konys Invest (Тұздыбастау) — сервер сайта, CRM и личного кабинета. Cloudflare Worker.
// Привязки: DB (D1), PHOTOS (R2). Секреты по желанию: TG_TOKEN и TG_CHAT — уведомления в Telegram.
// Таблицы ki_* создаются сами при первом запросе. Если в ki_kv лежит setup, первый вход в CRM спросит этот одноразовый код: чужой не займёт место владельца. Этот же код работает в браузере в демо-режиме CRM (crm/core.js), там вместо D1 своё хранилище.
// Пароли: PBKDF2-SHA256, 100000 итераций, соль 16 байт. Входы сотрудников и покупателей раздельные.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', 'Access-Control-Max-Age': '86400' };
const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const rnd = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const S = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const N = (v, lo, hi, d = 0) => { const x = Number(String(v == null ? '' : v).replace(',', '.').replace(/[^\d.-]/g, '')); return Number.isFinite(x) ? +Math.min(hi, Math.max(lo, x)).toFixed(d) : 0; };
const day = (off = 0) => new Date(Date.now() + 5 * 36e5 - off * 864e5).toISOString().slice(0, 10);
const phone = (v) => { let d = S(v, 40).replace(/\D/g, ''); if (d.length === 10) d = '7' + d; if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); return d.length >= 11 && d.length <= 15 ? d : ''; };
const USE = ['lph', 'izh', 'sad', 'kh', 'com', 'prom', 'house'], PAY = ['cash', 'inst'], ST = ['booked', 'sold', 'hidden'], FLAGS = ['from', 'corner', 'line1', 'thru', 'closed', 'util', 'rail', 'water', 'apple', 'top', 'swap', 'opt'];
const STAGES = ['new', 'talk', 'show', 'book', 'docs', 'inst', 'done', 'lost'], TASKS = ['call', 'show', 'pay', 'doc', 'other'], SRC = ['site', 'insta', 'tiktok', 'wa', 'gis', 'ref', 'office', 'ad', 'other'];
const HITS = ['visit', 'wa', 'call', 'obj', 'map'], OHITS = ['obj', 'wa', 'call'], LKIND = ['pick', 'sell', 'show', 'calc'];
const IDRE = /^[A-Za-z0-9_-]{1,40}$/, KEYRE = /^[0-9a-f-]{36}\.jpg$/, FKRE = /^f-[0-9a-f-]{36}$/, DRE = /^20\d\d-[01]\d-[0-3]\d$/, TRE = /^[0-2]\d:[0-5]\d$/, PLRE = /^[a-z0-9_]{2,30}$/;
const FT = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/msword': 'doc', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx', 'application/vnd.ms-excel': 'xls', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx' };
async function pbk(pw, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, k, 256)); }
async function mac(sec, t) { const k = await crypto.subtle.importKey('raw', enc.encode(sec), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode(t))); }
const same = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const hashPw = async (pw) => { const s = rnd(16); return s + ':' + (await pbk(pw, s)); };
const checkPw = async (st, pw) => { if (!st) return false; const [s, h] = st.split(':'); return same(h, await pbk(pw, s)); };
const body = async (r, max = 900000) => { try { const t = await r.text(); if (t.length > max) return null; const d = JSON.parse(t || '{}'); return d && typeof d === 'object' ? d : {}; } catch (x) { return null; } };
const list = (a, max, f) => (Array.isArray(a) ? a.slice(0, max).map(f).filter((x) => x !== '' && x != null) : []);
const two = (o, n) => ({ kk: S(o && o.kk, n), ru: S(o && o.ru, n) });
const jp = (s) => { try { return JSON.parse(s); } catch (x) { return null; } };

/* ---------- хранилище D1 ---------- */
const DDL = ['CREATE TABLE IF NOT EXISTS ki_kv (k TEXT PRIMARY KEY, v TEXT)', 'CREATE TABLE IF NOT EXISTS ki_rl (k TEXT PRIMARY KEY, n INTEGER, t INTEGER)', 'CREATE TABLE IF NOT EXISTS ki_hits (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))', 'CREATE TABLE IF NOT EXISTS ki_oh (d TEXT, o TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, o, k))', 'CREATE TABLE IF NOT EXISTS ki_docs (c TEXT, id TEXT, v TEXT, u INTEGER, PRIMARY KEY (c, id))', 'CREATE INDEX IF NOT EXISTS ki_docs_u ON ki_docs (u)', 'CREATE TABLE IF NOT EXISTS ki_log (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, who TEXT, c TEXT, did TEXT, x TEXT)'];
let READY = false;
function d1(DB) {
  const q = (s, ...a) => DB.prepare(s).bind(...a);
  return {
    async init() { if (READY) return; await DB.batch(DDL.map((s) => DB.prepare(s))); READY = true; },
    async kv(k) { const r = await q('SELECT v FROM ki_kv WHERE k=?', k).first(); return r ? r.v : null; },
    kvSet: (k, v) => q('INSERT INTO ki_kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, v).run(),
    kvDel: (k) => q('DELETE FROM ki_kv WHERE k=?', k).run(),
    async get(c, id) { const r = await q('SELECT v FROM ki_docs WHERE c=? AND id=?', c, id).first(); const d = r && jp(r.v); return d && !d.del ? d : null; },
    put: (c, d) => q('INSERT INTO ki_docs(c,id,v,u) VALUES(?,?,?,?) ON CONFLICT(c,id) DO UPDATE SET v=excluded.v,u=excluded.u', c, d.id, JSON.stringify(d), d.u).run(),
    async all(since) { const r = await (since ? q('SELECT c,v FROM ki_docs WHERE u>?', since) : DB.prepare("SELECT c,v FROM ki_docs WHERE v NOT LIKE '{\"del\":1%'")).all(); return (r.results || []).map((x) => ({ c: x.c, d: jp(x.v) })).filter((x) => x.d); },
    async find(c, frag) { const r = await q('SELECT v FROM ki_docs WHERE c=? AND v LIKE ? LIMIT 200', c, '%' + frag + '%').all(); return (r.results || []).map((x) => jp(x.v)).filter((d) => d && !d.del); },
    async limited(key, max, ms) {
      const now = Date.now(), r = await q('SELECT n,t FROM ki_rl WHERE k=?', key).first();
      if (!r || now - r.t > ms) { await q('INSERT INTO ki_rl(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=1,t=excluded.t', key, now).run(); return false; }
      if (r.n >= max) return true; await q('UPDATE ki_rl SET n=n+1 WHERE k=?', key).run(); return false;
    },
    unlimit: (key) => q('DELETE FROM ki_rl WHERE k=?', key).run(),
    async hit(k, o) { const a = [q('INSERT INTO ki_hits(d,k,n) VALUES(?,?,1) ON CONFLICT(d,k) DO UPDATE SET n=n+1', day(), k)]; if (o) a.push(q('INSERT INTO ki_oh(d,o,k,n) VALUES(?,?,?,1) ON CONFLICT(d,o,k) DO UPDATE SET n=n+1', day(), o, k)); await DB.batch(a); },
    async hits(n) { return (await q('SELECT d,k,n FROM ki_hits WHERE d>=? ORDER BY d', day(n - 1)).all()).results || []; },
    async oh(n) { return (await q('SELECT o,k,SUM(n) AS n FROM ki_oh WHERE d>=? GROUP BY o,k', day(n - 1)).all()).results || []; },
    log: (who, c, id, x) => q('INSERT INTO ki_log(ts,who,c,did,x) VALUES(?,?,?,?,?)', Date.now(), who, c, id, S(x, 200)).run(),
    async logs(n) { return (await q('SELECT ts,who,c,did,x FROM ki_log ORDER BY id DESC LIMIT ?', n).all()).results || []; },
  };
}

/* ---------- участки, сёла, тексты: что можно сохранить ---------- */
const inBox = (p) => p[0] > 42.5 && p[0] < 44.5 && p[1] > 75.5 && p[1] < 78.8;
function cleanGeo(g) {
  if (!g || typeof g !== 'object') return null; const pt = (a) => (Array.isArray(a) ? [N(a[0], 0, 90, 6), N(a[1], 0, 180, 6)] : [0, 0]);
  if (Array.isArray(g.g)) { const r = g.g.slice(0, 60).map(pt).filter(inBox); if (r.length > 2) return { g: r }; }
  if (Array.isArray(g.p)) { const p = pt(g.p); if (inBox(p)) return { p }; } return null;
}
function cleanObj(b) {
  if (!b || typeof b !== 'object') return null;
  const id = S(b.id, 40); if (!IDRE.test(id) || !PLRE.test(b.pl || '')) return null;
  const o = { id, use: USE.includes(b.use) ? b.use : 'lph', pl: b.pl, a1: N(b.a1, 0, 1e6, 2) }; if (!o.a1) return null;
  const put = (k, v) => { if (v) o[k] = v; };
  const a2 = N(b.a2, 0, 1e6, 2); if (a2 > o.a1) o.a2 = a2;
  put('c', N(b.c, 0, 100000));
  ['p', 'p2', 'pp', 'pp2', 'old', 'cashp', 'dn', 'add'].forEach((k) => put(k, N(b[k], 0, 1e12)));
  if (o.p2 && !(o.p2 > o.p)) delete o.p2; if (o.pp2 && !(o.pp2 > o.pp)) delete o.pp2;
  put('dp', N(b.dp, 0, 100)); put('disc', N(b.disc, 0, 90)); put('area', N(b.area, 0, 1e5));
  if (PAY.includes(b.pay)) o.pay = b.pay;
  if (Array.isArray(b.m)) { const x = N(b.m[0], 1, 120), y = N(b.m[1], 1, 120); if (y) o.m = [Math.min(x || y, y), y]; }
  if (o.pay === 'inst') o.rate = b.rate === 0 || b.rate === 'fix' ? b.rate : 'ask';
  if (DRE.test(b.till || '')) o.till = b.till;
  if (b.next && DRE.test(b.next.from || '') && N(b.next.pp, 0, 1e12)) { o.next = { from: b.next.from, pp: N(b.next.pp, 0, 1e12) }; ['p', 'p2'].forEach((k) => { const v = N(b.next[k], 0, 1e12); if (v) o.next[k] = v; }); }
  if (ST.includes(b.st)) o.st = b.st; if (b.stBy && IDRE.test(b.stBy) && o.st) o.stBy = b.stBy;
  put('sz', S(b.sz, 40)); FLAGS.forEach((k) => { if (b[k]) o[k] = 1; });
  o.d = DRE.test(b.d || '') ? b.d : day();
  const v = list(b.v, 8, (x) => { const c = S(x, 40).replace(/[^A-Za-z0-9_-]/g, ''); return c.length > 4 ? c : ''; }); if (v.length) o.v = v;
  o.f = { kk: list(b.f && b.f.kk, 12, (x) => S(x, 200)), ru: list(b.f && b.f.ru, 12, (x) => S(x, 200)) };
  const tx = two(b.tx, 3000); if (tx.kk || tx.ru) o.tx = tx;
  const ph = list(b.ph, 20, (p) => (p && KEYRE.test(p.b || '') ? { b: p.b, t: KEYRE.test(p.t || '') ? p.t : p.b } : null)); if (ph.length) o.ph = ph;
  const geo = cleanGeo(b.geo); if (geo) o.geo = geo;
  const lots = list(b.lots, 600, (l) => (l && S(l.n, 12) ? { n: S(l.n, 12), a: N(l.a, 0, 1e5, 2), p: N(l.p, 0, 1e12), s: [0, 1, 2].includes(+l.s) ? +l.s : 0 } : null)); if (lots.length) { o.lots = lots; o.c = lots.filter((l) => !l.s).length; if (!o.c) delete o.c; }
  return o;
}
function cleanPlaces(b) {
  const o = {}; if (!b || typeof b !== 'object') return null;
  Object.keys(b).slice(0, 80).forEach((k) => {
    const x = b[k]; if (!PLRE.test(k) || !x || !(S(x.kk, 60) || S(x.ru, 60))) return;
    const p = { ...two(x, 60), d: ['t', 'i', 'a'].includes(x.d) ? x.d : 't' }; if (!p.kk) p.kk = p.ru; if (!p.ru) p.ru = p.kk;
    if (Array.isArray(x.pp)) { const a = N(x.pp[0], 0, 1000, 2), c = N(x.pp[1], 0, 1000, 2); if (a) p.pp = [a, Math.max(a, c)]; } if (p.pp && x.from) p.from = 1;
    const n = two(x.n, 80); if (n.kk || n.ru) p.n = n; const km = N(x.km, 0, 500); if (km) p.km = km;
    if (Array.isArray(x.pt)) { const q = [N(x.pt[0], 0, 90, 5), N(x.pt[1], 0, 180, 5)]; if (inBox(q)) p.pt = q; }
    o[k] = p;
  });
  return o;
}
function cleanCfg(b) {
  const o = {};
  ['phone', 'insta', 'tiktok', 'rating'].forEach((k) => { o[k] = S(b[k], 60); }); o.insta = o.insta.replace(/^@|\s/g, ''); o.tiktok = o.tiktok.replace(/^@|\s/g, '');
  o.wa = S(b.wa, 30).replace(/\D/g, '').slice(0, 15); o.gis = /^https:\/\/([\w-]+\.)*2gis\.\w+\//.test(S(b.gis, 300)) ? S(b.gis, 300) : '';
  o.lat = N(b.lat, 0, 90, 6); o.lon = N(b.lon, 0, 180, 6); o.addr = two(b.addr, 200); o.hours = two(b.hours, 120);
  ['rn', 'plots', 'fam'].forEach((k) => { o[k] = N(b[k], 0, 1e6); });
  ['phone', 'wa', 'insta', 'gis', 'rating', 'lat', 'lon', 'rn', 'plots', 'fam'].forEach((k) => { if (!o[k]) delete o[k]; }); if (!o.addr.kk && !o.addr.ru) delete o.addr; if (!o.hours.kk && !o.hours.ru) delete o.hours;
  if (Array.isArray(b.rv)) o.rv = list(b.rv, 30, (r) => (r && S(r.t, 1500) ? { l: r.l === 'ru' ? 'ru' : 'kk', d: DRE.test(r.d || '') ? r.d : day(), t: S(r.t, 1500) } : null));
  if (Array.isArray(b.faq)) o.faq = list(b.faq, 30, (f) => { const q = two(f && f.q, 300), a = two(f && f.a, 2000); return q.kk || q.ru ? { q, a } : null; });
  o.t = { kk: {}, ru: {} }; ['kk', 'ru'].forEach((l) => { const t = b.t && b.t[l]; if (t && typeof t === 'object') Object.keys(t).slice(0, 500).forEach((k) => { if (/^[a-z0-9_]{1,20}$/i.test(k) && S(t[k], 1500)) o.t[l][k] = S(t[k], 1500); }); });
  return o;
}
const r2keys = (objs) => { const s = new Set(); (objs || []).forEach((o) => (o.ph || []).forEach((p) => { [p.b, p.t].forEach((k) => { if (KEYRE.test(k || '')) s.add(k); }); })); return s; };

/* ---------- карточки CRM: какие поля и какого вида ---------- */
const id_ = (v) => (IDRE.test(v || '') ? v : ''), dt = (v) => (DRE.test(v || '') ? v : ''), one = (a) => (v) => (a.includes(v) ? v : ''), str = (n) => (v) => S(v, n), num = (hi, d) => (v) => N(v, 0, hi, d), bit = (v) => (v ? 1 : 0);
const F = {
  cl: { n: str(80), ph: phone, ph2: phone, lang: one(['kk', 'ru']), src: one(SRC), own: id_, note: str(2000), hot: bit, tags: (v) => list(v, 12, (x) => S(x, 30)), sel: (v) => list(v, 40, id_),
    want: (w) => { if (!w || typeof w !== 'object') return ''; const o = { use: list(w.use, 7, one(USE)), pl: list(w.pl, 30, (x) => (PLRE.test(x || '') ? x : '')), m: N(w.m, 0, 1e12), a1: N(w.a1, 0, 1e6, 1), a2: N(w.a2, 0, 1e6, 1), inst: w.inst ? 1 : 0 }; Object.keys(o).forEach((k) => { if (!o[k] || (Array.isArray(o[k]) && !o[k].length)) delete o[k]; }); return Object.keys(o).length ? o : ''; } },
  dl: { cl: id_, obj: id_, lot: str(12), stage: one(STAGES), price: num(1e12), pay: one(PAY), dn: num(1e12), m: num(120), add: num(1e12), start: dt, com: num(1e12), own: id_, src: one(SRC), lost: str(200), note: str(2000),
    sch: (v) => list(v, 130, (x) => (x && dt(x.d) && N(x.a, 0, 1e12) ? { d: x.d, a: N(x.a, 0, 1e12) } : null)), chk: (c) => { const o = {}; [1, 2, 3, 4, 5, 6].forEach((i) => { if (c && c[i]) o[i] = 1; }); return Object.keys(o).length ? o : ''; } },
  tk: { t: one(TASKS), x: str(300), d: dt, tm: (v) => (TRE.test(v || '') ? v : ''), cl: id_, dl: id_, obj: id_, own: id_, done: bit },
  pv: { on: str(80), op: phone, net: num(1e12), com: num(1e12), note: str(1000) },
  st: { n: str(60), ph: phone, role: one(['own', 'man']), pm: (p) => { const o = {}; ['all', 'obj', 'fin', 'site'].forEach((k) => { if (p && p[k]) o[k] = 1; }); return Object.keys(o).length ? o : ''; }, off: bit, col: num(7) },
};
const empty = (v) => v === '' || v == null || v === 0 || (Array.isArray(v) && !v.length);
const paid = (d) => (d.pays || []).reduce((s, p) => s + p.a, 0), total = (d) => (d.price || 0) + (d.pay === 'inst' ? d.add || 0 : 0);

/* ---------- входы ---------- */
async function secret(db) { let s = await db.kv('secret'); if (!s) { s = rnd(32); await db.kvSet('secret', s); } return s; }
async function token(db, kind, id, pass) { const p = [kind, id, pass.slice(0, 8), Date.now() + (kind === 's' ? 30 : 90) * 864e5].join('.'); return p + '.' + (await mac(await secret(db), p)); }
async function who(req, db, kind, key) {
  const t = (req.headers.get('Authorization') || '').replace(/^Bearer /, '').split('.'); if (t.length !== 5 || t[0] !== kind || !(+t[3] > Date.now())) return null;
  if (!same(t[4], await mac(await secret(db), t.slice(0, 4).join('.')))) return null; const p = await db.kv(key + t[1]); return p && p.slice(0, 8) === t[2] ? t[1] : null;
}
const tg = async (env, text) => { if (!env.TG_TOKEN || !env.TG_CHAT) return; try { await fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: env.TG_CHAT, text: text.slice(0, 3500), disable_web_page_preview: true }) }); } catch (e) {} };

/* ---------- участок на сайте следует за сделкой ---------- */
async function follow(db, d, was) {
  if (!d.obj && !(was && was.obj)) return false; const objs = jp((await db.kv('objs')) || 'null'); if (!Array.isArray(objs)) return false; let ch = false;
  const lvl = (s) => (s === 'book' || s === 'docs' ? 1 : s === 'inst' || s === 'done' ? 2 : 0);
  const mark = (oid, lot, v) => {
    const o = objs.find((x) => x.id === oid); if (!o) return;
    if (o.lots) { const l = lot && o.lots.find((x) => x.n === lot); if (l && l.s !== v) { l.s = v; ch = true; const c = o.lots.filter((x) => !x.s).length; if (c) { o.c = c; if (o.stBy === 'lots') { delete o.st; delete o.stBy; } } else { delete o.c; if (!o.st) { o.st = 'sold'; o.stBy = 'lots'; } } } return; }
    if ((o.c || 1) > 1) return; const st = v === 1 ? 'booked' : v === 2 ? 'sold' : '';
    if (st && o.st !== st && o.st !== 'hidden' && (!o.stBy || o.stBy === d.id)) { o.st = st; o.stBy = d.id; ch = true; } if (!st && o.stBy === d.id) { delete o.st; delete o.stBy; ch = true; }
  };
  if (was && was.obj && (was.obj !== d.obj || was.lot !== d.lot) && lvl(was.stage)) mark(was.obj, was.lot, 0);
  if (d.obj) mark(d.obj, d.lot, d.del ? 0 : lvl(d.stage)); if (ch) await db.kvSet('objs', JSON.stringify(objs)); return ch;
}

/* ---------- что видит покупатель ---------- */
const PHN = (p) => p.replace(/^(\d)(\d{3})(\d{3})(\d{2})(\d{2})$/, '+$1 $2 $3 $4 $5');
async function mine(db, ac) {
  const out = { ph: ac.id, n: ac.n || '', ok: ac.ok ? 1 : 0, fav: ac.fav || [], deals: [], shows: [], sel: [], man: null }; if (!ac.ok || !ac.cl) return out;
  const cl = await db.get('cl', ac.cl); if (!cl) return out; out.n = cl.n || out.n; out.sel = cl.sel || [];
  const [dl, tk] = [await db.find('dl', `"cl":"${ac.cl}"`), await db.find('tk', `"cl":"${ac.cl}"`)];
  out.deals = dl.filter((d) => d.cl === ac.cl && d.stage !== 'lost').sort((a, b) => b.ts - a.ts).map((d) => ({ id: d.id, obj: d.obj || '', lot: d.lot || '', stage: d.stage, price: d.price || 0, add: d.add || 0, pay: d.pay || '', dn: d.dn || 0, m: d.m || 0, start: d.start || '', sch: d.sch || [], pays: (d.pays || []).map((p) => ({ d: p.d, a: p.a, m: p.m })), chk: d.chk || {}, files: (d.files || []).filter((f) => f.v).map((f) => ({ k: f.k, n: f.n, s: f.s, t: f.t })) }));
  out.shows = tk.filter((t) => t.cl === ac.cl && t.t === 'show' && !t.done && t.d >= day()).sort((a, b) => (a.d + a.tm).localeCompare(b.d + b.tm)).map((t) => ({ d: t.d, tm: t.tm || '', obj: t.obj || '' }));
  const own = cl.own || (dl.find((d) => d.own) || {}).own, m = own && (await db.get('st', own)); if (m && !m.off) out.man = { n: m.n, ph: m.ph || '' }; return out;
}

/* ---------- запросы ---------- */
export async function handle(req, env, store) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '') || '/', m = req.method, ip = req.headers.get('CF-Connecting-IP') || '0', Q = (k) => u.searchParams.get(k) || '';
  try {
    if (p.startsWith('/p/') && m === 'GET') { const k = p.slice(3), o = KEYRE.test(k) ? await env.PHOTOS.get(k) : null; return o ? new Response(o.body, { headers: { ...CORS, 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } }) : new Response('not found', { status: 404, headers: CORS }); }
    const db0 = store || d1(env.DB); await db0.init(); const db = { ...db0, kvSet: async (k, v) => { await db0.kvSet(k, v); if (k === 'cfg' || k === 'places' || k === 'objs') await db0.kvSet('su', String(Date.now())); } }; const kj = async (k) => jp((await db.kv(k)) || 'null');
    const save = async (c, d) => { d.u = Date.now(); await db.put(c, d); return d; };
    const giveFile = async (d, k) => { const f = d && (d.files || []).find((x) => x.k === k), o = f && FKRE.test(k) ? await env.PHOTOS.get(k) : null; if (!o) return J({ error: 'notfound' }, 404); return new Response(o.body, { headers: { ...CORS, 'Content-Type': f.t, 'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(f.n)}`, 'Cache-Control': 'private, max-age=600', 'X-Content-Type-Options': 'nosniff' } }); };

    /* сайт */
    if (p === '/data' && m === 'GET') { const [cfg, places, objs] = await Promise.all([kj('cfg'), kj('places'), kj('objs')]); return J({ cfg, places, objs: objs ? objs.filter((o) => o.st !== 'hidden').map(({ stBy, ...o }) => o) : null }); }
    if (p === '/hit' && m === 'POST') { const b = (await body(req, 300)) || {}; if (HITS.includes(b.k) && !(await db.limited('h' + ip, 300, 36e5))) await db.hit(b.k, OHITS.includes(b.k) && IDRE.test(b.o || '') ? b.o : ''); return J({ ok: 1 }); }
    if (p === '/lead' && m === 'POST') {
      const b = await body(req, 6000); if (!b || !LKIND.includes(b.kind)) return J({ error: 'bad' }, 400);
      const ph = phone(b.phone), msg = S(b.msg, 1500), nm = S(b.name, 80); if (!ph && !msg) return J({ error: 'bad' }, 400); if (await db.limited('q' + ip, 12, 36e5)) return J({ error: 'many' }, 429);
      return J(await newLead(db, env, save, { kind: b.kind, ph, nm, msg, obj: id_(b.obj), lang: b.lang === 'ru' ? 'ru' : 'kk', want: F.cl.want(b.want), d: dt(b.d), tm: TRE.test(b.tm || '') ? b.tm : '' }));
    }

    /* кабинет покупателя */
    if (p.startsWith('/me')) {
      if (p === '/me/login' && m === 'POST') {
        const b = (await body(req, 2000)) || {}, ph = phone(b.phone), pin = S(b.pin, 40); if (!ph) return J({ error: 'phone' }, 400); if ((await db.limited('m' + ip, 20, 9e5)) || (await db.limited('n' + ph, 8, 9e5))) return J({ error: 'many' }, 429);
        const st = await db.kv('bp:' + ph); if (!(await checkPw(st, pin))) return J({ error: 'wrong' }, 401); await db.unlimit('n' + ph); const ac = await db.get('ac', ph); if (!ac) return J({ error: 'wrong' }, 401); ac.last = Date.now(); await save('ac', ac); return J({ token: await token(db, 'b', ph, st), me: await mine(db, ac) });
      }
      if (p === '/me/reg' && m === 'POST') {
        const b = (await body(req, 2000)) || {}, ph = phone(b.phone), pin = S(b.pin, 40); if (!ph) return J({ error: 'phone' }, 400); if (pin.length < 6) return J({ error: 'pin' }, 400); if (await db.limited('g' + ip, 6, 36e5)) return J({ error: 'many' }, 429);
        if (await db.kv('bp:' + ph)) return J({ error: 'exists' }, 409); const st = await hashPw(pin), ac = await save('ac', { id: ph, n: S(b.name, 80), ts: Date.now(), last: Date.now(), fav: list(b.fav, 60, id_) }); await db.kvSet('bp:' + ph, st);
        await tg(env, `Жеке кабинетке тіркелді: ${ac.n} ${PHN(ph)}`); return J({ token: await token(db, 'b', ph, st), me: await mine(db, ac) });
      }
      const ph = await who(req, db, 'b', 'bp:'), ac = ph && (await db.get('ac', ph)); if (!ac) return J({ error: 'auth' }, 401);
      if (p === '/me' && m === 'GET') return J({ me: await mine(db, ac) });
      if (p === '/me/fav' && m === 'PUT') { const b = (await body(req, 8000)) || {}; ac.fav = list(b.fav, 60, id_); await save('ac', ac); return J({ ok: 1 }); }
      if (p === '/me/req' && m === 'POST') { const b = (await body(req, 4000)) || {}; if (await db.limited('r' + ph, 10, 864e5)) return J({ error: 'many' }, 429); await newLead(db, env, save, { kind: 'show', ph, nm: ac.n, msg: S(b.x, 600), obj: id_(b.obj), lang: b.lang === 'ru' ? 'ru' : 'kk', want: '', d: dt(b.d), tm: TRE.test(b.tm || '') ? b.tm : '', ac }); return J({ ok: 1, me: await mine(db, await db.get('ac', ph)) }); }
      if (p === '/me/pin' && m === 'POST') { const b = (await body(req, 2000)) || {}; if (await db.limited('n' + ph, 8, 9e5)) return J({ error: 'many' }, 429); if (!(await checkPw(await db.kv('bp:' + ph), S(b.old, 40)))) return J({ error: 'wrong' }, 400); if (S(b.pin, 40).length < 6) return J({ error: 'pin' }, 400); const st = await hashPw(S(b.pin, 40)); await db.kvSet('bp:' + ph, st); return J({ ok: 1, token: await token(db, 'b', ph, st) }); }
      if (p === '/me/file' && m === 'GET') { const d = await db.get('dl', Q('d')); if (!ac.ok || !d || !ac.cl || d.cl !== ac.cl) return J({ error: 'notfound' }, 404); const f = (d.files || []).find((x) => x.k === Q('k')); return f && f.v ? giveFile(d, f.k) : J({ error: 'notfound' }, 404); }
      return J({ error: 'notfound' }, 404);
    }

    /* вход сотрудников */
    if (p === '/status' && m === 'GET') { const own = !!(await db.kv('owner')); return J({ pass: own, ...(!own && (await db.kv('setup')) ? { code: 1 } : {}) }); }
    if (p === '/login' && m === 'POST') {
      if (await db.limited('l' + ip, 10, 9e5)) return J({ error: 'many' }, 429); const b = (await body(req, 2000)) || {}, pw = S(b.password, 100), ph = phone(b.phone), owner = await db.kv('owner');
      if (!owner) { if (!b.create) return J({ error: 'setup' }, 503); const code = await db.kv('setup'); if (code && !same(S(b.code, 40).padEnd(40), code.padEnd(40))) return J({ error: 'code' }, 403); if (!ph) return J({ error: 'phone' }, 400); if (pw.length < 8) return J({ error: 'short' }, 400); const st = await save('st', { id: 'own', n: S(b.name, 60) || 'Асылхан', ph, role: 'own', col: 0, ts: Date.now() }), h = await hashPw(pw); await db.kvSet('sp:own', h); await db.kvSet('owner', 'own'); await db.kvDel('setup'); await db.log('own', 'st', 'own', 'create'); return J({ token: await token(db, 's', st.id, h) }); }
      if (!ph) return J({ error: 'phone' }, 400); const st = (await db.find('st', `"ph":"${ph}"`)).find((x) => x.ph === ph && !x.off), h = st && (await db.kv('sp:' + st.id)); if (!h || !(await checkPw(h, pw))) return J({ error: 'wrong' }, 401);
      await db.unlimit('l' + ip); return J({ token: await token(db, 's', st.id, h) });
    }
    if (!p.startsWith('/crm')) return J({ error: 'notfound' }, 404);
    const sid = await who(req, db, 's', 'sp:'), me = sid && (await db.get('st', sid)); if (!me || me.off) return J({ error: 'auth' }, 401);
    const boss = me.role === 'own', pm = me.pm || {}, all = boss || pm.all, fin = boss || pm.fin, can = (c, d) => (c === 'st' || c === 'pv' ? true : c === 'ac' ? boss || all : all || !d.own || d.own === me.id || d.by === me.id);
    const view = (c, d) => { if (d.del) return d; if (c === 'pv' && !fin) { const { net, com, ...o } = d; return o; } if (c === 'dl' && !fin && d.own !== me.id) { const { com, ...o } = d; return o; } if (c === 'st' && !boss && d.id !== me.id) { const { pm: _, ...o } = d; return o; } return d; };

    if (p === '/crm/sync' && m === 'GET') {
      const since = N(Q('since'), 0, 1e15), now = Date.now(), a = await db.all(since ? since - 1500 : 0), docs = [], gone = [];
      a.forEach(({ c, d }) => { if (d.del || !can(c, d)) { if (since) gone.push([c, d.id]); } else docs.push([c, view(c, d)]); });
      const r = { now, me, docs, gone, today: day() }; if (!since || +((await db.kv('su')) || 0) > since - 1500) [r.cfg, r.places, r.objs] = await Promise.all([kj('cfg'), kj('places'), kj('objs')]);
      if (!since || Q('stat')) { const [h, o7, o30, o90] = await Promise.all([db.hits(90), db.oh(7), db.oh(30), db.oh(90)]); r.hits = h; r.oh = { 7: o7, 30: o30, 90: o90 }; } return J(r);
    }
    if (p === '/crm/ops' && m === 'POST') {
      const b = await body(req); if (!b || !Array.isArray(b.ops) || b.ops.length > 60) return J({ error: 'big' }, 400); const out = [], now = Date.now(); let site = false;
      const ev = (d, k, x) => { d.h = [...(d.h || []), { t: Date.now(), by: me.id, k, ...(x ? { x: S(x, 1500) } : {}) }].slice(-300); };
      for (const o of b.ops) {
        const c = o.c, oid = S(o.id, 40);
        if (o.op === 'obj') { if (!boss && !pm.obj) return J({ error: 'deny' }, 403); const x = cleanObj(o.d); if (!x) return J({ error: 'bad' }, 400); const L = (await kj('objs')) || [], i = L.findIndex((y) => y.id === x.id), old = i < 0 ? null : L[i]; if (i < 0) L.unshift(x); else L[i] = x; await db.kvSet('objs', JSON.stringify(L.slice(0, 2000))); if (old) { const keep = r2keys([x]); for (const k of r2keys([old])) if (!keep.has(k)) await env.PHOTOS.delete(k); } await db.log(me.id, 'obj', x.id, old ? 'edit' : 'new'); site = true; continue; }
        if (o.op === 'objdel') { if (!boss && !pm.obj) return J({ error: 'deny' }, 403); const L = (await kj('objs')) || [], old = L.find((y) => y.id === oid); await db.kvSet('objs', JSON.stringify(L.filter((y) => y.id !== oid))); if (old) for (const k of r2keys([old])) await env.PHOTOS.delete(k); await db.log(me.id, 'obj', oid, 'del'); site = true; continue; }
        if (!F[c] || !IDRE.test(oid)) return J({ error: 'bad' }, 400); if (c === 'st' && !boss) return J({ error: 'deny' }, 403); if (c === 'pv' && !boss && !pm.obj) return J({ error: 'deny' }, 403);
        let d = await db.get(c, oid); const isNew = !d; if (d && !can(c, d)) return J({ error: 'deny' }, 403); if (!d && o.op !== 'set') return J({ error: 'notfound' }, 404); const was = d ? { ...d } : null;
        if (o.op === 'set') {
          d = d || { id: oid, ts: now, by: me.id }; const x = o.d && typeof o.d === 'object' ? o.d : {};
          for (const k of Object.keys(x)) { if (!F[c][k]) continue; if (c === 'pv' && !fin && (k === 'net' || k === 'com')) continue; const v = F[c][k](x[k]); if (empty(v)) delete d[k]; else d[k] = v; }
          if (c === 'st') { if (oid === 'own') { d.role = 'own'; delete d.off; } else d.role = 'man'; }
          if (c === 'cl' || c === 'dl' || c === 'tk') { if (isNew && !boss && !d.own) d.own = me.id; if (!can(c, d) && was) return J({ error: 'deny' }, 403); }
          if (c === 'dl') { if (!d.cl) return J({ error: 'bad' }, 400); if (!d.stage) d.stage = 'new'; if (!was || was.stage !== d.stage) { ev(d, 'stage', d.stage); d.sts = now; if (d.stage === 'done' || d.stage === 'lost') d.cts = now; else delete d.cts; } if (was && was.own !== d.own) ev(d, 'own', d.own || '-'); if (was && was.price !== d.price && was.price) ev(d, 'price', String(d.price || 0)); }
          if (c === 'cl' && was && was.own !== d.own) ev(d, 'own', d.own || '-'); if (c === 'tk' && !d.t) d.t = 'other'; if (c === 'tk' && d.done && !(was && was.done)) d.dts = now;
        } else if (o.op === 'note') { if (c !== 'cl' && c !== 'dl') return J({ error: 'bad' }, 400); ev(d, one(['note', 'call', 'wa', 'show', 'sms'])(o.k) || 'note', o.x); }
        else if (o.op === 'pay') { const a = N(o.a, 0, 1e12); if (c !== 'dl' || !a) return J({ error: 'bad' }, 400); d.pays = [...(d.pays || []), { id: rnd(5), d: dt(o.d) || day(), a, m: one(['kaspi', 'cash', 'bank'])(o.m) || 'cash', by: me.id, ...(S(o.x, 200) ? { n: S(o.x, 200) } : {}) }].sort((x, y) => x.d.localeCompare(y.d)); ev(d, 'pay', String(a)); await tg(env, `Төлем түсті: ${a.toLocaleString('ru-RU')} ₸`); }
        else if (o.op === 'unpay') { const x = c === 'dl' && (d.pays || []).find((y) => y.id === o.pid); if (!x) return J({ error: 'notfound' }, 404); if (!boss && x.by !== me.id) return J({ error: 'deny' }, 403); d.pays = d.pays.filter((y) => y !== x); ev(d, 'unpay', String(x.a)); }
        else if (o.op === 'fv') { const x = c === 'dl' && (d.files || []).find((y) => y.k === o.k); if (!x) return J({ error: 'notfound' }, 404); if (o.v) x.v = 1; else delete x.v; if (S(o.n, 120)) x.n = S(o.n, 120); }
        else if (o.op === 'del') { if (c === 'st' && oid === 'own') return J({ error: 'deny' }, 403); if ((c === 'cl' || c === 'dl') && !boss) return J({ error: 'deny' }, 403); if (c === 'dl') { for (const f of d.files || []) await env.PHOTOS.delete(f.k); } if (c === 'st') await db.kvDel('sp:' + oid); d = { del: 1, id: oid, ...(c === 'dl' ? { obj: d.obj, lot: d.lot } : {}) }; }
        else return J({ error: 'bad' }, 400);
        await save(c, d); if (c === 'dl' && (await follow(db, d, was))) site = true; if (o.op !== 'set' || isNew || (was && was.stage !== d.stage)) await db.log(me.id, c, oid, o.op + (o.op === 'set' ? (isNew ? ':new' : ':' + d.stage) : '')); out.push(d.del ? [c, { id: oid, del: 1 }] : [c, view(c, d)]);
      }
      return J({ ok: 1, now, docs: out, ...(site ? { objs: await kj('objs') } : {}) });
    }
    if (p === '/crm/file' && m === 'POST') {
      const d = await db.get('dl', Q('d')); if (!d || !can('dl', d)) return J({ error: 'notfound' }, 404); const t = (req.headers.get('Content-Type') || '').split(';')[0], a = await req.arrayBuffer(); if (!FT[t]) return J({ error: 'type' }, 400); if (!a.byteLength || a.byteLength > 15e6 || (d.files || []).length >= 40) return J({ error: 'file' }, 400);
      const k = 'f-' + crypto.randomUUID(); await env.PHOTOS.put(k, a, { httpMetadata: { contentType: t } }); d.files = [...(d.files || []), { k, n: S(Q('n'), 120) || 'file.' + FT[t], s: a.byteLength, t, ts: Date.now(), by: me.id }]; d.h = [...(d.h || []), { t: Date.now(), by: me.id, k: 'file', x: S(Q('n'), 120) }].slice(-300); await save('dl', d); return J({ ok: 1, docs: [['dl', view('dl', d)]] });
    }
    if (p === '/crm/file' && m === 'DELETE') { const d = await db.get('dl', Q('d')); if (!d || !can('dl', d)) return J({ error: 'notfound' }, 404); const f = (d.files || []).find((x) => x.k === Q('k')); if (f) { if (!boss && f.by !== me.id) return J({ error: 'deny' }, 403); await env.PHOTOS.delete(f.k); d.files = d.files.filter((x) => x !== f); await save('dl', d); } return J({ ok: 1, docs: [['dl', view('dl', d)]] }); }
    if (p === '/crm/file' && m === 'GET') { const d = await db.get('dl', Q('d')); return d && can('dl', d) ? giveFile(d, Q('k')) : J({ error: 'notfound' }, 404); }
    if (p === '/crm/cab' && m === 'POST') {
      const b = (await body(req, 1000)) || {}, cl = await db.get('cl', S(b.cl, 40)); if (!cl || !can('cl', cl)) return J({ error: 'notfound' }, 404); if (!cl.ph) return J({ error: 'phone' }, 400); let ac = await db.get('ac', cl.ph);
      if (b.off) { if (ac && ac.cl === cl.id) { await db.kvDel('bp:' + cl.ph); ac = await save('ac', { ...ac, ok: 0, cl: '' }); } return J({ ok: 1, docs: ac ? [['ac', ac]] : [] }); }
      if (b.link && ac) { ac = await save('ac', { ...ac, ok: 1, cl: cl.id }); return J({ ok: 1, docs: [['ac', ac]] }); }
      const pin = String(crypto.getRandomValues(new Uint32Array(1))[0] % 900000 + 100000); await db.kvSet('bp:' + cl.ph, await hashPw(pin)); ac = await save('ac', { ...(ac || { id: cl.ph, ts: Date.now(), fav: [] }), n: cl.n || (ac && ac.n) || '', ok: 1, cl: cl.id }); await db.unlimit('n' + cl.ph); await db.log(me.id, 'ac', cl.ph, 'open'); return J({ ok: 1, pin, docs: [['ac', ac]] });
    }
    if (p === '/crm/staff' && m === 'POST') { if (!boss) return J({ error: 'deny' }, 403); const b = (await body(req, 1000)) || {}, st = await db.get('st', S(b.id, 40)); if (!st || st.id === 'own') return J({ error: 'notfound' }, 404); const dup = (await db.find('st', `"ph":"${st.ph}"`)).find((x) => x.ph === st.ph && x.id !== st.id && !x.off); if (!st.ph) return J({ error: 'phone' }, 400); if (dup) return J({ error: 'dup' }, 400); const A = 'abcdefghjkmnpqrstuvwxyz23456789', pw = [...crypto.getRandomValues(new Uint8Array(10))].map((x) => A[x % A.length]).join(''); await db.kvSet('sp:' + st.id, await hashPw(pw)); await db.log(me.id, 'st', st.id, 'password'); return J({ ok: 1, password: pw }); }
    if (p === '/crm/password' && m === 'POST') { const b = (await body(req, 2000)) || {}; if (!(await checkPw(await db.kv('sp:' + me.id), S(b.old, 100)))) return J({ error: 'wrong' }, 400); if (S(b.new, 100).length < 8) return J({ error: 'short' }, 400); const h = await hashPw(S(b.new, 100)); await db.kvSet('sp:' + me.id, h); return J({ ok: 1, token: await token(db, 's', me.id, h) }); }
    if (p === '/crm/log' && m === 'GET') return boss ? J({ log: await db.logs(300) }) : J({ error: 'deny' }, 403);
    if (p === '/crm/photo' && m === 'POST') { if (!boss && !pm.obj) return J({ error: 'deny' }, 403); const a = await req.arrayBuffer(), h = new Uint8Array(a.slice(0, 3)); if (a.byteLength > 3e6 || h[0] !== 0xff || h[1] !== 0xd8) return J({ error: 'jpeg' }, 400); const k = crypto.randomUUID() + '.jpg'; await env.PHOTOS.put(k, a, { httpMetadata: { contentType: 'image/jpeg' } }); return J({ key: k }); }
    if (p === '/crm/photo' && m === 'DELETE') { const k = Q('k'); if ((boss || pm.obj) && KEYRE.test(k) && !r2keys(await kj('objs')).has(k)) await env.PHOTOS.delete(k); return J({ ok: 1 }); }
    if (p === '/crm/cfg' && m === 'PUT') { if (!boss && !pm.site) return J({ error: 'deny' }, 403); const b = await body(req); if (!b) return J({ error: 'big' }, 400); const c = cleanCfg(b); await db.kvSet('cfg', JSON.stringify(c)); await db.log(me.id, 'cfg', '', 'edit'); return J({ ok: 1, cfg: c }); }
    if (p === '/crm/places' && m === 'PUT') { if (!boss && !pm.site) return J({ error: 'deny' }, 403); const b = await body(req), c = b && cleanPlaces(b.places); if (!c || !Object.keys(c).length) return J({ error: 'big' }, 400); await db.kvSet('places', JSON.stringify(c)); await db.log(me.id, 'places', '', 'edit'); return J({ ok: 1, places: c }); }
    if (p === '/crm/seed' && m === 'POST') { if (!boss) return J({ error: 'deny' }, 403); const b = await body(req); if (!b) return J({ error: 'big' }, 400); if (b.cfg && !(await db.kv('cfg'))) await db.kvSet('cfg', JSON.stringify(cleanCfg(b.cfg))); if (b.places && !(await db.kv('places'))) { const c = cleanPlaces(b.places); if (c) await db.kvSet('places', JSON.stringify(c)); } if (Array.isArray(b.objs) && !(await db.kv('objs'))) await db.kvSet('objs', JSON.stringify(b.objs.slice(0, 1000).map(cleanObj).filter(Boolean))); return J({ ok: 1, cfg: await kj('cfg'), places: await kj('places'), objs: await kj('objs') }); }
    return J({ error: 'notfound' }, 404);
  } catch (err) { console.error(err); return J({ error: 'server' }, 500); }
}

/* заявка с сайта или из кабинета: клиент, сделка в столбце «Новые», показ в календаре */
async function newLead(db, env, save, b) {
  const now = Date.now(), nid = (x) => x + now.toString(36) + rnd(3); let cl = b.ac && b.ac.ok && b.ac.cl ? await db.get('cl', b.ac.cl) : null;
  if (!cl && b.ph && (!b.ac || b.ac.ok)) cl = (await db.find('cl', `"${b.ph}"`)).find((x) => x.ph === b.ph || x.ph2 === b.ph) || null;
  const text = { pick: 'Жер іздейді', sell: 'Жерін сатады', show: 'Жерді көргісі келеді', calc: 'Бөліп төлеу есебін жіберді' }[b.kind] + (b.msg ? '\n' + b.msg : ''), h = { t: now, by: 'site', k: 'lead', x: text }, isNew = !cl;
  if (!cl) cl = { id: nid('c'), ts: now, by: 'site', n: b.nm || '', src: 'site', lang: b.lang, ...(b.ph ? { ph: b.ph } : {}), ...(b.want ? { want: b.want } : {}), ...(b.kind === 'sell' ? { tags: ['сатушы'] } : {}), h: [h] };
  else { cl.h = [...(cl.h || []), h].slice(-300); if (!cl.n && b.nm) cl.n = b.nm; if (b.want && !cl.want) cl.want = b.want; }
  await save('cl', cl); let dl = null;
  if (b.kind !== 'sell') { const open = isNew ? [] : (await db.find('dl', `"cl":"${cl.id}"`)).filter((d) => d.cl === cl.id && !['done', 'lost', 'inst'].includes(d.stage)); dl = open.find((d) => !b.obj || d.obj === b.obj) || null; if (!dl) dl = await save('dl', { id: nid('d'), ts: now, sts: now, by: 'site', cl: cl.id, stage: 'new', src: 'site', ...(b.obj ? { obj: b.obj } : {}), ...(cl.own ? { own: cl.own } : {}), h: [h] }); }
  if (b.kind === 'show' || b.kind === 'sell') await save('tk', { id: nid('t'), ts: now, by: 'site', t: b.kind === 'show' ? 'show' : 'other', x: text.slice(0, 300), d: b.d || day(), ...(b.tm ? { tm: b.tm } : {}), cl: cl.id, ...(dl ? { dl: dl.id } : {}), ...(b.obj ? { obj: b.obj } : {}), ...(cl.own ? { own: cl.own } : {}) });
  await tg(env, `Сайттан өтінім. ${text}\n${cl.n || ''} ${b.ph ? PHN(b.ph) : ''}${b.obj ? '\n№' + b.obj + ' жер' : ''}${b.d ? '\n' + b.d + ' ' + b.tm : ''}`); return { ok: 1 };
}

/* каждое утро в Telegram: показы, звонки и платежи на сегодня */
async function digest(env) {
  if (!env.TG_TOKEN || !env.TG_CHAT) return; const db = d1(env.DB); await db.init(); const a = await db.all(0), of = (c) => a.filter((x) => x.c === c && !x.d.del).map((x) => x.d), t = day(), cl = Object.fromEntries(of('cl').map((x) => [x.id, x])), who_ = (id) => (cl[id] && cl[id].n) || 'Клиент', L = [];
  const tk = of('tk').filter((x) => !x.done && x.d && x.d <= t).sort((x, y) => (x.d + (x.tm || '')).localeCompare(y.d + (y.tm || ''))); if (tk.length) L.push('Бүгінгі істер:', ...tk.slice(0, 20).map((x) => `${x.tm || ''} ${({ call: 'Қоңырау', show: 'Көрсету', pay: 'Төлем', doc: 'Құжат' })[x.t] || 'Іс'}: ${who_(x.cl)}${x.x ? ', ' + x.x.split('\n')[0] : ''}`.trim()));
  const due = []; of('dl').filter((d) => d.sch && d.stage !== 'lost').forEach((d) => { let left = paid(d) - 0; d.sch.forEach((s) => { const c = Math.min(left, s.a); left -= c; if (s.a - c > 0 && s.d <= t) due.push([s.d, who_(d.cl), s.a - c]); }); }); if (due.length) L.push('', 'Төлем күні келгендер:', ...due.slice(0, 20).map((x) => `${x[0]}: ${x[1]}, ${x[2].toLocaleString('ru-RU')} ₸`)); if (L.length) await tg(env, L.join('\n'));
}

export default { fetch: (req, env) => handle(req, env), scheduled: (e, env, ctx) => ctx.waitUntil(digest(env)) };
