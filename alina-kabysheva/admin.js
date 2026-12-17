/* Алина Кабышева — управление сайтом: объекты и фото, заявки, тексты и контакты, статистика */
(() => {
'use strict';
const API = window.AV_API, KEY = 'ak_admin';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), clone = (x) => JSON.parse(JSON.stringify(x)), dec = (n) => String(n).replace('.', ',');
const num = (v) => Number(String(v).replace(',', '.').replace(/[^\d.]/g, '')) || 0, digits = (v) => String(v || '').replace(/\D/g, '');
const pl = (n, a, b, c) => { const x = n % 10, y = n % 100; return x === 1 && y !== 11 ? a : x > 1 && x < 5 && (y < 12 || y > 14) ? b : c; };
const LS = { get: () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } }, set: (v) => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch (e) {} } };
const I = { home: '<path d="M3 10.5 12 3l9 7.500V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.500 5 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.500-7a2 2 0 0 0-1.800-1H7.300a2 2 0 0 0-1.800 1z"/>', site: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>', chart: '<path d="M4 20V11M12 20V4M20 20v-6"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', l: '<path d="m15 18-6-6 6-6"/>', r: '<path d="m9 18 6-6-6-6"/>', trash: '<path d="M3 6h18M19 6v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6M9 6V3h6v3"/>', eye: '<path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', off: '<path d="M4 4l16 16M9.500 5.300A10 10 0 0 1 12 5c6.500 0 10 7 10 7a17 17 0 0 1-3 3.800M6 7.500A16 16 0 0 0 2 12s3.500 7 10 7a10 10 0 0 0 4-.800"/>', ok: '<path d="M20 6 9 17l-5-5"/>', up: '<path d="m18 15-6-6-6 6"/>', dn: '<path d="m6 9 6 6 6-6"/>', top: '<path d="M5 4h14M12 20V9M7 13l5-5 5 5"/>', ext: '<path d="M15 3h6v6M10 14 21 3M18 14v6H4V6h6"/>', dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>', copy: '<path d="M10 13a5 5 0 0 0 7.500.500l3-3a5 5 0 0 0-7-7l-1.700 1.700M14 11a5 5 0 0 0-7.500-.500l-3 3a5 5 0 0 0 7 7l1.700-1.700"/>' };
const ic = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const root = $('#root'), T = $('#toast');
let TOKEN = LS.get(), tT, A = null, tab = 'obj', fst = 'active', q = '', lf = 'new', per = 7, dirty = false;
if (T.showPopover) T.popover = 'manual';
const toast = (m) => { T.textContent = m; if (T.showPopover) { try { T.hidePopover(); } catch (e) {} T.showPopover(); } T.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => { T.classList.remove('on'); if (T.hidePopover) try { T.hidePopover(); } catch (e) {} }, 3200); };
async function api(path, method = 'GET', json, raw) {
  const h = {}; if (TOKEN) h.Authorization = 'Bearer ' + TOKEN; if (json) h['Content-Type'] = 'application/json'; if (raw) h['Content-Type'] = 'image/jpeg';
  let r; try { r = await fetch(API + path, { method, headers: h, body: raw || (json ? JSON.stringify(json) : undefined) }); } catch (e) { throw new Error('Нет связи. Проверьте интернет и попробуйте ещё раз'); }
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== '/login') { TOKEN = null; LS.set(''); $$('dialog').forEach((x) => x.remove()); dirty = false; login('Войдите снова'); throw new Error('Войдите снова'); }
  if (!r.ok) throw new Error(d.error || 'Ошибка ' + r.status); return d;
}

/* ---------- вход ---------- */
const eyeBtn = () => $$('.pw button').forEach((b) => { b.onclick = () => { const i = b.previousElementSibling, s = i.type === 'password'; i.type = s ? 'text' : 'password'; b.textContent = s ? 'Скрыть' : 'Показать'; }; });
const pwF = (l, n, ac) => `<label class="f"><span>${l}</span><span class="pw"><input type="password" name="${n}" required autocomplete="${ac}"><button type="button">Показать</button></span></label>`;
function form(html, go) {
  root.innerHTML = `<div class="lg"><form><img src="icon-192.png" alt="">${html}</form></div>`; eyeBtn();
  const f = $('form'), b = $('.btn', f); f.onsubmit = async (e) => { e.preventDefault(); b.disabled = true; $('.er').textContent = ''; try { await go(f); } catch (x) { if ($('.er')) $('.er').textContent = x.message; } b.disabled = false; };
}
function login(msg) {
  tab = 'obj'; fst = 'active'; q = '';
  form(`<h1>Управление сайтом</h1><p>Введите пароль, который вы придумали.</p>${pwF('Пароль', 'p', 'current-password')}<p class="er" role="alert">${esc(msg || '')}</p><button class="btn">Войти</button><p class="mu">Забыли пароль? Напишите в SiteMaker: <a href="https://wa.me/77476128411" style="color:var(--a);font-weight:600">8 747 612 84 11</a></p>`,
    async (f) => { TOKEN = (await api('/login', 'POST', { password: f.p.value })).token; LS.set(TOKEN); start(); });
}
async function setup(key) {
  root.innerHTML = '<div class="lg"><p>Проверяю ссылку…</p></div>';
  try { await api('/setup/check', 'POST', { key }); } catch (e) { return TOKEN ? start() : login(e.message); }
  form(`<h1>Алина, придумайте пароль</h1><p>С ним вы будете заходить в управление сайтом. Минимум 8 символов, запишите его себе.</p>${pwF('Новый пароль', 'p', 'new-password')}<p class="er" role="alert"></p><button class="btn">Сохранить и войти</button>`,
    async (f) => { if (f.p.value.trim().length < 8) throw new Error('Минимум 8 символов'); TOKEN = (await api('/setup', 'POST', { key, password: f.p.value })).token; LS.set(TOKEN); history.replaceState(null, '', location.pathname); start(); });
}

/* ---------- каркас ---------- */
const TABS = [['obj', 'home', 'Объекты'], ['leads', 'inbox', 'Заявки'], ['site', 'site', 'Сайт'], ['stat', 'chart', 'Статистика']];
async function start() {
  root.innerHTML = '<div class="lg"><p>Загружаю…</p></div>';
  try { A = await api('/admin/all'); } catch (e) { if (TOKEN) { root.innerHTML = `<div class="lg"><div><p>${esc(e.message)}</p><br><button class="btn" id="re">Обновить</button></div></div>`; $('#re').onclick = start; } return; }
  A.cfg = { ...clone(window.AV), ...(A.cfg || {}) }; A.objs = A.objs || clone(window.OBJ).map((o) => ({ ...o, status: 'active' }));
  root.innerHTML = `<header class="ah"><div class="w"><b>Мой сайт</b><a class="btn g s" href="./" target="_blank">${ic('ext')}Открыть сайт</a></div></header><nav class="tb" role="tablist">${TABS.map((t) => `<button role="tab" data-tab="${t[0]}">${ic(t[1])}${t[2]}</button>`).join('')}</nav><main class="w" id="m"></main>`;
  $$('[data-tab]').forEach((b) => { b.onclick = () => leave(() => { tab = b.dataset.tab; show(); scrollTo(0, 0); }); });
  show();
}
function show() { $$('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab)); badge(); ({ obj: objs, leads, site, stat })[tab](); }
function badge() { const b = $('[data-tab=leads]'), n = A.leads.filter((x) => x.st === 'new').length, e = $('em', b); if (e) e.remove(); if (n) b.insertAdjacentHTML('beforeend', `<em>${n}</em>`); }
const leave = (go) => { if (!dirty) return go(); ask('Не сохранять изменения?', 'То, что вы поменяли, пропадёт.', 'Не сохранять', () => { dirty = false; go(); }); };
addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });

/* нижнее окно: список действий или вопрос */
function sheet(html) {
  const d = document.createElement('dialog'); d.id = 'sh'; d.innerHTML = html; document.body.append(d); d.showModal();
  d.addEventListener('close', () => d.remove()); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) d.close(); }); return d;
}
function ask(h, t, yes, go) { const d = sheet(`<h2>${h}</h2><p class="mu">${t}</p><div class="bt"><button class="btn rd" id="yes">${yes}</button><button class="btn g" data-x>Отмена</button></div>`); $('#yes', d).onclick = () => { d.close(); go(); }; }

/* ---------- объекты ---------- */
const TYPE = { flat: 'Квартира', house: 'Дом', com: 'Коммерция', land: 'Участок' }, ST = { active: 'На сайте', hidden: 'Скрытые', sold: 'Проданные' };
const pu = (k) => (/^blob:|\//.test(k) ? k : API + '/p/' + k);
const mln = (n) => dec((n / 1e6).toFixed(n < 1e7 ? 2 : 1).replace(/\.?0+$/, '')) + ' млн ₸';
const price = (o) => (o.price ? (o.rent ? nf(o.price) + ' ₸ в месяц' : mln(o.price)) : o.from ? 'от ' + nf(o.from) + ' ₸/м²' : 'Цена по запросу');
const spec = (o) => [o.area && dec(o.area) + (o.type === 'land' ? ' сот.' : ' м²'), o.floor && o.floor + (o.floors ? '/' + o.floors : '') + ' этаж', o.rent && 'аренда'].filter(Boolean).join(' · ');
async function saveObjs(next, msg) { const r = await api('/admin/objs', 'PUT', { objs: next, rev: A.rev }); A.objs = r.objs; A.rev = r.rev; toast(msg); }
function objs() {
  const cnt = (s) => A.objs.filter((o) => o.status === s).length;
  $('#m').innerHTML = `<div class="hd"><h1>Объекты</h1><button class="btn s" id="add">${ic('plus')}Добавить</button></div>
    <div class="tl"><div class="sg sc">${Object.keys(ST).map((k) => `<button data-s="${k}" aria-pressed="${k === fst}">${ST[k]} <small>${cnt(k)}</small></button>`).join('')}</div><input type="search" id="q" placeholder="Найти: ЖК, адрес, название" aria-label="Найти объект" value="${esc(q)}"></div><div id="ol"></div>`;
  const draw = () => {
    const l = A.objs.filter((o) => o.status === fst && (!q || [o.title, o.jk, o.addr].join(' ').toLowerCase().includes(q.toLowerCase())));
    $('#ol').innerHTML = l.map((o) => { const p = (o.photos || [])[0], miss = [!p && 'нет фото', !o.price && !o.from && 'нет цены'].filter(Boolean).join(', ');
      return `<div class="o" data-id="${esc(o.id)}"><button class="im" data-a="edit" tabindex="-1" aria-hidden="true">${p ? `<img src="${esc(pu(p.t))}" loading="lazy" alt="">` : 'Нет фото'}</button><button class="b" data-a="edit"><b>${price(o)}</b><span>${esc([o.jk, o.title].filter(Boolean).join('. '))}</span><small>${esc(spec(o))}</small>${miss ? `<small class="nt">Добавьте: ${miss}</small>` : ''}</button>
      <div class="x"><button class="btn g s" data-a="edit">Изменить</button>${o.status === 'active' ? `<button class="btn g s" data-a="link">${ic('copy')}Ссылка</button>` : '<button class="btn g s" data-a="active">Вернуть на сайт</button>'}<button class="btn g s" data-a="more" aria-label="Ещё действия">${ic('dots')}</button></div></div>`; }).join('').replace(/Добавьте: нет фото, нет цены/g, 'Добавьте фото и цену').replace(/Добавьте: нет фото/g, 'Добавьте фото').replace(/Добавьте: нет цены/g, 'Добавьте цену')
      || `<div class="emp"><b>${q ? 'Ничего не нашлось' : fst === 'active' ? 'На сайте пока нет объектов' : 'Здесь пусто'}</b>${q ? 'Попробуйте другое слово.' : fst === 'active' ? 'Нажмите «Добавить», это займёт пару минут.' : fst === 'sold' ? 'Сюда попадают проданные и сданные объекты.' : 'Сюда попадают объекты, которые вы временно убрали.'}</div>`;
  };
  draw(); $('#q').oninput = (e) => { q = e.target.value.trim(); draw(); }; $('#add').onclick = () => editor();
  $$('[data-s]').forEach((b) => { b.onclick = () => { fst = b.dataset.s; objs(); }; });
  $('#ol').onclick = (e) => { const b = e.target.closest('[data-a]'); if (b) act(b.closest('.o').dataset.id, b.dataset.a); };
}
async function act(id, a) {
  const i = A.objs.findIndex((x) => x.id === id), o = A.objs[i]; if (!o) return;
  if (a === 'edit') return editor(o);
  if (a === 'link') { const u = new URL('./#/o/' + id, location.href.split('#')[0]).href; if (navigator.share && matchMedia('(pointer:coarse)').matches) return navigator.share({ title: o.title, url: u }).catch(() => {}); try { await navigator.clipboard.writeText(u); toast('Ссылка скопирована'); } catch (e) { sheet(`<h2>Ссылка на объект</h2><input readonly value="${esc(u)}"><div class="bt"><button class="btn g" data-x>Закрыть</button></div>`); } return; }
  if (a === 'more') {
    const same = A.objs.filter((x) => x.status === o.status), k = same.indexOf(o), li = (x, n, t, c = '') => `<button class="li ${c}" data-m="${x}">${ic(n)}${t}</button>`;
    const d = sheet(`<h2>${esc(o.jk || o.title)}</h2><p class="mu">${price(o)}</p>${o.status !== 'sold' ? li('sold', 'ok', o.rent ? 'Сдано, убрать с сайта' : 'Продано, убрать с сайта') : ''}${o.status === 'active' ? li('hidden', 'off', 'Скрыть на время') : li('active', 'eye', 'Вернуть на сайт')}${k > 0 ? li('first', 'top', 'Поставить первым') + li('up', 'up', 'Выше в списке') : ''}${k < same.length - 1 ? li('down', 'dn', 'Ниже в списке') : ''}${li('del', 'trash', 'Удалить', 'd')}<div class="bt"><button class="btn g" data-x>Закрыть</button></div>`);
    $$('[data-m]', d).forEach((b) => { b.onclick = () => { d.close(); act(id, b.dataset.m); }; }); return;
  }
  if (a === 'del') return ask('Удалить объект?', `${esc([o.jk, o.title].filter(Boolean).join('. '))}. Фото тоже удалятся, вернуть нельзя. Если объект продан, лучше нажать «Продано».`, 'Удалить', () => run(A.objs.filter((x) => x.id !== id), 'Объект удалён'));
  const next = A.objs.slice();
  if (ST[a]) { next[i] = { ...o, status: a }; return run(next, a === 'active' ? 'Объект снова на сайте' : a === 'sold' ? 'Убрано с сайта, объект в «Проданных»' : 'Объект скрыт'); }
  const same = A.objs.filter((x) => x.status === o.status), to = a === 'first' ? same[0] : same[same.indexOf(o) + (a === 'up' ? -1 : 1)]; if (!to) return;
  next.splice(i, 1); next.splice(next.indexOf(to) + (a === 'down' ? 1 : 0), 0, o); run(next, 'Порядок изменён');
}
async function run(next, msg) { try { await saveObjs(next, msg); if (tab === 'obj') objs(); } catch (e) { toast(e.message); } }

/* фото: сжимаем прямо в телефоне */
async function shrink(file, max, ql) {
  let im; try { im = await createImageBitmap(file); } catch (e) { throw new Error('Это фото не открылось. Попробуйте другое'); }
  const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('Не получилось сжать фото'))), 'image/jpeg', ql));
}
const upload = async (f, max, ql) => (await api('/admin/photo', 'POST', null, await shrink(f, max, ql))).key;
const drop = (k) => { if (k && !k.includes('/')) api('/admin/photo?k=' + k, 'DELETE').catch(() => {}); };

function editor(src) {
  const isNew = !src, o = src ? clone(src) : { type: 'flat', status: 'active', photos: [], feat: [] };
  let photos = (o.photos || []).slice(), busy = 0, ch = false; const fresh = [];
  const d = document.createElement('dialog'); d.id = 'ed';
  const f = (l, n, v, at = '', hint = '') => `<label class="f"><span>${l}</span><input name="${n}" value="${esc(v || '')}" ${at}>${hint ? `<small>${hint}</small>` : ''}</label>`, nu = 'inputmode="decimal"';
  const seg = (n, v, list) => `<div class="sg" data-seg="${n}">${list.map(([k, t]) => `<button type="button" data-v="${k}" aria-pressed="${k === v}">${t}</button>`).join('')}</div>`;
  d.innerHTML = `<div class="eh"><b>${isNew ? 'Новый объект' : 'Изменить объект'}</b><button class="ib" data-cl aria-label="Закрыть">${ic('x')}</button></div><form class="eb" autocomplete="off">
    <section><h2>Фото</h2><div class="ps" id="ps"></div><button type="button" class="btn g" id="pk">${ic('plus')}Добавить фото</button><input type="file" id="fi" accept="image/*" multiple hidden><p class="mu">Можно выбрать сразу несколько. Первое фото покупатель видит в каталоге.</p></section>
    <section><h2>Что предлагаете</h2>${seg('type', o.type, Object.entries(TYPE))}${seg('rent', o.rent ? '1' : '0', [['0', 'Продажа'], ['1', 'Аренда']])}</section>
    <section><h2>Цена</h2><label class="f"><span id="prL"></span><input name="price" inputmode="numeric" value="${o.price ? nf(o.price) : ''}" placeholder="Например, 27 500 000"><small id="prH" aria-live="polite"></small></label></section>
    <section><h2>Об объекте</h2><div class="g2"><div class="fu">${f('ЖК', 'jk', o.jk, 'placeholder="ЖК Tulga" maxlength="80"')}</div><div class="fu">${f('Адрес или район', 'addr', o.addr, 'placeholder="Абая, 63" maxlength="160"')}</div>
      ${f('<span id="arL">Площадь, м²</span>', 'area', o.area && dec(o.area), nu + ' placeholder="60"')}${f('Комнат', 'rooms', o.rooms, 'inputmode="numeric" placeholder="2"')}${f('Этаж', 'floor', o.floor, 'inputmode="numeric" placeholder="4"')}${f('Этажей в доме', 'floors', o.floors, 'inputmode="numeric" placeholder="9"')}
      <div class="fu">${f('Заголовок', 'title', o.title, 'maxlength="120"', 'Можно оставить пустым, тогда подставится сам.')}</div>
      <label class="f fu"><span>Описание</span><textarea name="text" rows="4" maxlength="3000" placeholder="Что важно знать покупателю">${esc(o.text)}</textarea></label>
      <label class="f fu"><span>Плюсы, каждый с новой строки</span><textarea name="feat" rows="4" placeholder="Закрытый двор&#10;Рядом школа и детский сад">${esc((o.feat || []).join('\n'))}</textarea></label></div></section>
    <details${o.video || o.dev || o.year || o.ceil || o.levels || o.from ? ' open' : ''}><summary class="op">Дополнительно</summary><div class="in"><div class="g2">${f('Застройщик', 'dev', o.dev, 'maxlength="60"')}${f('Год дома', 'year', o.year, 'inputmode="numeric"')}${f('Высота потолков', 'ceil', o.ceil, 'placeholder="3 м" maxlength="20"')}${f('Уровней', 'levels', o.levels, 'inputmode="numeric"')}
      <div class="fu">${f('Видео-обзор из Instagram', 'video', o.video && 'https://www.instagram.com/reel/' + o.video + '/', 'placeholder="Ссылка на Reels" inputmode="url"')}</div><div class="fu">${f('Цена от, ₸ за м²', 'from', o.from ? nf(o.from) : '', 'inputmode="numeric"', 'Для новостроек, если нет общей цены.')}</div></div></div></details>
    <p class="er" role="alert"></p></form><div class="ef"><button class="btn bl" id="sv">${isNew ? 'Добавить на сайт' : 'Сохранить'}</button></div>`;
  document.body.append(d); const F = $('form', d), S = { type: o.type, rent: o.rent ? '1' : '0' };
  const hint = () => { const n = Math.round(num(F.price.value)), r = S.rent === '1'; $('#prL', d).textContent = r ? 'Цена за месяц, ₸' : 'Цена, ₸'; $('#prH', d).textContent = !n ? 'Если оставить пустым, будет «Цена по запросу».' : r ? nf(n) + ' ₸ в месяц' : n < 1e6 ? 'Это ' + nf(n) + ' ₸. Проверьте нули.' : 'На сайте будет: ' + mln(n); $('#arL', d).textContent = S.type === 'land' ? 'Площадь, соток' : 'Площадь, м²'; F.title.placeholder = auto(); };
  const auto = () => { const n = Math.round(num(F.rooms.value)); return S.type === 'flat' ? (n ? n + '-комнатная квартира' : 'Квартира') : S.type === 'house' ? 'Дом' : S.type === 'com' ? 'Помещение' : 'Участок'; };
  const money = (i) => { i.oninput = () => { const n = digits(i.value); i.value = n ? nf(+n.slice(0, 12)) : ''; hint(); }; };
  money(F.price); money(F.from); F.rooms.addEventListener('input', hint); F.addEventListener('input', () => { ch = true; }); F.onsubmit = (e) => e.preventDefault();
  $$('[data-seg]', d).forEach((s) => { s.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S[s.dataset.seg] = b.dataset.v; ch = true; $$('button', s).forEach((x) => x.setAttribute('aria-pressed', x === b)); hint(); }; });
  const drawP = () => { $('#ps', d).hidden = !photos.length; $('#ps', d).innerHTML = photos.map((p, i) => `<div class="p">${p.b ? `<img src="${esc(pu(p.t))}" alt="Фото ${i + 1}">` : '<div class="ld">Загружаю…</div>'}${i ? '' : '<i>Главное</i>'}<div class="k"><button type="button" data-mv="-1" data-i="${i}" aria-label="Фото ${i + 1}: левее" ${i ? '' : 'disabled'}>${ic('l')}</button><button type="button" data-mv="1" data-i="${i}" aria-label="Фото ${i + 1}: правее" ${i < photos.length - 1 ? '' : 'disabled'}>${ic('r')}</button><button type="button" data-rm data-i="${i}" aria-label="Фото ${i + 1}: убрать" ${p.b ? '' : 'disabled'}>${ic('trash')}</button></div></div>`).join(''); };
  $('#ps', d).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; ch = true; if (b.dataset.mv) { const j = i + +b.dataset.mv; [photos[i], photos[j]] = [photos[j], photos[i]]; } else photos.splice(i, 1); drawP(); };
  $('#pk', d).onclick = () => $('#fi', d).click();
  $('#fi', d).onchange = async (e) => {
    const fl = [...e.target.files].slice(0, 40 - photos.length), slots = fl.map(() => ({})); e.target.value = ''; if (!fl.length) return; ch = true; photos.push(...slots); busy++; drawP();
    for (let i = 0; i < fl.length; i++) { if (!d.isConnected) break; const s = slots[i]; try { const b = await upload(fl[i], 1600, 0.84); fresh.push(b); const t = await upload(fl[i], 720, 0.8); fresh.push(t); s.b = b; s.t = t; } catch (x) { photos = photos.filter((y) => y !== s); toast(x.message); } drawP(); }
    busy--; if (!d.isConnected) fresh.forEach(drop);
  };
  const close = () => { d.close(); d.remove(); }, cancel = () => { if (ch) ask('Не сохранять изменения?', 'То, что вы поменяли, пропадёт.', 'Не сохранять', () => { fresh.forEach(drop); close(); }); else close(); };
  $('[data-cl]', d).onclick = cancel; d.addEventListener('cancel', (e) => { if (e.target === d) { e.preventDefault(); cancel(); } });
  $('#sv', d).onclick = async () => {
    const er = $('.er', d), bad = (m, el) => { er.textContent = m; toast(m); if (el) { const dt = el.closest('details'); if (dt) dt.open = true; el.focus(); } }; er.textContent = '';
    if (busy) return bad('Подождите, фото ещё загружаются');
    const v = F.video.value.trim(), vid = !v ? '' : (v.match(/(?:reels?|p|tv)\/([A-Za-z0-9_-]{5,40})/) || [])[1]; if (vid === undefined) return bad('Проверьте ссылку на видео: нужна ссылка на Reels', F.video);
    const t = (n) => F[n].value.trim(), n = (k) => num(F[k].value), x = { ...o, id: o.id || 'o' + Date.now().toString(36), type: S.type, rent: S.rent === '1', price: Math.round(n('price')), from: Math.round(n('from')), jk: t('jk'), addr: t('addr'), area: n('area'), rooms: n('rooms'), floor: n('floor'), floors: n('floors'), title: t('title') || auto(), text: t('text'), feat: t('feat').split('\n').map((s) => s.trim()).filter(Boolean), dev: t('dev'), year: n('year'), ceil: t('ceil'), levels: n('levels'), video: vid, photos: photos.filter((p) => p.b) };
    if (x.floor && x.floors && x.floor > x.floors) return bad('Этаж больше, чем этажей в доме. Проверьте, пожалуйста', F.floor);
    const b = $('#sv', d), was = b.textContent; b.disabled = true; b.textContent = 'Сохраняю…';
    try { await saveObjs(isNew ? [x, ...A.objs] : A.objs.map((y) => (y.id === x.id ? x : y)), isNew ? 'Объект уже на сайте' : 'Сохранено, на сайте уже новое'); const keep = new Set(x.photos.flatMap((p) => [p.b, p.t])); fresh.filter((k) => !keep.has(k)).forEach(drop); close(); if (isNew) fst = 'active'; objs(); } catch (e) { bad(e.message); b.disabled = false; b.textContent = was; }
  };
  hint(); drawP(); d.showModal();
}

/* ---------- заявки ---------- */
const LT = { new: 'Новые', work: 'В работе', done: 'Закрытые' }, wn = (p) => { const x = digits(p); return x.length === 10 ? '7' + x : x.replace(/^8(\d{10})$/, '7$1'); };
const when = (t) => new Date(t).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
function leads() {
  const c = (s) => A.leads.filter((x) => x.st === s).length, l = A.leads.filter((x) => x.st === lf);
  $('#m').innerHTML = `<div class="hd"><h1>Заявки</h1></div><div class="sg sc">${Object.keys(LT).map((k) => `<button data-l="${k}" aria-pressed="${k === lf}">${LT[k]} <small>${c(k)}</small></button>`).join('')}</div><br>
    ${l.map((x) => `<div class="l" data-id="${x.id}"><div class="t"><span>${x.kind === 'sell' ? 'Хочет продать' : 'Ищет вариант'}</span><time>${when(x.ts)}</time></div><div class="n">${esc(x.name || 'Имя не указано')}<br>${esc(x.phone)}</div>${x.msg ? `<p>${esc(x.msg)}</p>` : ''}
      <div class="r"><a class="btn s" href="tel:+${wn(x.phone)}">Позвонить</a><a class="btn g s" target="_blank" rel="noopener" href="https://wa.me/${wn(x.phone)}">WhatsApp</a></div><label class="f"><span>Заметка</span><textarea rows="1" maxlength="600" placeholder="О чём договорились">${esc(x.note)}</textarea></label>
      <div class="r">${x.st !== 'work' ? '<button class="btn g s" data-to="work">В работу</button>' : ''}${x.st !== 'done' ? '<button class="btn g s" data-to="done">Закрыть заявку</button>' : ''}${x.st !== 'new' ? '<button class="btn g s" data-to="new">В новые</button>' : ''}${x.st === 'done' ? '<button class="btn g s" data-to="del">Удалить</button>' : ''}</div></div>`).join('') || `<div class="emp"><b>${lf === 'new' ? 'Новых заявок нет' : 'Здесь пусто'}</b>Сюда попадают люди, которые оставили на сайте телефон. Остальные пишут вам сразу в WhatsApp.</div>`}`;
  $$('[data-l]').forEach((b) => { b.onclick = () => { lf = b.dataset.l; leads(); }; });
  $$('.l').forEach((r) => {
    const x = A.leads.find((y) => String(y.id) === r.dataset.id), put = async (st, note, m) => { try { await api('/admin/lead', 'PUT', { id: x.id, st, note }); x.st = st; x.note = note; toast(m); badge(); } catch (e) { toast(e.message); } };
    $('textarea', r).onchange = (e) => put(x.st, e.target.value.trim(), 'Заметка сохранена');
    $$('[data-to]', r).forEach((b) => { b.onclick = async () => { const to = b.dataset.to; if (to === 'del') return ask('Удалить заявку?', esc(x.name || x.phone) + '. Вернуть нельзя.', 'Удалить', async () => { try { await api('/admin/lead?id=' + x.id, 'DELETE'); A.leads = A.leads.filter((y) => y !== x); toast('Заявка удалена'); leads(); } catch (e) { toast(e.message); } }); await put(to, $('textarea', r).value.trim(), 'Заявка в разделе «' + LT[to] + '»'); leads(); }; });
  });
}

/* ---------- сайт ---------- */
function site() {
  const c = clone(A.cfg), was = c.portrait; let C = c;
  const f = (l, k, at = '', h = '') => `<label class="f"><span>${l}</span><input data-k="${k}" value="${esc(C[k] || '')}" ${at}>${h ? `<small>${h}</small>` : ''}</label>`, a = (l, k, r, n) => `<label class="f"><span>${l}</span><textarea data-k="${k}" rows="${r}" maxlength="${n}">${esc(C[k] || '')}</textarea></label>`;
  const rowsF = () => C.faq.map((x, i) => `<div class="row" data-r="faq"><label class="f"><span>Вопрос</span><input value="${esc(x[0])}" maxlength="200"></label><label class="f"><span>Ответ</span><textarea rows="3" maxlength="1500">${esc(x[1])}</textarea></label><div class="e"><button class="btn g s" type="button" data-del="faq" data-i="${i}">${ic('trash')}Убрать</button></div></div>`).join('');
  const rowsS = () => C.stories.map((x, i) => `<div class="row" data-r="stories"><label class="f"><span>Название</span><input value="${esc(x.t)}" maxlength="100"></label><label class="f"><span>Ссылка на видео</span><input value="${esc(x.u)}" inputmode="url" maxlength="300"></label><div class="e"><button class="btn g s" type="button" data-del="stories" data-i="${i}">${ic('trash')}Убрать</button></div></div>`).join('');
  const por = () => `${C.portrait ? `<img src="${esc(pu(C.portrait))}" alt="Ваше фото">` : '<div class="no">Нет фото</div>'}<div><button class="btn g s" type="button" id="pp">${C.portrait ? 'Заменить фото' : 'Загрузить фото'}</button>${C.portrait ? '<button class="btn g s" type="button" id="px">Убрать</button>' : ''}<span class="mu">Лучше вертикальное</span></div>`;
  $('#m').innerHTML = `<div class="hd"><h1>Сайт</h1></div><form id="sf" autocomplete="off">
    <details class="gr" open><summary class="op"><h2>Контакты</h2></summary><div class="in">${f('Телефон', 'phone', 'inputmode="tel" maxlength="30"')}${f('WhatsApp, куда приходят сообщения', 'wa', 'inputmode="tel" maxlength="20"')}${f('Instagram', 'insta', 'maxlength="40"')}</div></details>
    <details class="gr"><summary class="op"><h2>Обо мне</h2></summary><div class="in"><div class="por" id="por">${por()}</div><input type="file" id="pf" accept="image/*" hidden>${a('Коротко о себе', 'about', 4, 900)}${a('Ваша фраза', 'quote', 3, 300)}<div class="g2">${f('Опыт', 'exp', 'maxlength="40"')}${f('Подпись к опыту', 'exp_t', 'maxlength="120"')}${f('Коллега', 'mate', 'maxlength="80"', 'Пустое поле уберёт коллегу с сайта.')}${f('Телефон коллеги', 'mate_tel', 'inputmode="tel" maxlength="30"')}</div></div></details>
    <details class="gr"><summary class="op"><h2>Первый экран</h2></summary><div class="in">${f('Заголовок', 'hero_t', 'maxlength="90"')}${a('Текст под заголовком', 'hero_p', 3, 300)}</div></details>
    <details class="gr"><summary class="op"><h2>Истории покупателей</h2></summary><div class="in"><div id="rs" style="display:grid;gap:12px">${rowsS()}</div><button class="btn g s" type="button" data-add="stories">${ic('plus')}Добавить видео</button></div></details>
    <details class="gr"><summary class="op"><h2>Вопросы и ответы</h2></summary><div class="in"><div id="rf" style="display:grid;gap:12px">${rowsF()}</div><button class="btn g s" type="button" data-add="faq">${ic('plus')}Добавить вопрос</button></div></details>
    <details class="gr"><summary class="op"><h2>Ипотека</h2></summary><div class="in">${f('Ставка в калькуляторе, % в год', 'rate', 'inputmode="decimal" maxlength="5"')}</div></details>
    <div class="sv"><button class="btn bl" type="submit">Сохранить</button></div></form>
    <details class="gr" style="margin-top:20px"><summary class="op"><h2>Сменить пароль</h2></summary><form class="in" id="pwd">${pwF('Текущий пароль', 'old', 'current-password')}${pwF('Новый пароль', 'new', 'new-password')}<button class="btn g">Сменить пароль</button></form></details>
    <p class="mu" style="margin:22px 0 12px">Нужна помощь с сайтом? SiteMaker, <a href="https://wa.me/77476128411" target="_blank" rel="noopener" style="color:var(--a);font-weight:600">8 747 612 84 11</a></p><button class="btn g s" id="out">Выйти</button>`;
  const M = $('#m'), read = () => { $$('[data-k]', M).forEach((e) => { C[e.dataset.k] = e.value.trim(); }); C.faq = $$('[data-r=faq]', M).map((r) => [$('input', r).value.trim(), $('textarea', r).value.trim()]); C.stories = $$('[data-r=stories]', M).map((r) => { const i = $$('input', r); return { t: i[0].value.trim(), u: i[1].value.trim() }; }); C.rate = num(C.rate); };
  const F = $('#sf'), fresh = [];
  F.addEventListener('input', () => { dirty = true; });
  F.addEventListener('click', (e) => {
    const ad = e.target.closest('[data-add]'), dl = e.target.closest('[data-del]'); if (!ad && !dl) return; read(); dirty = true; const k = (ad || dl).dataset.add || dl.dataset.del;
    if (ad) C[k].push(k === 'faq' ? ['', ''] : { t: '', u: '' }); else C[k].splice(+dl.dataset.i, 1); (k === 'faq' ? $('#rf') : $('#rs')).innerHTML = k === 'faq' ? rowsF() : rowsS(); if (ad) $$(`[data-r=${k}]`).pop().querySelector('input').focus();
  });
  const bindP = () => { $('#pp').onclick = () => $('#pf').click(); if ($('#px')) $('#px').onclick = () => { C.portrait = ''; dirty = true; $('#por').innerHTML = por(); bindP(); }; }; bindP();
  $('#pf').onchange = async (e) => { const fl = e.target.files[0]; e.target.value = ''; if (!fl) return; const b = $('#pp'); b.disabled = true; b.textContent = 'Загружаю…'; try { C.portrait = await upload(fl, 1200, 0.86); fresh.push(C.portrait); dirty = true; toast('Фото загружено. Нажмите «Сохранить»'); } catch (x) { toast(x.message); } if ($('#por')) { $('#por').innerHTML = por(); bindP(); } };
  F.onsubmit = async (e) => {
    e.preventDefault(); read(); const wa = wn(C.wa), open = (k) => { const el = $(`[data-k=${k}]`, M); el.closest('details').open = true; el.focus(); };
    if (wa.length !== 11) { open('wa'); return toast('Проверьте номер WhatsApp: нужно 11 цифр'); } C.wa = wa; if (digits(C.phone).length < 10) { open('phone'); return toast('Проверьте номер телефона'); } if (!C.hero_t) { open('hero_t'); return toast('Напишите заголовок первого экрана'); }
    const half = C.faq.find((x) => !x[0] !== !x[1]) || C.stories.find((x) => !x.t !== !x.u); if (half) return toast('Заполните оба поля или уберите пустую строку');
    const b = $('.sv .btn'); b.disabled = true; try { A.cfg = { ...C, ...(await api('/admin/cfg', 'PUT', C)).cfg }; fresh.filter((k) => k !== A.cfg.portrait).forEach(drop); fresh.length = 0; dirty = false; toast('Сохранено, на сайте уже новое'); C = clone(A.cfg); } catch (x) { toast(x.message); } b.disabled = false;
  };
  eyeBtn(); $('#pwd').onsubmit = async (e) => { e.preventDefault(); const p = e.target; if (p.new.value.trim().length < 8) return toast('Новый пароль: минимум 8 символов'); try { TOKEN = (await api('/admin/password', 'POST', { old: p.old.value, new: p.new.value })).token; LS.set(TOKEN); p.reset(); toast('Пароль изменён'); } catch (x) { toast(x.message); } };
  $('#out').onclick = () => leave(() => { TOKEN = null; LS.set(''); login(); });
}

/* ---------- статистика ---------- */
function stat() {
  const from = new Date(Date.parse(A.today + 'T00:00:00Z') - (per - 1) * 864e5).toISOString().slice(0, 10), h = A.hits.filter((x) => x.d >= from), sum = (k, o) => h.reduce((s, x) => s + (x.k === k && (o === undefined || x.o === o) ? x.n : 0), 0);
  const v = sum('visit'), ob = sum('obj'), w = sum('wa'), cl = sum('call'), top = A.objs.map((o) => ({ o, n: sum('obj', o.id), w: sum('wa', o.id) + sum('call', o.id) })).filter((x) => x.n || x.w).sort((a, b) => b.n - a.n || b.w - a.w).slice(0, 10);
  $('#m').innerHTML = `<div class="hd"><h1>Статистика</h1></div><div class="sg">${[[1, 'Сегодня'], [7, '7 дней'], [30, '30 дней']].map(([k, t]) => `<button data-p="${k}" aria-pressed="${k === per}">${t}</button>`).join('')}</div>
    <div class="st">${[[v, pl(v, 'посетитель', 'посетителя', 'посетителей')], [ob, pl(ob, 'раз', 'раза', 'раз') + ' открыли объекты'], [w, pl(w, 'раз', 'раза', 'раз') + ' нажали WhatsApp'], [cl, pl(cl, 'раз', 'раза', 'раз') + ' нажали «Позвонить»']].map((x) => `<div><b>${nf(x[0])}</b><span>${x[1]}</span></div>`).join('')}</div><br><h2 style="margin:14px 0 12px">Что смотрят чаще</h2>
    ${top.map((x) => `<div class="tp"><div>${esc([x.o.jk, x.o.title].filter(Boolean).join('. '))}</div><span>${x.n} ${pl(x.n, 'просмотр', 'просмотра', 'просмотров')}${x.w ? ', ' + x.w + ' ' + pl(x.w, 'обращение', 'обращения', 'обращений') : ''}</span></div>`).join('') || '<div class="emp"><b>Пока нет просмотров</b>Поставьте ссылку на сайт в шапку Instagram, и здесь появятся цифры.</div>'}`;
  $$('[data-p]').forEach((b) => { b.onclick = () => { per = +b.dataset.p; stat(); }; });
}

const hk = (location.hash.match(/^#setup=([\w-]{20,})$/) || [])[1];
if (hk) setup(hk); else if (TOKEN) start(); else login();
})();
