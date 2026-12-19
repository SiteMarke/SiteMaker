// Тан-век (Павлодар) — API сайта: объекты, фото (R2), контакты и тексты, статистика. Привязки: DB (D1), PHOTOS (R2).
// Таблицы (создать один раз в D1):
//   CREATE TABLE IF NOT EXISTS tv_kv (k TEXT PRIMARY KEY, v TEXT);
//   CREATE TABLE IF NOT EXISTS tv_rl (k TEXT PRIMARY KEY, n INTEGER, t INTEGER);
//   CREATE TABLE IF NOT EXISTS tv_hits (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k));
//   CREATE TABLE IF NOT EXISTS tv_oh (d TEXT, o TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, o, k));   — счётчики по каждому объекту
//   CREATE TABLE IF NOT EXISTS tv_leads (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, kind TEXT, name TEXT, phone TEXT, msg TEXT, obj TEXT, st TEXT, note TEXT);   — заявки с сайта
// Пароль: строка tv_kv с k='pass', v='<соль>:<pbkdf2-sha256, 100000 итераций, hex>'.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', 'Access-Control-Max-Age': '86400' };
const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const S = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const N = (v, lo, hi) => { const x = Number(String(v == null ? '' : v).replace(',', '.').replace(/[^\d.-]/g, '')); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : 0; };
const day = (off = 0) => new Date(Date.now() + 5 * 36e5 - off * 864e5).toISOString().slice(0, 10);
const TYPES = ['flat', 'new', 'house', 'com'], STAT = ['active', 'hidden', 'sold'], HITS = ['visit', 'wa', 'call', 'obj', 'ad'], OHITS = ['obj', 'wa', 'call'];
const LKIND = ['pick', 'sell', 'view', 'call', 'mort'], LST = ['new', 'work', 'done'], OIDRE = /^[A-Za-z0-9_-]{1,60}$/;
// таблицы заявок и счётчиков по объектам могут быть ещё не созданы — тогда отдаём null, а не ошибку
const soft = async (f) => { try { return await f(); } catch (x) { return null; } };
const KEYRE = /^[0-9a-f-]{36}\.jpg$/, PATHRE = /^[a-zA-Z0-9_\-./]{1,120}$/;
async function pbk(pw, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, k, 256)); }
async function mac(sec, t) { const k = await crypto.subtle.importKey('raw', enc.encode(sec), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode(t))); }
const same = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const kvGet = async (e, k) => { const r = await e.DB.prepare('SELECT v FROM tv_kv WHERE k=?').bind(k).first(); return r ? r.v : null; };
const kvSet = (e, k, v) => e.DB.prepare('INSERT INTO tv_kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(k, v).run();
const kvJson = async (e, k) => { try { return JSON.parse((await kvGet(e, k)) || 'null'); } catch (x) { return null; } };
async function limited(e, key, max, ms) { const now = Date.now(), r = await e.DB.prepare('SELECT n,t FROM tv_rl WHERE k=?').bind(key).first(); if (!r || now - r.t > ms) { await e.DB.prepare('INSERT INTO tv_rl(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=1,t=excluded.t').bind(key, now).run(); return false; } if (r.n >= max) return true; await e.DB.prepare('UPDATE tv_rl SET n=n+1 WHERE k=?').bind(key).run(); return false; }
async function authed(req, e) { const t = (req.headers.get('Authorization') || '').replace(/^Bearer /, ''), [exp, sig] = t.split('.'); if (!exp || !sig || +exp < Date.now()) return false; const sec = await kvGet(e, 'secret'); return !!sec && same(sig, await mac(sec, exp)); }
async function token(e) { let sec = await kvGet(e, 'secret'); if (!sec) { sec = hex(crypto.getRandomValues(new Uint8Array(32))); await kvSet(e, 'secret', sec); } const exp = String(Date.now() + 30 * 864e5); return exp + '.' + (await mac(sec, exp)); }
const body = async (r, max = 900000) => { try { const t = await r.text(); if (t.length > max) return null; return JSON.parse(t || '{}') || {}; } catch (x) { return null; } };
const list = (a, max, f) => (Array.isArray(a) ? a.slice(0, max).map(f).filter(Boolean) : []);

const link = (v) => { let u = S(v, 300); if (!u) return ''; if (/^@?[\w.]{2,40}$/.test(u) && u.indexOf('.') < 0) u = 'https://instagram.com/' + u.replace(/^@/, ''); else if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { const x = new URL(u); return /^https?:$/.test(x.protocol) && x.hostname.indexOf('.') > 0 ? x.href.slice(0, 300) : ''; } catch (e) { return ''; } };
function cleanCfg(b) {
  const o = {};
  ['phone', 'phone2', 'wa', 'address', 'hours', 'insta', 'gis', 'rating'].forEach((k) => { o[k] = S(b[k], 200); });
  o.wa = o.wa.replace(/\D/g, '').slice(0, 15); o.insta = o.insta.replace(/^@/, '');
  o.reviews_n = Math.round(N(b.reviews_n, 0, 99999));
  o.team = list(b.team, 20, (t) => (t && S(t.name, 80) ? { id: S(t.id, 40).replace(/[^a-z0-9_-]/gi, '') || 'm' + Math.random().toString(36).slice(2, 8), name: S(t.name, 80), role: S(t.role, 120), phone: S(t.phone, 30), note: S(t.note, 400), photo: KEYRE.test(t.photo || '') ? t.photo : '' } : null));
  o.reviews = list(b.reviews, 40, (r) => (r && S(r.text, 1500) ? { name: S(r.name, 80) || 'Клиент', text: S(r.text, 1500) } : null));
  o.sv = list(b.sv, 12, (s) => (Array.isArray(s) && S(s[1], 80) ? [S(s[0], 8), S(s[1], 80), S(s[2], 400), S(s[3], 200)] : null));
  o.faq = list(b.faq, 20, (f) => (Array.isArray(f) && S(f[0], 200) ? [S(f[0], 200), S(f[1], 1500)] : null));
  o.ads = list(b.ads, 30, (x) => (x && S(x.title, 100) ? { id: S(x.id, 40).replace(/[^a-z0-9_-]/gi, '') || 'a' + Math.random().toString(36).slice(2, 8), tag: S(x.tag, 40), title: S(x.title, 100), text: S(x.text, 600), phone: S(x.phone, 30), url: link(x.url), photo: KEYRE.test(x.photo || '') ? x.photo : '' } : null));
  o.t = {}; if (b.t && typeof b.t === 'object') Object.keys(b.t).slice(0, 200).forEach((k) => { if (/^[a-z0-9_]{1,30}$/.test(k) && S(b.t[k], 1500)) o.t[k] = S(b.t[k], 1500); });
  return o;
}
function cleanObj(b, i) {
  if (!b || typeof b !== 'object') return null;
  const o = { id: S(b.id, 60).replace(/[^a-z0-9_-]/gi, '') || 'o' + Date.now().toString(36) + i, type: TYPES.includes(b.type) ? b.type : 'flat', status: STAT.includes(b.status) ? b.status : 'active' };
  o.rooms = Math.round(N(b.rooms, 0, 30)); o.title = S(b.title, 120); o.jk = S(b.jk, 80); o.addr = S(b.addr, 160);
  o.area = N(b.area, 0, 1e6); o.kitchen = N(b.kitchen, 0, 1e4); o.land = N(b.land, 0, 1e6); o.floor = S(b.floor, 12); o.floors = Math.round(N(b.floors, 0, 200)); o.year = Math.round(N(b.year, 0, 2100));
  o.wall = S(b.wall, 40); o.price = Math.round(N(b.price, 0, 1e12)); o.agent = S(b.agent, 40); o.top = !!b.top;
  o.tags = list(b.tags, 8, (t) => S(t, 40)); o.feat = list(b.feat, 24, (t) => S(t, 240)); o.text = S(b.text, 3000); o.video = S(b.video, 40).replace(/[^A-Za-z0-9_-]/g, '');
  if (Array.isArray(b.photos)) o.photos = list(b.photos, 40, (p) => (p && PATHRE.test(p.b || '') ? { b: p.b, t: PATHRE.test(p.t || '') ? p.t : p.b } : null));
  else if (b.photos && PATHRE.test(b.photos.dir || '')) o.photos = { dir: b.photos.dir, n: Math.round(N(b.photos.n, 0, 60)) };
  if (!o.title) return null;
  ['rooms', 'jk', 'addr', 'area', 'kitchen', 'land', 'floor', 'floors', 'year', 'wall', 'agent', 'text', 'video'].forEach((k) => { if (!o[k]) delete o[k]; });
  if (!o.top) delete o.top; if (!o.tags.length) delete o.tags; if (!o.feat.length) delete o.feat; if (Array.isArray(o.photos) && !o.photos.length) delete o.photos;
  return o;
}
const r2keys = (objs, cfg) => { const s = new Set(); (objs || []).forEach((o) => { if (Array.isArray(o.photos)) o.photos.forEach((p) => { [p.b, p.t].forEach((k) => { if (KEYRE.test(k)) s.add(k); }); }); }); ((cfg && cfg.team) || []).concat((cfg && cfg.ads) || []).forEach((t) => { if (KEYRE.test(t.photo || '')) s.add(t.photo); }); return s; };

// таблицы создаются сами при первом запросе
const DDL = ['CREATE TABLE IF NOT EXISTS tv_kv (k TEXT PRIMARY KEY, v TEXT)', 'CREATE TABLE IF NOT EXISTS tv_rl (k TEXT PRIMARY KEY, n INTEGER, t INTEGER)', 'CREATE TABLE IF NOT EXISTS tv_hits (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))', 'CREATE TABLE IF NOT EXISTS tv_oh (d TEXT, o TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, o, k))', 'CREATE TABLE IF NOT EXISTS tv_leads (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, kind TEXT, name TEXT, phone TEXT, msg TEXT, obj TEXT, st TEXT, note TEXT)'];
let READY = false;
const ensure = async (e) => { if (READY) return; await e.DB.batch(DDL.map((q) => e.DB.prepare(q))); READY = true; };

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    await ensure(env);
    const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '') || '/', m = req.method, ip = req.headers.get('CF-Connecting-IP') || '0';
    try {
      if (p === '/data' && m === 'GET') { const [cfg, objs] = await Promise.all([kvJson(env, 'cfg'), kvJson(env, 'objs')]); return J({ cfg, objs: objs ? objs.filter((o) => o.status !== 'hidden') : null }); }
      if (p.startsWith('/p/') && m === 'GET') { const k = p.slice(3); const o = KEYRE.test(k) ? await env.PHOTOS.get(k) : null; return o ? new Response(o.body, { headers: { ...CORS, 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } }) : new Response('not found', { status: 404, headers: CORS }); }
      if (p === '/hit' && m === 'POST') {
        const b = (await body(req, 300)) || {};
        if (HITS.includes(b.k) && !(await limited(env, 'h' + ip, 150, 36e5))) {
          await env.DB.prepare('INSERT INTO tv_hits(d,k,n) VALUES(?,?,1) ON CONFLICT(d,k) DO UPDATE SET n=n+1').bind(day(), b.k).run();
          if (OHITS.includes(b.k) && OIDRE.test(b.o || '')) await soft(() => env.DB.prepare('INSERT INTO tv_oh(d,o,k,n) VALUES(?,?,?,1) ON CONFLICT(d,o,k) DO UPDATE SET n=n+1').bind(day(), b.o, b.k).run());
        }
        return J({ ok: 1 });
      }
      if (p === '/lead' && m === 'POST') {
        const b = await body(req, 6000); if (!b) return J({ error: 'Слишком длинное сообщение' }, 400);
        const phone = S(b.phone, 30), dg = phone.replace(/\D/g, ''); if (dg.length < 10 || dg.length > 15) return J({ error: 'Укажите номер телефона полностью' }, 400);
        if (await limited(env, 'q' + ip, 8, 36e5)) return J({ error: 'Слишком много заявок. Позвоните нам, пожалуйста' }, 429);
        await env.DB.prepare('INSERT INTO tv_leads(ts,kind,name,phone,msg,obj,st,note) VALUES(?,?,?,?,?,?,?,?)').bind(Date.now(), LKIND.includes(b.kind) ? b.kind : 'call', S(b.name, 80), phone, S(b.msg, 1500), OIDRE.test(b.obj || '') ? b.obj : '', 'new', '').run();
        return J({ ok: 1 });
      }
      if (p === '/status' && m === 'GET') return J({ pass: !!(await kvGet(env, 'pass')) });
      if (p === '/login' && m === 'POST') {
        if (await limited(env, 'l' + ip, 8, 9e5)) return J({ error: 'Много попыток. Подождите 15 минут' }, 429);
        const b = (await body(req, 2000)) || {}, st = await kvGet(env, 'pass');
        if (!st) { const pw = S(b.password, 100); if (!b.create) return J({ error: 'Пароль ещё не задан', setup: 1 }, 503); if (pw.length < 8) return J({ error: 'Пароль: минимум 8 символов' }, 400); const ns = hex(crypto.getRandomValues(new Uint8Array(16))); await kvSet(env, 'pass', ns + ':' + (await pbk(pw, ns))); return J({ token: await token(env) }); }
        const [salt, h] = st.split(':'); if (!same(h, await pbk(S(b.password, 100), salt))) return J({ error: 'Неверный пароль' }, 401);
        await env.DB.prepare('DELETE FROM tv_rl WHERE k=?').bind('l' + ip).run(); return J({ token: await token(env) });
      }
      if (!p.startsWith('/admin')) return J({ error: 'Не найдено' }, 404);
      if (!(await authed(req, env))) return J({ error: 'Войдите снова' }, 401);
      if (p === '/admin/all' && m === 'GET') {
        const ohq = (n) => soft(async () => (await env.DB.prepare('SELECT o,k,SUM(n) AS n FROM tv_oh WHERE d>=? GROUP BY o,k').bind(day(n - 1)).all()).results || []);
        const [cfg, objs, h, leads, o7, o30, o90] = await Promise.all([kvJson(env, 'cfg'), kvJson(env, 'objs'), env.DB.prepare('SELECT d,k,n FROM tv_hits WHERE d>=? ORDER BY d').bind(day(89)).all(),
          soft(async () => (await env.DB.prepare('SELECT id,ts,kind,name,phone,msg,obj,st,note FROM tv_leads ORDER BY id DESC LIMIT 500').all()).results || []), ohq(7), ohq(30), ohq(90)]);
        return J({ cfg, objs, hits: h.results || [], today: day(), leads, oh: o7 && o30 && o90 ? { 7: o7, 30: o30, 90: o90 } : null });
      }
      if (p === '/admin/cfg' && m === 'PUT') { const b = await body(req); if (!b) return J({ error: 'Слишком большой объём данных' }, 400); const c = cleanCfg(b), old = await kvJson(env, 'cfg'), keep = r2keys(await kvJson(env, 'objs'), c); for (const k of r2keys([], old)) if (!keep.has(k)) await env.PHOTOS.delete(k); await kvSet(env, 'cfg', JSON.stringify(c)); return J({ ok: 1, cfg: c }); }
      if (p === '/admin/objs' && m === 'PUT') {
        const b = await body(req); if (!b || !Array.isArray(b.objs)) return J({ error: 'Слишком большой объём данных' }, 400);
        const seen = new Set(), objs = b.objs.slice(0, 500).map(cleanObj).filter((o) => { if (!o || seen.has(o.id)) return false; seen.add(o.id); return true; });
        const old = await kvJson(env, 'objs'), keep = r2keys(objs, await kvJson(env, 'cfg')); for (const k of r2keys(old, null)) if (!keep.has(k)) await env.PHOTOS.delete(k);
        await kvSet(env, 'objs', JSON.stringify(objs)); return J({ ok: 1, objs });
      }
      if (p === '/admin/lead' && m === 'PUT') { const b = (await body(req, 4000)) || {}, id = Math.round(N(b.id, 0, 1e12)); if (!id || !LST.includes(b.st)) return J({ error: 'Неверные данные' }, 400); await env.DB.prepare('UPDATE tv_leads SET st=?, note=? WHERE id=?').bind(b.st, S(b.note, 600), id).run(); return J({ ok: 1 }); }
      if (p === '/admin/lead' && m === 'DELETE') { const id = Math.round(N(u.searchParams.get('id'), 0, 1e12)); if (id) await env.DB.prepare('DELETE FROM tv_leads WHERE id=?').bind(id).run(); return J({ ok: 1 }); }
      if (p === '/admin/photo' && m === 'POST') { const a = await req.arrayBuffer(), h = new Uint8Array(a.slice(0, 3)); if (a.byteLength > 3e6 || h[0] !== 0xff || h[1] !== 0xd8) return J({ error: 'Нужно фото JPEG до 3 МБ' }, 400); const k = crypto.randomUUID() + '.jpg'; await env.PHOTOS.put(k, a, { httpMetadata: { contentType: 'image/jpeg' } }); return J({ key: k }); }
      if (p === '/admin/photo' && m === 'DELETE') { const k = u.searchParams.get('k') || ''; if (KEYRE.test(k)) await env.PHOTOS.delete(k); return J({ ok: 1 }); }
      if (p === '/admin/password' && m === 'POST') { const b = (await body(req, 2000)) || {}, st = await kvGet(env, 'pass'), [salt, h] = (st || ':').split(':'); if (!same(h, await pbk(S(b.old, 100), salt))) return J({ error: 'Текущий пароль неверный' }, 400); if (S(b.new, 100).length < 8) return J({ error: 'Новый пароль: минимум 8 символов' }, 400); const ns = hex(crypto.getRandomValues(new Uint8Array(16))); await kvSet(env, 'pass', ns + ':' + (await pbk(S(b.new, 100), ns))); return J({ ok: 1 }); }
      return J({ error: 'Не найдено' }, 404);
    } catch (err) { console.error(err); return J({ error: 'Ошибка сервера, попробуйте ещё раз' }, 500); }
  },
};
