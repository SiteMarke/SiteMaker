// CRM: комментарии к объектам, пауза и архив, актуализация раз в неделю.
import { A, $, $$, ic, esc, NB, nf, pl, all, boss, wide, man, team, nameOf, c, op, set, act, toast, sheet, go, ask, inp, chips, er, phf, dl, dow, addD, cap, stamp, OST, oShort, onSite, isRent, stale, inUse, waTo, monday } from './core.mjs';
import { ACT, sec, empty, objRow } from './parts.mjs';

const mine = (o) => wide() || o.own === A.me.id, re = (b) => b.dispatchEvent(new CustomEvent('repaint', { bubbles: true }));

/* ---------- лента объекта: комментарии, проверки, цена, где стоит ---------- */
const HX = {
  made: () => 'Добавили объект', note: (x) => esc(x), ok: (x) => `Проверили: актуален${x ? '. ' + esc(x) : ''}`, own: (x) => `Передали: ${esc(nameOf(x))}`,
  st: (x, o) => { const [, k, w] = x.match(/^(\w*):?\s*([^]*)$/); return `${{ draft: 'Убрали в черновики', check: 'Отправили на проверку', on: 'Выложили на сайт', dep: 'Внесён задаток', sold: isRent(o) ? 'Сдано' : 'Продано', pause: 'Поставили на паузу', off: 'Убрали в архив' }[k] || esc(k)}${w ? (k === 'pause' && w.startsWith('до ') ? ' ' : '. ') + esc(w) : ''}`; },
  price: (x) => { const [a, b] = x.split('>').map(Number); return !a ? `Поставили цену ${nf(b)}${NB}₸` : !b ? 'Убрали цену' : `Цена: было ${nf(a)}, стало ${nf(b)}${NB}₸`; },
}, HI = { made: 'plus', note: 'note', ok: 'check', own: 'people', st: 'r', price: 'money' };
const line = (o, h) => `<li class="h-${h.k}">${ic(HI[h.k] || 'note')}<div><p>${(HX[h.k] || esc)(h.x || '', o)}</p><small>${esc(nameOf(h.by))}, ${stamp(h.t)}${h.k === 'note' && (h.by === A.me.id || boss()) ? ` <button class="lk" type="button" data-a="cmdel" data-id="${o.id}" data-t="${h.t}">Удалить</button>` : ''}</small></div></li>`;
export const notes = (o) => (o.h || []).filter((h) => h.x && (h.k === 'note' || h.k === 'ok')), lastNote = (o) => { const h = notes(o).pop(); return h ? `«${esc(h.x.length > 140 ? h.x.slice(0, 140) + '…' : h.x)}», ${esc(h.by === A.me.id ? 'вы' : nameOf(h.by))}` : ''; };
export function feed(o) {
  const L = [...(o.h || [])].reverse(), n = notes(o).length;
  return sec(`Комментарии${n ? ` <i>${n}</i>` : ''}`, `<form class="nt" data-cm="${o.id}"><textarea name="x" rows="1" maxlength="800" placeholder="Что нового по объекту" aria-label="Комментарий к объекту"></textarea><button class="bt sm" type="submit">Записать</button></form><p class="hn cmh">Видят все сотрудники, на сайте этого нет.</p>${L.length ? `<ol class="hs">${L.slice(0, 5).map((h) => line(o, h)).join('')}</ol>${L.length > 5 ? `<details class="dt"><summary>Раньше: ${L.length - 5}</summary><ol class="hs">${L.slice(5).map((h) => line(o, h)).join('')}</ol></details>` : ''}` : ''}`, '', 'hist');
}
ACT.cmdel = (b) => ask('Удалить комментарий?', 'Он пропадёт у всех.', 'Удалить').then((y) => { if (y) act(() => op({ op: 'unev', c: 'ob', id: b.dataset.id, t: +b.dataset.t }), 'Удалили'); });
document.addEventListener('input', (e) => { const t = e.target; if (t.matches('[data-cm] textarea')) { t.style.height = 'auto'; t.style.height = Math.min(220, t.scrollHeight + 3) + 'px'; } });
document.addEventListener('submit', (e) => {
  const f = e.target, id = f.dataset && (f.dataset.cm || f.dataset.ok); if (!id) return; e.preventDefault(); const i = f.elements.x, x = i.value.trim(), ok = !!f.dataset.ok; if (!ok && !x) { i.focus(); return; } i.blur(); i.value = '';
  act(() => (ok ? op({ op: 'set', c: 'ob', id, d: {}, ok: 1, x }) : op({ op: 'ev', c: 'ob', id, x })), ok ? 'Отметили: актуален' : 'Записали').then((r) => { if (!r) { const q = $(`[data-${ok ? 'ok' : 'cm'}="${id}"] [name=x]`); if (q) q.value = x; } });
});

/* ---------- пауза и архив ---------- */
const WHY = { pause: ['Хозяин уехал', 'Хозяин думает', 'Идёт ремонт', 'Нет документов', 'Другое'], off: ['Хозяин передумал', 'Продали без нас', 'Не дозвониться', 'Не сошлись в цене', 'Другое'] };
function away(o, st) { // убрать с сайта: на время или в архив. Объект и вся его история остаются в CRM
  const p = st === 'pause', rent = o.deal !== 'sale', Q = [['7', 'Неделя'], ['14', 'Две недели'], ['30', 'Месяц'], ['', 'Пока не верну']];
  sheet(p ? 'Поставить на паузу' : 'Убрать в архив', `<form class="fm" novalidate><p class="tx">${p ? 'Объект уйдёт с сайта, но останется у вас. Вернёте одной кнопкой.' : 'Объект уйдёт с сайта и из списка. Фото, описание и история сохранятся, вернуть можно в любой момент.'}</p>${p ? `<fieldset><legend>На сколько</legend>${chips('q', Q, '14')}</fieldset><div data-if="d">${inp('До какого дня', 'till', addD(A.today, 14), `type="date" min="${addD(A.today, 1)}"`)}</div>` : ''}<fieldset><legend>Почему</legend>${chips('why', WHY[st].map((x) => [x, rent ? x.replace('Продали', 'Сдали') : x]), o.st === st ? o.why : '')}</fieldset>${inp('Комментарий', 'x', '', 'maxlength="300" autocomplete="off" placeholder="Необязательно"')}${er}<button class="bt go" type="submit">${p ? 'Поставить на паузу' : 'Убрать в архив'}</button></form>`, {
    open: (d) => { const f = $('form', d); if (p) f.addEventListener('change', (e) => { if (e.target.name === 'q') { f.till.value = e.target.value ? addD(A.today, +e.target.value) : ''; $('[data-if=d]', d).hidden = !e.target.value; } if (e.target.name === 'till') $$('[name=q]', f).forEach((r) => { r.checked = !!r.value && addD(A.today, +r.value) === f.till.value; }); }); },
    submit: async (v) => { if (p && v.till && v.till <= A.today) throw new Error('Выберите день позже сегодняшнего'); await op({ op: 'set', c: 'ob', id: String(o.id), d: { st, why: v.why === 'Другое' ? '' : v.why || '', till: p ? v.till : '' }, x: v.x }); toast(p ? 'Объект на паузе' : 'Объект в архиве'); },
  });
}
ACT.away = (b) => away(A.ob[b.dataset.id], b.dataset.st);
export function place(o) { // где сейчас объект и что с ним можно сделать
  const back = `<button class="bt" type="button" data-a="ostat" data-id="${o.id}" data-st="on">Вернуть на сайт</button>`, why = o.why ? esc(o.why) + '. ' : '', due = o.till && o.till <= A.today;
  if (o.st === 'pause') return `<div class="ak"><p><b>${due ? 'Пауза закончилась' : `На паузе${o.till ? ' до ' + dl(o.till) : ''}`}</b>${why}${due ? 'Спросите хозяина и верните объект на сайт.' : 'На сайте объекта не видно.'}</p><p class="bts">${back}<button class="bt li" type="button" data-a="away" data-id="${o.id}" data-st="pause">${o.till ? 'Продлить' : 'Поставить срок'}</button><button class="bt li" type="button" data-a="away" data-id="${o.id}" data-st="off">В архив</button></p></div>`;
  if (o.st === 'off') return `<div class="ak off1"><p><b>В архиве</b>${why}На сайте объекта не видно, всё остальное сохранено.</p><p class="bts">${back}</p></div>`;
  return `${o.st === 'sold' && isRent(o) ? `<div class="ak off1"><p><b>Сдано</b>Когда жильцы съедут, верните на сайт одной кнопкой: фото и описание сохранились.</p><p class="bts">${back}</p></div>` : ''}${stale(o) ? `<div class="ak"><p><b>Проверьте на этой неделе</b>Спросите хозяина: ещё ${o.deal === 'sale' ? 'продаётся' : 'сдаётся'}, цена та же?</p>${okForm(o)}</div>` : ''}<div class="riv os" role="group" aria-label="Где объект">${['draft', 'on', 'dep', 'sold'].map((s) => `<button type="button" data-a="ostat" data-id="${o.id}" data-st="${s}" aria-pressed="${s === o.st}">${s === 'sold' && o.deal !== 'sale' ? 'Сдано' : OST[s]}</button>`).join('')}</div>${o.st === 'sold' ? '' : `<p class="dl1"><button class="bt sm li" type="button" data-a="away" data-id="${o.id}" data-st="pause">Приостановить</button><button class="lk mut" type="button" data-a="away" data-id="${o.id}" data-st="off">Убрать в архив</button></p>`}`;
}

/* ---------- актуализация ---------- */
const okForm = (o) => `<form class="okf" data-ok="${o.id}" novalidate><input name="x" maxlength="800" autocomplete="off" enterkeyhint="done" placeholder="Что сказал хозяин" aria-label="Комментарий"><button class="bt sm" type="submit">Актуален</button></form>`;
export const checks = (id) => { const L = all('ob').filter((o) => o.own === id && inUse(o)), W = L.filter(stale).sort((a, b) => (a.cts || a.ts) - (b.cts || b.ts)); return { all: L.length, left: W.length, done: L.length - W.length, W, Y: L.filter((o) => !stale(o)).sort((a, b) => (b.cts || 0) - (a.cts || 0)) }; };
const bar = (q) => `<i class="pb1" style="--p:${q.all ? Math.round((q.done / q.all) * 100) : 100}%"></i>`;
const nudge = (s, n) => waTo(s.ph, `${s.n}, проверьте, пожалуйста, объекты в CRM: на этой неделе не отмечено ${n}. «Ещё», «Актуализация».`);
export const crew1 = () => team().filter((s) => s.id !== A.me.id).map((s) => ({ s, q: checks(s.id) })).filter((x) => x.q.all);
const crewUl = (L) => L.map(({ s, q }) => `<div class="mt1"><a href="#/actual/${s.id}"><b>${esc(nameOf(s.id))}</b><small>${q.left ? `Проверено ${q.done} из ${q.all}` : `Все объекты проверены: ${q.all}`}</small>${bar(q)}</a>${q.left && s.ph ? `<a class="bt sm wa" target="_blank" rel="noopener" href="${nudge(s, q.left)}">${ic('wa')}Напомнить</a>` : ''}</div>`).join('');
export const due = () => all('ob').filter((o) => o.st === 'pause' && o.till && o.till <= A.today && (boss() || o.own === A.me.id));
export function weekly() { // блок для экрана «Сегодня»
  const q = checks(A.me.id), L = wide() ? crew1().filter((x) => x.q.left) : []; if (!q.left && !L.length) return '';
  return sec('Актуализация', `${q.left ? `<p class="sub">Раз в неделю спросите хозяев: ещё продаётся, цена та же?</p><p class="bts"><a class="bt sm" href="#/actual">${ic('check')}Проверить ${q.left} ${pl(q.left, 'объект', 'объекта', 'объектов')}</a></p>` : ''}${L.length ? crewUl(L) : ''}`, '<a class="lk" href="#/actual">Открыть</a>');
}
export function actual(id) {
  const who1 = wide() && id && man(id) ? id : A.me.id, me = who1 === A.me.id, q = checks(who1), L = wide() && me ? crew1() : [], D = all('ob').filter((o) => o.own === who1 && o.st === 'draft' && Date.now() - o.ts > 3 * 864e5), end = dl(addD(A.today, 7 - dow(A.today)));
  const row = (o) => `<article class="act1">${objRow(o, { pill: o.st !== 'on' })}<p class="sub">Проверяли ${stamp(o.cts || o.pts || o.ts)}${lastNote(o) ? `. ${lastNote(o)}` : ''}</p>${mine(o) ? `${okForm(o)}<p class="acts">${o.pv && o.pv.op ? `<a class="lk" href="tel:+${o.pv.op}">Позвонить хозяину${o.pv.on ? `: ${esc(o.pv.on)}` : ''}</a>` : ''}<button class="lk" type="button" data-a="chob" data-id="${o.id}">Что-то изменилось</button></p>` : ''}</article>`;
  return {
    t: me ? 'Актуализация' : nameOf(who1), back: me ? '#/objects' : '#/actual',
    h: `<div class="two"><div class="col"><div class="act0"><p class="sub">Каждую неделю объекты проверяют заново: звонят хозяину и отмечают, что ещё продаётся и цена та же. Неделя до ${end}.</p>${q.all ? `<p class="big">${q.left ? `${q.done} из ${q.all}` : 'Всё проверено'}</p>${bar(q)}` : ''}</div>${L.length ? sec('Сотрудники', crewUl(L)) : ''}
${q.all ? (q.W.length ? sec(`${L.length ? 'Мои объекты' : 'Проверить'} <i>${q.W.length}</i>`, q.W.map(row).join('')) : `<p class="note ok gap1">На этой неделе ${me ? 'ваши объекты' : 'объекты'} проверены: ${q.all}. В понедельник список начнётся заново.</p>`) : empty(me ? 'У вас нет объектов на сайте' : 'Объектов на сайте нет', me ? 'Когда выложите объект, он появится в этом списке.' : '')}
${D.length ? sec(`Не выложены <i>${D.length}</i>`, '<p class="sub">Черновики старше трёх дней. Допишите и выложите или удалите.</p>' + D.map((o) => objRow(o)).join('')) : ''}</div>
<div class="col">${q.Y.length ? sec(`Проверены <i>${q.Y.length}</i>`, q.Y.slice(0, 40).map((o) => objRow(o, { pill: o.st !== 'on', more: `${stamp(o.cts || o.pts || o.ts)}${lastNote(o) ? `. ${lastNote(o)}` : ''}` })).join('')) : ''}</div></div>`,
  };
}
ACT.chob = (b) => { const o = A.ob[b.dataset.id], a = (k, i, t, x, d = '') => `<button type="button" data-v="${k}"${d}>${ic(i)}<span><b>${t}</b><small>${x}</small></span></button>`; sheet('Что изменилось', `<div class="al">${a('price', 'money', 'Цена', o.price ? 'Сейчас ' + c.price(o) : 'Сейчас не указана')}${a('sold', 'key', o.deal === 'sale' ? 'Продали' : 'Сдали', 'Закрыть сделку')}${a('pause', 'cal', 'Приостановить', 'Убрать с сайта на время')}${a('off', 'inbox', 'В архив', isRent(o) ? 'Больше не сдаётся или сдали без нас' : 'Больше не продаётся или продали без нас')}${a('edit', 'edit', 'Описание или фото', 'Открыть карточку')}</div>`, { pick: (v, close) => { const at = { dataset: { id: String(o.id), ob: String(o.id) } }; if (v === 'edit') return go('#/edit/' + o.id); close(); setTimeout(() => (v === 'price' ? ACT.price(at) : v === 'sold' ? ACT.dealnew(at) : away(o, v)), 60); } }); };
