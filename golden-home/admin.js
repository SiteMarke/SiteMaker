(() => {
'use strict';
const API = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.GH_API_LOCAL) || 'https://golden-api.tamerlankajrolla2.workers.dev';
const DEF = window.GH_DEF;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const digits = (s) => String(s || '').replace(/\D/g, '');
const photoURL = (k) => (/^(g|img)\//.test(k || '') ? './' + k : API + '/p/' + k);
const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
let TOKEN = LS.get('gh_admin');
let ROLE = 'owner', PERMS = [], ME = null, OWNER_LOGIN = '', WHO = ''; // ROLE: owner (руководитель) | admin | agent; ME — сотрудник, если вошёл в кабинет
const can = (p) => ROLE !== 'agent' || PERMS.includes(p);
const ALL = () => can('all_objects');
document.documentElement.dataset.theme = (() => { try { return JSON.parse(localStorage.getItem('gh_theme') || '"light"'); } catch (e) { return 'light'; } })();

const P = {
  pct: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', l: '<path d="m15 18-6-6 6-6"/>', r: '<path d="m9 18 6-6-6-6"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>', edit: '<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>', eyeoff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>', ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  house: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>', logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  up: '<path d="m18 15-6-6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 16v-5M12 16V8M17 16v-8"/>', globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>', shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>', cam: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
};
const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;
const LOGO = '<span class="lg"><svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor"><circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" stroke-width="7.5"/><circle cx="50" cy="50" r="36.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M54.5 21.5v36L49.6 54.6 44 57.8v-3l3.6-3.2-4-4 4-4-4-4 4-4-4-4 4-4-3.4-2.6z"/><path d="M57 27l3 2.6v31.2l-3-1.8z"/><path d="M50 57.5 67.5 67.6v5.2L50 62.8 32.5 72.8v-5.2z"/><path d="M34.5 76l4.5-2.6v10.4l-4.5-2.4zM65.500 76 61 73.400v10.4l4.5-2.4z"/><path d="M45.400 68.500h4v4h-4zM50.600 68.500h4v4h-4zM45.400 73.700h4v4h-4zM50.600 73.700h4v4h-4z"/></svg></span>';
let toastT;
const toast = (m) => { $$('.toast').forEach((x) => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.appendChild(d); clearTimeout(toastT); toastT = setTimeout(() => d.remove(), 2600); };

async function api(path, opt = {}) {
  const h = { ...(opt.headers || {}) };
  if (TOKEN) h.Authorization = 'Bearer ' + TOKEN;
  if (opt.json !== undefined) { h['Content-Type'] = 'application/json'; opt.body = JSON.stringify(opt.json); }
  const r = await fetch(API + path, { method: opt.method || 'GET', headers: h, body: opt.body });
  let d = {}; try { d = await r.json(); } catch (e) {}
  if (r.status === 401 && path !== '/login') { logout(); throw new Error('Сессия истекла, войдите снова'); }
  if (!r.ok) throw new Error(d.error || ('Ошибка ' + r.status));
  return d;
}
function logout() { TOKEN = null; ME = null; ROLE = 'owner'; PERMS = []; LS.del('gh_admin'); $$('.ed,.mdl').forEach((x) => x.remove()); document.body.style.overflow = ''; loginView(); }

/* ---------------- state ---------------- */
const A = { items: [], C: null, tab: 'home', q: '', fs: '', fk: '', fa: '', days: 7, team: [], acc: {} };
const team = () => (A.C && Array.isArray(A.C.team) && A.C.team.length ? A.C.team : DEF.team);
const KIND = { flat: 'Квартира', house: 'Дом', commercial: 'Коммерция', land: 'Участок', business: 'Бизнес' };
const STAT = { active: 'Активно', pending: 'На проверке', deposit: 'Задаток', hidden: 'Скрыто', sold: 'Продано' };
const num = (n) => (n == null ? '' : String(Math.round(n * 10) / 10).replace('.', ','));
function otitle(o) {
  const p = [];
  if (o.kind === 'flat') p.push(o.rooms ? o.rooms + '-комн. квартира' : 'Квартира');
  else if (o.kind === 'house') p.push(o.title || (o.rooms ? o.rooms + '-комн. дом' : 'Дом'));
  else p.push(o.title || KIND[o.kind]);
  if (o.area) p.push(num(o.area) + ' м²');
  if (o.kind === 'flat' && o.floor) p.push(o.floor + (o.floors ? '/' + o.floors : '') + ' эт.');
  if ((o.kind === 'house' || o.kind === 'land') && o.land) p.push(num(o.land) + ' сот.');
  return p.join(' · ');
}

/* ---------------- login ---------------- */
const lbox = (h) => { $('#root').innerHTML = `<div class="login"><div class="lside" aria-hidden="true">${LOGO}<b>Golden Home</b><span>Ипотека и недвижимость</span></div><div class="lform">${h}</div></div>`; };
function loginView() {
  lbox(`<form id="lf"><h1>Вход в кабинет</h1><div class="fl"><label for="lfl">Телефон</label><input class="inp" id="lfl" type="tel" name="l" placeholder="+7 7__ ___ __ __" autocomplete="username" inputmode="tel" required></div><div class="fl"><label for="lfp">Пароль</label><input class="inp" id="lfp" type="password" name="p" autocomplete="current-password" required></div>
    <div class="err" id="le" role="alert"></div><button class="btn pr lg blk" type="submit">Войти</button><small class="lh">Пароль сотруднику выдаёт руководитель.</small></form>`);
  const F = $('#lf');
  F.addEventListener('submit', async (e) => {
    e.preventDefault(); const b = $('button[type=submit]', F); b.disabled = true; $('#le').textContent = '';
    try { const d = await api('/login', { method: 'POST', json: { login: F.l.value, password: F.p.value } }); TOKEN = d.token; LS.set('gh_admin', TOKEN); start(); }
    catch (er) { $('#le').textContent = er.message; } finally { b.disabled = false; }
  });
}
/* первый вход: человек сам придумывает пароль, ссылка срабатывает один раз */
async function setupView(code) {
  lbox('<p class="mut">Проверяем ссылку…</p>'); let d; const out = () => history.replaceState(null, '', location.pathname);
  try { d = await api('/setup', { method: 'POST', json: { code, check: 1 } }); } catch (er) { out(); loginView(); $('#le').textContent = er.message; return; }
  lbox(`<form id="sf"><h1>${d.name ? esc(d.name) + ', добро пожаловать' : 'Первый вход'}</h1><p>Придумайте пароль для своего кабинета. Эта ссылка сработает один раз.</p><div class="fl"><label for="sfl">Ваш телефон, он будет логином</label><input class="inp" id="sfl" type="tel" name="l" placeholder="+7 7__ ___ __ __" autocomplete="username" inputmode="tel" required></div><div class="fl"><label for="sfp">Новый пароль, от 6 символов</label><input class="inp" id="sfp" type="password" name="p" minlength="6" autocomplete="new-password" required></div><div class="fl"><label for="sfp2">Пароль ещё раз</label><input class="inp" id="sfp2" type="password" name="p2" autocomplete="new-password" required></div><div class="err" id="le" role="alert"></div><button class="btn pr lg blk" type="submit">Открыть кабинет</button></form>`);
  const F = $('#sf');
  F.addEventListener('submit', async (e) => {
    e.preventDefault(); if (F.p.value !== F.p2.value) { $('#le').textContent = 'Пароли не совпадают'; return; }
    const b = $('button[type=submit]', F); b.disabled = true;
    try { const r = await api('/setup', { method: 'POST', json: { code, login: F.l.value, password: F.p.value } }); TOKEN = r.token; LS.set('gh_admin', TOKEN); out(); start(); } catch (er) { $('#le').textContent = er.message; b.disabled = false; }
  });
}

/* ---------------- shell ---------------- */
async function start() {
  $('#root').innerHTML = `<div class="loading" style="margin:40px auto;max-width:600px"><div class="skel"></div></div>`;
  let meR;
  try { meR = await api('/admin/me'); } catch (e) { if (!TOKEN) return; $('#root').innerHTML = `<div class="empty" style="margin:40px auto;max-width:520px"><b>${esc(e.message)}</b><button class="btn pr" onclick="location.reload()">Обновить</button></div>`; return; }
  ROLE = meR.role || 'agent'; PERMS = meR.perms || []; ME = meR.member || null; OWNER_LOGIN = meR.login || ''; WHO = meR.name || '';
  const tabs = [['home', 'chart', 'Обзор'], ['lead', 'users', 'Клиенты'], ['obj', 'house', 'Объекты'], ['calc', 'pct', 'Расчёт']];
  if (can('team')) tabs.push(['team', 'key', 'Команда']);
  if (ME && can('mysite')) tabs.push(['site', 'globe', 'Моя страница']);
  if (can('texts')) tabs.push(['cont', 'phone', 'Сайт']);
  tabs.push(['set', 'gear', 'Профиль']);
  if (!tabs.some((t) => t[0] === A.tab)) A.tab = 'home';
  $('#root').innerHTML = `<header class="ah"><div class="wrap"><a class="logo" href="./" target="_blank">${LOGO}<span><b>Golden Home</b><small>${esc(ME ? ME.name : WHO || 'Руководитель')}</small></span></a>
    <nav class="atabs" style="--n:${tabs.length}">${tabs.map(([k, i, l]) => `<button data-tab="${k}">${ic(i)}<span>${l}</span></button>`).join('')}</nav>
    <div class="r"><a class="btn gh sm" href="${ME ? esc(miniURL(ME.id)) : './'}" target="_blank">${ic('ext')}<span>${ME ? 'Мой сайт' : 'Сайт'}</span></a><button class="btn gh sm" id="lo">${ic('logout')}<span>Выйти</span></button></div></div></header>
    <main class="wrap" id="main" style="padding-top:6px;padding-bottom:40px"><div class="loading" style="margin-top:20px"><div class="skel"></div></div></main>`;
  $('#lo').addEventListener('click', logout);
  $$('[data-tab]').forEach((b) => b.addEventListener('click', () => { A.tab = b.dataset.tab; tab(); }));
  try {
    const [o, c] = await Promise.all([api('/admin/objects'), api('/admin/content')]);
    A.items = o.items || [];
    A.C = { ...DEF, ...(c || {}) };
    ['team', 'reviews'].forEach((k) => { if (!Array.isArray(A.C[k]) || !A.C[k].length) A.C[k] = JSON.parse(JSON.stringify(DEF[k])); });
    let back = null; try { back = JSON.parse(LS.get(OPENK) || 'null'); } catch (e) {} LS.del(OPENK);
    if (back && back.u === (ME ? ME.id : 'owner') && Date.now() - back.ts < 18e5) { const it = back.id ? A.items.find((x) => x.id === back.id) : newObj(); if (it) { A.tab = 'obj'; tab(); return editor(JSON.parse(JSON.stringify(it)), back); } }
    tab();
  } catch (e) { $('#main').innerHTML = `<div class="empty" style="margin-top:20px"><b>${esc(e.message)}</b><button class="btn pr" onclick="location.reload()">Обновить</button></div>`; }
}
function tab() {
  $$('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === A.tab));
  ({ home: homeTab, obj: objTab, lead: () => leadTab(), calc: calcTab, team: teamTab, site: siteTab, cont: contTab, set: setTab })[A.tab]();
  window.scrollTo(0, 0);
}
async function reloadObjs() { const o = await api('/admin/objects'); A.items = o.items || []; }

/* ---------------- overview ---------------- */
const fmtD = (d) => { const [y, m, dd] = d.split('-'); return +dd + ' ' + ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][+m - 1]; };
function barChart(id, title, sub, rows, key, cls) {
  const vals = rows.map((r) => key.reduce((s, k) => s + (r[k] || 0), 0));
  const max = Math.max(1, ...vals), W = 100 / rows.length, total = vals.reduce((a, b) => a + b, 0);
  const nice = max <= 2 ? 2 : max <= 4 ? 4 : Math.ceil(max / 4) * 4;
  const bars = rows.map((r, i) => {
    const h = (vals[i] / nice) * 100;
    return `<div class="bc" style="width:${W}%" data-t="${esc(fmtD(r.d))}: ${vals[i]}"><i class="${cls}" style="height:${vals[i] ? Math.max(h, 2) : 0}%"></i></div>`;
  }).join('');
  const step = Math.ceil(rows.length / 7);
  const lab = rows.map((r, i) => `<span style="width:${W}%">${i % step === 0 ? esc(fmtD(r.d)) : ''}</span>`).join('');
  return `<div class="chart" id="${id}"><div class="ch-h"><div><b>${title}</b><small>${sub}</small></div><span class="tot">${nf(total)}</span></div>
    <div class="plot"><div class="grid"><span>${nice}</span><span>${Math.round(nice / 2)}</span><span>0</span></div><div class="bars">${bars}</div></div><div class="xl">${lab}</div><div class="tip" hidden></div></div>`;
}
function bindCharts(root) {
  $$('.chart', root).forEach((c) => {
    const tip = $('.tip', c);
    $$('.bc', c).forEach((b) => {
      const show = () => { tip.hidden = false; tip.textContent = b.dataset.t; const r = b.getBoundingClientRect(), cr = c.getBoundingClientRect(); tip.style.left = Math.min(Math.max(r.left - cr.left + r.width / 2, 40), cr.width - 40) + 'px'; };
      b.addEventListener('mouseenter', show); b.addEventListener('click', show);
      b.addEventListener('mouseleave', () => { tip.hidden = true; });
    });
  });
}
async function homeTab() {
  const days = A.days || 7;
  const pend = A.items.filter((o) => o.status === 'pending');
  const statsAll = can('stats_all');
  $('#main').innerHTML = `<div class="hello"><div><b>${(ME || (WHO && WHO !== 'Руководитель')) ? 'Здравствуйте, ' + esc(String(ME ? ME.name : WHO).split(' ')[0]) + '!' : 'Здравствуйте!'}</b><span>${ME ? 'Ваши клиенты, объекты и посещения вашей страницы.' : 'Клиенты, объекты и посещения сайта на одном экране.'}</span></div>
    ${ME && !ALL() ? `<details><summary>Как добавить объект</summary><ol><li>Откройте «Мои объекты» → «Добавить объект».</li><li>Выберите тип, цену и район.</li><li>Загрузите фото квартиры (без надписей), можно несколько сразу. Первое станет обложкой.</li><li>Вставьте ссылку на видео из Instagram: «…» → «Копировать ссылку».</li><li>Нажмите «Сохранить»${can('publish') ? ' — объект сразу на сайте' : ' — объект появится на сайте после проверки руководителем'}.</li></ol></details>` : ''}
    <div class="qa"><button class="btn y" data-q="cl">${ic('plus')}Добавить клиента</button><button class="btn gl2" data-q="add">${ic('house')}Добавить объект</button>${can('team') ? `<button class="btn gl2" data-q="emp">${ic('users')}Новый сотрудник</button>` : ''}${ME && can('mysite') ? `<button class="btn gl2" data-q="site">${ic('globe')}Моя страница</button>` : ''}<a class="btn gl2" href="./" target="_blank">${ic('ext')}Открыть сайт</a></div></div>
    ${pend.length && ALL() && can('publish') ? `<div class="sec2 pendb"><h3>${ic('clock')}На проверке · ${pend.length}</h3><div class="ol">${pend.slice(0, 6).map((o) => `<div class="oi sm" data-id="${o.id}"><div class="th">${o.photos && o.photos[0] ? `<img src="${esc(photoURL(o.photos[0].t || o.photos[0].b))}" alt="">` : ic('house')}</div><div><b>${o.price ? nf(o.price) + ' ₸' : 'Цена не указана'}</b><div class="t">${esc(otitle(o))}</div><div class="s">№ ${o.id} · ${esc(o.district || '')} · ${esc((team().find((m) => m.id === o.agent) || {}).name || '—')}</div></div><div class="acts"><button class="btn sm pr" data-ap="${o.id}">${ic('check')}Одобрить</button><button class="btn sm gh" data-ed="${o.id}">${ic('edit')}Открыть</button></div></div>`).join('')}</div></div>` : ''}
    <div class="per"><span>Период:</span><div class="seg">${[7, 30, 90].map((d) => `<button data-days="${d}" class="${d === days ? 'on' : ''}">${d} дней</button>`).join('')}</div></div>
    <div id="st"><div class="loading"><div class="skel"></div></div></div>`;
  $$('[data-q]').forEach((b) => b.addEventListener('click', () => {
    const q = b.dataset.q;
    if (q === 'add') { A.tab = 'obj'; tab(); setTimeout(() => $('#add') && $('#add').click(), 50); }
    if (q === 'cl') leadForm();
    if (q === 'emp') { A.tab = 'team'; tab(); setTimeout(() => memberModal(null), 80); }
    if (q === 'site') { A.tab = 'site'; tab(); }
  }));
  $$('[data-days]').forEach((b) => b.addEventListener('click', () => { A.days = +b.dataset.days; homeTab(); }));
  $$('[data-ap]').forEach((b) => b.addEventListener('click', async () => { b.disabled = true; try { await api('/admin/object/' + b.dataset.ap + '/approve', { method: 'POST' }); toast('Одобрено — объект на сайте'); await reloadObjs(); homeTab(); } catch (er) { toast(er.message); b.disabled = false; } }));
  $$('[data-ed]').forEach((b) => b.addEventListener('click', () => { const o = A.items.find((x) => x.id === +b.dataset.ed); if (o) editor(JSON.parse(JSON.stringify(o))); }));
  let s, lg = null, stor = null;
  try {
    [s, lg, stor] = await Promise.all([api('/admin/stats?days=' + days), (ROLE !== 'agent' || statsAll) ? api('/admin/log').catch(() => null) : null, ROLE !== 'agent' ? api('/admin/storage').catch(() => null) : null]);
  } catch (er) { $('#st').innerHTML = `<div class="empty"><b>${esc(er.message)}</b></div>`; return; }
  if (A.tab !== 'home') return;
  const SG = s.stages || {}, cl = s.calls || [];
  $('#st').insertAdjacentHTML('beforebegin', `<div class="hm"><div class="sec2"><h3>Воронка</h3><div class="fun">${OPENS.concat('done').map((k) => `<button type="button" data-go="${k}" class="s-${k}${k === 'new' && SG.new ? ' hot' : ''}"><b>${SG[k] || 0}</b><span>${STG[k]}</span></button>`).join('')}</div></div>
    <div class="sec2"><h3>Связаться сегодня</h3>${cl.length ? `<div class="cll">${cl.slice(0, 8).map((x) => `<button type="button" data-lc="${x.id}"><span><b>${esc(x.name || x.phone || 'Без имени')}</b><small>${LT[x.type] || ''}, ${STG[x.st].toLowerCase()}</small></span><em class="${nxCls(x.nx)}">${nxTxt(x.nx)}</em></button>`).join('')}</div>` : '<p class="mut" style="margin:0">На сегодня звонков нет. Поставьте клиенту дату, и он появится здесь.</p>'}</div></div>`);
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => { A.lg = b.dataset.go; A.tab = 'lead'; tab(); }));
  $$('[data-lc]').forEach((b) => b.addEventListener('click', () => { A.tab = 'lead'; $$('[data-tab]').forEach((y) => y.classList.toggle('on', y.dataset.tab === 'lead')); leadTab(+b.dataset.lc); }));

  const sum = (k) => s.days.reduce((a, r) => a + (r[k] || 0), 0);
  const visits = ME && !statsAll ? sum('agent') : sum('visit');
  const kp = [
    [s.objects.active, 'объектов на сайте'],
    [s.objects.pending, 'на проверке'],
    [nf(s.objects.views), 'просмотров объектов'],
    [sum('wa') + sum('call'), 'WhatsApp и звонков за ' + days + ' дн.'],
  ];
  const pct = stor ? Math.min(100, (stor.bytes / stor.limit) * 100) : 0;
  $('#st').innerHTML = `<div class="stt">${kp.map((k) => `<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}</div>
    <div class="charts">${barChart('c1', ME && !statsAll ? 'Посещения страницы' : 'Посещения сайта', 'по дням, ' + days + ' дн.', s.days, ME && !statsAll ? ['agent'] : ['visit'], 'c-a')}
    ${barChart('c2', 'Нажатия WhatsApp и «Позвонить»', 'клиенты, которые написали или позвонили', s.days, ['wa', 'call'], 'c-b')}</div>
    ${s.agents ? `<div class="sec2"><h3>Сотрудники</h3><div class="tbl"><table><thead><tr><th>Сотрудник</th><th>Объектов</th><th>Просмотры</th><th>Страница</th><th>WhatsApp</th><th>Звонки</th><th>Кабинет</th></tr></thead><tbody>${s.agents.map((a) => `<tr><td><span class="who">${avaH(a, 30)}${esc(a.name)}</span></td><td>${a.objects}</td><td>${nf(a.views)}</td><td>${a.site}</td><td>${a.wa}</td><td>${a.call}</td><td>${a.cabinet ? (a.last ? '<span class="ok">✓</span> ' + fdt(a.last) : '<span class="ok">✓</span> не входил(а)') : '<span class="mut">—</span>'}</td></tr>`).join('')}</tbody></table></div><small class="mut">Страница, WhatsApp и звонки — за ${days} дн.; просмотры — за всё время.</small></div>` : ''}
    <div class="g2c">${s.top.length ? `<div class="sec2"><h3>Самые просматриваемые объекты</h3><div class="topl">${s.top.map((o, i) => `<a href="./#/a/${o.id}" target="_blank"><span class="n">${i + 1}</span><span class="tt">${esc(o.t)}<small>${o.price ? nf(o.price) + ' ₸' : ''} · № ${o.id}</small></span><b>${ic('eye')}${nf(o.views)}</b></a>`).join('')}</div></div>` : ''}
    ${stor ? `<div class="sec2"><h3>Место для фото</h3><div class="stor"><div class="bar"><i style="width:${Math.max(pct, 0.6)}%"></i></div><p><b>${fsz(stor.bytes)}</b> из 10 ГБ · ${nf(stor.files)} файлов</p><small class="mut">Хватит примерно на ${nf(Math.max(0, Math.floor((stor.limit - stor.bytes) / (450 * 1024))))} фото. Фото уменьшаются автоматически без потери качества.</small></div></div>` : ''}
    ${lg && lg.items.length ? `<div class="sec2"><h3>Последние действия</h3><div class="logl">${lg.items.slice(0, 12).map((x) => `<div><small>${fdt(x.ts)}</small><span><b>${esc(x.who)}</b> ${esc(x.txt)}</span></div>`).join('')}</div></div>` : ''}</div>`;
  bindCharts($('#st'));
}
const fsz = (b) => (b < 1048576 ? (b / 1024).toFixed(0) + ' КБ' : b < 1073741824 ? (b / 1048576).toFixed(1).replace('.', ',') + ' МБ' : (b / 1073741824).toFixed(2).replace('.', ',') + ' ГБ');
const AVC = ['#1B2A5E', '#8A6A1E', '#3D53A8', '#5B4A7A', '#2F6B73', '#7A3E2E', '#44546A'];
const hc = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const iniOf = (n) => esc(String(n || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase());
const avaH = (m, sz) => m.photo ? `<span class="ava" style="width:${sz}px;height:${sz}px"><img src="${esc(photoURL(m.photo))}" alt=""></span>` : `<span class="ava" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz * 0.38)}px;color:#fff;background:${AVC[hc(m.name) % AVC.length]}">${iniOf(m.name)}</span>`;

/* ---------------- objects tab ---------------- */
const newObj = () => ({ status: 'active', deal: 'sale', kind: 'flat', agent: ME ? ME.id : team()[0].id, photos: [] });
function objTab() {
  const it = A.items;
  const act = it.filter((o) => o.status === 'active' || o.status === 'deposit');
  const views = it.reduce((s, o) => s + (o.views || 0), 0);
  const nophoto = act.filter((o) => !(o.photos && o.photos.length)).length;
  $('#main').innerHTML = `${ME && !ALL() ? `<div class="hello"><div><b>Здравствуйте, ${esc(String(ME.name).split(' ')[0])}!</b><span>Здесь ваши объекты. ${can('publish') ? 'Добавленный объект сразу появляется на сайте' : 'Новый объект появляется на сайте после проверки руководителем'} — с вашим именем и WhatsApp, клиенты пишут напрямую вам.</span></div>
    <details><summary>Как добавить объект</summary><ol><li>Нажмите «Добавить объект».</li><li>Выберите тип, цену и район.</li><li>Загрузите фото квартиры (без надписей), можно несколько сразу. Первое станет обложкой.</li><li>Вставьте ссылку на видео из Instagram: в Instagram нажмите «…» → «Копировать ссылку».</li><li>Нажмите «Сохранить» — объект сразу на сайте.</li></ol></details></div>` : ''}<div class="stt"><div><b>${act.length}</b><span>на сайте</span></div><div><b>${it.filter((o) => o.status === 'sold').length}</b><span>продано</span></div><div><b>${nf(views)}</b><span>просмотров всего</span></div><div><b>${nophoto}</b><span>без фото</span></div></div>
  <div class="tools"><input class="inp" id="q" placeholder="Поиск: район, адрес, №, цена…" value="${esc(A.q)}">
    <select class="inp" id="fs"><option value="">Все статусы</option>${Object.entries(STAT).map(([k, v]) => `<option value="${k}" ${A.fs === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <select class="inp" id="fk"><option value="">Все типы</option>${Object.entries(KIND).map(([k, v]) => `<option value="${k}" ${A.fk === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
    ${!ALL() ? '' : `<select class="inp" id="fa"><option value="">Все специалисты</option>${team().map((m) => `<option value="${esc(m.id)}" ${A.fa === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>`}
    <button class="btn pr" id="add">${ic('plus')}Добавить объект</button></div>
  <div class="ol" id="ol"></div>`;
  const draw = () => {
    const q = A.q.toLowerCase();
    const l = A.items.filter((o) => (!A.fs || o.status === A.fs) && (!A.fk || o.kind === A.fk) && (!ALL() || !A.fa || o.agent === A.fa) && (!q || (otitle(o) + ' ' + o.district + ' ' + o.address + ' ' + o.complex + ' №' + o.id + ' ' + o.price).toLowerCase().includes(q)));
    $('#ol').innerHTML = l.length ? l.map((o) => {
      const m = team().find((x) => x.id === o.agent);
      const ph = o.photos && o.photos[0];
      return `<div class="oi" data-id="${o.id}"><div class="th">${ph ? `<img src="${esc(photoURL(ph.t || ph.b))}" loading="lazy" alt="">` : ic('house')}${o.photos && o.photos.length ? `<span>${o.photos.length}</span>` : ''}</div>
      <div><b>${o.price ? nf(o.price) + ' ₸' : 'Цена не указана'}</b>${o.price_old && o.price_old > o.price ? ` <s style="color:var(--mut2);font-size:13px">${nf(o.price_old)}</s>` : ''}
      <div class="t"><span class="st ${o.status}">${STAT[o.status] || o.status}</span>${esc(otitle(o))}${o.deal === 'rent' ? ' · аренда' : ''}</div>
      <div class="s">№ ${o.id} · ${esc([o.district, o.address].filter(Boolean).join(', ') || 'адрес не указан')} · ${m ? esc(m.name) : '—'} · 👁 ${o.views || 0}${o.hot ? ' · 🔥' : ''}${o.urgent ? ' · срочно' : ''}</div></div>
      <div class="acts">${o.status === 'pending' && ALL() && can('publish') ? `<button class="btn sm y" data-a="approve">${ic('check')}Одобрить</button>` : ''}<button class="btn sm pr" data-a="edit">${ic('edit')}Изменить</button>
        ${o.status === 'hidden' ? `<button class="btn sm gh" data-a="show">${ic('eye')}Показать</button>` : `<button class="btn sm gh" data-a="hide">${ic('eyeoff')}Скрыть</button>`}
        ${o.status !== 'sold' ? `<button class="btn sm gh" data-a="sold">${ic('check')}Продано</button>` : ''}
        <button class="btn sm gh" data-a="copy" title="Копия">${ic('copy')}</button><a class="btn sm gh" href="./#/a/${o.id}" target="_blank" title="Открыть на сайте">${ic('ext')}</a><button class="btn sm gh" data-a="del" title="Удалить">${ic('trash')}</button></div></div>`;
    }).join('') : `<div class="empty"><b>${!ALL() ? 'У вас пока нет объектов' : 'Объектов нет'}</b>Нажмите «Добавить объект».</div>`;
  };
  draw();
  $('#q').addEventListener('input', (e) => { A.q = e.target.value; draw(); });
  ['fs', 'fk', 'fa'].forEach((k) => { const el = $('#' + k); if (el) el.addEventListener('change', (e) => { A[k] = e.target.value; draw(); }); });
  $('#add').addEventListener('click', () => editor(newObj()));
  $('#ol').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const id = +b.closest('.oi').dataset.id, o = A.items.find((x) => x.id === id); if (!o) return;
    const a = b.dataset.a;
    if (a === 'edit') return editor(JSON.parse(JSON.stringify(o)));
    if (a === 'copy') { const c = JSON.parse(JSON.stringify(o)); delete c.id; c.photos = []; c.status = 'hidden'; c.date = null; c._copy = true; return editor(c); }
    try {
      if (a === 'approve') { await api('/admin/object/' + id + '/approve', { method: 'POST' }); toast('Одобрено — объект на сайте'); }
      else if (a === 'del') { if (!confirm(`Удалить объект № ${id} вместе с фото? Это нельзя отменить.`)) return; await api('/admin/object/' + id, { method: 'DELETE' }); toast('Удалено'); }
      else { const st = { hide: 'hidden', show: 'active', sold: 'sold' }[a]; const r = await api('/admin/object/' + id, { method: 'PUT', json: { ...o, status: st } }); toast(r.status === 'pending' ? 'Отправлено на проверку руководителю' : st === 'sold' ? 'Отмечено как продано' : st === 'hidden' ? 'Скрыто с сайта' : 'Показано на сайте'); }
      await reloadObjs(); draw();
    } catch (er) { toast(er.message); }
  });
}

/* ---------------- заявки с сайта ---------------- */

/* ---------------- клиенты: воронка ---------------- */
const LT = { mort: 'Ипотека', ref: 'Рефинансирование', cred: 'Кредит', pick: 'Покупка', sell: 'Продажа', view: 'Показ квартиры', ask: 'Консультация' };
const STG = { new: 'Новые', work: 'В работе', docs: 'Сбор документов', bank: 'На рассмотрении', ok: 'Одобрено', done: 'Сделка', lost: 'Отказ' };
const SRC = { site: 'Сайт', call: 'Звонок', wa: 'WhatsApp', insta: 'Instagram', office: 'Пришёл в офис', ref: 'По рекомендации', other: 'Другое' };
const OPENS = ['new', 'work', 'docs', 'bank', 'ok'];
const today = (o = 0) => new Date(Date.now() + 5 * 36e5 + o * 864e5).toISOString().slice(0, 10);
const nxTxt = (d) => (!d ? '' : d === today() ? 'сегодня' : d === today(1) ? 'завтра' : d < today() ? 'просрочено, ' + fmtD(d) : fmtD(d));
const nxCls = (d) => (!d ? '' : d < today() ? 'late' : d === today() ? 'now' : '');
const keyLine = (x) => { const d = x.data || {}, o = x.obj && A.items.find((y) => y.id === x.obj); return o ? otitle(o) + (o.price ? ', ' + nf(o.price) + ' ₸' : '') : [d['Стоимость жилья'], d['Бюджет'], d['Платёж в месяц'] && 'до ' + d['Платёж в месяц'] + ' в месяц', d['Цена'], d['Доход'], d['Нужно'], d['Что продаёт'], d['Город']].filter(Boolean).slice(0, 2).join(', '); };
const nameOf = (id) => (team().find((m) => m.id === id) || {}).name || '';
async function leadTab(openId) {
  $('#main').innerHTML = `<div class="loading" style="margin-top:20px"><div class="skel"></div></div>`;
  try { A.L = (await api('/admin/leads')).items; } catch (er) { $('#main').innerHTML = `<div class="empty" style="margin-top:20px"><b>${esc(er.message)}</b></div>`; return; }
  if (A.tab !== 'lead') return;
  drawLeads(); const x = openId && A.L.find((y) => y.id === openId); if (x) leadCard(x);
}
function drawLeads() {
  const L = A.L, q = (A.lq || '').toLowerCase(), qd = digits(q), sg = A.lg || 'new';
  const hit = (x) => (!q || (x.name || '').toLowerCase().includes(q) || (qd.length > 2 && digits(x.phone).includes(qd)) || keyLine(x).toLowerCase().includes(q)) && (!A.lt || x.type === A.lt) && (!A.la || x.agent === A.la);
  const F = L.filter(hit), by = (k) => F.filter((x) => x.st === k).sort((a, b) => (a.nx || '9') < (b.nx || '9') ? -1 : (a.nx || '9') > (b.nx || '9') ? 1 : b.ts - a.ts);
  const c1 = (x) => `<button type="button" class="kc" draggable="true" data-id="${x.id}"><span class="kt"><i class="lt t-${x.type}">${LT[x.type] || 'Заявка'}</i><small>${fdt(x.ts)}</small></span><b>${esc(x.name || 'Без имени')}</b>${keyLine(x) ? `<span class="kk">${esc(keyLine(x))}</span>` : ''}<span class="kb">${x.nx ? `<em class="${nxCls(x.nx)}">${ic('clock')}${nxTxt(x.nx)}</em>` : ''}${ALL() && x.agent ? `<small>${esc(nameOf(x.agent))}</small>` : ''}</span></button>`;
  const col = (k) => { const l = by(k); return `<section class="kcol${sg === k ? ' on' : ''} s-${k}" data-st="${k}"><h3>${STG[k]}<span>${l.length}</span></h3><div class="kl">${l.map(c1).join('') || `<p class="ke">${q || A.lt || A.la ? 'Ничего не найдено' : k === 'new' ? 'Заявки с сайта появятся здесь' : 'Пусто'}</p>`}</div></section>`; };
  $('#main').innerHTML = `<div class="sec-h" style="margin-top:18px"><div><h2>Клиенты</h2><p>${ALL() ? 'Заявки с сайта приходят сюда сами. Тех, кто позвонил или пришёл в офис, добавьте кнопкой.' : 'Клиенты, которых ведёте вы.'}</p></div><button class="btn pr" id="ladd">${ic('plus')}Добавить клиента</button></div>
    <div class="tools"><input class="inp" id="lq" type="search" placeholder="Имя, телефон, адрес…" value="${esc(A.lq || '')}"><select class="inp" id="lt"><option value="">Все обращения</option>${Object.entries(LT).map(([k, v]) => `<option value="${k}" ${A.lt === k ? 'selected' : ''}>${v}</option>`).join('')}</select>${ALL() && team().length > 1 ? `<select class="inp" id="la"><option value="">Все сотрудники</option>${team().map((m) => `<option value="${esc(m.id)}" ${A.la === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>` : ''}</div>
    <div class="ktabs" role="tablist">${Object.keys(STG).map((k) => `<button role="tab" aria-selected="${sg === k}" data-sg="${k}" class="${sg === k ? 'on' : ''}">${STG[k]}<span>${by(k).length}</span></button>`).join('')}</div>
    <div class="kan">${Object.keys(STG).map(col).join('')}</div>`;
  $('#ladd').addEventListener('click', () => leadForm());
  const lq = $('#lq'); lq.addEventListener('input', () => { A.lq = lq.value; clearTimeout(lq._t); lq._t = setTimeout(() => { const p = lq.selectionStart; drawLeads(); const n = $('#lq'); n.focus(); n.setSelectionRange(p, p); }, 250); });
  $('#lt').addEventListener('change', (e) => { A.lt = e.target.value; drawLeads(); }); if ($('#la')) $('#la').addEventListener('change', (e) => { A.la = e.target.value; drawLeads(); });
  $$('[data-sg]').forEach((b) => b.addEventListener('click', () => { A.lg = b.dataset.sg; $$('[data-sg]').forEach((y) => { y.classList.toggle('on', y === b); y.setAttribute('aria-selected', y === b); }); $$('.kcol').forEach((y) => y.classList.toggle('on', y.dataset.st === A.lg)); }));
  $$('.kc').forEach((b) => { b.addEventListener('click', () => leadCard(A.L.find((x) => x.id === +b.dataset.id))); b.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', b.dataset.id); b.classList.add('drag'); }); b.addEventListener('dragend', () => b.classList.remove('drag')); });
  $$('.kcol').forEach((c) => { c.addEventListener('dragover', (e) => { e.preventDefault(); c.classList.add('over'); }); c.addEventListener('dragleave', () => c.classList.remove('over')); c.addEventListener('drop', async (e) => { e.preventDefault(); c.classList.remove('over'); const x = A.L.find((y) => y.id === +e.dataTransfer.getData('text/plain')); if (x && x.st !== c.dataset.st) { await putLead(x, { st: c.dataset.st }); drawLeads(); } }); });
}
async function putLead(x, j) { try { Object.assign(x, await api('/admin/lead/' + x.id, { method: 'PUT', json: j })); toast('Сохранено'); return true; } catch (er) { toast(er.message); return false; } }
function leadCard(x) {
  if (!x) return;
  const o = x.obj && A.items.find((y) => y.id === x.obj), hello = 'Здравствуйте' + (x.name ? ', ' + x.name.split(' ')[0] : '') + '! Это Golden Home.' + (x.src === 'site' ? ' Вы оставляли заявку на сайте.' : '');
  const m = modal('', 'wide');
  const draw = () => {
    m.box.innerHTML = `<div class="lh1"><div><i class="lt t-${x.type}">${LT[x.type] || 'Заявка'}</i><h3>${esc(x.name || 'Без имени')}</h3><small>${SRC[x.src] || 'Сайт'}, ${fdt(x.ts)}</small></div><button class="btn gh sm" data-close aria-label="Закрыть">${ic('x')}</button></div>
      ${digits(x.phone).length >= 10 ? `<div class="ld2"><a class="btn wa" href="https://wa.me/${waNum(x.phone)}?text=${encodeURIComponent(hello)}" target="_blank" rel="noopener">Написать в WhatsApp</a><a class="btn gh" href="tel:+${waNum(x.phone)}">${ic('phone')}${esc(x.phone)}</a></div>` : ''}
      <div class="g g2 m1"><div class="fl"><label for="lcS">Этап</label><select class="inp" id="lcS">${Object.entries(STG).map(([k, t]) => `<option value="${k}" ${x.st === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="fl"><label for="lcN">Когда связаться</label><input class="inp" type="date" id="lcN" value="${esc(x.nx || '')}"><span class="qd">${[['Сегодня', 0], ['Завтра', 1], ['Через неделю', 7]].map(([t, d]) => `<button type="button" data-nx="${today(d)}">${t}</button>`).join('')}${x.nx ? '<button type="button" data-nx="">Убрать</button>' : ''}</span></div>
      ${ALL() ? `<div class="fl"><label for="lcA">Кто ведёт</label><select class="inp" id="lcA"><option value="">Не назначен</option>${team().map((t) => `<option value="${esc(t.id)}" ${x.agent === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></div>` : ''}</div>
      ${Object.keys(x.data).length ? `<dl class="ldl">${Object.entries(x.data).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      ${o ? `<a class="lo" href="./#/a/${o.id}" target="_blank">${o.photos && o.photos[0] ? `<img src="${esc(photoURL(o.photos[0].t || o.photos[0].b))}" alt="">` : ic('house')}<span>№ ${o.id}. ${esc(otitle(o))}</span></a>` : ''}
      <form class="lsay" id="lcF"><textarea class="inp" name="t" rows="2" placeholder="О чём договорились? Что принести, какой банк, какая сумма" aria-label="Заметка"></textarea><button class="btn pr" type="submit">Записать</button></form>
      <div class="lhist">${(x.hist || []).slice().reverse().map((h) => `<div><small>${fdt(h.t)}${h.w ? ', ' + esc(h.w) : ''}</small><p>${h.s ? 'Этап: ' + esc(STG[h.s] || h.s) : esc(h.x)}</p></div>`).join('') || '<p class="mut">Записей пока нет.</p>'}</div>
      <div class="lft"><button class="btn sm gh" data-e>${ic('edit')}Изменить данные</button>${ALL() ? `<button class="btn sm gh" data-d>${ic('trash')}Удалить</button>` : ''}</div>`;
    const sv = async (j) => { if (await putLead(x, j)) draw(); };
    $('[data-close]', m.box).addEventListener('click', m.close);
    $('#lcS').addEventListener('change', (e) => sv({ st: e.target.value })); $('#lcN').addEventListener('change', (e) => sv({ nx: e.target.value }));
    $$('[data-nx]', m.box).forEach((b) => b.addEventListener('click', () => sv({ nx: b.dataset.nx })));
    if ($('#lcA')) $('#lcA').addEventListener('change', (e) => sv({ agent: e.target.value }));
    $('#lcF').addEventListener('submit', (e) => { e.preventDefault(); const t = e.target.t.value.trim(); if (t) sv({ say: t }); });
    $('[data-e]', m.box).addEventListener('click', () => { m.close(); leadForm(x); });
    if ($('[data-d]', m.box)) $('[data-d]', m.box).addEventListener('click', async () => { if (!confirm('Удалить клиента и все записи? Вернуть их будет нельзя.')) return; try { await api('/admin/lead/' + x.id, { method: 'DELETE' }); A.L = A.L.filter((y) => y !== x); m.close(); } catch (er) { toast(er.message); } });
  };
  m.onclose = () => { if (A.tab === 'lead') drawLeads(); else if (A.tab === 'home') homeTab(); };
  draw();
}
function leadForm(x) {
  const ed = !!x; x = x || { type: 'mort', src: 'call', data: {}, agent: ME ? ME.id : '' };
  const KN = ['Стоимость жилья', 'Первый взнос', 'Доход', 'Банк', 'Город'], more = Object.entries(x.data).filter(([k]) => !KN.includes(k));
  const m = modal(`<div class="lh1"><h3>${ed ? 'Данные клиента' : 'Новый клиент'}</h3><button class="btn gh sm" data-close aria-label="Закрыть">${ic('x')}</button></div><form class="g" id="lfm">
    <div class="g g2 m1"><div class="fl"><label>Имя</label><input class="inp" name="name" value="${esc(x.name || '')}" autocomplete="off"></div><div class="fl"><label>Телефон</label><input class="inp" name="phone" type="tel" inputmode="tel" value="${esc(x.phone || '')}" placeholder="+7 7__ ___ __ __" autocomplete="off"></div>
    <div class="fl"><label>Что нужно</label><select class="inp" name="type">${Object.entries(LT).map(([k, v]) => `<option value="${k}" ${x.type === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    ${ed ? '' : `<div class="fl"><label>Откуда узнали</label><select class="inp" name="src">${Object.entries(SRC).filter(([k]) => k !== 'site').map(([k, v]) => `<option value="${k}" ${x.src === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>`}
    ${KN.map((k) => `<div class="fl"><label>${k}</label><input class="inp" data-k="${k}" value="${esc(x.data[k] || '')}"></div>`).join('')}
    ${ed ? '' : `<div class="fl"><label>Когда связаться</label><input class="inp" type="date" name="nx"></div>${ALL() ? `<div class="fl"><label>Кто ведёт</label><select class="inp" name="agent"><option value="">Не назначен</option>${team().map((t) => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('')}</select></div>` : ''}`}</div>
    ${ed ? '' : '<div class="fl"><label>Заметка</label><textarea class="inp" name="note" rows="3"></textarea></div>'}<button class="btn pr lg" type="submit">${ed ? 'Сохранить' : 'Добавить клиента'}</button></form>`, 'wide');
  $('#lfm').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target, j = { data: Object.fromEntries(more) }; ['name', 'phone', 'type', 'src', 'nx', 'agent', 'note'].forEach((k) => { if (f[k]) j[k] = f[k].value.trim(); }); $$('[data-k]', f).forEach((i) => { if (i.value.trim()) j.data[i.dataset.k] = i.value.trim(); });
    const b = $('button[type=submit]', f); b.disabled = true;
    try { if (ed) { Object.assign(x, await api('/admin/lead/' + x.id, { method: 'PUT', json: j })); toast('Сохранено'); m.close(); leadCard(x); } else { await api('/admin/lead', { method: 'POST', json: j }); toast('Клиент добавлен'); m.close(); A.tab = 'lead'; A.lg = 'new'; tab(); } } catch (er) { toast(er.message); b.disabled = false; }
  });
}

/* ---------------- расчёт ипотеки для клиента ---------------- */
function calcTab() {
  const c = (A.C && A.C.calc) || { r: 16.5, d: 20, y: 20 }, S = A.calc || (A.calc = { p: 20000000, d: c.d, y: c.y, r: c.r, ph: '' });
  $('#main').innerHTML = `<div class="sec-h" style="margin-top:18px"><div><h2>Расчёт для клиента</h2><p>Посчитайте платёж при клиенте и отправьте ему итог в WhatsApp.</p></div></div>
    <form class="calc" id="cf"><div class="sec2"><div class="g g2 m1"><div class="fl"><label>Стоимость жилья, ₸</label><input class="inp" name="p" inputmode="numeric" value="${nf(S.p)}"></div><div class="fl"><label>Первый взнос, %</label><input class="inp" name="d" inputmode="decimal" value="${num(S.d)}"></div><div class="fl"><label>Срок, лет</label><input class="inp" name="y" inputmode="numeric" value="${S.y}"></div><div class="fl"><label>Ставка, % годовых</label><input class="inp" name="r" inputmode="decimal" value="${num(S.r)}"></div><div class="fl" style="grid-column:1/-1"><label>Телефон клиента, если сразу отправляете</label><input class="inp" name="ph" type="tel" inputmode="tel" value="${esc(S.ph)}" placeholder="+7 7__ ___ __ __"></div></div>
      <div class="fl" style="margin-top:12px"><label>Подставить цену объекта</label><select class="inp" id="cO"><option value="">Выберите объект</option>${A.items.filter((o) => o.price && (o.status === 'active' || o.status === 'deposit') && o.deal !== 'rent').map((o) => `<option value="${o.price}">${esc(otitle(o))}, ${nf(o.price)} ₸</option>`).join('')}</select></div></div>
    <div class="cres"><small>Платёж в месяц</small><b id="cP"></b><dl id="cD"></dl><a class="btn y lg" id="cW" target="_blank" rel="noopener">Отправить в WhatsApp</a><button type="button" class="btn gl2" id="cC">${ic('copy')}Скопировать текст</button></div></form>`;
  const F = $('#cf'), N = (v) => parseFloat(String(v).replace(/\s/g, '').replace(',', '.')) || 0; let txt = '';
  const upd = () => {
    S.p = N(F.p.value); S.d = Math.min(95, Math.max(0, N(F.d.value))); S.y = Math.min(35, Math.max(1, N(F.y.value) || 1)); S.r = Math.max(0, N(F.r.value)); S.ph = F.ph.value;
    const dn = S.p * S.d / 100, L = S.p - dn, n = S.y * 12, r = S.r / 1200, pay = r ? (L * r) / (1 - Math.pow(1 + r, -n)) : L / n, m = (x) => nf(x || 0) + ' ₸';
    $('#cP').textContent = m(pay); $('#cD').innerHTML = [['Первый взнос', m(dn)], ['Сумма кредита', m(L)], ['Переплата', m(Math.max(0, pay * n - L))]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    txt = `Golden Home, расчёт ипотеки\nСтоимость жилья: ${m(S.p)}\nПервый взнос: ${m(dn)} (${num(S.d)}%)\nСрок: ${S.y} лет, ставка ${num(S.r)}%\nПлатёж в месяц: примерно ${m(pay)}\nРасчёт предварительный, точные условия назовёт банк.`;
    $('#cW').href = 'https://wa.me/' + (digits(S.ph).length >= 10 ? waNum(S.ph) : '') + '?text=' + encodeURIComponent(txt);
  };
  F.addEventListener('input', (e) => { if (e.target.name === 'p') { const v = digits(e.target.value); e.target.value = v ? nf(+v) : ''; } upd(); });
  $('#cO').addEventListener('change', (e) => { if (e.target.value) { F.p.value = nf(+e.target.value); upd(); } });
  $('#cC').addEventListener('click', async () => { await copyTxt(txt); }); F.addEventListener('submit', (e) => e.preventDefault()); upd();
}

/* ---------------- object editor ---------------- */
const MATS = ['', 'кирпич', 'панель', 'монолит', 'газоблок', 'монолитно-кирпичный', 'саман', 'ракушеблок', 'шлакоблок', 'каркасный', 'иное'];
const CONDS = ['', 'евроремонт', 'свежий ремонт', 'хорошее', 'среднее', 'требует ремонта', 'предчистовая', 'черновая'];
const BATHS = ['', 'раздельный', 'совмещённый', '2 и более', 'на улице'];
const BALC = ['', 'балкон', 'лоджия', '2 балкона и более', 'нет'];
const HEAT = ['', 'центральное', 'автономное', 'своя котельная'];
const FURN = ['', 'полностью меблирована', 'частично', 'без мебели'];
const PARK = ['', 'во дворе', 'паркинг', 'гараж', 'рядом охраняемая стоянка'];
const opt = (arr, v) => arr.map((x) => `<option value="${esc(x)}" ${x === (v || '') ? 'selected' : ''}>${x ? esc(x[0].toUpperCase() + x.slice(1)) : '—'}</option>`).join('');
let LF = null;
const loadLeaflet = () => { if (window.L) return Promise.resolve(window.L); if (LF) return LF; LF = new Promise((res, rej) => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(c); const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; s.onload = () => res(window.L); s.onerror = rej; document.head.appendChild(s); }); return LF; };

const UA = navigator.userAgent, AND = /Android/i.test(UA), MIB = /MiuiBrowser|XiaoMi\/|MintBrowser|Mint Browser/i.test(UA), ONE = MIB || /; wv\)|GSA\/|Instagram|FBA[NV]/i.test(UA); // ONE: браузеры, которые отдают сайту по одному фото
const chromeURL = () => 'intent://' + location.host + location.pathname + location.search + '#Intent;scheme=https;package=com.android.chrome;end';
const OPENK = 'gh_open', MAXP = 30; // что было открыто, если телефон закрыл вкладку, пока выбирали фото
// журнал загрузки фото: хранится только в телефоне, уходит разработчику, если сотрудник сам нажмёт «Отправить отчёт»
let DEV = UA;
try { navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion', 'fullVersionList']).then((h) => { DEV = [h.model, h.platform + ' ' + h.platformVersion, (h.fullVersionList || []).filter((b) => !/not.?a.?brand/i.test(b.brand)).map((b) => b.brand + ' ' + b.version).join(', ')].filter(Boolean).join(' · ') + (MIB ? ' · Mi Браузер' : ''); }).catch(() => {}); } catch (e) {}
const dg = (t) => { try { const l = JSON.parse(LS.get('gh_diag') || '[]'), d = new Date(); l.push([d.getHours(), d.getMinutes(), d.getSeconds()].map((x) => String(x).padStart(2, '0')).join(':') + ' ' + t); LS.set('gh_diag', JSON.stringify(l.slice(-40))); } catch (e) {} };
const report = () => { let l = []; try { l = JSON.parse(LS.get('gh_diag') || '[]'); } catch (e) {} return 'https://wa.me/77476128411?text=' + encodeURIComponent('Кабинет Golden Home, не получается с фото. ' + (ME ? ME.name : 'Руководитель') + '\n' + DEV + (navigator.deviceMemory ? ' · память ' + navigator.deviceMemory + ' ГБ' : '') + '\n' + l.slice(-18).join('\n')); };
const oneHint = () => (ONE && AND && !LS.get('gh_multi') ? `<div class="drf"><span><b>Здесь фото добавляются только по одному</b>${MIB ? 'Mi Браузер' : 'Этот браузер'} отдаёт сайту одно фото за раз. Чтобы добавить сразу все, откройте кабинет в Google Chrome: логин и пароль те же.</span><a class="btn pr sm" href="${chromeURL()}">Открыть в Chrome</a></div>` : '');
const phHint = () => `<div class="drf" id="phint" hidden style="margin:10px 0 0;text-align:left"><span><b id="pht1"></b><i id="pht2" style="font-style:normal"></i></span><a class="btn gh sm" id="phrep" href="#" target="_blank" rel="noopener">Отправить отчёт</a></div>`;
function editor(o, back) {
  const isNew = !o.id;
  const DK = 'gh_draft_' + (ME ? ME.id : 'owner') + '_' + (o.id || 'new');
  let draft = null; if (!o._copy) { try { draft = JSON.parse(LS.get(DK) || 'null'); } catch (e) {} if (draft && Date.now() - draft.ts > 7 * 864e5) { LS.del(DK); draft = null; } }
  const dists = [...new Set(A.items.map((x) => x.district).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ru'));
  const d = document.createElement('div'); d.className = 'ed';
  const f = (name, label, val, attrs = '', hint = '') => `<div class="fl"><label>${label}</label><input class="inp" name="${name}" value="${esc(val ?? '')}" ${attrs}>${hint ? `<small>${hint}</small>` : ''}</div>`;
  const sel = (name, label, arr, val) => `<div class="fl"><label>${label}</label><select class="inp" name="${name}">${opt(arr, val)}</select></div>`;
  const flag = (name, label) => `<label><input type="checkbox" name="${name}" ${o[name] ? 'checked' : ''}>${label}</label>`;
  d.innerHTML = `<div class="eh"><button class="btn gh sm" data-close>${ic('x')}</button><b>${isNew ? 'Новый объект' : 'Объект № ' + o.id}</b>${!isNew ? `<a class="btn gh sm" href="./#/a/${o.id}" target="_blank">${ic('ext')}На сайте</a>` : ''}</div>
  <form class="eb" id="ef" autocomplete="off">
    ${oneHint()}${draft ? `<div class="drf"><span><b>Вернули то, что вы не успели сохранить</b>${draft.photos.length ? 'Фото: ' + draft.photos.length + '. ' : ''}Проверьте и нажмите «Сохранить».</span><button type="button" class="btn gh sm" id="dclr">Начать заново</button></div>` : ''}
    ${!can('publish') ? `<div class="hint" style="margin-bottom:12px">Новый объект появится на сайте после проверки руководителем.</div>` : ''}<div class="sec2"><h3>Основное</h3><div class="g g4">
      <div class="fl"><label>Статус</label><select class="inp" name="status">${Object.entries(STAT).map(([k, v]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="fl"><label>Сделка</label><select class="inp" name="deal"><option value="sale" ${o.deal !== 'rent' ? 'selected' : ''}>Продажа</option><option value="rent" ${o.deal === 'rent' ? 'selected' : ''}>Аренда</option></select></div>
      <div class="fl"><label>Тип</label><select class="inp" name="kind">${Object.entries(KIND).map(([k, v]) => `<option value="${k}" ${o.kind === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="fl" data-k="flat house"><label>Комнат</label><input class="inp" name="rooms" inputmode="numeric" value="${o.rooms ?? ''}"></div>
      <div class="fl"><label>Цена, ₸</label><input class="inp" name="price" inputmode="numeric" data-money value="${o.price ? nf(o.price) : ''}"></div>
      <div class="fl"><label>Старая цена, ₸</label><input class="inp" name="price_old" inputmode="numeric" data-money value="${o.price_old ? nf(o.price_old) : ''}"><small>Заполните — на сайте будет «Снижена цена»</small></div>
      <div class="fl" data-deal="rent"><label>Период аренды</label><select class="inp" name="rent_period"><option value="month" ${o.rent_period !== 'day' ? 'selected' : ''}>в месяц</option><option value="day" ${o.rent_period === 'day' ? 'selected' : ''}>посуточно</option></select></div>
      ${!ALL() ? `<input type="hidden" name="agent" value="${esc(ME ? ME.id : '')}">` : `<div class="fl"><label>Специалист</label><select class="inp" name="agent">${team().map((m) => `<option value="${esc(m.id)}" ${o.agent === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select><small>Заявки по объекту придут ему в WhatsApp</small></div>`}
      <div class="fl" data-k="house commercial business land" style="grid-column:span 2"><label>Название (необязательно)</label><input class="inp" name="title" value="${esc(o.title || '')}" placeholder="Например: Таунхаус, Магазин, Цех"></div>
    </div></div>

    <div class="sec2"><h3>Фото <small style="font-weight:500;color:var(--mut)">(до ${MAXP}, первое — обложка)</small></h3>
      <div class="drop" id="drop"><input type="file" accept="image/*" multiple hidden id="fi"><input type="file" multiple hidden id="fi2">
      <button type="button" class="btn pr lg blk" data-pick="fi">${ic('cam')}Выбрать фото</button>
      <small>Отметьте сразу все нужные фото, до ${MAXP}. Пока они загружаются, заполняйте остальное.</small>
      <button type="button" class="btn gh blk" data-pick="fi2">${ic('list')}Выбрать через Файлы</button>
      <small>Галерея зависла или даёт отметить только одно? Нажмите «Выбрать через Файлы», подержите палец на первом фото и отметьте остальные.</small>${phHint()}</div>
      <div class="phs" id="phs"></div></div>

    <div class="sec2"><h3>Расположение</h3><div class="g g3">
      <div class="fl"><label>Город</label><select class="inp" name="city">${[['pavlodar', 'Павлодар'], ['aksu', 'Аксу'], ['other', 'Другой']].map(([k, v]) => `<option value="${k}" ${(o.city || 'pavlodar') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="fl"><label>Район / микрорайон</label><input class="inp" name="district" list="dl" value="${esc(o.district || '')}"><datalist id="dl">${dists.map((x) => `<option value="${esc(x)}">`).join('')}</datalist></div>
      ${f('address', 'Улица, дом (необязательно)', o.address, 'placeholder="ул. Ломова, 181/6"')}
      ${f('complex', 'Жилой комплекс', o.complex, 'placeholder="Без «ЖК»"')}
    </div>
    <div class="pmap" id="pmap"></div>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px"><span class="hint" style="flex:1">Нажмите на карту, чтобы поставить точку. Если точки нет — на сайте покажем примерный район.</span>
      <label class="chk"><input type="checkbox" name="precise" ${o.precise ? 'checked' : ''}>Точный адрес</label><button type="button" class="btn gh sm" id="clrpt">Убрать точку</button></div>
    <input type="hidden" name="lat" value="${o.lat ?? ''}"><input type="hidden" name="lng" value="${o.lng ?? ''}"></div>

    <div class="sec2"><h3>Параметры</h3><div class="g g4">
      ${f('area', 'Площадь, м²', num(o.area), 'inputmode="decimal"')}
      <div data-k="flat house">${f('area_live', 'Жилая, м²', num(o.area_live), 'inputmode="decimal"')}</div>
      <div data-k="flat house">${f('area_kitchen', 'Кухня, м²', num(o.area_kitchen), 'inputmode="decimal"')}</div>
      <div data-k="house land flat">${f('land', 'Участок, соток', num(o.land), 'inputmode="decimal"')}</div>
      <div data-k="flat commercial">${f('floor', 'Этаж', o.floor, 'inputmode="numeric"')}</div>
      <div data-k="flat house commercial">${f('floors', 'Этажей в доме', o.floors, 'inputmode="numeric"')}</div>
      <div data-k="flat house commercial business">${f('year', 'Год постройки', o.year, 'inputmode="numeric"')}</div>
      <div data-k="flat house commercial business">${sel('material', 'Тип дома / материал', MATS, o.material)}</div>
      <div data-k="flat house commercial">${sel('condition', 'Состояние', CONDS, o.condition)}</div>
      <div data-k="flat house">${sel('bathroom', 'Санузел', BATHS, o.bathroom)}</div>
      <div data-k="flat">${sel('balcony', 'Балкон', BALC, o.balcony)}</div>
      <div data-k="flat house commercial">${f('ceiling', 'Потолки, м', num(o.ceiling), 'inputmode="decimal"')}</div>
      <div data-k="flat house commercial">${sel('heating', 'Отопление', HEAT, o.heating)}</div>
      <div data-k="flat house">${sel('furniture', 'Мебель', FURN, o.furniture)}</div>
      <div data-k="flat house commercial">${sel('parking', 'Парковка', PARK, o.parking)}</div>
      <div data-k="commercial land business">${f('purpose', 'Назначение', o.purpose, 'placeholder="магазин, офис, ИЖС…"')}</div>
    </div></div>

    <div class="sec2"><h3>Метки</h3><div class="flags">${flag('hot', '🔥 Горячее')}${flag('urgent', '⚡ Срочно')}${flag('featured', '⭐ В топ')}${flag('mortgage', 'Проходит ипотеку')}${flag('bargain', 'Торг')}${flag('exchange', 'Обмен')}${flag('pledge', 'В залоге')}${flag('newb', 'Новостройка')}</div></div>

    <div class="sec2"><h3>Описание</h3><div class="g">
      <div class="fl"><label>Описание объекта</label><textarea class="inp" name="descr" rows="6" placeholder="Ремонт, планировка, что остаётся, условия продажи…">${esc(o.descr || '')}</textarea></div>
      <div class="fl"><label>Что рядом</label><textarea class="inp" name="near" rows="3" placeholder="Школы, детсады, магазины, остановки…">${esc(o.near || '')}</textarea></div>
      <div class="g g2 m1">${f('video', 'Ссылка на видео в Instagram (или YouTube)', o.video, 'placeholder="https://www.instagram.com/reel/…" inputmode="url"', 'В Instagram: «…» → «Копировать ссылку» и вставьте сюда')}
      <div class="fl"><label>Заметка (видна только в админке)</label><input class="inp" name="note" value="${esc(o.note || '')}" placeholder="Ключи у собственника, звонить после 18:00…"></div></div>
    </div></div>
  </form>
  <div class="ebar"><div class="pst" id="pst" hidden><b id="ps1"></b><small id="ps2"></small><i id="psi"><u id="psu"></u></i></div><button class="btn gh" data-close id="esc">Отмена</button><button type="button" class="btn gh" id="psn" style="margin-right:auto" hidden>Сохранить без них</button><button type="button" class="btn gh" id="psr" hidden>Повторить</button><button class="btn pr" id="save" data-w="false">${ic('check')}Сохранить</button></div>`;
  document.body.appendChild(d); document.body.style.overflow = 'hidden';
  const F = $('#ef', d);
  const was = new Set((o.photos || []).map((p) => p.b));
  const photos = (draft ? draft.photos : (o.photos || [])).map((p) => ({ b: p.b, t: p.t, w: p.w, h: p.h }));
  const uploaded = photos.filter((p) => !was.has(p.b)).flatMap((p) => [p.b, p.t]);
  if (draft) Object.keys(draft.f).forEach((k) => { const el = F.elements[k]; if (!el || el.type === 'file') return; if (el.type === 'checkbox') el.checked = !!draft.f[k]; else el.value = draft.f[k]; });
  let pk = '', pkT; const mark = (on) => LS.set(OPENK, JSON.stringify({ u: ME ? ME.id : 'owner', id: o.id || 0, pk: on ? 1 : 0, ts: Date.now() }));
  let dT; const keepNow = () => { clearTimeout(dT); if (!d.isConnected) return; const f = {}; [...F.elements].forEach((el) => { if (el.name) f[el.name] = el.type === 'checkbox' ? el.checked : el.value; }); LS.set(DK, JSON.stringify({ ts: Date.now(), f, photos: photos.filter((p) => p.b).map((p) => ({ b: p.b, t: p.t, w: p.w, h: p.h })) })); mark(!!pk); };
  const keep = () => { dirty = true; clearTimeout(dT); dT = setTimeout(keepNow, 250); };
  const guard = (e) => { if (dirty && d.isConnected) { keepNow(); e.preventDefault(); e.returnValue = ''; } };
  addEventListener('beforeunload', guard);
  const delKey = (k) => api('/admin/photo?k=' + encodeURIComponent(k), { method: 'DELETE' }).catch(() => {});
  const close = (force) => { if (!force && dirty && !confirm('Закрыть без сохранения? Введённое и новые фото удалятся.')) return; clearTimeout(dT); LS.del(DK); LS.del(OPENK); removeEventListener('beforeunload', guard); document.removeEventListener('visibilitychange', onVis); stopAll(); uploaded.forEach(delKey); d.remove(); document.body.style.overflow = ''; };
  let dirty = !!draft;
  F.addEventListener('input', keep); F.addEventListener('change', keep);
  if ($('#dclr', d)) $('#dclr', d).addEventListener('click', () => { if (!confirm('Стереть введённое и начать заново?')) return; const c = { ...o }; close(true); editor(c); });
  $$('[data-close]', d).forEach((b) => b.addEventListener('click', () => close()));
  // show/hide by kind & deal
  const vis = () => { const k = F.kind.value, dl = F.deal.value; $$('[data-k]', d).forEach((el) => { el.hidden = !el.dataset.k.split(' ').includes(k); }); $$('[data-deal]', d).forEach((el) => { el.hidden = el.dataset.deal !== dl; }); };
  F.kind.addEventListener('change', vis); F.deal.addEventListener('change', vis); vis();
  $$('[data-money]', d).forEach((el) => el.addEventListener('input', () => { const v = digits(el.value); el.value = v ? nf(+v) : ''; }));
  // photos: читаем по одному и уменьшаем в отдельном потоке (photo.js), отправляем по два; форма при этом не ждёт
  let dead = false, waitSave = false, slow = false, asks = false, ms = 20000, run = 0, chain = Promise.resolve(), wl = null; const ready = [];
  const box = $('#phs', d), more = document.createElement('button'); more.type = 'button'; more.className = 'pht more'; more.dataset.pick = 'fi'; more.innerHTML = ic('plus') + 'Ещё фото';
  const live = (p) => !dead && d.isConnected && photos.includes(p);
  const left = () => photos.filter((p) => p.st).length, bad = () => photos.filter((p) => p.bad).length;
  const paint = (p) => {
    if (!p.el) { p.el = document.createElement('div'); p.el.className = 'pht'; }
    const src = p.prev || (p.b ? photoURL(p.t || p.b) : '');
    p.el.innerHTML = `${src ? `<img src="${esc(src)}" alt="">` : ''}${p.st ? `<div class="upl">${p.st}</div>` : p.bad ? '<button type="button" class="upl bad" data-pr>Не загрузилось<u>Повторить</u></button>' : ''}<span class="cv" hidden>Обложка</span>
      <div class="pa"><span style="display:flex;gap:4px"${p.b ? '' : ' hidden'}><button type="button" data-pm="-1" aria-label="Левее">${ic('l')}</button><button type="button" data-pm="1" aria-label="Правее">${ic('r')}</button></span><button type="button" data-pd aria-label="Удалить фото" style="margin-left:auto">${ic('trash')}</button></div>`;
    cover();
  };
  const cover = () => photos.forEach((p, i) => { const c = p.el && $('.cv', p.el); if (c) c.hidden = i > 0 || !p.b; });
  const drawPh = () => { photos.forEach((p) => { if (!p.el) paint(p); }); more.hidden = !photos.length || photos.length >= MAXP; box.replaceChildren(...photos.map((p) => p.el), more); cover(); };
  const drawSt = () => {
    const l = left(), b = bad(), tot = photos.filter((p) => p.on).length; if (!l) photos.forEach((p) => { delete p.on; });
    const w = asks && !l, t = (a, c, k) => { $('#ps1', d).textContent = a; $('#ps2', d).textContent = c; $('#psi', d).hidden = k == null; $('#psu', d).style.width = (k || 0) + '%'; };
    if (w) t('Ждём фото от телефона…', 'Если отметили много, это займёт несколько секунд.');
    else if (l) t(`Загружаем фото: ${tot - l} из ${tot}`, waitSave ? 'Сохраним сами, как закончим. Не закрывайте страницу.' : slow ? 'Связь слабая, но фото идут.' : 'Можно заполнять остальное.', Math.round(((tot - l + photos.reduce((x, p) => x + (p.st ? p.pc || 0 : 0), 0)) / Math.max(1, tot)) * 100));
    else if (b) t('Не загрузились фото: ' + b, 'Нажмите «Повторить» или удалите их.');
    const ask = waitSave && (l > 0 || b > 0), re = !l && b > 0 && !w;
    $('#pst', d).hidden = !l && !b && !w; $('#psr', d).hidden = !re; $('#psr', d).className = 'btn ' + (ask ? 'pr' : 'gh'); $('#psn', d).hidden = !ask; $('#esc', d).hidden = ask || re;
    const sv = $('#save', d), wt = ask && l > 0; sv.hidden = ask && !l; if (sv.dataset.w !== String(wt)) { sv.dataset.w = wt; sv.disabled = wt; sv.innerHTML = wt ? 'Сохраняем…' : ic('check') + 'Сохранить'; }
    awake(l > 0);
  };
  const awake = async (on) => { try { if (on && !wl && navigator.wakeLock) { wl = 1; const w = await navigator.wakeLock.request('screen'); w.addEventListener('release', () => { if (wl === w) wl = null; }); wl = w; if (dead || !left()) { wl = null; w.release(); } } else if (!on && wl && wl.release) { const w = wl; wl = null; w.release(); } } catch (e) { wl = null; } }; // экран не гаснет, пока идут фото
  const hint = (t1, t2, go) => { const h = $('#phint', d); $('#pht1', d).textContent = t1; $('#pht2', d).textContent = t2; h.hidden = false; if (go) h.scrollIntoView({ block: 'center' }); };
  const setSt = (p, t) => { p.st = t; const u = p.el && $('.upl', p.el); if (u && !p.bad) u.textContent = t; else paint(p); };
  const fail = (p, e) => {
    if (!live(p)) return; if (e.status === 401) return logout();
    delete p.st; p.bad = e.code || 'x'; p.pc = 0; paint(p); dg(`сбой: ${e.code || ''} ${e.message}`);
    if (e.code === 'read') ms = 6000;
    if (e.code === 'read') hint('Телефон не отдал часть фото', 'Так бывает, если фото лежат в облаке или галерея зависла. Нажмите «Выбрать через Файлы» и отметьте их ещё раз, лучше по 5–7 штук.');
    else if (e.code === 'heic' || e.code === 'decode') hint('Не открылась часть фото', e.message[0].toUpperCase() + e.message.slice(1) + '.');
    else if (e.code === 'net') hint('Интернет слишком слабый', 'Подключитесь к Wi-Fi и нажмите «Повторить». Загруженные фото не пропадут.');
    else toast('Фото не загрузилось: ' + e.message);
    after();
  };
  const after = () => { drawSt(); if (waitSave && !left() && !bad()) { waitSave = false; drawSt(); save(); } };
  const prep = async (p) => {
    if (!live(p) || !p.st) return; setSt(p, 'Готовим…'); const t = Date.now();
    try {
      const r = await CabPhoto.shrink(p.file, { ms }); ms = 20000; if (!live(p) || !p.st) return;
      dg(`фото ${(p.file.size / 1048576).toFixed(1)} МБ → ${Math.round(r.big.size / 1024)} КБ, ${r.how}, ${Date.now() - t} мс`);
      delete p.file; p.r = r; p.w = r.w; p.h = r.h; p.prev = URL.createObjectURL(r.thumb); p.pc = 0.3; p.st = 'Отправляем…'; paint(p); drawSt(); ready.push(p); pump();
    } catch (e) { fail(p, e); }
  };
  const pump = () => { while (run < (slow ? 1 : 2) && ready.length) { const p = ready.shift(); if (!live(p) || !p.st) continue; run++; ship(p).finally(() => { run--; pump(); }); } };
  const ship = async (p) => {
    const r = p.r, all = r.big.size + r.thumb.size, up = [0, 0], t = Date.now(); p.ab = new AbortController(); p.k = p.k || [];
    const go = async (blob, i) => { if (p.k[i]) return p.k[i]; const x = await CabPhoto.send(API + '/admin/photo', blob, { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'image/jpeg' }, (n) => { up[i] = n; p.pc = 0.3 + 0.7 * (up[0] + up[1]) / all; if (live(p) && p.st) { setSt(p, Math.round(p.pc * 100) + '%'); drawSt(); } }, p.ab.signal, (e) => { slow = true; dg('повтор: ' + e.message); }); if (!x.key) throw new Error('сервер не ответил'); return (p.k[i] = x.key); };
    const rs = await Promise.allSettled([go(r.big, 0), go(r.thumb, 1)]), er = rs.find((x) => x.status === 'rejected');
    if (!live(p) || !p.st) { p.k.forEach((k) => k && delKey(k)); p.k = []; return; }
    if (er) return fail(p, er.reason);
    uploaded.push(p.k[0], p.k[1]); p.b = p.k[0]; p.t = p.k[1]; delete p.st; delete p.r; delete p.ab; dg(`отправлено, ${Date.now() - t} мс`);
    paint(p); keepNow(); dirty = true; after();
  };
  const queue = (p) => { delete p.bad; p.on = 1; p.pc = 0; p.st = 'В очереди'; if (p.r) { p.st = 'Отправляем…'; paint(p); ready.push(p); pump(); } else { paint(p); chain = chain.then(() => prep(p)); } };
  const stopAll = () => { dead = true; photos.forEach((p) => { if (p.ab) p.ab.abort(); if (p.prev) URL.revokeObjectURL(p.prev); }); awake(false); };
  const again = () => { photos.filter((p) => p.bad).forEach(queue); $('#phint', d).hidden = true; drawSt(); };
  drawPh();
  box.addEventListener('click', (e) => {
    const el = e.target.closest('.pht'), i = photos.findIndex((p) => p.el === el), p = photos[i]; if (!p) return;
    const m = e.target.closest('[data-pm]');
    if (m) { const j = i + +m.dataset.pm; if (j < 0 || j >= photos.length) return; [photos[i], photos[j]] = [photos[j], photos[i]]; keep(); drawPh(); }
    else if (e.target.closest('[data-pd]')) { photos.splice(i, 1); if (p.ab) p.ab.abort(); delete p.st; keep(); drawPh(); after(); }
    else if (e.target.closest('[data-pr]')) { queue(p); drawSt(); }
  });
  $('#psr', d).addEventListener('click', again);
  $('#psn', d).addEventListener('click', () => { photos.filter((p) => !p.b).forEach((p) => { photos.splice(photos.indexOf(p), 1); if (p.ab) p.ab.abort(); delete p.st; }); waitSave = false; drawPh(); drawSt(); save(); });
  $('#phrep', d).addEventListener('click', (e) => { e.currentTarget.href = report(); });
  const isImg = (fl) => /^image\//.test(fl.type) || ((!fl.type || fl.type === 'application/octet-stream') && !/\.(mp4|mov|3gp|mkv|avi|webm|pdf|docx?|xlsx?|zip|rar|mp3|m4a|ogg|opus|txt|apk)$/i.test(fl.name));
  const handle = (files, via) => {
    const all = [...files], ok = all.filter(isImg), list = ok.slice(0, Math.max(0, MAXP - photos.length));
    dg(`выбрано ${all.length} (${via}), ${(all.reduce((s, x) => s + x.size, 0) / 1048576).toFixed(0)} МБ`);
    if (all.length > 1) LS.set('gh_multi', '1');
    if (all.length && !list.length) return toast(photos.length >= MAXP ? `Уже ${MAXP} фото, это максимум` : 'Выберите фото: JPG или PNG');
    if (ok.length > list.length) toast(`Взяли первые ${list.length}: больше ${MAXP} фото нельзя`);
    list.forEach((file) => { const p = { file }; photos.push(p); queue(p); });
    drawPh(); drawSt();
  };
  // выбор фото: ждём ответа телефона; если он молчит — подсказка вместо тишины
  const got = () => { pk = ''; clearTimeout(pkT); mark(false); if (asks) { asks = false; drawSt(); } };
  const miss = () => { got(); dg('телефон не передал фото'); hint('Телефон не передал фото', AND ? 'Попробуйте кнопку «Выбрать через Файлы» и отметьте 5–7 фото за раз. Если Chrome зависает, обновите его в Google Play и перезагрузите телефон.' : 'Попробуйте ещё раз или выберите через «Файлы».', true); };
  d.addEventListener('click', (e) => { const b = e.target.closest('[data-pick]'); if (!b) return; pk = b.dataset.pick === 'fi' ? 'галерея' : 'файлы'; clearTimeout(pkT); keepNow(); mark(true); dg('открыт выбор: ' + pk); $('#' + b.dataset.pick, d).click(); });
  ['fi', 'fi2'].forEach((id) => { const inp = $('#' + id, d), via = id === 'fi' ? 'галерея' : 'файлы';
    inp.addEventListener('change', () => { got(); const fs = [...inp.files]; inp.value = ''; if (!fs.length) return miss(); $('#phint', d).hidden = true; handle(fs, via); });
    inp.addEventListener('cancel', () => { got(); dg('выбор закрыт без фото'); }); });
  const onVis = () => { if (!d.isConnected) return; if (document.visibilityState === 'visible' && pk) { clearTimeout(pkT); pkT = setTimeout(() => { asks = true; drawSt(); pkT = setTimeout(() => { if (pk && d.isConnected) miss(); }, 6000); }, 600); } };
  document.addEventListener('visibilitychange', onVis);
  if (back) { mark(false); dg('страница перезапустилась' + (back.pk ? ' во время выбора фото' : '')); if (back.pk) setTimeout(() => hint('Телефон закрыл страницу, пока вы выбирали фото', 'Всё введённое на месте. Закройте лишние приложения и выберите фото ещё раз, по 5–7 штук.', true), 300); }
  const dr = $('#drop', d);
  ['dragenter', 'dragover'].forEach((ev) => dr.addEventListener(ev, (e) => { e.preventDefault(); dr.classList.add('ov'); }));
  ['dragleave', 'drop'].forEach((ev) => dr.addEventListener(ev, (e) => { e.preventDefault(); dr.classList.remove('ov'); }));
  dr.addEventListener('drop', (e) => handle(e.dataTransfer.files, 'мышкой'));
  // map
  loadLeaflet().then((L) => {
    const has = F.lat.value && F.lng.value;
    const box = $('#pmap', d), touch = matchMedia('(pointer:coarse)').matches; // на телефоне карта не перехватывает прокрутку, пока её не нажали
    const m = L.map(box, { dragging: !touch }).setView(has ? [+F.lat.value, +F.lng.value] : [52.2871, 76.9674], has ? 16 : 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
    let mk = has ? L.marker([+F.lat.value, +F.lng.value]).addTo(m) : null;
    m.on('click', (e) => { F.lat.value = e.latlng.lat.toFixed(6); F.lng.value = e.latlng.lng.toFixed(6); if (mk) mk.setLatLng(e.latlng); else mk = L.marker(e.latlng).addTo(m); keep(); });
    $('#clrpt', d).addEventListener('click', () => { F.lat.value = ''; F.lng.value = ''; if (mk) { m.removeLayer(mk); mk = null; } keep(); });
    if (touch) {
      const lk = document.createElement('button'); lk.type = 'button'; lk.className = 'mlock'; lk.innerHTML = '<span>Нажмите, чтобы двигать карту</span>'; box.appendChild(lk); L.DomEvent.disableClickPropagation(lk);
      lk.addEventListener('click', () => { lk.hidden = true; m.dragging.enable(); });
      new IntersectionObserver((l) => { if (!l[l.length - 1].isIntersecting) { lk.hidden = false; m.dragging.disable(); } }).observe(box);
    }
    setTimeout(() => m.invalidateSize(), 200);
  }).catch(() => { $('#pmap', d).innerHTML = '<div class="hint">Карта не загрузилась — проверьте интернет.</div>'; });
  // save
  $('#save', d).addEventListener('click', () => { if ((F.district.value.trim() || F.address.value.trim()) && (left() || bad())) { waitSave = true; return drawSt(); } save(); });
  async function save() {
    if (!F.district.value.trim() && !F.address.value.trim()) { F.district.focus(); return toast('Укажите район или адрес'); }
    const fd = new FormData(F), b = {};
    for (const [k, v] of fd.entries()) b[k] = v;
    ['hot', 'urgent', 'featured', 'mortgage', 'bargain', 'exchange', 'pledge', 'newb', 'precise'].forEach((k) => { b[k] = !!F[k].checked; });
    ['price', 'price_old'].forEach((k) => { b[k] = digits(b[k]); });
    b.photos = photos.filter((p) => p.b).map((p) => ({ b: p.b, t: p.t, w: p.w, h: p.h }));
    if (o.ig) b.ig = o.ig;
    const btn = $('#save', d); btn.disabled = true;
    try {
      const r = isNew ? await api('/admin/object', { method: 'POST', json: b }) : await api('/admin/object/' + o.id, { method: 'PUT', json: b });
      // photos removed from an existing object → delete files
      const keep = new Set(b.photos.flatMap((p) => [p.b, p.t]));
      (o.photos || []).flatMap((p) => [p.b, p.t]).concat(uploaded).forEach((k) => { if (k && !keep.has(k)) delKey(k); });
      uploaded.length = 0;
      toast(r.status === 'pending' ? 'Сохранено — объект появится на сайте после проверки руководителем' : 'Сохранено — уже на сайте'); dirty = false; close(true);
      await reloadObjs(); if (A.tab === 'obj') objTab(); else if (A.tab === 'home') homeTab();
    } catch (er) { toast(er.message); } finally { btn.disabled = false; }
  }
}

async function saveContent(msg) { await api('/admin/content', { method: 'POST', json: A.C }); toast(msg || 'Сохранено — уже на сайте'); }
/* ---------------- сотрудники ---------------- */
const PERM = [['objects', 'Добавлять и менять свои объекты'], ['publish', 'Публиковать объекты сразу, без проверки'], ['mysite', 'Наполнять свою страницу'], ['all_objects', 'Менять объекты всех сотрудников'], ['stats_all', 'Видеть статистику всего агентства'], ['texts', 'Менять тексты и контакты сайта'], ['team', 'Добавлять сотрудников и выдавать кабинеты']];
const DEFP = ['objects', 'publish', 'mysite'];
const BASE = location.origin + location.pathname.replace(/[^/]*$/, '');
const miniURL = (id) => BASE + 'agent.html?a=' + encodeURIComponent(id);
const cabURL = () => BASE + 'admin.html';
const fdt = (ts) => { const d = new Date(ts); const p2 = (n) => String(n).padStart(2, '0'); return p2(d.getDate()) + '.' + p2(d.getMonth() + 1) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
const waNum = (s) => { let d = digits(s); if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); if (d.length === 10) d = '7' + d; return d; };
function genPw() {
  const r = crypto.getRandomValues(new Uint32Array(3));
  const L = 'abcdefghjkmnpqrstuvwxyz';
  return 'Iz-' + String(r[0] % 10000).padStart(4, '0') + L[r[1] % L.length] + L[r[2] % L.length];
}
async function copyTxt(t) { try { await navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); } toast('Скопировано'); }
function modal(html, cls = '') {
  const d = document.createElement('div'), R = { el: d }; d.className = 'mdl'; d.innerHTML = `<div class="mbox ${cls}" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
  document.body.appendChild(d); document.body.style.overflow = 'hidden'; R.box = $('.mbox', d); R.box.focus();
  const key = (e) => { if (e.key === 'Escape' && $$('.mdl').pop() === d) R.close(); };
  R.close = () => { if (!d.isConnected) return; d.remove(); removeEventListener('keydown', key); if (!$('.mdl') && !$('.ed')) document.body.style.overflow = ''; if (R.onclose) R.onclose(); };
  addEventListener('keydown', key); let dn = null; d.addEventListener('pointerdown', (e) => { dn = e.target; }); d.addEventListener('click', (e) => { if ((e.target === d && dn === d) || e.target.closest('[data-x]') || (e.target.closest('[data-close]') && R.box.contains(e.target))) R.close(); });
  return R;
}
async function loadTeam() {
  const r = await api('/admin/team');
  A.team = r.team || []; A.acc = r.acc || {};
  A.C.team = A.team;
}
async function teamTab() {
  $('#main').innerHTML = `<div class="loading" style="margin-top:20px"><div class="skel"></div></div>`;
  try { await loadTeam(); } catch (er) { $('#main').innerHTML = `<div class="empty"><b>${esc(er.message)}</b></div>`; return; }
  if (A.tab !== 'team') return;
  const cnt = {}; A.items.forEach((o) => { if (o.status !== 'sold') cnt[o.agent] = (cnt[o.agent] || 0) + 1; });
  const withCab = A.team.filter((m) => A.acc[m.id]).length;
  $('#main').innerHTML = `<div class="sec-h" style="margin-top:18px"><div><h2>Сотрудники · ${A.team.length}</h2><p>У каждого сотрудника автоматически есть своя страница. Личный кабинет открывается кнопкой «Открыть кабинет»: сотрудник входит по своему логину (номеру телефона) и паролю и сам добавляет свои объекты. Кабинеты открыты: ${withCab} из ${A.team.length}.</p></div><button class="btn pr" id="addm">${ic('plus')}Новый сотрудник</button></div>
  <div class="emps" id="ml">${A.team.map((m, i) => {
    const a = A.acc[m.id];
    const login = m.phone || m.wa;
    const cab = !a ? (digits(login).length >= 10 ? `<span class="ak off">${ic('key')}Кабинета нет</span>` : `<span class="ak off">${ic('key')}Укажите телефон — это логин</span>`)
      : `<span class="ak on">${ic('key')}${a.role === 'admin' ? 'Администратор' : 'Кабинет открыт'} · ${a.last ? 'вход ' + fdt(a.last) : 'ещё не входил(а)'}</span>`;
    return `<div class="emp${m.hidden ? ' hid' : ''}" data-i="${i}"><div class="eh2">${avaH(m, 56)}<div class="nm"><b>${esc(m.name)}</b><span>${esc(m.role || 'Риелтор')}${m.phone ? ' · ' + esc(m.phone) : ''}${m.hidden ? ' · скрыт(а) с сайта' : ''}</span>${cab}</div>
      <div class="mv"><button class="btn sm gh" data-mv="-1" title="Выше">${ic('up')}</button><button class="btn sm gh" data-mv="1" title="Ниже">${ic('down')}</button></div></div>
      <div class="ms"><span>${ic('globe')}<a href="${esc(miniURL(m.id))}" target="_blank" rel="noopener">${esc(miniURL(m.id).replace(/^https?:\/\//, ''))}</a></span><button class="btn sm gh" data-a="cpurl">${ic('copy')}</button></div>
      <div class="acts"><span class="cn">${cnt[m.id] || 0} объектов</span><button class="btn sm gh" data-a="edit">${ic('edit')}Изменить</button><button class="btn sm gh" data-a="site">${ic('globe')}Страница</button>
      ${!a ? `<button class="btn sm pr" data-a="open">${ic('key')}Открыть кабинет</button>` : `<button class="btn sm gh" data-a="reset">Новый пароль</button>${ROLE !== 'agent' ? `<button class="btn sm gh" data-a="perm">${ic('shield')}Права</button>` : ''}<button class="btn sm gh" data-a="close">Закрыть кабинет</button>`}
      <button class="btn sm gh" data-a="del" title="Удалить">${ic('trash')}</button></div></div>`;
  }).join('')}</div>`;
  $('#addm').addEventListener('click', () => memberModal(null));
  $('#ml').addEventListener('click', async (e) => {
    const card = e.target.closest('.emp'); if (!card) return;
    const i = +card.dataset.i, m = A.team[i];
    const mv = e.target.closest('[data-mv]');
    if (mv) { const j = i + +mv.dataset.mv; if (j < 0 || j >= A.team.length) return; [A.team[i], A.team[j]] = [A.team[j], A.team[i]]; try { await api('/admin/team/order', { method: 'POST', json: { ids: A.team.map((x) => x.id) } }); teamTab(); } catch (er) { toast(er.message); } return; }
    const b = e.target.closest('[data-a]'); if (!b) return;
    const act = b.dataset.a;
    if (act === 'cpurl') return copyTxt(miniURL(m.id));
    if (act === 'edit') return memberModal(m);
    if (act === 'site') return siteModal(m);
    if (act === 'perm') return permsModal(m);
    if (act === 'del') return delMember(m, cnt[m.id] || 0);
    accAction(m, act, b);
  });
}
async function accAction(m, act, btn) {
  try {
    if (act === 'close') {
      if (!confirm('Закрыть доступ в кабинет для ' + m.name + '? Объекты и страница останутся.')) return;
      await api('/admin/account/' + encodeURIComponent(m.id), { method: 'DELETE' });
      toast('Кабинет закрыт'); teamTab(); return;
    }
    if (act === 'reset' && !confirm('Выдать ' + m.name + ' новый пароль? Старый перестанет работать.')) return;
    if (digits(m.phone || m.wa).length < 10) { toast('Сначала укажите телефон — это логин'); return memberModal(m); }
    btn.disabled = true;
    const pw = genPw();
    await api('/admin/account', { method: 'POST', json: { id: m.id, password: pw } });
    teamTab(); credsModal(m, pw);
  } catch (er) { toast(er.message); if (btn) btn.disabled = false; }
}
function credsModal(m, pw) {
  const login = m.phone || m.wa;
  const first = String(m.name).trim().split(/\s+/)[0];
  const txt = 'Здравствуйте, ' + first + '! Ваш личный кабинет Golden Home:\n' + cabURL() + '\nЛогин: ' + login + '\nПароль: ' + pw +
    '\n\nВаш страница: ' + miniURL(m.id) + '\n\nВ кабинете вы добавляете свои объекты с фото и ссылкой на видео из Instagram, а клиенты пишут вам в WhatsApp.';
  const md = modal(`<h3>${ic('key')}Кабинет для ${esc(m.name)}</h3>
    <div class="cred"><div><small>Логин</small><b>${esc(login)}</b></div><div><small>Пароль</small><b>${esc(pw)}</b></div></div>
    <p class="hint">Пароль показан один раз. Отправьте его сотруднику — он сможет сменить пароль в «Настройках» кабинета.</p>
    <textarea class="inp" rows="8" readonly>${esc(txt)}</textarea>
    <div class="mb2"><a class="btn wa" href="https://wa.me/${waNum(m.wa || m.phone)}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Отправить в WhatsApp</a><button class="btn gh" data-cp>${ic('copy')}Скопировать</button><button class="btn pr" data-x>Готово</button></div>`);
  $('[data-cp]', md.el).addEventListener('click', () => copyTxt(txt));
}
function permsBox(perms, isAdm) {
  return `<label class="perm adm"><input type="checkbox" data-adm ${isAdm ? 'checked' : ''}><span><b>Администратор</b><small>Полный доступ ко всему, как у руководителя (кроме пароля руководителя)</small></span></label>
    <div class="perms" ${isAdm ? 'hidden' : ''}>${PERM.map(([k, l]) => `<label class="perm"><input type="checkbox" data-p="${k}" ${perms.includes(k) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
}
function bindPerms(root) {
  const adm = $('[data-adm]', root), box = $('.perms', root);
  if (adm) adm.addEventListener('change', () => { box.hidden = adm.checked; });
  return () => ({ admin: !!(adm && adm.checked), perms: $$('[data-p]', root).filter((x) => x.checked).map((x) => x.dataset.p) });
}
function permsModal(m) {
  const a = A.acc[m.id]; if (!a) return;
  const md = modal(`<h3>${ic('shield')}Права: ${esc(m.name)}</h3><p class="hint">Что сотрудник может делать в своём кабинете.</p>${permsBox(a.perms || DEFP, a.role === 'admin')}
    <div class="mb2"><button class="btn gh" data-x>Отмена</button><button class="btn pr" data-sv>${ic('check')}Сохранить</button></div>`);
  const read = bindPerms(md.el);
  $('[data-sv]', md.el).addEventListener('click', async () => {
    try { await api('/admin/account/' + encodeURIComponent(m.id), { method: 'PUT', json: read() }); md.close(); toast('Права сохранены'); teamTab(); } catch (er) { toast(er.message); }
  });
}
async function uploadSmall(file) {
  const r = await CabPhoto.shrink(file, { big: 600, q: 0.86, th: 0 });
  return (await CabPhoto.send(API + '/admin/photo', r.big, { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'image/jpeg' })).key;
}
function memberModal(m) {
  const isNew = !m;
  const v = m ? { ...m } : { role: 'Риелтор', role_kz: 'Риелтор' };
  const md = modal(`<h3>${ic(isNew ? 'plus' : 'edit')}${isNew ? 'Новый сотрудник' : esc(m.name)}</h3>
    <div class="prof"><button type="button" class="ava big" data-ph>${v.photo ? `<img src="${esc(photoURL(v.photo))}" alt="">` : ic('cam')}</button><input type="file" accept="image/*" hidden><div><b>Фото</b><span>Портрет на светлом фоне — будет на сайте, на его странице и в карточках объектов.</span></div></div>
    <form class="g g2 m1" autocomplete="off">
      <div class="fl"><label>Имя и фамилия *</label><input class="inp" name="name" value="${esc(v.name || '')}" required></div>
      <div class="fl"><label>Должность</label><input class="inp" name="role" value="${esc(v.role || '')}" placeholder="Риелтор"></div>
      <div class="fl"><label>Телефон *</label><input class="inp" name="phone" type="tel" value="${esc(v.phone || '')}" placeholder="+7 7__ ___ __ __"><small>Это логин для входа в кабинет</small></div>
      <div class="fl"><label>WhatsApp, если другой номер</label><input class="inp" name="wa" type="tel" value="${esc(v.wa || '')}"></div>
      <div class="fl"><label>Instagram (без @)</label><input class="inp" name="insta" value="${esc(v.insta || '')}"></div>
      <div class="fl"><label>Должность (каз.)</label><input class="inp" name="role_kz" value="${esc(v.role_kz || '')}" placeholder="Риелтор"></div>
      <div class="fl" style="grid-column:1/-1"><label>О себе</label><textarea class="inp" name="about" rows="3" placeholder="Опыт, районы, в чём помогает клиентам…">${esc(v.about || '')}</textarea></div>
    </form>
    ${isNew ? `<label class="perm adm"><input type="checkbox" data-cab checked><span><b>Сразу открыть личный кабинет</b><small>Пароль придумается сам — отправите его сотруднику в WhatsApp</small></span></label>${ROLE !== 'agent' ? `<details class="pd"><summary>Права в кабинете</summary>${permsBox(DEFP, false)}</details>` : ''}`
      : `<label class="chk" style="margin-top:4px"><input type="checkbox" data-hid ${v.hidden ? 'checked' : ''}>Скрыть с сайта (уволился, в отпуске)</label>`}
    <div class="mb2"><button class="btn gh" data-x>Отмена</button><button class="btn pr" data-sv>${ic('check')}${isNew ? 'Добавить' : 'Сохранить'}</button></div>`, 'wide');
  const F = $('form', md.el), fi = $('input[type=file]', md.el);
  const read = ROLE !== 'agent' && isNew ? bindPerms(md.el) : () => ({});
  $('[data-ph]', md.el).addEventListener('click', () => fi.click());
  fi.addEventListener('change', async () => {
    if (!fi.files[0]) return;
    try { toast('Загружаю фото…'); v.photo = await uploadSmall(fi.files[0]); $('[data-ph]', md.el).innerHTML = `<img src="${esc(photoURL(v.photo))}" alt="">`; toast('Фото загружено'); } catch (er) { toast(er.message); }
  });
  $('[data-sv]', md.el).addEventListener('click', async (e) => {
    const b = { photo: v.photo || '' };
    ['name', 'role', 'role_kz', 'phone', 'wa', 'insta', 'about'].forEach((k) => { b[k] = F[k].value.trim(); });
    if (!b.name) { F.name.focus(); return toast('Укажите имя'); }
    const btn = e.currentTarget; btn.disabled = true;
    try {
      if (isNew) {
        const cab = $('[data-cab]', md.el).checked;
        if (cab && digits(b.phone).length < 10) { btn.disabled = false; F.phone.focus(); return toast('Укажите телефон полностью — это логин для кабинета'); }
        const pw = genPw();
        const r = await api('/admin/member', { method: 'POST', json: { ...b, cabinet: cab, password: pw, ...read() } });
        md.close(); await teamTab();
        if (cab) credsModal(r.member, pw); else toast('Сотрудник добавлен, страница создан');
      } else {
        b.hidden = $('[data-hid]', md.el).checked;
        await api('/admin/member/' + encodeURIComponent(m.id), { method: 'PUT', json: b });
        md.close(); toast('Сохранено — уже на сайте'); teamTab();
      }
    } catch (er) { toast(er.message); btn.disabled = false; }
  });
}
function delMember(m, n) {
  const others = A.team.filter((x) => x.id !== m.id);
  const md = modal(`<h3>${ic('trash')}Удалить ${esc(m.name)}?</h3><p class="hint">Удалится карточка на сайте, страница и кабинет.${n ? ' Объекты сотрудника (' + n + ') перейдут другому специалисту:' : ''}</p>
    ${n ? `<select class="inp" data-to>${others.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select>` : ''}
    <p class="hint">Если сотрудник просто ушёл в отпуск — лучше нажмите «Изменить» → «Скрыть с сайта».</p>
    <div class="mb2"><button class="btn gh" data-x>Отмена</button><button class="btn pr" data-del style="background:var(--urg)">${ic('trash')}Удалить</button></div>`);
  $('[data-del]', md.el).addEventListener('click', async () => {
    const to = n ? $('[data-to]', md.el).value : '';
    try { await api('/admin/member/' + encodeURIComponent(m.id) + (to ? '?to=' + encodeURIComponent(to) : ''), { method: 'DELETE' }); md.close(); toast('Удалено'); await reloadObjs(); teamTab(); } catch (er) { toast(er.message); }
  });
}

/* ---------------- страница сотрудника ---------------- */
const DEF_STEPS = [['Знакомство', 'Созваниваемся или встречаемся в офисе: обсуждаем задачу, бюджет, район и сроки.'], ['Подбор', 'Подбираю варианты под ваш запрос и присылаю фото и видео — смотрите, не выходя из дома.'], ['Показы', 'Едем только на те объекты, которые вам действительно понравились.'], ['Проверка документов', 'Проверяю юридическую чистоту объекта до задатка.'], ['Сделка и ключи', 'Торг, задаток, ипотека, нотариус — сопровождаю до передачи ключей.']];
function siteEditor(site) {
  const S = JSON.parse(JSON.stringify(site || {}));
  ['steps', 'prices', 'reviews'].forEach((k) => { if (!Array.isArray(S[k])) S[k] = []; });
  const wrap = document.createElement('div');
  const rows = (k, cols, ph) => S[k].map((r, i) => `<div class="rrow c${cols.length}" data-k="${k}" data-i="${i}">${cols.map((c, j) => c === 'ta' ? `<textarea class="inp" data-j="${j}" rows="2" placeholder="${esc(ph[j])}">${esc(r[j] || '')}</textarea>` : `<input class="inp" data-j="${j}" value="${esc(r[j] || '')}" placeholder="${esc(ph[j])}">`).join('')}<button type="button" class="btn sm gh" data-rm="${k}:${i}" title="Удалить">${ic('trash')}</button></div>`).join('');
  const sync = () => {
    $$('[data-s]', wrap).forEach((el) => { S[el.dataset.s] = el.type === 'checkbox' ? el.checked : el.value; });
    $$('.rrow', wrap).forEach((r) => { const k = r.dataset.k, i = +r.dataset.i; S[k][i] = $$('[data-j]', r).map((x) => x.value.trim()); });
  };
  const draw = () => {
    wrap.innerHTML = `<div class="sec2"><h3>Первый экран страницы</h3><div class="g g2 m1">
      <div class="fl" style="grid-column:1/-1"><label>Чем занимаетесь (подзаголовок)</label><input class="inp" data-s="spec" value="${esc(S.spec || '')}" placeholder="Ипотека и покупка квартир в Павлодаре — от подбора до ключей"></div>
      <div class="fl" style="grid-column:1/-1"><label>Девиз или цитата</label><input class="inp" data-s="quote" value="${esc(S.quote || '')}" placeholder="Найду квартиру, в которую захочется вернуться"></div>
      <div class="fl"><label>Опыт</label><input class="inp" data-s="exp" value="${esc(S.exp || '')}" placeholder="7 лет"></div>
      <div class="fl"><label>Сделок</label><input class="inp" data-s="deals" value="${esc(S.deals || '')}" placeholder="150+"></div>
      <div class="fl" style="grid-column:1/-1"><label>Районы, где работаете</label><input class="inp" data-s="area" value="${esc(S.area || '')}" placeholder="20-й микрорайон, центр, район автовокзала"></div></div></div>
      <div class="sec2"><h3>Как я работаю <small>(шаги)</small></h3>${S.steps.length ? '' : `<p class="hint">Пока не заполнено — на странице будут стандартные 5 шагов. <button type="button" class="linkb2" data-def>Вставить и отредактировать</button></p>`}${rows('steps', ['in', 'ta'], ['Шаг', 'Что делаете на этом шаге'])}<button type="button" class="btn gh sm" data-add="steps">${ic('plus')}Добавить шаг</button></div>
      <div class="sec2"><h3>Услуги и цены</h3>${rows('prices', ['in', 'in', 'in'], ['Услуга', 'Что входит', 'Цена'])}<button type="button" class="btn gh sm" data-add="prices">${ic('plus')}Добавить услугу</button></div>
      <div class="sec2"><h3>Отзывы клиентов</h3>${rows('reviews', ['in', 'ta'], ['Имя клиента', 'Текст отзыва'])}<button type="button" class="btn gh sm" data-add="reviews">${ic('plus')}Добавить отзыв</button></div>
      <div class="sec2"><label class="chk"><input type="checkbox" data-s="off" ${S.off ? 'checked' : ''}>Временно скрыть страница</label></div>`;
  };
  draw();
  wrap.addEventListener('click', (e) => {
    const a = e.target.closest('[data-add]'), r = e.target.closest('[data-rm]'), d = e.target.closest('[data-def]');
    if (!a && !r && !d) return;
    sync();
    if (a) S[a.dataset.add].push(a.dataset.add === 'prices' ? ['', '', ''] : ['', '']);
    if (r) { const [k, i] = r.dataset.rm.split(':'); S[k].splice(+i, 1); }
    if (d) S.steps = DEF_STEPS.map((x) => x.slice());
    draw();
  });
  return { el: wrap, read: () => { sync(); const o = { ...S }; ['steps', 'prices', 'reviews'].forEach((k) => { o[k] = S[k].filter((x) => x[0]); }); return o; } };
}
function siteModal(m) {
  const d = document.createElement('div'); d.className = 'ed';
  d.innerHTML = `<div class="eh"><button class="btn gh sm" data-close>${ic('x')}</button><b>Страница: ${esc(m.name)}</b><a class="btn gh sm" href="${esc(miniURL(m.id))}" target="_blank">${ic('ext')}Открыть</a></div><div class="eb" id="sb"></div>
    <div class="ebar"><button class="btn gh" data-close>Отмена</button><button class="btn pr" id="ssv">${ic('check')}Сохранить</button></div>`;
  document.body.appendChild(d); document.body.style.overflow = 'hidden';
  const ed = siteEditor(m.site);
  $('#sb', d).appendChild(ed.el);
  const close = () => { d.remove(); document.body.style.overflow = ''; };
  $$('[data-close]', d).forEach((b) => b.addEventListener('click', close));
  $('#ssv', d).addEventListener('click', async () => {
    try { await api('/admin/member/' + encodeURIComponent(m.id), { method: 'PUT', json: { site: ed.read() } }); toast('Страница сохранена'); close(); teamTab(); } catch (er) { toast(er.message); }
  });
}
function siteTab() {
  const m = { ...ME };
  $('#main').innerHTML = `<div class="sec2" style="margin-top:18px"><div class="sec-h" style="margin:0 0 12px"><div><h2 style="font-size:20px">Моя страница</h2><p>Ваша личная страница: фото, о себе, услуги, отзывы и все ваши объекты. Отправляйте ссылку клиентам и ставьте в Instagram.</p></div></div>
    <div class="ms big"><span>${ic('globe')}<a href="${esc(miniURL(m.id))}" target="_blank" rel="noopener">${esc(miniURL(m.id).replace(/^https?:\/\//, ''))}</a></span><button class="btn sm gh" id="cpu">${ic('copy')}Скопировать</button><a class="btn sm pr" href="${esc(miniURL(m.id))}" target="_blank">${ic('ext')}Открыть</a></div></div>
    <div class="sec2"><h3>Профиль</h3><div class="prof"><button type="button" class="ava big" id="pav" title="Загрузить фото">${m.photo ? `<img src="${esc(photoURL(m.photo))}" alt="">` : ic('cam')}</button><input type="file" accept="image/*" hidden id="pfi"><div><b>${esc(m.name)}</b><span>${esc(m.role || 'Риелтор')} · фото будет на сайте и на его странице</span></div></div>
      <form class="g g2 m1" id="pf" autocomplete="off" style="margin-top:14px">
        <div class="fl"><label>Имя на сайте</label><input class="inp" name="name" value="${esc(m.name || '')}" required></div>
        <div class="fl"><label>Телефон</label><input class="inp" name="phone" type="tel" value="${esc(m.phone || '')}" required><small>Это и ваш логин для входа в кабинет</small></div>
        <div class="fl"><label>WhatsApp, если другой номер</label><input class="inp" name="wa" type="tel" value="${esc(m.wa || '')}"></div>
        <div class="fl"><label>Instagram (без @)</label><input class="inp" name="insta" value="${esc(m.insta || '')}" placeholder="например, roza.realtor"></div>
        <div class="fl" style="grid-column:1/-1"><label>О себе</label><textarea class="inp" name="about" rows="4" maxlength="1000" placeholder="Опыт, районы, в чём помогаете клиентам…">${esc(m.about || '')}</textarea></div>
      </form></div><div id="sed"></div>
    <div class="savebar"><button class="btn pr lg" id="psv">${ic('check')}Сохранить</button></div>`;
  const ed = siteEditor(m.site); $('#sed').appendChild(ed.el);
  $('#cpu').addEventListener('click', () => copyTxt(miniURL(m.id)));
  $('#pav').addEventListener('click', () => $('#pfi').click());
  $('#pfi').addEventListener('change', async (e) => {
    if (!e.target.files[0]) return;
    try { toast('Загружаю фото…'); m.photo = await uploadSmall(e.target.files[0]); $('#pav').innerHTML = `<img src="${esc(photoURL(m.photo))}" alt="">`; toast('Фото загружено — нажмите «Сохранить»'); } catch (er) { toast(er.message); }
  });
  $('#psv').addEventListener('click', async () => {
    const F = $('#pf'), b = { photo: m.photo || '', site: ed.read() };
    ['name', 'phone', 'wa', 'insta', 'about'].forEach((k) => { b[k] = F[k].value.trim(); });
    const btn = $('#psv'); btn.disabled = true;
    try {
      const old = ME.photo;
      const r = await api('/admin/me', { method: 'PUT', json: b });
      ME = r.member;
      const i = A.C.team.findIndex((x) => x.id === ME.id); if (i >= 0) A.C.team[i] = ME;
      if (old && old !== ME.photo) api('/admin/photo?k=' + encodeURIComponent(old), { method: 'DELETE' }).catch(() => {});
      toast('Сохранено — уже на сайте');
    } catch (er) { toast(er.message); } finally { btn.disabled = false; }
  });
}


/* ---------------- contacts tab ---------------- */
function contTab() {
  const c = A.C; ['offices', 'cases', 'reviews'].forEach((k) => { if (!Array.isArray(c[k])) c[k] = []; }); c.calc = c.calc || { r: 16.5, d: 20, y: 20 };
  const f = (k, label, ph = '') => `<div class="fl"><label>${label}</label><input class="inp" data-c="${k}" value="${esc(c[k] ?? '')}" placeholder="${esc(ph)}"></div>`;
  const of = (r, i, k, l) => `<div class="fl"><label>${l}</label><input class="inp" data-o="${i}" data-f="${k}" value="${esc(r[k] || '')}"></div>`, mon = (ts) => (ts ? new Date(ts + 5 * 36e5).toISOString().slice(0, 7) : '');
  $('#main').innerHTML = `<div id="ctw"><div class="sec2" style="margin-top:18px"><h3>Контакты</h3><div class="g g2 m1">
    ${f('phone', 'Телефон: ипотека', '+7 778 321 83 44')}${f('wa', 'WhatsApp: ипотека', '77783218344')}${f('phone2', 'Телефон: недвижимость')}${f('wa2', 'WhatsApp: недвижимость')}
    ${f('hours', 'Режим работы')}${f('hours_kz', 'Режим работы (каз.)')}${f('insta', 'Instagram: ипотека')}${f('insta2', 'Instagram: недвижимость')}
    ${f('gis', 'Ссылка на 2ГИС')}<div class="g g2">${f('rating', 'Рейтинг 2ГИС', '5,0')}${f('reviews_n', 'Оценок в 2ГИС', '36')}</div></div></div>
  <div class="sec2"><h3>Расчёт платежа на сайте</h3><p class="mut" style="margin:-6px 0 12px">С этими условиями сайт считает примерный платёж у каждой квартиры и на первом экране.</p><div class="g g3">${[['r', 'Ставка, %'], ['d', 'Первый взнос, %'], ['y', 'Срок, лет']].map(([k, l]) => `<div class="fl"><label>${l}</label><input class="inp" inputmode="decimal" data-m="${k}" value="${num(c.calc[k])}"></div>`).join('')}</div></div>
  <div class="sec2"><h3>Офисы</h3>${c.offices.map((r, i) => `<div class="rvi ofc" data-of="${i}"><div class="g g2 m1" style="grid-column:1/-1">${of(r, i, 'city', 'Город')}${of(r, i, 'city_kz', 'Город (каз.)')}${of(r, i, 'address', 'Адрес')}${of(r, i, 'address_kz', 'Адрес (каз.)')}${of(r, i, 'note', 'Подсказка, как пройти')}${of(r, i, 'note_kz', 'Подсказка (каз.)')}${of(r, i, 'map_q', 'Адрес для карты')}</div><button class="btn sm gh" data-ofd="${i}">${ic('trash')}Убрать офис</button></div>`).join('')}<button class="btn gh sm" id="addo" style="margin-top:10px">${ic('plus')}Добавить офис</button></div>
  <div class="sec2"><h3>Истории: кто уже купил</h3><p class="mut" style="margin:-6px 0 12px">Вышел новый пост с поздравлением? Добавьте его сюда, и он появится на сайте.</p><div class="csl">${c.cases.map((r, i) => `<div class="csr" data-ci="${i}"><input class="inp" type="month" data-q="ts" value="${mon(r.ts)}" aria-label="Месяц"><select class="inp" data-q="rooms" aria-label="Комнат">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${+r.rooms === n ? 'selected' : ''}>${n}-комн.</option>`).join('')}</select><select class="inp" data-q="city" aria-label="Город">${[['p', 'Павлодар'], ['a', 'Астана'], ['x', 'Аксу']].map(([k, v]) => `<option value="${k}" ${r.city === k ? 'selected' : ''}>${v}</option>`).join('')}</select><label><input type="checkbox" data-q="a" ${r.a ? 'checked' : ''}>без взноса</label><label><input type="checkbox" data-q="b" ${r.b ? 'checked' : ''}>без подтверждения дохода</label><input class="inp" data-q="code" value="${esc(r.code ? 'instagram.com/p/' + r.code : '')}" placeholder="Ссылка на пост" aria-label="Ссылка на пост"><button class="btn sm gh" data-cd="${i}" aria-label="Убрать">${ic('trash')}</button></div>`).join('')}</div><button class="btn gh sm" id="addc" style="margin-top:10px">${ic('plus')}Добавить историю</button></div>
  <div class="sec2"><h3>Отзывы</h3><div id="rv">${c.reviews.map((r, i) => `<div class="rvi" data-i="${i}"><input class="inp" data-r="name" value="${esc(r.name)}" placeholder="Имя"><select class="inp" data-r="stars">${[5, 4, 3].map((s) => `<option ${+r.stars === s ? 'selected' : ''}>${s}</option>`).join('')}</select><button class="btn sm gh" data-rd aria-label="Убрать">${ic('trash')}</button><textarea class="inp" data-r="text" rows="3">${esc(r.text)}</textarea></div>`).join('')}</div>
    <button class="btn gh sm" id="addr" style="margin-top:10px">${ic('plus')}Добавить отзыв</button></div>
  <div class="savebar stick"><button class="btn pr lg" id="savec">${ic('check')}Сохранить</button></div></div>`;
  const set = (e) => {
    const el = e.target, D = el.dataset;
    if (D.c) c[D.c] = D.c === 'reviews_n' ? +digits(el.value) || 0 : el.value;
    if (D.m) c.calc[D.m] = parseFloat(el.value.replace(',', '.')) || 0;
    if (D.f) c.offices[+D.o][D.f] = el.value;
    if (D.r) { const r = c.reviews[+el.closest('.rvi').dataset.i]; r[D.r] = D.r === 'stars' ? +el.value : el.value; }
    if (D.q) { const r = c.cases[+el.closest('.csr').dataset.ci]; r[D.q] = D.q === 'ts' ? (el.value ? Date.parse(el.value + '-15T00:00:00Z') : 0) : D.q === 'rooms' ? +el.value : D.q === 'a' || D.q === 'b' ? (el.checked ? 1 : 0) : D.q === 'code' ? ((el.value.match(/\/(?:p|reel|tv)\/([\w-]+)/) || [])[1] || el.value.replace(/[^\w-]/g, '')) : el.value; }
  };
  $('#ctw').addEventListener('input', set); $('#ctw').addEventListener('change', set);
  $('#ctw').addEventListener('click', (e) => { const b = e.target.closest('[data-rd],[data-cd],[data-ofd]'); if (!b) return; if ('rd' in b.dataset) c.reviews.splice(+b.closest('.rvi').dataset.i, 1); else if (b.dataset.cd) c.cases.splice(+b.dataset.cd, 1); else { if (!confirm('Убрать этот офис с сайта?')) return; c.offices.splice(+b.dataset.ofd, 1); } const y = scrollY; contTab(); scrollTo(0, y); });
  const re = (fn) => () => { fn(); const y = scrollY; contTab(); scrollTo(0, y); };
  $('#addr').addEventListener('click', re(() => c.reviews.push({ name: '', text: '', stars: 5 }))); $('#addo').addEventListener('click', re(() => c.offices.push({ city: 'Павлодар' }))); $('#addc').addEventListener('click', re(() => c.cases.unshift({ ts: Date.now(), rooms: 2, city: 'p', a: 0, b: 0, code: '' })));
  $('#savec').addEventListener('click', async (e) => { const b = e.currentTarget; b.disabled = true; c.reviews = c.reviews.filter((r) => r.name.trim() && r.text.trim()); c.cases.sort((x, y) => y.ts - x.ts); try { await saveContent(); } catch (er) { toast(er.message); } b.disabled = false; });
}

/* ---------------- settings tab ---------------- */
function setTab() {
  $('#main').innerHTML = `${ROLE === 'owner' ? `<div class="sec2" style="margin-top:18px;max-width:520px"><h3>Логин руководителя</h3><p class="hint" style="margin:0 0 10px">Сейчас: <b>${esc(OWNER_LOGIN ? '+7 ' + OWNER_LOGIN.replace(/^(\d{3})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4') : '')}</b></p><form class="g" id="ol"><div class="fl"><label>Новый логин — номер телефона</label><input class="inp" type="tel" name="login" required></div><div class="fl"><label>Текущий пароль</label><input class="inp" type="password" name="password" autocomplete="current-password" required></div><button class="btn gh" type="submit">Сменить логин</button></form></div>` : ''}<div class="sec2" style="${ROLE === 'owner' ? '' : 'margin-top:18px;'}max-width:520px"><h3>Сменить пароль</h3><form class="g" id="pw">
    <div class="fl"><label>Текущий пароль</label><input class="inp" type="password" name="old" autocomplete="current-password" required></div>
    <div class="fl"><label>Новый пароль</label><input class="inp" type="password" name="new" autocomplete="new-password" minlength="6" required></div>
    <div class="fl"><label>Повторите новый пароль</label><input class="inp" type="password" name="new2" autocomplete="new-password" required></div>
    <button class="btn pr" type="submit">Сменить пароль</button></form></div>
  ${ROLE === 'agent' ? '' : `<div class="sec2" style="max-width:520px"><h3>Хранилище фото</h3><p id="stor" style="margin:0 0 12px;color:var(--mut)">Считаю…</p><button class="btn gh" id="clean">Удалить неиспользуемые фото</button></div>`}
  <div class="sec2" style="max-width:520px"><h3>Оформление кабинета</h3><div class="seg" style="max-width:260px"><button data-th="light">Светлая</button><button data-th="dark">Тёмная</button></div></div>
  <a class="promo" href="https://wa.me/77476128411?text=${encodeURIComponent('Здравствуйте! Вопрос по сайту Golden Home')}" target="_blank" rel="noopener" style="max-width:520px"><b>Хотите похожий сайт для бизнеса? Нужна помощь с сайтом?</b><span>8 747 612 84 11</span></a>`;
  $$('[data-th]').forEach((b) => { b.classList.toggle('on', document.documentElement.dataset.theme === b.dataset.th); b.addEventListener('click', () => { document.documentElement.dataset.theme = b.dataset.th; try { localStorage.setItem('gh_theme', JSON.stringify(b.dataset.th)); } catch (e) {} setTab(); }); });
  if ($('#ol')) $('#ol').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target;
    try { const r = await api('/admin/owner-login', { method: 'POST', json: { login: f.login.value, password: f.password.value } }); OWNER_LOGIN = r.login; toast('Логин изменён'); setTab(); } catch (er) { toast(er.message); }
  });
  $('#pw').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target;
    if (f.new.value !== f.new2.value) return toast('Новые пароли не совпадают');
    try { await api(ME ? '/admin/me/password' : '/admin/password', { method: 'POST', json: { old: f.old.value, new: f.new.value } }); f.reset(); toast('Пароль изменён'); } catch (er) { toast(er.message); }
  });
  if (ROLE === 'agent') return;
  api('/admin/storage').then((s) => { $('#stor').textContent = `${fsz(s.bytes)} из 10 ГБ · ${nf(s.files)} файлов`; }).catch(() => { $('#stor').textContent = '—'; });
  $('#clean').addEventListener('click', async () => { try { const r = await api('/admin/cleanup', { method: 'POST' }); toast('Удалено файлов: ' + r.deleted); setTab(); } catch (er) { toast(er.message); } });
}

{ const sc = /^#setup=([\w-]{16,80})$/.exec(location.hash); if (sc) setupView(sc[1]); else if (TOKEN) start(); else loginView(); }
})();
