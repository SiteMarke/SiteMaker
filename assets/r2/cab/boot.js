/* Демо-кабинет агентства: та же админка, что на рабочих сайтах, но без сервера —
   данные берутся из демо-сайта (./index.html) и хранятся только в браузере посетителя. */
(async () => {
  'use strict';
  const root = document.getElementById('root');
  const fail = (t) => { root.innerHTML = '<div class="empty" style="margin:40px auto;max-width:520px"><b>' + t + '</b><a class="btn pr" href="./">На сайт</a></div>'; };
  let html;
  try { html = await fetch('./', { cache: 'no-cache' }).then((r) => r.text()); } catch (e) { return fail('Не удалось загрузить демо'); }
  const m = html.match(/window\.R2=(\{[\s\S]*?\});?\s*<\/script>/);
  if (!m) return fail('Демо не найдено');
  const R2 = JSON.parse(m[1]), cfg = R2.cfg, SLUG = cfg.slug;
  const st = html.match(/<style>(:root\{--pr:[\s\S]*?)<\/style>/);
  const css = document.createElement('style');
  css.textContent = (st ? st[1] : '') + ':root{--gl:var(--acc);--gl2:var(--acc)}';
  document.head.appendChild(css);
  document.title = 'Кабинет — ' + cfg.name;

  /* ---------- случайные, но постоянные числа (зависят от названия демо) ---------- */
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rnd = (seed) => { let a = hash(seed); return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ALLP = ['objects', 'publish', 'mysite', 'all_objects', 'stats_all', 'texts', 'team'];
  const DEFP = ['objects', 'publish', 'mysite'];
  const HOUR = 3600e3, DAY = 24 * HOUR, NOW = Date.now();

  /* ---------- стартовые данные ---------- */
  const STAFF = [
    { id: 'aigerim', name: 'Айгерим', role: 'Риелтор · пример сотрудника', role_kz: 'Риелтор · қызметкер үлгісі' },
    { id: 'daniyar', name: 'Данияр', role: 'Старший риелтор · пример', role_kz: 'Аға риелтор · үлгі' },
    { id: 'madina', name: 'Мадина', role: 'Риелтор · пример сотрудника', role_kz: 'Риелтор · қызметкер үлгісі' },
    { id: 'erzhan', name: 'Ержан', role: 'Ипотечный брокер · пример', role_kz: 'Ипотека брокері · үлгі' },
  ];
  STAFF.forEach((x) => { x.phone = cfg.phone || ''; x.wa = cfg.wa || ''; });
  const office = (cfg.offices && cfg.offices[0]) || {};
  function fresh() {
    const r = rnd(SLUG + ':init');
    const src = (R2.items || []).filter((o) => o.status !== 'sold');
    const items = src.map((o, i) => ({ ...clone(o), agent: STAFF[i % 3].id, views: ri(r, 35, 420), status: o.status || 'active' }));
    if (items.length > 3) { const p = items[items.length - 1]; p.status = 'pending'; p.agent = 'madina'; p.views = 0; }
    if (items.length > 5) items[2].hot = true;
    const who = (id) => STAFF.find((x) => x.id === id).name;
    const log = [];
    const add = (h, w, t) => log.push({ ts: NOW - h * HOUR, who: w, txt: t });
    if (items.length > 3) add(1.2, who('madina'), 'добавила объект № ' + items[items.length - 1].id + ' — ждёт проверки');
    if (items[0]) add(3, who(items[0].agent), 'изменил(а) цену объекта № ' + items[0].id);
    if (items[1]) add(7, who(items[1].agent), 'добавил(а) фото к объекту № ' + items[1].id);
    add(26, 'Руководитель', 'открыл кабинет сотруднику ' + who('madina'));
    if (items[2]) add(30, who(items[2].agent), 'отметил(а) объект № ' + items[2].id + ' как «горячее предложение»');
    add(52, 'Руководитель', 'изменил телефон на сайте');
    return {
      v: 2, seq: items.reduce((a, o) => Math.max(a, +o.id || 0), 0), items, team: clone(STAFF),
      acc: { aigerim: { role: 'agent', perms: [...DEFP], last: NOW - 2 * HOUR }, daniyar: { role: 'admin', perms: [...ALLP], last: NOW - 20 * HOUR }, madina: { role: 'agent', perms: ['objects', 'mysite'], last: NOW - 3 * DAY } },
      C: { phone: cfg.phone || '', wa: cfg.wa || '', address: office.address || '', address_kz: office.address_kz || '', hours: cfg.hours || '', hours_kz: cfg.hours_kz || '', insta: cfg.insta || '', insta2: cfg.insta2 || '', gis: cfg.gis || '', rating: cfg.rating || '', reviews_n: cfg.reviews_n || 0, team_n: STAFF.length, reviews: clone(cfg.reviews || []) },
      log,
    };
  }
  const KEY = 'r2cab:' + SLUG;
  let S = null;
  try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.v === 2 && Array.isArray(j.items)) S = j; } catch (e) {}
  if (!S) S = fresh();
  const BLOB = {};
  const isTmp = (k) => /^blob:/.test(k || '');
  S.items.forEach((o) => { o.photos = (o.photos || []).filter((p) => !isTmp(p.b) && !isTmp(p.t)); });
  S.team.forEach((x) => { if (isTmp(x.photo)) delete x.photo; });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} bar(); };
  let AS = null;
  try { AS = sessionStorage.getItem(KEY + ':as') || null; } catch (e) {}
  if (AS && !S.acc[AS]) AS = null;

  const member = (id) => S.team.find((x) => x.id === id);
  const me = () => { const a = AS && S.acc[AS]; return a ? { role: a.role || 'agent', perms: a.perms || DEFP, member: member(AS), login: (member(AS) || {}).phone || '' } : { role: 'owner', perms: [], member: null, login: S.ownerLogin || String(cfg.phone || '').replace(/^\+?7\s*/, '') }; };
  const can = (p) => { const u = me(); return u.role !== 'agent' || u.perms.includes(p); };
  const whoName = () => { const u = me(); return u.member ? u.member.name : 'Руководитель'; };
  const logAdd = (txt) => { S.log.unshift({ ts: Date.now(), who: whoName(), txt }); S.log = S.log.slice(0, 40); };
  const visible = () => (can('all_objects') ? S.items : S.items.filter((o) => o.agent === AS));
  const mkId = (name) => { const tr = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ы: 'y', э: 'e', ю: 'yu', я: 'ya', ә: 'a', і: 'i', ң: 'n', ғ: 'g', ү: 'u', ұ: 'u', қ: 'k', ө: 'o', һ: 'h' }; let b = String(name || 'sotrudnik').toLowerCase().split('').map((c) => (tr[c] !== undefined ? tr[c] : /[a-z0-9]/.test(c) ? c : c === ' ' ? '-' : '')).join('').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'sotrudnik'; let id = b, n = 2; while (member(id)) id = b + '-' + n++; return id; };
  const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  function stats(days) {
    const u = me(), own = visible();
    const rows = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(NOW - i * DAY), r = rnd(SLUG + ymd(d)), wk = d.getDay() === 0 || d.getDay() === 6 ? 0.6 : 1;
      const visit = Math.round(ri(r, 22, 78) * wk);
      rows.push({ d: ymd(d), visit, agent: Math.round(visit * (0.1 + r() * 0.12)), wa: Math.round(ri(r, 1, 7) * wk), call: Math.round(ri(r, 0, 3) * wk) });
    }
    const out = { days: rows, objects: { active: own.filter((o) => o.status === 'active' || o.status === 'deposit').length, pending: own.filter((o) => o.status === 'pending').length, views: own.reduce((a, o) => a + (o.views || 0), 0) }, top: [...own].filter((o) => o.views).sort((a, b) => b.views - a.views).slice(0, 5).map((o) => ({ id: o.id, t: window.R2CAB.title ? window.R2CAB.title(o) : '№ ' + o.id, price: o.price, views: o.views })) };
    if (u.role !== 'agent' || u.perms.includes('stats_all')) {
      out.agents = S.team.map((x) => { const r = rnd(SLUG + x.id + days), mine = S.items.filter((o) => o.agent === x.id); return { id: x.id, name: x.name, photo: x.photo, objects: mine.filter((o) => o.status !== 'sold').length, views: mine.reduce((a, o) => a + (o.views || 0), 0), site: ri(r, 6, 12) * days, wa: ri(r, 1, 3) * Math.ceil(days / 3), call: ri(r, 0, 2) * Math.ceil(days / 4), cabinet: !!S.acc[x.id], last: S.acc[x.id] ? S.acc[x.id].last : null }; });
    }
    return out;
  }

  async function api(path, opt = {}) {
    await new Promise((r) => setTimeout(r, 90));
    const method = (opt.method || 'GET').toUpperCase();
    const [p, qs] = path.split('?'); const q = new URLSearchParams(qs || ''); const j = opt.json;
    const seg = p.split('/').filter(Boolean); // admin, object, 12, approve
    const u = me();
    if (p === '/admin/me' && method === 'GET') return clone(u);
    if (p === '/admin/me' && method === 'PUT') { const x = member(AS); Object.assign(x, j || {}); save(); return { member: clone(x) }; }
    if (p === '/admin/objects') return { items: clone(visible()) };
    if (p === '/admin/content' && method === 'GET') return { ...clone(S.C), team: clone(S.team) };
    if (p === '/admin/content') { const c = clone(j || {}); if (Array.isArray(c.team)) { S.team = c.team; } delete c.team; S.C = c; logAdd('изменил(а) тексты и контакты сайта'); save(); return { ok: true }; }
    if (p === '/admin/team' && method === 'GET') return { team: clone(S.team), acc: clone(S.acc) };
    if (p === '/admin/team/order') { const ids = (j && j.ids) || []; S.team.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)); save(); return { ok: true }; }
    if (p === '/admin/stats') return stats(Math.max(1, Math.min(90, +q.get('days') || 7)));
    if (p === '/admin/log') return { items: clone(S.log) };
    if (p === '/admin/storage') { const files = S.items.reduce((a, o) => a + (o.photos ? o.photos.length * 2 : 0), 0); return { bytes: files * 210 * 1024, limit: 10 * 1073741824, files }; }
    if (p === '/admin/cleanup') return { deleted: 0 };
    if (p === '/admin/owner-login') { S.ownerLogin = (j && j.login) || ''; save(); return { login: S.ownerLogin }; }
    if (p === '/admin/password' || p === '/admin/me/password') return { ok: true };
    if (p === '/admin/photo' && method === 'POST') { const k = URL.createObjectURL(opt.body); BLOB[k] = 1; return { key: k }; }
    if (p === '/admin/photo') return { ok: true };
    if (seg[1] === 'member') {
      if (method === 'POST') { const b = { ...(j || {}) }; const cab = b.cabinet, perms = b.perms, adm = b.admin || b.role_admin; ['cabinet', 'password', 'perms', 'admin', 'role_admin'].forEach((k) => delete b[k]); const x = { ...b, id: mkId(b.name) }; S.team.push(x); if (cab) S.acc[x.id] = { role: adm ? 'admin' : 'agent', perms: Array.isArray(perms) ? perms : [...DEFP], last: null }; logAdd('добавил(а) сотрудника ' + x.name + (cab ? ' и открыл(а) кабинет' : '')); save(); return { member: clone(x) }; }
      const id = decodeURIComponent(seg[2] || ''), x = member(id); if (!x) throw new Error('Сотрудник не найден');
      if (method === 'PUT') { Object.assign(x, j || {}); save(); return { member: clone(x) }; }
      if (method === 'DELETE') { const to = q.get('to') || (S.team.find((t) => t.id !== id) || {}).id; S.items.forEach((o) => { if (o.agent === id) o.agent = to; }); S.team = S.team.filter((t) => t.id !== id); delete S.acc[id]; if (AS === id) AS = null; logAdd('удалил(а) сотрудника ' + x.name); save(); return { ok: true }; }
    }
    if (seg[1] === 'account') {
      if (method === 'POST') { const id = j.id, x = member(id); S.acc[id] = { ...(S.acc[id] || { role: 'agent', perms: [...DEFP] }), last: (S.acc[id] || {}).last || null }; logAdd('открыл(а) кабинет сотруднику ' + (x ? x.name : id)); save(); return { ok: true }; }
      const id = decodeURIComponent(seg[2] || '');
      if (method === 'PUT') { const a = S.acc[id]; if (!a) throw new Error('Кабинет не открыт'); if (Array.isArray(j.perms)) a.perms = j.perms; if ('admin' in j) a.role = j.admin ? 'admin' : 'agent'; if (j.role) a.role = j.role; if (a.role === 'admin') a.perms = [...ALLP]; save(); return { ok: true }; }
      if (method === 'DELETE') { delete S.acc[id]; if (AS === id) AS = null; save(); return { ok: true }; }
    }
    if (seg[1] === 'object') {
      if (method === 'POST' && !seg[2]) { const o = { ...clone(j || {}), id: ++S.seq, created: Date.now(), views: 0 }; if (u.role === 'agent') { o.agent = can('all_objects') && o.agent ? o.agent : AS; if (!can('publish') && o.status !== 'hidden') o.status = 'pending'; } S.items.unshift(o); logAdd('добавил(а) объект № ' + o.id + (o.status === 'pending' ? ' — ждёт проверки' : '')); save(); return clone(o); }
      const id = +seg[2], o = S.items.find((x) => x.id === id); if (!o) throw new Error('Объект не найден');
      if (seg[3] === 'approve') { o.status = 'active'; logAdd('одобрил(а) объект № ' + id); save(); return clone(o); }
      if (method === 'PUT') { const was = o.status, wp = o.price; Object.assign(o, clone(j || {}), { id }); if (u.role === 'agent' && !can('publish') && o.status === 'active' && was !== 'active') o.status = 'pending'; logAdd(o.status === 'sold' && was !== 'sold' ? 'отметил(а) объект № ' + id + ' как проданный' : wp !== o.price ? 'изменил(а) цену объекта № ' + id : 'изменил(а) объект № ' + id); save(); return clone(o); }
      if (method === 'DELETE') { S.items = S.items.filter((x) => x.id !== id); logAdd('удалил(а) объект № ' + id); save(); return { ok: true }; }
    }
    throw new Error('В демо это действие недоступно');
  }

  /* ---------- полоса «демо» ---------- */
  const base = location.origin + location.pathname.replace(/[^/]*$/, '');
  const wa = 'https://wa.me/77476128411?text=' + encodeURIComponent('Здравствуйте! Хочу такой сайт с личными кабинетами для агентства «' + cfg.name + '»');
  const barEl = document.createElement('div'); barEl.id = 'cabdemo'; document.body.insertBefore(barEl, root);
  function bar() {
    const opts = ['<option value="">Руководитель — видит всё</option>'].concat(S.team.filter((x) => S.acc[x.id]).map((x) => '<option value="' + esc(x.id) + '"' + (AS === x.id ? ' selected' : '') + '>' + esc(x.name) + ' — ' + (S.acc[x.id].role === 'admin' ? 'администратор' : 'кабинет риелтора') + '</option>'));
    barEl.innerHTML = '<div class="wrap"><span class="t"><b>Демо-кабинет «' + esc(cfg.name) + '»</b><small>Можно всё нажимать: изменения видны только вам</small></span><label>Войти как <select id="cabas">' + opts.join('') + '</select></label><button type="button" id="cabreset">Сбросить</button><a class="go" href="' + wa + '" target="_blank" rel="noopener">Хочу такой сайт</a></div>';
    barEl.querySelector('#cabas').addEventListener('change', (e) => { AS = e.target.value || null; try { AS ? sessionStorage.setItem(KEY + ':as', AS) : sessionStorage.removeItem(KEY + ':as'); } catch (er) {} if (AS && S.acc[AS]) S.acc[AS].last = Date.now(); save(); window.R2CAB.restart(); });
    barEl.querySelector('#cabreset').addEventListener('click', () => { if (!confirm('Вернуть демо к начальному виду?')) return; try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY + ':as'); } catch (er) {} location.reload(); });
  }

  window.R7_DEF = { ...clone(S.C), team: clone(S.team) };
  window.R2CAB = {
    name: cfg.name, api, slug: SLUG,
    photo: (k) => (!k ? '' : /^(blob:|data:|https?:|\/)/.test(k) ? k : './' + k),
    mini: (id) => base + '#/agent/' + encodeURIComponent(id),
    exit: () => { location.href = './'; },
    logo: '<span class="lm" style="display:grid;place-items:center;width:38px;height:38px;border-radius:11px;background:var(--pr);color:#fff;font-weight:800;font-size:18px">' + esc(cfg.mono || String(cfg.name).charAt(0)) + '</span>',
  };
  bar();
  const s = document.createElement('script'); s.src = '/assets/r2/cab/admin.js?v=2'; document.body.appendChild(s);
})();
