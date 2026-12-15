(() => {
'use strict';
const API = (/^(localhost|127\.)/.test(location.hostname) && window.IM_API) || 'https://imarket-api.tamerlankajrolla2.workers.dev';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n) => Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '), dg = (s) => String(s || '').replace(/\D/g, '');
const mem = (m) => (m ? (m >= 1024 ? m / 1024 + ' ТБ' : m + ' ГБ') : '');
let TOK = null; try { TOK = localStorage.getItem('im_adm'); } catch (e) {}
const setTok = (t) => { TOK = t; try { t ? localStorage.setItem('im_adm', t) : localStorage.removeItem('im_adm'); } catch (e) {} };
try { const th = JSON.parse(localStorage.getItem('im_theme') || '"light"'); document.documentElement.dataset.theme = th; } catch (e) {}
const CAT = { iphone: 'Новые iPhone', ipad: 'iPad', mac: 'MacBook', audio: 'AirPods и Watch', acc: 'Чехлы и стёкла', dyson: 'Dyson', ps: 'PlayStation' };
const ST = { in: 'В наличии', res: 'В брони', sold: 'Продано', hid: 'Скрыто' }, OS = { new: 'Новая', work: 'В работе', done: 'Купил', lost: 'Отказ' }, OT = { buy: 'Бронь', trade: 'Trade-in', ask: 'Вопрос о цене' };
const A = { tab: 'ord', d: null, q: '', fo: '' }, D = $('#dlg');
const toast = (m) => { $$('.toast').forEach((x) => x.remove()); const e = document.createElement('div'); e.className = 'toast'; e.textContent = m; (D.open ? D : document.body).appendChild(e); setTimeout(() => e.remove(), 3000); };
async function api(p, o = {}) { const h = {}; if (TOK) h.Authorization = 'Bearer ' + TOK; let b = o.body; if (o.json) { b = JSON.stringify(o.json); h['Content-Type'] = 'application/json'; } let r; try { r = await fetch(API + p, { method: o.method || 'GET', headers: h, body: b }); } catch (e) { throw new Error('Нет связи с сервером. Проверьте интернет'); } const d = await r.json().catch(() => ({})); if (r.status === 401 && p !== '/login') { setTok(null); login(); } if (!r.ok) throw new Error(d.error || 'Ошибка ' + r.status); return d; }
const dlg = (t, h) => { D.innerHTML = `<div class="dh"><span>${t}</span><button data-x aria-label="Закрыть">✕</button></div><div class="db">${h}</div>`; if (!D.open) D.showModal(); D.scrollTop = 0; };
D.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) D.close(); });
const wa = (p) => { let d = dg(p); if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); if (d.length === 10) d = '7' + d; return d; };

function login() {
  $('#root').innerHTML = `<form class="lgn"><span class="wm"><i>i</i>MARKET</span><div class="fl"><label for="pw">Пароль от кабинета</label><input class="inp" id="pw" type="password" autocomplete="current-password" required></div><p class="err" style="margin:12px 0 0;min-height:24px"></p><button class="btn red blk">Войти</button></form>`;
  $('form').addEventListener('submit', async (e) => { e.preventDefault(); const b = $('.btn'); b.disabled = true; try { setTok((await api('/login', { method: 'POST', json: { password: $('#pw').value } })).token); load(); } catch (x) { $('.err').textContent = x.message; b.disabled = false; } });
}
async function load(q) { try { A.d = await api('/admin/all'); } catch (e) { if (TOK && !q) $('#root').innerHTML = `<div class="lgn"><h2>${esc(e.message)}</h2><button class="btn red blk" style="margin-top:20px" onclick="location.reload()">Обновить</button></div>`; else if (TOK) toast(e.message); return; } draw(); }
function draw() {
  const nw = A.d.orders.filter((o) => o.status === 'new').length, tabs = [['ord', 'Заявки' + (nw ? ` <span class="n">${nw}</span>` : '')], ['used', 'Б/у iPhone'], ['new', 'Новая техника'], ['set', 'Настройки']];
  $('#root').innerHTML = `<header class="top"><div class="w"><a class="wm" href="./" target="_blank"><i>i</i>MARKET</a><nav>${tabs.map((t) => `<button data-t="${t[0]}" class="${A.tab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</nav><div class="r"><button class="ib" data-out>Выйти</button></div></div></header><main class="w pg"></main>`;
  ({ ord: orders, used: () => goods('used'), new: () => goods('new'), set: sett })[A.tab]();
}
const M = () => $('main');
/* заявки */
function orders() {
  const d = A.d, since = new Date(Date.parse(d.today) - 6 * 864e5).toISOString().slice(0, 10), h = (k) => d.hits.filter((x) => x.k === k && x.d >= since).reduce((a, x) => a + x.n, 0), L = d.orders.filter((o) => !A.fo || o.status === A.fo);
  M().innerHTML = `<div class="kp"><div><b>${d.orders.filter((o) => o.status === 'new').length}</b><span>новых заявок</span></div><div><b>${h('visit')}</b><span>посещений за 7 дней</span></div><div><b>${h('item')}</b><span>открыли товар</span></div><div><b>${h('wa')}</b><span>нажали WhatsApp</span></div><div><b>${d.items.filter((i) => i.cat === 'used' && i.status === 'in').length}</b><span>б/у в наличии</span></div></div>
  <div class="hd"><h2>Заявки</h2><div class="rw"><select class="inp" id="fo" style="width:auto"><option value="">Все статусы</option>${Object.entries(OS).map(([k, v]) => `<option value="${k}"${A.fo === k ? ' selected' : ''}>${v}</option>`).join('')}</select><button class="btn ln sm" data-ref>Обновить</button></div></div>
  ${L.length ? L.map((o) => `<div class="bxp od" data-o="${o.id}"><div><h3>${esc(o.name || 'Без имени')}${o.status === 'new' ? '<span class="nw">новая</span>' : ''}</h3><div class="m">${OT[o.type] || ''}, ${new Date(o.ts).toLocaleString('ru', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}${o.total ? ', ' + nf(o.total) + ' ₸' : ''}</div><pre>${esc(o.text)}</pre><div class="rw" style="margin-top:14px"><a class="btn wa sm" target="_blank" rel="noopener" href="https://wa.me/${wa(o.phone)}">WhatsApp</a><a class="btn ln sm" href="tel:+${wa(o.phone)}">${esc(o.phone)}</a></div></div><div class="c"><select class="inp" data-os>${Object.entries(OS).map(([k, v]) => `<option value="${k}"${o.status === k ? ' selected' : ''}>${v}</option>`).join('')}</select><textarea class="inp" data-on placeholder="Заметка: о чём договорились">${esc(o.note)}</textarea><button class="ib" data-od style="justify-self:start;color:var(--red-t)">Удалить заявку</button></div></div>`).join('') : `<div class="em"><h3>Заявок пока нет</h3><p>Когда клиент отправит бронь, trade-in или вопрос о цене, заявка появится здесь и придёт вам в WhatsApp.</p></div>`}`;
}
/* товары */
function goods(k) {
  const U = k === 'used', all = A.d.items.filter((i) => (i.cat === 'used') === U), q = A.q.toLowerCase(), L = all.filter((i) => !q || (i.name + ' ' + i.mem + ' ' + i.note + ' ' + i.color + ' №' + i.id).toLowerCase().includes(q));
  M().innerHTML = `<div class="hd"><div><h2>${U ? 'Б/у iPhone' : 'Новая техника'}</h2><p class="hint">${U ? 'Цена и статус меняются сразу на сайте.' : 'Добавьте товар с ценой, и он появится в своём разделе. Пока раздел пуст, клиент спрашивает цену в WhatsApp.'}</p></div><div class="rw">${U ? '<button class="btn ln" data-imp>Загрузить прайс списком</button>' : ''}<button class="btn red" data-add="${U ? 'used' : 'iphone'}">Добавить товар</button></div></div>
  <input class="inp" id="q" placeholder="Поиск: 16 Pro, 256, №12" value="${esc(A.q)}" style="margin-bottom:12px"><div class="lst">${L.map((i) => `<div class="ln1 ${i.status}" data-i="${i.id}"><span class="ph">${i.photo ? `<img src="${API}/p/${esc(i.photo)}" alt="">` : esc((i.name.match(/\d+/) || [i.name[0]])[0])}</span><button class="nm" data-ed><b>${esc(i.name)} ${mem(i.mem)}</b><small>${[U ? (i.bat ? 'АКБ ' + i.bat + '%' : '') : CAT[i.cat], i.color, i.note, '№' + i.id].filter(Boolean).map(esc).join(', ')}</small></button><span class="pz"><input class="inp" data-pr inputmode="numeric" aria-label="Цена" value="${i.price ? nf(i.price) : ''}" placeholder="Цена"></span><span class="sz"><select class="inp" data-st aria-label="Статус">${Object.entries(ST).map(([a, b]) => `<option value="${a}"${i.status === a ? ' selected' : ''}>${b}</option>`).join('')}</select></span><button class="ib" data-del aria-label="Удалить">✕</button></div>`).join('') || `<div class="em" style="margin:0"><h3>${all.length ? 'Ничего не нашлось' : 'Здесь пока пусто'}</h3><p>${all.length ? 'Измените запрос.' : 'Нажмите «Добавить товар».'}</p></div>`}</div>`;
}
async function save(i) { await api('/admin/item/' + i.id, { method: 'PUT', json: i }); Object.assign(A.d.items.find((x) => x.id === i.id), i); }
async function shrink(f) { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), k = Math.min(1, 1200 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); return new Promise((r) => c.toBlob(r, 'image/jpeg', .84)); }
function edit(i) {
  const U = i.cat === 'used', f = (n, l, v, a = '') => `<div class="fl"><label>${l}<input class="inp" name="${n}" style="margin-top:8px" value="${esc(v ?? '')}" ${a}></label></div>`;
  dlg(i.id ? 'Товар №' + i.id : 'Новый товар', `<form class="g3"><div class="fl f2"><label>Раздел<select class="inp" name="cat" style="margin-top:8px"><option value="used">Б/у iPhone</option>${Object.entries(CAT).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label></div><div class="f2">${f('name', 'Название', i.name, 'required placeholder="iPhone 16 Pro Max"')}</div>${f('mem', 'Память, ГБ (1 ТБ = 1024)', i.mem || '', 'inputmode="numeric"')}${f('bat', 'Батарея, %', i.bat || '', 'inputmode="numeric"')}${f('price', 'Цена, ₸', i.price ? nf(i.price) : '', 'inputmode="numeric"')}${f('color', 'Цвет', i.color)}<div class="f2">${f('note', 'Особенности', i.note, 'placeholder="eSIM, царапина на рамке"')}</div><div class="fl f2"><label>Фото<input class="inp" type="file" accept="image/*" name="ph" style="margin-top:8px"></label><p class="hint" style="margin-top:6px">${i.photo ? 'Фото уже есть, новое его заменит.' : 'Без фото на полке стоит коробка с названием модели.'}</p></div>${i.photo ? '<label class="ck f2"><input type="checkbox" name="rmp">Убрать фото</label>' : ''}<p class="err f2" hidden></p><button class="btn red f2">Сохранить</button></form>`);
  const F = $('form', D); F.cat.value = i.cat; F.addEventListener('submit', async (e) => {
    e.preventDefault(); const b = $('.btn', F); b.disabled = true;
    try { const o = { ...i, cat: F.cat.value, name: F.name.value.trim(), mem: +dg(F.mem.value), bat: +dg(F.bat.value), price: +dg(F.price.value), color: F.color.value.trim(), note: F.note.value.trim() }; if (F.rmp && F.rmp.checked) o.photo = ''; if (F.ph.files[0]) o.photo = (await api('/admin/photo', { method: 'POST', body: await shrink(F.ph.files[0]) })).key; if (i.id) await api('/admin/item/' + i.id, { method: 'PUT', json: o }); else await api('/admin/item', { method: 'POST', json: o }); D.close(); toast('Сохранено, уже на сайте'); load(1); } catch (x) { const p = $('.err', F); p.textContent = x.message; p.hidden = false; b.disabled = false; }
  });
}
/* прайс списком: «iPhone 14 Pro Max 256 GB 77% 285 840» */
function parse(t) {
  return t.split(/\n/).map((s) => s.trim()).filter(Boolean).map((s) => {
    let x = s.replace(/ /g, ' '); const b = x.match(/(\d{2,3})\s*%/); if (b) x = x.replace(b[0], ' '); const m = x.match(/(\d+)\s*(tb|тб|gb|гб)/i); if (!m) return { s, bad: 'не вижу память (128 GB)' }; const name = x.slice(0, m.index).replace(/e-?sim/i, '').replace(/[\s,–-]+$/, '').replace(/\s+/g, ' ').trim(), rest = x.slice(m.index + m[0].length), es = /e-?sim/i.test(x);
    const nums = rest.replace(/e-?sim/ig, ' ').match(/\d{1,3}(?:[ .,]\d{3})+|\d{4,8}/g) || [], price = nums.length ? +dg(nums[0]) : 0; if (!name) return { s, bad: 'нет названия' }; if (price < 10000) return { s, bad: 'не вижу цену' };
    return { s, name: /^\d/.test(name) ? 'iPhone ' + name : name.replace(/^iphone/i, 'iPhone'), mem: +m[1] * (/t|т/i.test(m[2]) ? 1024 : 1), bat: b ? +b[1] : 0, price, note: es ? 'eSIM' : '', status: 'in' };
  });
}
function imp() {
  dlg('Загрузить прайс списком', `<form class="g3"><div class="fl f2"><label>Вставьте прайс, каждый телефон с новой строки<textarea class="inp" name="t" style="margin-top:8px;min-height:190px" placeholder="iPhone 14 Pro 128 GB 81% 285 840&#10;iPhone 16 Pro Max 256 GB 90% 506 000&#10;iPhone 17 Pro Max 1 TB eSIM 92% 714 600"></textarea></label></div><div class="pv f2" hidden></div><label class="ck f2"><input type="checkbox" name="r" checked>Заменить весь старый список б/у</label><p class="err f2" hidden></p><button class="btn red f2" disabled>Загрузить</button></form>`);
  const F = $('form', D), P = $('.pv', F), B = $('.btn', F); let L = [];
  F.t.addEventListener('input', () => { const r = parse(F.t.value); L = r.filter((x) => !x.bad); P.hidden = !r.length; P.innerHTML = r.filter((x) => x.bad).map((x) => `<div class="bad">${esc(x.s)}: ${x.bad}</div>`).join('') + L.map((x) => `<div>${esc(x.name)} ${mem(x.mem)}${x.note ? ' ' + x.note : ''}, ${x.bat ? x.bat + '%, ' : ''}${nf(x.price)} ₸</div>`).join(''); B.disabled = !L.length; B.textContent = L.length ? `Загрузить ${L.length}` : 'Загрузить'; });
  F.addEventListener('submit', async (e) => { e.preventDefault(); B.disabled = true; try { const r = await api('/admin/import', { method: 'POST', json: { replace: F.r.checked, items: L } }); D.close(); toast(`Загружено: ${r.n}. Цены уже на сайте`); load(1); } catch (x) { const p = $('.err', F); p.textContent = x.message; p.hidden = false; B.disabled = false; } });
}
/* настройки */
function sett() {
  const c = A.d.cfg, f = (n, l, a = '', two) => `<div class="fl${two ? ' f2' : ''}"><label>${l}<input class="inp" name="${n}" style="margin-top:8px" value="${esc(c[n] ?? '')}" ${a}></label></div>`;
  M().innerHTML = `<div class="hd"><h2>Настройки сайта</h2></div><form class="bxp g3" id="cf">${f('promo', 'Акция на первом экране', '', 1)}${f('promo_kk', 'Акция на казахском', '', 1)}${f('promo_until', 'Показывать акцию до', 'type="date"')}<label class="ck" style="align-self:end"><input type="checkbox" name="promo_on"${c.promo_on ? ' checked' : ''}>Акция включена</label>${f('phone', 'Телефон')}${f('wa', 'WhatsApp для заявок')}${f('address', 'Адрес')}${f('address_kk', 'Адрес на казахском')}${f('place', 'Ориентир')}${f('insta', 'Instagram без @')}${f('from', 'Открываемся, час', 'inputmode="numeric"')}${f('to', 'Закрываемся, час', 'inputmode="numeric"')}${f('rating', 'Рейтинг 2ГИС')}${f('ratings', 'Оценок в 2ГИС', 'inputmode="numeric"')}${f('reviews', 'Отзывов в 2ГИС', 'inputmode="numeric"')}${f('gis', 'Ссылка на 2ГИС')}<button class="btn red f2">Сохранить настройки</button></form>
  <form class="bxp g3" id="pf" style="margin-top:20px"><h3 class="f2">Сменить пароль</h3><div class="fl"><label>Текущий пароль<input class="inp" type="password" name="old" autocomplete="current-password" style="margin-top:8px" required></label></div><div class="fl"><label>Новый, от 8 символов<input class="inp" type="password" name="new" autocomplete="new-password" minlength="8" style="margin-top:8px" required></label></div><button class="btn ln f2">Сменить пароль</button></form>
  <a class="pm" style="background:var(--paper)" href="https://wa.me/77476128411?text=${encodeURIComponent('Здравствуйте! Вопрос по сайту iMARKET')}" target="_blank" rel="noopener"><b>Нужна помощь с сайтом? Хотите похожий сайт для бизнеса?</b><span>8 747 612 84 11</span></a>`;
  $('#cf').addEventListener('submit', async (e) => { e.preventDefault(); const o = {}; $$('[name]', e.target).forEach((x) => { o[x.name] = x.type === 'checkbox' ? x.checked : x.value.trim(); }); try { await api('/admin/cfg', { method: 'PUT', json: o }); Object.assign(A.d.cfg, o); toast('Настройки сохранены'); } catch (x) { toast(x.message); } });
  $('#pf').addEventListener('submit', async (e) => { e.preventDefault(); const F = e.target; try { setTok((await api('/admin/password', { method: 'POST', json: { old: F.old.value, new: F.new.value } })).token); F.reset(); toast('Пароль изменён'); } catch (x) { toast(x.message); } });
}
/* события */
function sure(b, t) { if (b.dataset.s) return true; const o = b.innerHTML; b.dataset.s = 1; b.textContent = t; setTimeout(() => { if (b.isConnected) { delete b.dataset.s; b.innerHTML = o; } }, 3500); return false; }
document.addEventListener('click', async (e) => {
  const q = (s) => e.target.closest(s); let b;
  try {
    if ((b = q('[data-t]'))) { A.tab = b.dataset.t; A.q = ''; draw(); scrollTo(0, 0); } else if (q('[data-out]')) { setTok(null); login(); } else if (q('[data-ref]')) { await load(1); toast('Обновлено'); }
    else if (q('[data-imp]')) imp(); else if ((b = q('[data-add]'))) edit({ cat: b.dataset.add, name: '', status: 'in', photo: '', color: '', note: '' });
    else if (q('[data-ed]')) edit(A.d.items.find((i) => i.id === +q('[data-i]').dataset.i));
    else if ((b = q('[data-del]'))) { if (!sure(b, 'Точно?')) return; const id = +q('[data-i]').dataset.i; await api('/admin/item/' + id, { method: 'DELETE' }); A.d.items = A.d.items.filter((i) => i.id !== id); goods(A.tab); toast('Удалено'); }
    else if ((b = q('[data-od]'))) { if (!sure(b, 'Точно удалить?')) return; const id = +q('[data-o]').dataset.o; await api('/admin/order/' + id, { method: 'DELETE' }); A.d.orders = A.d.orders.filter((o) => o.id !== id); draw(); }
  } catch (x) { toast(x.message); }
});
document.addEventListener('change', async (e) => {
  const t = e.target, r = t.closest('[data-i]'), o = t.closest('[data-o]');
  try {
    if (t.id === 'fo') { A.fo = t.value; return orders(); }
    if (r && (t.matches('[data-pr]') || t.matches('[data-st]'))) { const i = { ...A.d.items.find((x) => x.id === +r.dataset.i) }; i.price = +dg($('[data-pr]', r).value); i.status = $('[data-st]', r).value; await save(i); $('[data-pr]', r).value = i.price ? nf(i.price) : ''; r.className = 'ln1 ' + i.status; toast('Сохранено, уже на сайте'); }
    if (o && (t.matches('[data-os]') || t.matches('[data-on]'))) { const x = A.d.orders.find((y) => y.id === +o.dataset.o); x.status = $('[data-os]', o).value; x.note = $('[data-on]', o).value; await api('/admin/order/' + x.id, { method: 'PUT', json: { status: x.status, note: x.note } }); toast('Сохранено'); if (t.matches('[data-os]')) draw(); }
  } catch (x) { toast(x.message); }
});
document.addEventListener('input', (e) => { if (e.target.id !== 'q') return; A.q = e.target.value; const p = e.target.selectionStart; goods(A.tab); const n = $('#q'); n.focus(); n.setSelectionRange(p, p); });
setInterval(() => { if (TOK && A.d && A.tab === 'ord' && !D.open && document.visibilityState === 'visible' && !document.activeElement.matches('textarea,select,input')) load(1); }, 60000);
TOK ? load() : login();
})();
