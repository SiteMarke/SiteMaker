// Алина Кабышева, риелтор (Астана) — API сайта: объекты, фото (R2), тексты и контакты, заявки, статистика. Привязки: DB (D1), PHOTOS (R2).
// Таблицы (создать один раз в D1):
//   CREATE TABLE IF NOT EXISTS ak_kv (k TEXT PRIMARY KEY, v TEXT);                         — cfg, objs, rev, pass, setup, secret
//   CREATE TABLE IF NOT EXISTS ak_rl (k TEXT PRIMARY KEY, n INTEGER, t INTEGER);           — ограничение частоты
//   CREATE TABLE IF NOT EXISTS ak_hits (d TEXT, k TEXT, o TEXT, n INTEGER, PRIMARY KEY (d, k, o));
//   CREATE TABLE IF NOT EXISTS ak_leads (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, kind TEXT, name TEXT, phone TEXT, msg TEXT, st TEXT, note TEXT);
// Пароль Алина придумывает сама по одноразовой ссылке admin.html#setup=<код>: в ak_kv лежит k='setup', v=sha256(код).
// Забыла пароль — записать новый 'setup' и отправить новую ссылку.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', 'Access-Control-Max-Age': '86400' };
const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const S = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const N = (v, lo, hi) => { const x = Number(String(v == null ? '' : v).replace(',', '.').replace(/[^\d.-]/g, '')); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : 0; };
const day = (off = 0) => new Date(Date.now() + 5 * 36e5 - off * 864e5).toISOString().slice(0, 10);
const TYPES = ['flat', 'house', 'com', 'land'], STAT = ['active', 'hidden', 'sold'], HITS = ['visit', 'wa', 'call', 'obj'], LST = ['new', 'work', 'done'];
const IDRE = /^[A-Za-z0-9_-]{1,60}$/, KEYRE = /^[0-9a-f-]{36}\.jpg$/, PATHRE = /^img\/[a-z0-9-]{1,40}\/\d{1,2}(-s)?\.webp$/;
const okPhoto = (k) => typeof k === 'string' && (KEYRE.test(k) || PATHRE.test(k));
async function pbk(pw, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, k, 256)); }
async function mac(sec, t) { const k = await crypto.subtle.importKey('raw', enc.encode(sec), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode(t))); }
const sha = async (t) => hex(await crypto.subtle.digest('SHA-256', enc.encode(t)));
const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const kvGet = async (e, k) => { const r = await e.DB.prepare('SELECT v FROM ak_kv WHERE k=?').bind(k).first(); return r ? r.v : null; };
const kvSet = (e, k, v) => e.DB.prepare('INSERT INTO ak_kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(k, v).run();
const kvJson = async (e, k) => { try { return JSON.parse((await kvGet(e, k)) || 'null'); } catch (x) { return null; } };
async function limited(e, key, max, ms) {
  const now = Date.now(), r = await e.DB.prepare('SELECT n,t FROM ak_rl WHERE k=?').bind(key).first();
  if (!r || now - r.t > ms) { await e.DB.prepare('INSERT INTO ak_rl(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=1,t=excluded.t').bind(key, now).run(); return false; }
  if (r.n >= max) return true;
  await e.DB.prepare('UPDATE ak_rl SET n=n+1 WHERE k=?').bind(key).run(); return false;
}
async function authed(req, e) { const t = (req.headers.get('Authorization') || '').replace(/^Bearer /, ''), [exp, sig] = t.split('.'); if (!exp || !sig || !(+exp > Date.now())) return false; const sec = await kvGet(e, 'secret'); return !!sec && same(sig, await mac(sec, exp)); }
async function token(e) { let sec = await kvGet(e, 'secret'); if (!sec) { sec = hex(crypto.getRandomValues(new Uint8Array(32))); await kvSet(e, 'secret', sec); } const exp = String(Date.now() + 60 * 864e5); return exp + '.' + (await mac(sec, exp)); }
// новый пароль: меняем и ключ входов, чтобы старые устройства вышли
async function setPass(e, pw) { const ns = hex(crypto.getRandomValues(new Uint8Array(16))); await kvSet(e, 'pass', ns + ':' + (await pbk(pw, ns))); await kvSet(e, 'secret', hex(crypto.getRandomValues(new Uint8Array(32)))); return token(e); }
const body = async (r, max = 900000) => { try { const t = await r.text(); if (t.length > max) return null; return JSON.parse(t || '{}') || {}; } catch (x) { return null; } };
const list = (a, max, f) => (Array.isArray(a) ? a.slice(0, max).map(f).filter(Boolean) : []);
const url = (v) => { let u = S(v, 300); if (!u) return ''; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { const x = new URL(u); return /^https?:$/.test(x.protocol) && x.hostname.indexOf('.') > 0 ? x.href.slice(0, 300) : ''; } catch (e) { return ''; } };

function cleanCfg(b) {
  const o = {};
  [['phone', 30], ['hero_t', 90], ['hero_p', 300], ['about', 900], ['quote', 300], ['exp', 40], ['exp_t', 120], ['mate', 80], ['mate_tel', 30]].forEach(([k, n]) => { o[k] = S(b[k], n); });
  o.wa = S(b.wa, 30).replace(/\D/g, '').replace(/^8(\d{10})$/, '7$1').slice(0, 15); o.insta = S(b.insta, 40).replace(/^@/, '').replace(/[^\w.]/g, '');
  o.portrait = KEYRE.test(b.portrait || '') ? b.portrait : '';
  o.rate = N(b.rate, 0, 40);
  o.stories = list(b.stories, 10, (x) => (x && S(x.t, 100) && url(x.u) ? { t: S(x.t, 100), u: url(x.u) } : null));
  o.faq = list(b.faq, 20, (f) => (Array.isArray(f) && S(f[0], 200) && S(f[1], 1500) ? [S(f[0], 200), S(f[1], 1500)] : null));
  return o;
}
function cleanObj(b, i) {
  if (!b || typeof b !== 'object' || !S(b.title, 120)) return null;
  const o = { id: IDRE.test(b.id || '') ? b.id : 'o' + Date.now().toString(36) + i, type: TYPES.includes(b.type) ? b.type : 'flat', status: STAT.includes(b.status) ? b.status : 'active' };
  if (b.rent) o.rent = true;
  o.title = S(b.title, 120); o.jk = S(b.jk, 80); o.addr = S(b.addr, 160); o.dev = S(b.dev, 60); o.ceil = S(b.ceil, 20); o.text = S(b.text, 3000);
  o.rooms = Math.round(N(b.rooms, 0, 50)); o.area = N(b.area, 0, 1e6); o.floor = Math.round(N(b.floor, 0, 200)); o.floors = Math.round(N(b.floors, 0, 200)); o.levels = Math.round(N(b.levels, 0, 20)); o.year = Math.round(N(b.year, 0, 2100));
  o.price = Math.round(N(b.price, 0, 1e12)); o.from = Math.round(N(b.from, 0, 1e9));
  o.video = S(b.video, 40).replace(/[^A-Za-z0-9_-]/g, '');
  o.feat = list(b.feat, 24, (t) => S(t, 240));
  o.photos = list(b.photos, 40, (p) => (p && okPhoto(p.b) ? { b: p.b, t: okPhoto(p.t) ? p.t : p.b } : null));
  Object.keys(o).forEach((k) => { if ((o[k] === '' || o[k] === 0) && k !== 'price') delete o[k]; });
  return o;
}
const keysOf = (objs, cfg) => { const s = new Set(); (objs || []).forEach((o) => (Array.isArray(o.photos) ? o.photos : []).forEach((p) => [p.b, p.t].forEach((k) => { if (KEYRE.test(k)) s.add(k); }))); if (cfg && KEYRE.test(cfg.portrait || '')) s.add(cfg.portrait); return s; };
const sweep = async (e, was, now) => { const del = [...was].filter((k) => !now.has(k)); if (del.length) await e.PHOTOS.delete(del.slice(0, 1000)); };

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '') || '/', m = req.method, ip = req.headers.get('CF-Connecting-IP') || '0';
    try {
      if (p === '/data' && m === 'GET') { const [cfg, objs] = await Promise.all([kvJson(env, 'cfg'), kvJson(env, 'objs')]); return J({ cfg, objs: objs ? objs.filter((o) => o.status === 'active') : null }); }
      if (p.startsWith('/p/') && m === 'GET') { const k = p.slice(3), o = KEYRE.test(k) ? await env.PHOTOS.get(k) : null; return o ? new Response(o.body, { headers: { ...CORS, 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } }) : new Response('not found', { status: 404, headers: CORS }); }
      if (p === '/hit' && m === 'POST') {
        const b = (await body(req, 300)) || {};
        if (HITS.includes(b.k) && !(await limited(env, 'h' + ip, 150, 36e5))) await env.DB.prepare('INSERT INTO ak_hits(d,k,o,n) VALUES(?,?,?,1) ON CONFLICT(d,k,o) DO UPDATE SET n=n+1').bind(day(), b.k, IDRE.test(b.o || '') ? b.o : '').run();
        return J({ ok: 1 });
      }
      if (p === '/lead' && m === 'POST') {
        const b = await body(req, 6000); if (!b) return J({ error: 'Слишком длинное сообщение' }, 400);
        const phone = S(b.phone, 30), dg = phone.replace(/\D/g, ''); if (dg.length < 10 || dg.length > 15) return J({ error: 'Укажите номер телефона полностью' }, 400);
        if (await limited(env, 'q' + ip, 8, 36e5)) return J({ error: 'Слишком много заявок подряд. Напишите в WhatsApp' }, 429);
        await env.DB.prepare('INSERT INTO ak_leads(ts,kind,name,phone,msg,st,note) VALUES(?,?,?,?,?,?,?)').bind(Date.now(), b.kind === 'sell' ? 'sell' : 'pick', S(b.name, 80), phone, S(b.msg, 1500), 'new', '').run();
        return J({ ok: 1 });
      }
      if ((p === '/setup' || p === '/setup/check') && m === 'POST') {
        if (await limited(env, 's' + ip, 20, 9e5)) return J({ error: 'Много попыток. Подождите 15 минут' }, 429);
        const b = (await body(req, 2000)) || {}, h = await kvGet(env, 'setup');
        if (!h || !same(h, await sha(S(b.key, 100)))) return J({ error: 'Ссылка уже использована или устарела. Войдите со своим паролем' }, 403);
        if (p === '/setup/check') return J({ ok: 1 });
        const pw = S(b.password, 100); if (pw.length < 8) return J({ error: 'Пароль: минимум 8 символов' }, 400);
        const d = await env.DB.prepare("DELETE FROM ak_kv WHERE k='setup' AND v=?").bind(h).run(); if (!d.meta.changes) return J({ error: 'Ссылка уже использована' }, 403);
        return J({ token: await setPass(env, pw) });
      }
      if (p === '/login' && m === 'POST') {
        if (await limited(env, 'l' + ip, 8, 9e5)) return J({ error: 'Много попыток. Подождите 15 минут' }, 429);
        const b = (await body(req, 2000)) || {}, st = await kvGet(env, 'pass'); if (!st) return J({ error: 'Сначала откройте ссылку, по которой создаётся пароль' }, 503);
        const [salt, h] = st.split(':'); if (!same(h, await pbk(S(b.password, 100), salt))) return J({ error: 'Неверный пароль' }, 401);
        await env.DB.prepare('DELETE FROM ak_rl WHERE k=?').bind('l' + ip).run(); return J({ token: await token(env) });
      }
      if (!p.startsWith('/admin')) return J({ error: 'Не найдено' }, 404);
      if (!(await authed(req, env))) return J({ error: 'Войдите снова' }, 401);
      if (p === '/admin/all' && m === 'GET') {
        const [cfg, objs, rev, h, l] = await Promise.all([kvJson(env, 'cfg'), kvJson(env, 'objs'), kvGet(env, 'rev'),
          env.DB.prepare('SELECT d,k,o,n FROM ak_hits WHERE d>=?').bind(day(29)).all(), env.DB.prepare('SELECT id,ts,kind,name,phone,msg,st,note FROM ak_leads ORDER BY id DESC LIMIT 500').all()]);
        return J({ cfg, objs, rev: +rev || 0, hits: h.results || [], leads: l.results || [], today: day() });
      }
      if (p === '/admin/cfg' && m === 'PUT') { const b = await body(req); if (!b) return J({ error: 'Слишком большой объём данных' }, 400); const c = cleanCfg(b); if (c.wa.length < 10) return J({ error: 'Проверьте номер WhatsApp' }, 400); const old = await kvJson(env, 'cfg'); await kvSet(env, 'cfg', JSON.stringify(c)); await sweep(env, keysOf([], old), keysOf([], c)); return J({ ok: 1, cfg: c }); }
      if (p === '/admin/objs' && m === 'PUT') {
        const b = await body(req); if (!b || !Array.isArray(b.objs)) return J({ error: 'Слишком большой объём данных' }, 400);
        const rev = +(await kvGet(env, 'rev')) || 0; if (+b.rev !== rev) return J({ error: 'Список уже изменили на другом устройстве. Обновите страницу' }, 409);
        const seen = new Set(), objs = b.objs.slice(0, 500).map(cleanObj).filter((o) => { if (!o || seen.has(o.id)) return false; seen.add(o.id); return true; });
        const old = await kvJson(env, 'objs'); await kvSet(env, 'objs', JSON.stringify(objs)); await kvSet(env, 'rev', String(rev + 1)); await sweep(env, keysOf(old), keysOf(objs));
        return J({ ok: 1, objs, rev: rev + 1 });
      }
      if (p === '/admin/lead' && m === 'PUT') { const b = (await body(req, 4000)) || {}, id = Math.round(N(b.id, 0, 1e12)); if (!id || !LST.includes(b.st)) return J({ error: 'Неверные данные' }, 400); await env.DB.prepare('UPDATE ak_leads SET st=?, note=? WHERE id=?').bind(b.st, S(b.note, 600), id).run(); return J({ ok: 1 }); }
      if (p === '/admin/lead' && m === 'DELETE') { const id = Math.round(N(u.searchParams.get('id'), 0, 1e12)); if (id) await env.DB.prepare('DELETE FROM ak_leads WHERE id=?').bind(id).run(); return J({ ok: 1 }); }
      if (p === '/admin/photo' && m === 'POST') { const a = await req.arrayBuffer(), h = new Uint8Array(a.slice(0, 3)); if (a.byteLength > 3e6 || h[0] !== 0xff || h[1] !== 0xd8) return J({ error: 'Нужно фото JPEG до 3 МБ' }, 400); const k = crypto.randomUUID() + '.jpg'; await env.PHOTOS.put(k, a, { httpMetadata: { contentType: 'image/jpeg' } }); return J({ key: k }); }
      if (p === '/admin/photo' && m === 'DELETE') { const k = u.searchParams.get('k') || ''; if (KEYRE.test(k) && !keysOf(await kvJson(env, 'objs'), await kvJson(env, 'cfg')).has(k)) await env.PHOTOS.delete(k); return J({ ok: 1 }); }
      if (p === '/admin/password' && m === 'POST') { if (await limited(env, 'l' + ip, 8, 9e5)) return J({ error: 'Много попыток. Подождите 15 минут' }, 429); const b = (await body(req, 2000)) || {}, [salt, h] = ((await kvGet(env, 'pass')) || ':').split(':'); if (!same(h, await pbk(S(b.old, 100), salt))) return J({ error: 'Текущий пароль неверный' }, 400); const pw = S(b.new, 100); if (pw.length < 8) return J({ error: 'Новый пароль: минимум 8 символов' }, 400); return J({ token: await setPass(env, pw) }); }
      return J({ error: 'Не найдено' }, 404);
    } catch (err) { console.error(err); return J({ error: 'Ошибка сервера, попробуйте ещё раз' }, 500); }
  },
};
