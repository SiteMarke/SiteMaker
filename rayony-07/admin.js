(() => {
'use strict';
const API = 'https://r7-api.tamerlankajrolla2.workers.dev';
const DEF = window.R7_DEF;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const digits = (s) => String(s || '').replace(/\D/g, '');
const photoURL = (k) => API + '/p/' + k;
const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
let TOKEN = LS.get('r7_admin');
let ROLE = 'admin', ME = null; // ME — сотрудник, если вошёл в личный кабинет
const isAg = () => ROLE === 'agent';
document.documentElement.dataset.theme = (() => { try { return JSON.parse(localStorage.getItem('r7_theme') || '"light"'); } catch (e) { return 'light'; } })();

const P = {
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
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>', cam: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
};
const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;
const LOGO = '<img class="lm" src="logo-mark.png" alt="">';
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
function logout() { TOKEN = null; ME = null; ROLE = 'admin'; LS.del('r7_admin'); loginView(); }

/* ---------------- state ---------------- */
const A = { items: [], C: null, tab: 'obj', q: '', fs: '', fk: '', fa: '' };
const team = () => (A.C && Array.isArray(A.C.team) && A.C.team.length ? A.C.team : DEF.team);
const KIND = { flat: 'Квартира', house: 'Дом', commercial: 'Коммерция', land: 'Участок', business: 'Бизнес' };
const STAT = { active: 'Активно', deposit: 'Задаток', hidden: 'Скрыто', sold: 'Продано' };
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
function loginView() {
  let mode = LS.get('r7_lmode') === 'admin' ? 'admin' : 'agent';
  $('#root').innerHTML = `<div class="login"><form id="lf"><div class="lgo"><img src="logo.webp" alt="АН Rayony 07"></div>
    <div class="seg" id="lm"><button type="button" data-m="agent">Сотрудник</button><button type="button" data-m="admin">Руководитель</button></div>
    <p id="lp"></p>
    <input class="inp" type="tel" name="l" placeholder="Номер телефона" autocomplete="username" inputmode="tel">
    <input class="inp" type="password" name="p" placeholder="Пароль" autocomplete="current-password" required>
    <div class="err" id="le"></div><button class="btn pr lg blk" type="submit">Войти</button>
    <small class="lh" id="lh"></small></form></div>`;
  const F = $('#lf');
  const draw = () => {
    $$('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
    F.l.hidden = mode === 'admin'; F.l.required = mode === 'agent';
    $('#lp').textContent = mode === 'agent' ? 'Личный кабинет риелтора: ваши объекты, фото и страница на сайте.' : 'Управление всем сайтом: объекты, команда, доступы и контакты.';
    $('#lh').textContent = mode === 'agent' ? 'Нет пароля? Его выдаёт руководитель агентства.' : '';
    $('#le').textContent = '';
    (mode === 'agent' ? F.l : F.p).focus();
  };
  $('#lm').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; LS.set('r7_lmode', mode); draw(); });
  draw();
  F.addEventListener('submit', async (e) => {
    e.preventDefault(); const b = $('button[type=submit]', F); b.disabled = true; $('#le').textContent = '';
    try {
      const body = { password: F.p.value };
      if (mode === 'agent') body.login = F.l.value;
      const d = await api('/login', { method: 'POST', json: body }); TOKEN = d.token; LS.set('r7_admin', TOKEN); start();
    } catch (er) { $('#le').textContent = er.message; } finally { b.disabled = false; }
  });
}

/* ---------------- shell ---------------- */
async function start() {
  $('#root').innerHTML = `<div class="loading" style="margin:40px auto;max-width:600px"><div class="skel"></div></div>`;
  let meR;
  try { meR = await api('/admin/me'); } catch (e) { if (!TOKEN) return; $('#root').innerHTML = `<div class="empty" style="margin:40px auto;max-width:520px"><b>${esc(e.message)}</b><button class="btn pr" onclick="location.reload()">Обновить</button></div>`; return; }
  ROLE = meR.role === 'agent' ? 'agent' : 'admin'; ME = ROLE === 'agent' ? meR.member : null;
  if (isAg() && !['obj', 'me', 'set'].includes(A.tab)) A.tab = 'obj';
  if (!isAg() && A.tab === 'me') A.tab = 'obj';
  const tabs = isAg()
    ? [['obj', 'list', 'Мои объекты'], ['me', 'users', 'Мой профиль'], ['set', 'gear', 'Настройки']]
    : [['obj', 'list', 'Объекты'], ['team', 'users', 'Команда'], ['cont', 'phone', 'Контакты'], ['set', 'gear', 'Настройки']];
  $('#root').innerHTML = `<header class="ah"><div class="wrap"><a class="logo" href="./" target="_blank">${LOGO}<span><b>АН RAYONY 07</b><small>${isAg() ? esc(ME.name) + ' · кабинет' : 'админ-панель'}</small></span></a>
    <nav class="atabs" style="--n:${tabs.length}">${tabs.map(([k, i, l]) => `<button data-tab="${k}">${ic(i)}${l}</button>`).join('')}</nav>
    <div class="r"><a class="btn gh sm" href="./${isAg() ? '#/agent/' + encodeURIComponent(ME.id) : ''}" target="_blank">${ic('ext')}<span>${isAg() ? 'Моя страница' : 'Сайт'}</span></a><button class="btn gh sm" id="lo">${ic('logout')}<span>Выйти</span></button></div></div></header>
    <main class="wrap" id="main" style="padding-top:6px;padding-bottom:40px"><div class="loading" style="margin-top:20px"><div class="skel"></div></div></main>`;
  $('#lo').addEventListener('click', logout);
  $$('[data-tab]').forEach((b) => b.addEventListener('click', () => { A.tab = b.dataset.tab; tab(); }));
  try {
    const [o, c] = await Promise.all([api('/admin/objects'), api('/admin/content')]);
    A.items = o.items || [];
    A.C = { ...DEF, ...(c || {}) };
    ['team', 'reviews'].forEach((k) => { if (!Array.isArray(A.C[k]) || !A.C[k].length) A.C[k] = JSON.parse(JSON.stringify(DEF[k])); });
    tab();
  } catch (e) { $('#main').innerHTML = `<div class="empty" style="margin-top:20px"><b>${esc(e.message)}</b><button class="btn pr" onclick="location.reload()">Обновить</button></div>`; }
}
function tab() {
  $$('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === A.tab));
  ({ obj: objTab, team: teamTab, cont: contTab, set: setTab, me: meTab })[A.tab]();
  window.scrollTo(0, 0);
}
async function reloadObjs() { const o = await api('/admin/objects'); A.items = o.items || []; }

/* ---------------- objects tab ---------------- */
function objTab() {
  const it = A.items;
  const act = it.filter((o) => o.status === 'active' || o.status === 'deposit');
  const views = it.reduce((s, o) => s + (o.views || 0), 0);
  const nophoto = act.filter((o) => !(o.photos && o.photos.length)).length;
  $('#main').innerHTML = `${isAg() ? `<div class="hello"><div><b>Здравствуйте, ${esc(String(ME.name).split(' ')[0])}!</b><span>Здесь ваши объекты. Добавленный объект сразу появляется на сайте с вашим именем и WhatsApp — клиенты пишут напрямую вам.</span></div>
    <details><summary>Как добавить объект</summary><ol><li>Нажмите «Добавить объект».</li><li>Выберите тип, цену и район.</li><li>Загрузите фото квартиры (без надписей) — первое станет обложкой.</li><li>Вставьте ссылку на видео из Instagram: в Instagram нажмите «…» → «Копировать ссылку».</li><li>Нажмите «Сохранить» — объект сразу на сайте.</li></ol></details></div>` : ''}<div class="stt"><div><b>${act.length}</b><span>на сайте</span></div><div><b>${it.filter((o) => o.status === 'sold').length}</b><span>продано</span></div><div><b>${nf(views)}</b><span>просмотров всего</span></div><div><b>${nophoto}</b><span>без фото</span></div></div>
  <div class="tools"><input class="inp" id="q" placeholder="Поиск: район, адрес, №, цена…" value="${esc(A.q)}">
    <select class="inp" id="fs"><option value="">Все статусы</option>${Object.entries(STAT).map(([k, v]) => `<option value="${k}" ${A.fs === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <select class="inp" id="fk"><option value="">Все типы</option>${Object.entries(KIND).map(([k, v]) => `<option value="${k}" ${A.fk === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
    ${isAg() ? '' : `<select class="inp" id="fa"><option value="">Все специалисты</option>${team().map((m) => `<option value="${esc(m.id)}" ${A.fa === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>`}
    <button class="btn pr" id="add">${ic('plus')}Добавить объект</button></div>
  <div class="ol" id="ol"></div>`;
  const draw = () => {
    const q = A.q.toLowerCase();
    const l = A.items.filter((o) => (!A.fs || o.status === A.fs) && (!A.fk || o.kind === A.fk) && (isAg() || !A.fa || o.agent === A.fa) && (!q || (otitle(o) + ' ' + o.district + ' ' + o.address + ' ' + o.complex + ' №' + o.id + ' ' + o.price).toLowerCase().includes(q)));
    $('#ol').innerHTML = l.length ? l.map((o) => {
      const m = team().find((x) => x.id === o.agent);
      const ph = o.photos && o.photos[0];
      return `<div class="oi" data-id="${o.id}"><div class="th">${ph ? `<img src="${esc(photoURL(ph.t || ph.b))}" loading="lazy" alt="">` : ic('house')}${o.photos && o.photos.length ? `<span>${o.photos.length}</span>` : ''}</div>
      <div><b>${o.price ? nf(o.price) + ' ₸' : 'Цена не указана'}</b>${o.price_old && o.price_old > o.price ? ` <s style="color:var(--mut2);font-size:13px">${nf(o.price_old)}</s>` : ''}
      <div class="t"><span class="st ${o.status}">${STAT[o.status] || o.status}</span>${esc(otitle(o))}${o.deal === 'rent' ? ' · аренда' : ''}</div>
      <div class="s">№ ${o.id} · ${esc(o.district || 'район не указан')}${o.address ? ', ' + esc(o.address) : ''} · ${m ? esc(m.name) : '—'} · 👁 ${o.views || 0}${o.hot ? ' · 🔥' : ''}${o.urgent ? ' · срочно' : ''}</div></div>
      <div class="acts"><button class="btn sm pr" data-a="edit">${ic('edit')}Изменить</button>
        ${o.status === 'hidden' ? `<button class="btn sm gh" data-a="show">${ic('eye')}Показать</button>` : `<button class="btn sm gh" data-a="hide">${ic('eyeoff')}Скрыть</button>`}
        ${o.status !== 'sold' ? `<button class="btn sm gh" data-a="sold">${ic('check')}Продано</button>` : ''}
        <button class="btn sm gh" data-a="copy" title="Копия">${ic('copy')}</button><a class="btn sm gh" href="./#/a/${o.id}" target="_blank" title="Открыть на сайте">${ic('ext')}</a><button class="btn sm gh" data-a="del" title="Удалить">${ic('trash')}</button></div></div>`;
    }).join('') : `<div class="empty"><b>${isAg() ? 'У вас пока нет объектов' : 'Объектов нет'}</b>Нажмите «Добавить объект».</div>`;
  };
  draw();
  $('#q').addEventListener('input', (e) => { A.q = e.target.value; draw(); });
  ['fs', 'fk', 'fa'].forEach((k) => { const el = $('#' + k); if (el) el.addEventListener('change', (e) => { A[k] = e.target.value; draw(); }); });
  $('#add').addEventListener('click', () => editor({ status: 'active', deal: 'sale', kind: 'flat', agent: isAg() ? ME.id : team()[0].id, photos: [] }));
  $('#ol').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const id = +b.closest('.oi').dataset.id, o = A.items.find((x) => x.id === id); if (!o) return;
    const a = b.dataset.a;
    if (a === 'edit') return editor(JSON.parse(JSON.stringify(o)));
    if (a === 'copy') { const c = JSON.parse(JSON.stringify(o)); delete c.id; c.photos = []; c.status = 'hidden'; c.date = null; return editor(c); }
    try {
      if (a === 'del') { if (!confirm(`Удалить объект № ${id} вместе с фото? Это нельзя отменить.`)) return; await api('/admin/object/' + id, { method: 'DELETE' }); toast('Удалено'); }
      else { const st = { hide: 'hidden', show: 'active', sold: 'sold' }[a]; await api('/admin/object/' + id, { method: 'PUT', json: { ...o, status: st } }); toast(st === 'sold' ? 'Отмечено как продано' : st === 'hidden' ? 'Скрыто с сайта' : 'Показано на сайте'); }
      await reloadObjs(); draw();
    } catch (er) { toast(er.message); }
  });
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

function editor(o) {
  const isNew = !o.id;
  const dists = [...new Set(A.items.map((x) => x.district).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ru'));
  const d = document.createElement('div'); d.className = 'ed';
  const f = (name, label, val, attrs = '', hint = '') => `<div class="fl"><label>${label}</label><input class="inp" name="${name}" value="${esc(val ?? '')}" ${attrs}>${hint ? `<small>${hint}</small>` : ''}</div>`;
  const sel = (name, label, arr, val) => `<div class="fl"><label>${label}</label><select class="inp" name="${name}">${opt(arr, val)}</select></div>`;
  const flag = (name, label) => `<label><input type="checkbox" name="${name}" ${o[name] ? 'checked' : ''}>${label}</label>`;
  d.innerHTML = `<div class="eh"><button class="btn gh sm" data-close>${ic('x')}</button><b>${isNew ? 'Новый объект' : 'Объект № ' + o.id}</b>${!isNew ? `<a class="btn gh sm" href="./#/a/${o.id}" target="_blank">${ic('ext')}На сайте</a>` : ''}</div>
  <form class="eb" id="ef" autocomplete="off">
    <div class="sec2"><h3>Основное</h3><div class="g g4">
      <div class="fl"><label>Статус</label><select class="inp" name="status">${Object.entries(STAT).map(([k, v]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="fl"><label>Сделка</label><select class="inp" name="deal"><option value="sale" ${o.deal !== 'rent' ? 'selected' : ''}>Продажа</option><option value="rent" ${o.deal === 'rent' ? 'selected' : ''}>Аренда</option></select></div>
      <div class="fl"><label>Тип</label><select class="inp" name="kind">${Object.entries(KIND).map(([k, v]) => `<option value="${k}" ${o.kind === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="fl" data-k="flat house"><label>Комнат</label><input class="inp" name="rooms" inputmode="numeric" value="${o.rooms ?? ''}"></div>
      <div class="fl"><label>Цена, ₸</label><input class="inp" name="price" inputmode="numeric" data-money value="${o.price ? nf(o.price) : ''}"></div>
      <div class="fl"><label>Старая цена, ₸</label><input class="inp" name="price_old" inputmode="numeric" data-money value="${o.price_old ? nf(o.price_old) : ''}"><small>Заполните — на сайте будет «Снижена цена»</small></div>
      <div class="fl" data-deal="rent"><label>Период аренды</label><select class="inp" name="rent_period"><option value="month" ${o.rent_period !== 'day' ? 'selected' : ''}>в месяц</option><option value="day" ${o.rent_period === 'day' ? 'selected' : ''}>посуточно</option></select></div>
      ${isAg() ? `<input type="hidden" name="agent" value="${esc(ME.id)}">` : `<div class="fl"><label>Специалист</label><select class="inp" name="agent">${team().map((m) => `<option value="${esc(m.id)}" ${o.agent === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select><small>Заявки по объекту придут ему в WhatsApp</small></div>`}
      <div class="fl" data-k="house commercial business land" style="grid-column:span 2"><label>Название (необязательно)</label><input class="inp" name="title" value="${esc(o.title || '')}" placeholder="Например: Таунхаус, Магазин, Цех"></div>
    </div></div>

    <div class="sec2"><h3>Фото <small style="font-weight:500;color:var(--mut)">(до 30, первое — обложка)</small></h3>
      <label class="drop" id="drop"><input type="file" accept="image/*" multiple hidden id="fi"><b>Выберите фото</b> или перетащите сюда. Фото уменьшатся автоматически, качество сохранится.</label>
      <div class="phs" id="phs"></div></div>

    <div class="sec2"><h3>Расположение</h3><div class="g g3">
      <div class="fl"><label>Район / микрорайон</label><input class="inp" name="district" list="dl" value="${esc(o.district || '')}" required><datalist id="dl">${dists.map((x) => `<option value="${esc(x)}">`).join('')}</datalist></div>
      ${f('address', 'Улица, дом (необязательно)', o.address, 'placeholder="ул. Женис, 21"')}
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
  <div class="ebar"><button class="btn gh" data-close>Отмена</button><button class="btn pr" id="save">${ic('check')}Сохранить</button></div>`;
  document.body.appendChild(d); document.body.style.overflow = 'hidden';
  const F = $('#ef', d);
  const photos = (o.photos || []).slice();
  const uploaded = [];
  const close = (force) => { if (!force && dirty && !confirm('Закрыть без сохранения?')) return; uploaded.forEach((k) => api('/admin/photo?k=' + encodeURIComponent(k), { method: 'DELETE' }).catch(() => {})); d.remove(); document.body.style.overflow = ''; };
  let dirty = false;
  F.addEventListener('input', () => { dirty = true; });
  $$('[data-close]', d).forEach((b) => b.addEventListener('click', () => close()));
  // show/hide by kind & deal
  const vis = () => { const k = F.kind.value, dl = F.deal.value; $$('[data-k]', d).forEach((el) => { el.hidden = !el.dataset.k.split(' ').includes(k); }); $$('[data-deal]', d).forEach((el) => { el.hidden = el.dataset.deal !== dl; }); };
  F.kind.addEventListener('change', vis); F.deal.addEventListener('change', vis); vis();
  $$('[data-money]', d).forEach((el) => el.addEventListener('input', () => { const v = digits(el.value); el.value = v ? nf(+v) : ''; }));
  // photos
  const drawPh = () => {
    $('#phs', d).innerHTML = photos.map((p, i) => `<div class="pht">${p.up ? `<div class="pht up">${p.up}</div>` : `<img src="${esc(p.prev || photoURL(p.t || p.b))}" alt="">`}${i === 0 && !p.up ? '<span class="cv">Обложка</span>' : ''}
      ${p.up ? '' : `<div class="pa"><span style="display:flex;gap:4px"><button type="button" data-pm="${i}" data-d="-1">${ic('l')}</button><button type="button" data-pm="${i}" data-d="1">${ic('r')}</button></span><button type="button" data-pd="${i}">${ic('trash')}</button></div>`}</div>`).join('');
  };
  drawPh();
  $('#phs', d).addEventListener('click', (e) => {
    const m = e.target.closest('[data-pm]'), x = e.target.closest('[data-pd]');
    if (m) { const i = +m.dataset.pm, j = i + +m.dataset.d; if (j < 0 || j >= photos.length) return; [photos[i], photos[j]] = [photos[j], photos[i]]; dirty = true; drawPh(); }
    if (x) { const i = +x.dataset.pd; photos.splice(i, 1); dirty = true; drawPh(); }
  });
  const handle = async (files) => {
    const list = [...files].filter((fl) => fl.type.startsWith('image/')).slice(0, 30 - photos.length);
    for (const file of list) {
      const slot = { up: 'Загрузка…' }; photos.push(slot); drawPh();
      try {
        const big = await resize(file, 1600, 0.85), th = await resize(file, 640, 0.8);
        const kb = (await api('/admin/photo', { method: 'POST', body: big.blob, headers: { 'Content-Type': 'image/jpeg' } })).key;
        const kt = (await api('/admin/photo', { method: 'POST', body: th.blob, headers: { 'Content-Type': 'image/jpeg' } })).key;
        uploaded.push(kb, kt);
        Object.assign(slot, { b: kb, t: kt, w: big.w, h: big.h, prev: URL.createObjectURL(th.blob) }); delete slot.up; dirty = true;
      } catch (er) { photos.splice(photos.indexOf(slot), 1); toast('Фото не загрузилось: ' + er.message); }
      drawPh();
    }
  };
  $('#fi', d).addEventListener('change', (e) => { handle(e.target.files); e.target.value = ''; });
  const dr = $('#drop', d);
  ['dragenter', 'dragover'].forEach((ev) => dr.addEventListener(ev, (e) => { e.preventDefault(); dr.classList.add('ov'); }));
  ['dragleave', 'drop'].forEach((ev) => dr.addEventListener(ev, (e) => { e.preventDefault(); dr.classList.remove('ov'); }));
  dr.addEventListener('drop', (e) => handle(e.dataTransfer.files));
  // map
  loadLeaflet().then((L) => {
    const has = F.lat.value && F.lng.value;
    const m = L.map($('#pmap', d)).setView(has ? [+F.lat.value, +F.lng.value] : [51.2333, 51.37], has ? 16 : 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
    let mk = has ? L.marker([+F.lat.value, +F.lng.value]).addTo(m) : null;
    m.on('click', (e) => { F.lat.value = e.latlng.lat.toFixed(6); F.lng.value = e.latlng.lng.toFixed(6); if (mk) mk.setLatLng(e.latlng); else mk = L.marker(e.latlng).addTo(m); dirty = true; });
    $('#clrpt', d).addEventListener('click', () => { F.lat.value = ''; F.lng.value = ''; if (mk) { m.removeLayer(mk); mk = null; } dirty = true; });
    setTimeout(() => m.invalidateSize(), 200);
  }).catch(() => { $('#pmap', d).innerHTML = '<div class="hint">Карта не загрузилась — проверьте интернет.</div>'; });
  // save
  $('#save', d).addEventListener('click', async () => {
    if (photos.some((p) => p.up)) return toast('Дождитесь загрузки фото');
    if (!F.district.value.trim()) { F.district.focus(); return toast('Укажите район'); }
    const fd = new FormData(F), b = {};
    for (const [k, v] of fd.entries()) b[k] = v;
    ['hot', 'urgent', 'featured', 'mortgage', 'bargain', 'exchange', 'pledge', 'newb', 'precise'].forEach((k) => { b[k] = !!F[k].checked; });
    ['price', 'price_old'].forEach((k) => { b[k] = digits(b[k]); });
    b.photos = photos.map((p) => ({ b: p.b, t: p.t, w: p.w, h: p.h }));
    if (o.date) b.date = o.date;
    const btn = $('#save', d); btn.disabled = true;
    try {
      if (isNew) await api('/admin/object', { method: 'POST', json: b });
      else await api('/admin/object/' + o.id, { method: 'PUT', json: b });
      // photos removed from an existing object → delete files
      const keep = new Set(b.photos.flatMap((p) => [p.b, p.t]));
      (o.photos || []).forEach((p) => [p.b, p.t].forEach((k) => { if (k && !keep.has(k)) api('/admin/photo?k=' + encodeURIComponent(k), { method: 'DELETE' }).catch(() => {}); }));
      uploaded.length = 0;
      toast('Сохранено — уже на сайте'); dirty = false; close(true);
      await reloadObjs(); if (A.tab === 'obj') objTab();
    } catch (er) { toast(er.message); } finally { btn.disabled = false; }
  });
}
async function resize(file, max, q) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (e) { bmp = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('не удалось прочитать фото')); i.src = URL.createObjectURL(file); }); }
  const w0 = bmp.width, h0 = bmp.height, k = Math.min(1, max / Math.max(w0, h0));
  const w = Math.round(w0 * k), h = Math.round(h0 * k);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, w, h);
  const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', q));
  return { blob, w, h };
}

/* ---------------- team tab ---------------- */
async function saveContent(msg) { await api('/admin/content', { method: 'POST', json: A.C }); toast(msg || 'Сохранено — уже на сайте'); }
function teamTab() {
  const cnt = {}; A.items.forEach((o) => { cnt[o.agent] = (cnt[o.agent] || 0) + 1; });
  const AVC = ['#1D2442', '#7C3AED', '#2563EB', '#0E9F6E', '#F59E0B', '#DB2777', '#0891B2', '#9333EA', '#EA580C', '#16A34A'];
  const hc = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const av = (m) => m.photo ? `<span class="ava" data-av><img src="${esc(photoURL(m.photo))}" alt=""></span>` : `<span class="ava" data-av style="background:${AVC[hc(m.name) % AVC.length]}" title="Загрузить фото">${esc(String(m.name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase())}</span>`;
  if (!A.acc) api('/admin/accounts').then((r) => { A.acc = r.accounts || {}; if (A.tab === 'team') teamTab(); }).catch(() => {});
  const accB = (m) => {
    const login = m.phone || m.wa;
    if (digits(login).length < 10) return `<span class="ak off">${ic('key')}Кабинет: укажите телефон — это логин для входа</span>`;
    if (!A.acc) return `<span class="ak off">${ic('key')}Кабинет…</span>`;
    const a = A.acc[m.id];
    if (!a) return `<span class="ak off">${ic('key')}Личного кабинета нет</span><button class="btn sm pr" data-acc="open">${ic('key')}Открыть кабинет</button>`;
    return `<span class="ak on">${ic('key')}Кабинет открыт · ${a.last ? 'последний вход ' + fdt(a.last) : 'ещё не входил(а)'}</span><button class="btn sm gh" data-acc="reset">Новый пароль</button><button class="btn sm gh" data-acc="close">Закрыть доступ</button>`;
  };
  $('#main').innerHTML = `<div class="sec-h" style="margin-top:18px"><div><h2>Команда</h2><p>Специалисты на сайте. Нажмите на кружок, чтобы загрузить фото. «Открыть кабинет» — сотрудник сам добавляет свои объекты: вход на этой же странице, вкладка «Сотрудник», по номеру телефона и паролю.</p></div><button class="btn pr" id="addm">${ic('plus')}Добавить</button></div>
  <div class="mlist" id="ml">${team().map((m, i) => `<div class="mi" data-i="${i}">${av(m)}<input type="file" accept="image/*" hidden>
    <div class="g"><div class="fl"><label>Имя</label><input class="inp" data-f="name" value="${esc(m.name)}"></div><div class="fl"><label>Должность</label><input class="inp" data-f="role" value="${esc(m.role || '')}"></div><div class="fl"><label>Должность (каз.)</label><input class="inp" data-f="role_kz" value="${esc(m.role_kz || '')}" placeholder="Риелтор"></div><div class="fl"><label>Телефон</label><input class="inp" data-f="phone" value="${esc(m.phone || '')}"></div><div class="fl"><label>WhatsApp, если другой</label><input class="inp" data-f="wa" value="${esc(m.wa || '')}"></div></div>
    <div class="acts"><span style="font-size:12.5px;color:var(--mut);align-self:center">${cnt[m.id] || 0} объектов</span><button class="btn sm gh" data-mv="-1" title="Выше">${ic('up')}</button><button class="btn sm gh" data-mv="1" title="Ниже">${ic('down')}</button><button class="btn sm gh" data-del title="Удалить">${ic('trash')}</button></div><div class="accb">${accB(m)}</div></div>`).join('')}</div>
  <div class="savebar"><button class="btn pr lg" id="savem">${ic('check')}Сохранить команду</button></div>`;
  const T = A.C.team = team().map((m) => ({ ...m }));
  $('#ml').addEventListener('input', (e) => { const el = e.target.closest('[data-f]'); if (!el) return; T[+el.closest('.mi').dataset.i][el.dataset.f] = el.value; });
  $('#ml').addEventListener('click', (e) => {
    const row = e.target.closest('.mi'); if (!row) return; const i = +row.dataset.i;
    if (e.target.closest('[data-av]')) { $('input[type=file]', row).click(); return; }
    const mv = e.target.closest('[data-mv]'); if (mv) { const j = i + +mv.dataset.mv; if (j < 0 || j >= T.length) return; [T[i], T[j]] = [T[j], T[i]]; teamTab2(T); return; }
    const ab = e.target.closest('[data-acc]'); if (ab) { accAction(T[i], ab.dataset.acc, ab); return; }
    if (e.target.closest('[data-del]')) { if (cnt[T[i].id] && !confirm(`У ${T[i].name} ${cnt[T[i].id]} объектов. Они перейдут к первому специалисту в списке. Удалить?`)) return; if (!cnt[T[i].id] && !confirm('Удалить ' + T[i].name + '?')) return; T.splice(i, 1); teamTab2(T); }
  });
  $('#ml').addEventListener('change', async (e) => {
    if (e.target.type !== 'file' || !e.target.files[0]) return;
    const i = +e.target.closest('.mi').dataset.i;
    try { toast('Загружаю фото…'); const r = await resize(e.target.files[0], 400, 0.86); const k = (await api('/admin/photo', { method: 'POST', body: r.blob, headers: { 'Content-Type': 'image/jpeg' } })).key; T[i].photo = k; teamTab2(T); toast('Фото загружено — нажмите «Сохранить команду»'); } catch (er) { toast(er.message); }
  });
  $('#addm').addEventListener('click', () => { T.push({ id: 'm' + Date.now().toString(36), name: 'Новый специалист', role: 'Риелтор', phone: '' }); teamTab2(T); setTimeout(() => { const l = $$('.mi'); const r = l[l.length - 1]; r.scrollIntoView({ block: 'center' }); $('[data-f=name]', r).select(); }, 50); });
  $('#savem').addEventListener('click', async () => {
    if (T.some((m) => !m.name.trim())) return toast('У каждого специалиста должно быть имя');
    try { await saveContent('Команда сохранена'); } catch (er) { toast(er.message); }
  });
}
function teamTab2(T) { A.C.team = T; teamTab(); }

const fdt = (ts) => { const d = new Date(ts); const p2 = (n) => String(n).padStart(2, '0'); return p2(d.getDate()) + '.' + p2(d.getMonth() + 1) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
const waNum = (s) => { let d = digits(s); if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); if (d.length === 10) d = '7' + d; return d; };
function genPw() {
  const r = crypto.getRandomValues(new Uint32Array(3));
  const L = 'abcdefghjkmnpqrstuvwxyz';
  return 'R07-' + String(r[0] % 10000).padStart(4, '0') + L[r[1] % L.length] + L[r[2] % L.length];
}
async function accAction(m, act, btn) {
  try {
    if (act === 'close') {
      if (!confirm('Закрыть доступ в кабинет для ' + m.name + '? Объекты останутся на сайте.')) return;
      await api('/admin/account/' + encodeURIComponent(m.id), { method: 'DELETE' });
      delete A.acc[m.id]; toast('Доступ закрыт'); teamTab(); return;
    }
    if (act === 'reset' && !confirm('Выдать ' + m.name + ' новый пароль? Старый перестанет работать.')) return;
    if (!m.name.trim()) return toast('Укажите имя сотрудника');
    btn.disabled = true;
    await api('/admin/content', { method: 'POST', json: A.C }); // сначала сохраняем команду, чтобы сотрудник был на сайте
    const pw = genPw();
    await api('/admin/account', { method: 'POST', json: { id: m.id, password: pw } });
    A.acc = A.acc || {}; A.acc[m.id] = { on: true, last: (A.acc[m.id] && A.acc[m.id].last) || null };
    teamTab(); credsModal(m, pw);
  } catch (er) { toast(er.message); if (btn) btn.disabled = false; }
}
function credsModal(m, pw) {
  const login = m.phone || m.wa;
  const url = location.origin + location.pathname;
  const first = String(m.name).trim().split(/\s+/)[0];
  const txt = 'Здравствуйте, ' + first + '! Ваш личный кабинет на сайте АН Rayony 07:\n' + url + '\n\nВыберите «Сотрудник»\nНомер: ' + login + '\nПароль: ' + pw +
    '\n\nВ кабинете вы добавляете свои объекты с фото и ссылкой на видео из Instagram — они сразу появляются на сайте, а клиенты пишут вам в WhatsApp.';
  const d = document.createElement('div'); d.className = 'mdl';
  d.innerHTML = `<div class="mbox" role="dialog" aria-modal="true"><h3>${ic('key')}Кабинет для ${esc(m.name)}</h3>
    <div class="cred"><div><small>Номер (логин)</small><b>${esc(login)}</b></div><div><small>Пароль</small><b>${esc(pw)}</b></div></div>
    <p class="hint">Пароль показан один раз. Отправьте его сотруднику — он сможет сменить пароль в своём кабинете.</p>
    <textarea class="inp" rows="7" readonly>${esc(txt)}</textarea>
    <div class="mb2"><a class="btn wa" href="https://wa.me/${waNum(m.wa || m.phone)}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Отправить в WhatsApp</a><button class="btn gh" data-cp>${ic('copy')}Скопировать</button><button class="btn pr" data-ok>Готово</button></div></div>`;
  document.body.appendChild(d);
  $('[data-cp]', d).addEventListener('click', async () => { try { await navigator.clipboard.writeText(txt); toast('Скопировано'); } catch (e) { $('textarea', d).select(); document.execCommand('copy'); toast('Скопировано'); } });
  $('[data-ok]', d).addEventListener('click', () => d.remove());
}

/* ---------------- my profile (agent) ---------------- */
function meTab() {
  const m = { ...ME };
  const draw = () => {
    const ini = esc(String(m.name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase());
    const mine = A.items.filter((o) => o.status === 'active' || o.status === 'deposit');
    $('#main').innerHTML = `<div class="sec2" style="margin-top:18px;max-width:760px"><h3>Мой профиль на сайте</h3>
      <div class="prof"><button type="button" class="ava big" id="pav" title="Загрузить фото">${m.photo ? `<img src="${esc(photoURL(m.photo))}" alt="">` : ini}</button><input type="file" accept="image/*" hidden id="pfi">
        <div><b>${esc(m.name)}</b><span>${esc(m.role || 'Риелтор')} · ${mine.length} ${mine.length === 1 ? 'объект' : 'объектов'} на сайте</span><button type="button" class="btn sm gh" id="pph">${ic('cam')}${m.photo ? 'Сменить фото' : 'Загрузить фото'}</button></div></div>
      <form class="g g2 m1" id="pf" autocomplete="off" style="margin-top:14px">
        <div class="fl"><label>Имя на сайте</label><input class="inp" name="name" value="${esc(m.name || '')}" required></div>
        <div class="fl"><label>Телефон</label><input class="inp" name="phone" type="tel" value="${esc(m.phone || '')}" required><small>Это и ваш логин для входа в кабинет</small></div>
        <div class="fl"><label>WhatsApp, если другой номер</label><input class="inp" name="wa" type="tel" value="${esc(m.wa || '')}"></div>
        <div class="fl"><label>Instagram (без @)</label><input class="inp" name="insta" value="${esc(m.insta || '')}" placeholder="например, roza.realtor"></div>
        <div class="fl" style="grid-column:1/-1"><label>О себе</label><textarea class="inp" name="about" rows="4" maxlength="600" placeholder="Опыт, районы, в чём помогаете клиентам…">${esc(m.about || '')}</textarea></div>
      </form>
      <div class="savebar"><a class="btn gh" href="./#/agent/${encodeURIComponent(ME.id)}" target="_blank">${ic('ext')}Моя страница на сайте</a><button class="btn pr" id="psv">${ic('check')}Сохранить</button></div></div>`;
    const pick = () => $('#pfi').click();
    $('#pav').addEventListener('click', pick); $('#pph').addEventListener('click', pick);
    $('#pfi').addEventListener('change', async (e) => {
      if (!e.target.files[0]) return;
      try { toast('Загружаю фото…'); const r = await resize(e.target.files[0], 500, 0.86); m.photo = (await api('/admin/photo', { method: 'POST', body: r.blob, headers: { 'Content-Type': 'image/jpeg' } })).key; readF(); draw(); toast('Фото загружено — нажмите «Сохранить»'); } catch (er) { toast(er.message); }
    });
    $('#psv').addEventListener('click', async () => {
      readF();
      const btn = $('#psv'); btn.disabled = true;
      try {
        const old = ME.photo;
        const r = await api('/admin/me', { method: 'PUT', json: { name: m.name, phone: m.phone, wa: m.wa, insta: m.insta, about: m.about, photo: m.photo || '' } });
        ME = r.member;
        const i = A.C.team.findIndex((x) => x.id === ME.id); if (i >= 0) A.C.team[i] = ME;
        if (old && old !== ME.photo) api('/admin/photo?k=' + encodeURIComponent(old), { method: 'DELETE' }).catch(() => {});
        $('.ah .logo small').textContent = ME.name + ' · кабинет';
        toast('Сохранено — уже на сайте');
      } catch (er) { toast(er.message); } finally { btn.disabled = false; }
    });
  };
  const readF = () => { const F = $('#pf'); if (!F) return; ['name', 'phone', 'wa', 'insta', 'about'].forEach((k) => { m[k] = F[k].value.trim(); }); };
  draw();
}

/* ---------------- contacts tab ---------------- */
function contTab() {
  const c = A.C;
  const f = (k, label, ph = '') => `<div class="fl"><label>${label}</label><input class="inp" data-c="${k}" value="${esc(c[k] ?? '')}" placeholder="${esc(ph)}"></div>`;
  $('#main').innerHTML = `<div id="ctw"><div class="sec2" style="margin-top:18px"><h3>Контакты агентства</h3><div class="g g2 m1">
    ${f('phone', 'Главный телефон', '+7 702 628 96 89')}${f('wa', 'WhatsApp для заявок с сайта', '77026289689')}
    ${f('address', 'Адрес')}${f('address_kz', 'Адрес (каз.)')}
    ${f('hours', 'Режим работы')}${f('hours_kz', 'Режим работы (каз.)')}
    ${f('insta', 'Instagram (без @)')}${f('insta2', 'Второй Instagram (без @)')}
    ${f('gis', 'Ссылка на 2ГИС')}${f('map_q', 'Адрес для карты в контактах', 'Уральск, улица Женис 21')}
    ${f('rating', 'Рейтинг 2ГИС', '5.0')}${f('reviews_n', 'Количество отзывов в 2ГИС', '45')}
  </div></div>
  <div class="sec2"><h3>Отзывы на сайте</h3><div id="rv">${(c.reviews || []).map((r, i) => `<div class="rvi" data-i="${i}"><input class="inp" data-r="name" value="${esc(r.name)}" placeholder="Имя"><select class="inp" data-r="stars">${[5, 4, 3].map((s) => `<option ${+r.stars === s ? 'selected' : ''}>${s}</option>`).join('')}</select><button class="btn sm gh" data-rd>${ic('trash')}</button><textarea class="inp" data-r="text" rows="3">${esc(r.text)}</textarea></div>`).join('')}</div>
    <button class="btn gh sm" id="addr" style="margin-top:10px">${ic('plus')}Добавить отзыв</button></div>
  <div class="savebar"><button class="btn pr lg" id="savec">${ic('check')}Сохранить</button></div></div>`;
  $('#ctw').addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.c) c[el.dataset.c] = el.dataset.c === 'reviews_n' ? +digits(el.value) || 0 : el.value;
    if (el.dataset.r) { const r = c.reviews[+el.closest('.rvi').dataset.i]; r[el.dataset.r] = el.dataset.r === 'stars' ? +el.value : el.value; }
  });
  $('#ctw').addEventListener('change', (e) => { const el = e.target; if (el.dataset.r === 'stars') c.reviews[+el.closest('.rvi').dataset.i].stars = +el.value; });
  $('#rv').addEventListener('click', (e) => { const b = e.target.closest('[data-rd]'); if (!b) return; c.reviews.splice(+b.closest('.rvi').dataset.i, 1); contTab(); });
  $('#addr').addEventListener('click', () => { c.reviews.push({ name: '', text: '', stars: 5 }); contTab(); });
  $('#savec').addEventListener('click', async () => { c.reviews = c.reviews.filter((r) => r.name.trim() && r.text.trim()); try { await saveContent(); } catch (er) { toast(er.message); } });
}

/* ---------------- settings tab ---------------- */
function setTab() {
  $('#main').innerHTML = `<div class="sec2" style="margin-top:18px;max-width:520px"><h3>Сменить пароль</h3><form class="g" id="pw">
    <div class="fl"><label>Текущий пароль</label><input class="inp" type="password" name="old" autocomplete="current-password" required></div>
    <div class="fl"><label>Новый пароль</label><input class="inp" type="password" name="new" autocomplete="new-password" minlength="6" required></div>
    <div class="fl"><label>Повторите новый пароль</label><input class="inp" type="password" name="new2" autocomplete="new-password" required></div>
    <button class="btn pr" type="submit">Сменить пароль</button></form></div>
  ${isAg() ? '' : `<div class="sec2" style="max-width:520px"><h3>Хранилище фото</h3><p id="stor" style="margin:0 0 12px;color:var(--mut)">Считаю…</p><button class="btn gh" id="clean">Удалить неиспользуемые фото</button></div>`}
  <div class="sec2" style="max-width:520px"><h3>Тема админки</h3><div class="seg" style="max-width:260px"><button data-th="light">Светлая</button><button data-th="dark">Тёмная</button></div></div>
  <a class="promo" href="https://wa.me/77476128411?text=${encodeURIComponent('Здравствуйте! Вопрос по сайту АН Rayony 07')}" target="_blank" rel="noopener" style="max-width:520px"><b>Хотите похожий сайт для бизнеса? Нужна помощь с сайтом?</b><span>8 747 612 84 11</span></a>`;
  $$('[data-th]').forEach((b) => { b.classList.toggle('on', document.documentElement.dataset.theme === b.dataset.th); b.addEventListener('click', () => { document.documentElement.dataset.theme = b.dataset.th; try { localStorage.setItem('r7_theme', JSON.stringify(b.dataset.th)); } catch (e) {} setTab(); }); });
  $('#pw').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target;
    if (f.new.value !== f.new2.value) return toast('Новые пароли не совпадают');
    try { await api(isAg() ? '/admin/me/password' : '/admin/password', { method: 'POST', json: { old: f.old.value, new: f.new.value } }); f.reset(); toast('Пароль изменён'); } catch (er) { toast(er.message); }
  });
  if (isAg()) return;
  api('/admin/storage').then((s) => { $('#stor').textContent = `${s.files} файлов · ${(s.bytes / 1048576).toFixed(1)} МБ из 10 240 МБ бесплатно`; }).catch(() => { $('#stor').textContent = '—'; });
  $('#clean').addEventListener('click', async () => { try { const r = await api('/admin/cleanup', { method: 'POST' }); toast('Удалено файлов: ' + r.deleted); setTab(); } catch (er) { toast(er.message); } });
}

if (TOKEN) start(); else loginView();
})();
