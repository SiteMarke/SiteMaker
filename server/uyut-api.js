// «Уют» (Тараз): API сайта. Объекты, кабинеты с правами, заявки, фото (R2), статистика.
// Привязки: DB (D1, общая база sites, таблицы uy_*), PHOTOS (R2, uyut-photos).
// Таблицы создаёт server/uyut-setup.sql, объекты берутся из server/uyut-seed.json.
// Пароли, секрет подписи и код первого входа хранятся только в базе и только в виде хеша, здесь их нет.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,Authorization', 'Access-Control-Max-Age': '86400' };
const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
class Err extends Error { constructor(m, s = 400) { super(m); this.s = s; } }
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const STR = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const NUM = (v, hi = 1e12) => { const x = parseFloat(String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.')); return Number.isFinite(x) && x !== 0 ? Math.min(hi, Math.max(-hi, x)) : null; };
const INT = (v, hi = 1e6) => { const x = NUM(v, hi); return x == null ? null : Math.round(x); };
const ONE = (v, a) => (a.includes(v) ? v : a[0]);
const dg = (v) => String(v || '').replace(/\D/g, '');
const login10 = (v) => { const d = dg(v); return d.length >= 10 ? d.slice(-10) : ''; };
const day = (off = 0) => new Date(Date.now() + 5 * 36e5 - off * 864e5).toISOString().slice(0, 10);
const URLH = (v) => { const u = STR(v, 400); if (!u) return ''; try { const x = new URL(/^https?:/i.test(u) ? u : 'https://' + u); return /^https?:$/.test(x.protocol) && x.hostname.includes('.') ? x.href : ''; } catch (e) { return ''; } };
const R2KEY = /^[0-9a-f-]{36}\.jpg$/, STKEY = /^g\/[\w-]{5,20}\/\d{1,2}(-s)?\.webp$/;
const PKEY = (k) => (typeof k === 'string' && (R2KEY.test(k) || STKEY.test(k)) ? k : '');
const STAT = ['active', 'pending', 'hidden', 'deposit', 'sold'], KIND = ['flat', 'house', 'commercial', 'land', 'business'];
const ALLP = ['objects', 'publish', 'all_objects', 'stats_all', 'texts', 'team'], DEFP = ['objects'];
const LTYPE = ['pick', 'sell', 'view', 'ask'], LST = ['new', 'work', 'done'];

/* ---------- пароли и вход ---------- */
async function pbk(pw, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, k, 256)); }
const same = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
async function mkPass(pw) { if (String(pw || '').length < 6) throw new Err('Пароль должен быть не короче 6 символов'); const salt = hex(crypto.getRandomValues(new Uint8Array(12))); return salt + ':' + (await pbk(String(pw).slice(0, 100), salt)); }
async function okPass(pw, h) { const [salt, x] = String(h || ':').split(':'); return !!salt && !!x && same(x, await pbk(String(pw || '').slice(0, 100), salt)); }
async function mac(sec, t) { const k = await crypto.subtle.importKey('raw', enc.encode(sec), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode(t))); }
const q = (e, s, ...a) => e.DB.prepare(s).bind(...a);
const kvGet = async (e, k) => { const r = await q(e, 'SELECT v FROM uy_kv WHERE k=?', k).first(); return r ? r.v : null; };
const kvSet = (e, k, v) => q(e, 'INSERT INTO uy_kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, v).run();
const kvJson = async (e, k, d) => { try { return JSON.parse((await kvGet(e, k)) || 'null') ?? d; } catch (x) { return d; } };
async function secret(e) { let s = await kvGet(e, 'secret'); if (!s) { await q(e, 'INSERT OR IGNORE INTO uy_kv(k,v) VALUES(?,?)', 'secret', hex(crypto.getRandomValues(new Uint8Array(32)))).run(); s = await kvGet(e, 'secret'); } return s; }
async function limited(e, key, max, ms) { const now = Date.now(), r = await q(e, 'SELECT n,t FROM uy_rl WHERE k=?', key).first(); if (!r || now - r.t > ms) { await q(e, 'INSERT INTO uy_rl(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=1,t=excluded.t', key, now).run(); return false; } if (r.n >= max) return true; await q(e, 'UPDATE uy_rl SET n=n+1 WHERE k=?', key).run(); return false; }
async function token(e, uid, sv) { const b = uid + '.' + sv + '.' + (Date.now() + 60 * 864e5); return b + '.' + (await mac(await secret(e), b)); }
async function who(req, e) {
  const p = (req.headers.get('Authorization') || '').replace(/^Bearer /, '').split('.');
  if (p.length !== 4 || +p[2] < Date.now()) throw new Err('Войдите в кабинет', 401);
  if (!same(p[3], await mac(await secret(e), p.slice(0, 3).join('.')))) throw new Err('Войдите в кабинет', 401);
  if (p[0] === 'owner') { const o = await kvJson(e, 'owner', null); if (!o || String(o.sv) !== p[1]) throw new Err('Войдите в кабинет', 401); return { id: 'owner', role: 'owner', perms: ALLP, login: o.login, name: 'Олег Мун' }; }
  const a = await q(e, 'SELECT a.*, t.data FROM uy_acc a JOIN uy_team t ON t.id=a.id WHERE a.id=?', p[0]).first();
  if (!a || String(a.sv) !== p[1]) throw new Err('Войдите в кабинет', 401);
  const m = { ...JSON.parse(a.data), id: a.id };
  return { id: a.id, role: a.role === 'admin' ? 'admin' : 'agent', perms: a.role === 'admin' ? ALLP : JSON.parse(a.perms || '[]'), login: a.login, name: m.name, member: m };
}
const can = (u, p) => u.role !== 'agent' || u.perms.includes(p);
const need = (u, p) => { if (!can(u, p)) throw new Err('Нет доступа', 403); };
const boss = (u) => { if (u.role === 'agent') throw new Err('Это может только руководитель', 403); };
async function log(e, u, txt) { await e.DB.batch([q(e, 'INSERT INTO uy_log(ts,who,txt) VALUES(?,?,?)', Date.now(), u.name, STR(txt, 300)), q(e, 'DELETE FROM uy_log WHERE id < (SELECT MAX(id) FROM uy_log) - 300')]); }
async function loginFree(e, l, id) { const o = await kvJson(e, 'owner', {}); if (o.login === l && id !== 'owner') throw new Err('Этот номер уже занят логином руководителя'); const a = await q(e, 'SELECT id FROM uy_acc WHERE login=? AND id<>?', l, id).first(); if (a) throw new Err('Кабинет с таким номером уже есть'); }

/* ---------- данные ---------- */
const row = (r) => ({ ...JSON.parse(r.data), id: r.id, agent: r.agent, status: r.status, created: r.created, views: r.views });
const pub = (o) => { const { note, ...x } = o; return x; };
const teamAll = async (e) => (await q(e, 'SELECT id,data FROM uy_team ORDER BY ord,id').all()).results.map((r) => ({ ...JSON.parse(r.data), id: r.id }));
function cleanMember(b, was = {}) {
  const o = { ...was }; delete o.id;
  const F = { name: 80, role: 120, role_kz: 120, phone: 30, wa: 30, insta: 60, about: 1000 };
  Object.keys(F).forEach((k) => { if (k in b) o[k] = STR(b[k], F[k]); });
  if ('insta' in b) o.insta = o.insta.replace(/^.*instagram\.com\//, '').replace(/^@/, '').replace(/[/?].*$/, '');
  if ('photo' in b) o.photo = PKEY(b.photo);
  if ('hidden' in b) o.hidden = !!b.hidden;
  if (!o.name) throw new Err('Укажите имя');
  return o;
}
function cleanObj(b) {
  const o = {
    deal: ONE(b.deal, ['sale', 'rent']), rent_period: ONE(b.rent_period, ['month', 'day']), city: 'taraz', kind: ONE(b.kind, KIND),
    rooms: INT(b.rooms, 50), price: INT(b.price, 1e11), price_old: INT(b.price_old, 1e11), area: NUM(b.area, 1e6), area_live: NUM(b.area_live, 1e6), area_kitchen: NUM(b.area_kitchen, 1e4), land: NUM(b.land, 1e6),
    floor: INT(b.floor, 200), floors: INT(b.floors, 200), year: INT(b.year, 2100), x: INT(b.x, 9000), y: INT(b.y, 9000), checked: INT(b.checked, 1e14), sold_at: INT(b.sold_at, 1e14), ceiling: NUM(b.ceiling, 20),
    video: URLH(b.video), photos: (Array.isArray(b.photos) ? b.photos : []).slice(0, 30).map((p) => ({ b: PKEY(p && p.b), t: PKEY(p && p.t) || PKEY(p && p.b), w: INT(p && p.w, 2e4), h: INT(p && p.h, 2e4) })).filter((p) => p.b),
  };
  const T = { material: 40, condition: 40, complex: 80, district: 80, address: 160, bathroom: 40, balcony: 40, heating: 40, parking: 40, furniture: 40, purpose: 80, title: 120, title_kz: 120, descr: 6000, descr_kz: 6000, address_kz: 160, note: 1500 };
  Object.keys(T).forEach((k) => { o[k] = STR(b[k], T[k]); });
  ['approx', 'mortgage', 'pledge', 'bargain', 'urgent', 'exchange'].forEach((k) => { o[k] = b[k] === true || b[k] === 'true' || b[k] === 'on' || b[k] === 1; });
  if (/^[\w-]{5,20}$/.test(b.code || '')) o.code = b.code;
  if (o.x == null || o.y == null) { delete o.x; delete o.y; }
  Object.keys(o).forEach((k) => { if (o[k] === null || o[k] === '' || o[k] === false) delete o[k]; });
  return o;
}
function cleanContent(b) {
  const o = {}, F = { phone: 30, phone2: 30, phone3: 30, wa: 20, address: 200, address_kz: 200, hours: 200, hours_kz: 200, insta: 60 };
  Object.keys(F).forEach((k) => { o[k] = STR(b[k], F[k]); });
  o.wa = dg(o.wa); if (/^8\d{10}$/.test(o.wa)) o.wa = '7' + o.wa.slice(1); o.insta = o.insta.replace(/^.*instagram\.com\//, '').replace(/^@/, '').replace(/[/?].*$/, '');
  return o;
}
const TR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', ә: 'a', і: 'i', ң: 'n', ғ: 'g', ү: 'u', ұ: 'u', қ: 'k', ө: 'o', һ: 'h' };
const slug = (s) => String(s).toLowerCase().split('').map((c) => (c in TR ? TR[c] : /[a-z0-9]/.test(c) ? c : '-')).join('').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 34) || 'sotrudnik';
async function usedPhoto(e, k) { const a = await q(e, 'SELECT 1 FROM uy_obj WHERE instr(data,?)>0 LIMIT 1', k).first(); return a || (await q(e, 'SELECT 1 FROM uy_team WHERE instr(data,?)>0 LIMIT 1', k).first()); }
async function r2all(e) { const out = []; let cursor; do { const r = await e.PHOTOS.list({ cursor, limit: 1000 }); out.push(...r.objects); cursor = r.truncated ? r.cursor : null; } while (cursor && out.length < 60000); return out; }
const body = async (req, max = 300000) => { const t = await req.text(); if (t.length > max) throw new Err('Слишком много данных', 413); try { return JSON.parse(t || '{}') || {}; } catch (x) { throw new Err('Неверный запрос'); } };
const hitUp = (e, k, a) => q(e, 'INSERT INTO uy_hits(d,k,a,n) VALUES(?,?,?,1) ON CONFLICT(d,k,a) DO UPDATE SET n=n+1', day(), k, a || '');

async function admin(req, e, url, seg, m) {
  const u = await who(req, e), p = url.pathname, [, sec, a1, a2] = seg;
  if (p === '/admin/me') {
    if (m === 'GET') { if (u.id !== 'owner') await q(e, 'UPDATE uy_acc SET last=? WHERE id=?', Date.now(), u.id).run(); return J({ role: u.role, perms: u.perms, member: u.member || null, login: u.login }); }
    if (m === 'PUT') {
      if (!u.member) throw new Err('Нет профиля');
      const b = await body(req); delete b.hidden; delete b.role; delete b.role_kz;
      const x = cleanMember(b, u.member), l = login10(x.phone); if (!l) throw new Err('Укажите телефон полностью: это логин');
      await loginFree(e, l, u.id);
      await e.DB.batch([q(e, 'UPDATE uy_team SET data=? WHERE id=?', JSON.stringify(x), u.id), q(e, 'UPDATE uy_acc SET login=? WHERE id=?', l, u.id)]);
      return J({ member: { ...x, id: u.id } });
    }
  }
  if (p === '/admin/me/password' && m === 'POST') {
    const b = await body(req), a = await q(e, 'SELECT pass,sv FROM uy_acc WHERE id=?', u.id).first();
    if (!a || (await limited(e, 'cp:' + u.id, 8, 9e5)) || !(await okPass(b.old, a.pass))) throw new Err('Текущий пароль неверный');
    await q(e, 'UPDATE uy_acc SET pass=? WHERE id=?', await mkPass(b.new), u.id).run(); return J({ ok: true });
  }
  if ((p === '/admin/password' || p === '/admin/owner-login') && m === 'POST') {
    if (u.role !== 'owner') throw new Err('Это может только руководитель', 403);
    const b = await body(req), o = await kvJson(e, 'owner', {});
    if ((await limited(e, 'cp:owner', 8, 9e5)) || !(await okPass(p === '/admin/password' ? b.old : b.password, o.pass))) throw new Err('Текущий пароль неверный');
    if (p === '/admin/password') { o.pass = await mkPass(b.new); await kvSet(e, 'owner', JSON.stringify(o)); return J({ ok: true }); }
    const l = login10(b.login); if (!l) throw new Err('Введите номер полностью'); await loginFree(e, l, 'owner'); o.login = l; await kvSet(e, 'owner', JSON.stringify(o)); return J({ login: l });
  }
  if (p === '/admin/objects' && m === 'GET') {
    const r = can(u, 'all_objects') ? await q(e, 'SELECT * FROM uy_obj ORDER BY created DESC').all() : await q(e, 'SELECT * FROM uy_obj WHERE agent=? ORDER BY created DESC', u.id).all();
    return J({ items: r.results.map(row) });
  }
  if (sec === 'object') {
    need(u, 'objects');
    const mineOnly = !can(u, 'all_objects');
    if (m === 'POST' && !a1) {
      const b = await body(req), o = cleanObj(b); let st = ONE(b.status, STAT), ag = STR(b.agent, 40);
      if (mineOnly || !(await q(e, 'SELECT 1 FROM uy_team WHERE id=?', ag).first())) ag = u.member ? u.id : ((await teamAll(e))[0] || {}).id || 'office';
      if (!can(u, 'publish') && st !== 'hidden') st = 'pending'; if (st === 'active' || st === 'deposit') o.checked = Date.now(); if (st === 'sold') o.sold_at = Date.now();
      const r = await q(e, 'INSERT INTO uy_obj(agent,status,created,updated,views,data) VALUES(?,?,?,?,0,?) RETURNING *', ag, st, Date.now(), Date.now(), JSON.stringify(o)).first();
      await log(e, u, 'добавил(а) объект № ' + r.id + (st === 'pending' ? ', ждёт проверки' : '')); return J(row(r));
    }
    const id = INT(a1), was = id && (await q(e, 'SELECT * FROM uy_obj WHERE id=?', id).first()); if (!was) throw new Err('Объект не найден', 404);
    if (mineOnly && was.agent !== u.id) throw new Err('Это объект другого сотрудника', 403);
    if (a2 === 'status' && m === 'POST') { // одно нажатие: продаётся, задаток, продано, скрыть
      const b = await body(req), st = ONE(b.status, STAT), o = JSON.parse(was.data); if (st !== b.status) throw new Err('Неверный запрос');
      if (!can(u, 'publish') && (st === 'active' || st === 'deposit') && was.status !== 'active' && was.status !== 'deposit') throw new Err('Опубликовать может только руководитель', 403);
      if (st === 'active' || st === 'deposit') o.checked = Date.now(); if (st === 'sold') o.sold_at = o.sold_at || Date.now(); else delete o.sold_at;
      if ('price' in b && INT(b.price, 1e11)) o.price = INT(b.price, 1e11);
      await q(e, 'UPDATE uy_obj SET status=?,updated=?,data=? WHERE id=?', st, Date.now(), JSON.stringify(o), id).run();
      await log(e, u, { active: was.status === 'active' ? 'подтвердил(а), что продаётся: объект № ' : 'вывел(а) в продажу объект № ', deposit: 'отметил(а) задаток: объект № ', sold: 'отметил(а) проданным объект № ', hidden: 'скрыл(а) объект № ', pending: 'вернул(а) на проверку объект № ' }[st] + id);
      return J(row({ ...was, status: st, data: JSON.stringify(o) }));
    }
    if (m === 'PUT') {
      const b = await body(req), o = cleanObj(b), old = JSON.parse(was.data); if (old.code) o.code = old.code; let st = ONE(b.status, STAT), ag = STR(b.agent, 40);
      if (mineOnly || !(await q(e, 'SELECT 1 FROM uy_team WHERE id=?', ag).first())) ag = was.agent;
      if (!can(u, 'publish') && (st === 'active' || st === 'deposit') && was.status !== 'active' && was.status !== 'deposit') st = 'pending';
      if (st === 'sold') o.sold_at = old.sold_at || (was.status === 'sold' ? null : Date.now()); else delete o.sold_at; if (!o.sold_at) delete o.sold_at;
      if (st === 'active' || st === 'deposit') o.checked = Date.now();
      await q(e, 'UPDATE uy_obj SET agent=?,status=?,updated=?,data=? WHERE id=?', ag, st, Date.now(), JSON.stringify(o), id).run();
      await log(e, u, st === 'sold' && was.status !== 'sold' ? 'отметил(а) объект № ' + id + ' как проданный' : (old.price || 0) !== (o.price || 0) ? 'изменил(а) цену объекта № ' + id : 'изменил(а) объект № ' + id);
      return J(row({ ...was, agent: ag, status: st, data: JSON.stringify(o) }));
    }
    if (m === 'DELETE') {
      await q(e, 'DELETE FROM uy_obj WHERE id=?', id).run();
      const ks = (JSON.parse(was.data).photos || []).flatMap((x) => [x.b, x.t]).filter((k) => R2KEY.test(k)); for (const k of ks) if (!(await usedPhoto(e, k))) await e.PHOTOS.delete(k);
      await log(e, u, 'удалил(а) объект № ' + id); return J({ ok: true });
    }
  }
  if (p === '/admin/content') {
    if (m === 'GET') return J({ ...(await kvJson(e, 'content', {})), team: await teamAll(e) });
    if (m === 'POST') { need(u, 'texts'); await kvSet(e, 'content', JSON.stringify(cleanContent(await body(req)))); await log(e, u, 'изменил(а) контакты сайта'); return J({ ok: true }); }
  }
  if (p === '/admin/team' && m === 'GET') {
    need(u, 'team'); const acc = {};
    (await q(e, 'SELECT id,role,perms,last FROM uy_acc').all()).results.forEach((a) => { acc[a.id] = { role: a.role, perms: JSON.parse(a.perms || '[]'), last: a.last }; });
    return J({ team: await teamAll(e), acc });
  }
  if (p === '/admin/team/order' && m === 'POST') { need(u, 'team'); const ids = ((await body(req)).ids || []).slice(0, 200).map(String); if (ids.length) await e.DB.batch(ids.map((id, i) => q(e, 'UPDATE uy_team SET ord=? WHERE id=?', i, id))); return J({ ok: true }); }
  const guardAdm = async (id) => { if (u.role === 'agent') { const a = await q(e, 'SELECT role FROM uy_acc WHERE id=?', id).first(); if (a && a.role === 'admin') throw new Err('Администратора меняет только руководитель', 403); } };
  if (sec === 'member') {
    need(u, 'team');
    if (m === 'POST' && !a1) {
      const b = await body(req), x = cleanMember(b), base = slug(x.name); let id = base, n = 2;
      while (id === 'owner' || (await q(e, 'SELECT 1 FROM uy_team WHERE id=?', id).first())) id = base + '-' + n++;
      const l = login10(x.phone), ops = [q(e, 'INSERT INTO uy_team(id,ord,data) VALUES(?,(SELECT COALESCE(MAX(ord),0)+1 FROM uy_team),?)', id, JSON.stringify(x))];
      if (b.cabinet) {
        if (!l) throw new Err('Укажите телефон полностью: это логин'); await loginFree(e, l, id);
        const adm = u.role !== 'agent' && b.admin === true, pr = u.role !== 'agent' && Array.isArray(b.perms) ? ALLP.filter((k) => b.perms.includes(k)) : DEFP;
        ops.push(q(e, 'INSERT INTO uy_acc(id,login,pass,role,perms,last,sv) VALUES(?,?,?,?,?,NULL,1)', id, l, await mkPass(b.password), adm ? 'admin' : 'agent', JSON.stringify(pr)));
      }
      await e.DB.batch(ops); await log(e, u, 'добавил(а) сотрудника ' + x.name + (b.cabinet ? ' и открыл(а) кабинет' : '')); return J({ member: { ...x, id } });
    }
    const id = decodeURIComponent(a1 || ''), r = await q(e, 'SELECT data FROM uy_team WHERE id=?', id).first(); if (!r) throw new Err('Сотрудник не найден', 404); await guardAdm(id);
    const was = JSON.parse(r.data);
    if (m === 'PUT') {
      const x = cleanMember(await body(req), was), l = login10(x.phone), a = await q(e, 'SELECT login FROM uy_acc WHERE id=?', id).first(), ops = [q(e, 'UPDATE uy_team SET data=? WHERE id=?', JSON.stringify(x), id)];
      if (a && l !== a.login) { if (!l) throw new Err('Нужен телефон: это логин кабинета'); await loginFree(e, l, id); ops.push(q(e, 'UPDATE uy_acc SET login=? WHERE id=?', l, id)); }
      await e.DB.batch(ops); if (was.photo && was.photo !== x.photo && R2KEY.test(was.photo) && !(await usedPhoto(e, was.photo))) await e.PHOTOS.delete(was.photo);
      return J({ member: { ...x, id } });
    }
    if (m === 'DELETE') {
      if (u.id === id) throw new Err('Нельзя удалить себя'); const rest = (await teamAll(e)).filter((x) => x.id !== id); if (!rest.length) throw new Err('Нужен хотя бы один сотрудник');
      const to = (rest.find((x) => x.id === url.searchParams.get('to')) || rest[0]).id;
      await e.DB.batch([q(e, 'UPDATE uy_obj SET agent=? WHERE agent=?', to, id), q(e, 'UPDATE uy_leads SET agent=? WHERE agent=?', to, id), q(e, 'DELETE FROM uy_acc WHERE id=?', id), q(e, 'DELETE FROM uy_team WHERE id=?', id)]);
      await log(e, u, 'удалил(а) сотрудника ' + was.name); return J({ ok: true });
    }
  }
  if (sec === 'account') {
    need(u, 'team');
    if (m === 'POST') {
      const b = await body(req), id = STR(b.id, 40), r = await q(e, 'SELECT data FROM uy_team WHERE id=?', id).first(); if (!r) throw new Err('Сотрудник не найден', 404); await guardAdm(id);
      const x = JSON.parse(r.data), l = login10(x.phone || x.wa); if (!l) throw new Err('Укажите телефон: это логин'); await loginFree(e, l, id);
      await q(e, "INSERT INTO uy_acc(id,login,pass,role,perms,last,sv) VALUES(?,?,?,'agent',?,NULL,1) ON CONFLICT(id) DO UPDATE SET login=excluded.login,pass=excluded.pass,sv=sv+1", id, l, await mkPass(b.password), JSON.stringify(DEFP)).run();
      await log(e, u, 'выдал(а) доступ в кабинет: ' + x.name); return J({ ok: true });
    }
    const id = decodeURIComponent(a1 || ''); await guardAdm(id);
    if (m === 'PUT') { boss(u); if (id === u.id) throw new Err('Свои права менять нельзя'); const b = await body(req); await q(e, 'UPDATE uy_acc SET role=?,perms=? WHERE id=?', b.admin === true ? 'admin' : 'agent', JSON.stringify(ALLP.filter((k) => (b.perms || []).includes(k))), id).run(); return J({ ok: true }); }
    if (m === 'DELETE') { if (id === u.id) throw new Err('Нельзя закрыть свой кабинет'); await q(e, 'DELETE FROM uy_acc WHERE id=?', id).run(); return J({ ok: true }); }
  }
  if (p === '/admin/leads' && m === 'GET') { const r = can(u, 'all_objects') ? await q(e, 'SELECT * FROM uy_leads ORDER BY id DESC LIMIT 500').all() : await q(e, 'SELECT * FROM uy_leads WHERE agent=? ORDER BY id DESC LIMIT 500', u.id).all(); return J({ items: r.results.map((x) => ({ ...x, data: JSON.parse(x.data || '{}') })) }); }
  if (sec === 'lead' && a1) {
    const id = INT(a1), r = id && (await q(e, 'SELECT * FROM uy_leads WHERE id=?', id).first()); if (!r) throw new Err('Заявка не найдена', 404); const all = can(u, 'all_objects'); if (!all && r.agent !== u.id) throw new Err('Нет доступа', 403);
    if (m === 'PUT') { const b = await body(req); let ag = r.agent; if (all && 'agent' in b) { ag = STR(b.agent, 40); if (ag && !(await q(e, 'SELECT 1 FROM uy_team WHERE id=?', ag).first())) ag = r.agent; } await q(e, 'UPDATE uy_leads SET st=?,note=?,agent=? WHERE id=?', 'st' in b ? ONE(b.st, LST) : r.st, 'note' in b ? STR(b.note, 1000) : r.note, ag, id).run(); return J({ ok: true }); }
    if (m === 'DELETE') { need(u, 'all_objects'); await q(e, 'DELETE FROM uy_leads WHERE id=?', id).run(); return J({ ok: true }); }
  }
  if (p === '/admin/stats' && m === 'GET') {
    const n = Math.max(1, Math.min(90, INT(url.searchParams.get('days')) || 7)), all = can(u, 'stats_all'), from = day(n - 1);
    const h = (await q(e, 'SELECT d,k,a,n FROM uy_hits WHERE d>=?', from).all()).results, os = (await q(e, 'SELECT id,agent,status,views,data FROM uy_obj').all()).results, mine = all ? os : os.filter((o) => o.agent === u.id);
    const days = []; for (let i = n - 1; i >= 0; i--) { const d = day(i), x = h.filter((r) => r.d === d && (all || r.a === u.id || r.k === 'visit')), s = (k) => x.filter((r) => r.k === k).reduce((a, r) => a + r.n, 0); days.push({ d, visit: all ? s('visit') : 0, agent: s('agent'), wa: s('wa'), call: s('call') }); }
    const live = (o) => o.status === 'active' || o.status === 'deposit';
    const ttl = (o) => { const x = JSON.parse(o.data); return x.title || [x.kind === 'flat' ? (x.rooms ? x.rooms + '-комн. квартира' : 'Квартира') : { house: 'Дом', land: 'Участок', commercial: 'Коммерция', business: 'Бизнес' }[x.kind], x.area ? x.area + ' м²' : '', x.address || ''].filter(Boolean).join(', '); };
    const out = { days, objects: { active: mine.filter(live).length, pending: mine.filter((o) => o.status === 'pending').length, views: mine.reduce((a, o) => a + o.views, 0) }, top: mine.filter((o) => o.views && live(o)).sort((a, b) => b.views - a.views).slice(0, 5).map((o) => ({ id: o.id, t: ttl(o), price: JSON.parse(o.data).price, views: o.views })), leads: (await (can(u, 'all_objects') ? q(e, "SELECT COUNT(*) c FROM uy_leads WHERE st='new'") : q(e, "SELECT COUNT(*) c FROM uy_leads WHERE st='new' AND agent=?", u.id)).first()).c };
    if (all) { const acc = {}; (await q(e, 'SELECT id,last FROM uy_acc').all()).results.forEach((a) => { acc[a.id] = a; }); out.agents = (await teamAll(e)).map((t) => { const o = os.filter((x) => x.agent === t.id), s = (k) => h.filter((r) => r.k === k && r.a === t.id).reduce((a, r) => a + r.n, 0); return { id: t.id, name: t.name, photo: t.photo, objects: o.filter((x) => x.status !== 'sold').length, views: o.reduce((a, x) => a + x.views, 0), site: s('agent'), wa: s('wa'), call: s('call'), cabinet: !!acc[t.id], last: acc[t.id] ? acc[t.id].last : null }; }); }
    return J(out);
  }
  if (p === '/admin/log' && m === 'GET') { need(u, 'stats_all'); return J({ items: (await q(e, 'SELECT ts,who,txt FROM uy_log ORDER BY id DESC LIMIT 40').all()).results }); }
  if (p === '/admin/storage' && m === 'GET') { boss(u); const l = await r2all(e); return J({ bytes: l.reduce((a, x) => a + x.size, 0), files: l.length, limit: 10 * 1073741824 }); }
  if (p === '/admin/cleanup' && m === 'POST') { boss(u); let n = 0; for (const x of await r2all(e)) { if (Date.now() - new Date(x.uploaded).getTime() < 864e5 || (await usedPhoto(e, x.key))) continue; await e.PHOTOS.delete(x.key); if (++n >= 200) break; } return J({ deleted: n }); }
  if (p === '/admin/photo') {
    if (m === 'POST') {
      if (await limited(e, 'ph:' + u.id, 600, 36e5)) throw new Err('Слишком много фото за час, подождите немного', 429);
      const b = await req.arrayBuffer(), v = new Uint8Array(b); if (!b.byteLength || b.byteLength > 6e6) throw new Err('Фото слишком большое', 413); if (v[0] !== 0xff || v[1] !== 0xd8) throw new Err('Нужно фото JPG');
      const k = crypto.randomUUID() + '.jpg'; await e.PHOTOS.put(k, b, { httpMetadata: { contentType: 'image/jpeg', cacheControl: 'public, max-age=31536000, immutable' } }); return J({ key: k });
    }
    if (m === 'DELETE') { const k = url.searchParams.get('k') || ''; if (R2KEY.test(k) && !(await usedPhoto(e, k))) await e.PHOTOS.delete(k); return J({ ok: true }); }
  }
  throw new Err('Не найдено', 404);
}

export default {
  async fetch(req, e, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url), p = url.pathname, seg = p.split('/').filter(Boolean), m = req.method, ip = req.headers.get('CF-Connecting-IP') || '0';
    try {
      if (seg[0] === 'p' && m === 'GET' && R2KEY.test(seg[1] || '')) {
        const c = typeof caches !== 'undefined' && caches.default; if (c) { const h = await c.match(req); if (h) return h; }
        const o = await e.PHOTOS.get(seg[1]); if (!o) return new Response('Нет фото', { status: 404, headers: CORS });
        const r = new Response(o.body, { headers: { ...CORS, 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable', ETag: o.httpEtag || '"' + seg[1] + '"' } }); if (c && ctx) ctx.waitUntil(c.put(req, r.clone())); return r;
      }
      if (p === '/objects' && m === 'GET') {
        const [a, s, c, t] = await Promise.all([q(e, "SELECT * FROM uy_obj WHERE status IN ('active','deposit') ORDER BY created DESC LIMIT 1000").all(), q(e, "SELECT * FROM uy_obj WHERE status='sold' ORDER BY created DESC LIMIT 400").all(), kvJson(e, 'content', {}), teamAll(e)]);
        const K = ['id', 'status', 'agent', 'kind', 'rooms', 'price', 'deal', 'area', 'land', 'floor', 'floors', 'district', 'address', 'address_kz', 'title', 'title_kz', 'code', 'video', 'x', 'y', 'created', 'sold_at', 'condition'];
        const less = (o) => { const r = {}; K.forEach((k) => { if (o[k] != null) r[k] = o[k]; }); return r; }; // проданным хватает короткой записи
        return J({ items: a.results.map(row).map(pub), sold: s.results.map(row).map(less), content: { ...c, team: t.filter((x) => !x.hidden) } });
      }
      if (seg[0] === 'object' && seg[1] && m === 'GET') { const r = await q(e, "SELECT * FROM uy_obj WHERE id=? AND status IN ('active','deposit','sold')", INT(seg[1]) || 0).first(); if (!r) throw new Err('Не найдено', 404); return J(pub(row(r))); }
      if (seg[0] === 'view' && seg[1] && m === 'POST') { if (!(await limited(e, 'v:' + ip, 120, 36e5))) await q(e, 'UPDATE uy_obj SET views=views+1 WHERE id=?', INT(seg[1]) || 0).run(); return J({ ok: true }); }
      if (p === '/hit' && m === 'POST') { const b = await body(req, 2000), k = ['visit', 'agent', 'wa', 'call'].find((x) => x === b.k); if (k && !(await limited(e, 'h:' + ip, 200, 36e5))) { const a = STR(b.a, 40); await hitUp(e, k, a && (await q(e, 'SELECT 1 FROM uy_team WHERE id=?', a).first()) ? a : '').run(); } return J({ ok: true }); }
      if (p === '/lead' && m === 'POST') {
        const b = await body(req, 20000); if (b.website) return J({ ok: true }); if (await limited(e, 'l:' + ip, 10, 36e5)) throw new Err('Слишком много заявок, напишите нам в WhatsApp', 429);
        const name = STR(b.name, 80), phone = STR(b.phone, 30); if (dg(phone).length < 10) throw new Err('Укажите телефон');
        const d = {}; Object.entries(b.data && typeof b.data === 'object' ? b.data : {}).slice(0, 20).forEach(([k, v]) => { const x = STR(v, 600); if (x) d[STR(k, 60)] = x; });
        const o = INT(b.obj) ? await q(e, 'SELECT id,agent FROM uy_obj WHERE id=?', INT(b.obj)).first() : null, ag = o ? o.agent : STR(b.agent, 40);
        const okA = ag && (await q(e, 'SELECT 1 FROM uy_team WHERE id=?', ag).first()) ? ag : '';
        await q(e, "INSERT INTO uy_leads(ts,type,name,phone,data,obj,agent,st,note) VALUES(?,?,?,?,?,?,?,'new','')", Date.now(), ONE(b.type, LTYPE), name, phone, JSON.stringify(d), o ? o.id : null, okA).run(); return J({ ok: true });
      }
      if (p === '/login' && m === 'POST') {
        const b = await body(req, 5000), l = login10(b.login); if (await limited(e, 'in:' + ip, 12, 9e5)) throw new Err('Слишком много попыток. Подождите 15 минут', 429); if (l && (await limited(e, 'il:' + l, 20, 9e5))) throw new Err('Слишком много попыток. Подождите 15 минут', 429);
        const o = await kvJson(e, 'owner', null);
        if (l && o && o.login === l) { if (await okPass(b.password, o.pass)) return J({ token: await token(e, 'owner', o.sv) }); throw new Err('Неверный логин или пароль', 403); }
        const a = l && (await q(e, 'SELECT id,pass,sv FROM uy_acc WHERE login=?', l).first());
        if (!(await okPass(b.password, a ? a.pass : 'x:' + '0'.repeat(64)))) throw new Err('Неверный логин или пароль', 403);
        return J({ token: await token(e, a.id, a.sv) });
      }
      if (p === '/setup' && m === 'POST') { // одноразовый код: владелец сам придумывает вход
        const b = await body(req, 5000), h = await kvGet(e, 'setup'); if (await limited(e, 'su:' + ip, 12, 9e5)) throw new Err('Слишком много попыток. Подождите 15 минут', 429);
        if (!h || !same(h, hex(await crypto.subtle.digest('SHA-256', enc.encode(STR(b.code, 80)))))) throw new Err('Ссылка уже использована или неверная', 403);
        if (b.check) return J({ ok: true });
        const l = login10(b.login); if (!l) throw new Err('Введите номер полностью'); await loginFree(e, l, 'owner');
        const was = await kvJson(e, 'owner', {}), o = { login: l, pass: await mkPass(b.password), sv: (was.sv || 0) + 1 };
        await e.DB.batch([q(e, 'INSERT INTO uy_kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', 'owner', JSON.stringify(o)), q(e, "DELETE FROM uy_kv WHERE k='setup'")]);
        return J({ token: await token(e, 'owner', o.sv) });
      }
      if (seg[0] === 'admin') return await admin(req, e, url, seg, m);
      return J({ error: 'Не найдено' }, 404);
    } catch (x) { if (x instanceof Err) return J({ error: x.message }, x.s); console.error(x && x.stack); return J({ error: 'Ошибка сервера, попробуйте ещё раз' }, 500); }
  },
};
