// CRM «Адал»: вход, меню, страницы, обновление данных.
import { A, $, $$, ic, esc, LS, LOGO, mark, api, sync, thaw, wipe, act, toast, go, sheet, sheets, sel, inp, er, mask, cash, nf, phone, phf, NB, hooks, hasToken, setToken, all, boss, wide, who, about, SM, DEMO, nameOf, c, cap } from './core.mjs';
import { ACT, leadRow, objRow, empty, isLate } from './parts.mjs';
import { today, mineNew } from './today.mjs';
import { leads, lead, hitL } from './leads.mjs';
import { objects, object, hitO } from './objects.mjs';
import { edit, leaveEdit } from './edit.mjs';
import { planner } from './planner.mjs';
import { more, teamV, site, log, me, help, theme, MENU } from './more.mjs';
import { report } from './report.mjs';
import { mypage } from './mypage.mjs';
import { deals } from './deals.mjs';
import { reviews, rvNew } from './reviews.mjs';
import { actual, checks } from './actual.mjs';
import { money } from './money.mjs';
import { loan, calc, banks, loanNew, loanRow, hitG } from './loan.mjs';
import { newb, nbEdit } from './newb.mjs';
import { partners } from './partners.mjs';
import { learn, lesson, lsEdit, lsLeft } from './learn.mjs';
import { push, pushKeep } from './device.mjs';
import { stopAll, strip } from './film.mjs';
import { files } from './docs.mjs';

const HOME = '../' + (document.documentElement.dataset.ix || ''); // общий сайт
const root = $('#app'), only = (f) => (id, x) => (boss() ? f(id, x) : more()), V = { loan: only(loan), calc: only(calc), banks: only(banks), today, leads, lead, objects, object, edit, calendar: planner, more, team: teamV, report: () => (wide() ? report() : more()), site, log: () => (boss() ? log() : more()), me, help, push, page: mypage, deals, reviews, actual, money, nb: newb, nbe: nbEdit, partners, learn, lesson, lse: lsEdit, files }, UP = { loan: 'more', calc: 'loan', banks: 'loan', files: 'more', lead: 'leads', object: 'objects', edit: 'objects', team: 'more', report: 'more', site: 'more', log: 'more', me: 'more', help: 'more', push: 'more', page: 'more', deals: 'more', reviews: 'more', actual: 'more', money: 'more', nb: 'more', partners: 'more', nbe: 'nb', learn: 'more', lesson: 'learn', lse: 'learn' };
const NAV = [['today', 'today', 'Сегодня'], ['leads', 'inbox', 'Заявки'], ['objects', 'build', 'Объекты'], ['calendar', 'cal', 'Планер'], ['more', 'more', 'Ещё']];
const at = () => { const [n, id = '', x = ''] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); return { n: V[n] ? n : 'today', id, x }; };
let cur = null, last = '', dirty = false;

/* ---------- рамка: меню слева на компьютере, внизу на телефоне ---------- */
function shell() {
  if ($('.sd', root)) return; document.body.className = 'in';
  root.innerHTML = `<aside class="sd"><a class="lg" href="#/today" aria-label="Адал CRM"><span data-lg data-k="${esc(A.cfg.logo || '')}">${mark()}</span><small>CRM</small></a><nav aria-label="Разделы">${NAV.filter((x) => x[0] !== 'more').map(([k, i, t]) => `<a href="#/${k}" data-n="${k}">${ic(i)}<span>${t}</span><i></i></a>`).join('')}<hr><span id="sdm"></span></nav><a class="sdu" href="#/me"></a></aside><div class="mn2">${DEMO ? `<div class="dm"><span>Пример: клиенты и сотрудники придуманы.</span><div class="sg" role="group" aria-label="Смотреть как">${[['own', 'Руководитель'], ['s1', 'Сотрудник']].map(([k, x]) => `<button type="button" data-a="dmas" data-k="${k}" aria-pressed="${A.me.id === k}">${x}</button>`).join('')}</div><button class="lk" type="button" data-a="dmre">Сбросить</button></div>` : ''}<header class="tp"><a class="ib bk" hidden aria-label="Назад">${ic('l')}</a><h1></h1><a class="tos" ${DEMO ? '' : 'target="_blank" rel="noopener" '}href="${HOME}" aria-label="Открыть сайт">${ic('site')}<span>Сайт</span></a><button class="ib" type="button" data-a="find" aria-label="Найти">${ic('find')}</button><span class="tpa"></span></header><p class="net" role="status" hidden>Нет связи. Показываем то, что успели загрузить.</p><main id="v" tabindex="-1"></main></div><nav class="tb" aria-label="Разделы">${NAV.map(([k, i, t]) => `<a href="#/${k}" data-n="${k}">${ic(i)}<span>${t}</span><i></i></a>`).join('')}</nav>`;
}
function paint(force) {
  if (!A.me) return; shell(); const p = at(), v = $('#v'), same = last === location.hash; if (!force && same && cur && cur.edit) return; // недописанный объект не трогаем
  if (last && !same && last.startsWith('#/edit')) leaveEdit(); const foc = same && document.activeElement && v.contains(document.activeElement) ? document.activeElement : null;
  if (!force && foc && /^(INPUT|TEXTAREA|SELECT)$/.test(foc.tagName) && !['checkbox', 'radio', 'file'].includes(foc.type)) { dirty = true; return; } // человек печатает: обновим, когда закончит
  dirty = false; const y = scrollY, H = same ? $$('.kc,.gs', v).map((e) => [e.scrollLeft, e.scrollTop]) : null; cur = V[p.n](p.id, p.x); v.innerHTML = cur.h; v.className = cur.wide ? 'wide' : ''; $('.tp h1').textContent = cur.t; document.title = `${cur.t} | Адал CRM`; const b = $('.tp .bk'); b.hidden = !cur.back; if (cur.back) b.href = cur.back; document.body.classList.toggle('ed1', !!cur.edit); $('.tpa').innerHTML = cur.act || ''; $('[data-a=find]', root).hidden = !!cur.edit;
  const small = innerWidth < 960, n = p.n === 'actual' && small ? 'objects' : UP[p.n] || p.n, cnt = { leads: mineNew().length, calendar: all('tk').filter((t) => t.own === A.me.id && isLate(t)).length, objects: wide() ? all('ob').filter((o) => o.st === 'check').length : 0, reviews: boss() ? rvNew().length : 0, learn: boss() ? 0 : lsLeft(), actual: checks(A.me.id).late, loan: loanNew().length }; cnt.more = small ? cnt.reviews + cnt.loan : 0; if (small) cnt.objects += cnt.actual;
  $('#sdm').innerHTML = MENU().filter((x) => x[0] !== 'me').map(([k, i, t]) => `<a href="#/${k}" data-n="${k}">${ic(i)}<span>${t}</span><i></i></a>`).join(''); $('.sdu').innerHTML = `<b>${esc([A.me.n, A.me.f].filter(Boolean).join(' '))}</b><small>${esc(A.me.t || '')}</small>`;
  $$('[data-n]', root).forEach((a) => { const k = a.dataset.n; if (a.tagName !== 'A') return; const on = k === n || k === p.n; if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); const i = $('i', a); if (i) { i.textContent = cnt[k] || ''; i.classList.toggle('rd', cnt.actual > 0 && (k === 'actual' || (small && k === 'objects'))); } });
  if (cur.init) cur.init(v); if (H) $$('.kc,.gs', v).forEach((e, i) => { if (H[i]) { e.scrollLeft = H[i][0]; e.scrollTop = H[i][1]; } }); if (same) scrollTo(0, y); else { scrollTo(0, 0); if (last) v.focus({ preventScroll: true }); } last = location.hash; strip();
  if (navigator.setAppBadge) (cnt.leads + cnt.loan ? navigator.setAppBadge(cnt.leads + cnt.loan) : navigator.clearAppBadge()).catch(() => {});
}
hooks.paint = paint; hooks.full = () => sync(1).then(() => paint(1)).catch(() => {});

/* ---------- обновление: раз в 25 секунд, при возвращении на страницу и по уведомлению ---------- */
let timer = 0; const net = (bad) => { const e = $('.net'); if (e) e.hidden = !bad; };
async function pull() {
  clearTimeout(timer); if (A.me && !document.hidden) { try { const r = await sync(); net(0); if (r.fresh.length) { const k = r.fresh[0][0], l = A[k][r.fresh[0][1]]; if (!DEMO || l.src === 'site') { toast(k === 'mg' ? `Новая заявка на ипотеку${l.n ? ': ' + l.n : ''}` : `Новая заявка: ${l.n ? who(l) : about(l)}`); if (navigator.vibrate) navigator.vibrate(120); } } if (r.ch) paint(); } catch (e) { if (e.code === 'net') net(1); } } timer = setTimeout(pull, 25000);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(); }); addEventListener('online', pull); if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', pull); if (DEMO) addEventListener('storage', (e) => { if (e.key === 'ad_demo') pull(); });
addEventListener('hashchange', () => { if (A.me) paint(1); else start(); }); document.addEventListener('repaint', () => paint(1));
document.addEventListener('focusout', () => { if (dirty) setTimeout(() => { if (dirty && !(document.activeElement && $('#v') && $('#v').contains(document.activeElement))) paint(); }, 200); });

/* ---------- нажатия и поля ---------- */
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && ACT[b.dataset.a]) ACT[b.dataset.a](b, e); });
document.addEventListener('input', (e) => {
  const t = e.target; if (t.matches('[data-ph]')) { if (e.inputType && e.inputType.startsWith('delete')) return; t.value = mask(t.value); }
  if (t.matches('[data-cash]')) { let h = t.parentNode.querySelector('.ch1'); if (!h) { h = document.createElement('small'); h.className = 'ch1'; t.after(h); } const v = cash(t.value, t.dataset.cash === '1'); h.textContent = v && t.value.replace(/\D/g, '') !== String(v) ? nf(v) + NB + '₸' : ''; }
});
document.addEventListener('change', (e) => { const t = e.target; if (t.matches('[data-cash]')) { const v = cash(t.value, t.dataset.cash === '1'); t.value = v ? nf(v) : ''; const h = t.parentNode.querySelector('.ch1'); if (h) h.remove(); } });

/* ---------- поиск по всей CRM ---------- */
ACT.find = () => { const s = sheet('Найти', `<label class="sr1">${ic('find')}<input type="search" placeholder="Имя, телефон, ЖК, адрес" aria-label="Поиск" autofocus></label><div class="fnd"></div>`, { cls: 'tall', open: (d) => { const i = $('input', d), out = $('.fnd', d); i.focus(); i.addEventListener('input', () => { const q = i.value.trim(); if (q.length < 2) { out.innerHTML = ''; return; } const L = all('ld').filter((l) => hitL(l, q)).sort((a, b) => b.u - a.u).slice(0, 12), O = all('ob').filter((o) => hitO(o, q)).slice(0, 12), G = boss() ? all('mg').filter((g) => hitG(g, q)).sort((a, b) => b.u - a.u).slice(0, 8) : []; out.innerHTML = L.length + O.length + G.length ? `${G.length ? `<h3>Ипотека</h3>${G.map((g) => loanRow(g, { pill: 1 })).join('')}` : ''}${L.length ? `<h3>Заявки</h3>${L.map((l) => leadRow(l)).join('')}` : ''}${O.length ? `<h3>Объекты</h3>${O.map((o) => objRow(o)).join('')}` : ''}` : empty('Ничего не нашлось', 'Проверьте номер или попробуйте другое слово.'); }); out.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#/"]'); if (a) { e.preventDefault(); go(a.getAttribute('href')); } }); } }); return s; };

/* ---------- вход ---------- */
const gate = (h) => { A.me = null; cur = null; last = ''; document.body.className = 'out'; $$('dialog').forEach((d) => d.remove()); root.innerHTML = `<div class="gt"><svg class="city" viewBox="820 675 2207 1190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#city"/></svg><main><span class="lg">${LOGO}<small>CRM<br>агентства</small></span>${h}</main></div>`; document.title = 'Адал CRM'; };
const eye = (n, l, a) => `<label class="fl pwf"><span>${l}</span><input name="${n}" type="password" ${a}><button class="ib" type="button" data-a="eye" aria-label="Показать пароль">${ic('eye')}</button></label>`;
ACT.eye = (b) => { const i = b.previousElementSibling, s = i.type === 'password'; i.type = s ? 'text' : 'password'; b.setAttribute('aria-label', s ? 'Скрыть пароль' : 'Показать пароль'); i.focus(); };
const send = (f, go1) => f.addEventListener('submit', async (e) => { e.preventDefault(); const b = $('[type=submit]', f), m = $('.er', f); m.hidden = true; b.disabled = true; try { await go1(Object.fromEntries(new FormData(f))); } catch (x) { m.textContent = x.message; m.hidden = false; } b.disabled = false; });
const helpL = `<p class="hn">Не получается войти? <a target="_blank" rel="noopener" href="https://wa.me/${SM.wa}?text=${encodeURIComponent('Здравствуйте! Не могу войти в CRM «Адал»')}">Напишите SiteMaker</a>, <span class="nw1">${SM.phone}</span></p><p class="gs1"><a class="lk" href="${HOME}">Открыть сайт</a></p>`;
function login(msg = '') {
  gate(`<h1>Вход</h1><form class="fm" novalidate>${inp('Телефон', 'ph', LS.get('ph', ''), 'type="tel" inputmode="tel" data-ph autocomplete="username" placeholder="+7 7__ ___ __ __"')}${eye('pw', 'Пароль', 'autocomplete="current-password"')}<p class="er" role="alert"${msg ? '' : ' hidden'}>${esc(msg)}</p><button class="bt go" type="submit">Войти</button></form><p class="hn">Сотрудникам пароль выдаёт руководитель.</p>${helpL}`);
  send($('form', root), async (v) => { if (!phone(v.ph)) throw new Error('Проверьте номер телефона'); const r = await api('/login', { json: { ph: v.ph, pw: v.pw } }); LS.set('ph', phf(phone(v.ph))); setToken(r.token); await enter(); });
}
async function setup(code) {
  let r; try { r = await api('/setup', { json: { code, check: 1 } }); } catch (e) { history.replaceState(null, '', location.pathname); return login(e.code === 'code' ? 'Эта ссылка уже использована. Войдите с телефоном и паролем' : e.message); }
  gate(`<h1>${r.n ? esc(r.n) + ', п' : 'П'}ридумайте пароль</h1><p class="ld">Это ваш личный вход. Телефон и есть логин.</p><form class="fm" novalidate>${r.n ? '' : inp('Имя', 'n', '', 'maxlength="60" autocomplete="name"')}${inp('Телефон', 'ph', r.ph ? phf(r.ph) : '', 'type="tel" inputmode="tel" data-ph autocomplete="username"')}${eye('pw', 'Пароль, от 8 символов', 'autocomplete="new-password" minlength="8"')}${er}<button class="bt go" type="submit">Войти в CRM</button></form>${helpL}`);
  send($('form', root), async (v) => { const x = await api('/setup', { json: { code, n: v.n || r.n, ph: v.ph, pw: v.pw } }); LS.set('ph', phf(phone(v.ph))); setToken(x.token); history.replaceState(null, '', location.pathname + '#/today'); await enter(); });
}
ACT.logout = () => { stopAll(); wipe(); setToken(''); history.replaceState(null, '', location.pathname); if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {}); login(); };
hooks.out = () => { wipe(); if (!A.me) return; setToken(''); login('Войдите ещё раз: пароль поменяли или вход отключили'); };
async function enter() {
  const had = thaw(), home = () => { if (!/^#\/\w/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#/today'); }; if (had) { home(); paint(1); } else root.innerHTML = '<p class="boot">Открываем CRM…</p>';
  try { await sync(1); net(0); } catch (e) { if (e.code === 'auth') { wipe(); setToken(''); return login(); } if (had) { net(1); timer = setTimeout(pull, 8000); return; } gate(`<h1>Нет связи</h1><p class="ld">${esc(e.message)}</p><p class="bts"><button class="bt" type="button" data-a="again">Попробовать ещё раз</button></p>${helpL}`); return; }
  home(); if (had) paint(); else paint(1); pull(); pushKeep();
}
ACT.again = () => enter();
ACT.dmas = async (b) => { setToken(await window.AdalDemo.as(b.dataset.k)); location.hash = '#/today'; await enter(); };
ACT.dmre = async () => { window.AdalDemo.reset(); setToken(await window.AdalDemo.as('own')); location.hash = '#/today'; await enter(); toast('Пример начат заново'); };
async function start() { theme(); const m = /^#setup=([\w-]{6,80})/.exec(location.hash); if (m) return setup(m[1]); if (DEMO && !hasToken()) setToken(await window.AdalDemo.as('own')); return hasToken() ? enter() : login(); }
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);
start();
