// CRM: добавить или изменить объект. Текст объявления сам раскладывается по полям, фото уменьшаются на телефоне и уходят на сервер по одному.
import './photo.js';
import { A, $, $$, ic, esc, NB, nf, dc, pl, all, boss, wide, nameOf, team, c, RU, LS, api, op, set, act, toast, sheet, go, ask, inp, area, sel, chips, sw, er, cash, phone, phf, KIND, distBy, demoPic, DEMO, hooks, onSite } from './core.mjs';
import { ACT, sec, empty } from './parts.mjs';
import { missing } from './objects.mjs';
import { films, newVd, adopt, drop as dropVd } from './film.mjs';
import { docBox, adoptDocs, dropDocs } from './docs.mjs';
import { parseAd, COND, MAT, BATH, FURN, HEAT, UTIL, HAS, ROOMS, API, dg } from '../core.mjs';
import { DIST, side, OFFICE } from '../geo.mjs';
import { CityMap } from '../citymap.mjs';
import { req, pic } from '../net.mjs';

let E = null; // что сейчас правим: { id, d: поля, ph: [фото], from: заявка }
const key = () => 'edit_' + (E.id || 'new'), PIN = '<svg viewBox="0 0 44 56" aria-hidden="true"><path d="M22 55C22 55 42 35 42 21A20 20 0 0 0 2 21C2 35 22 55 22 55Z"/><circle cx="22" cy="21" r="7.500"/></svg>';
const L1 = (L, v) => [['', 'Не указано'], ...L.map((x) => [x[0], x[0][0].toUpperCase() + x[0].slice(1)]), ...(v && !L.some((x) => x[0] === v) ? [[v, v]] : [])];
const num = (v) => (v ? dc(v, 2) : ''), KP = ['kids', 'pets']; // кого пускают: спрашиваем только при аренде
const fromLead = (l) => { const { tx, price, deal, ...f } = parseAd(l.note || ''); return { ...f, deal: l.t === 'lease' ? 'rent' : 'sale', pv: { on: l.n || '', op: l.ph, note: l.note || '', ...(price ? { net: price } : {}) } }; }; // хозяин оставил заявку: что понятно из его слов, сразу в поля
function start(id, from) {
  if (E && E.id === (id === 'new' ? '' : id) && E.from === from) return; const o = id === 'new' ? null : A.ob[id], l = from && A.ld[from];
  E = { id: o ? String(o.id) : '', from, d: o ? structuredClone(o) : { deal: 'sale', kind: 'flat', ...(l ? fromLead(l) : {}) }, ph: o ? (o.ph || []).map((p) => ({ ...p })) : [], up: [] };
  const sv = LS.get(key()); if (sv && sv.d && Date.now() - sv.at < 7 * 864e5 && (!o || sv.u === o.u)) { E.d = sv.d; E.ph = sv.ph; E.back = 1; }
}
const put = () => { E.dirty = 1; LS.set(key(), { d: E.d, ph: E.ph.filter((p) => p.b).map(({ b, t, w, h, l }) => ({ b, t, w, h, ...(l ? { l } : {}) })), u: E.id ? (A.ob[E.id] || {}).u : 0, at: Date.now() }); };
const keep = () => { if (!E || !$('#ed')) return; read(); put(); };
export const leaveEdit = () => { E = null; }; // ушли со страницы: недописанное лежит в памяти телефона и вернётся
const drop = () => { if (E) LS.del(key()); E = null; };

export function edit(id, from = '') {
  if (id !== 'new' && !A.ob[id]) return { t: 'Объект', back: '#/objects', h: empty('Объекта нет', 'Его удалили.') }; if (id !== 'new' && !wide() && A.ob[id].own !== A.me.id) return { t: 'Объект', back: '#/object/' + id, h: empty('Это объект другого сотрудника', 'Изменить его может тот, кто ведёт, или руководитель.') };
  start(id, from); const o = E.d, pv = o.pv || {}, nw = !E.id;
  return {
    t: nw ? 'Новый объект' : 'Изменить объект', back: nw ? '#/objects' : '#/object/' + E.id, edit: 1,
    h: `<form class="fm ed" id="ed" novalidate>${E.back ? `<p class="note">Продолжаем с того места, где вы остановились. <button class="lk" type="button" data-a="eclear">Начать заново</button></p>` : ''}
${nw ? `<fieldset class="pst"><legend>Есть готовый текст объявления?</legend><p class="sub">Вставьте его целиком: комнаты, площадь, этаж, цена и описание встанут в поля сами.</p><textarea id="ad" rows="4" placeholder="Продаётся 2-комнатная квартира в ЖК…" aria-label="Текст объявления"></textarea><button class="bt sm" type="button" data-a="parse">Разложить по полям</button></fieldset>` : ''}
<fieldset><legend>Фото</legend><div class="ph" id="ph"></div><label class="bt li addp">${ic('photo')}Добавить фото<input type="file" accept="image/*" multiple id="fi"></label><p class="hn">Первое фото станет обложкой. Нажмите на фото, чтобы подписать комнату, подвинуть или удалить.</p></fieldset>
<fieldset><legend>Видео</legend>${films(E.id, 1)}${DEMO ? '' : '<p class="hn">До трёх минут. Телефон сам сожмёт видео, чтобы на сайте оно открывалось быстро. Пока идёт отправка, можно заполнять остальное, главное не закрывать CRM.</p>'}${inp('Или ссылка на Instagram, TikTok, YouTube', 'vid', o.vid || '', 'type="url" inputmode="url"')}</fieldset>
<fieldset><legend>Главное</legend>${chips('deal', [['sale', 'Продажа'], ['rent', 'Аренда'], ['day', 'Посуточно']], o.deal || 'sale')}${chips('kind', Object.entries(KIND).map(([k, x]) => [k, x[0]]), o.kind || 'flat')}<div data-k="flat house dacha"><span class="lb">Комнат</span>${chips('rooms', [[0.5, 'Студия'], ...[1, 2, 3, 4, 5, 6, 7].map((n) => [n, n])], o.rooms || '')}</div>
<label class="fl"><span data-prl>Цена, ₸</span><input name="price" value="${o.price || ''}" inputmode="decimal" data-cash placeholder="Например, 28,5 млн"></label><p class="hn">Если оставить пустым, на сайте будет «Цена по запросу».</p><div data-d="rent day"><div class="tw">${inp('Залог, ₸', 'gar', o.gar || '', 'inputmode="decimal" data-cash="1" placeholder="Если нужен"')}${sel('Коммунальные', 'util', L1(UTIL, o.util), o.util || '')}</div><div class="gap1">${chips('has', KP.map((k) => [k, HAS[k][0]]), o.has || [], 1)}</div></div><div class="cks"><div data-d="sale">${sw('Можно в ипотеку', 'mort', o.mort)}</div>${sw('Торг', 'barg', o.barg)}<div data-d="sale">${sw('Обмен', 'swap', o.swap)}</div>${sw('Срочно', 'hot', o.hot)}</div>
<div class="tw t3"><div data-k="flat house room com dacha">${inp('Площадь, м²', 'area', num(o.area), 'inputmode="decimal"')}</div><div data-k="flat house">${inp('Кухня, м²', 'kit', num(o.kit), 'inputmode="decimal"')}</div><div data-k="house land dacha">${inp('Участок, соток', 'land', num(o.land), 'inputmode="decimal"')}</div><div data-k="flat room com">${inp('Этаж', 'floor', o.floor || '', 'inputmode="numeric"')}</div><div data-k="flat room com house dacha">${inp('Этажей в доме', 'floors', o.floors || '', 'inputmode="numeric"')}</div><div data-k="flat house room com dacha">${inp('Год постройки', 'year', o.year || '', 'inputmode="numeric"')}</div></div><div data-yr hidden>${inp('Разрешение на привлечение денег дольщиков', 'perm', o.perm || '', 'maxlength="160" placeholder="№ 12 от 03.05.2026"')}<p class="hn">Дом ещё строится: по закону в рекламе нужны номер и дата разрешения или договора о гарантии. Их знает застройщик.</p></div></fieldset>
<fieldset><legend>Где находится</legend><div data-k="flat room com">${inp('Жилой комплекс', 'cx', o.cx || '', 'maxlength="80" list="cxs"')}<datalist id="cxs">${[...new Set(all('ob').map((x) => x.cx).filter(Boolean))].map((x) => `<option value="${esc(x)}">`).join('')}</datalist></div>${inp('Адрес', 'addr', (o.addr || {}).ru || '', 'maxlength="160" placeholder="Улица и дом"')}${sel('Район', 'dist', [['', 'Не указан'], ...[...DIST].sort((a, b) => a.ru.localeCompare(b.ru, 'ru')).map((d) => [d.k, d.ru])], o.dist || '')}<div class="pt1"><button class="bt li" type="button" data-a="point">${ic('pin')}<span data-pt>${o.at ? 'Точка на карте стоит' : 'Поставить точку на карте'}</span></button><span class="hn" data-sd>${o.at ? RU.shore(side(...o.at)) : ''}</span></div></fieldset>
<fieldset><legend>Описание</legend>${area('На русском', 'tx', (o.tx || {}).ru || '', 'rows="6" maxlength="5000" placeholder="Что хорошего в квартире и рядом с домом"')}<details class="dt"${(o.tx || {}).kk ? ' open' : ''}><summary>На казахском</summary>${area('Сипаттамасы', 'txk', (o.tx || {}).kk || '', 'rows="5" maxlength="5000"')}${inp('Мекенжайы', 'addrk', (o.addr || {}).kk || '', 'maxlength="160"')}<p class="hn">Если не заполнять, на казахской странице будет короткое описание из полей.</p></details></fieldset>
<details class="dt"><summary>Состояние и удобства</summary><div class="tw"><div data-k="flat house room com dacha">${sel('Состояние', 'cond', L1(COND, o.cond), o.cond || '')}</div><div data-k="flat house room com dacha">${sel('Дом', 'mat', L1(MAT, o.mat), o.mat || '')}</div><div data-k="flat house">${sel('Санузел', 'bath', L1(BATH, o.bath), o.bath || '')}</div><div data-k="flat house room">${sel('Мебель', 'furn', L1(FURN, o.furn), o.furn || '')}</div><div data-k="flat house room com dacha">${sel('Отопление', 'heat', L1(HEAT, o.heat), o.heat || '')}</div><div data-k="flat house com">${inp('Потолки, м', 'ceil', num(o.ceil), 'inputmode="decimal"')}</div></div><span class="lb">Что есть</span>${chips('has', Object.entries(HAS).filter(([k]) => !KP.includes(k)).map(([k, x]) => [k, x[0]]), o.has || [], 1)}</details>
<fieldset class="pv"><legend>${ic('lock')}Только для агентства</legend><p class="sub">Видите вы и тот, кто ведёт объект. На сайт это не попадает.</p><div class="tw">${inp('Хозяин', 'on', pv.on || '', 'maxlength="80"')}${inp('Телефон хозяина', 'op', pv.op ? phf(pv.op) : '', 'type="tel" inputmode="tel" data-ph')}${inp('Цена хозяина, ₸', 'net', pv.net || '', 'inputmode="decimal" data-cash')}${inp('Комиссия', 'com', pv.com || '', 'maxlength="80"')}</div>${inp('Где ключи', 'key', pv.key || '', 'maxlength="120"')}${area('Заметка', 'pn', pv.note || '', 'rows="2" maxlength="2000"')}${wide() && all('st').length > 1 ? sel('Кто ведёт объект', 'own', team().map((s) => [s.id, s.n]), o.own || A.me.id) : ''}${wide() ? sel('Кто открыл заявку на объект', 'opn', [['', 'Определить самой CRM'], ['st', 'Сотрудник'], ['co', 'Компания']], o.opn || '') : ''}</fieldset>
<fieldset class="pv"><legend>${ic('lock')}Документы</legend><p class="sub">PDF или фото. На сайт не попадают.</p>${docBox('ob', E.id || 'new')}</fieldset>
${er}<div class="sv">${nw || ['draft', 'off', 'pause', 'check'].includes(o.st) ? `<button class="bt" type="submit" value="on">${A.me.chk && !wide() ? 'Отправить на проверку' : 'Выложить на сайт'}</button><button class="bt li" type="submit" value="${nw ? 'draft' : ''}">${nw ? 'В черновики' : 'Сохранить'}</button>` : '<button class="bt" type="submit" value="">Сохранить</button>'}</div></form>`,
    init,
  };
}
function read() { // поля формы → E.d
  const f = $('#ed'); if (!f || !E) return; const v = Object.fromEntries(new FormData(f)), d = E.d, k = v.kind, on = (n) => { const b = f.elements[n], x = b && (b.closest ? b.closest('[data-k]') : b[0].closest('[data-k]')); return !x || x.dataset.k.split(' ').includes(k); }, n = (x) => parseFloat(String(x || '').replace(/\s|\u00a0/g, '').replace(',', '.')) || 0, small = v.deal !== 'sale';
  Object.assign(d, { deal: v.deal, kind: k, rooms: on('rooms') ? n(v.rooms) : 0, price: cash(v.price, small), cx: on('cx') ? v.cx.trim() : '', dist: v.dist, addr: { ru: v.addr.trim(), kk: v.addrk.trim() }, tx: { ru: v.tx.trim(), kk: v.txk.trim() }, vid: v.vid.trim(), has: $$('[name=has]:checked', f).map((x) => x.value), pv: { on: v.on, op: phone(v.op) || dg(v.op), net: cash(v.net, small), com: v.com, key: v.key, note: v.pn } });
  for (const x of ['area', 'kit', 'land', 'floor', 'floors', 'year', 'ceil']) d[x] = on(x) ? n(v[x]) : 0; for (const x of ['cond', 'mat', 'bath', 'furn', 'heat']) d[x] = on(x) ? v[x] : ''; for (const x of ['mort', 'barg', 'swap', 'hot']) d[x] = v[x] ? 1 : 0; if (small) d.mort = d.swap = 0; else d.has = d.has.filter((k) => !KP.includes(k)); d.gar = small ? cash(v.gar, 1) : 0; d.util = small ? v.util : ''; d.perm = !small && d.year > +A.today.slice(0, 4) ? v.perm.trim() : ''; if (v.own) d.own = v.own; if ('opn' in v) d.opn = v.opn;
}
function init(el) {
  const yr = () => { const g = $('#ed', el); $('[data-yr]', g).hidden = !(g.deal.value === 'sale' && +g.year.value > +A.today.slice(0, 4)); }; yr(); $('#ed', el).addEventListener('input', yr); $('#ed', el).addEventListener('change', yr);
  const f = $('#ed', el), kind = () => { const k = f.kind.value; $$('[data-k]', f).forEach((x) => { x.hidden = !x.dataset.k.split(' ').includes(k); }); $$('[data-d]', f).forEach((x) => { x.hidden = !x.dataset.d.split(' ').includes(f.deal.value); }); $('[data-prl]', f).textContent = { sale: 'Цена, ₸', rent: 'Цена в месяц, ₸', day: 'Цена в сутки, ₸' }[f.deal.value]; const S = f.deal.value === 'sale'; f.price.dataset.cash = f.net.dataset.cash = S ? '' : '1'; f.price.placeholder = S ? 'Например, 28,5 млн' : f.deal.value === 'rent' ? 'Например, 250 000' : 'Например, 15 000'; f.com.placeholder = S ? 'Например: 2% или 300 000' : 'Например: 50% или 100 000'; };
  let t; f.addEventListener('input', () => { clearTimeout(t); t = setTimeout(keep, 700); }); f.addEventListener('change', (e) => { if (e.target.name === 'kind' || e.target.name === 'deal') kind(); if (e.target.name === 'dist' && e.target.value && !E.d.at) $('[data-sd]', f).textContent = RU.shore(distBy[e.target.value].s); }); kind(); tiles();
  $('#fi', f).addEventListener('change', (e) => { add([...e.target.files]); e.target.value = ''; });
  $('#ph', f).addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) photo(+b.dataset.i); });
  let from = -1; const g = $('#ph', f); g.addEventListener('dragstart', (e) => { const b = e.target.closest('[data-i]'); if (b) { from = +b.dataset.i; e.dataTransfer.effectAllowed = 'move'; } }); g.addEventListener('dragover', (e) => { if (from >= 0) e.preventDefault(); }); g.addEventListener('drop', (e) => { const b = e.target.closest('[data-i]'); if (from < 0 || !b) return; e.preventDefault(); const [p] = E.ph.splice(from, 1); E.ph.splice(+b.dataset.i, 0, p); from = -1; tiles(); keep(); });
  f.addEventListener('dragover', (e) => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); }); f.addEventListener('drop', (e) => { const F = [...(e.dataTransfer.files || [])].filter((x) => /^image\//.test(x.type)); if (F.length) { e.preventDefault(); add(F); } });
  f.addEventListener('submit', (e) => { e.preventDefault(); save(e.submitter ? e.submitter.value : ''); });
}
ACT.eclear = () => { ask('Начать заново?', 'Всё, что вы ввели и не сохранили, пропадёт.', 'Начать заново').then((y) => { if (y) { const h = location.hash; if (!E.id) { dropVd(); dropDocs(); } drop(); go(h); } }); };
ACT.parse = () => {
  const t = $('#ad').value.trim(); if (!t) return toast('Сначала вставьте текст объявления', 1); read(); const o = parseAd(t), d = E.d, y = scrollY;
  Object.entries(o).forEach(([k, v]) => { if (k === 'tx' || k === 'addr') d[k] = { ...(d[k] || {}), ...v }; else if (k === 'has') d.has = [...new Set([...(d.has || []), ...v])]; else d[k] = v; }); put(); hooks.paint(1);
  $('#ad').value = t; scrollTo(0, y); const n = Object.keys(o).filter((k) => !['deal', 'kind'].includes(k)).length; toast(n ? `Заполнили ${n} ${pl(n, 'поле', 'поля', 'полей')}. Проверьте их ниже` : 'Не нашли в тексте площадь, цену или комнаты', !n);
};

/* ---------- фото ---------- */
function tiles() { const g = $('#ph'); if (!g || !E) return; g.innerHTML = E.ph.map((p, i) => `<button type="button" data-i="${i}" draggable="true" class="${p.err ? 'bad' : p.b ? '' : 'wt'}" aria-label="Фото ${i + 1}${p.l ? ', ' + ROOMS[p.l][0] : ''}">${p.url || p.t ? `<img src="${esc(p.url || c.img(p.t))}" alt="" draggable="false">` : ''}${p.err ? `<i>${esc(p.err)}</i>` : p.b ? (p.l || !i ? `<i>${!i ? 'Обложка' : ''}${!i && p.l ? ', ' + ROOMS[p.l][0].toLowerCase() : p.l && i ? ROOMS[p.l][0] : ''}</i>` : '') : `<em style="--p:${p.pr || 0}%"></em>`}</button>`).join(''); }
let run = 0; const Q = [];
function add(F) {
  const free = 40 - E.ph.length; if (F.length > free) toast(`Можно до 40 фото. Добавим первые ${Math.max(0, free)}`, 1);
  F.slice(0, Math.max(0, free)).forEach((file) => { const p = { file, own: E }; E.ph.push(p); Q.push(p); }); tiles(); while (run < 2 && Q.length) work();
}
async function work() {
  run++; const p = Q.shift(), mine = () => E === p.own && E.ph.includes(p);
  try {
    if (mine()) {
      p.err = ''; const r = await window.CabPhoto.shrink(p.file, { big: 1600, th: 640 }); p.url = URL.createObjectURL(r.thumb || r.big); p.w = r.w; p.h = r.h; p.pr = 8; tiles();
      const total = r.big.size + r.thumb.size, send = async (b, base) => (DEMO ? (await api('/crm/photo', { method: 'POST', body: b, headers: { 'Content-Type': 'image/jpeg' } })).key : (await window.CabPhoto.send(API + '/crm/photo', b, { Authorization: 'Bearer ' + LS.get('token'), 'Content-Type': 'image/jpeg' }, (n) => { p.pr = 8 + Math.round((92 * (base + n)) / total); const e = $(`#ph [data-i="${E ? E.ph.indexOf(p) : -1}"] em`); if (e) e.style.setProperty('--p', p.pr + '%'); })).key);
      p.t = await send(r.thumb, 0); const b = await send(r.big, r.thumb.size); if (DEMO) for (const k of [p.t, b]) demoPic[k] = await pic(k); p.b = b; delete p.file;
    }
  } catch (e) { p.err = e.code === 'heic' ? 'Формат HEIC' : e.code === 'read' || e.code === 'decode' ? 'Не открылось' : 'Не отправилось'; toast(e.code === 'heic' ? cap(e.message) : p.err === 'Не отправилось' ? 'Фото не отправилось. Нажмите на него, чтобы повторить' : 'Телефон не отдал это фото. Выберите его ещё раз', 1); }
  run--; if (mine()) { tiles(); if (p.b) keep(); } if (Q.length) work();
}
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
function photo(i) {
  const p = E.ph[i]; if (!p) return; if (p.err) { if (p.file && !/HEIC|открылось/.test(p.err)) { p.err = ''; p.pr = 0; Q.push(p); tiles(); if (run < 2) work(); } else { E.ph.splice(i, 1); tiles(); } return; } if (!p.b) return;
  const move = (n) => { const [x] = E.ph.splice(i, 1); E.ph.splice(n, 0, x); };
  sheet(`Фото ${i + 1} из ${E.ph.length}`, `<div class="pz"><img src="${esc(p.url || c.img(p.t))}" alt=""></div><span class="lb">Что на фото</span>${chips('l', Object.entries(ROOMS).map(([k, x]) => [k, x[0]]), p.l || '')}<p class="bts">${i ? '<button class="bt li sm" type="button" data-v="first">Сделать обложкой</button><button class="bt li sm" type="button" data-v="l">Раньше</button>' : ''}${i < E.ph.length - 1 ? '<button class="bt li sm" type="button" data-v="r">Позже</button>' : ''}<button class="bt li sm red" type="button" data-v="del">Удалить</button></p>`, {
    open: (d) => $$('[name=l]', d).forEach((r) => r.addEventListener('change', () => { p.l = r.value; tiles(); keep(); })),
    pick: (v, close) => { if (v === 'first') move(0); if (v === 'l') move(i - 1); if (v === 'r') move(i + 1); if (v === 'del') E.ph.splice(i, 1); tiles(); keep(); close(); },
  });
}

/* ---------- точка на карте ---------- */
export function pointSheet(at, done, title = 'Где находится') { // двигают карту, метка стоит посередине
  let m; sheet(title, `<div class="pmw"><div class="mpc" tabindex="0" role="application" aria-label="Карта Атырау"></div><span class="pinc">${PIN}</span><div class="mpz"><button class="ib" type="button" data-v="+" aria-label="Приблизить">${ic('plus')}</button><button class="ib" type="button" data-v="-" aria-label="Отдалить">${ic('minus')}</button></div><p class="osm">© OpenStreetMap</p></div><div class="pmb"><p data-w></p><button class="bt" type="button" data-v="ok">Поставить точку здесь</button></div>`, {
    cls: 'full', open: (d) => { const w = $('[data-w]', d); m = new CityMap($('.mpc', d), { tiles: true, onMove: (x) => { const nr = DIST.reduce((a, b) => (Math.hypot(b.x - x.cx, b.y - x.cy) < Math.hypot(a.x - x.cx, a.y - x.cy) ? b : a)); w.textContent = `${RU.shore(side(x.cx, x.cy))}, рядом ${nr.ru}`; } }); m.set(at[0], at[1], at[2] || 2.2); },
    pick: (v, close) => { if (v === '+') m.zoom(1.7); else if (v === '-') m.zoom(1 / 1.7); else { done([Math.round(m.cx), Math.round(m.cy)]); close(); } },
  });
}
ACT.point = () => {
  read(); const d = E.d, b = distBy[d.dist], at = d.at ? [...d.at, 3] : b ? [b.x, b.y, 1.2] : [OFFICE[0], OFFICE[1], 0.35];
  pointSheet(at, (p) => { d.at = p; d.side = side(...p); $('[data-pt]').textContent = 'Точка на карте стоит'; $('[data-sd]').textContent = RU.shore(d.side); const s = $('#ed [name=dist]'); if (!s.value) { const n = DIST.reduce((x, y) => (Math.hypot(y.x - p[0], y.y - p[1]) < Math.hypot(x.x - p[0], x.y - p[1]) ? y : x)); if (Math.hypot(n.x - p[0], n.y - p[1]) * 5 < 1500) s.value = n.k; } keep(); });
};

/* ---------- сохранить ---------- */
async function save(st) {
  read(); const f = $('#ed'), m = $('.er', f), no = (x) => { m.textContent = x; m.hidden = false; m.scrollIntoView({ block: 'center' }); }, d = E.d, W = E.ph.filter((p) => !p.b && !p.err); m.hidden = true;
  if (W.length) return no(`Ещё отправляются фото: ${W.length}. Подождите немного.`); const ph = E.ph.filter((p) => p.b).map(({ b, t, w, h, l }) => ({ b, t, w, h, ...(l ? { l } : {}) })); d.ph = ph;
  if (!d.at && d.dist) d.side = distBy[d.dist].s; if (d.pv.op && !phone(d.pv.op) && d.pv.op.length !== 4) return no('Проверьте телефон хозяина'); if (d.floor && d.floors && d.floor > d.floors) return no('Этаж больше, чем этажей в доме'); if (d.year && (d.year < 1900 || d.year > 2040)) return no('Проверьте год постройки');
  const want = st || d.st || 'draft'; if (want === 'on' || want === 'dep') { const x = missing(d); if (x.length) return no('Для сайта не хватает: ' + x.join(', ') + '.' + (E.id ? '' : ' Пока можно сохранить в черновики.')); }
  const { id, ts, pts, cts, sat, old, u, by, rem, h, vd, ...x } = d; if (st) x.st = st; if (!E.id && newVd().length) x.vd = newVd(); // видео готового объекта сохраняется само, отдельно от формы
  const bt = $$('[type=submit]', f); bt.forEach((b) => { b.disabled = true; });
  try {
    if (!E.id && E.from) x.ld = E.from; const r = await set('ob', E.id, x), o = r.docs.find((y) => y[0] === 'ob')[2], nw = !E.id, from = E.from; drop(); if (nw) { adopt(o.id); adoptDocs(o.id); } if (from && A.ld[from]) op({ op: 'ev', c: 'ld', id: from, k: 'note', x: 'Завели объект № ' + o.id }).catch(() => {});
    toast(o.st === 'check' ? 'Отправили руководителю на проверку' : st === 'on' ? 'Объект на сайте' : 'Сохранили'); go('#/object/' + o.id); if (st === 'on' && o.st === 'on') setTimeout(() => live(o), 450);
  } catch (e) { no(e.message); if (!e.code) console.error(e); bt.forEach((b) => { b.disabled = false; }); }
}
// объект только что появился на сайте: что с ним сделать дальше
function live(o) { const a = (k, i, t, x) => `<button type="button" data-a="${k}" data-id="${o.id}">${ic(i)}<span><b>${t}</b><small>${x}</small></span></button>`; sheet('Объект на сайте', `<p class="tx">Клиенты уже видят его. Можно сразу рассказать о нём:</p><div class="al">${a('buyers', 'people', o.deal === 'sale' ? 'Подобрать покупателей' : 'Кто снимет', 'Кому из клиентов подходит')}${a('adtext', 'copy', 'Текст объявления', 'Для Instagram, WhatsApp и Крыши')}${a('story', 'photo', 'Картинка для сторис', 'Фото, цена и телефон')}${a('olink', 'share', 'Ссылка для клиента', 'Открыть, скопировать или отправить')}</div>`); }
