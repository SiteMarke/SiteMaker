/* Тан-век — админ-панель: объекты с фото, контакты, команда, отзывы, услуги, вопросы и все тексты сайта. */
(() => {
'use strict';
const API = window.AV_API || '';
const clone = (x) => JSON.parse(JSON.stringify(x));
const DEF = { cfg: clone(window.AV || {}), objs: clone(window.OBJ || []) };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del: (k) => { try { localStorage.removeItem(k); } catch (e) {} } };
let TOKEN = LS.get('tv_admin');
const root = $('#root');
const P = {
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', l: '<path d="m15 18-6-6 6-6"/>', r: '<path d="m9 18 6-6-6-6"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>', edit: '<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>', eyeoff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>', ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  house: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>', chart: '<path d="M3 3v18h18"/><path d="M7 16v-5M12 16V8M17 16v-8"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>', phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>', text: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>', up: '<path d="m18 15-6-6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
};
const ic = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;
let toastT;
const toast = (m) => { $$('.toast').forEach((x) => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.appendChild(d); clearTimeout(toastT); toastT = setTimeout(() => d.remove(), 2600); };
async function api(path, opt = {}) {
  const h = { ...(opt.headers || {}) };
  if (TOKEN) h.Authorization = 'Bearer ' + TOKEN;
  if (opt.json !== undefined) { h['Content-Type'] = 'application/json'; opt.body = JSON.stringify(opt.json); }
  let r; try { r = await fetch(API + path, { method: opt.method || 'GET', headers: h, body: opt.body }); } catch (e) { throw new Error('Нет связи с сервером. Проверьте интернет'); }
  let d = {}; try { d = await r.json(); } catch (e) {}
  if (r.status === 401 && path !== '/login') { logout('Войдите снова'); throw new Error('Войдите снова'); }
  if (!r.ok) throw new Error(d.error || ('Ошибка ' + r.status));
  return d;
}
const photoURL = (k) => (!k ? '' : /^blob:|\//.test(k) ? k : API + '/p/' + k);
const A = { cfg: null, objs: [], hits: [], leads: null, oh: null, today: '', tab: 'home', sub: 'contacts', days: 7, q: '', ft: '', fs: '', lf: '' };
const isRent = (o) => (o.tags || []).includes('Аренда');
// счётчики по объекту за выбранный период: { id: { obj, wa, call } }
const ohMap = () => { const m = {}; ((A.oh || {})[A.days] || []).forEach((r) => { (m[r.o] = m[r.o] || { obj: 0, wa: 0, call: 0 })[r.k] = r.n; }); return m; };
const newLeads = () => (A.leads || []).filter((x) => x.st === 'new').length;
const TYPE = { flat: 'Квартира', 'new': 'Новостройка', house: 'Дом', com: 'Коммерция' }, STAT = { active: 'На сайте', hidden: 'Скрыт', sold: 'Продан' };
const phs = (o) => (Array.isArray(o.photos) ? o.photos : o.photos && o.photos.dir ? Array.from({ length: o.photos.n || 0 }, (_, i) => ({ b: `img/${o.photos.dir}/${i + 1}.webp`, t: `img/${o.photos.dir}/${i + 1}-s.webp` })) : []);
const otitle = (o) => [o.title || TYPE[o.type], o.area ? String(o.area).replace('.', ',') + ' м²' : '', o.floor ? o.floor + (o.floors ? '/' + o.floors : '') + ' эт.' : ''].filter(Boolean).join(' · ');
function logout(msg) { TOKEN = null; LS.del('tv_admin'); $$('.ed,.mdl').forEach((x) => x.remove()); document.body.style.overflow = ''; loginView(msg); }

/* ---------------- вход ---------------- */
function loginView(msg) {
  root.innerHTML = `<div class="login"><form id="lf"><div class="lgo"><img src="icon-192.png" alt="" style="height:60px;width:60px;border-radius:14px;margin:0 auto 8px;display:block"></div>
    <h1>Админ-панель</h1><p id="lp">Агентство «Тан-век». Введите пароль — откроется управление сайтом.</p>
    <input class="inp" type="password" name="p" placeholder="Пароль" autocomplete="current-password" required autofocus>
    <input class="inp" type="password" name="p2" placeholder="Повторите пароль" autocomplete="new-password" hidden style="margin-top:10px">
    <div class="err" id="le">${esc(msg || (API ? '' : 'Сервер админки ещё не подключён'))}</div><button class="btn pr lg blk" type="submit">Войти</button></form></div>`;
  let create = false;
  const setMode = () => { create = true; const f = $('#lf'); $('#lp').textContent = 'Первый вход: придумайте пароль для админки (минимум 8 символов). Запомните его — по нему вы будете входить.'; f.p.placeholder = 'Новый пароль'; f.p.autocomplete = 'new-password'; f.p2.hidden = false; f.p2.required = true; $('button', f).textContent = 'Создать пароль и войти'; };
  if (API) api('/status').then((d) => { if (d && d.pass === false) setMode(); }).catch(() => {});
  $('#lf').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target, b = $('button', f); $('#le').textContent = '';
    if (create) { if (f.p.value.length < 8) { $('#le').textContent = 'Пароль: минимум 8 символов'; return; } if (f.p.value !== f.p2.value) { $('#le').textContent = 'Пароли не совпадают'; return; } }
    b.disabled = true;
    try { const d = await api('/login', { method: 'POST', json: { password: f.p.value, create } }); TOKEN = d.token; LS.set('tv_admin', TOKEN); start(); } catch (er) { $('#le').textContent = er.message; } finally { b.disabled = false; }
  });
}

/* ---------------- каркас ---------------- */
const TABS0 = [['home', 'chart', 'Обзор'], ['leads', 'inbox', 'Заявки'], ['obj', 'list', 'Объекты'], ['site', 'globe', 'Сайт'], ['txt', 'text', 'Тексты'], ['set', 'gear', 'Настройки']];
let TABS = TABS0;
const leadBadge = () => { const b = $('[data-tab="leads"] span'), n = newLeads(); if (b) b.innerHTML = 'Заявки' + (n ? ` <i class="nb">${n}</i>` : ''); };
async function start() {
  root.innerHTML = `<div class="loading" style="margin:40px auto;max-width:600px"><div class="skel"></div></div>`;
  let d; try { d = await api('/admin/all'); } catch (e) { if (!TOKEN) return; root.innerHTML = `<div class="empty" style="margin:40px auto;max-width:520px"><b>${esc(e.message)}</b><button class="btn pr" onclick="location.reload()">Обновить</button></div>`; return; }
  A.hits = d.hits || []; A.today = d.today || '';
  A.leads = Array.isArray(d.leads) ? d.leads : null; A.oh = d.oh && d.oh[7] ? d.oh : null;
  TABS = TABS0.filter((t) => t[0] !== 'leads' || A.leads);
  const first = !d.cfg || !d.objs;
  A.cfg = { ...clone(DEF.cfg), ...(d.cfg || {}) }; if (!A.cfg.t) A.cfg.t = {}; adsFromT(A.cfg);
  A.objs = d.objs || DEF.objs.map((o) => ({ status: 'active', ...o }));
  if (first) { try { await api('/admin/cfg', { method: 'PUT', json: A.cfg }); await api('/admin/objs', { method: 'PUT', json: { objs: A.objs } }); } catch (e) {} }
  root.innerHTML = `<header class="ah"><div class="wrap"><a class="logo" href="./" target="_blank"><img src="icon-192.png" alt="" style="height:36px;width:36px;border-radius:9px"><span><b>ТАН-ВЕК</b><small>админ-панель</small></span></a>
    <nav class="atabs" style="--n:${TABS.length}">${TABS.map(([k, i, l]) => `<button data-tab="${k}">${ic(i)}<span>${l}</span></button>`).join('')}</nav>
    <div class="r"><a class="btn gh sm" href="./" target="_blank">${ic('ext')}<span>Сайт</span></a><button class="btn gh sm" id="lo">${ic('logout')}<span>Выйти</span></button></div></div></header>
    <main class="wrap" id="main" style="padding-top:6px;padding-bottom:110px"></main>`;
  $('#lo').addEventListener('click', () => logout());
  $$('[data-tab]').forEach((b) => b.addEventListener('click', () => { A.tab = b.dataset.tab; tab(); }));
  leadBadge(); tab();
}
function tab() {
  $$('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === A.tab));
  scrollTo(0, 0);
  ({ home: homeTab, leads: leadsTab, obj: objTab, site: siteTab, txt: txtTab, set: setTab })[A.tab]();
}
const adLink = (v) => { let u = String(v || '').trim().slice(0, 300); if (!u) return ''; if (/^@?[\w.]{2,40}$/.test(u) && u.indexOf('.') < 0) u = 'https://instagram.com/' + u.replace(/^@/, ''); else if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { const x = new URL(u); return /^https?:$/.test(x.protocol) && x.hostname.indexOf('.') > 0 ? x.href.slice(0, 300) : ''; } catch (e) { return ''; } };
const adsToT = (c) => { c.t = c.t || {}; Object.keys(c.t).forEach((k) => { if (/^ad\d+$/.test(k)) delete c.t[k]; }); c.ads = (c.ads || []).filter((x) => x && String(x.title || '').trim()).slice(0, 30).map((x, i) => ({ id: x.id || 'a' + Date.now().toString(36) + i, tag: String(x.tag || '').trim().slice(0, 40), title: String(x.title).trim().slice(0, 100), text: String(x.text || '').trim().slice(0, 600), phone: String(x.phone || '').trim().slice(0, 30), url: adLink(x.url), photo: /^[0-9a-f-]{36}\.jpg$/.test(x.photo || '') ? x.photo : '' })); c.ads.forEach((x, i) => { c.t['ad' + i] = JSON.stringify(x); }); };
const adsFromT = (c) => { if ((c.ads || []).length) return; c.ads = []; for (let i = 0; i < 30 && c.t && c.t['ad' + i]; i++) { try { const x = JSON.parse(c.t['ad' + i]); if (x && x.title) c.ads.push(x); } catch (e) {} } };
const saveCfg = async (msg) => { adsToT(A.cfg); const r = await api('/admin/cfg', { method: 'PUT', json: A.cfg }); if (A.cfg.ads.length && !(r.cfg.ads || []).length && !(r.cfg.t || {}).ad0) throw new Error('Партнёры не сохранились, попробуйте ещё раз'); const ads = A.cfg.ads; A.cfg = { ...A.cfg, ...r.cfg }; if (!(A.cfg.ads || []).length) A.cfg.ads = ads; toast(msg || 'Сохранено — уже на сайте'); };
const saveObjs = async (msg) => { const r = await api('/admin/objs', { method: 'PUT', json: { objs: A.objs } }); A.objs = r.objs; toast(msg || 'Сохранено — уже на сайте'); };

/* ---------------- обзор ---------------- */
const fmtD = (d) => { const [, m, dd] = d.split('-'); return +dd + ' ' + ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][+m - 1]; };
function barChart(title, sub, rows, keys, cls) {
  const vals = rows.map((r) => keys.reduce((s, k) => s + (r[k] || 0), 0)), max = Math.max(1, ...vals), W = 100 / rows.length, total = vals.reduce((a, b) => a + b, 0);
  const nice = max <= 2 ? 2 : max <= 4 ? 4 : Math.ceil(max / 4) * 4, step = Math.ceil(rows.length / 7);
  return `<div class="chart"><div class="ch-h"><div><b>${title}</b><small>${sub}</small></div><span class="tot">${nf(total)}</span></div>
    <div class="plot"><div class="grid"><span>${nice}</span><span>${Math.round(nice / 2)}</span><span>0</span></div><div class="bars">${rows.map((r, i) => `<div class="bc" style="width:${W}%" title="${esc(fmtD(r.d))}: ${vals[i]}"><i class="${cls}" style="height:${vals[i] ? Math.max((vals[i] / nice) * 100, 2) : 0}%"></i></div>`).join('')}</div></div>
    <div class="xl">${rows.map((r, i) => `<span style="width:${W}%">${i % step === 0 ? esc(fmtD(r.d)) : ''}</span>`).join('')}</div></div>`;
}
function homeTab() {
  const days = A.days, rows = [], base = A.today ? new Date(A.today + 'T00:00:00Z') : new Date();
  for (let i = days - 1; i >= 0; i--) { const d = new Date(base.getTime() - i * 864e5).toISOString().slice(0, 10), r = { d }; A.hits.forEach((h) => { if (h.d === d) r[h.k] = h.n; }); rows.push(r); }
  const sum = (k) => rows.reduce((a, r) => a + (r[k] || 0), 0), act = A.objs.filter((o) => o.status === 'active').length, nop = A.objs.filter((o) => o.status === 'active' && !phs(o).length).length;
  $('#main').innerHTML = `<div class="hello"><div><b>Здравствуйте!</b><span>Здесь вы управляете сайтом агентства: объекты и фото, цены, контакты, команда, отзывы и все тексты.</span></div>
    <div class="qa"><button class="btn y" id="hAdd">${ic('plus')}Добавить объект</button><a class="btn gl2" href="./" target="_blank">${ic('ext')}Открыть сайт</a></div></div>
    <div class="per"><span>Период:</span><div class="seg">${[7, 30, 90].map((n) => `<button data-d="${n}" class="${n === days ? 'on' : ''}">${n} дней</button>`).join('')}</div></div>
    <div class="stt">${[[act, 'объектов на сайте'], A.leads ? [newLeads(), 'новых заявок', 'leads'] : [nop, 'без фото'], [nf(sum('visit')), 'посещений за ' + days + ' дн.'], [sum('wa') + sum('call'), 'WhatsApp и звонков за ' + days + ' дн.']].map((k) => `<div${k[2] ? ` data-go="${k[2]}" style="cursor:pointer"` : ''}><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}</div>
    <div class="charts">${barChart('Посещения сайта', 'по дням, ' + days + ' дн.', rows, ['visit'], 'c-a')}${barChart('Нажатия WhatsApp и «Позвонить»', 'клиенты, которые написали или позвонили', rows, ['wa', 'call'], 'c-b')}</div>
    <div class="sec2" style="margin-top:16px"><h3>Объекты и партнёры</h3><p class="hint">За ${days} дн. карточки объектов открыли <b>${nf(sum('obj'))}</b> раз, на кнопки партнёров нажали <b>${nf(sum('ad'))}</b> раз.</p>${topObjs()}</div>`;
  $$('[data-go]').forEach((el) => el.addEventListener('click', () => { A.tab = el.dataset.go; tab(); }));
  $('#hAdd').addEventListener('click', () => { A.tab = 'obj'; tab(); editor(null); });
  $$('.per [data-d]').forEach((b) => b.addEventListener('click', () => { A.days = +b.dataset.d; homeTab(); }));
}

function topObjs() {
  if (!A.oh) return '';
  const m = ohMap(), l = A.objs.filter((o) => m[o.id] && (m[o.id].obj || m[o.id].wa || m[o.id].call)).sort((a, b) => m[b.id].obj - m[a.id].obj || (m[b.id].wa + m[b.id].call) - (m[a.id].wa + m[a.id].call)).slice(0, 7);
  if (!l.length) return `<p class="hint" style="margin-top:8px">Статистика по каждому объекту появится здесь, когда посетители начнут открывать карточки.</p>`;
  return `<h3 style="margin-top:16px">Самые просматриваемые за ${A.days} дн.</h3><div class="ol" style="margin-top:10px">${l.map((o) => { const ph = phs(o)[0], s = m[o.id]; return `<div class="oi sm"><div class="th">${ph ? `<img src="${esc(photoURL(ph.t || ph.b))}" loading="lazy" alt="">` : ic('house')}</div><div><div class="t">${esc(otitle(o))}</div><div class="s">${esc(o.addr || '')}</div></div><div class="oh"><span title="Открыли карточку">${ic('eye')}${nf(s.obj)}</span><span title="Нажали WhatsApp">WhatsApp ${s.wa}</span><span title="Нажали «Позвонить»">${ic('phone')}${s.call}</span></div></div>`; }).join('')}</div>`;
}

/* ---------------- заявки ---------------- */
const LK = { pick: 'Подбор жилья', sell: 'Продажа — оценка', view: 'Объект — перезвонить', call: 'Звонок', mort: 'Ипотека' }, LSTAT = { new: 'Новая', work: 'В работе', done: 'Закрыта' }, LCLS = { new: 'pending', work: 'active', done: 'hidden' };
const waNum = (p) => { let d = String(p || '').replace(/\D/g, ''); if (d.length === 10) d = '7' + d; return d.replace(/^8(\d{10})$/, '7$1'); };
const fmtTs = (ts) => { try { return new Date(ts).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
function leadsTab() {
  const L = A.leads || [], cnt = (s) => L.filter((x) => x.st === s).length, l = L.filter((x) => !A.lf || x.st === A.lf);
  $('#main').innerHTML = `<div class="stt" style="margin-top:18px">${[[cnt('new'), 'новых'], [cnt('work'), 'в работе'], [cnt('done'), 'закрыто'], [L.length, 'всего заявок']].map((k) => `<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}</div>
    <div class="per"><span>Показать:</span><div class="seg">${[['', 'Все'], ['new', 'Новые'], ['work', 'В работе'], ['done', 'Закрытые']].map(([k, t]) => `<button data-lf="${k}" class="${A.lf === k ? 'on' : ''}">${t}</button>`).join('')}</div></div>
    <div id="ll">${l.length ? l.map((x) => { const o = x.obj && A.objs.find((y) => y.id === x.obj), w = waNum(x.phone); return `<div class="ld" data-id="${x.id}">
      <div class="ld-h"><span class="st ${LCLS[x.st] || 'hidden'}">${LSTAT[x.st] || ''}</span><b>${esc(LK[x.kind] || 'Заявка')}</b><time>${esc(fmtTs(x.ts))}</time></div>
      <div class="ld-c"><span>${esc(x.name || 'Имя не указано')}</span><a href="tel:+${esc(w)}">${esc(x.phone)}</a></div>
      ${x.msg ? `<p class="ld-m">${esc(x.msg)}</p>` : ''}${o ? `<a class="ld-o" href="./#/o/${esc(o.id)}" target="_blank">${ic('house')}${esc(otitle(o))}${o.addr ? ' · ' + esc(o.addr) : ''}</a>` : ''}
      <textarea class="inp" rows="1" data-note placeholder="Заметка: о чём договорились, когда перезвонить">${esc(x.note || '')}</textarea>
      <div class="ld-a"><a class="btn sm pr" href="tel:+${esc(w)}">${ic('phone')}Позвонить</a><a class="btn sm gh" href="https://wa.me/${esc(w)}" target="_blank" rel="noopener">WhatsApp</a>
        ${x.st !== 'work' ? `<button class="btn sm gh" data-st="work">В работу</button>` : ''}${x.st !== 'done' ? `<button class="btn sm gh" data-st="done">${ic('check')}Закрыть</button>` : ''}${x.st !== 'new' ? `<button class="btn sm gh" data-st="new">Вернуть в новые</button>` : ''}
        <span style="flex:1"></span><button class="btn sm gh" data-del title="Удалить">${ic('trash')}</button></div></div>`; }).join('')
      : `<div class="empty"><b>${L.length ? 'В этом списке пусто' : 'Заявок пока нет'}</b>Сюда попадают заявки с сайта: подбор жилья, оценка для продажи и «перезвоните мне» из карточки объекта.</div>`}</div>`;
  $$('[data-lf]').forEach((b) => b.addEventListener('click', () => { A.lf = b.dataset.lf; leadsTab(); }));
  const put = async (x, msg) => { await api('/admin/lead', { method: 'PUT', json: { id: x.id, st: x.st, note: x.note || '' } }); if (msg) toast(msg); leadBadge(); };
  $('#ll').addEventListener('click', async (e) => {
    const c = e.target.closest('.ld'); if (!c) return; const x = L.find((y) => String(y.id) === c.dataset.id); if (!x) return;
    const sb = e.target.closest('[data-st]'), db = e.target.closest('[data-del]');
    try {
      if (sb) { const was = x.st; x.st = sb.dataset.st; x.note = $('[data-note]', c).value.trim(); try { await put(x, 'Статус: ' + LSTAT[x.st].toLowerCase()); } catch (er) { x.st = was; throw er; } leadsTab(); }
      if (db) { if (!confirm('Удалить заявку от ' + (x.name || x.phone) + '? Это нельзя отменить.')) return; await api('/admin/lead?id=' + x.id, { method: 'DELETE' }); A.leads.splice(A.leads.indexOf(x), 1); toast('Заявка удалена'); leadBadge(); leadsTab(); }
    } catch (er) { toast(er.message); }
  });
  $('#ll').addEventListener('change', async (e) => { if (!e.target.matches('[data-note]')) return; const c = e.target.closest('.ld'), x = L.find((y) => String(y.id) === c.dataset.id); if (!x) return; x.note = e.target.value.trim(); try { await put(x, 'Заметка сохранена'); } catch (er) { toast(er.message); } });
}

/* ---------------- объекты ---------------- */
function objTab() {
  const it = A.objs;
  $('#main').innerHTML = `<div class="stt" style="margin-top:18px">${[[it.filter((o) => o.status === 'active').length, 'на сайте'], [it.filter((o) => o.status === 'hidden').length, 'скрыто'], [it.filter((o) => o.status === 'sold').length, 'продано'], [it.filter((o) => o.status === 'active' && !phs(o).length).length, 'без фото']].map((k) => `<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}</div>
    <div class="tools"><input class="inp" id="q" placeholder="Поиск: адрес, ЖК, цена…" value="${esc(A.q)}">
      <select class="inp" id="fs"><option value="">Все статусы</option>${Object.entries(STAT).map(([k, v]) => `<option value="${k}" ${A.fs === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
      <select class="inp" id="ft"><option value="">Все типы</option>${Object.entries(TYPE).map(([k, v]) => `<option value="${k}" ${A.ft === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
      <button class="btn pr" id="add">${ic('plus')}Добавить объект</button></div>
    <div class="per" style="margin:10px 0 12px">${A.oh ? `<span>Просмотры за:</span><div class="seg">${[7, 30, 90].map((n) => `<button data-d="${n}" class="${n === A.days ? 'on' : ''}">${n} дней</button>`).join('')}</div>` : ''}<span class="ordh">Порядок на сайте — как в этом списке, отмеченные ⭐ идут первыми. Стрелки ${ic('up')}${ic('down')} двигают объект.</span></div><div class="ol" id="ol"></div>`;
  $$('.per [data-d]').forEach((b) => b.addEventListener('click', () => { A.days = +b.dataset.d; objTab(); }));
  const draw = () => {
    const q = A.q.toLowerCase(), m = ohMap(), free = !q && !A.fs && !A.ft;
    const l = A.objs.filter((o) => (!A.fs || o.status === A.fs) && (!A.ft || o.type === A.ft) && (!q || (otitle(o) + ' ' + (o.jk || '') + ' ' + (o.addr || '') + ' ' + o.price).toLowerCase().includes(q)));
    $('#ol').innerHTML = l.length ? l.map((o) => { const ph = phs(o)[0]; return `<div class="oi" data-id="${esc(o.id)}"><div class="th">${ph ? `<img src="${esc(photoURL(ph.t || ph.b))}" loading="lazy" alt="">` : ic('house')}${phs(o).length ? `<span>${phs(o).length}</span>` : ''}</div>
      <div><b>${o.price ? nf(o.price) + ' ₸' : 'Цена по запросу'}</b><div class="t"><span class="st ${o.status === 'active' ? 'active' : o.status === 'sold' ? 'sold' : 'hidden'}">${STAT[o.status] || ''}</span>${esc(otitle(o))}</div>
      <div class="s">${isRent(o) ? 'Аренда · ' : ''}${esc(TYPE[o.type])}${o.jk ? ' · ' + esc(o.jk) : ''}${o.addr ? ' · ' + esc(o.addr) : ''}${o.top ? ' · ⭐ в топе' : ''}${o.video ? ' · видео' : ''}</div>
      ${A.oh ? `<div class="oh"><span title="Открыли карточку">${ic('eye')}${nf((m[o.id] || {}).obj || 0)}</span><span title="Нажали WhatsApp">WhatsApp ${(m[o.id] || {}).wa || 0}</span><span title="Нажали «Позвонить»">${ic('phone')}${(m[o.id] || {}).call || 0}</span></div>` : ''}</div>
      <div class="acts"><button class="btn sm pr" data-a="edit">${ic('edit')}Изменить</button>${o.status === 'hidden' ? `<button class="btn sm gh" data-a="show">${ic('eye')}Показать</button>` : `<button class="btn sm gh" data-a="hide">${ic('eyeoff')}Скрыть</button>`}
        ${o.status !== 'sold' ? `<button class="btn sm gh" data-a="sold">${ic('check')}Продано</button>` : ''}${free ? `<button class="btn sm gh" data-a="up" title="Выше">${ic('up')}</button><button class="btn sm gh" data-a="down" title="Ниже">${ic('down')}</button>` : ''}<button class="btn sm gh" data-a="copy" title="Копия">${ic('copy')}</button><a class="btn sm gh" href="./#/o/${esc(o.id)}" target="_blank" title="Открыть на сайте">${ic('ext')}</a><button class="btn sm gh" data-a="del" title="Удалить">${ic('trash')}</button></div></div>`; }).join('') : `<div class="empty"><b>Объектов нет</b>Нажмите «Добавить объект».</div>`;
  };
  draw();
  $('#q').addEventListener('input', (e) => { A.q = e.target.value; draw(); });
  $('#fs').addEventListener('change', (e) => { A.fs = e.target.value; draw(); }); $('#ft').addEventListener('change', (e) => { A.ft = e.target.value; draw(); });
  $('#add').addEventListener('click', () => editor(null));
  $('#ol').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const id = b.closest('.oi').dataset.id, i = A.objs.findIndex((x) => x.id === id), o = A.objs[i]; if (!o) return; const a = b.dataset.a;
    if (a === 'edit') return editor(o);
    if (a === 'copy') return editor({ ...clone(o), id: '', photos: [], title: o.title }, true);
    try {
      if (a === 'up' || a === 'down') { const j = i + (a === 'up' ? -1 : 1); if (j < 0 || j >= A.objs.length) return; const prev = A.objs.slice(); [A.objs[i], A.objs[j]] = [A.objs[j], A.objs[i]]; try { await saveObjs('Порядок сохранён'); } catch (er) { A.objs = prev; throw er; } draw(); return; }
      if (a === 'del') { if (!confirm('Удалить объект «' + otitle(o) + '» вместе с фото? Это нельзя отменить.')) return; A.objs.splice(i, 1); await saveObjs('Удалено'); }
      else { o.status = { hide: 'hidden', show: 'active', sold: 'sold' }[a]; await saveObjs(a === 'sold' ? 'Отмечено как продано — снято с сайта' : a === 'hide' ? 'Скрыто с сайта' : 'Показано на сайте'); }
      objTab();
    } catch (er) { toast(er.message); }
  });
}
async function shrink(file, max, q) {
  const bmp = await createImageBitmap(file).catch(() => null); if (!bmp) throw new Error('Не удалось открыть фото');
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Не удалось сжать фото'))), 'image/jpeg', q));
}
const upload = async (blob) => (await api('/admin/photo', { method: 'POST', body: blob, headers: { 'Content-Type': 'image/jpeg' } })).key;
function editor(o, isCopy) {
  const isNew = !o || isCopy; o = o ? clone(o) : { type: 'flat', status: 'active', agent: (A.cfg.team[0] || {}).id || '' };
  let photos = isCopy ? [] : phs(o).map((p) => ({ ...p })), busy = 0;
  const d = document.createElement('div'); d.className = 'ed';
  const v = (k) => esc(o[k] == null ? '' : o[k]), fl = (l, k, ph, t) => `<div class="fl"><label>${l}</label><input class="inp" name="${k}" value="${v(k)}" placeholder="${esc(ph || '')}" ${t || ''}></div>`;
  d.innerHTML = `<div class="eh"><button class="btn gh sm" data-close>${ic('x')}</button><b>${isNew ? 'Новый объект' : 'Объект'}</b>${!isNew ? `<a class="btn gh sm" href="./#/o/${esc(o.id)}" target="_blank">${ic('ext')}На сайте</a>` : ''}</div>
  <form class="eb" id="ef" autocomplete="off">
    <div class="sec2"><h3>Основное</h3><div class="g g2 m1">
      <div class="fl"><label>Тип</label><select class="inp" name="type">${Object.entries(TYPE).map(([k, l]) => `<option value="${k}" ${o.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="fl"><label>Статус</label><select class="inp" name="status">${Object.entries(STAT).map(([k, l]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="fl"><label>Сделка</label><select class="inp" name="deal"><option value="sale">Продажа</option><option value="rent" ${isRent(o) ? 'selected' : ''}>Аренда — цена за месяц</option></select></div>
      ${fl('Название *', 'title', '2-комнатная квартира')}${fl('Цена, ₸ (аренда — за месяц; пусто — «по запросу»)', 'price', '35000000', 'inputmode="numeric"')}
      ${fl('Комнат', 'rooms', '2', 'inputmode="numeric"')}${fl('ЖК', 'jk', 'ЖК «Столичный»')}
      ${fl('Адрес', 'addr', 'пр. Назарбаева, 46')}<div class="fl"><label>Специалист</label><select class="inp" name="agent">${A.cfg.team.map((t) => `<option value="${esc(t.id)}" ${o.agent === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></div>
    </div></div>
    <div class="sec2"><h3>Параметры</h3><div class="g g2 m1">${fl('Площадь, м²', 'area', '67', 'inputmode="decimal"')}${fl('Кухня, м²', 'kitchen', '', 'inputmode="decimal"')}${fl('Этаж', 'floor', '6')}${fl('Этажей в доме', 'floors', '10', 'inputmode="numeric"')}
      ${fl('Год постройки', 'year', '2024', 'inputmode="numeric"')}${fl('Материал стен', 'wall', 'кирпич')}${fl('Участок, соток', 'land', '', 'inputmode="decimal"')}${fl('Видео из Instagram (ссылка на Reels)', 'video', 'https://www.instagram.com/reel/…')}</div>
      <div class="flags" style="margin-top:12px"><label><input type="checkbox" name="top" ${o.top ? 'checked' : ''}> ⭐ Показывать в начале каталога</label></div></div>
    <div class="sec2"><h3>Фото <small>первое — обложка</small></h3>
      <div class="drop" id="drop"><input type="file" accept="image/*" multiple hidden id="fi"><b>Фото объекта без надписей</b><span>Можно выбрать сразу несколько. Сжимаются сами.</span><button type="button" class="btn pr" id="pick">${ic('plus')}Выбрать фото</button></div>
      <div class="phs" id="phs"></div></div>
    <div class="sec2"><h3>Описание</h3><div class="g" style="grid-template-columns:1fr">
      <div class="fl"><label>Короткие метки на карточке — через запятую</label><input class="inp" name="tags" value="${esc((o.tags || []).filter((t) => t !== 'Аренда').join(', '))}" placeholder="С ремонтом, Вид на Иртыш"></div>
      <div class="fl"><label>Преимущества — каждое с новой строки</label><textarea class="inp" name="feat" rows="6" placeholder="Современный ремонт&#10;Мебель и техника остаются">${esc((o.feat || []).join('\n'))}</textarea></div>
      <div class="fl"><label>Описание объекта</label><textarea class="inp" name="text" rows="5" placeholder="Расскажите об объекте своими словами">${v('text')}</textarea></div></div></div>
  </form><div class="ebar"><button class="btn gh" data-close>Отмена</button><button class="btn pr" id="save">${ic('check')}Сохранить</button></div>`;
  document.body.appendChild(d); document.body.style.overflow = 'hidden';
  const F = $('#ef', d);
  const drawPh = () => { $('#phs', d).innerHTML = photos.map((p, i) => `<div class="pht${p.up ? ' up' : ''}">${p.up ? `<div class="upl">Загрузка…</div>` : `<img src="${esc(photoURL(p.t || p.b))}" alt="">`}${i === 0 && !p.up ? '<span class="cv">Обложка</span>' : ''}${p.up ? '' : `<div class="pa"><span style="display:flex;gap:4px"><button type="button" data-pm="${i}" data-d="-1">${ic('l')}</button><button type="button" data-pm="${i}" data-d="1">${ic('r')}</button></span><button type="button" data-pd="${i}">${ic('trash')}</button></div>`}</div>`).join(''); };
  drawPh();
  const addFiles = async (files) => {
    for (const f of [...files].slice(0, 40 - photos.length)) {
      const slot = { up: 1 }; photos.push(slot); busy++; drawPh();
      try { const [b, t] = await Promise.all([shrink(f, 1600, 0.82), shrink(f, 520, 0.78)]); slot.b = await upload(b); slot.t = await upload(t); delete slot.up; slot.fresh = 1; }
      catch (er) { photos.splice(photos.indexOf(slot), 1); toast(er.message); }
      busy--; drawPh();
    }
  };
  $('#pick', d).addEventListener('click', () => $('#fi', d).click());
  $('#fi', d).addEventListener('change', (e) => { addFiles(e.target.files); e.target.value = ''; });
  $('#phs', d).addEventListener('click', (e) => {
    const m = e.target.closest('[data-pm]'), x = e.target.closest('[data-pd]');
    if (m) { const i = +m.dataset.pm, j = i + +m.dataset.d; if (j < 0 || j >= photos.length) return; [photos[i], photos[j]] = [photos[j], photos[i]]; drawPh(); }
    if (x) { photos.splice(+x.dataset.pd, 1); drawPh(); }
  });
  const close = (saved) => { if (!saved) photos.filter((p) => p.fresh).forEach((p) => [p.b, p.t].forEach((k) => api('/admin/photo?k=' + encodeURIComponent(k), { method: 'DELETE' }).catch(() => {}))); d.remove(); document.body.style.overflow = ''; };
  $$('[data-close]', d).forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); close(false); }));
  $('#save', d).addEventListener('click', async () => {
    if (busy) return toast('Подождите, фото ещё загружаются');
    if (!F.title.value.trim()) { F.title.focus(); return toast('Укажите название объекта'); }
    const num = (k) => Number(String(F[k].value).replace(',', '.').replace(/[^\d.]/g, '')) || 0, vid = (F.video.value.match(/(?:reels?|p)\/([A-Za-z0-9_-]+)/) || [])[1] || F.video.value.trim().replace(/[^A-Za-z0-9_-]/g, '');
    const b = { id: isNew ? 'o' + Date.now().toString(36) : o.id, type: F.type.value, status: F.status.value, title: F.title.value.trim(), price: num('price'), rooms: num('rooms'), jk: F.jk.value.trim(), addr: F.addr.value.trim(), agent: F.agent.value,
      area: num('area'), kitchen: num('kitchen'), floor: F.floor.value.trim(), floors: num('floors'), year: num('year'), wall: F.wall.value.trim(), land: num('land'), video: vid, top: F.top.checked,
      tags: (F.deal.value === 'rent' ? ['Аренда'] : []).concat(F.tags.value.split(',').map((s) => s.trim()).filter((s) => s && s !== 'Аренда')).slice(0, 8), feat: F.feat.value.split('\n').map((s) => s.trim()).filter(Boolean), text: F.text.value.trim(), photos: photos.map((p) => ({ b: p.b, t: p.t })) };
    const btn = $('#save', d); btn.disabled = true;
    const prev = clone(A.objs);
    try { if (isNew) A.objs.unshift(b); else A.objs[A.objs.findIndex((x) => x.id === o.id)] = b; await saveObjs(); close(true); objTab(); } catch (er) { A.objs = prev; toast(er.message); btn.disabled = false; }
  });
}

/* ---------------- сайт: контакты, команда, отзывы, услуги, вопросы ---------------- */
const SUBS = [['contacts', 'Контакты'], ['team', 'Команда'], ['reviews', 'Отзывы'], ['sv', 'Услуги'], ['faq', 'Вопросы'], ['ads', 'Партнёры'], ['opts', 'Настройки сайта']];
const SECT = [['pick', 'Подбор жилья'], ['sell', 'Продажа'], ['services', 'Услуги'], ['check', 'Мысли риэлтора'], ['mortgage', 'Ипотека'], ['team', 'Команда'], ['reviews', 'Отзывы'], ['sold', 'Проданные объекты'], ['faq', 'Вопросы']];
function optsTab() {
  const t = A.cfg.t = A.cfg.t || {}, hid = String(t.x_hide || '').split(',').map((s) => s.trim()).filter(Boolean);
  const f = (l, k, ph, extra) => `<div class="fl"><label>${l}</label><input class="inp" data-x="${k}" value="${esc(t[k] || '')}" placeholder="${esc(ph || '')}" ${extra || ''}></div>`;
  $('#main').innerHTML = `<div class="subt">${SUBS.map(([s, l]) => `<button data-s="${s}" class="${s === 'opts' ? 'on' : ''}">${l}</button>`).join('')}</div><p class="hint">Ипотечный калькулятор, заголовок для Google, соцсети и какие разделы показывать на сайте.</p>
    <div class="sec2"><h3>Ипотечный калькулятор</h3><p class="hint">С этими значениями калькулятор открывается, и по ним считается подсказка «В ипотеку — примерно…» у каждого объекта. Пустое поле — значение по умолчанию.</p>
      <div class="g g2 m1">${f('Ставка, % годовых', 'x_rate', '16', 'inputmode="decimal"')}${f('Первоначальный взнос, %', 'x_down', '20', 'inputmode="numeric"')}${f('Срок, лет', 'x_years', '15', 'inputmode="numeric"')}</div></div>
    <div class="sec2"><h3>Поиск в Google</h3><p class="hint">Заголовок и описание, которые поисковик показывает в результатах. Пустое поле — как сейчас.</p>
      <div class="g" style="grid-template-columns:1fr">${f('Заголовок сайта', 'x_seo_t', 'Тан-век — агентство недвижимости в Павлодаре: квартиры, дома, ипотека', 'maxlength="110"')}
      <div class="fl"><label>Описание сайта</label><textarea class="inp" data-x="x_seo_d" rows="3" maxlength="300" placeholder="Агентство недвижимости «Тан-век» в Павлодаре: квартиры, дома и коммерция, ипотека…">${esc(t.x_seo_d || '')}</textarea></div></div></div>
    <div class="sec2"><h3>Соцсети</h3><p class="hint">Ссылки появятся в блоке «Контакты». Instagram задаётся во вкладке «Контакты».</p>
      <div class="g g2 m1">${f('TikTok', 'x_tt', 'tiktok.com/@…')}${f('YouTube', 'x_yt', 'youtube.com/@…')}${f('Telegram', 'x_tg', 't.me/…')}${f('Facebook', 'x_fb', 'facebook.com/…')}</div></div>
    <div class="sec2"><h3>Разделы сайта</h3><p class="hint">Снимите галочку — раздел и его пункт в меню исчезнут с сайта. Каталог объектов и контакты показываются всегда. «Проданные объекты» видны, когда есть объекты со статусом «Продан».</p>
      <div class="flags">${SECT.map(([k, l]) => `<label><input type="checkbox" data-sec="${k}" ${(k === 'sold' ? t.x_sold !== '0' : !hid.includes(k)) ? 'checked' : ''}> ${l}</label>`).join('')}</div></div>
    <div class="bar2"><button class="btn pr lg" id="osv">${ic('check')}Сохранить</button></div>`;
  $$('.subt [data-s]').forEach((b) => b.addEventListener('click', () => { A.sub = b.dataset.s; siteTab(); }));
  $('#osv').addEventListener('click', async (e) => {
    const val = (k) => ($(`[data-x="${k}"]`) || {}).value.trim(), num = (k, lo, hi, name) => { const s = val(k); if (!s) return ''; const n = parseFloat(s.replace(',', '.')); if (!isFinite(n) || n < lo || n > hi) throw new Error(`${name}: укажите число от ${lo} до ${hi}`); return String(n); };
    const t = A.cfg.t = A.cfg.t || {}, prev = clone(t);
    try {
      const nx = { x_rate: num('x_rate', 1, 40, 'Ставка'), x_down: num('x_down', 0, 90, 'Первоначальный взнос'), x_years: num('x_years', 1, 30, 'Срок'), x_seo_t: val('x_seo_t'), x_seo_d: val('x_seo_d') };
      for (const k of ['x_tt', 'x_yt', 'x_tg', 'x_fb']) { const s = val(k); nx[k] = s ? adLink(s) : ''; if (s && !nx[k]) throw new Error('Проверьте ссылку: ' + s); }
      nx.x_hide = $$('[data-sec]').filter((c) => c.dataset.sec !== 'sold' && !c.checked).map((c) => c.dataset.sec).join(','); nx.x_sold = $('[data-sec="sold"]').checked ? '' : '0';
      Object.keys(nx).forEach((k) => { if (nx[k]) t[k] = nx[k]; else delete t[k]; });
      e.target.disabled = true; await saveCfg(); optsTab();
    } catch (er) { A.cfg.t = prev; toast(er.message); e.target.disabled = false; }
  });
}
function siteTab() {
  if (A.sub === 'opts') return optsTab();
  const c = A.cfg, inp = (l, k, ph) => `<div class="fl"><label>${l}</label><input class="inp" data-k="${k}" value="${esc(c[k] == null ? '' : c[k])}" placeholder="${esc(ph || '')}"></div>`;
  const rows = { team: (t) => `<div class="g g2 m1"><input class="inp" data-f="name" value="${esc(t.name || '')}" placeholder="Имя и фамилия"><input class="inp" data-f="role" value="${esc(t.role || '')}" placeholder="Должность"><input class="inp" data-f="phone" value="${esc(t.phone || '')}" placeholder="+7 7__ ___ __ __"></div><textarea class="inp" data-f="note" rows="2" placeholder="Чем занимается — одна-две фразы">${esc(t.note || '')}</textarea>`,
    reviews: (r) => `<input class="inp" data-f="name" value="${esc(r.name || '')}" placeholder="Имя клиента"><textarea class="inp" data-f="text" rows="3" placeholder="Текст отзыва">${esc(r.text || '')}</textarea>`,
    sv: (s) => `<div class="g g2 m1"><input class="inp" data-f="0" value="${esc(s[0] || '')}" placeholder="Значок, например 🔑" style="max-width:140px"><input class="inp" data-f="1" value="${esc(s[1] || '')}" placeholder="Название услуги"></div><textarea class="inp" data-f="2" rows="2" placeholder="Описание">${esc(s[2] || '')}</textarea><input class="inp" data-f="3" value="${esc(s[3] || '')}" placeholder="Текст, с которым клиент напишет в WhatsApp">`,
    ads: (x) => `<div class="adph">${x.photo ? `<img src="${esc(photoURL(x.photo))}" alt="">` : '<span>Нет фото</span>'}<div><button type="button" class="btn sm gh" data-up>${ic('plus')}${x.photo ? 'Заменить фото' : 'Загрузить фото'}</button>${x.photo ? `<button type="button" class="btn sm gh" data-nop>${ic('trash')}Убрать фото</button>` : ''}<small>Логотип партнёра или фото ЖК, без лишних надписей</small></div><input type="file" accept="image/*" hidden></div>
      <div class="g g2 m1"><input class="inp" data-f="title" value="${esc(x.title || '')}" placeholder="Название: ЖК или компания"><input class="inp" data-f="tag" value="${esc(x.tag || '')}" placeholder="Метка: Новостройка, Ремонт, Магазин…"></div>
      <textarea class="inp" data-f="text" rows="3" placeholder="Коротко: что предлагает партнёр и чем полезен клиенту">${esc(x.text || '')}</textarea>
      <div class="g g2 m1"><input class="inp" data-f="phone" value="${esc(x.phone || '')}" placeholder="Телефон или WhatsApp партнёра"><input class="inp" data-f="url" value="${esc(x.url || '')}" placeholder="Сайт или Instagram партнёра"></div>`,
    faq: (f) => `<input class="inp" data-f="0" value="${esc(f[0] || '')}" placeholder="Вопрос"><textarea class="inp" data-f="1" rows="3" placeholder="Ответ">${esc(f[1] || '')}</textarea>` };
  const HINT = { contacts: 'Телефоны, адрес и рейтинг — меняются сразу везде на сайте.', team: 'Кого показать в блоке «Команда» и в карточках объектов.', reviews: 'Отзывы клиентов в блоке «Нам доверяют».', sv: 'Карточки в блоке «Чем мы поможем».', faq: 'Блок «Частые вопросы».', ads: 'Блок «Партнёры» на сайте: ЖК застройщиков и компании, которые вы рекомендуете. Пока список пуст, блока на сайте нет. Сколько раз посетители нажали на партнёров — видно в «Обзоре».' };
  const k = A.sub, isArr = k !== 'contacts', pair = k === 'sv' || k === 'faq';
  $('#main').innerHTML = `<div class="subt">${SUBS.map(([s, l]) => `<button data-s="${s}" class="${s === k ? 'on' : ''}">${l}</button>`).join('')}</div><p class="hint">${HINT[k]}</p>
    ${!isArr ? `<div class="sec2"><div class="g g2 m1">${inp('Главный телефон', 'phone', '+7 778 255 93 22')}${inp('Второй телефон', 'phone2')}${inp('WhatsApp для заявок (только цифры)', 'wa', '77056207681')}${inp('Режим работы', 'hours')}${inp('Instagram (без @)', 'insta')}${inp('Ссылка на 2ГИС', 'gis')}${inp('Рейтинг в 2ГИС', 'rating', '5.0')}${inp('Сколько оценок в 2ГИС', 'reviews_n', '27')}</div>
      <div class="fl" style="margin-top:12px"><label>Адрес офиса</label><input class="inp" data-k="address" value="${esc(c.address || '')}"></div></div>`
    : `<div id="rows">${(c[k] || []).map((x, i) => `<div class="row2" data-i="${i}">${rows[k](x)}<div class="rt"><button type="button" class="btn sm gh" data-mv="-1">${ic('up')}</button><button type="button" class="btn sm gh" data-mv="1">${ic('down')}</button><span style="flex:1"></span><button type="button" class="btn sm gh" data-rm>${ic('trash')}Удалить</button></div></div>`).join('')}</div><button class="btn gh" id="addRow">${ic('plus')}Добавить</button>`}
    <div class="bar2"><button class="btn pr lg" id="sv">${ic('check')}Сохранить</button></div>`;
  $$('.subt [data-s]').forEach((b) => b.addEventListener('click', () => { A.sub = b.dataset.s; siteTab(); }));
  const read = () => { if (!isArr) { $$('[data-k]').forEach((el) => { c[el.dataset.k] = el.value.trim(); }); return; } c[k] = $$('#rows .row2').map((r, i) => { const old = (A.cfg[k] || [])[+r.dataset.i]; if (pair) return [0, 1, 2, 3].slice(0, k === 'sv' ? 4 : 2).map((n) => ($(`[data-f="${n}"]`, r) || {}).value || ''); const o = { ...(old && !Array.isArray(old) ? old : {}) }; $$('[data-f]', r).forEach((el) => { o[el.dataset.f] = el.value.trim(); }); if ((k === 'team' || k === 'ads') && !o.id) o.id = (k === 'ads' ? 'a' : 'm') + Date.now().toString(36) + i; return o; }); };
  if (isArr) {
    $('#addRow').addEventListener('click', () => { read(); c[k].push(pair ? ['', '', '', ''].slice(0, k === 'sv' ? 4 : 2) : {}); siteTab(); scrollTo(0, document.body.scrollHeight); });
    $('#rows').addEventListener('change', async (e) => {
      const fi = e.target; if (fi.type !== 'file' || !fi.files[0]) return; const r = fi.closest('.row2'), i = $$('#rows .row2').indexOf(r), b = $('[data-up]', r);
      read(); b.disabled = true; b.textContent = 'Загрузка…';
      try { c[k][i].photo = await upload(await shrink(fi.files[0], 1400, 0.82)); toast('Фото добавлено — нажмите «Сохранить»'); } catch (er) { toast(er.message); }
      siteTab();
    });
    $('#rows').addEventListener('click', (e) => { const r = e.target.closest('.row2'); if (!r) return; const i = $$('#rows .row2').indexOf(r), mv = e.target.closest('[data-mv]'); if (e.target.closest('[data-up]')) { $('input[type=file]', r).click(); return; } if (e.target.closest('[data-nop]')) { read(); c[k][i].photo = ''; siteTab(); return; } if (e.target.closest('[data-rm]')) { read(); c[k].splice(i, 1); siteTab(); } else if (mv) { const j = i + +mv.dataset.mv; if (j < 0 || j >= c[k].length) return; read(); [c[k][i], c[k][j]] = [c[k][j], c[k][i]]; siteTab(); } });
  }
  $('#sv').addEventListener('click', async (e) => { read(); if (k === 'team' && !c.team.filter((t) => t.name).length) return toast('Оставьте хотя бы одного человека в команде'); e.target.disabled = true; try { await saveCfg(); siteTab(); } catch (er) { toast(er.message); e.target.disabled = false; } });
}

/* ---------------- тексты сайта ---------------- */
const SECN = { hero: 'Первый экран', objects: 'Каталог', pick: 'Подбор жилья', sell: 'Продажа', services: 'Услуги', check: 'Блок «Мысли риэлтора»', mortgage: 'Ипотека', team: 'Команда', reviews: 'Отзывы', faq: 'Вопросы', contacts: 'Контакты', partners: 'Партнёры', sold: 'Проданные объекты' };
let TXT = null;
async function txtTab() {
  $('#main').innerHTML = `<div class="loading" style="margin-top:20px"><div class="skel"></div></div>`;
  if (!TXT) { try { const doc = new DOMParser().parseFromString(await (await fetch('./', { cache: 'no-cache' })).text(), 'text/html'); TXT = $$('[data-t]', doc).map((el) => ({ k: el.getAttribute('data-t'), d: el.textContent.trim(), s: (el.closest('section[id]') || {}).id || 'hero' })); } catch (e) { $('#main').innerHTML = `<div class="empty"><b>Не удалось загрузить тексты сайта</b></div>`; return; } }
  if (A.tab !== 'txt') return;
  const t = A.cfg.t || {}, groups = {}; TXT.forEach((x) => { (groups[x.s] = groups[x.s] || []).push(x); });
  $('#main').innerHTML = `<div class="sec-h" style="margin-top:18px"><div><h2>Тексты сайта</h2><p>Каждое поле — надпись на сайте. Поменяйте текст и нажмите «Сохранить». Чтобы вернуть как было, сотрите своё и сохраните.</p></div></div>
    ${Object.keys(groups).map((s) => `<div class="sec2"><h3>${esc(SECN[s] || s)}</h3>${groups[s].map((x) => `<div class="tx"><label>Сейчас по умолчанию: «${esc(x.d.length > 70 ? x.d.slice(0, 70) + '…' : x.d)}»</label><textarea class="inp" data-t="${esc(x.k)}" rows="${x.d.length > 90 ? 3 : 1}" placeholder="${esc(x.d)}">${esc(t[x.k] || x.d)}</textarea></div>`).join('')}</div>`).join('')}
    <div class="bar2"><button class="btn pr lg" id="tsv">${ic('check')}Сохранить тексты</button></div>`;
  $('#tsv').addEventListener('click', async (e) => {
    const o = {}; $$('textarea[data-t]').forEach((el) => { const x = TXT.find((y) => y.k === el.dataset.t), val = el.value.trim(); if (val && x && val !== x.d) o[x.k] = val; });
    Object.keys(A.cfg.t || {}).forEach((k) => { if (!TXT.some((y) => y.k === k)) o[k] = A.cfg.t[k]; });
    A.cfg.t = o; e.target.disabled = true; try { await saveCfg('Тексты сохранены — уже на сайте'); txtTab(); } catch (er) { toast(er.message); e.target.disabled = false; }
  });
}

/* ---------------- настройки ---------------- */
function setTab() {
  $('#main').innerHTML = `<div class="sec2" style="margin-top:18px"><h3>Сменить пароль</h3><form id="pf" class="g" style="grid-template-columns:1fr;max-width:420px">
      <input class="inp" type="password" name="old" placeholder="Текущий пароль" autocomplete="current-password" required><input class="inp" type="password" name="new" placeholder="Новый пароль — не короче 8 символов" autocomplete="new-password" required minlength="8">
      <input class="inp" type="password" name="rep" placeholder="Повторите новый пароль" autocomplete="new-password" required><button class="btn pr" type="submit">Сменить пароль</button></form></div>
    <div class="sec2"><h3>Ваш сайт</h3><p class="hint">Адрес сайта: <a href="./" target="_blank">${esc(location.origin + location.pathname.replace(/[^/]*$/, ''))}</a><br>Всё, что вы меняете здесь, сразу видно посетителям.</p></div>
    <a class="promo" href="https://wa.me/77476128411?text=${encodeURIComponent('Здравствуйте! Вопрос по сайту «Тан-век»')}" target="_blank" rel="noopener" style="max-width:520px"><b>Хотите похожий сайт для бизнеса? Нужна помощь с сайтом?</b><span>8 747 612 84 11</span></a>`;
  $('#pf').addEventListener('submit', async (e) => { e.preventDefault(); const f = e.target; if (f.new.value !== f.rep.value) return toast('Новые пароли не совпадают'); try { await api('/admin/password', { method: 'POST', json: { old: f.old.value, new: f.new.value } }); f.reset(); toast('Пароль изменён'); } catch (er) { toast(er.message); } });
}

if (TOKEN && API) start(); else loginView();
})();
