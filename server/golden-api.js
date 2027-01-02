// Golden Home (Павлодар): сервер сайта и кабинета, Cloudflare Worker golden-api.
// Привязки: DB (D1, общая база sites, таблицы gh_*), PHOTOS (R2, golden-photos). Клиенты (gh_leads) хранятся в Казахстане, на Hoster.kz.
// Таблицы создаёт server/golden-setup.sql, первые данные кладёт server/golden-seed.json. Пароли и секрет подписи лежат только в базе и только хешем.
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
const R2KEY = /^[0-9a-f-]{36}\.jpg$/, STKEY = /^(g|img\/o)\/[\w-]{5,20}\/\d{1,2}(-s)?\.webp$/;
const PKEY = (k) => (typeof k === 'string' && (R2KEY.test(k) || STKEY.test(k)) ? k : '');
const STAT = ['active', 'pending', 'hidden', 'deposit', 'sold'], KIND = ['flat', 'house', 'commercial', 'land', 'business'];
const ALLP = ['objects', 'publish', 'mysite', 'all_objects', 'stats_all', 'texts', 'team'], DEFP = ['objects', 'publish', 'mysite'];
const LTYPE = ['pick', 'sell', 'view', 'mort', 'ref', 'cred', 'ask'], LST = ['new', 'work', 'docs', 'bank', 'ok', 'done', 'lost'], LSRC = ['site', 'call', 'wa', 'insta', 'office', 'ref', 'other'], OPENL = "('new','work','docs','bank','ok')";
const DAY = (v) => (/^20\d\d-\d\d-\d\d$/.test(v || '') ? v : ''), CITY = ['pavlodar', 'aksu', 'other'];

/* ---------- пароли и вход ---------- */
async function pbk(pw, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, k, 256)); }
const same = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
async function mkPass(pw) { if (String(pw || '').length < 6) throw new Err('Пароль должен быть не короче 6 символов'); const salt = hex(crypto.getRandomValues(new Uint8Array(12))); return salt + ':' + (await pbk(String(pw).slice(0, 100), salt)); }
async function okPass(pw, h) { const [salt, x] = String(h || ':').split(':'); return !!salt && !!x && same(x, await pbk(String(pw || '').slice(0, 100), salt)); }
async function mac(sec, t) { const k = await crypto.subtle.importKey('raw', enc.encode(sec), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode(t))); }
const q = (e, s, ...a) => e.DB.prepare(s).bind(...a);
const kvGet = async (e, k) => { const r = await q(e, 'SELECT v FROM gh_kv WHERE k=?', k).first(); return r ? r.v : null; };
const kvSet = (e, k, v) => q(e, 'INSERT INTO gh_kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, v).run();
const kvJson = async (e, k, d) => { try { return JSON.parse((await kvGet(e, k)) || 'null') ?? d; } catch (x) { return d; } };
async function secret(e) { let s = await kvGet(e, 'secret'); if (!s) { await q(e, 'INSERT OR IGNORE INTO gh_kv(k,v) VALUES(?,?)', 'secret', hex(crypto.getRandomValues(new Uint8Array(32)))).run(); s = await kvGet(e, 'secret'); } return s; }
async function limited(e, key, max, ms) { const now = Date.now(), r = await q(e, 'SELECT n,t FROM gh_rl WHERE k=?', key).first(); if (!r || now - r.t > ms) { await q(e, 'INSERT INTO gh_rl(k,n,t) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=1,t=excluded.t', key, now).run(); return false; } if (r.n >= max) return true; await q(e, 'UPDATE gh_rl SET n=n+1 WHERE k=?', key).run(); return false; }
async function token(e, uid, sv) { const b = uid + '.' + sv + '.' + (Date.now() + 60 * 864e5); return b + '.' + (await mac(await secret(e), b)); }
async function who(req, e) {
  const p = (req.headers.get('Authorization') || '').replace(/^Bearer /, '').split('.');
  if (p.length !== 4 || +p[2] < Date.now()) throw new Err('Войдите в кабинет', 401);
  if (!same(p[3], await mac(await secret(e), p.slice(0, 3).join('.')))) throw new Err('Войдите в кабинет', 401);
  if (p[0] === 'owner') { const o = await kvJson(e, 'owner', null); if (!o || String(o.sv) !== p[1]) throw new Err('Войдите в кабинет', 401); return { id: 'owner', role: 'owner', perms: ALLP, login: o.login, name: o.name || 'Руководитель' }; }
  const a = await q(e, 'SELECT a.*, t.data FROM gh_acc a JOIN gh_team t ON t.id=a.id WHERE a.id=?', p[0]).first();
  if (!a || String(a.sv) !== p[1]) throw new Err('Войдите в кабинет', 401);
  const m = { ...JSON.parse(a.data), id: a.id };
  return { id: a.id, role: a.role === 'admin' ? 'admin' : 'agent', perms: a.role === 'admin' ? ALLP : JSON.parse(a.perms || '[]'), login: a.login, name: m.name, member: m };
}
const can = (u, p) => u.role !== 'agent' || u.perms.includes(p);
const need = (u, p) => { if (!can(u, p)) throw new Err('Нет доступа', 403); };
const boss = (u) => { if (u.role === 'agent') throw new Err('Это может только руководитель', 403); };
async function log(e, u, txt) { await e.DB.batch([q(e, 'INSERT INTO gh_log(ts,who,txt) VALUES(?,?,?)', Date.now(), u.name, STR(txt, 300)), q(e, 'DELETE FROM gh_log WHERE id < (SELECT MAX(id) FROM gh_log) - 300')]); }
async function loginFree(e, l, id) { const o = await kvJson(e, 'owner', {}); if (o.login === l && id !== 'owner') throw new Err('Этот номер уже занят логином руководителя'); const a = await q(e, 'SELECT id FROM gh_acc WHERE login=? AND id<>?', l, id).first(); if (a) throw new Err('Кабинет с таким номером уже есть'); }

/* ---------- данные ---------- */
const row = (r) => ({ ...JSON.parse(r.data), id: r.id, agent: r.agent, status: r.status, created: r.created, views: r.views });
const pub = (o) => { const { note, ...x } = o; return x; };
const teamAll = async (e) => (await q(e, 'SELECT id,data FROM gh_team ORDER BY ord,id').all()).results.map((r) => ({ ...JSON.parse(r.data), id: r.id }));
const rows3 = (v, n, c) => (Array.isArray(v) ? v.slice(0, n).map((r) => (Array.isArray(r) ? c.map((l, i) => STR(r[i], l)) : null)).filter((r) => r && r[0]) : []);
function cleanSite(s) { s = s && typeof s === 'object' ? s : {}; return { spec: STR(s.spec, 200), quote: STR(s.quote, 300), exp: STR(s.exp, 40), deals: STR(s.deals, 40), area: STR(s.area, 300), off: !!s.off, steps: rows3(s.steps, 10, [80, 500]), prices: rows3(s.prices, 20, [120, 300, 60]), reviews: rows3(s.reviews, 30, [80, 1500]) }; }
function cleanMember(b, was = {}) {
  const o = { ...was }; delete o.id;
  const F = { name: 80, role: 120, role_kz: 120, phone: 30, wa: 30, insta: 60, about: 1000 };
  Object.keys(F).forEach((k) => { if (k in b) o[k] = STR(b[k], F[k]); });
  if ('insta' in b) o.insta = o.insta.replace(/^.*instagram\.com\//, '').replace(/^@/, '').replace(/[/?].*$/, '');
  if ('photo' in b) o.photo = PKEY(b.photo);
  if ('hidden' in b) o.hidden = !!b.hidden;
  if ('site' in b) o.site = cleanSite(b.site);
  if (!o.name) throw new Err('Укажите имя');
  return o;
}
function cleanObj(b) {
  const o = {
    deal: ONE(b.deal, ['sale', 'rent']), rent_period: ONE(b.rent_period, ['month', 'day']), city: ONE(b.city, CITY), kind: ONE(b.kind, KIND),
    rooms: INT(b.rooms, 50), price: INT(b.price, 1e11), price_old: INT(b.price_old, 1e11), area: NUM(b.area, 1e6), area_live: NUM(b.area_live, 1e6), area_kitchen: NUM(b.area_kitchen, 1e4), land: NUM(b.land, 1e6),
    floor: INT(b.floor, 200), floors: INT(b.floors, 200), year: INT(b.year, 2100), lat: NUM(b.lat, 90), lng: NUM(b.lng, 180), ceiling: NUM(b.ceiling, 20),
    video: URLH(b.video), ig: URLH(b.ig), photos: (Array.isArray(b.photos) ? b.photos : []).slice(0, 30).map((p) => ({ b: PKEY(p && p.b), t: PKEY(p && p.t) || PKEY(p && p.b), w: INT(p && p.w, 2e4), h: INT(p && p.h, 2e4) })).filter((p) => p.b),
  };
  const T = { material: 40, condition: 40, complex: 80, district: 80, address: 160, bathroom: 40, balcony: 40, heating: 40, parking: 40, furniture: 40, purpose: 80, title: 120, descr: 6000, near: 1500, note: 1500 };
  Object.keys(T).forEach((k) => { o[k] = STR(b[k], T[k]); });
  ['precise', 'mortgage', 'pledge', 'bargain', 'urgent', 'hot', 'featured', 'exchange', 'newb'].forEach((k) => { o[k] = b[k] === true || b[k] === 'true' || b[k] === 'on' || b[k] === 1; });
  Object.keys(o).forEach((k) => { if (o[k] === null || o[k] === '' || o[k] === false) delete o[k]; });
  return o;
}
function cleanContent(b) {
  const o = {}, F = { phone: 30, phone2: 30, wa: 20, wa2: 20, hours: 120, hours_kz: 120, insta: 60, insta2: 60, gis: 300, rating: 6 };
  Object.keys(F).forEach((k) => { o[k] = STR(b[k], F[k]); });
  o.wa = dg(o.wa); o.wa2 = dg(o.wa2); o.insta = o.insta.replace(/^@/, ''); o.insta2 = o.insta2.replace(/^@/, ''); o.gis = URLH(o.gis); o.reviews_n = INT(b.reviews_n, 1e5) || 0;
  const A = (v, n) => (Array.isArray(v) ? v.slice(0, n) : []);
  o.reviews = A(b.reviews, 60).map((r) => ({ name: STR(r && r.name, 80), date: STR(r && r.date, 40), text: STR(r && r.text, 1500), stars: Math.min(5, Math.max(1, INT(r && r.stars) || 5)) })).filter((r) => r.name && r.text);
  o.offices = A(b.offices, 6).map((r) => { const x = {}; Object.entries({ city: 60, city_kz: 60, address: 200, address_kz: 200, note: 160, note_kz: 160, map_q: 200 }).forEach(([k, n]) => { x[k] = STR(r && r[k], n); }); return x; }).filter((r) => r.address);
  o.cases = A(b.cases, 300).map((r) => ({ code: STR(r && r.code, 30).replace(/[^\w-]/g, ''), ts: Math.max(0, INT(r && r.ts, 9e12) || 0), rooms: INT(r && r.rooms, 20) || 0, city: ['p', 'a', 'x'].includes(r && r.city) ? r.city : 'p', a: r && r.a ? 1 : 0, b: r && r.b ? 1 : 0 })).filter((r) => r.ts && r.rooms);
  const m = b.calc && typeof b.calc === 'object' ? b.calc : {}, lim = (v, lo, hi, d) => { const x = NUM(v, 1e6); return x == null ? d : Math.min(hi, Math.max(lo, x)); };
  o.calc = { r: lim(m.r, 2, 40, 16.5), d: m.d === 0 || m.d === '0' ? 0 : lim(m.d, 0, 90, 20), y: Math.round(lim(m.y, 1, 30, 20)) };
  return o;
}
const TR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', ә: 'a', і: 'i', ң: 'n', ғ: 'g', ү: 'u', ұ: 'u', қ: 'k', ө: 'o', һ: 'h' };
const slug = (s) => String(s).toLowerCase().split('').map((c) => (c in TR ? TR[c] : /[a-z0-9]/.test(c) ? c : '-')).join('').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 34) || 'sotrudnik';
async function usedPhoto(e, k) { const a = await q(e, 'SELECT 1 FROM gh_obj WHERE instr(data,?)>0 LIMIT 1', k).first(); return a || (await q(e, 'SELECT 1 FROM gh_team WHERE instr(data,?)>0 LIMIT 1', k).first()); }
async function r2all(e) { const out = []; let cursor; do { const r = await e.PHOTOS.list({ cursor, limit: 1000 }); out.push(...r.objects); cursor = r.truncated ? r.cursor : null; } while (cursor && out.length < 60000); return out; }
const body = async (req, max = 300000) => { const t = await req.text(); if (t.length > max) throw new Err('Слишком много данных', 413); try { return JSON.parse(t || '{}') || {}; } catch (x) { throw new Err('Неверный запрос'); } };
const hitUp = (e, k, a) => q(e, 'INSERT INTO gh_hits(d,k,a,n) VALUES(?,?,?,1) ON CONFLICT(d,k,a) DO UPDATE SET n=n+1', day(), k, a || '');

/* ---------- CRM: банки, документы, сделка клиента, задачи, расходы. Таблицы gh_leads_* лежат там же, где клиенты: в Казахстане ---------- */
const TKIND = ['call', 'show', 'meet', 'bank', 'doc', 'other'], BST = ['plan', 'sent', 'wait', 'ok', 'no'], BSTN = { plan: 'готовим заявку', sent: 'подали', wait: 'на рассмотрении', ok: 'одобрено', no: 'отказ' };
const TIME = (v) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v || '') ? v : '');
const sp = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const objOf = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), arrOf = (v, n) => (Array.isArray(v) ? v.slice(0, n).filter((x) => x && typeof x === 'object') : []);
const lean = (o) => { Object.keys(o).forEach((k) => { if (o[k] === null || o[k] === '' || o[k] === undefined) delete o[k]; }); return o; };
let crmReady = false;
async function crmInit(e) {
  if (crmReady) return; if ((await kvGet(e, 'crm_v')) !== '1') {
    await e.DB.batch(['CREATE TABLE IF NOT EXISTS gh_leads_crm (id INTEGER PRIMARY KEY, data TEXT, up INTEGER)', 'CREATE TABLE IF NOT EXISTS gh_leads_task (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, agent TEXT, lead INTEGER, obj INTEGER, kind TEXT, d TEXT, tm TEXT, txt TEXT, done INTEGER, res TEXT, who TEXT)', 'CREATE TABLE IF NOT EXISTS gh_leads_exp (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, d TEXT, cat TEXT, sum INTEGER, txt TEXT, who TEXT)'].map((x) => q(e, x)));
    await kvSet(e, 'crm_v', '1');
  } crmReady = true;
}
function cleanCrm(b, was) {
  const o = { ...was };
  if (b.q) { const v = objOf(b.q), x = {}; ['inc', 'inc2', 'co', 'cred', 'cost', 'down', 'otb'].forEach((k) => { x[k] = INT(v[k], 1e11); }); x.term = INT(v.term, 40); x.rooms = INT(v.rooms, 20); ['work', 'x', 'dist'].forEach((k) => { x[k] = STR(v[k], 400); }); ['mar', 'own', 'late', 'city', 'mk'].forEach((k) => { x[k] = STR(v[k], 20); }); o.q = lean(x); }
  if (b.bank) o.bank = arrOf(b.bank, 20).map((r) => lean({ b: STR(r.b, 60), p: STR(r.p, 80), st: ONE(r.st, BST), s: INT(r.s, 1e11), r: NUM(r.r, 100), y: INT(r.y, 40), d: DAY(r.d), ok: INT(r.ok, 1e11), till: DAY(r.till), x: STR(r.x, 400) })).filter((r) => r.b);
  if (b.docs) o.docs = arrOf(b.docs, 40).map((r) => ({ n: STR(r.n, 120), ok: r.ok ? 1 : 0 })).filter((r) => r.n);
  if (b.deal) { const v = objOf(b.deal); o.deal = lean({ sum: INT(v.sum, 1e11), com: INT(v.com, 1e10), d: DAY(v.d), pay: STR(v.pay, 20), pc: v.pc === 0 || v.pc === '0' ? 0 : NUM(v.pc, 100), x: STR(v.x, 400) }); o.deal.pays = arrOf(v.pays, 40).map((r) => ({ d: DAY(r.d) || day(), s: INT(r.s, 1e10) || 0 })).filter((r) => r.s > 0); }
  if (b.calcs) o.calcs = arrOf(b.calcs, 30).map((r) => ({ t: INT(r.t, 1e14) || Date.now(), p: INT(r.p, 1e11) || 0, d: Math.max(0, Math.min(95, +r.d || 0)), y: INT(r.y, 40) || 20, r: Math.max(0, Math.min(100, +r.r || 0)), m: INT(r.m, 1e10) || 0 })).filter((r) => r.p > 0);
  if ('why' in b) { o.why = STR(b.why, 120); if (!o.why) delete o.why; }
  if (b.fit) o.fit = (Array.isArray(b.fit) ? b.fit : []).map((x) => INT(x)).filter(Boolean).slice(-60);
  return o;
}
function crmSay(n, w) { // что изменилось, пишем в историю клиента сами
  const out = [], key = (r) => r.b + '|' + (r.p || ''), old = new Map((w.bank || []).map((r) => [key(r), r]));
  (n.bank || []).forEach((r) => { const p = old.get(key(r)); if (!p || p.st !== r.st) out.push(r.b + (r.p ? ', ' + r.p : '') + ': ' + BSTN[r.st] + (r.st === 'ok' && r.ok ? ' ' + sp(r.ok) + ' ₸' : '')); });
  const d = (x) => (x.docs || []).filter((r) => r.ok).length, D = (n.docs || []).length; if (D && d(n) !== d(w)) out.push('Документы: собрано ' + d(n) + ' из ' + D);
  const P = (x) => ((x.deal || {}).pays || []).reduce((a, r) => a + r.s, 0), a = n.deal || {}, c = w.deal || {}; if (a.com && a.com !== c.com) out.push('Комиссия ' + sp(a.com) + ' ₸' + (a.sum ? ', сумма сделки ' + sp(a.sum) + ' ₸' : '')); if (P(n) > P(w)) out.push('Оплата ' + sp(P(n) - P(w)) + ' ₸');
  if ((n.calcs || []).length > (w.calcs || []).length) { const c = n.calcs[0]; out.push('Расчёт: жильё ' + sp(c.p) + ' ₸, взнос ' + c.d + '%, срок ' + c.y + ' лет, ставка ' + String(c.r).replace('.', ',') + '%. Платёж ' + sp(c.m) + ' ₸ в месяц'); }
  if (n.why && n.why !== w.why) out.push('Причина отказа: ' + n.why);
  const f = (n.fit || []).filter((x) => !(w.fit || []).includes(x)); if (f.length) out.push('Отправили варианты: ' + f.map((x) => '№ ' + x).join(', '));
  return out;
}
function cleanSet(b) {
  const L = (v, n, c) => (Array.isArray(v) ? v.slice(0, n).map((r) => (Array.isArray(r) ? c.map((l, i) => STR(r[i], l)) : null)).filter((r) => r && r[0]) : undefined), N = (v, hi) => { const o = {}; Object.entries(objOf(v)).slice(0, 100).forEach(([k, x]) => { const y = NUM(x, hi); if (y != null && y > 0) o[STR(k, 40)] = y; }); return o; };
  const o = { pc: N(b.pc, 100), plan: N(b.plan, 1e11), tpl: L(b.tpl, 30, [60, 1000, 1000]) };
  if (b.dl) { o.dl = {}; Object.entries(objOf(b.dl)).slice(0, 10).forEach(([k, v]) => { o.dl[STR(k, 10)] = (Array.isArray(v) ? v : []).slice(0, 40).map((x) => STR(x, 120)).filter(Boolean); }); }
  if (Array.isArray(b.progs)) o.progs = arrOf(b.progs, 120).map((r) => lean({ id: STR(r.id, 20), b: STR(r.b, 60), n: STR(r.n, 80), r: NUM(r.r, 100), r2: NUM(r.r2, 100), f: INT(r.f, 100), y: INT(r.y, 40), s: INT(r.s, 1e11), m: (Array.isArray(r.m) ? r.m : []).filter((x) => ['new', 'old', 'house'].includes(x)), w: STR(r.w, 120), x: STR(r.x, 600), g: STR(r.g, 40), sp: r.sp ? 1 : null, off: r.off ? 1 : null })).filter((r) => r.b && r.n);
  return lean(o);
}

async function admin(req, e, url, seg, m) {
  const u = await who(req, e), p = url.pathname, [, sec, a1, a2] = seg;
  if (sec === 'crm' || sec === 'task' || sec === 'exp' || p === '/admin/crmset' || p === '/admin/import' || (sec === 'lead' && m === 'DELETE') || (sec === 'member' && m === 'DELETE')) await crmInit(e);
  if (p === '/admin/me') {
    if (m === 'GET') { if (u.id !== 'owner') await q(e, 'UPDATE gh_acc SET last=? WHERE id=?', Date.now(), u.id).run(); let head = ''; if (u.member && u.member.hidden) head = (await kvJson(e, 'owner', {})).name || ((await kvJson(e, 'setup', [])).find((x) => x.id === 'owner') || {}).name || ''; return J({ role: u.role, perms: u.perms, member: u.member || null, login: u.login, name: u.name, head }); }
    if (m === 'PUT') {
      if (!u.member) throw new Err('Нет профиля'); need(u, 'mysite');
      const b = await body(req); delete b.hidden; delete b.role; delete b.role_kz;
      const x = cleanMember(b, u.member), l = login10(x.phone); if (!l) throw new Err('Укажите телефон полностью: это логин');
      await loginFree(e, l, u.id);
      await e.DB.batch([q(e, 'UPDATE gh_team SET data=? WHERE id=?', JSON.stringify(x), u.id), q(e, 'UPDATE gh_acc SET login=? WHERE id=?', l, u.id)]);
      return J({ member: { ...x, id: u.id } });
    }
  }
  if (p === '/admin/me/password' && m === 'POST') {
    const b = await body(req), a = await q(e, 'SELECT pass,sv FROM gh_acc WHERE id=?', u.id).first();
    if (!a || (await limited(e, 'cp:' + u.id, 8, 9e5)) || !(await okPass(b.old, a.pass))) throw new Err('Текущий пароль неверный');
    await q(e, 'UPDATE gh_acc SET pass=? WHERE id=?', await mkPass(b.new), u.id).run(); return J({ ok: true });
  }
  if ((p === '/admin/password' || p === '/admin/owner-login') && m === 'POST') {
    if (u.role !== 'owner') throw new Err('Это может только руководитель', 403);
    const b = await body(req), o = await kvJson(e, 'owner', {});
    if ((await limited(e, 'cp:owner', 8, 9e5)) || !(await okPass(p === '/admin/password' ? b.old : b.password, o.pass))) throw new Err('Текущий пароль неверный');
    if (p === '/admin/password') { o.pass = await mkPass(b.new); await kvSet(e, 'owner', JSON.stringify(o)); return J({ ok: true }); }
    const l = login10(b.login); if (!l) throw new Err('Введите номер полностью'); await loginFree(e, l, 'owner'); o.login = l; await kvSet(e, 'owner', JSON.stringify(o)); return J({ login: l });
  }
  if (p === '/admin/objects' && m === 'GET') {
    const r = can(u, 'all_objects') ? await q(e, 'SELECT * FROM gh_obj ORDER BY created DESC').all() : await q(e, 'SELECT * FROM gh_obj WHERE agent=? ORDER BY created DESC', u.id).all();
    return J({ items: r.results.map(row) });
  }
  if (sec === 'object') {
    need(u, 'objects');
    const mineOnly = !can(u, 'all_objects');
    if (m === 'POST' && !a1) {
      const b = await body(req), o = cleanObj(b); let st = ONE(b.status, STAT), ag = STR(b.agent, 40);
      if (mineOnly || !(await q(e, 'SELECT 1 FROM gh_team WHERE id=?', ag).first())) ag = u.member ? u.id : ((await teamAll(e))[0] || {}).id || 'office';
      if (!can(u, 'publish') && st !== 'hidden') st = 'pending';
      const r = await q(e, 'INSERT INTO gh_obj(agent,status,created,updated,views,data) VALUES(?,?,?,?,0,?) RETURNING *', ag, st, Date.now(), Date.now(), JSON.stringify(o)).first();
      await log(e, u, 'добавил(а) объект № ' + r.id + (st === 'pending' ? ', ждёт проверки' : '')); return J(row(r));
    }
    const id = INT(a1), was = id && (await q(e, 'SELECT * FROM gh_obj WHERE id=?', id).first()); if (!was) throw new Err('Объект не найден', 404);
    if (mineOnly && was.agent !== u.id) throw new Err('Это объект другого сотрудника', 403);
    if (a2 === 'approve' && m === 'POST') { need(u, 'publish'); need(u, 'all_objects'); await q(e, "UPDATE gh_obj SET status='active',updated=? WHERE id=?", Date.now(), id).run(); await log(e, u, 'одобрил(а) объект № ' + id); return J(row({ ...was, status: 'active' })); }
    if (m === 'PUT') {
      const b = await body(req), o = cleanObj(b), old = JSON.parse(was.data); let st = ONE(b.status, STAT), ag = STR(b.agent, 40);
      if (mineOnly || !(await q(e, 'SELECT 1 FROM gh_team WHERE id=?', ag).first())) ag = was.agent;
      if (!can(u, 'publish') && (st === 'active' || st === 'deposit') && was.status !== 'active' && was.status !== 'deposit') st = 'pending';
      await q(e, 'UPDATE gh_obj SET agent=?,status=?,updated=?,data=? WHERE id=?', ag, st, Date.now(), JSON.stringify(o), id).run();
      await log(e, u, st === 'sold' && was.status !== 'sold' ? 'отметил(а) объект № ' + id + ' как проданный' : (old.price || 0) !== (o.price || 0) ? 'изменил(а) цену объекта № ' + id : 'изменил(а) объект № ' + id);
      return J(row({ ...was, agent: ag, status: st, data: JSON.stringify(o) }));
    }
    if (m === 'DELETE') {
      await q(e, 'DELETE FROM gh_obj WHERE id=?', id).run();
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
    (await q(e, 'SELECT id,role,perms,last FROM gh_acc').all()).results.forEach((a) => { acc[a.id] = { role: a.role, perms: JSON.parse(a.perms || '[]'), last: a.last }; });
    return J({ team: await teamAll(e), acc });
  }
  if (p === '/admin/team/order' && m === 'POST') { need(u, 'team'); const ids = ((await body(req)).ids || []).slice(0, 200).map(String); if (ids.length) await e.DB.batch(ids.map((id, i) => q(e, 'UPDATE gh_team SET ord=? WHERE id=?', i, id))); return J({ ok: true }); }
  const guardAdm = async (id) => { if (u.role === 'agent') { const a = await q(e, 'SELECT role FROM gh_acc WHERE id=?', id).first(); if (a && a.role === 'admin') throw new Err('Администратора меняет только руководитель', 403); } };
  if (sec === 'member') {
    need(u, 'team');
    if (m === 'POST' && !a1) {
      const b = await body(req), x = cleanMember(b), base = slug(x.name); let id = base, n = 2;
      while (id === 'owner' || (await q(e, 'SELECT 1 FROM gh_team WHERE id=?', id).first())) id = base + '-' + n++;
      const l = login10(x.phone), ops = [q(e, 'INSERT INTO gh_team(id,ord,data) VALUES(?,(SELECT COALESCE(MAX(ord),0)+1 FROM gh_team),?)', id, JSON.stringify(x))];
      if (b.cabinet) {
        if (!l) throw new Err('Укажите телефон полностью: это логин'); await loginFree(e, l, id);
        const adm = u.role !== 'agent' && b.admin === true, pr = u.role !== 'agent' && Array.isArray(b.perms) ? ALLP.filter((k) => b.perms.includes(k)) : DEFP;
        ops.push(q(e, 'INSERT INTO gh_acc(id,login,pass,role,perms,last,sv) VALUES(?,?,?,?,?,NULL,1)', id, l, await mkPass(b.password), adm ? 'admin' : 'agent', JSON.stringify(pr)));
      }
      await e.DB.batch(ops); await log(e, u, 'добавил(а) сотрудника ' + x.name + (b.cabinet ? ' и открыл(а) кабинет' : '')); return J({ member: { ...x, id } });
    }
    const id = decodeURIComponent(a1 || ''), r = await q(e, 'SELECT data FROM gh_team WHERE id=?', id).first(); if (!r) throw new Err('Сотрудник не найден', 404); await guardAdm(id);
    const was = JSON.parse(r.data);
    if (m === 'PUT') {
      const x = cleanMember(await body(req), was), l = login10(x.phone), a = await q(e, 'SELECT login FROM gh_acc WHERE id=?', id).first(), ops = [q(e, 'UPDATE gh_team SET data=? WHERE id=?', JSON.stringify(x), id)];
      if (a && l !== a.login) { if (!l) throw new Err('Нужен телефон: это логин кабинета'); await loginFree(e, l, id); ops.push(q(e, 'UPDATE gh_acc SET login=? WHERE id=?', l, id)); }
      await e.DB.batch(ops); if (was.photo && was.photo !== x.photo && R2KEY.test(was.photo) && !(await usedPhoto(e, was.photo))) await e.PHOTOS.delete(was.photo);
      return J({ member: { ...x, id } });
    }
    if (m === 'DELETE') {
      if (u.id === id) throw new Err('Нельзя удалить себя'); const rest = (await teamAll(e)).filter((x) => x.id !== id); if (!rest.length) throw new Err('Нужен хотя бы один сотрудник');
      const to = (rest.find((x) => x.id === url.searchParams.get('to')) || rest[0]).id;
      await e.DB.batch([q(e, 'UPDATE gh_obj SET agent=? WHERE agent=?', to, id), q(e, 'UPDATE gh_leads SET agent=? WHERE agent=?', to, id), q(e, 'UPDATE gh_leads_task SET agent=? WHERE agent=?', to, id), q(e, 'DELETE FROM gh_acc WHERE id=?', id), q(e, 'DELETE FROM gh_team WHERE id=?', id)]);
      await log(e, u, 'удалил(а) сотрудника ' + was.name); return J({ ok: true });
    }
  }
  if (sec === 'account') {
    need(u, 'team');
    if (m === 'POST') {
      const b = await body(req), id = STR(b.id, 40), r = await q(e, 'SELECT data FROM gh_team WHERE id=?', id).first(); if (!r) throw new Err('Сотрудник не найден', 404); await guardAdm(id);
      const x = JSON.parse(r.data), l = login10(x.phone || x.wa); if (!l) throw new Err('Укажите телефон: это логин'); await loginFree(e, l, id);
      await q(e, "INSERT INTO gh_acc(id,login,pass,role,perms,last,sv) VALUES(?,?,?,'agent',?,NULL,1) ON CONFLICT(id) DO UPDATE SET login=excluded.login,pass=excluded.pass,sv=sv+1", id, l, await mkPass(b.password), JSON.stringify(DEFP)).run();
      await log(e, u, 'выдал(а) доступ в кабинет: ' + x.name); return J({ ok: true });
    }
    const id = decodeURIComponent(a1 || ''); await guardAdm(id);
    if (m === 'PUT') { boss(u); if (id === u.id) throw new Err('Свои права менять нельзя'); const b = await body(req); await q(e, 'UPDATE gh_acc SET role=?,perms=? WHERE id=?', b.admin === true ? 'admin' : 'agent', JSON.stringify(ALLP.filter((k) => (b.perms || []).includes(k))), id).run(); return J({ ok: true }); }
    if (m === 'DELETE') { if (id === u.id) throw new Err('Нельзя закрыть свой кабинет'); await q(e, 'DELETE FROM gh_acc WHERE id=?', id).run(); return J({ ok: true }); }
  }
  const lrow = (x) => ({ ...x, data: JSON.parse(x.data || '{}'), hist: JSON.parse(x.hist || '[]') });
  if (p === '/admin/leads' && m === 'GET') { const r = can(u, 'all_objects') ? await q(e, 'SELECT * FROM gh_leads ORDER BY id DESC LIMIT 1500').all() : await q(e, 'SELECT * FROM gh_leads WHERE agent=? ORDER BY id DESC LIMIT 1500', u.id).all(); return J({ items: r.results.map(lrow) }); }
  const setFor = (x) => { if (u.role !== 'agent') return x; const o = { ...x }; ['pc', 'plan'].forEach((k) => { o[k] = (x[k] || {})[u.id] ? { [u.id]: x[k][u.id] } : {}; }); return o; };
  if (p === '/admin/crm' && m === 'GET') {
    const all = can(u, 'all_objects'), old = day(180), W = ' WHERE agent=?', A = all ? [] : [u.id], mineL = ' (SELECT id FROM gh_leads WHERE agent=?)';
    const r = await e.DB.batch([
      q(e, 'SELECT * FROM gh_leads' + (all ? '' : W) + ' ORDER BY id DESC LIMIT 2000', ...A), q(e, 'SELECT id,data FROM gh_leads_crm' + (all ? '' : ' WHERE id IN' + mineL) + ' ORDER BY id DESC LIMIT 2000', ...A),
      q(e, "SELECT * FROM gh_leads_task WHERE (done IS NULL OR d>=? OR d='')" + (all ? '' : ' AND (agent=? OR lead IN' + mineL + ')') + ' ORDER BY id DESC LIMIT 3000', old, ...(all ? [] : [u.id, u.id])), ...(u.role !== 'agent' ? [q(e, 'SELECT * FROM gh_leads_exp ORDER BY d DESC,id DESC LIMIT 1500')] : [])]);
    return J({ leads: r[0].results.map(lrow), crm: Object.fromEntries(r[1].results.map((x) => [x.id, JSON.parse(x.data || '{}')])), tasks: r[2].results, exp: r[3] ? r[3].results : [], set: setFor(await kvJson(e, 'crmset', {})) });
  }
  if (p === '/admin/ping' && m === 'GET') { const al = can(u, 'all_objects'), r = await q(e, "SELECT COUNT(*) n, MAX(id) last FROM gh_leads WHERE st='new'" + (al ? '' : ' AND agent=?'), ...(al ? [] : [u.id])).first(); return J({ n: r ? r.n : 0, last: (r && r.last) || 0 }); }
  if (p === '/admin/crmset' && m === 'PUT') { boss(u); const x = { ...(await kvJson(e, 'crmset', {})), ...cleanSet(await body(req)) }; await kvSet(e, 'crmset', JSON.stringify(x)); await log(e, u, 'изменил(а) настройку CRM'); return J({ set: x }); }
  if (sec === 'crm' && a1 && m === 'PUT') {
    const id = INT(a1), r = id && (await q(e, 'SELECT * FROM gh_leads WHERE id=?', id).first()); if (!r) throw new Err('Клиент не найден', 404); if (!can(u, 'all_objects') && r.agent !== u.id) throw new Err('Нет доступа', 403);
    const k = await q(e, 'SELECT data FROM gh_leads_crm WHERE id=?', id).first(), was = JSON.parse((k && k.data) || '{}'), b = await body(req, 60000); if (u.role === 'agent' && b.deal) b.deal.pc = (was.deal || {}).pc;
    const x = cleanCrm(b, was), h = JSON.parse(r.hist || '[]'); crmSay(x, was).forEach((t) => { const l = h[h.length - 1]; if (/^Документы: /.test(t) && l && /^Документы: /.test(l.x || '') && l.w === u.name && Date.now() - l.t < 36e5) h.pop(); h.push({ t: Date.now(), w: u.name, x: t, a: 1 }); }); r.hist = JSON.stringify(h.slice(-200)); r.up = Date.now();
    await e.DB.batch([q(e, 'INSERT OR REPLACE INTO gh_leads_crm(id,data,up) VALUES(?,?,?)', id, JSON.stringify(x), Date.now()), q(e, 'UPDATE gh_leads SET hist=?,up=? WHERE id=?', r.hist, r.up, id)]);
    return J({ crm: x, lead: lrow(r) });
  }
  if (sec === 'task') {
    const all = can(u, 'all_objects'), okL = async (v) => { const i = INT(v); if (!i) return null; const l = await q(e, 'SELECT id,agent FROM gh_leads WHERE id=?', i).first(); return l && (all || l.agent === u.id) ? i : null; }, me = u.member && u.member.hidden ? 'owner' : u.id, okA = async (v, d) => { const x = STR(v, 40); if (x === 'owner' && u.role !== 'agent') return x; return all && x && (await q(e, 'SELECT 1 FROM gh_team WHERE id=?', x).first()) ? x : d; };
    if (m === 'POST' && !a1) {
      const b = await body(req, 20000), txt = STR(b.txt, 400), lead = await okL(b.lead); if (!txt && !lead) throw new Err('Напишите, что нужно сделать');
      const t = { ts: Date.now(), agent: await okA(b.agent, me), lead, obj: INT(b.obj), kind: ONE(b.kind, TKIND), d: DAY(b.d) || day(), tm: TIME(b.tm), txt, done: null, res: '', who: u.name };
      t.id = (await q(e, 'INSERT INTO gh_leads_task(ts,agent,lead,obj,kind,d,tm,txt,done,res,who) VALUES(?,?,?,?,?,?,?,?,NULL,?,?)', t.ts, t.agent, t.lead, t.obj, t.kind, t.d, t.tm, t.txt, t.res, t.who).run()).meta.last_row_id; return J({ task: t });
    }
    const id = INT(a1), r = id && (await q(e, 'SELECT * FROM gh_leads_task WHERE id=?', id).first()); if (!r) throw new Err('Задача не найдена', 404); if (!all && r.agent !== u.id && !(await okL(r.lead))) throw new Err('Нет доступа', 403);
    if (m === 'DELETE') { await q(e, 'DELETE FROM gh_leads_task WHERE id=?', id).run(); return J({ ok: true }); }
    if (m === 'PUT') {
      const b = await body(req, 20000), x = { ...r }; if ('txt' in b) x.txt = STR(b.txt, 400); if ('kind' in b) x.kind = ONE(b.kind, TKIND); if ('d' in b) x.d = DAY(b.d) || r.d; if ('tm' in b) x.tm = TIME(b.tm); if ('agent' in b) x.agent = await okA(b.agent, r.agent); if ('obj' in b) x.obj = INT(b.obj); if ('lead' in b) x.lead = await okL(b.lead); if ('res' in b) x.res = STR(b.res, 600); if ('done' in b) x.done = b.done ? Date.now() : null;
      await q(e, 'UPDATE gh_leads_task SET txt=?,kind=?,d=?,tm=?,agent=?,obj=?,lead=?,res=?,done=? WHERE id=?', x.txt, x.kind, x.d, x.tm, x.agent, x.obj, x.lead, x.res, x.done, id).run(); let lead = null;
      if (b.done && !r.done && x.lead) { const l = await q(e, 'SELECT * FROM gh_leads WHERE id=?', x.lead).first(); if (l) { const h = JSON.parse(l.hist || '[]'), K = { call: 'Звонок', show: 'Показ', meet: 'Встреча', bank: 'Банк', doc: 'Документы', other: 'Задача' }; h.push({ t: Date.now(), w: u.name, x: 'Сделано. ' + K[x.kind] + (x.txt ? ': ' + x.txt : '') + (x.res ? '\n' + x.res : ''), a: 1 }); l.hist = JSON.stringify(h.slice(-200)); l.up = Date.now(); await q(e, 'UPDATE gh_leads SET hist=?,up=? WHERE id=?', l.hist, l.up, l.id).run(); lead = lrow(l); } }
      return J({ task: x, lead });
    }
  }
  if (sec === 'exp') {
    boss(u);
    if (m === 'POST') { const b = await body(req, 5000), n = INT(b.sum, 1e10); if (!n || n < 0) throw new Err('Укажите сумму'); const x = { ts: Date.now(), d: DAY(b.d) || day(), cat: STR(b.cat, 40) || 'Другое', sum: n, txt: STR(b.txt, 200), who: u.name }; x.id = (await q(e, 'INSERT INTO gh_leads_exp(ts,d,cat,sum,txt,who) VALUES(?,?,?,?,?,?)', x.ts, x.d, x.cat, x.sum, x.txt, x.who).run()).meta.last_row_id; return J({ exp: x }); }
    if (m === 'DELETE') { await q(e, 'DELETE FROM gh_leads_exp WHERE id=?', INT(a1) || 0).run(); return J({ ok: true }); }
  }
  if (p === '/admin/import' && m === 'POST') {
    need(u, 'all_objects'); const b = await body(req, 600000), seen = new Set((await q(e, 'SELECT phone FROM gh_leads').all()).results.map((r) => login10(r.phone)).filter(Boolean)), ops = []; let skip = 0;
    for (const r of arrOf(b.rows, 1000)) { const name = STR(r.name, 80), phone = STR(r.phone, 30), t = login10(phone), note = STR(r.note, 1000); if ((!name && !t) || (t && seen.has(t))) { skip++; continue; } if (t) seen.add(t); ops.push(q(e, 'INSERT INTO gh_leads(ts,type,name,phone,data,obj,agent,st,note,nx,src,hist,up) VALUES(?,?,?,?,?,NULL,?,?,?,?,?,?,?)', Date.now(), ONE(b.type, LTYPE), name, phone, '{}', '', ONE(b.st, LST), '', '', 'other', JSON.stringify(note ? [{ t: Date.now(), w: u.name, x: note }] : []), Date.now())); }
    for (let i = 0; i < ops.length; i += 90) await e.DB.batch(ops.slice(i, i + 90)); if (ops.length) await log(e, u, 'загрузил(а) клиентов списком: ' + ops.length); return J({ added: ops.length, skip });
  }
  if (sec === 'lead') {
    const all = can(u, 'all_objects'), okAg = async (v, d) => { const x = STR(v, 40); return !x || (await q(e, 'SELECT 1 FROM gh_team WHERE id=?', x).first()) ? x : d; };
    const dataOf = (v) => { const d = {}; Object.entries(v && typeof v === 'object' ? v : {}).slice(0, 25).forEach(([k, w]) => { const x = STR(w, 600), n = STR(k, 60); if (x && n) d[n] = x; }); return d; };
    if (m === 'POST' && !a1) {
      const b = await body(req, 40000), phone = STR(b.phone, 30), name = STR(b.name, 80); if (!name && dg(phone).length < 10) throw new Err('Укажите имя или телефон');
      const h = STR(b.note, 1000) ? [{ t: Date.now(), w: u.name, x: STR(b.note, 1000) }] : [], ag = all ? await okAg(b.agent, '') : u.id;
      const ins = await q(e, 'INSERT INTO gh_leads(ts,type,name,phone,data,obj,agent,st,note,nx,src,hist,up) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)', Date.now(), ONE(b.type, LTYPE), name, phone, JSON.stringify(dataOf(b.data)), INT(b.obj), ag, ONE(b.st, LST), '', DAY(b.nx), ONE(b.src, LSRC), JSON.stringify(h), Date.now()).run();
      await log(e, u, 'добавил(а) клиента'); return J({ ok: true, id: ins.meta.last_row_id });
    }
    const id = INT(a1), r = id && (await q(e, 'SELECT * FROM gh_leads WHERE id=?', id).first()); if (!r) throw new Err('Клиент не найден', 404); if (!all && r.agent !== u.id) throw new Err('Нет доступа', 403);
    if (m === 'PUT') {
      const b = await body(req, 40000), x = { ...r }, h = JSON.parse(r.hist || '[]'), add = (t) => h.push({ t: Date.now(), w: u.name, x: t });
      if ('st' in b) { x.st = ONE(b.st, LST); if (x.st !== r.st) h.push({ t: Date.now(), w: u.name, s: x.st }); }
      if ('agent' in b && all) { x.agent = await okAg(b.agent, r.agent); if (x.agent !== r.agent && x.agent) add('Передано: ' + (((await teamAll(e)).find((t) => t.id === x.agent) || {}).name || '')); }
      if ('nx' in b) x.nx = DAY(b.nx); if ('type' in b) x.type = ONE(b.type, LTYPE); if ('name' in b) x.name = STR(b.name, 80); if ('phone' in b) x.phone = STR(b.phone, 30); if ('data' in b) x.data = JSON.stringify(dataOf(b.data));
      if (STR(b.say, 1000)) add(STR(b.say, 1000));
      x.hist = JSON.stringify(h.slice(-200)); x.up = Date.now();
      await q(e, 'UPDATE gh_leads SET st=?,agent=?,nx=?,type=?,name=?,phone=?,data=?,hist=?,up=? WHERE id=?', x.st, x.agent, x.nx, x.type, x.name, x.phone, x.data, x.hist, x.up, id).run(); return J(lrow(x));
    }
    if (m === 'DELETE') { need(u, 'all_objects'); await e.DB.batch([q(e, 'DELETE FROM gh_leads WHERE id=?', id), q(e, 'DELETE FROM gh_leads_crm WHERE id=?', id), q(e, 'DELETE FROM gh_leads_task WHERE lead=?', id)]); await log(e, u, 'удалил(а) клиента № ' + id); return J({ ok: true }); }
  }
  if (p === '/admin/stats' && m === 'GET') {
    const n = Math.max(1, Math.min(90, INT(url.searchParams.get('days')) || 7)), all = can(u, 'stats_all'), from = day(n - 1);
    const h = (await q(e, 'SELECT d,k,a,n FROM gh_hits WHERE d>=?', from).all()).results, os = (await q(e, 'SELECT id,agent,status,views,data FROM gh_obj').all()).results, mine = all ? os : os.filter((o) => o.agent === u.id);
    const days = []; for (let i = n - 1; i >= 0; i--) { const d = day(i), x = h.filter((r) => r.d === d && (all || r.a === u.id || r.k === 'visit')), s = (k) => x.filter((r) => r.k === k).reduce((a, r) => a + r.n, 0); days.push({ d, visit: all ? s('visit') : 0, agent: s('agent'), wa: s('wa'), call: s('call') }); }
    const live = (o) => o.status === 'active' || o.status === 'deposit';
    const ttl = (o) => { const x = JSON.parse(o.data); return x.title || [x.kind === 'flat' ? (x.rooms ? x.rooms + '-комн. квартира' : 'Квартира') : { house: 'Дом', land: 'Участок', commercial: 'Коммерция', business: 'Бизнес' }[x.kind], x.area ? x.area + ' м²' : '', x.address || ''].filter(Boolean).join(', '); };
    const out = { days, objects: { active: mine.filter(live).length, pending: mine.filter((o) => o.status === 'pending').length, views: mine.reduce((a, o) => a + o.views, 0) }, top: mine.filter((o) => o.views && live(o)).sort((a, b) => b.views - a.views).slice(0, 5).map((o) => ({ id: o.id, t: ttl(o), price: JSON.parse(o.data).price, views: o.views })), leads: 0 };
    const al = can(u, 'all_objects'), W = al ? '' : ' AND agent=?', AR = al ? [] : [u.id], T = day();
    out.stages = Object.fromEntries((await q(e, 'SELECT st,COUNT(*) c FROM gh_leads WHERE 1=1' + W + ' GROUP BY st', ...AR).all()).results.map((r) => [r.st, r.c])); out.leads = out.stages.new || 0;
    out.calls = (await q(e, "SELECT id,name,phone,type,st,nx FROM gh_leads WHERE nx<>'' AND nx<=? AND st IN " + OPENL + W + ' ORDER BY nx LIMIT 30', T, ...AR).all()).results;
    if (all) { const acc = {}; (await q(e, 'SELECT id,last FROM gh_acc').all()).results.forEach((a) => { acc[a.id] = a; }); out.agents = (await teamAll(e)).filter((t) => !t.hidden).map((t) => { const o = os.filter((x) => x.agent === t.id), s = (k) => h.filter((r) => r.k === k && r.a === t.id).reduce((a, r) => a + r.n, 0); return { id: t.id, name: t.name, photo: t.photo, objects: o.filter((x) => x.status !== 'sold').length, views: o.reduce((a, x) => a + x.views, 0), site: s('agent'), wa: s('wa'), call: s('call'), cabinet: !!acc[t.id], last: acc[t.id] ? acc[t.id].last : null }; }); }
    return J(out);
  }
  if (p === '/admin/log' && m === 'GET') { need(u, 'stats_all'); return J({ items: (await q(e, 'SELECT ts,who,txt FROM gh_log ORDER BY id DESC LIMIT 40').all()).results }); }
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

const kzApp = {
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
        const [a, s, c, t] = await Promise.all([q(e, "SELECT * FROM gh_obj WHERE status IN ('active','deposit') ORDER BY created DESC LIMIT 1000").all(), q(e, "SELECT * FROM gh_obj WHERE status='sold' ORDER BY updated DESC LIMIT 12").all(), kvJson(e, 'content', {}), teamAll(e)]);
        const content = { ...c, team: t.filter((x) => !x.hidden) };
        return J({ items: a.results.map(row).map(pub), sold: s.results.map(row).map(pub), content });
      }
      if (seg[0] === 'object' && seg[1] && m === 'GET') { const r = await q(e, "SELECT * FROM gh_obj WHERE id=? AND status IN ('active','deposit','sold')", INT(seg[1]) || 0).first(); if (!r) throw new Err('Не найдено', 404); return J(pub(row(r))); }
      if (seg[0] === 'view' && seg[1] && m === 'POST') { if (!(await limited(e, 'v:' + ip, 120, 36e5))) await q(e, 'UPDATE gh_obj SET views=views+1 WHERE id=?', INT(seg[1]) || 0).run(); return J({ ok: true }); }
      if (p === '/hit' && m === 'POST') { const b = await body(req, 2000), k = ['visit', 'agent', 'wa', 'call'].find((x) => x === b.k); if (k && !(await limited(e, 'h:' + ip, 200, 36e5))) { const a = STR(b.a, 40); await hitUp(e, k, a && (await q(e, 'SELECT 1 FROM gh_team WHERE id=?', a).first()) ? a : '').run(); } return J({ ok: true }); }
      if (p === '/lead' && m === 'POST') {
        const b = await body(req, 20000); if (b.website) return J({ ok: true }); if (await limited(e, 'l:' + ip, 10, 36e5)) throw new Err('Слишком много заявок, напишите нам в WhatsApp', 429);
        const name = STR(b.name, 80), phone = STR(b.phone, 30); if (dg(phone).length < 10) throw new Err('Укажите телефон');
        const d = {}; Object.entries(b.data && typeof b.data === 'object' ? b.data : {}).slice(0, 20).forEach(([k, v]) => { const x = STR(v, 600); if (x) d[STR(k, 60)] = x; });
        if (b.consent && Number(b.consent.t)) d['Согласие на обработку данных'] = new Date(Number(b.consent.t) + 5 * 36e5).toISOString().slice(0, 16).replace('T', ' ');
        const o = INT(b.obj) ? await q(e, 'SELECT id,agent FROM gh_obj WHERE id=?', INT(b.obj)).first() : null, ag = o ? o.agent : STR(b.agent, 40);
        const okA = ag && (await q(e, 'SELECT 1 FROM gh_team WHERE id=?', ag).first()) ? ag : '';
        await q(e, "INSERT INTO gh_leads(ts,type,name,phone,data,obj,agent,st,note,nx,src,hist,up) VALUES(?,?,?,?,?,?,?,'new','','','site','[]',?)", Date.now(), ONE(b.type, LTYPE), name, phone, JSON.stringify(d), o ? o.id : null, okA, Date.now()).run(); return J({ ok: true });
      }
      if (p === '/login' && m === 'POST') {
        const b = await body(req, 5000), l = login10(b.login); if (await limited(e, 'in:' + ip, 12, 9e5)) throw new Err('Слишком много попыток. Подождите 15 минут', 429); if (l && (await limited(e, 'il:' + l, 20, 9e5))) throw new Err('Слишком много попыток. Подождите 15 минут', 429);
        const o = await kvJson(e, 'owner', null);
        if (l && o && o.login === l) { if (await okPass(b.password, o.pass)) return J({ token: await token(e, 'owner', o.sv) }); throw new Err('Неверный логин или пароль', 403); }
        const a = l && (await q(e, 'SELECT id,pass,sv FROM gh_acc WHERE login=?', l).first());
        if (!(await okPass(b.password, a ? a.pass : 'x:' + '0'.repeat(64)))) throw new Err('Неверный логин или пароль', 403);
        return J({ token: await token(e, a.id, a.sv) });
      }
      if (p === '/setup' && m === 'POST') { // одноразовая ссылка: человек сам придумывает пароль, после этого ссылка гаснет
        const b = await body(req, 5000), L = await kvJson(e, 'setup', []); if (await limited(e, 'su:' + ip, 12, 9e5)) throw new Err('Слишком много попыток. Подождите 15 минут', 429);
        const hx = hex(await crypto.subtle.digest('SHA-256', enc.encode(STR(b.code, 80)))), it = L.find((x) => same(x.h, hx)); if (!it) throw new Err('Ссылка уже использована или неверная', 403);
        if (b.check) return J({ ok: true, name: it.name || '' });
        const l = login10(b.login); if (!l) throw new Err('Введите номер полностью'); const pass = await mkPass(b.password), rest = JSON.stringify(L.filter((x) => x !== it)), up = (k, v) => q(e, 'INSERT INTO gh_kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, v);
        if (it.id === 'owner') { await loginFree(e, l, 'owner'); const was = await kvJson(e, 'owner', {}), o = { login: l, pass, sv: (was.sv || 0) + 1, name: it.name || was.name || '' }; await e.DB.batch([up('owner', JSON.stringify(o)), up('setup', rest)]); return J({ token: await token(e, 'owner', o.sv) }); }
        const r = await q(e, 'SELECT data FROM gh_team WHERE id=?', it.id).first(); if (!r) throw new Err('Сотрудник не найден', 404); await loginFree(e, l, it.id); const x = JSON.parse(r.data); if (!x.phone) x.phone = '+7 ' + l.replace(/^(\d{3})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4');
        await e.DB.batch([q(e, 'UPDATE gh_team SET data=? WHERE id=?', JSON.stringify(x), it.id), q(e, "INSERT INTO gh_acc(id,login,pass,role,perms,last,sv) VALUES(?,?,?,?,?,NULL,1) ON CONFLICT(id) DO UPDATE SET login=excluded.login,pass=excluded.pass,role=excluded.role,sv=sv+1", it.id, l, pass, it.role === 'admin' ? 'admin' : 'agent', JSON.stringify(DEFP)), up('setup', rest)]);
        const a = await q(e, 'SELECT sv FROM gh_acc WHERE id=?', it.id).first(); return J({ token: await token(e, it.id, a.sv) });
      }
      if (seg[0] === 'admin') return await admin(req, e, url, seg, m);
      return J({ error: 'Не найдено' }, 404);
    } catch (x) { if (x instanceof Err) return J({ error: x.message }, x.s); console.error(x && x.stack); return J({ error: 'Ошибка сервера, попробуйте ещё раз' }, 500); }
  },
};

const KZ_SITE = "golden-api";
const KZ_TABLES = /gh_leads/;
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
