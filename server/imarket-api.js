// iMARKET — API магазина: товары, фото (R2), заявки, настройки, статистика. Привязки: DB (D1), PHOTOS (R2).
const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', 'Access-Control-Max-Age': '86400' };
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const S = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);
const N = (v, lo, hi) => { const x = Math.round(Number(String(v).replace(/[^\d.-]/g, ''))); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : 0; };
const CATS = ['used', 'iphone', 'ipad', 'mac', 'audio', 'dyson', 'ps', 'acc'], STAT = ['in', 'res', 'sold', 'hid'], OST = ['new', 'work', 'done', 'lost'], HITS = ['visit', 'wa', 'call', 'item'];
const CFG = ['phone', 'wa', 'insta', 'gis', 'address', 'address_kk', 'place', 'from', 'to', 'rating', 'ratings', 'reviews', 'promo_on', 'promo_until', 'promo', 'promo_kk'];
const day = () => new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10);
async function pbk(pw, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 20000 }, k, 256)); }
async function mac(sec, t) { const k = await crypto.subtle.importKey('raw', enc.encode(sec), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode(t))); }
const same = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const kvGet = async (e, k) => { const r = await e.DB.prepare('SELECT v FROM im_kv WHERE k=?').bind(k).first(); return r ? r.v : null; };
const kvSet = (e, k, v) => e.DB.prepare('INSERT INTO im_kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(k, v).run();
const row = (r) => ({ id: r.id, cat: r.cat, name: r.name, mem: r.mem, bat: r.bat, price: r.price, color: r.color, note: r.note, photo: r.photo, status: r.status });
function item(b) { return { cat: CATS.includes(b.cat) ? b.cat : 'used', name: S(b.name, 80), mem: N(b.mem, 0, 8192), bat: N(b.bat, 0, 100), price: N(b.price, 0, 99999999), color: S(b.color, 40), note: S(b.note, 200), photo: S(b.photo, 80), status: STAT.includes(b.status) ? b.status : 'in' }; }
const ins = (e, i) => e.DB.prepare('INSERT INTO im_items(cat,name,mem,bat,price,color,note,photo,status,ts) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(i.cat, i.name, i.mem, i.bat, i.price, i.color, i.note, i.photo, i.status, Date.now());
async function limited(e, key, max, ms) { const now = Date.now(), r = await e.DB.prepare('SELECT n,t FROM im_rl WHERE k=?').bind(key).first(); if (!r || now - r.t > ms) { await e.DB.prepare('INSERT INTO im_rl(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=1,t=excluded.t').bind(key, now).run(); return false; } if (r.n >= max) return true; await e.DB.prepare('UPDATE im_rl SET n=n+1 WHERE k=?').bind(key).run(); return false; }
async function authed(req, e) { const t = (req.headers.get('Authorization') || '').replace(/^Bearer /, ''), [exp, sig] = t.split('.'); if (!exp || !sig || +exp < Date.now()) return false; const sec = await kvGet(e, 'secret'); return !!sec && same(sig, await mac(sec, exp)); }
async function token(e) { let sec = await kvGet(e, 'secret'); if (!sec) { sec = hex(crypto.getRandomValues(new Uint8Array(32))); await kvSet(e, 'secret', sec); } const exp = String(Date.now() + 30 * 864e5); return exp + '.' + await mac(sec, exp); }
const body = async (r) => { try { const t = await r.text(); if (t.length > 400000) return {}; return JSON.parse(t || '{}') || {}; } catch (x) { return {}; } };
const touch = (e) => kvSet(e, 'updated', day());

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '') || '/', m = req.method, ip = req.headers.get('CF-Connecting-IP') || '0';
    try {
      if (p === '/data' && m === 'GET') {
        const [it, cfg, upd] = await Promise.all([env.DB.prepare("SELECT * FROM im_items WHERE status IN ('in','res') ORDER BY id").all(), kvGet(env, 'cfg'), kvGet(env, 'updated')]);
        return J({ items: it.results.map(row), cfg: { ...JSON.parse(cfg || '{}'), updated: upd || '' } });
      }
      if (p.startsWith('/p/') && m === 'GET') { const o = await env.PHOTOS.get(p.slice(3)); return o ? new Response(o.body, { headers: { ...CORS, 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } }) : J({ error: 'Фото не найдено' }, 404); }
      if (p === '/hit' && m === 'POST') { const b = await body(req); if (HITS.includes(b.k) && !(await limited(env, 'h' + ip, 120, 36e5))) await env.DB.prepare('INSERT INTO im_hits(d,k,n) VALUES(?,?,1) ON CONFLICT(d,k) DO UPDATE SET n=n+1').bind(day(), b.k).run(); return J({ ok: 1 }); }
      if (p === '/order' && m === 'POST') {
        const b = await body(req), name = S(b.name, 80), phone = S(b.phone, 30);
        if (phone.replace(/\D/g, '').length < 10) return J({ error: 'Укажите телефон полностью' }, 400);
        if (await limited(env, 'o' + ip, 8, 36e5)) return J({ error: 'Слишком много заявок подряд. Напишите в WhatsApp' }, 429);
        await env.DB.prepare('INSERT INTO im_orders(ts,type,name,phone,text,total,status,note) VALUES(?,?,?,?,?,?,?,?)').bind(Date.now(), ['buy', 'trade', 'ask'].includes(b.type) ? b.type : 'ask', name, phone, S(b.text, 1500), N(b.total, 0, 99999999), 'new', '').run();
        return J({ ok: 1 });
      }
      if (p === '/login' && m === 'POST') {
        if (await limited(env, 'l' + ip, 8, 9e5)) return J({ error: 'Много попыток. Подождите 15 минут' }, 429);
        const b = await body(req), st = await kvGet(env, 'pass'); if (!st) return J({ error: 'Пароль ещё не задан' }, 503);
        const [salt, h] = st.split(':'); if (!same(h, await pbk(S(b.password, 100), salt))) return J({ error: 'Неверный пароль' }, 401);
        await env.DB.prepare('DELETE FROM im_rl WHERE k=?').bind('l' + ip).run(); return J({ token: await token(env) });
      }
      if (!p.startsWith('/admin')) return J({ error: 'Не найдено' }, 404);
      if (!(await authed(req, env))) return J({ error: 'Войдите снова' }, 401);
      if (p === '/admin/all' && m === 'GET') {
        const since = new Date(Date.now() + 5 * 36e5 - 29 * 864e5).toISOString().slice(0, 10);
        const [it, or, h, cfg, upd] = await Promise.all([env.DB.prepare('SELECT * FROM im_items ORDER BY id').all(), env.DB.prepare('SELECT * FROM im_orders ORDER BY id DESC LIMIT 500').all(), env.DB.prepare('SELECT d,k,n FROM im_hits WHERE d>=?').bind(since).all(), kvGet(env, 'cfg'), kvGet(env, 'updated')]);
        return J({ items: it.results.map(row), orders: or.results, hits: h.results, today: day(), cfg: { ...JSON.parse(cfg || '{}'), updated: upd || '' } });
      }
      if (p === '/admin/item' && m === 'POST') { const i = item(await body(req)); if (!i.name) return J({ error: 'Укажите название' }, 400); const r = await ins(env, i).run(); await touch(env); return J({ ok: 1, id: r.meta.last_row_id }); }
      if (p === '/admin/import' && m === 'POST') {
        const b = await body(req), L = (Array.isArray(b.items) ? b.items : []).slice(0, 500).map((x) => item({ ...x, cat: 'used' })).filter((x) => x.name && x.price);
        if (!L.length) return J({ error: 'В списке нет ни одной строки с ценой' }, 400);
        const q = L.map((i) => ins(env, i)); if (b.replace) q.unshift(env.DB.prepare("DELETE FROM im_items WHERE cat='used'"));
        await env.DB.batch(q); await touch(env); return J({ ok: 1, n: L.length });
      }
      let x = p.match(/^\/admin\/item\/(\d+)$/);
      if (x && m === 'PUT') { const i = item(await body(req)); if (!i.name) return J({ error: 'Укажите название' }, 400); await env.DB.prepare('UPDATE im_items SET cat=?,name=?,mem=?,bat=?,price=?,color=?,note=?,photo=?,status=? WHERE id=?').bind(i.cat, i.name, i.mem, i.bat, i.price, i.color, i.note, i.photo, i.status, +x[1]).run(); await touch(env); return J({ ok: 1 }); }
      if (x && m === 'DELETE') { const r = await env.DB.prepare('SELECT photo FROM im_items WHERE id=?').bind(+x[1]).first(); if (r && r.photo) await env.PHOTOS.delete(r.photo); await env.DB.prepare('DELETE FROM im_items WHERE id=?').bind(+x[1]).run(); await touch(env); return J({ ok: 1 }); }
      x = p.match(/^\/admin\/order\/(\d+)$/);
      if (x && m === 'PUT') { const b = await body(req); await env.DB.prepare('UPDATE im_orders SET status=?,note=? WHERE id=?').bind(OST.includes(b.status) ? b.status : 'new', S(b.note, 600), +x[1]).run(); return J({ ok: 1 }); }
      if (x && m === 'DELETE') { await env.DB.prepare('DELETE FROM im_orders WHERE id=?').bind(+x[1]).run(); return J({ ok: 1 }); }
      if (p === '/admin/cfg' && m === 'PUT') { const b = await body(req), o = {}; CFG.forEach((k) => { if (b[k] === undefined) return; o[k] = k === 'promo_on' ? !!b[k] : ['from', 'to', 'ratings', 'reviews'].includes(k) ? N(b[k], 0, 99999) : S(b[k], 200); }); o.wa = String(o.wa || '').replace(/\D/g, ''); if (!/^https:\/\//.test(o.gis || '')) o.gis = ''; await kvSet(env, 'cfg', JSON.stringify(o)); return J({ ok: 1 }); }
      if (p === '/admin/photo' && m === 'POST') { const a = await req.arrayBuffer(), h = new Uint8Array(a.slice(0, 3)); if (a.byteLength > 3e6 || h[0] !== 0xff || h[1] !== 0xd8) return J({ error: 'Нужно фото JPEG до 3 МБ' }, 400); const k = crypto.randomUUID() + '.jpg'; await env.PHOTOS.put(k, a); return J({ key: k }); }
      if (p === '/admin/password' && m === 'POST') { const b = await body(req), st = await kvGet(env, 'pass'), [salt, h] = (st || ':').split(':'); if (!same(h, await pbk(S(b.old, 100), salt))) return J({ error: 'Текущий пароль неверный' }, 400); if (S(b.new, 100).length < 8) return J({ error: 'Новый пароль: минимум 8 символов' }, 400); const ns = hex(crypto.getRandomValues(new Uint8Array(12))); await kvSet(env, 'pass', ns + ':' + await pbk(S(b.new, 100), ns)); await env.DB.prepare("DELETE FROM im_kv WHERE k='secret'").run(); return J({ token: await token(env) }); }
      return J({ error: 'Не найдено' }, 404);
    } catch (err) { console.error(err); return J({ error: 'Ошибка сервера, попробуйте ещё раз' }, 500); }
  }
};
