// CRM: первый экран. Что сделать прямо сейчас.
import { A, $, ic, esc, pl, all, boss, wide, c, LS, op, act, cap, dl, dow, DW, addD, hm, go, sheet, ask, who, when, oShort, obj, DEMO, nameOf, agoL } from './core.mjs';
import { ACT, sec, empty, dbl, leadRow, taskRow, objRow, byTime, isLate, waits } from './parts.mjs';
import { pushOn, canInstall, installed } from './device.mjs';
import { offers, askList, askBtn } from './deals.mjs';
import { rvNew, rvCard } from './reviews.mjs';
import { weekly, late, due } from './actual.mjs';
import { moneyLine } from './money.mjs';
import { liked } from './pick.mjs';
import { lsLeft, lsAll } from './learn.mjs';
import { lawNote } from './law.mjs';

const OPEN = ['new', 'work', 'show', 'dep'];
export const mineNew = () => all('ld').filter((l) => l.st === 'new' && (boss() || !l.own || l.own === A.me.id)).sort((a, b) => (b.re || b.ts) - (a.re || a.ts));
// клиенты, у которых нет следующего шага и по которым три дня ничего не происходило
export const quiet = () => { const plan = new Set(all('tk').filter((t) => !t.done && t.ld).map((t) => t.ld)); return all('ld').filter((l) => ['work', 'show', 'dep'].includes(l.st) && !plan.has(l.id) && (boss() || l.own === A.me.id) && Date.now() - Math.max(l.ts, ...(l.h || []).map((h) => h.t)) > 3 * 864e5).sort((a, b) => a.u - b.u); };

const stepUl = (L) => `<ul class="stp">${L.map(([ok, t, x, to]) => `<li${ok ? ' class="ok"' : ''}>${ic('check')}<${to[0] === '#' ? `a href="${to}"` : `button type="button" data-a="${to}"`}><b>${t}</b><span>${esc(x)}</span></${to[0] === '#' ? 'a' : 'button'}></li>`).join('')}</ul>`;
function mySteps() { // первые шаги сотрудника
  if (LS.get('steps_' + A.me.id)) return ''; const s = A.me, L = [...(DEMO ? [] : [[installed(), 'Поставьте CRM на экран телефона', 'Будет открываться как приложение', 'install'], [pushOn(), 'Включите уведомления', 'Новая заявка придёт сразу на телефон', '#/push']]), ...(s.web ? [[s.pb || s.pic, 'Загрузите своё фото', 'Оно встанет на вашу страницу на сайте', '#/page'], [s.ab, 'Напишите пару слов о себе', 'Чтобы клиент понимал, с кем будет говорить', '#/page']] : []), ...(lsAll() ? [[!lsLeft(), 'Пройдите обучение', `${lsAll()} ${pl(lsAll(), 'короткий урок', 'коротких урока', 'коротких уроков')}, на каждый пара минут`, '#/learn']] : []), [all('ob').some((o) => o.own === s.id), 'Добавьте свой первый объект', 'Вставьте текст объявления, поля заполнятся сами', '#/edit/new']], left = L.filter((x) => !x[0]).length;
  return left ? sec('Первые шаги', stepUl(L), '<button class="lk" type="button" data-a="hidemy">Скрыть</button>', 'first') : '';
}
ACT.hidemy = (b) => { LS.set('steps_' + A.me.id, 1); b.dispatchEvent(new CustomEvent('repaint', { bubbles: true })); };
function steps() { // первые шаги руководителя
  if (!boss()) return mySteps(); if (A.opt.steps) return ''; const NP = all('ob').filter((x) => x.st === 'on' && !x.price), o = NP[0], dr = all('ob').find((x) => x.st === 'draft' && (x.ph || []).length && !x.area && !x.land);
  const L = [
    ...(DEMO ? [] : [[installed(), 'Поставьте CRM на экран телефона', 'Будет открываться как приложение', 'install']]),
    ...(DEMO ? [] : [[pushOn(), 'Включите уведомления', 'Новая заявка придёт сразу на телефон', '#/push']]),
    [!o, NP.length > 1 ? 'Укажите цены' : 'Укажите цену', o ? (NP.length > 1 ? `${NP.length} ${pl(NP.length, 'объект', 'объекта', 'объектов')}` : oShort(o)) + ' на сайте с подписью «Цена по запросу»' : 'Цены указаны', o ? (NP.length > 1 ? 'noprice' : '#/edit/' + o.id) : '#/objects'],
    ...(dr ? [[0, 'Допишите черновик', `${oShort(dr)}: фото есть, описания нет`, '#/edit/' + dr.id]] : []),
    [all('st').length > 1, 'Добавьте сотрудников', 'У каждого будет свой вход', '#/team'],
    [LS.get('sitecheck', 0), 'Проверьте сайт', 'Цвет, логотип, заголовок, телефон, часы', '#/site'],
  ], left = L.filter((x) => !x[0]).length;
  return sec('Первые шаги', stepUl(L), `<button class="lk" type="button" data-a="hidesteps">${left ? 'Скрыть' : 'Готово'}</button>`, 'first');
}
ACT.hidesteps = () => act(() => op({ op: 'opt', d: { steps: 1 } }));

// один клиент записан дважды: показываем каждую пару один раз
const doubles = () => { const seen = new Set(), L = []; all('ld').filter((l) => dbl(l).length && (boss() || l.own === A.me.id)).sort((a, b) => b.ts - a.ts).forEach((l) => { if (seen.has(l.id)) return; [l, ...dbl(l)].forEach((x) => seen.add(x.id)); L.push(l); }); return L; };
export function today() {
  const nw = mineNew(), T = all('tk').filter((t) => !t.done && t.d <= A.today).sort(byTime), my = T.filter((t) => t.own === A.me.id), rest = boss() ? T.filter((t) => t.own !== A.me.id) : [], done = all('tk').filter((t) => t.done && t.own === A.me.id && t.dts && t.dts > Date.now() - 12 * 36e5 && t.d === A.today);
  const ask1 = all('ld').filter((l) => l.ask && l.ask.d >= A.today && OPEN.includes(l.st) && l.st !== 'new' && (boss() || l.own === A.me.id)), chk = wide() ? all('ob').filter((o) => o.st === 'check') : [], fresh = boss() ? all('ob').filter((o) => o.by && o.by !== A.me.id && o.st !== 'check' && Date.now() - o.ts < 7 * 864e5).sort((a, b) => b.ts - a.ts) : [], pe = due(), q = quiet(), of = offers(), rn = boss() ? rvNew() : [], aq = askList(), lk = liked(), dd = doubles(), tm = all('tk').filter((t) => !t.done && t.own === A.me.id && t.d === addD(A.today, 1)).sort(byTime);
  const h = +hm().slice(0, 2), hi = h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
  return {
    t: 'Сегодня',
    h: `<div class="hi"><div><p>${cap(DW[0][dow(A.today) - 1])}, ${dl(A.today)}</p><h2>${hi}, ${esc(A.me.n)}</h2></div><div class="qa"><button type="button" data-a="newlead" data-t="buy">${ic('user')}Покупатель</button><a href="#/edit/new">${ic('build')}Объект</a><button type="button" data-a="plan" data-d="${A.today}">${ic('cal')}Показ</button><button type="button" data-a="dealnew">${ic('key')}Закрыть сделку</button><button type="button" data-a="pack">${ic('send')}Подборка</button></div></div>${moneyLine()}
<div class="two">
<div class="col">${lawNote()}${late() ? weekly() : ''}${nw.length ? '' : steps()}
${sec(nw.length ? `Новые заявки <i>${nw.length}</i>` : 'Новые заявки', nw.length ? nw.slice(0, 12).map((l) => leadRow(l, { pill: false })).join('') : empty('Новых заявок нет', 'Когда человек оставит заявку на сайте, она появится здесь.'), nw.length > 12 ? '<a class="lk" href="#/leads">Все</a>' : '')}
${ask1.length ? sec('Просят показ', ask1.map((l) => leadRow(l)).join('')) : ''}
${sec('План на сегодня', my.length || done.length ? my.map((t) => taskRow(t, { day: t.d !== A.today })).join('') + done.map((t) => taskRow(t, { day: false })).join('') : empty('На сегодня ничего не записано', '', `<button class="bt sm li" type="button" data-a="plan" data-d="${A.today}">Записать показ или звонок</button>`), '<a class="lk" href="#/calendar">Планер</a>')}
${late() ? '' : weekly()}
${tm.length ? sec('Завтра', tm.map((t) => taskRow(t, { day: false })).join('')) : ''}</div>
<div class="col">${nw.length ? steps() : ''}
${rn.length ? sec(`Новые отзывы <i>${rn.length}</i>`, rn.slice(0, 3).map(rvCard).join(''), rn.length > 3 ? '<a class="lk" href="#/reviews">Все</a>' : '') : ''}
${lk.length ? sec(`Понравилось из подборки <i>${lk.length}</i>`, lk.slice(0, 6).map(({ l, O }) => `<div class="mt1"><a href="#/lead/${l.id}"><b>${esc(who(l))}</b><small>${esc(O.map(oShort).join('; '))}</small></a><button class="bt sm" type="button" data-a="plan" data-t="show" data-ld="${l.id}" data-ob="${O[0].id}">Показ</button></div>`).join('')) : ''}
${of.length ? sec(`Есть что предложить <i>${of.length}</i>`, of.slice(0, 6).map((x) => `<div class="mt1"><a href="#/lead/${x.l.id}"><b>${esc(who(x.l))}</b><small>${esc(x.x)}</small></a><a class="bt sm li" href="#/lead/${x.l.id}">Открыть</a></div>`).join('')) : ''}
${dd.length ? sec(`Повторы заявок <i>${dd.length}</i>`, dd.slice(0, 6).map((l) => { const w = dbl(l).find((x) => A.ld[x.id] && (wide() || x.own === A.me.id)); return `<div class="mt1"><a href="#/lead/${l.id}"><b>${esc(who(l))}</b><small>${[l, ...dbl(l)].map((x) => `№ ${x.no}, ${x.own ? esc(nameOf(x.own)) : 'никто не взял'}`).join('. ')}</small></a>${w ? `<button class="bt sm li" type="button" data-a="join" data-id="${l.id}" data-with="${w.id}">Объединить</button>` : ''}</div>`; }).join('')) : ''}
${chk.length ? sec(`Ждут вашей проверки <i>${chk.length}</i>`, chk.map((o) => objRow(o, { pill: false })).join('')) : ''}
${fresh.length ? sec(`Добавили сотрудники <i>${fresh.length}</i>`, fresh.slice(0, 6).map((o) => objRow(o, { more: `${esc(nameOf(o.by))}, ${agoL(o.ts)}` })).join(''), fresh.length > 6 ? '<a class="lk" href="#/objects">Все</a>' : '') : ''}
${rest.length ? sec('У сотрудников сегодня', rest.map((t) => taskRow(t, { day: t.d !== A.today })).join('')) : ''}
${q.length ? sec('Давно не связывались', `<p class="sub">Больше трёх дней тишины, и дальше ничего не запланировано.</p>` + q.slice(0, 6).map((l) => leadRow(l)).join(''), q.length > 6 ? `<a class="lk" href="#/leads">Ещё ${q.length - 6}</a>` : '') : ''}
${aq.length ? sec('Попросите отзыв', aq.slice(0, 4).map((l) => `<div class="mt1"><a href="#/lead/${l.id}"><b>${esc(who(l))}</b><small>Сделка закрыта ${agoL(l.cts)}</small></a>${askBtn(l)}</div>`).join('')) : ''}
${pe.length ? sec('Пауза закончилась', pe.slice(0, 8).map((o) => `<div class="cf">${objRow(o, { pill: false, more: o.why ? esc(o.why) : '' })}<p><button class="bt sm" type="button" data-a="ostat" data-id="${o.id}" data-st="on">Вернуть на сайт</button><button class="bt sm li" type="button" data-a="away" data-id="${o.id}" data-st="pause">Продлить</button></p></div>`).join('')) : ''}</div></div>`,
  };
}
