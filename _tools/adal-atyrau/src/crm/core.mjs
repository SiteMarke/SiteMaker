// CRM «Адал»: данные, связь с сервером, общие помощники.
import { API, SM, RU, KK, esc, NB, nf, dc, pl, dg, phone, phf, cap, dl, dow, dayOf, addD, hm, DW, DS, mln, KIND, KINDS, onSite, fit, SITE, CFG, BOSS } from '../core.mjs';
import { distBy } from '../geo.mjs';
import { req, pic, DEMO } from '../net.mjs';
import { ic as ic0, LOGO, ROOF_SVG, ROOF_D } from '../ui.mjs';

const D = document; export const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
export const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem('ad_crm_' + k)); return v ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('ad_crm_' + k, JSON.stringify(v)); } catch (e) { /* память закрыта */ } }, del(k) { try { localStorage.removeItem('ad_crm_' + k); } catch (e) { /* память закрыта */ } } };
const I = {
  today: '<path d="M4 11.500 12 5l8 6.500M6 10v9.500h12V10"/><path d="m9.300 14.700 2 2 3.600-4.200"/>', inbox: '<path d="M3.700 13.500 6 5.500h12l2.300 8v6H3.700Z"/><path d="M3.700 13.500H9l1.200 2.500h3.600l1.200-2.500h5.300"/>', build: '<path d="M5 20V5.500L13 4v16M13 9.500l6 1.500v9M3 20h18M8 8.500h2M8 12h2M8 15.500h2M16 13.500v0M16 16.500v0"/>', cal: '<path d="M4 6h16v14H4zM4 10.300h16M8 3.500V8M16 3.500V8"/>', more: '<circle cx="5.500" cy="12" r="1.200" fill="currentColor"/><circle cx="12" cy="12" r="1.200" fill="currentColor"/><circle cx="18.500" cy="12" r="1.200" fill="currentColor"/>',
  find: '<circle cx="10.500" cy="10.500" r="6.300"/><path d="m15.300 15.300 5 5"/>', note: '<path d="M5 4.500h14v10l-5 5H5Z"/><path d="M19 14.500h-5v5M8.500 9h7M8.500 12.500h4"/>', people: '<circle cx="9" cy="8.500" r="3.400"/><path d="M2.700 19.500c.6-3.400 3-5.200 6.300-5.200s5.700 1.800 6.300 5.200M15.500 5.300a3.400 3.400 0 0 1 0 6.400M17.600 14.700c2 .6 3.300 2.200 3.700 4.800"/>', chart: '<path d="M4 4v16h16"/><path d="M8.500 16v-4M13 16V8M17.500 16v-6"/>', bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15ZM10 20.500h4"/>', log: '<path d="M5 5h14M5 10h14M5 15h9M5 20h6"/>', user: '<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20c.7-4 3.500-6 7.500-6s6.800 2 7.500 6"/>', site: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c3 2.500 3.800 5.500 3.800 8.500s-.8 6-3.800 8.500c-3-2.500-3.800-5.500-3.800-8.500S9 6 12 3.500Z"/>',
  help: '<circle cx="12" cy="12" r="8.500"/><path d="M9.500 9.700a2.500 2.500 0 1 1 3.600 2.200c-.8.400-1.100.9-1.100 1.800M12 16.800v0"/>', edit: '<path d="m14.500 5.500 4 4L8.500 19.500l-5 1 1-5Z"/>', trash: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/>', photo: '<path d="M4 7h4l1.500-2.500h5L16 7h4v12H4Z"/><circle cx="12" cy="13" r="3.500"/>', send: '<path d="m4 11.500 16-7-6 16-3-6.500Z"/>', lock: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>', eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="2.800"/>', down: '<path d="M12 4v11M7.500 11l4.500 4.500L16.500 11M5 19.500h14"/>', exit: '<path d="M10 4.500H5v15h5M10 12h10M16.500 8.500 20 12l-3.500 3.500"/>', key: '<circle cx="8" cy="15.500" r="4.300"/><path d="m11.200 12.300 8.300-8.300M16 7.500l2.700 2.700"/>', money: '<path d="M3 6.500h18v11H3z"/><circle cx="12" cy="12" r="2.600"/>', ph2: '<path d="M7 3h10v18H7zM10.500 18h3"/>', filter: '<path d="M4 6h16l-6.300 7.500V19l-3.400-2v-3.500Z"/>',
};
export const ic = (n) => (I[n] ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>` : ic0(n));

/* ---------- данные ---------- */
export const A = { me: null, ob: {}, ld: {}, tk: {}, st: {}, rv: {}, cfg: { ...CFG }, opt: {}, views: [], now: 0, today: dayOf(), hold: false };
export const all = (c) => Object.values(A[c]), boss = () => A.me && A.me.id === 'own', wide = () => boss() || !!(A.me && A.me.all);
export const man = (id) => A.st[id] || null, full = (s) => [s.n, s.f].filter(Boolean).join(' '), nameOf = (id) => { const s = man(id); return id === 'site' ? 'Сайт' : s ? (s.f && all('st').some((y) => y.id !== id && y.n === s.n) ? full(s) : s.n) : id ? 'Бывший сотрудник' : 'Никто'; }, // тёзок различаем по фамилии
  team = () => all('st').filter((s) => !s.off).sort((a, b) => (a.id === 'own' ? -1 : b.id === 'own' ? 1 : a.ts - b.ts));
export const c = { ...RU, img: (k) => (/^(blob:|data:|https?:)/.test(k) ? k : /^g\//.test(k) ? '../' + k : demoPic[k] || (DEMO ? '' : API + '/p/' + k)) };
export const mark = () => (A.cfg.logo ? `<img class="lgi" src="${esc(c.img(A.cfg.logo))}" alt="">` : LOGO); // логотип: свой, если загрузили, иначе ADAL
// цвета и логотип, выбранные для сайта, видны и в CRM
export function look() { const p = A.cfg.pal && A.cfg.pal !== 'navy' ? A.cfg.pal : '', R = D.documentElement; if (p) R.dataset.pal = p; else delete R.dataset.pal; try { localStorage.setItem('ad_pal', JSON.stringify(p)); } catch (e) { /* память закрыта */ } $$('[data-lg]').forEach((e) => { if (e.dataset.k !== (A.cfg.logo || '')) { e.dataset.k = A.cfg.logo || ''; e.innerHTML = mark(); } }); }
const newCfg = async (x) => { if (DEMO && x.logo && !demoPic[x.logo]) demoPic[x.logo] = await pic(x.logo); A.cfg = { ...CFG, ...x }; look(); };
export const demoPic = {}; async function pics(L) { if (DEMO) for (const o of L) for (const p of (o && o.ph) || []) for (const k of [p.b, p.t]) if (k && !/^g\//.test(k) && !demoPic[k]) demoPic[k] = await pic(k); }
const ERR = { net: 'Нет связи. Проверьте интернет', auth: 'Войдите ещё раз', deny: 'Это может только руководитель', wrong: 'Неверный телефон или пароль', off: 'Кабинет отключён. Обратитесь к руководителю', many: 'Много попыток подряд. Подождите 15 минут', phone: 'Проверьте номер телефона', short: 'Пароль нужен не короче 8 символов', dup: 'Этот номер уже занят другим сотрудником', name: 'Укажите имя', taken: 'Эту заявку уже взял другой сотрудник', late: 'Карточку только что изменили. Попробуйте ещё раз', notfound: 'Этого уже нет: удалили или передали', code: 'Ссылка уже использована. Попросите новую', old: 'Текущий пароль неверный', jpeg: 'Нужно фото JPG', file: 'Фото слишком большое', big: 'Слишком много текста', bad: 'Не получилось сохранить: проверьте поля', server: 'Сервер не ответил. Попробуйте ещё раз' };
let TK = LS.get('token'); export const hasToken = () => !!TK, setToken = (t) => { TK = t; if (t) LS.set('token', t); else LS.del('token'); };
export const hooks = { out: () => {}, paint: () => {} };
export async function api(path, o = {}) {
  const h = { ...(o.headers || {}) }; if (TK) h.Authorization = 'Bearer ' + TK; let b = o.body; if (o.json !== undefined) { h['Content-Type'] = 'application/json'; b = JSON.stringify(o.json); }
  let r; try { r = await req(path, { method: o.method || (b === undefined ? 'GET' : 'POST'), headers: h, body: b }); } catch (e) { throw Object.assign(new Error(ERR.net), { code: 'net' }); }
  let d = {}; try { d = await r.json(); } catch (e) { d = { error: 'server' }; } if (r.ok) return d; const code = d.error || 'server'; if (r.status === 401 && path.startsWith('/crm')) hooks.out(); throw Object.assign(new Error(ERR[code] || ERR.server), { code });
}
export const take = (docs) => (docs || []).forEach(([k, id, d]) => { if (!A[k]) return; if (d) A[k][id] = d; else delete A[k][id]; if (d && A.me && k === 'st' && id === A.me.id) A.me = { ...A.me, ...d }; });
// последний вид CRM лежит в телефоне: открывается сразу, даже если связь плохая, а потом догружает свежее
const KEEP = ['me', 'ob', 'ld', 'tk', 'st', 'rv', 'cfg', 'opt', 'views', 'now', 'today']; let kt = 0;
const stash = () => { if (DEMO) return; clearTimeout(kt); kt = setTimeout(() => { if (!A.me || !TK) return; try { localStorage.setItem('ad_crm_cache', JSON.stringify(Object.fromEntries(KEEP.map((k) => [k, A[k]])))); } catch (e) { LS.del('cache'); } }, 1200); };
export const thaw = () => { const x = DEMO ? null : LS.get('cache'); if (!x || !x.me || !x.st) return false; Object.assign(A, x); A.today = dayOf(); look(); return true; }, wipe = () => { clearTimeout(kt); LS.del('cache'); };
let busy = null; export async function sync(full) {
  if (busy) return busy; busy = (async () => {
    const since = full ? 0 : A.now, r = await api(`/crm/sync${since ? '?since=' + since : ''}`); await pics((r.docs || []).map((x) => x[2])); if (!since) { ['ob', 'ld', 'tk', 'st', 'rv'].forEach((k) => { A[k] = {}; }); } A.me = r.me; const was = new Set(Object.keys(A.ld)); take(r.docs); stash(); A.now = r.now; const nd = A.today !== r.today; A.today = r.today; if (r.cfg) await newCfg(r.cfg); if (r.opt) A.opt = r.opt; if (r.views) A.views = r.views;
    const fresh = since ? (r.docs || []).filter((x) => x[0] === 'ld' && x[2] && x[2].st === 'new' && !was.has(x[1])) : []; return { ch: (r.docs || []).length > 0 || !!r.cfg || nd, fresh };
  })(); try { return await busy; } finally { busy = null; }
}
export async function op(...L) { const r = await api('/crm/ops', { json: { ops: L } }); await pics((r.docs || []).map((x) => x[2])); take(r.docs); if (r.cfg) await newCfg(r.cfg); if (r.opt) A.opt = r.opt; stash(); return r; }
export const set = (k, id, d, x = {}) => op({ op: 'set', c: k, id: id || '', d, ...x });

/* ---------- подписи ---------- */
export const STG = { new: 'Новая', work: 'В работе', show: 'Показ', dep: 'Задаток', won: 'Сделка', lost: 'Отказ' }, STGS = { new: 'Новые', work: 'В работе', show: 'Показ', dep: 'Задаток', won: 'Сделки', lost: 'Отказы' };
export const TYPE = { buy: 'Купить', sell: 'Продать', rent: 'Снять', lease: 'Сдать', ask: 'Вопрос' }, SRC = { site: 'Сайт', insta: 'Instagram', wa: 'WhatsApp', gis: '2ГИС', krisha: 'Крыша', tiktok: 'TikTok', ref: 'По совету', office: 'Пришёл в офис', call: 'Позвонил сам', other: 'Другое' };
export const OST = { draft: 'Черновик', check: 'На проверке', on: 'На сайте', dep: 'Задаток', sold: 'Продано', off: 'Снято' }, LOST = ['Не отвечает', 'Купил в другом месте', 'Не устроила цена', 'Передумал', 'Просто спрашивал', 'Чужой номер'];
export const obj = (id) => A.ob[id], oShort = (o) => (o ? [o.kind === 'flat' && o.rooms ? (o.rooms === 0.5 ? 'Студия' : o.rooms + '-комн.') : KIND[o.kind][0], o.cx || c.dist(o) || c.addr(o)].filter(Boolean).join(', ') : 'Объект удалён');
export const wantS = (w, t) => { if (!w) return ''; const L = []; if (w.kind && w.kind.length && !(w.kind.length === 1 && w.kind[0] === 'flat' && w.rooms && w.rooms.length)) L.push(w.kind.map((k) => KIND[k][0].toLowerCase()).join(', ')); if (w.rooms && w.rooms.length) L.push(w.rooms.map((r) => (r === 4 ? '4+' : r === 0.5 ? 'студия' : r)).join(', ') + ' комн.'); if (w.min && w.max) L.push(`${dc(w.min / 1e6)}–${dc(w.max / 1e6)} млн`); else if (w.max) L.push(t === 'rent' ? 'до ' + nf(w.max) + ' ₸' : 'до ' + dc(w.max / 1e6) + ' млн'); else if (w.min) L.push('от ' + dc(w.min / 1e6) + ' млн'); if (w.area) L.push('от ' + dc(w.area) + ' м²'); if (w.side) L.push(c.side(w.side)); if (w.dist && w.dist.length) L.push(w.dist.map((d) => (distBy[d] || {}).ru).filter(Boolean).join(', ')); if (w.pay) L.push({ cash: 'наличные', loan: 'ипотека', otbasy: 'Отбасы банк' }[w.pay]); if (w.x) L.push(w.x); return L.join(', '); };
export const about = (l) => { const w = wantS(l.want, l.t), o = l.ob && obj(l.ob); if (l.t === 'sell' || l.t === 'lease') return `${TYPE[l.t]}: ${l.note || 'подробности уточнить'}`; if (o) return `${l.t === 'rent' ? 'Снять' : 'Интересует'}: ${oShort(o)}`; return w ? `${TYPE[l.t] || 'Ищет'}: ${w}` : l.note || TYPE[l.t] || ''; };
export const who = (l) => l.n || phf(l.ph);
export const ago = (t) => { const s = (Date.now() - t) / 6e4; return s < 1 ? 'только что' : s < 60 ? Math.round(s) + ' мин' : s < 1440 ? Math.round(s / 60) + ' ч' : s < 2880 ? 'вчера' : s < 10080 ? Math.round(s / 1440) + ' дн.' : dl(dayOf(t)); };
export const agoL = (t) => ago(t).replace(/( мин| ч| дн\.)$/, '$1 назад');
export const SRCL = { site: 'с сайта', insta: 'из Instagram', wa: 'из WhatsApp', gis: 'из 2ГИС', krisha: 'с Крыши', tiktok: 'из TikTok', ref: 'по совету', office: 'пришёл в офис', call: 'позвонил сам' };
export const when = (d) => { const n = Math.round((Date.parse(d) - Date.parse(A.today)) / 864e5); return n === 0 ? 'сегодня' : n === 1 ? 'завтра' : n === -1 ? 'вчера' : `${DS[0][dow(d) - 1]}, ${dl(d)}`; };
export const stamp = (t) => { const d = dayOf(t); return `${d === A.today ? 'сегодня' : d === addD(A.today, -1) ? 'вчера' : dl(d)} в ${hm(t)}`; };
export const views = (id) => { const g = (k) => (A.views.find((v) => v.k === k && String(v.a) === String(id)) || {}).n || 0; return { ob: g('ob'), wa: g('wa'), call: g('call') }; };
/* global PRE, PST */ const pst = typeof PST === 'undefined' ? [] : PST, manAt = (id) => (pst.includes(id) ? [id + '/', ''] : ['komanda/', '?id=' + id]);
export const manUrl = (id, kk) => SITE + (kk ? 'kz/' : '') + manAt(id).join(''), manHref = (id) => { const [a, q] = manAt(id); return '../' + a + (D.documentElement.dataset.ix || '') + q; }, viewsOf = (k, id) => (A.views.find((v) => v.k === k && String(v.a) === String(id).slice(0, 12)) || {}).n || 0; // личная страница сотрудника
const pre = typeof PRE === 'undefined' ? [] : PRE; // у первых объектов есть готовые страницы, остальные открываются по номеру
export const link = (o, kk) => `${SITE}${kk ? 'kz/' : ''}o/${pre.includes(o.id) ? o.id + '/' : '?id=' + o.id}`;
export const waTo = (ph, x) => `https://wa.me/${ph}?text=${encodeURIComponent(String(x || '').replace(/\u00a0/g, ' '))}`;
export const hello = (l, x = '') => (l.lang === 'kk' ? `Сәлеметсіз бе${l.n ? ', ' + l.n : ''}! Мен ${(A.me.nk || A.me.n)}, «Адал» жылжымайтын мүлік орталығынанмын.${x ? ' ' + x : ''}` : `Здравствуйте${l.n ? ', ' + l.n : ''}! Это ${A.me.n}, центр недвижимости «Адал».${x ? ' ' + x : ''}`);
export const isLate = (o) => onSite(o) && Date.now() - (o.cts || o.pts || o.ts) > 21 * 864e5; // три недели никто не подтверждал, что объект ещё продаётся

/* ---------- окна и подсказки ---------- */
export function toast(x, bad) { $$('.toast').forEach((e) => e.remove()); const e = D.createElement('div'); e.className = 'toast' + (bad ? ' bad' : ''); e.setAttribute('role', 'status'); e.textContent = x; (([...$$('dialog[open]')].pop()) || D.body).append(e); setTimeout(() => e.remove(), bad ? 4200 : 2400); }
export async function act(f, ok) { try { const r = await f(); if (ok) toast(ok); hooks.paint(); return r === undefined ? true : r; } catch (e) { toast(e.message || 'Не получилось', 1); if (!e.code) console.error(e); return null; } }
// Окна складываются стопкой, кнопка «назад» на телефоне закрывает верхнее. go() переходит на другую страницу, когда история уже вернулась на место.
const stack = []; let owe = 0, mute = null, settled = Promise.resolve();
const unwind = () => { if (++owe > 1) return; settled = new Promise((ok) => { setTimeout(() => { const n = owe, t = setTimeout(end, 600); owe = 0; function end() { clearTimeout(t); mute = null; ok(); } mute = end; history.go(-n); }, 0); }); };
addEventListener('popstate', () => { if (mute) { mute(); return; } const s = stack[stack.length - 1]; if (s) s.shut(); });
export async function go(h) { [...stack].reverse().forEach((s) => s.close()); await settled; if (location.hash === h) hooks.paint(1); else location.hash = h; }
export function sheet(title, html, on = {}) { // окно снизу (на компьютере посередине); закрывается крестиком, касанием мимо и кнопкой «назад»
  const d = D.createElement('dialog'); d.className = 'sh' + (on.cls ? ' ' + on.cls : ''); d.innerHTML = `<div class="shh"><h2>${esc(title)}</h2><button class="ib" type="button" data-x aria-label="Закрыть">${ic('x')}</button></div><div class="shb">${html}</div>`; D.body.append(d); d.showModal();
  let done = false, hist = true; try { history.pushState({ sh: 1 }, ''); } catch (e) { hist = false; }
  const me = { shut() { if (done) return; done = true; const i = stack.indexOf(me); if (i >= 0) stack.splice(i, 1); d.close(); d.remove(); if (on.close) on.close(); }, close() { if (done) return; me.shut(); if (hist) unwind(); } }, close = () => me.close(); stack.push(me);
  d.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); d.addEventListener('pointerdown', (e) => { d.down = e.target === d; });
  d.addEventListener('click', (e) => { if ((e.target === d && d.down) || e.target.closest('[data-x]')) close(); else { const b = e.target.closest('[data-v]'); if (b && on.pick) on.pick(b.dataset.v, close, b); } });
  d.addEventListener('submit', async (e) => { e.preventDefault(); const f = e.target, b = $('[type=submit]', f), m = $('.er', f); if (!on.submit) return; if (b) b.disabled = true; if (m) m.hidden = true; try { const r = await on.submit(Object.fromEntries(new FormData(f)), f, close, e.submitter); if (r !== false) { close(); hooks.paint(); } } catch (x) { if (m) { m.textContent = x.message; m.hidden = false; m.scrollIntoView({ block: 'nearest' }); } else toast(x.message, 1); if (!x.code && x.name !== 'Error') console.error(x); } finally { if (b) b.disabled = false; } }); if (on.open) on.open(d, close); return { d, close };
}
export const sheets = () => stack.length;
export const ask = (title, x, yes = 'Да', no = 'Отмена') => new Promise((ok) => { let v = false; sheet(title, `<p class="tx">${x}</p><p class="bts"><button class="bt" type="button" data-v="1">${yes}</button><button class="bt li" type="button" data-x>${no}</button></p>`, { pick: (_, cl) => { v = true; cl(); }, close: () => ok(v) }); });
export const inp = (l, n, v = '', a = '') => `<label class="fl"><span>${l}</span><input name="${n}" value="${esc(v ?? '')}" ${a}></label>`;
export const area = (l, n, v = '', a = '') => `<label class="fl"><span>${l}</span><textarea name="${n}" ${a || 'rows="3"'}>${esc(v ?? '')}</textarea></label>`;
export const sel = (l, n, L, v) => `<label class="fl"><span>${l}</span><select name="${n}">${L.map(([k, x]) => `<option value="${esc(k)}"${String(k) === String(v ?? '') ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`;
export const chips = (n, L, v, multi) => `<div class="chs">${L.map(([k, x]) => `<label class="ch"><input type="${multi ? 'checkbox' : 'radio'}" name="${n}" value="${esc(k)}"${(multi ? (v || []).map(String).includes(String(k)) : String(v ?? '') === String(k)) ? ' checked' : ''}><span>${x}</span></label>`).join('')}</div>`;
export const sw = (l, n, v, h) => `<label class="sw"><span>${l}${h ? `<small>${h}</small>` : ''}</span><input type="checkbox" name="${n}"${v ? ' checked' : ''} role="switch"></label>`;
export const er = '<p class="er" role="alert" hidden></p>';
export const av = (s, k = '') => `<span class="av ${k}">${s && s.pic ? `<img src="${esc(c.img(s.pic))}" alt="">` : esc(((s && s.n) || '?')[0])}</span>`;
export const mask = (v) => { let d = dg(v); if (!d) return ''; if (d[0] === '8') d = '7' + d.slice(1); if (d[0] !== '7') d = '7' + d; if (d[1] === '8') d = '7' + d.slice(2); if (d.length > 11 && d[1] === '7') d = d.slice(1); d = d.slice(0, 11); return '+7' + (d.length > 1 ? ' ' + d.slice(1, 4) : '') + (d.length > 4 ? ' ' + d.slice(4, 7) : '') + (d.length > 7 ? ' ' + d.slice(7, 9) : '') + (d.length > 9 ? ' ' + d.slice(9, 11) : ''); };
export const cash = (v, small) => { const x = parseFloat(String(v || '').replace(/\s|\u00a0/g, '').replace(',', '.')); if (!Number.isFinite(x)) return 0; return Math.round(x < 1000 ? x * (small ? 1e3 : 1e6) : x); }; // «28,5» это 28,5 млн, а «250» за аренду это 250 тысяч
export async function copy(x, ok = 'Скопировали') { try { await navigator.clipboard.writeText(x); toast(ok); } catch (e) { sheet('Скопируйте текст', `<textarea class="cp" rows="12" readonly>${esc(x)}</textarea>`, { open: (d) => { const t = $('textarea', d); t.focus(); t.select(); } }); } }
export { SM, RU, KK, esc, NB, nf, dc, pl, dg, phone, phf, cap, dl, dow, dayOf, addD, hm, DW, DS, mln, KIND, KINDS, onSite, fit, SITE, LOGO, ROOF_SVG, ROOF_D, DEMO, BOSS, distBy };
