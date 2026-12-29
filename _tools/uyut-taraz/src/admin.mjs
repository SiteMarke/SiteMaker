/* Кабинет «Уют». Данные живут на сервере uyut-api, здесь вид и действия. */
import './photo.js';
import { API, SM, MKR, PLACES, ST } from './data.mjs';
import { ctx, esc, nf, mln, dec, pl, dg, ic, plate, leaf, mkrOf } from './ui.mjs';
import { comps } from './parts.mjs';
import { doorKind } from './doors.mjs';

const D = document, H = D.documentElement, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem('uy_' + k)); return v ?? d; } catch (e) { return d; } }, set(k, v) { try { if (v == null) localStorage.removeItem('uy_' + k); else localStorage.setItem('uy_' + k, JSON.stringify(v)); } catch (e) {} } };
const app = $('#app'), DAY = 864e5, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
let TK = LS.get('adm', ''), c = ctx('ru', './', './', { api: API, pre: PRE }), kz = ctx('kz', './', './', { api: API, pre: PRE }), me = null, objs = [], leads = [], C = {}, team = [], acc = {}, stats = null, tab = 'home', st = 'live', q = '', lst = 'new', days = 7;
const skip = new Set(), SITE = location.origin + location.pathname.replace(/[^/]*$/, '');

const IA = {
  edit: '<path d="M4 20h4L19.500 8.500l-4-4L4 16z"/><path d="m13 7 4 4"/>', trash: '<path d="M4.500 7h15M9 7V4.500h6V7M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/>', eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="2.800"/>',
  find: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>', team: '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c0-4 2.800-6.500 6.500-6.500s6.500 2.500 6.500 6.500M16 5.300a3.500 3.500 0 0 1 0 6.400M18 14c2.200.8 3.500 2.900 3.500 6"/>', cam: '<path d="M3.500 7.500h4L9 5h6l1.500 2.500h4V19h-17z"/><circle cx="12" cy="13" r="3.500"/>',
  dots: '<circle cx="5.500" cy="12" r="1.600" fill="currentColor"/><circle cx="12" cy="12" r="1.600" fill="currentColor"/><circle cx="18.500" cy="12" r="1.600" fill="currentColor"/>', list: '<path d="M8.500 6.500H20M8.500 12H20M8.500 17.500H20M4 6.500h.5M4 12h.5M4 17.500h.5"/>', msg: '<path d="M4 5h16v11H9.500L5 20v-4H4z"/>',
  site: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.600 3.500 5.400 3.500 8.500s-1 5.900-3.500 8.500c-2.500-2.600-3.500-5.400-3.500-8.500s1-5.900 3.500-8.500"/>', exit: '<path d="M14 4.500H5v15h9M10 12h10.500M17 8.500l3.500 3.500-3.500 3.500"/>', text: '<path d="M5 5h14M12 5v14M9 19h6"/>', none: '<path d="M4 4l16 16M9.500 6A9 9 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a17 17 0 0 1-3 3.700M6 8.200A17 17 0 0 0 2.500 12S6 18.500 12 18.500a9 9 0 0 0 3.500-.7"/>',
};
const ia = (n) => (IA[n] ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IA[n]}</svg>` : ic(n));
const SN = { active: 'В продаже', pending: 'На проверке', deposit: 'Задаток', sold: 'Продано', hidden: 'Скрыто' };
const LT = { sell: ['Продаёт', 'tag'], pick: ['Ищет', 'find'], view: ['Просмотр', 'cal'], ask: ['Вопрос', 'msg'] };

/* ---------- связь ---------- */
async function api(p, { m = 'GET', b, raw } = {}) {
  let r; try { r = await fetch(API + p, { method: m, headers: { ...(TK ? { Authorization: 'Bearer ' + TK } : {}), ...(raw ? {} : { 'Content-Type': 'application/json' }) }, body: raw || (b ? JSON.stringify(b) : undefined) }); } catch (e) { throw new Error('Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.'); }
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && TK) { out(); throw new Error('Вход устарел, войдите ещё раз.'); }
  if (!r.ok) throw new Error(d.error || 'Сервер ответил ошибкой ' + r.status + '.');
  return d;
}
const out = () => { TK = ''; me = null; tab = 'home'; st = 'live'; q = ''; LS.set('adm', null); $$('dialog').forEach((d) => d.remove()); D.body.classList.remove('nos'); loginView(); };
const toast = (m, bad) => { $$('.toast').forEach((x) => x.remove()); const e = D.createElement('div'); e.className = 'toast' + (bad ? ' bad' : ''); e.setAttribute('role', bad ? 'alert' : 'status'); e.textContent = m; ($$('dialog[open]').pop() || D.body).append(e); setTimeout(() => e.remove(), bad ? 5200 : 2800); };
const can = (p) => !!me && (me.role !== 'agent' || me.perms.includes(p));
const wa7 = (p) => { let d = dg(p); if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); if (d.length === 10) d = '7' + d; return d; };
const tel = (p) => { const d = wa7(p); return d.length === 11 ? `+${d[0]} ${d.slice(1, 4)} ${d.slice(4, 7)} ${d.slice(7, 9)} ${d.slice(9)}` : p; };
const waUrl = (p, x) => `https://wa.me/${p ? wa7(p) : ''}?text=${encodeURIComponent(x)}`;
const copy = async (x, m = 'Скопировано') => { try { await navigator.clipboard.writeText(x); } catch (e) { const a = D.createElement('textarea'); a.value = x; ($$('dialog[open]').pop() || D.body).append(a); a.select(); D.execCommand('copy'); a.remove(); } toast(m); };
const yr = (ts) => (new Date(ts).getFullYear() === new Date().getFullYear() ? '' : ' ' + new Date(ts).getFullYear());
const ago = (ts) => { const m = (Date.now() - ts) / 6e4; if (m < 2) return 'только что'; if (m < 60) return `${Math.round(m)} мин назад`; if (m < 1440) return `${Math.round(m / 60)} ч назад`; const d = Math.floor(m / 1440); return d === 1 ? 'вчера' : d < 30 ? `${d} ${pl(d, 'день', 'дня', 'дней')} назад` : c.date(ts) + yr(ts); };
const isLive = (o) => o.status === 'active' || o.status === 'deposit';
const url = (o) => SITE + (PRE.includes(o.id) ? `o/${o.id}/` : `o/?id=${o.id}`);
const put = (r) => { const i = objs.findIndex((o) => o.id === r.id); if (i < 0) objs.unshift(r); else objs[i] = { ...r, views: objs[i].views }; return r; };
const setCtx = () => { const L = { api: API, pre: PRE, team, content: C, org: Object.fromEntries(['phone', 'phone2', 'phone3', 'wa', 'insta'].map((k) => [k, C[k]]).filter((x) => x[1])) }; c = ctx('ru', './', './', L); kz = ctx('kz', './', './', L); };

/* ---------- вход ---------- */
const door0 = (cls = '') => `<div class="dr leather ${cls}" style="--c:#4A3226"><div class="fr"><span class="hole"><span class="hi"></span><span class="leaf"><svg><use href="#d-leather"/></svg><b class="en nm"><i>Кабинет</i></b><s></s></span></span></div><i class="spill"></i><svg class="mat" aria-hidden="true"><use href="#d-mat"/></svg></div>`;
const pwf = (n, l, ac) => `<label class="fd"><span>${l}</span><span class="pw"><input name="${n}" type="password" autocomplete="${ac}" minlength="6" maxlength="100" required><button type="button" data-a="pw" aria-label="Показать пароль">${ia('eye')}</button></span></label>`;
function loginView(msg = '') {
  app.className = 'lgv'; app.innerHTML = `<div class="scene lgs">${door0()}</div><form class="lgf" data-f="login" novalidate><h1>Кабинет</h1><label class="fd"><span>Телефон</span><input name="login" type="tel" inputmode="tel" autocomplete="username" placeholder="+7 7__ ___ __ __" required></label>${pwf('password', 'Пароль', 'current-password')}<p class="er" role="alert">${esc(msg)}</p><button class="btn" type="submit">Войти</button><p class="nt"><a href="./">На сайт</a></p></form>`;
}
async function setupView(code) {
  app.className = 'lgv'; app.innerHTML = `<div class="scene lgs">${door0()}</div><div class="lgf"><p class="hint">Проверяем ссылку…</p></div>`;
  try { await api('/setup', { m: 'POST', b: { code, check: 1 } }); } catch (e) { history.replaceState(null, '', location.pathname); return loginView(e.message); }
  $('.lgf').outerHTML = `<form class="lgf" data-f="setup" novalidate><h1>Первый вход</h1><p class="hint">Придумайте свой пароль. Ссылка сработает один раз.</p><input type="hidden" name="code" value="${esc(code)}"><label class="fd"><span>Телефон, он будет логином</span><input name="login" type="tel" inputmode="tel" autocomplete="username" placeholder="+7 7__ ___ __ __" required></label>${pwf('password', 'Новый пароль, от 6 символов', 'new-password')}<p class="er" role="alert"></p><button class="btn" type="submit">Войти</button></form>`;
}
async function enter(token) { TK = token; LS.set('adm', TK); const d = $('.lgv .dr'); if (d) { d.classList.add('open'); await Promise.all([load(), wait(900)]); } else await load(); render(); }
async function load() {
  me = await api('/admin/me');
  const [o, l, k, s] = await Promise.all([api('/admin/objects'), api('/admin/leads'), api('/admin/content'), api('/admin/stats?days=' + days)]);
  objs = o.items; leads = l.items; ({ team, ...C } = k); stats = s; setCtx();
}

/* ---------- каркас ---------- */
const NAVI = () => [['home', 'Сегодня', 'home'], ['objs', 'Объекты', 'key'], ['leads', 'Заявки', 'msg'], ...(can('team') ? [['team', 'Команда', 'team']] : []), ...(can('texts') ? [['site', 'Контакты', 'phone']] : []), ['set', 'Настройки', 'gear']];
function render(keep) {
  if (!me) return loginView(); const y = scrollY, N = NAVI(), nl = leads.filter((l) => l.st === 'new').length, cnt = { leads: nl, home: queue().length }; app.className = 'ad';
  const a = ([k, l, i]) => `<button type="button" data-a="tab" data-t="${k}"${k === tab ? ' aria-current="page"' : ''}>${ia(i)}<span>${l}</span>${k === 'leads' && cnt[k] ? `<b>${cnt[k]}</b>` : ''}</button>`;
  const more = N.slice(3).some((x) => x[0] === tab);
  app.innerHTML = `<aside class="sb"><a class="lg" href="./" target="_blank"><svg><use href="#logo"/></svg><span><b>УЮТ</b><small>кабинет</small></span></a><nav>${N.map(a).join('')}</nav><button type="button" class="btn add" data-a="add">${ic('plus')}Новый объект</button><p class="wh">${esc(me.name || (me.member && me.member.name) || (me.role === 'owner' ? 'Олег Мун' : ''))}<button type="button" class="lk" data-a="out">Выйти</button></p></aside>
<main class="mn0" id="m">${{ home: vHome, objs: vObjs, leads: vLeads, team: vTeam, site: vSite, set: vSet }[tab]()}</main>
<nav class="tb ab">${N.slice(0, 2).map(a).join('')}<button type="button" class="plus" data-a="add" aria-label="Новый объект"><i>${ic('plus')}</i></button>${a(N[2])}<button type="button" data-a="more0"${more ? ' aria-current="page"' : ''}>${ic('menu')}<span>Ещё</span></button></nav>`;
  scrollTo(0, keep ? y : 0);
}

/* ---------- сегодня ---------- */
const stale = (o) => isLive(o) && Date.now() - (o.checked || o.created) > 30 * DAY;
const queue = () => (can('publish') ? [...objs.filter((o) => o.status === 'pending'), ...objs.filter(stale)] : objs.filter(stale)).filter((o) => !skip.has(o.id));
const facts = (o) => [c.area(o), c.land(o), c.floor(o)].filter(Boolean).join(', ');
const doorway = (o) => { const [k, col] = doorKind(o), p = (o.photos || [])[0]; return `<div class="dr ${k} open"${col ? ` style="--c:${col}"` : ''}><div class="fr"><span class="hole">${p ? `<img src="${esc(c.img(p.t || p.b))}" alt="">` : `<span class="nop">${ia('cam')}нет фото</span>`}${leaf(c, o, k)}</span></div><i class="spill"></i><svg class="mat" aria-hidden="true"><use href="#d-mat"/></svg><b class="stamp">Продано</b></div>`; };
function qBox() {
  const Q = queue(), o = Q[0]; if (!o) return `<section class="qb done">${ic('check')}<div><h2>Все объекты проверены</h2><p>Раз в 30 дней спросим о каждом: продаётся ли ещё и какая цена.</p></div></section>`;
  const own = o.status === 'pending' && !o.code, w = own && (team.find((t) => t.id === o.agent) || {}).name;
  return `<section class="qb" data-q="${o.id}"><div class="qh"><h2>${own ? 'Проверьте новый объект' : 'Ещё продаётся?'}</h2><span>${Q.length > 1 ? `ещё ${Q.length - 1}` : 'последний'}</span></div><div class="qg">${doorway(o)}<div class="qt"><h3>${esc(c.title(o))}</h3><p>${esc([c.place(o), facts(o)].filter(Boolean).join(', ') || 'Без адреса')}</p><p class="mut">${own ? `Добавил(а) ${esc(w || 'сотрудник')}, ${ago(o.created)}` : `${o.status === 'pending' ? 'На сайте пока нет. ' : ''}${o.checked ? 'Проверяли ' + ago(o.checked) : 'Объявление от ' + c.date(o.created) + yr(o.created)}`}${o.video ? ` · <a href="${esc(o.video)}" target="_blank" rel="noopener">пост</a>` : ''}</p>${o.note ? `<p class="wn">${esc(o.note)}</p>` : ''}
<label class="fd"><span>Цена, ₸</span><input name="qp" inputmode="numeric" data-m value="${o.price ? nf(o.price) : ''}" placeholder="по запросу"></label><div class="qa"><button type="button" class="btn" data-a="qy">Продаётся</button><button type="button" class="btn mat0" data-a="qs">Продано</button><button type="button" class="btn alt" data-a="qh">Снять</button></div><p class="ql"><button type="button" class="lk" data-a="edit" data-id="${o.id}">Открыть и поправить</button><button type="button" class="lk" data-a="ql">Потом</button></p></div></div></section>`;
}
async function qAct(b, status) {
  const box = b.closest('[data-q]'), o = objs.find((x) => x.id === +box.dataset.q), dr = $('.dr', box), p = +dg($('[name=qp]', box).value) || 0; $$('.qa .btn', box).forEach((x) => { x.disabled = true; });
  try {
    const r = put(await api(`/admin/object/${o.id}/status`, { m: 'POST', b: { status, ...(p ? { price: p } : {}) } }));
    if (status === 'sold') { dr.classList.remove('open'); await wait(700); dr.classList.add('sold'); await wait(700); } else if (status === 'active') { dr.classList.add('lit'); await wait(520); } else { dr.classList.remove('open'); await wait(650); }
    toast({ active: 'На сайте, проверено сегодня', sold: 'Продано. Дверь ушла в «Продано»', hidden: 'Скрыли с сайта' }[status]);
    if (status === 'active' && o.status === 'pending') buyersFor(r); refresh();
  } catch (e) { $$('.qa .btn', box).forEach((x) => { x.disabled = false; }); toast(e.message, 1); }
}
async function refresh() { render(true); try { stats = await api('/admin/stats?days=' + days); const e = $('[data-stats]'); if (e) e.innerHTML = statBox(); } catch (e) {} }
const ttl = (x) => { const o = objs.find((z) => z.id === x.id); return o ? [c.title(o), c.place(o), c.price(o)].filter(Boolean).join(', ') : x.t; };
const dl = (d) => { const x = new Date(d + 'T12:00:00'); return `${x.getDate()} ${['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'][x.getMonth()]}`; };
function statBox() {
  if (!stats) return ''; const S = stats.days, M = [...(can('stats_all') ? [['visit', 'Зашли на сайт']] : []), ['wa', 'Написали в WhatsApp'], ['call', 'Позвонили']];
  const one = ([k, l]) => { const V = S.map((d) => d[k] || 0), mx = Math.max(...V, 1), sum = V.reduce((a, b) => a + b, 0); return `<div class="sx"><p>${l}</p><b class="big">${nf(sum)}</b><div class="bars" role="img" aria-label="${l} по дням: ${S.map((d, i) => dl(d.d) + ' ' + V[i]).join(', ')}">${S.map((d, i) => `<i style="--h:${(V[i] / mx).toFixed(3)}" data-t="${dl(d.d)}: ${V[i]}" tabindex="-1"></i>`).join('')}</div><p class="ax"><span>${dl(S[0].d)}</span><span>${dl(S[S.length - 1].d)}</span></p></div>`; };
  return `<div class="bh"><h2>Что на сайте</h2><fieldset class="seg sm">${[[7, '7 дней'], [30, '30 дней']].map(([v, l]) => `<label><input type="radio" name="days" value="${v}"${v === days ? ' checked' : ''}><span>${l}</span></label>`).join('')}</fieldset></div><div class="sg3">${M.map(one).join('')}</div><details class="dt0"><summary>Те же числа таблицей</summary><table><tr><th>День</th>${M.map((m) => `<th>${m[1]}</th>`).join('')}</tr>${[...S].reverse().map((d) => `<tr><td>${dl(d.d)}</td>${M.map((m) => `<td>${d[m[0]] || 0}</td>`).join('')}</tr>`).join('')}</table></details>${stats.top.length ? `<h3 class="tph">Чаще всего смотрят</h3><ol class="tp">${stats.top.map((x) => `<li><button type="button" data-a="edit" data-id="${x.id}"><span>${esc(ttl(x))}</span><b>${nf(x.views)} ${pl(x.views, 'просмотр', 'просмотра', 'просмотров')}</b></button></li>`).join('')}</ol>` : ''}`;
}
function vHome() {
  const nw = leads.filter((l) => l.st === 'new'), L = objs.filter(isLive).length;
  return `<div class="hh"><h1>Сегодня</h1><p>На сайте ${L} ${pl(L, 'объект', 'объекта', 'объектов')}. <a href="./" target="_blank">Открыть сайт</a></p></div>${qBox()}${nw.length ? `<section class="bl"><div class="bh"><h2>Новые заявки</h2>${nw.length > 3 ? `<button type="button" class="lk" data-a="tab" data-t="leads">Все ${nw.length}</button>` : ''}</div>${nw.slice(0, 3).map(leadCard).join('')}</section>` : ''}<section class="bl" data-stats>${statBox()}</section>`;
}

/* ---------- объекты ---------- */
const TB = [['live', 'В продаже', isLive], ['pending', 'На проверке', (o) => o.status === 'pending'], ['sold', 'Продано', (o) => o.status === 'sold'], ['hidden', 'Скрыто', (o) => o.status === 'hidden']];
const thumb = (o) => { const p = (o.photos || [])[0]; if (p) return `<img src="${esc(c.img(p.t || p.b))}" alt="" loading="lazy">`; const [k, col] = doorKind(o); return `<span class="td" style="--c:${col || '#7c8a95'}"><svg><use href="#d-${k === 'gate' || k === 'bar' ? 'wood' : k}"/></svg></span>`; };
const hay = (o) => [o.id, c.title(o), c.place(o), c.facts(o).join(' '), o.price, o.descr, o.note, o.complex].join(' ').toLowerCase();
function objRow(o) {
  return `<article class="or"><button type="button" class="ob1" data-a="edit" data-id="${o.id}"><span class="ot0">${thumb(o)}</span><span class="oi"><b class="pr">${c.price(o)}</b><span>${esc([c.title(o), facts(o)].filter(Boolean).join(', '))}</span><span class="mut">${esc(c.place(o) || 'Адрес не указан')}</span><span class="om">${o.status === 'deposit' ? '<b class="tg dep">Задаток</b>' : ''}${o.views ? `<span>${ia('eye')}${nf(o.views)}</span>` : ''}<span>${o.status === 'sold' ? c.my(o.sold_at || o.created) : o.checked ? 'проверен ' + ago(o.checked) : 'пост ' + c.date(o.created) + yr(o.created)}</span></span></span></button><button type="button" class="od" data-a="omenu" data-id="${o.id}" aria-label="Действия с объектом">${ia('dots')}</button></article>`;
}
const objList = () => { const F = TB.find((x) => x[0] === st)[2], w = q.toLowerCase().trim().split(/\s+/).filter(Boolean), L = objs.filter((o) => (w.length ? w.every((x) => hay(o).includes(x)) : F(o))).sort((a, b) => (b.sold_at || b.created) - (a.sold_at || a.created)); return L.map(objRow).join('') || `<p class="hint">${w.length ? 'Ничего не нашли.' : st === 'live' ? 'Пока ничего не продаём. Добавьте первый объект.' : 'Здесь пусто.'}</p>`; };
function vObjs() {
  return `<div class="hh"><h1>Объекты</h1></div><label class="fn">${ia('find')}<input type="search" name="oq" value="${esc(q)}" placeholder="Микрорайон, улица, цена" aria-label="Поиск по объектам"></label><fieldset class="seg" aria-label="Что показать">${TB.map(([k, l, f]) => { const n = objs.filter(f).length; return n || k === 'live' ? `<label><input type="radio" name="st" value="${k}"${k === st ? ' checked' : ''}><span>${l} ${n}</span></label>` : ''; }).join('')}</fieldset><div data-ol>${objList()}</div>`;
}
function objMenu(id) {
  const o = objs.find((x) => x.id === id), b = (a, i, l, k = '') => `<button type="button" data-a="${a}" data-id="${id}"${k ? ` data-s="${k}"` : ''}>${ia(i)}${l}</button>`, pub = can('publish');
  dlg(`<h2>${esc(c.title(o))}</h2><p>${esc([c.place(o), c.price(o)].filter(Boolean).join(', '))}</p><nav class="mn">${isLive(o) || o.status === 'sold' ? `<a href="${url(o)}" target="_blank" rel="noopener">${ia('site')}Открыть на сайте</a>` : ''}${b('edit', 'edit', 'Изменить')}${b('post', 'text', 'Текст для поста')}${isLive(o) ? b('buyers', 'team', 'Кто искал похожее') : ''}${!isLive(o) && pub ? b('oset', 'check', 'Вернуть в продажу', 'active') : ''}${o.status === 'active' ? b('oset', 'lock', 'Взяли задаток', 'deposit') : o.status === 'deposit' ? b('oset', 'check', 'Задаток вернули', 'active') : ''}${o.status !== 'sold' ? b('oset', 'key', 'Продано', 'sold') : ''}${o.status !== 'hidden' ? b('oset', 'none', 'Скрыть с сайта', 'hidden') : ''}${b('dup', 'copy', 'Создать похожий')}${b('odel', 'trash', 'Удалить')}</nav>`, 'sheet');
}

/* ---------- окна ---------- */
function dlg(html, cls = '') {
  const d = D.createElement('dialog'); d.className = 'dl ' + cls; d.innerHTML = `<button type="button" class="dx" data-a="x" aria-label="Закрыть">${ic('x')}</button>${html}`; D.body.append(d);
  d.addEventListener('close', () => { d.remove(); if (!$('dialog[open]')) D.body.classList.remove('nos'); }); d.addEventListener('click', (e) => { if (e.target === d && !d.classList.contains('ed')) d.close(); });
  d.addEventListener('cancel', (e) => { if (d._guard && d._guard()) e.preventDefault(); }); D.body.classList.add('nos'); d.showModal(); return d;
}
const ask = (h, p, yes, red) => new Promise((r) => { const d = dlg(`<h2>${h}</h2>${p ? `<p>${p}</p>` : ''}<div class="acts"><button type="button" class="btn${red ? ' mat0' : ''}" data-y>${yes}</button><button type="button" class="btn alt" data-a="x">Отмена</button></div>`); let ok = false; $('[data-y]', d).onclick = () => { ok = true; d.close(); }; d.addEventListener('close', () => r(ok)); });

/* ---------- кто что ищет: заявки и объекты находят друг друга ---------- */
function want(l) {
  const s = [l.data.want, l.data.budget].filter(Boolean).join('; ').toLowerCase().replace(/ё/g, 'е'), r = /(\d)\s*(?:-?\s*х)?[\s-]*(?:комн|ком(?![а-я])|к(?![а-я])|бөлме)/.exec(s) || (/однушк|однокомн/.test(s) ? [0, 1] : /двушк|двухкомн/.test(s) ? [0, 2] : /тр[ео]шк|трехкомн/.test(s) ? [0, 3] : /четырехкомн/.test(s) ? [0, 4] : null), n0 = /(\d{1,3}(?:[\s.]\d{3}){2})(?!\d)/.exec(s), b = n0 ? [0, String(+dg(n0[1]) / 1e6)] : /(\d+(?:[.,]\d+)?)\s*(?:млн|мил|м(?![а-я²2]))/.exec(s);
  const m = MKR.filter(([n, a, k]) => s.includes(a.toLowerCase()) || s.includes(k.toLowerCase()) || new RegExp(`(^|\\D)${n}\\s*(?:-?й\\s*)?(?:мкр|микр|ш/а)`).test(s)).map((x) => x[0]);
  return { r: r ? +r[1] : 0, p: b ? parseFloat(b[1].replace(',', '.')) * 1e6 : 0, m, k: /участ|жер тел/.test(s) ? 'land' : /(^|[^а-я])дом(?![а-я])|частн/.test(s) ? 'house' : '' };
}
const fits = (w, o) => (w.r || w.p || w.k || w.m.length) && (!w.r || o.rooms === w.r) && (!w.p || (o.price && o.price <= w.p * 1.05)) && (!w.k || o.kind === w.k) && (!w.m.length || w.m.includes(mkrOf(o)) || !o.district);
const buyers = (o) => leads.filter((l) => l.type === 'pick' && l.st !== 'done' && fits(want(l), o));
function buyersFor(o, always) {
  const L = buyers(o); if (!L.length) { if (always) toast('Похожего пока никто не искал'); return; }
  dlg(`<h2>Искали похожее</h2><p>${esc([c.title(o), c.place(o), c.price(o)].filter(Boolean).join(', '))}</p><ul class="bu">${L.map((l) => `<li><div><b>${esc(l.name || tel(l.phone))}</b><span>${esc([l.data.want, l.data.budget].filter(Boolean).join(', '))}</span></div><a class="btn wa" href="${esc(waUrl(l.phone, `Здравствуйте${l.name ? ', ' + l.name : ''}! Это агентство «Уют». Вы искали: ${l.data.want || ''}. Появилось подходящее: ${[c.title(o), c.place(o), c.price(o)].filter(Boolean).join(', ')}. ${url(o)}`))}" target="_blank" rel="noopener">${ic('wa')}Написать</a></li>`).join('')}</ul>`);
}

/* ---------- заявки ---------- */
function leadCard(l) {
  const [n, i] = LT[l.type] || LT.ask, o = l.obj && objs.find((x) => x.id === l.obj), d = l.data || {}, hi = `Здравствуйте${l.name ? ', ' + l.name : ''}! Это агентство «Уют».`, F = l.type === 'pick' ? objs.filter((x) => isLive(x) && fits(want(l), x)).slice(0, 3) : [];
  const tx = l.type === 'sell' ? [d.what, d.where, d.rooms && d.rooms + ' комн.', d.area && d.area + ' м²', d.floor && d.floor + ' этаж'].filter(Boolean).join(', ') : l.type === 'pick' ? [d.want, d.budget].filter(Boolean).join(', ') : l.type === 'view' ? (d.when ? 'Удобно: ' + d.when : 'Время не указано') : d.msg || '';
  const ans = { sell: `${hi} Вы хотите продать: ${tx}. Когда удобно, чтобы мы приехали и посмотрели?`, pick: F.length ? `${hi} По вашей заявке есть варианты:\n${F.map((x, k) => `${k + 1}. ${[c.title(x), c.place(x), c.price(x)].filter(Boolean).join(', ')}\n${url(x)}`).join('\n')}\nКакой хотите посмотреть?` : `${hi} Получили заявку: ${tx}. Подбираем и напишем, как только появится подходящее.`, view: `${hi} Вы хотите посмотреть: ${o ? [c.title(o), c.place(o)].filter(Boolean).join(', ') : 'объект'}. ${d.when ? `Вам удобно «${d.when}», подтверждаем время?` : 'Когда вам удобно?'}`, ask: `${hi} Вы спрашивали: «${tx}». ` }[l.type] || hi;
  return `<article class="ld" data-l="${l.id}"><header><span class="lt">${ia(i)}${n}</span><time>${ago(l.ts)}</time></header><h3>${esc(l.name || 'Без имени')}</h3><a class="ph0" href="tel:+${wa7(l.phone)}">${esc(tel(l.phone))}</a>${tx ? `<p>${esc(tx)}${d.lang === 'kz' ? ' <i class="mut">писали на казахском</i>' : ''}</p>` : ''}${o ? `<button type="button" class="lo" data-a="edit" data-id="${o.id}">${thumb(o)}<span>${esc(c.title(o))}<small>${esc([c.place(o), c.price(o)].filter(Boolean).join(', '))}</small></span></button>` : ''}${F.length ? `<p class="ft0">Подходит: ${F.map((x) => `<button type="button" class="lk" data-a="edit" data-id="${x.id}">${esc([c.title(x), c.price(x)].join(', '))}</button>`).join('; ')}</p>` : ''}
<div class="la"><a class="btn wa" href="${esc(waUrl(l.phone, ans))}" target="_blank" rel="noopener" data-a="lw" data-id="${l.id}">${ic('wa')}${F.length ? 'Отправить варианты' : 'Ответить'}</a><a class="btn alt" href="tel:+${wa7(l.phone)}" aria-label="Позвонить">${ic('phone')}</a><button type="button" class="btn alt" data-a="lnext" data-id="${l.id}">${{ new: 'В работу', work: 'Закрыть', done: 'Вернуть' }[l.st]}</button><button type="button" class="od" data-a="lmenu" data-id="${l.id}" aria-label="Ещё">${ia('dots')}</button></div>${l.note ? `<p class="wn">${esc(l.note)}</p>` : ''}</article>`;
}
const LS3 = [['new', 'Новые'], ['work', 'В работе'], ['done', 'Закрытые']];
function vLeads() {
  const L = leads.filter((l) => l.st === lst); return `<div class="hh"><h1>Заявки</h1></div><fieldset class="seg" aria-label="Какие заявки">${LS3.map(([k, n]) => `<label><input type="radio" name="lst" value="${k}"${k === lst ? ' checked' : ''}><span>${n} ${leads.filter((l) => l.st === k).length}</span></label>`).join('')}</fieldset><div class="lds">${L.map(leadCard).join('') || `<p class="hint">${lst === 'new' ? 'Новых заявок нет. Всё, что оставят на сайте, появится здесь и сразу придёт вам в WhatsApp.' : 'Здесь пусто.'}</p>`}</div>`;
}
const setLead = async (id, b) => { const l = leads.find((x) => x.id === id), was = { ...l }; Object.assign(l, b); render(true); try { await api('/admin/lead/' + id, { m: 'PUT', b }); } catch (e) { Object.assign(l, was); render(true); toast(e.message, 1); } };

/* ---------- текст для поста ---------- */
function postText(o, k) {
  const x = k ? kz : c, t = x.t, F = [x.area(o), x.land(o) && (o.kind === 'house' ? t('участок ', 'жері ') : '') + x.land(o), x.floor(o), !k && o.material, !k && o.condition].filter(Boolean), dsc = (k && o.descr_kz) || o.descr || '';
  const T = [o.bargain && t('торг', 'саудалы'), o.exchange && t('возможен обмен', 'айырбас болады'), o.mortgage && t('можно в ипотеку', 'ипотекаға болады')].filter(Boolean).join(', '), rent = o.deal === 'rent';
  return [`${rent ? t('Сдаётся', 'Жалға беріледі') : t('Продаётся', 'Сатылады')}: ${x.title(o)}${x.place(o) ? ', ' + x.place(o) : ''}`, F.join(', '), dsc, `${t('Цена', 'Бағасы')} ${x.price(o)}${T ? ', ' + T : ''}`, `${t('Консультация бесплатная, сделку сопровождаем полностью.', 'Кеңес тегін, мәмілені толық сүйемелдейміз.')}\nWhatsApp ${x.org.phone}\n${url(o)}`].filter(Boolean).join('\n\n');
}
function postBox(o) {
  const d = dlg(`<h2>Текст для поста</h2><fieldset class="seg"><label><input type="radio" name="pl" value="" checked><span>Русский</span></label><label><input type="radio" name="pl" value="1"><span>Қазақша</span></label></fieldset><label class="fd"><textarea rows="12" aria-label="Текст">${esc(postText(o))}</textarea></label><div class="acts"><button type="button" class="btn" data-c>${ic('copy')}Скопировать</button><a class="btn wa" target="_blank" rel="noopener" data-w>${ic('wa')}Отправить</a></div>`), a = $('textarea', d);
  $('[data-c]', d).onclick = () => copy(a.value); $('[data-w]', d).onclick = (e) => { e.currentTarget.href = waUrl('', a.value); }; $$('[name=pl]', d).forEach((r) => { r.onchange = () => { a.value = postText(o, r.value); }; });
}

/* ---------- карта: точка под прицелом ---------- */
let svgT;
async function picker(box, x, y, onMove) {
  try { svgT = svgT || await fetch('a/map.svg?v=' + VER).then((r) => { if (!r.ok) throw 0; return r.text(); }); } catch (e) { box.classList.add('fail'); return null; }
  box.innerHTML = `<div class="mv">${svgT}</div><div class="mp"></div><span class="aim">${ic('pin')}</span><div class="zm"><button type="button" data-z="1.6" aria-label="Приблизить">${ic('plus')}</button><button type="button" data-z=".625" aria-label="Отдалить">${ic('minus')}</button></div>`;
  const g = $('#mg', box), mp = $('.mp', box), P = new Map(), L = [...MKR.filter((m) => m[3]).map((m) => [m[3], m[4], `<span class="pn">${plate(m[0])}</span>`]), ...ST.map((s) => [s[2], s[3], `<span class="sl" style="--r:${s[4]}deg">${s[0]}</span>`])]; g.removeAttribute('id'); $('svg', box).removeAttribute('viewBox'); mp.innerHTML = L.map((l) => `<div class="m">${l[2]}</div>`).join('');
  let s = x != null ? 1.1 : .34, cx = x ?? 1250, cy = y ?? 1420, raf = 0;
  const draw = () => { const W = box.clientWidth / 2, h = box.clientHeight / 2, tx = W - cx * s, ty = h - cy * s; g.setAttribute('transform', `translate(${tx} ${ty}) scale(${s})`); L.forEach((l, i) => { mp.children[i].style.transform = `translate(${l[0] * s + tx}px,${l[1] * s + ty}px)`; }); box.classList.toggle('mid', s > .3); };
  const say = () => onMove(Math.round(cx), Math.round(cy)), zoom = (k) => { s = Math.min(3.2, Math.max(.14, s * k)); draw(); };
  box.addEventListener('pointerdown', (e) => { if (e.target.closest('.zm')) return; cancelAnimationFrame(raf); box.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); });
  box.addEventListener('pointermove', (e) => { const a = P.get(e.pointerId); if (!a) return; const n = [e.clientX, e.clientY]; if (P.size === 1) { cx -= (n[0] - a[0]) / s; cy -= (n[1] - a[1]) / s; say(); } else { const o = [...P].find(([i]) => i !== e.pointerId)[1]; s = Math.min(3.2, Math.max(.14, s * Math.hypot(n[0] - o[0], n[1] - o[1]) / (Math.hypot(a[0] - o[0], a[1] - o[1]) || 1))); } P.set(e.pointerId, n); draw(); });
  ['pointerup', 'pointercancel'].forEach((n) => box.addEventListener(n, (e) => P.delete(e.pointerId))); box.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0016)); }, { passive: false });
  box.addEventListener('click', (e) => { const z = e.target.closest('[data-z]'); if (z) zoom(+z.dataset.z); }); draw();
  return { go(a, b, k = .8) { const o = [cx, cy, s], t0 = performance.now(), f = (n) => { let p = calm ? 1 : Math.min(1, (n - t0) / 460); p = 1 - (1 - p) ** 3; cx = o[0] + (a - o[0]) * p; cy = o[1] + (b - o[1]) * p; s = o[2] * (k / o[2]) ** p; draw(); if (p < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }, draw };
}

/* ---------- объект: форма ---------- */
const inp = (n, l, v, a = '', cl = '') => `<label class="fd ${cl}"><span>${l}</span><input name="${n}" value="${esc(v ?? '')}" ${a}></label>`;
const sel = (n, l, v, O, cl = '') => `<label class="fd ${cl}"><span>${l}</span><select name="${n}">${(O.includes(v || '') ? O : [...O, v]).map((x) => `<option value="${esc(x)}"${x === (v || '') ? ' selected' : ''}>${esc(x || 'не указано')}</option>`).join('')}</select></label>`;
const seg = (n, l, v, O, cl = '') => `<fieldset class="seg ${cl}"><legend>${l}</legend>${O.map(([a, b]) => `<label><input type="radio" name="${n}" value="${a}"${a === v ? ' checked' : ''}><span>${b}</span></label>`).join('')}</fieldset>`;
const tog = (n, l, v) => `<label class="tgl"><input type="checkbox" name="${n}" value="1"${v ? ' checked' : ''}><span>${l}</span></label>`;
const NUMF = ['rooms', 'price', 'area', 'area_kitchen', 'land', 'floor', 'floors', 'year', 'ceiling', 'x', 'y'], BOOL = ['bargain', 'mortgage', 'exchange', 'urgent', 'pledge', 'approx'];
const num = (v) => { const x = parseFloat(String(v ?? '').replace(/[\s\u00a0]/g, '').replace(',', '.')); return Number.isFinite(x) ? x : null; };
function editor(o, again) {
  const isNew = !o || !o.id, x = o ? JSON.parse(JSON.stringify(o)) : { kind: 'flat', deal: 'sale' }; if (isNew) x.status = can('publish') ? 'active' : 'pending';
  const P = (x.photos || []).map((p) => ({ ...p })), fresh = []; let cur = -1, dirty = !!again, map = null, moved = false;
  const DS = [...MKR.map(([n, a]) => [`${n} мкр ${a}`, n, a]), ...Object.values(PLACES).map(([a]) => [a, a, a])], known = !x.district || DS.some((d) => d[0] === x.district), n1 = (v, k = 2) => (v == null ? '' : dec(v, k));
  const STS = can('publish') ? [...(x.status === 'pending' ? [['pending', 'На проверке']] : []), ['active', 'Продаётся'], ['deposit', 'Задаток'], ['sold', 'Продано'], ['hidden', 'Скрыто']] : isLive(x) || x.status === 'sold' ? [['active', 'Продаётся'], ['deposit', 'Задаток'], ['sold', 'Продано'], ['hidden', 'Скрыто']] : [['pending', 'На проверку'], ['hidden', 'Черновик']];
  const d = dlg(`<form data-k="${x.kind}" novalidate><header class="eh"><h2>${isNew ? 'Новый объект' : esc(c.title(x))}</h2>${isNew ? '' : `<p>№ ${x.id}${isLive(x) || x.status === 'sold' ? ` · <a href="${url(x)}" target="_blank" rel="noopener">на сайте</a>` : ''}${x.video ? ` · <a href="${esc(x.video)}" target="_blank" rel="noopener">пост</a>` : ''}</p>`}${again === true ? '<p>Продолжаем черновик. <button type="button" class="lk" data-clean>Начать заново</button></p>' : ''}</header>
<div class="eb"><section><div class="pg" data-pg></div><input type="file" accept="image/*" multiple hidden data-file><p class="nt">Первое фото откроется за дверью на главной. Нажмите на фото, чтобы передвинуть или убрать.</p></section>
<section>${seg('kind', 'Что продаёте', x.kind, [['flat', 'Квартира'], ['house', 'Дом'], ['land', 'Участок'], ['commercial', 'Помещение'], ['business', 'Бизнес']])}<div class="two">${seg('deal', 'Сделка', x.deal || 'sale', [['sale', 'Продажа'], ['rent', 'Аренда']])}<div class="rent">${seg('rent_period', 'Цена', x.rent_period || 'month', [['month', 'в месяц'], ['day', 'в сутки']])}</div></div>
<div class="two pp">${inp('price', 'Цена, ₸', x.price ? nf(x.price) : '', 'inputmode="numeric" data-m placeholder="по запросу"')}<p class="nt" data-hint></p></div><div class="tgs0">${tog('bargain', 'Торг', x.bargain)}${tog('mortgage', 'Можно в ипотеку', x.mortgage)}${tog('exchange', 'Обмен', x.exchange)}${tog('urgent', 'Срочно', x.urgent)}${tog('pledge', 'В залоге у банка', x.pledge)}</div></section>
<section><fieldset class="keys"><legend>Микрорайон <b data-dn></b></legend>${DS.map(([v, l, t]) => `<label title="${esc(t)}"><input type="radio" name="district" value="${esc(v)}"${v === x.district ? ' checked' : ''}><span${typeof l === 'number' ? '' : ' class="w0"'}>${l}</span></label>`).join('')}${known ? '' : `<label><input type="radio" name="district" value="${esc(x.district)}" checked><span class="w0">${esc(x.district)}</span></label>`}</fieldset>
${inp('address', 'Улица, дом или ориентир', x.address, 'maxlength="160" placeholder="ул. Сулейменова, рядом с рынком"')}<div class="mbx"><button type="button" class="btn alt" data-map0>${ic('pin')}<span>${x.x != null ? 'Точка на карте стоит' : 'Поставить точку на карте'}</span></button><div class="map mini pk0" hidden></div><div class="mbo" hidden><p class="nt">Двигайте карту, пока точка не встанет на место.</p>${tog('approx', 'Показывать примерно', x.approx)}<button type="button" class="lk" data-nomap>Убрать точку</button></div></div></section>
<section><div class="g3">${inp('rooms', 'Комнат', x.rooms, 'inputmode="numeric" maxlength="2"', 'f h')}${inp('area', 'Площадь, м²', n1(x.area), 'inputmode="decimal" maxlength="8"', 'f h c')}${inp('area_kitchen', 'Кухня, м²', n1(x.area_kitchen), 'inputmode="decimal" maxlength="6"', 'f h')}${inp('land', 'Участок, соток', n1(x.land), 'inputmode="decimal" maxlength="8"', 'h l c')}${inp('floor', 'Этаж', x.floor, 'inputmode="numeric" maxlength="3"', 'f c')}${inp('floors', 'Этажей в доме', x.floors, 'inputmode="numeric" maxlength="3"', 'f h c')}${inp('year', 'Год постройки', x.year, 'inputmode="numeric" maxlength="4"', 'f h c')}${inp('ceiling', 'Потолки, м', n1(x.ceiling), 'inputmode="decimal" maxlength="4"', 'f h c')}
${sel('material', 'Стены', x.material, ['', 'кирпич', 'панель', 'монолит', 'пескоблок', 'газоблок', 'шлакоблок', 'саман', 'дерево'], 'f h c')}${sel('condition', 'Ремонт', x.condition, ['', 'евроремонт', 'хороший ремонт', 'хорошее состояние', 'среднее состояние', 'требует ремонта', 'без ремонта', 'черновая отделка'], 'f h c')}${sel('bathroom', 'Санузел', x.bathroom, ['', 'раздельный', 'совмещённый', '2 санузла'], 'f h')}${sel('furniture', 'Мебель', x.furniture, ['', 'полностью', 'частично', 'без мебели'], 'f h')}${inp('purpose', 'Назначение', x.purpose, 'maxlength="80"', 'l c')}</div></section>
<section><label class="fd"><span>Описание</span><textarea name="descr" rows="6" maxlength="6000" placeholder="Что важно покупателю: ремонт, двор, соседи, документы">${esc(x.descr || '')}</textarea></label><label class="fd"><span>Описание на казахском</span><textarea name="descr_kz" rows="4" maxlength="6000" placeholder="Если пусто, на казахской версии покажем русский текст">${esc(x.descr_kz || '')}</textarea></label></section>
<details class="mo"${x.title || x.note ? ' open' : ''}><summary>Заголовок, видео, заметка</summary><section><div class="two">${inp('title', 'Свой заголовок', x.title, 'maxlength="120" placeholder="Два дома на участке 8 соток"')}${inp('title_kz', 'Заголовок на казахском', x.title_kz, 'maxlength="120"')}</div><div class="two">${inp('address_kz', 'Адрес на казахском', x.address_kz, 'maxlength="160"')}${inp('video', 'Ссылка на пост или видео', x.video, 'inputmode="url" placeholder="instagram.com/reel/…"')}</div><label class="fd"><span>Заметка для себя, на сайте её нет</span><textarea name="note" rows="2" maxlength="1500">${esc(x.note || '')}</textarea></label>${team.length > 1 && can('all_objects') ? `<label class="fd"><span>Кто ведёт</span><select name="agent">${team.map((t) => `<option value="${esc(t.id)}"${t.id === (x.agent || (me.member || {}).id) ? ' selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>` : ''}</section></details></div>
<footer class="ef"><p class="ms" data-ms></p><div class="es">${seg('status', '', STS.some((s) => s[0] === x.status) ? x.status : STS[0][0], STS, 'sm')}<button type="submit" class="btn">${isNew ? 'Добавить' : 'Сохранить'}</button></div><p class="er" role="alert"></p></footer></form>`, 'ed');
  const f = $('form', d), pg = $('[data-pg]', d), fi = $('[data-file]', d), er = $('.ef .er', d), busy = () => P.some((p) => p.up);
  const val = () => { const F = new FormData(f), v = { ...x, ...Object.fromEntries(F) }; NUMF.forEach((k) => { if (k !== 'x' && k !== 'y') { const n = num(v[k]); if (n) v[k] = n; else delete v[k]; } }); BOOL.forEach((k) => { v[k] = F.has(k); }); if (!F.has('district')) v.district = ''; v.photos = P.filter((p) => p.b).map(({ b, t, w, h }) => ({ b, t, w, h })); return v; };
  const paint = () => {
    pg.innerHTML = P.map((p, i) => `<figure class="${i === cur ? 'on' : ''}${p.err ? ' bad' : ''}" data-i="${i}" draggable="${p.b ? 'true' : 'false'}"><button type="button" data-ph="${i}" aria-label="Фото ${i + 1}"><img src="${esc(p.url || c.img(p.t || p.b))}" alt=""></button>${i === 0 ? '<b>главное</b>' : ''}${p.up ? `<span class="pb"><i style="width:${p.pc || 4}%"></i></span>` : ''}${p.err ? `<span class="pe">${esc(p.err)}</span>` : ''}</figure>`).join('') + `<button type="button" class="pa" data-add>${ia('cam')}<span>${P.length ? 'Ещё фото' : 'Добавить фото'}</span></button>${cur >= 0 && P[cur] ? `<div class="pt0">${cur ? '<button type="button" data-mv="0">Сделать главным</button><button type="button" data-mv="-1">Левее</button>' : ''}${cur < P.length - 1 ? '<button type="button" data-mv="1">Правее</button>' : ''}<button type="button" class="red" data-rm>Убрать</button></div>` : ''}`;
    check();
  };
  const check = () => { // чего не хватает и сколько просили за похожие
    const v = val(), fl = v.kind === 'flat', M = [[P.length < 3, P.length ? 'больше фото' : 'фото', '[data-add]'], [!v.price, 'цена', '[name=price]'], [!v.district && !v.address, 'район или адрес', '[name=address]'], [fl && !v.rooms, 'комнаты', '[name=rooms]'], [v.kind !== 'land' && !v.area, 'площадь', '[name=area]'], [(v.kind === 'house' || v.kind === 'land') && !v.land, 'участок', '[name=land]'], [fl && !v.floor, 'этаж', '[name=floor]'], [fl && !v.floors, 'этажность', '[name=floors]'], [fl && !v.year, 'год дома', '[name=year]'], [!v.descr, 'описание', '[name=descr]'], [!!v.descr && !v.descr_kz, 'текст на казахском', '[name=descr_kz]']].filter((m) => m[0]);
    $('[data-ms]', d).innerHTML = M.length ? `Покупатели спросят: ${M.slice(0, 5).map((m) => `<button type="button" class="lk" data-to="${esc(m[2])}">${m[1]}</button>`).join(', ')}` : 'Всё заполнено.'; f.dataset.k = v.kind; f.dataset.d = v.deal;
    const m = mkrOf(v), pk = m || Object.keys(PLACES).find((k) => PLACES[k][0] === v.district), L = fl && v.rooms && pk && v.deal !== 'rent' ? comps(objs.filter((z) => z.id !== x.id && isLive(z)), objs.filter((z) => z.status === 'sold'), pk, v.rooms).filter((z) => z.near || z.s < 700).slice(0, 4).map((z) => z.o.price).sort((a, z) => a - z) : [], R1 = L.length ? mln(L[0]) + (L.at(-1) !== L[0] ? '–' + mln(L.at(-1)) : '') : '';
    $('[data-hint]', d).textContent = [v.price && v.area && fl && v.deal !== 'rent' ? `${nf(v.price / v.area)} ₸ за м².` : '', R1 ? `Похожие рядом вы выставляли за ${R1} млн ₸.` : ''].filter(Boolean).join(' '); $('[data-dn]', d).textContent = (DS.find((z) => z[0] === v.district) || [])[2] || '';
  };
  const touch = () => { dirty = true; if (isNew) { clearTimeout(touch.t); touch.t = setTimeout(() => { if (d.open) LS.set('draft', val()); }, 500); } };
  const step = () => { const e = pg.querySelectorAll('.pb i'); let k = 0; P.forEach((p) => { if (p.up && e[k]) e[k++].style.width = (p.pc || 4) + '%'; }); };
  async function upload(files) {
    const L = [...files].filter((z) => /^image\//.test(z.type) || /\.(jpe?g|png|webp|heic)$/i.test(z.name)).slice(0, 30 - P.length).map((file) => ({ file, up: 1, pc: 2, url: URL.createObjectURL(file) })); if (!L.length) return; P.push(...L); touch(); paint();
    const go = async () => { for (let p; (p = L.shift());) { try { const r = await window.CabPhoto.shrink(p.file); const hd = { Authorization: 'Bearer ' + TK }; const a = await window.CabPhoto.send(API + '/admin/photo', r.big, hd, (n) => { p.pc = 4 + 86 * n / r.big.size; step(); }); const t = r.thumb ? await window.CabPhoto.send(API + '/admin/photo', r.thumb, hd) : a; Object.assign(p, { b: a.key, t: t.key, w: r.w, h: r.h }); fresh.push(a.key, t.key); } catch (e) { p.err = e.message || 'не загрузилось'; } delete p.up; delete p.file; if (d.open) { paint(); if (isNew) LS.set('draft', val()); } } }; await Promise.all([go(), go()]);
  }
  const mv = (a, b) => { const [p] = P.splice(a, 1); P.splice(b, 0, p); cur = b; touch(); paint(); };
  d._guard = () => { if (!dirty && !busy()) return false; leave(); return true; };
  const leave = async () => { const n = busy(); if (await ask(n ? 'Фото ещё загружаются' : isNew ? 'Закрыть новый объект?' : 'Закрыть без сохранения?', isNew ? 'Черновик останется в этом телефоне, к нему можно вернуться.' : 'Изменения пропадут.', 'Закрыть')) { dirty = false; if (isNew && !n) LS.set('draft', val()); P.forEach((p) => { delete p.up; }); d.close(); } };
  $('.dx', d).dataset.a = ''; $('.dx', d).onclick = () => { if (!d._guard()) d.close(); };
  f.addEventListener('input', () => { touch(); check(); }); f.addEventListener('change', (e) => { if (e.target.name === 'district' && map && !moved && x.x == null) { const m = MKR.find((z) => `${z[0]} мкр ${z[1]}` === e.target.value) || Object.values(PLACES).map((z) => [0, 0, 0, z[2], z[3]]).find((z, i) => Object.values(PLACES)[i][0] === e.target.value); if (m && m[3]) map.go(m[3], m[4]); } });
  fi.onchange = () => { upload(fi.files); fi.value = ''; };
  d.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if ('add' in b.dataset) fi.click(); else if (b.dataset.ph) { cur = cur === +b.dataset.ph ? -1 : +b.dataset.ph; paint(); } else if (b.dataset.mv) mv(cur, b.dataset.mv === '0' ? 0 : cur + +b.dataset.mv); else if ('rm' in b.dataset) { P.splice(cur, 1); cur = -1; touch(); paint(); } else if (b.dataset.to) { const z = $(b.dataset.to, d), w = z.closest('details'); if (w) w.open = true; z.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); setTimeout(() => z.focus({ preventScroll: true }), 300); }
    else if ('map0' in b.dataset) { const bx = $('.pk0', d); bx.hidden = false; $('.mbo', d).hidden = false; b.hidden = true; const m = MKR.find((z) => z[0] === mkrOf(val())), pl0 = Object.values(PLACES).find((z) => z[0] === val().district); map = await picker(bx, x.x ?? null, x.y ?? null, (a, z) => { x.x = a; x.y = z; moved = true; touch(); }); if (map && x.x == null) { if (m && m[3]) map.go(m[3], m[4]); else if (pl0 && pl0[2]) map.go(pl0[2], pl0[3], .6); } }
    else if ('nomap' in b.dataset) { delete x.x; delete x.y; moved = false; touch(); $('.pk0', d).hidden = true; $('.mbo', d).hidden = true; const z = $('[data-map0]', d); z.hidden = false; $('span', z).textContent = 'Поставить точку на карте'; } else if ('clean' in b.dataset) { LS.set('draft', null); dirty = false; d.close(); editor(); }
  });
  let from = -1; pg.addEventListener('dragstart', (e) => { const g = e.target.closest('figure'); from = g ? +g.dataset.i : -1; }); d.addEventListener('dragover', (e) => e.preventDefault()); d.addEventListener('drop', (e) => { e.preventDefault(); if (e.dataTransfer.files.length) return upload(e.dataTransfer.files); const g = e.target.closest('figure'); if (g && from >= 0) mv(from, +g.dataset.i); from = -1; });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); er.textContent = ''; if (busy()) { er.textContent = 'Подождите, фото ещё загружаются.'; return; } const v = val(), s = $('[type=submit]', f); s.disabled = true;
    try { const was = o && o.status, r = put(await api(isNew ? '/admin/object' : '/admin/object/' + x.id, { m: isNew ? 'POST' : 'PUT', b: v })); clearTimeout(touch.t); dirty = false; if (isNew) LS.set('draft', null); d.close(); toast(r.status === 'pending' ? 'Отправлено директору на проверку' : isLive(r) ? 'Сохранено, уже на сайте' : 'Сохранено'); if (isLive(r) && (isNew || !['active', 'deposit'].includes(was))) buyersFor(r); refresh(); } catch (z) { er.textContent = z.message; } finally { s.disabled = false; }
  });
  paint(); if (again) dirty = true;
}

/* ---------- команда ---------- */
const PR = [['publish', 'Публикует без проверки'], ['all_objects', 'Видит и меняет все объекты и заявки'], ['stats_all', 'Видит статистику агентства'], ['texts', 'Меняет контакты на сайте'], ['team', 'Управляет командой']];
function vTeam() {
  return `<div class="hh"><h1>Команда</h1><p>На сайте видны в разделе «Контакты» и у своих объектов.</p></div><div class="tms">${team.map((t) => { const a = acc[t.id], z = ((stats || {}).agents || []).find((v) => v.id === t.id), n = objs.filter((o) => o.agent === t.id && isLive(o)).length; return `<article class="tmr"><span class="av">${t.photo ? `<img src="${esc(c.img(t.photo))}" alt="">` : esc(t.name.slice(0, 1))}</span><div><b>${esc(t.name)}</b><span>${esc([t.role, t.phone && tel(t.phone)].filter(Boolean).join(', '))}</span><span class="mut">${n} ${pl(n, 'объект', 'объекта', 'объектов')} в продаже${team.length > 1 && z ? `, за ${days} дней написали ${z.wa}, позвонили ${z.call}` : ''}${a ? `, ${a.role === 'admin' ? 'администратор' : 'кабинет открыт'}${a.last ? ', заходил(а) ' + ago(a.last) : ', ещё не заходил(а)'}` : ''}${t.hidden ? ', скрыт(а) на сайте' : ''}</span></div><button type="button" class="btn alt" data-a="mem" data-id="${esc(t.id)}">Изменить</button></article>`; }).join('')}</div><p class="more"><button type="button" class="btn" data-a="mem">${ic('plus')}Добавить сотрудника</button></p>`;
}
async function loadTeam() { const r = await api('/admin/team'); team = r.team; acc = r.acc; setCtx(); }
const genPw = () => { const A = 'abcdefghjkmnpqrstuvwxyz23456789', u = crypto.getRandomValues(new Uint8Array(9)); return [...u].map((n) => A[n % A.length]).join(''); };
function member(id) {
  const t = team.find((z) => z.id === id) || {}, a = acc[id], dir = id && id === (team[0] || {}).id && me.role === 'owner', boss = me.role !== 'agent', pr = a ? a.perms : ['objects']; let photo = t.photo || '';
  const d = dlg(`<form novalidate><h2>${id ? esc(t.name) : 'Новый сотрудник'}</h2><div class="mph"><span class="av big0" data-av></span><div><button type="button" class="btn alt" data-pick>${ia('cam')}Фото</button><input type="file" accept="image/*" hidden><p class="nt">${dir ? 'Это фото появится за дверью директора на сайте.' : 'Лицо крупно, без надписей.'}</p></div></div>
<div class="two">${inp('name', 'Имя', t.name, 'maxlength="80" required')}${inp('role', 'Должность', t.role || (id ? '' : 'Риелтор'), 'maxlength="120"')}</div><div class="two">${inp('phone', 'Телефон', t.phone, 'type="tel" maxlength="30" placeholder="+7 7__ ___ __ __"')}${inp('wa', 'WhatsApp, если другой', t.wa && wa7(t.wa) !== wa7(t.phone) ? t.wa : '', 'type="tel" maxlength="30"')}</div>${dir ? '' : `<div class="acb">${tog('cab', 'Свой кабинет', !!a)}<div class="acp">${a ? '<button type="button" class="lk" data-np>Выдать новый пароль</button>' : ''}${boss ? `${tog('admin', 'Администратор: может всё, кроме входа директора', a && a.role === 'admin')}<div class="prs">${PR.map(([k, l]) => tog('p_' + k, l, pr.includes(k))).join('')}</div>` : '<p class="nt">Объекты сотрудника сначала попадут на проверку.</p>'}</div></div>`}${tog('hidden', 'Не показывать на сайте', t.hidden)}
<p class="er" role="alert"></p><div class="acts"><button type="submit" class="btn">Сохранить</button>${id && !dir ? '<button type="button" class="btn alt" data-del>Удалить</button>' : ''}</div></form>`, 'wide'), f = $('form', d), er = $('.er', f), av = $('[data-av]', d), fi = $('[type=file]', d);
  const pa = () => { av.innerHTML = photo ? `<img src="${esc(c.img(photo))}" alt="">` : esc((f.elements.name.value || '?').slice(0, 1)); }; pa(); $('[data-pick]', d).onclick = () => fi.click();
  fi.onchange = async () => { const file = fi.files[0]; if (!file) return; av.textContent = '…'; try { const r = await window.CabPhoto.shrink(file, { big: 1000, th: 0 }); photo = (await window.CabPhoto.send(API + '/admin/photo', r.big, { Authorization: 'Bearer ' + TK })).key; } catch (e) { er.textContent = e.message; } pa(); };
  const give = async (pw) => { const u = SITE + 'admin.html', tx = `Кабинет «Уют»: ${u}\nЛогин: ${f.elements.phone.value}\nПароль: ${pw}`; d.close(); const z = dlg(`<h2>Доступ готов</h2><p>Отправьте сотруднику. Пароль показываем один раз.</p><label class="fd"><textarea rows="4" readonly aria-label="Доступ">${esc(tx)}</textarea></label><div class="acts"><a class="btn wa" href="${esc(waUrl(f.elements.wa.value || f.elements.phone.value, tx))}" target="_blank" rel="noopener">${ic('wa')}Отправить</a><button type="button" class="btn alt" data-c>${ic('copy')}Скопировать</button></div>`); $('[data-c]', z).onclick = () => copy(tx); };
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); er.textContent = ''; const F = new FormData(f), v = { name: F.get('name'), role: F.get('role'), phone: tel(F.get('phone')), wa: wa7(F.get('wa') || F.get('phone')), hidden: F.has('hidden'), photo }, cab = F.has('cab'), perms = ['objects', ...PR.map((p) => p[0]).filter((k) => F.has('p_' + k))], admin = F.has('admin'), pw = genPw(); $('[type=submit]', f).disabled = true;
    try { let show = ''; if (!id) { await api('/admin/member', { m: 'POST', b: { ...v, cabinet: cab, password: pw, admin, perms } }); if (cab) show = pw; } else { await api('/admin/member/' + encodeURIComponent(id), { m: 'PUT', b: v }); if (!dir) { if (cab && !a) { await api('/admin/account', { m: 'POST', b: { id, password: pw } }); show = pw; } if (!cab && a) await api('/admin/account/' + encodeURIComponent(id), { m: 'DELETE' }); if (cab && boss) await api('/admin/account/' + encodeURIComponent(id), { m: 'PUT', b: { admin, perms } }); } } await loadTeam(); render(true); if (show) give(show); else { d.close(); toast('Сохранено, уже на сайте'); } } catch (z) { er.textContent = z.message; $('[type=submit]', f).disabled = false; }
  });
  const np = $('[data-np]', d); if (np) np.onclick = async () => { const pw = genPw(); try { await api('/admin/account', { m: 'POST', b: { id, password: pw } }); if (boss) await api('/admin/account/' + encodeURIComponent(id), { m: 'PUT', b: { admin: a.role === 'admin', perms: a.perms } }); await loadTeam(); give(pw); } catch (z) { er.textContent = z.message; } };
  const del = $('[data-del]', d); if (del) del.onclick = async () => { const n = objs.filter((o) => o.agent === id).length; if (!(await ask(`Удалить: ${esc(t.name)}?`, n ? `${n} ${pl(n, 'объект перейдёт', 'объекта перейдут', 'объектов перейдут')} к вам.` : 'Кабинет закроется сразу.', 'Удалить', 1))) return; try { await api('/admin/member/' + encodeURIComponent(id), { m: 'DELETE' }); await loadTeam(); objs = (await api('/admin/objects')).items; d.close(); render(true); toast('Удалили'); } catch (z) { er.textContent = z.message; } };
}

/* ---------- контакты и настройки ---------- */
function vSite() {
  const o = c.org; return `<div class="hh"><h1>Контакты</h1><p>Сразу меняются на всём сайте.</p></div><form class="fm0" data-f="site" novalidate><div class="two">${inp('phone', 'Главный телефон', C.phone || o.phone, 'type="tel" maxlength="30" required')}${inp('wa', 'WhatsApp для заявок', C.wa ? tel(C.wa) : o.phone, 'type="tel" maxlength="30"')}</div><div class="two">${inp('phone2', 'Второй телефон', C.phone2, 'type="tel" maxlength="30"')}${inp('phone3', 'Третий телефон', C.phone3, 'type="tel" maxlength="30"')}</div>${inp('insta', 'Instagram', C.insta || o.insta, 'maxlength="60"')}<div class="two">${inp('address', 'Адрес офиса', C.address, 'maxlength="200" placeholder="Пусто: на сайте адреса нет"')}${inp('address_kz', 'Адрес на казахском', C.address_kz, 'maxlength="200"')}</div><div class="two">${inp('hours', 'Когда работаете', C.hours, 'maxlength="200" placeholder="Пн–Сб с 9 до 18"')}${inp('hours_kz', 'Часы на казахском', C.hours_kz, 'maxlength="200"')}</div><p class="er" role="alert"></p><p class="acts"><button class="btn" type="submit">Сохранить</button><a class="btn alt" href="kontakty/" target="_blank">Посмотреть на сайте</a></p></form>`;
}
function vSet() {
  const th = LS.get('theme', 'auto'), own = me.role === 'owner';
  return `<div class="hh"><h1>Настройки</h1></div><div class="fm0"><fieldset class="seg"><legend>Свет</legend>${[['light', 'День'], ['dark', 'Вечер'], ['auto', 'Как в телефоне']].map(([v, l]) => `<label><input type="radio" name="th" value="${v}"${v === th ? ' checked' : ''}><span>${l}</span></label>`).join('')}</fieldset>
<form data-f="pass" novalidate><h2>Сменить пароль</h2><div class="two">${pwf('old', 'Текущий', 'current-password')}${pwf('new', 'Новый, от 6 символов', 'new-password')}</div><p class="er" role="alert"></p><button class="btn" type="submit">Сменить пароль</button></form>
${own ? `<form data-f="phone" novalidate><h2>Сменить логин</h2><p class="hint">Сейчас вход по номеру ${esc(tel(me.login || ''))}.</p><div class="two">${inp('login', 'Новый номер', '', 'type="tel" autocomplete="username"')}${pwf('password', 'Пароль', 'current-password')}</div><p class="er" role="alert"></p><button class="btn" type="submit">Сменить логин</button></form>` : ''}
<section><h2>Данные</h2><p class="hint" data-sto>${me.role === 'agent' ? '' : 'Считаем место под фото…'}</p><p class="acts"><button type="button" class="btn alt" data-a="csv">Скачать объекты таблицей</button></p></section>${can('stats_all') ? '<section><h2>Что меняли</h2><ul class="lg0" data-log></ul></section>' : ''}
<a class="smk" href="https://wa.me/${SM.wa}?text=${encodeURIComponent('Здравствуйте! Хочу похожий сайт для бизнеса')}" target="_blank" rel="noopener"><b>Хотите похожий сайт для бизнеса?</b><span>${SM.phone}</span></a><p class="acts"><button type="button" class="btn alt" data-a="out">${ia('exit')}Выйти</button></p></div>`;
}
async function setExtra() {
  const l = $('[data-log]'), s = $('[data-sto]'); if (l) api('/admin/log').then((r) => { l.innerHTML = r.items.slice(0, 20).map((x) => `<li><span>${esc(x.who)} ${esc(x.txt)}</span><time>${ago(x.ts)}</time></li>`).join('') || '<li>Пока ничего.</li>'; }).catch(() => {});
  if (s && me.role !== 'agent') api('/admin/storage').then((r) => { s.innerHTML = `Фото занимают ${dec(r.bytes / 1048576)} МБ из 10 ГБ. <button type="button" class="lk" data-a="clean">Убрать лишние</button>`; }).catch(() => { s.textContent = ''; });
}
function csv() {
  const K = [['№', (o) => o.id], ['Статус', (o) => SN[o.status]], ['Что', (o) => c.title(o)], ['Район', (o) => o.district || ''], ['Адрес', (o) => o.address || ''], ['Комнат', (o) => o.rooms || ''], ['Площадь', (o) => (o.area ? dec(o.area, 2) : '')], ['Участок, соток', (o) => o.land || ''], ['Этаж', (o) => [o.floor, o.floors].filter(Boolean).join(' из ')], ['Цена', (o) => o.price || ''], ['Просмотры', (o) => o.views || 0], ['Добавлен', (o) => new Date(o.created).toLocaleDateString('ru-RU')], ['Заметка', (o) => o.note || ''], ['Ссылка', (o) => o.video || url(o)]];
  const e = (v) => { let s = String(v).replace(/"/g, '""'); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s}"`; }, b = new Blob(['\ufeff' + [K.map((k) => e(k[0])).join(';'), ...objs.map((o) => K.map((k) => e(k[1](o))).join(';'))].join('\r\n')], { type: 'text/csv' }), a = D.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'uyut-obekty.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const theme = (v) => { LS.set('theme', v); H.dataset.theme = v === 'dark' || (v === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches) ? 'dark' : 'light'; };

/* ---------- нажатия ---------- */
const O = (b) => objs.find((x) => x.id === +b.dataset.id), shut = (b) => { const d = b.closest('dialog.sheet,dialog:not(.ed)'); if (d) d.close(); };
const A = {
  tab: async (b) => { shut(b); tab = b.dataset.t; history.replaceState(null, '', '#' + tab); if (tab === 'team') { render(); try { await loadTeam(); render(true); } catch (e) { toast(e.message, 1); } return; } render(); if (tab === 'set') setExtra(); },
  more0: () => dlg(`<nav class="mn">${NAVI().slice(3).map(([k, l, i]) => `<button type="button" data-a="tab" data-t="${k}">${ia(i)}${l}</button>`).join('')}<a href="./" target="_blank">${ia('site')}Открыть сайт</a><button type="button" data-a="out">${ia('exit')}Выйти</button></nav>`, 'sheet'),
  x: (b) => b.closest('dialog').close(), out: async (b) => { shut(b); if (await ask('Выйти из кабинета?', '', 'Выйти')) out(); }, pw: (b) => { const i = $('input', b.parentNode), s = i.type === 'password'; i.type = s ? 'text' : 'password'; b.classList.toggle('on', s); },
  add: () => { const z = LS.get('draft'); editor(z && (z.price || z.descr || z.address || z.district || (z.photos || []).length) ? { ...z, id: undefined } : undefined, !!(z && (z.price || z.descr || z.address || z.district || (z.photos || []).length))); },
  edit: (b) => { shut(b); const o = O(b); if (o) editor(o); }, omenu: (b) => objMenu(+b.dataset.id), post: (b) => { shut(b); postBox(O(b)); }, buyers: (b) => { shut(b); buyersFor(O(b), 1); }, dup: (b) => { shut(b); const { id, code, video, created, views, checked, sold_at, photos, x, y, note, ...o } = O(b); editor(o, 'dup'); },
  oset: async (b) => { const o = O(b), s = b.dataset.s; shut(b); try { const r = put(await api(`/admin/object/${o.id}/status`, { m: 'POST', b: { status: s } })); toast({ active: 'В продаже, уже на сайте', deposit: 'На сайте появилась метка «Задаток»', sold: 'Продано', hidden: 'Скрыли с сайта' }[s]); if (s === 'active' && !isLive(o)) buyersFor(r); refresh(); } catch (e) { toast(e.message, 1); } },
  odel: async (b) => { const o = O(b); shut(b); if (!(await ask('Удалить объект?', `${esc([c.title(o), c.place(o)].filter(Boolean).join(', '))}. Вернуть будет нельзя. Если продали, лучше отметьте «Продано».`, 'Удалить', 1))) return; try { await api('/admin/object/' + o.id, { m: 'DELETE' }); objs = objs.filter((x) => x !== o); refresh(); toast('Удалили'); } catch (e) { toast(e.message, 1); } },
  qy: (b) => qAct(b, 'active'), qs: (b) => qAct(b, 'sold'), qh: (b) => qAct(b, 'hidden'), ql: (b) => { skip.add(+b.closest('[data-q]').dataset.q); render(true); },
  lnext: (b) => { const l = leads.find((x) => x.id === +b.dataset.id); setLead(l.id, { st: { new: 'work', work: 'done', done: 'new' }[l.st] }); },
  lw: (b) => { const l = leads.find((x) => x.id === +b.dataset.id); if (l.st === 'new') setTimeout(() => setLead(l.id, { st: 'work' }), 600); return 1; },
  lmenu: (b) => { const l = leads.find((x) => x.id === +b.dataset.id), d = dlg(`<h2>${esc(l.name || tel(l.phone))}</h2><label class="fd"><span>Заметка</span><textarea rows="3" maxlength="1000">${esc(l.note || '')}</textarea></label><div class="acts"><button type="button" class="btn" data-s>Сохранить</button>${can('all_objects') ? '<button type="button" class="btn alt" data-d>Удалить заявку</button>' : ''}</div>`); $('[data-s]', d).onclick = () => { const n = $('textarea', d).value; d.close(); setLead(l.id, { note: n }); }; const z = $('[data-d]', d); if (z) z.onclick = async () => { d.close(); if (!(await ask('Удалить заявку?', 'Вернуть будет нельзя.', 'Удалить', 1))) return; try { await api('/admin/lead/' + l.id, { m: 'DELETE' }); leads = leads.filter((x) => x !== l); render(true); } catch (e) { toast(e.message, 1); } }; },
  mem: (b) => member(b.dataset.id), csv, clean: async (b) => { b.disabled = true; try { const r = await api('/admin/cleanup', { m: 'POST' }); toast(r.deleted ? `Убрали ${r.deleted} ${pl(r.deleted, 'файл', 'файла', 'файлов')}` : 'Лишнего нет'); setExtra(); } catch (e) { toast(e.message, 1); } },
};
D.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) { if (!A[b.dataset.a](b, e) && b.tagName === 'A') e.preventDefault(); } });
D.addEventListener('input', (e) => {
  const x = e.target; if ('m' in x.dataset) { const r = x.value.slice(x.selectionStart).replace(/\D/g, '').length, v = dg(x.value).slice(0, 12); x.value = v ? nf(+v) : ''; let i = x.value.length; for (let k = 0; i > 0 && k < r; i--) if (/\d/.test(x.value[i - 1])) k++; x.setSelectionRange(i, i); }
  if (x.name === 'oq') { q = x.value; $('[data-ol]').innerHTML = objList(); } if (x.name === 'st') { st = x.value; q = ''; render(); } if (x.name === 'lst') { lst = x.value; render(); } if (x.name === 'th') theme(x.value); if (x.name === 'days') { days = +x.value; refresh(); }
});
D.addEventListener('submit', async (e) => {
  const f = e.target, k = f.dataset.f; if (!k) return; e.preventDefault(); const er = $('.er', f), s = $('[type=submit]', f), v = Object.fromEntries(new FormData(f)); er.textContent = '';
  const bad = [...f.elements].find((x) => x.required && !x.value.trim()); if (bad) { er.textContent = 'Заполните поле.'; bad.focus(); return; } s.disabled = true;
  try {
    if (k === 'login') { const r = await api('/login', { m: 'POST', b: v }); await enter(r.token); return; }
    if (k === 'setup') { const r = await api('/setup', { m: 'POST', b: v }); history.replaceState(null, '', location.pathname); await enter(r.token); return; }
    if (k === 'site') { v.wa = wa7(v.wa); ['phone', 'phone2', 'phone3'].forEach((n) => { v[n] = tel(v[n]); }); await api('/admin/content', { m: 'POST', b: v }); ({ team, ...C } = await api('/admin/content')); setCtx(); toast('Сохранено, уже на сайте'); }
    if (k === 'pass') { await api(me.role === 'owner' ? '/admin/password' : '/admin/me/password', { m: 'POST', b: v }); f.reset(); toast('Пароль сменили'); }
    if (k === 'phone') { const r = await api('/admin/owner-login', { m: 'POST', b: v }); me.login = r.login; render(true); setExtra(); toast('Логин сменили'); }
  } catch (z) { er.textContent = z.message; } finally { s.disabled = false; }
});
addEventListener('focus', async () => { if (!me || $('dialog[open]') || Date.now() - (load.t || 0) < 6e4) return; load.t = Date.now(); try { const n = (await api('/admin/leads')).items; if (n.length !== leads.length) { leads = n; if (tab === 'home' || tab === 'leads') render(true); } } catch (e) {} });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { if (LS.get('theme', 'auto') === 'auto') theme('auto'); });

/* ---------- старт ---------- */
(async () => {
  const h = location.hash.slice(1), s = /^setup=([\w-]{16,80})$/.exec(h); if (s) return setupView(s[1]); if (!TK) return loginView();
  app.innerHTML = '<p class="ld0">Открываем кабинет…</p>'; if (['home', 'objs', 'leads', 'site', 'set'].includes(h)) tab = h;
  try { await load(); load.t = Date.now(); render(); if (tab === 'set') setExtra(); } catch (e) { if (TK) { app.className = 'lgv'; app.innerHTML = `<div class="scene lgs">${door0()}</div><div class="lgf"><h1>Не открылось</h1><p class="hint">${esc(e.message)}</p><p class="acts"><button type="button" class="btn" onclick="location.reload()">Попробовать ещё раз</button></p></div>`; } }
})();
