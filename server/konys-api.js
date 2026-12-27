// Konys Invest (Тұздыбастау) — API сайта: участки, цены по сёлам, фото (R2), контакты и тексты, заявки, статистика.
// Привязки воркера: DB (D1), PHOTOS (R2). Таблицы ki_* создаются сами при первом запросе.
// Пароль задаётся при первом входе в админку: ki_kv k='pass', v='<соль>:<pbkdf2-sha256, 100000 итераций, hex>'.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', 'Access-Control-Max-Age': '86400' };
const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const S = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const N = (v, lo, hi, d = 0) => { const x = Number(String(v == null ? '' : v).replace(',', '.').replace(/[^\d.-]/g, '')); return Number.isFinite(x) ? +Math.min(hi, Math.max(lo, x)).toFixed(d) : 0; };
const day = (off = 0) => new Date(Date.now() + 5 * 36e5 - off * 864e5).toISOString().slice(0, 10);
const USE = ['lph', 'izh', 'sad', 'kh', 'com', 'prom', 'house'], PAY = ['cash', 'inst'], ST = ['booked', 'sold', 'hidden'], FLAGS = ['from', 'corner', 'line1', 'thru', 'closed', 'util', 'rail', 'water', 'apple', 'top', 'swap', 'opt'];
const HITS = ['visit', 'wa', 'call', 'obj'], OHITS = ['obj', 'wa', 'call'], LKIND = ['pick', 'sell'], LST = ['new', 'work', 'done'];
const IDRE = /^[A-Za-z0-9_-]{1,40}$/, KEYRE = /^[0-9a-f-]{36}\.jpg$/, DRE = /^20\d\d-[01]\d-[0-3]\d$/, PLRE = /^[a-z0-9_]{2,30}$/;
async function pbk(pw, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, k, 256)); }
async function mac(sec, t) { const k = await crypto.subtle.importKey('raw', enc.encode(sec), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode(t))); }
const same = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const kvGet = async (e, k) => { const r = await e.DB.prepare('SELECT v FROM ki_kv WHERE k=?').bind(k).first(); return r ? r.v : null; };
const kvSet = (e, k, v) => e.DB.prepare('INSERT INTO ki_kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(k, v).run();
const kvJson = async (e, k) => { try { return JSON.parse((await kvGet(e, k)) || 'null'); } catch (x) { return null; } };
async function limited(e, key, max, ms) {
  const now = Date.now(), r = await e.DB.prepare('SELECT n,t FROM ki_rl WHERE k=?').bind(key).first();
  if (!r || now - r.t > ms) { await e.DB.prepare('INSERT INTO ki_rl(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=1,t=excluded.t').bind(key, now).run(); return false; }
  if (r.n >= max) return true; await e.DB.prepare('UPDATE ki_rl SET n=n+1 WHERE k=?').bind(key).run(); return false;
}
async function authed(req, e) { const t = (req.headers.get('Authorization') || '').replace(/^Bearer /, ''), [exp, sig] = t.split('.'); if (!exp || !sig || !(+exp > Date.now())) return false; const sec = await kvGet(e, 'secret'); return !!sec && same(sig, await mac(sec, exp)); }
async function token(e) { let sec = await kvGet(e, 'secret'); if (!sec) { sec = hex(crypto.getRandomValues(new Uint8Array(32))); await kvSet(e, 'secret', sec); } const exp = String(Date.now() + 30 * 864e5); return exp + '.' + (await mac(sec, exp)); }
const body = async (r, max = 900000) => { try { const t = await r.text(); if (t.length > max) return null; const d = JSON.parse(t || '{}'); return d && typeof d === 'object' ? d : {}; } catch (x) { return null; } };
const list = (a, max, f) => (Array.isArray(a) ? a.slice(0, max).map(f).filter((x) => x !== '' && x != null) : []);
const two = (o, n) => ({ kk: S(o && o.kk, n), ru: S(o && o.ru, n) });

/* ---------- проверка того, что сохраняет админка ---------- */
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
  if (ST.includes(b.st)) o.st = b.st;
  put('sz', S(b.sz, 40)); FLAGS.forEach((k) => { if (b[k]) o[k] = 1; });
  o.d = DRE.test(b.d || '') ? b.d : day();
  const v = list(b.v, 8, (x) => { const c = S(x, 40).replace(/[^A-Za-z0-9_-]/g, ''); return c.length > 4 ? c : ''; }); if (v.length) o.v = v;
  o.f = { kk: list(b.f && b.f.kk, 12, (x) => S(x, 200)), ru: list(b.f && b.f.ru, 12, (x) => S(x, 200)) };
  const tx = two(b.tx, 3000); if (tx.kk || tx.ru) o.tx = tx;
  const ph = list(b.ph, 20, (p) => (p && KEYRE.test(p.b || '') ? { b: p.b, t: KEYRE.test(p.t || '') ? p.t : p.b } : null)); if (ph.length) o.ph = ph;
  return o;
}
function cleanPlaces(b) {
  const o = {}; if (!b || typeof b !== 'object') return null;
  Object.keys(b).slice(0, 80).forEach((k) => {
    const x = b[k]; if (!PLRE.test(k) || !x || !(S(x.kk, 60) || S(x.ru, 60))) return;
    const p = { ...two(x, 60), d: ['t', 'i', 'a'].includes(x.d) ? x.d : 't' }; if (!p.kk) p.kk = p.ru; if (!p.ru) p.ru = p.kk;
    if (Array.isArray(x.pp)) { const a = N(x.pp[0], 0, 1000, 2), c = N(x.pp[1], 0, 1000, 2); if (a) p.pp = [a, Math.max(a, c)]; } if (p.pp && x.from) p.from = 1;
    const n = two(x.n, 80); if (n.kk || n.ru) p.n = n; const km = N(x.km, 0, 500); if (km) p.km = km;
    if (Array.isArray(x.pt)) { const la = N(x.pt[0], 0, 90, 5), lo = N(x.pt[1], 0, 180, 5); if (la > 42.5 && la < 44.5 && lo > 75.5 && lo < 78.8) p.pt = [la, lo]; }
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
  o.t = { kk: {}, ru: {} }; ['kk', 'ru'].forEach((l) => { const t = b.t && b.t[l]; if (t && typeof t === 'object') Object.keys(t).slice(0, 300).forEach((k) => { if (/^[a-z0-9_]{1,20}$/i.test(k) && S(t[k], 1500)) o.t[l][k] = S(t[k], 1500); }); });
  return o;
}
const r2keys = (objs) => { const s = new Set(); (objs || []).forEach((o) => (o.ph || []).forEach((p) => { [p.b, p.t].forEach((k) => { if (KEYRE.test(k || '')) s.add(k); }); })); return s; };

const DDL = ['CREATE TABLE IF NOT EXISTS ki_kv (k TEXT PRIMARY KEY, v TEXT)', 'CREATE TABLE IF NOT EXISTS ki_rl (k TEXT PRIMARY KEY, n INTEGER, t INTEGER)', 'CREATE TABLE IF NOT EXISTS ki_hits (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))', 'CREATE TABLE IF NOT EXISTS ki_oh (d TEXT, o TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, o, k))', 'CREATE TABLE IF NOT EXISTS ki_leads (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, kind TEXT, name TEXT, phone TEXT, msg TEXT, obj TEXT, lang TEXT, st TEXT, note TEXT)'];
let READY = false;
const ensure = async (e) => { if (READY) return; await e.DB.batch(DDL.map((q) => e.DB.prepare(q))); READY = true; };

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '') || '/', m = req.method, ip = req.headers.get('CF-Connecting-IP') || '0';
    try {
      if (p.startsWith('/p/') && m === 'GET') { const k = p.slice(3), o = KEYRE.test(k) ? await env.PHOTOS.get(k) : null; return o ? new Response(o.body, { headers: { ...CORS, 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } }) : new Response('not found', { status: 404, headers: CORS }); }
      await ensure(env);
      if (p === '/data' && m === 'GET') { const [cfg, places, objs] = await Promise.all([kvJson(env, 'cfg'), kvJson(env, 'places'), kvJson(env, 'objs')]); return J({ cfg, places, objs: objs ? objs.filter((o) => o.st !== 'hidden') : null }); }
      if (p === '/hit' && m === 'POST') {
        const b = (await body(req, 300)) || {};
        if (HITS.includes(b.k) && !(await limited(env, 'h' + ip, 200, 36e5))) {
          const q = [env.DB.prepare('INSERT INTO ki_hits(d,k,n) VALUES(?,?,1) ON CONFLICT(d,k) DO UPDATE SET n=n+1').bind(day(), b.k)];
          if (OHITS.includes(b.k) && IDRE.test(b.o || '')) q.push(env.DB.prepare('INSERT INTO ki_oh(d,o,k,n) VALUES(?,?,?,1) ON CONFLICT(d,o,k) DO UPDATE SET n=n+1').bind(day(), b.o, b.k));
          await env.DB.batch(q);
        }
        return J({ ok: 1 });
      }
      if (p === '/lead' && m === 'POST') {
        const b = await body(req, 6000); if (!b || !LKIND.includes(b.kind) || !S(b.msg, 1500)) return J({ error: 'bad' }, 400);
        if (await limited(env, 'q' + ip, 10, 36e5)) return J({ error: 'many' }, 429);
        await env.DB.prepare('INSERT INTO ki_leads(ts,kind,name,phone,msg,obj,lang,st,note) VALUES(?,?,?,?,?,?,?,?,?)').bind(Date.now(), b.kind, S(b.name, 80), S(b.phone, 30), S(b.msg, 1500), IDRE.test(b.obj || '') ? b.obj : '', b.lang === 'ru' ? 'ru' : 'kk', 'new', '').run();
        return J({ ok: 1 });
      }
      if (p === '/status' && m === 'GET') return J({ pass: !!(await kvGet(env, 'pass')) });
      if (p === '/login' && m === 'POST') {
        if (await limited(env, 'l' + ip, 8, 9e5)) return J({ error: 'many' }, 429);
        const b = (await body(req, 2000)) || {}, st = await kvGet(env, 'pass'), pw = S(b.password, 100);
        if (!st) { if (!b.create) return J({ error: 'setup' }, 503); if (pw.length < 8) return J({ error: 'short' }, 400); const ns = hex(crypto.getRandomValues(new Uint8Array(16))); await kvSet(env, 'pass', ns + ':' + (await pbk(pw, ns))); return J({ token: await token(env) }); }
        const [salt, h] = st.split(':'); if (!same(h, await pbk(pw, salt))) return J({ error: 'wrong' }, 401);
        await env.DB.prepare('DELETE FROM ki_rl WHERE k=?').bind('l' + ip).run(); return J({ token: await token(env) });
      }
      if (!p.startsWith('/admin')) return J({ error: 'notfound' }, 404);
      if (!(await authed(req, env))) return J({ error: 'auth' }, 401);
      if (p === '/admin/all' && m === 'GET') {
        const oh = async (n) => (await env.DB.prepare('SELECT o,k,SUM(n) AS n FROM ki_oh WHERE d>=? GROUP BY o,k').bind(day(n - 1)).all()).results || [];
        const [cfg, places, objs, h, leads, o7, o30, o90] = await Promise.all([kvJson(env, 'cfg'), kvJson(env, 'places'), kvJson(env, 'objs'), env.DB.prepare('SELECT d,k,n FROM ki_hits WHERE d>=? ORDER BY d').bind(day(89)).all(), env.DB.prepare('SELECT * FROM ki_leads ORDER BY id DESC LIMIT 500').all(), oh(7), oh(30), oh(90)]);
        return J({ cfg, places, objs, hits: h.results || [], today: day(), leads: leads.results || [], oh: { 7: o7, 30: o30, 90: o90 } });
      }
      if (p === '/admin/cfg' && m === 'PUT') { const b = await body(req); if (!b) return J({ error: 'big' }, 400); const c = cleanCfg(b); await kvSet(env, 'cfg', JSON.stringify(c)); return J({ ok: 1, cfg: c }); }
      if (p === '/admin/places' && m === 'PUT') { const b = await body(req), c = b && cleanPlaces(b.places); if (!c || !Object.keys(c).length) return J({ error: 'big' }, 400); await kvSet(env, 'places', JSON.stringify(c)); return J({ ok: 1, places: c }); }
      if (p === '/admin/objs' && m === 'PUT') {
        const b = await body(req); if (!b || !Array.isArray(b.objs)) return J({ error: 'big' }, 400);
        const seen = new Set(), objs = b.objs.slice(0, 1000).map(cleanObj).filter((o) => { if (!o || seen.has(o.id)) return false; seen.add(o.id); return true; });
        const old = await kvJson(env, 'objs'), keep = r2keys(objs); await kvSet(env, 'objs', JSON.stringify(objs)); for (const k of r2keys(old)) if (!keep.has(k)) await env.PHOTOS.delete(k);
        return J({ ok: 1, objs });
      }
      if (p === '/admin/lead' && m === 'PUT') { const b = (await body(req, 4000)) || {}, id = N(b.id, 0, 1e12); if (!id || !LST.includes(b.st)) return J({ error: 'bad' }, 400); await env.DB.prepare('UPDATE ki_leads SET st=?, note=? WHERE id=?').bind(b.st, S(b.note, 600), id).run(); return J({ ok: 1 }); }
      if (p === '/admin/lead' && m === 'DELETE') { const id = N(u.searchParams.get('id'), 0, 1e12); if (id) await env.DB.prepare('DELETE FROM ki_leads WHERE id=?').bind(id).run(); return J({ ok: 1 }); }
      if (p === '/admin/photo' && m === 'POST') { const a = await req.arrayBuffer(), h = new Uint8Array(a.slice(0, 3)); if (a.byteLength > 3e6 || h[0] !== 0xff || h[1] !== 0xd8) return J({ error: 'jpeg' }, 400); const k = crypto.randomUUID() + '.jpg'; await env.PHOTOS.put(k, a, { httpMetadata: { contentType: 'image/jpeg' } }); return J({ key: k }); }
      if (p === '/admin/photo' && m === 'DELETE') { const k = u.searchParams.get('k') || ''; if (KEYRE.test(k) && !r2keys(await kvJson(env, 'objs')).has(k)) await env.PHOTOS.delete(k); return J({ ok: 1 }); }
      if (p === '/admin/password' && m === 'POST') { const b = (await body(req, 2000)) || {}, st = await kvGet(env, 'pass'), [salt, h] = (st || ':').split(':'); if (!same(h, await pbk(S(b.old, 100), salt))) return J({ error: 'wrong' }, 400); if (S(b.new, 100).length < 8) return J({ error: 'short' }, 400); const ns = hex(crypto.getRandomValues(new Uint8Array(16))); await kvSet(env, 'pass', ns + ':' + (await pbk(S(b.new, 100), ns))); return J({ ok: 1 }); }
      return J({ error: 'notfound' }, 404);
    } catch (err) { console.error(err); return J({ error: 'server' }, 500); }
  },
};
