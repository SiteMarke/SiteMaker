// Домострой.kz (Астана): API сайта: объекты, фото (R2), контакты, отзывы и тексты, заявки, статистика.
// Привязки воркера: DB (D1), PHOTOS (R2). Таблицы ds_* создаются сами при первом запросе.
// Пароль задаётся при первом входе в кабинет: ds_kv k='pass', v='<соль>:<pbkdf2-sha256, 100000 итераций, hex>'.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', 'Access-Control-Max-Age': '86400' };
const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const S = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const N = (v, lo, hi, d = 0) => { const x = Number(String(v == null ? '' : v).replace(',', '.').replace(/[^\d.-]/g, '')); return Number.isFinite(x) ? +Math.min(hi, Math.max(lo, x)).toFixed(d) : 0; };
const day = (off = 0) => new Date(Date.now() + 5 * 36e5 - off * 864e5).toISOString().slice(0, 10);
const KIND = ['house', 'com', 'land'], DIST = ['esil', 'nura', 'almaty', 'saryarka', 'baikonur', 'saraishyk'], ST = ['booked', 'sold', 'hidden'], FLAGS = ['mort', 'barg', 'top'], FACES = ['office', 'nurbek', 'nurlan'];
const HITS = ['visit', 'wa', 'call', 'obj'], OHITS = ['obj', 'wa', 'call'], LKIND = ['pick', 'sell'], LST = ['new', 'work', 'done'];
const IDRE = /^[A-Za-z0-9_-]{1,40}$/, KEYRE = /^[0-9a-f-]{36}\.jpg$/, DRE = /^20\d\d-[01]\d-[0-3]\d$/;
async function pbk(pw, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, k, 256)); }
async function mac(sec, t) { const k = await crypto.subtle.importKey('raw', enc.encode(sec), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode(t))); }
const same = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const kvGet = async (e, k) => { const r = await e.DB.prepare('SELECT v FROM ds_kv WHERE k=?').bind(k).first(); return r ? r.v : null; };
const kvSet = (e, k, v) => e.DB.prepare('INSERT INTO ds_kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(k, v).run();
const kvJson = async (e, k) => { try { return JSON.parse((await kvGet(e, k)) || 'null'); } catch (x) { return null; } };
async function limited(e, key, max, ms) {
  const now = Date.now(), r = await e.DB.prepare('SELECT n,t FROM ds_rl WHERE k=?').bind(key).first();
  if (!r || now - r.t > ms) { await e.DB.prepare('INSERT INTO ds_rl(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=1,t=excluded.t').bind(key, now).run(); return false; }
  if (r.n >= max) return true; await e.DB.prepare('UPDATE ds_rl SET n=n+1 WHERE k=?').bind(key).run(); return false;
}
async function authed(req, e) { const t = (req.headers.get('Authorization') || '').replace(/^Bearer /, ''), [exp, sig] = t.split('.'); if (!exp || !sig || !(+exp > Date.now())) return false; const sec = await kvGet(e, 'secret'); return !!sec && same(sig, await mac(sec, exp)); }
/* смена пароля меняет и секрет: старые входы на других телефонах перестают работать */
async function token(e, renew) { let sec = renew ? null : await kvGet(e, 'secret'); if (!sec) { sec = hex(crypto.getRandomValues(new Uint8Array(32))); await kvSet(e, 'secret', sec); } const exp = String(Date.now() + 30 * 864e5); return exp + '.' + (await mac(sec, exp)); }
const body = async (r, max = 1500000) => { try { const t = await r.text(); if (t.length > max) return null; const d = JSON.parse(t || '{}'); return d && typeof d === 'object' ? d : {}; } catch (x) { return null; } };
const list = (a, max, f) => (Array.isArray(a) ? a.slice(0, max).map(f).filter((x) => x !== '' && x != null) : []);
const two = (o, n) => (typeof o === 'string' ? { ru: S(o, n), kk: '' } : { ru: S(o && o.ru, n), kk: S(o && o.kk, n) });

/* ---------- проверка того, что сохраняет кабинет ---------- */
function cleanObj(b) {
  if (!b || typeof b !== 'object') return null;
  const id = S(b.id, 40); if (!IDRE.test(id)) return null;
  const o = { id }, put = (k, v) => { if (v) o[k] = v; };
  if (KIND.includes(b.k)) o.k = b.k; if (b.deal === 'rent') o.deal = 'rent'; if (ST.includes(b.st)) o.st = b.st; if (DIST.includes(b.d)) o.d = b.d;
  put('r', N(b.r, 0, 20)); put('a', N(b.a, 0, 1e6, 2)); put('s', N(b.s, 0, 1e6, 2)); if (!o.a && !o.s) return null;
  put('fl', N(b.fl, 0, 99)); put('fls', N(b.fls, 0, 99)); if (o.fl && o.fls && o.fl > o.fls) delete o.fl;
  const y = N(b.y, 0, 2100); if (y >= 1900) o.y = y;
  put('p', N(b.p, 0, 1e12)); put('zk', S(b.zk, 60)); FLAGS.forEach((k) => { if (b[k]) o[k] = 1; });
  [['adr', 160], ['ren', 80], ['tx', 4000]].forEach(([k, n]) => { const t = two(b[k], n); if (t.ru || t.kk) o[k] = t; });
  const ph = list(b.ph, 20, (p) => (p && KEYRE.test(p.b || '') ? { b: p.b, t: KEYRE.test(p.t || '') ? p.t : p.b } : null)); if (ph.length) o.ph = ph;
  o.dt = DRE.test(b.dt || '') ? b.dt : day(); return o;
}
function cleanCfg(b) {
  const o = {};
  ['phone', 'rating', 'insta'].forEach((k) => { o[k] = S(b[k], 60); }); o.insta = o.insta.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//, '').replace(/^@/, '').replace(/[^\w.].*$/, '');
  o.wa = S(b.wa, 30).replace(/\D/g, '').replace(/^8(?=\d{10}$)/, '7').slice(0, 15); o.gis = /^https:\/\/([\w-]+\.)*2gis\.\w+\//.test(S(b.gis, 300)) ? S(b.gis, 300) : '';
  o.lat = N(b.lat, 0, 90, 6); o.lon = N(b.lon, 0, 180, 6); o.addr = two(b.addr, 200); o.hours = two(b.hours, 120);
  o.h1 = N(b.h1, 0, 23); o.h2 = N(b.h2, 0, 24); o.rn = N(b.rn, 0, 1e6);
  ['phone', 'wa', 'gis', 'rating', 'lat', 'lon', 'rn', 'h2'].forEach((k) => { if (!o[k]) delete o[k]; }); if (!o.addr.ru && !o.addr.kk) delete o.addr; if (!o.hours.ru && !o.hours.kk) delete o.hours;
  o.photo = {}; FACES.forEach((k) => { if (b.photo && KEYRE.test(b.photo[k] || '')) o.photo[k] = b.photo[k]; });
  if (Array.isArray(b.rv)) o.rv = list(b.rv, 30, (r) => { const q = r && r.q; if (!q || !S(q.o, 400)) return null; const z = { l: q.l === 'kk' ? 'kk' : 'ru', o: S(q.o, 400), d: DRE.test(q.d || '') ? q.d : day() }; if (z.l === 'kk' && S(q.ru, 400)) z.ru = S(q.ru, 400); if (q.w) z.w = 1; return { t: two(r.t, 120), q: z }; });
  if (Array.isArray(b.faq)) o.faq = list(b.faq, 30, (f) => { const q = two(f && f.q, 300), a = two(f && f.a, 2000); return q.ru || q.kk ? { q, a } : null; });
  o.t = { ru: {}, kk: {} }; ['ru', 'kk'].forEach((l) => { const t = b.t && b.t[l]; if (t && typeof t === 'object') Object.keys(t).slice(0, 400).forEach((k) => { if (/^[a-z0-9_]{1,20}$/i.test(k) && S(t[k], 1500)) o.t[l][k] = S(t[k], 1500); }); });
  return o;
}
const okeys = (objs) => { const s = new Set(); (objs || []).forEach((o) => (o.ph || []).forEach((p) => { [p.b, p.t].forEach((k) => { if (KEYRE.test(k || '')) s.add(k); }); })); return s; };
const ckeys = (c) => new Set(Object.values((c && c.photo) || {}).filter((k) => KEYRE.test(k || '')));

const DDL = ['CREATE TABLE IF NOT EXISTS ds_kv (k TEXT PRIMARY KEY, v TEXT)', 'CREATE TABLE IF NOT EXISTS ds_rl (k TEXT PRIMARY KEY, n INTEGER, t INTEGER)', 'CREATE TABLE IF NOT EXISTS ds_hits (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))', 'CREATE TABLE IF NOT EXISTS ds_oh (d TEXT, o TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, o, k))', 'CREATE TABLE IF NOT EXISTS ds_leads (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, kind TEXT, name TEXT, msg TEXT, obj TEXT, lang TEXT, st TEXT, note TEXT)'];
let READY = false;
const ensure = async (e) => { if (READY) return; await e.DB.batch(DDL.map((q) => e.DB.prepare(q))); READY = true; };

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '') || '/', m = req.method, ip = req.headers.get('CF-Connecting-IP') || '0';
    try {
      if (p.startsWith('/p/') && m === 'GET') { const k = p.slice(3), o = KEYRE.test(k) ? await env.PHOTOS.get(k) : null; return o ? new Response(o.body, { headers: { ...CORS, 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } }) : new Response('not found', { status: 404, headers: CORS }); }
      await ensure(env);
      if (p === '/data' && m === 'GET') { const [cfg, objs] = await Promise.all([kvJson(env, 'cfg'), kvJson(env, 'objs')]); return J({ cfg, objs: objs ? objs.filter((o) => o.st !== 'hidden') : null }); }
      if (p === '/hit' && m === 'POST') {
        const b = (await body(req, 300)) || {};
        if (HITS.includes(b.k) && !(await limited(env, 'h' + ip, 200, 36e5))) {
          const q = [env.DB.prepare('INSERT INTO ds_hits(d,k,n) VALUES(?,?,1) ON CONFLICT(d,k) DO UPDATE SET n=n+1').bind(day(), b.k)];
          if (OHITS.includes(b.k) && IDRE.test(b.o || '')) q.push(env.DB.prepare('INSERT INTO ds_oh(d,o,k,n) VALUES(?,?,?,1) ON CONFLICT(d,o,k) DO UPDATE SET n=n+1').bind(day(), b.o, b.k));
          await env.DB.batch(q);
        }
        return J({ ok: 1 });
      }
      if (p === '/lead' && m === 'POST') {
        const b = await body(req, 6000); if (!b || !LKIND.includes(b.kind) || !S(b.msg, 1500)) return J({ error: 'bad' }, 400);
        if (await limited(env, 'q' + ip, 10, 36e5)) return J({ error: 'many' }, 429);
        await env.DB.prepare('INSERT INTO ds_leads(ts,kind,name,msg,obj,lang,st,note) VALUES(?,?,?,?,?,?,?,?)').bind(Date.now(), b.kind, S(b.name, 80), S(b.msg, 1500), IDRE.test(b.obj || '') ? b.obj : '', b.lang === 'kk' ? 'kk' : 'ru', 'new', '').run();
        return J({ ok: 1 });
      }
      if (p === '/status' && m === 'GET') return J({ pass: !!(await kvGet(env, 'pass')) });
      if (p === '/login' && m === 'POST') {
        if (await limited(env, 'l' + ip, 8, 9e5)) return J({ error: 'many' }, 429);
        const b = (await body(req, 2000)) || {}, st = await kvGet(env, 'pass'), pw = S(b.password, 100);
        if (!st) { if (!b.create) return J({ error: 'setup' }, 503); if (pw.length < 8) return J({ error: 'short' }, 400); const ns = hex(crypto.getRandomValues(new Uint8Array(16))); await kvSet(env, 'pass', ns + ':' + (await pbk(pw, ns))); return J({ token: await token(env) }); }
        const [salt, h] = st.split(':'); if (!same(h, await pbk(pw, salt))) return J({ error: 'wrong' }, 401);
        await env.DB.prepare('DELETE FROM ds_rl WHERE k=?').bind('l' + ip).run(); return J({ token: await token(env) });
      }
      if (!p.startsWith('/admin')) return J({ error: 'notfound' }, 404);
      if (!(await authed(req, env))) return J({ error: 'auth' }, 401);
      if (p === '/admin/all' && m === 'GET') {
        const oh = async (n) => (await env.DB.prepare('SELECT o,k,SUM(n) AS n FROM ds_oh WHERE d>=? GROUP BY o,k').bind(day(n - 1)).all()).results || [];
        const [cfg, objs, h, leads, o7, o30, o90] = await Promise.all([kvJson(env, 'cfg'), kvJson(env, 'objs'), env.DB.prepare('SELECT d,k,n FROM ds_hits WHERE d>=? ORDER BY d').bind(day(89)).all(), env.DB.prepare('SELECT * FROM ds_leads ORDER BY id DESC LIMIT 500').all(), oh(7), oh(30), oh(90)]);
        return J({ cfg, objs, hits: h.results || [], today: day(), leads: leads.results || [], oh: { 7: o7, 30: o30, 90: o90 } });
      }
      if (p === '/admin/cfg' && m === 'PUT') {
        const b = await body(req); if (!b) return J({ error: 'big' }, 400); const c = cleanCfg(b), old = ckeys(await kvJson(env, 'cfg')), keep = ckeys(c); await kvSet(env, 'cfg', JSON.stringify(c));
        for (const k of old) if (!keep.has(k)) await env.PHOTOS.delete(k); return J({ ok: 1, cfg: c });
      }
      if (p === '/admin/objs' && m === 'PUT') {
        const b = await body(req); if (!b || !Array.isArray(b.objs)) return J({ error: 'big' }, 400);
        const seen = new Set(), objs = b.objs.slice(0, 1000).map(cleanObj).filter((o) => { if (!o || seen.has(o.id)) return false; seen.add(o.id); return true; });
        const old = await kvJson(env, 'objs'), keep = okeys(objs); await kvSet(env, 'objs', JSON.stringify(objs)); for (const k of okeys(old)) if (!keep.has(k)) await env.PHOTOS.delete(k);
        return J({ ok: 1, objs });
      }
      if (p === '/admin/lead' && m === 'PUT') { const b = (await body(req, 4000)) || {}, id = N(b.id, 0, 1e12); if (!id || !LST.includes(b.st)) return J({ error: 'bad' }, 400); await env.DB.prepare('UPDATE ds_leads SET st=?, note=? WHERE id=?').bind(b.st, S(b.note, 600), id).run(); return J({ ok: 1 }); }
      if (p === '/admin/lead' && m === 'DELETE') { const id = N(u.searchParams.get('id'), 0, 1e12); if (id) await env.DB.prepare('DELETE FROM ds_leads WHERE id=?').bind(id).run(); return J({ ok: 1 }); }
      if (p === '/admin/photo' && m === 'POST') { const a = await req.arrayBuffer(), h = new Uint8Array(a.slice(0, 3)); if (a.byteLength > 3e6 || h[0] !== 0xff || h[1] !== 0xd8) return J({ error: 'jpeg' }, 400); const k = crypto.randomUUID() + '.jpg'; await env.PHOTOS.put(k, a, { httpMetadata: { contentType: 'image/jpeg' } }); return J({ key: k }); }
      if (p === '/admin/photo' && m === 'DELETE') { const k = u.searchParams.get('k') || ''; if (KEYRE.test(k) && !okeys(await kvJson(env, 'objs')).has(k) && !ckeys(await kvJson(env, 'cfg')).has(k)) await env.PHOTOS.delete(k); return J({ ok: 1 }); }
      if (p === '/admin/password' && m === 'POST') { const b = (await body(req, 2000)) || {}, st = await kvGet(env, 'pass'), [salt, h] = (st || ':').split(':'); if (await limited(env, 'c' + ip, 8, 9e5)) return J({ error: 'many' }, 429); if (!same(h, await pbk(S(b.old, 100), salt))) return J({ error: 'wrong' }, 400); if (S(b.new, 100).length < 8) return J({ error: 'short' }, 400); const ns = hex(crypto.getRandomValues(new Uint8Array(16))); await kvSet(env, 'pass', ns + ':' + (await pbk(S(b.new, 100), ns))); return J({ ok: 1, token: await token(env, true) }); }
      return J({ error: 'notfound' }, 404);
    } catch (err) { console.error(err); return J({ error: 'server' }, 500); }
  },
};
