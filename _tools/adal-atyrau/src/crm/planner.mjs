// CRM: планер. День: дела строкой и по времени, заметка. Неделя. Месяц и цели, которые считаются сами.
import { A, $, $$, ic, esc, NB, nf, dg, pl, all, boss, wide, man, team, nameOf, LS, op, set, act, toast, sheet, inp, er, cash, dl, dow, dayOf, addD, monN, DS, DW, cap, when } from './core.mjs';
import { ACT, TK, sec, empty, taskRow, isShown } from './parts.mjs';
import { isDeal } from './deals.mjs';
import { say } from './say.mjs';
import { checks } from './actual.mjs';

const F = { d: '', own: null, v: LS.get('plan', 'day') }, V = [['day', 'День'], ['week', 'Неделя'], ['month', 'Месяц']];
const re = (b) => b.dispatchEvent(new CustomEvent('repaint', { bubbles: true })), own = () => (!wide() ? A.me.id : F.own === null || (F.own && !man(F.own)) ? A.me.id : F.own); // '' это все сотрудники
const mon = (d) => addD(d, 1 - dow(d)), addM = (m, n) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7), lastD = (m) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate();

/* ---------- праздники Казахстана: постоянные даты и переносы 2027 года ---------- */
const HOL = { '01-01': 'Новый год', '01-02': 'Новый год', '01-07': 'Рождество', '03-08': '8 Марта', '03-15': 'День Конституции', '03-21': 'Наурыз', '03-22': 'Наурыз', '03-23': 'Наурыз', '05-01': 'День единства', '05-07': 'День защитника Отечества', '05-09': 'День Победы', '07-06': 'День столицы', '10-25': 'День Республики', '12-16': 'День Независимости' };
const OFF = { '2027-01-04': 'Выходной за 2 января', '2027-03-24': 'Выходной за 21 марта', '2027-05-03': 'Выходной за 1 мая', '2027-05-10': 'Выходной за 9 мая' }, hol = (d) => (d > '2026-12-31' && HOL[d.slice(5)]) || OFF[d] || '';

/* ---------- дела на день: записанные и те, что повторяются ---------- */
const tasks = () => { const o = own(); return all('tk').filter((t) => !o || t.own === o); };
const again = (t, d) => !t.done && t.rep && d > t.d && d > A.today && (t.rep === 'day' || (t.rep === 'wd' && dow(d) < 6) || (t.rep === 'week' && dow(d) === dow(t.d)) || (t.rep === 'month' && +d.slice(8) === Math.min(t.rd || +t.d.slice(8), lastD(d.slice(0, 7)))));
const order = (a, b) => (a.tm ? 0 : 1) - (b.tm ? 0 : 1) || (a.tm || '').localeCompare(b.tm || '') || (a.done || 0) - (b.done || 0) || (b.hot || 0) - (a.hot || 0) || a.ts - b.ts;
const on = (T, d) => [...T.filter((t) => t.d === d), ...T.filter((t) => again(t, d)).map((t) => ({ ...t, v: 1 }))].sort(order);
const left = (L) => L.filter((t) => !t.done).length, title = (d) => `${['сегодня', 'завтра', 'вчера'].includes(when(d)) ? cap(when(d)) : cap(DW[0][dow(d) - 1])}, ${dl(d)}`;

/* ---------- день ---------- */
function strip(d) { // неделя полоской: сколько дел в каждый день
  const W = mon(d), T = tasks(); return [0, 1, 2, 3, 4, 5, 6].map((i) => { const q = addD(W, i), n = left(on(T, q)); return `<button type="button" data-a="day" data-d="${q}" aria-pressed="${q === d}" class="${q === A.today ? 'now' : ''}${hol(q) || i > 4 ? ' hol' : ''}" aria-label="${dl(q)}${n ? `, ${n} ${pl(n, 'дело', 'дела', 'дел')}` : ''}"><small>${DS[0][i]}</small><b>${+q.slice(8)}</b><i>${n || ''}</i></button>`; }).join('');
}
function list(d) {
  const L = on(tasks(), d), T = L.filter((t) => t.tm), N = L.filter((t) => !t.tm), row = (t) => taskRow(t, { day: false }), k = L.length - left(L);
  return `<header class="plt"><h2>${L.length ? `${L.length} ${pl(L.length, 'дело', 'дела', 'дел')}` : 'Дела'}</h2>${k ? `<span class="sub">сделано ${k} из ${L.length}</span>` : ''}</header>${L.length ? `${T.map(row).join('')}${T.length && N.length ? '<h3 class="plh">Без времени</h3>' : ''}${N.map(row).join('')}` : empty('Пока ничего не записано', 'Напишите дело в строке выше и нажмите плюс. День и время можно сразу: «завтра в 10 забрать ключи».')}`;
}
function late() {
  const L = tasks().filter((t) => !t.done && t.d < A.today).sort((a, b) => a.d.localeCompare(b.d) || order(a, b)), M = L.filter((t) => t.t !== 'show'); if (!L.length) return '';
  return `<div class="over1"><p><b>Не сделано раньше: ${L.length}</b></p>${L.slice(-8).map((t) => taskRow(t)).join('')}${M.length ? `<p class="bts"><button class="bt sm" type="button" data-a="latego">Перенести на сегодня</button></p>` : ''}${M.length < L.length ? '<p class="hn">Прошедшие показы отметьте кружком и запишите, как прошло.</p>' : ''}</div>`;
}
function day() {
  const d = F.d, o = own(), me = o === A.me.id, m = d.slice(0, 7), g = A.gl[`${o || 'all'}_${m}`];
  return `<div class="wkd" role="group" aria-label="День">${strip(d)}</div>
<div class="two pld"><div class="col">${d === A.today ? late() : ''}${d === A.today && me && checks(A.me.id).left ? `<p class="note acn${checks(A.me.id).late ? ' rd' : ''}">${checks(A.me.id).late ? `<b>Просрочена актуализация: ${checks(A.me.id).late}</b>` : `Актуализация до воскресенья: ${checks(A.me.id).soon}`}. <a class="lk" href="#/actual">Открыть</a></p>` : ''}<form class="qad" novalidate><input name="x" maxlength="300" autocomplete="off" enterkeyhint="done" aria-label="Новое дело" placeholder="${me || !o ? 'Что сделать?' : esc(`Дело для сотрудника: ${nameOf(o)}`)}"><button class="bt" type="submit" aria-label="Добавить дело">${ic('plus')}</button></form><p class="qat"><button class="bt sm li" type="button" data-a="plan" data-t="show" data-d="${d}" data-own="${o}">${ic('cal')}Показ</button><button class="bt sm li" type="button" data-a="plan" data-t="call" data-d="${d}" data-own="${o}">${ic('phone')}Звонок клиенту</button></p><div id="pl">${list(d)}</div></div>
<div class="col">${me ? `<section class="sc nts"><header><h2>Заметка дня</h2><span class="sub" data-ns role="status"></span></header><textarea class="dn" rows="6" maxlength="6000" aria-label="Заметка дня" placeholder="Мысли, договорённости, итоги дня">${esc(draft(d) ?? (A.nt[`${A.me.id}_${d}`] || {}).x ?? '')}</textarea><p class="hn">Сохраняется сама. Видите только вы.</p></section>` : ''}${g ? goals(o || 'all', m) : ''}</div></div>`;
}

/* ---------- неделя ---------- */
const week = () => { const W = mon(F.d), T = tasks(); return `<div class="wkg">${[0, 1, 2, 3, 4, 5, 6].map((i) => { const d = addD(W, i), L = on(T, d); return `<section class="${d === A.today ? 'now' : d < A.today ? 'was' : ''}${hol(d) ? ' hol' : ''}"><header><button type="button" data-a="day" data-d="${d}"><b>${cap(DS[0][i])}</b> <span>${dl(d)}</span>${hol(d) ? `<small>${hol(d)}</small>` : ''}</button><button class="ib" type="button" data-a="plan" data-t="other" data-d="${d}" data-own="${own()}" aria-label="Записать на ${dl(d)}">${ic('plus')}</button></header>${L.map((t) => taskRow(t, { day: false })).join('')}</section>`; }).join('')}</div>`; };

/* ---------- месяц ---------- */
const tiny = (t) => { const l = t.ld && A.ld[t.ld]; return `${t.tm ? t.tm + ' ' : ''}${t.t === 'show' ? (l && l.n) || 'Показ' : t.x || TK[t.t]}`; };
function month() {
  const m = F.d.slice(0, 7), T = tasks(), n = lastD(m), from = mon(m + '-01'), k = Math.ceil((dow(m + '-01') - 1 + n) / 7) * 7, o = own();
  return `<div class="two plm"><div class="col"><div class="mgh" aria-hidden="true">${DS[0].map((x) => `<span>${cap(x)}</span>`).join('')}</div><div class="mgd">${Array.from({ length: k }, (_, i) => { const d = addD(from, i), L = on(T, d), q = left(L), h = hol(d); return `<button type="button" data-a="day" data-d="${d}" class="${[d === A.today && 'now', d.slice(0, 7) !== m && 'out', (h || dow(d) > 5) && 'hol', L.some((t) => !t.done && t.t === 'show') && 'shw'].filter(Boolean).join(' ')}" aria-label="${dl(d)}${h ? ', ' + h : ''}${q ? `, ${q} ${pl(q, 'дело', 'дела', 'дел')}` : ''}"><b>${+d.slice(8)}</b><i class="n">${q || ''}</i>${h ? `<small>${h}</small>` : ''}${L.slice(0, 3).map((t) => `<i class="k k-${t.t}${t.done ? ' ok' : ''}">${esc(tiny(t))}</i>`).join('')}${L.length > 3 ? `<i class="k">ещё ${L.length - 3}</i>` : ''}</button>`; }).join('')}</div><p class="hn">Нажмите на день, чтобы открыть его. Тёмный кружок: в этот день есть показ.</p></div><div class="col">${goals(o || 'all', m)}${boss() && !o ? crew(m) : ''}</div></div>`;
}

/* ---------- цели на месяц: считаются по сделкам, показам и звонкам ---------- */
const GOALS = [['deals', 'Сделки'], ['com', 'Комиссия'], ['shows', 'Показы'], ['calls', 'Звонки'], ['leads', 'Новые клиенты'], ['obs', 'Новые объекты']];
const fmt = (k, v) => (k === 'com' ? (v >= 1e6 ? String(Math.round(v / 1e4) / 100).replace('.', ',') + NB + 'млн' : nf(v)) + NB + '₸' : nf(v));
export function facts(o, m) {
  const mine = (x) => o === 'all' || x.own === o, I = (t) => t && dayOf(t).slice(0, 7) === m, W = all('ld').filter((l) => isDeal(l) && mine(l) && I(l.cts)), C = new Set(); // звонок одному клиенту в один день считаем один раз
  all('ld').forEach((l) => (l.h || []).forEach((h) => { if (h.k === 'call' && I(h.t) && (o === 'all' || h.by === o)) C.add(l.id + dayOf(h.t)); })); all('tk').forEach((t) => { if (t.t === 'call' && t.done && I(t.dts) && mine(t)) C.add((t.ld || t.id) + dayOf(t.dts)); });
  return { deals: W.length, com: W.reduce((s, l) => s + (l.com || 0), 0), shows: all('tk').filter((t) => isShown(t) && mine(t) && t.d.slice(0, 7) === m).length, calls: C.size, leads: all('ld').filter((l) => mine(l) && I(l.ts)).length, obs: all('ob').filter((x) => mine(x) && x.st !== 'draft' && I(x.ts)).length };
}
function goals(o, m) {
  const g = A.gl[`${o}_${m}`], f = facts(o, m), now = m === A.today.slice(0, 7), t = Math.round((+A.today.slice(8) / lastD(m)) * 100), can = wide() || !g || g.by === A.me.id, nm = monN(m).toLowerCase(), L = GOALS.filter(([k]) => !g || g[k]);
  return sec(`Цели${o === 'all' ? ' центра' : ''} на ${nm}`, `${g ? '' : `<p class="sub">Поставьте, сколько сделок, показов и звонков нужно за месяц. Что уже сделано, CRM считает сама.</p>`}<ul class="gls">${L.map(([k, x]) => { const p = g ? Math.min(100, Math.round((f[k] / g[k]) * 100)) : 0; return `<li${p >= 100 ? ' class="ok"' : ''}><span>${x}</span><b>${fmt(k, f[k])}${g ? ` <small>из ${fmt(k, g[k])}</small>` : ''}</b>${g ? `<i style="--p:${p}%">${now && p < 100 ? `<u style="left:${t}%"></u>` : ''}</i>` : ''}</li>`; }).join('')}</ul>${g && now ? '<p class="hn">Черта показывает, сколько нужно к сегодняшнему дню.</p>' : ''}${g && !can ? '<p class="hn">Цели поставил руководитель.</p>' : ''}${g ? '' : `<p class="bts"><button class="bt" type="button" data-a="goals" data-own="${o}" data-m="${m}">Поставить цели</button></p>`}`, g && can ? `<button class="lk" type="button" data-a="goals" data-own="${o}" data-m="${m}">Изменить</button>` : '', 'glb');
}
const crew = (m) => sec('Цели сотрудников', team().map((s) => { const g = A.gl[`${s.id}_${m}`], f = facts(s.id, m), L = g ? GOALS.filter(([k]) => g[k]).map(([k, x]) => `${x.toLowerCase()} ${fmt(k, f[k])} из ${fmt(k, g[k])}`) : []; return `<div class="mt1"><p><b>${esc(s.id === A.me.id ? 'Мои' : nameOf(s.id))}</b><small>${L.length ? cap(L.join(', ')) : 'Пока не поставлены'}</small></p><button class="bt sm li" type="button" data-a="goals" data-own="${s.id}" data-m="${m}">${g ? 'Изменить' : 'Поставить'}</button></div>`; }).join(''));
ACT.goals = (b) => {
  const o = b.dataset.own || A.me.id, m = b.dataset.m, g = A.gl[`${o}_${m}`], p = A.gl[`${o}_${addM(m, -1)}`], f = facts(o, addM(m, -1)), val = (x, k) => (x && x[k] ? nf(x[k]) : ''), hint = (k) => (f[k] ? `В прошлом месяце ${fmt(k, f[k])}` : k === 'com' ? 'Например, 1,5 млн' : ''), nm = monN(m).toLowerCase();
  sheet(`Цели на ${nm}`, `<form class="fm" novalidate><p class="sub">${o === 'all' ? 'Для всего центра. ' : o === A.me.id ? '' : esc(nameOf(o)) + '. '}Заполните то, что важно, остальное оставьте пустым.</p>${GOALS.map(([k, x]) => inp(k === 'com' ? 'Комиссия, ₸' : x, k, val(g, k), `maxlength="16" autocomplete="off" placeholder="${hint(k)}" ${k === 'com' ? 'inputmode="decimal" data-cash' : 'inputmode="numeric"'}`)).join('')}${er}<button class="bt go" type="submit">Сохранить цели</button>${p && !g ? '<p class="bts"><button class="bt li sm" type="button" data-v="prev">Взять из прошлого месяца</button></p>' : ''}${g ? '<p class="bts"><button class="bt li sm red" type="button" data-v="del">Убрать цели</button></p>' : ''}</form>`, {
    pick: (v, close, e) => { if (v === 'prev') GOALS.forEach(([k]) => { e.form[k].value = val(p, k); }); else { close(); act(() => set('gl', '', { own: o, m }), 'Убрали'); } },
    submit: async (v) => { const d = Object.fromEntries(GOALS.map(([k]) => [k, k === 'com' ? cash(v[k]) : +dg(v[k]) || 0])); if (!Object.values(d).some(Boolean)) throw new Error('Поставьте хотя бы одну цель'); await set('gl', '', { own: o, m, ...d }); toast('Цели поставлены'); },
  });
};

/* ---------- заметка дня: пишется сама, черновик переживает закрытую вкладку ---------- */
let pend = null, timer = 0; const said = (x) => { const e = $('[data-ns]'); if (e) e.textContent = x; };
const draft = (d) => { const p = pend || LS.get('note'); return p && p.me === A.me.id && p.d === d ? p.x : null; };
async function flush() { clearTimeout(timer); const p = pend; if (!p) return; pend = null; try { await set('nt', '', { d: p.d, x: p.x }); if (!pend) { LS.del('note'); said('Сохранено'); } } catch (e) { pend = pend || p; said('Не сохранилось, попробуем ещё раз'); timer = setTimeout(flush, 9000); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); }); addEventListener('hashchange', flush);

/* ---------- экран ---------- */
export function planner() {
  if (!F.d) F.d = A.today; const o = own(), v = F.v, m = F.d.slice(0, 7), W = mon(F.d), E = addD(W, 6), here = v === 'day' ? F.d === A.today : v === 'week' ? W === mon(A.today) : m === A.today.slice(0, 7), name = v === 'day' ? title(F.d) : v === 'week' ? `${W.slice(0, 7) === E.slice(0, 7) ? +W.slice(8) : dl(W)}–${dl(E)}` : monN(m), x = { day: ['Вчера', 'Завтра'], week: ['Прошлая неделя', 'Следующая неделя'], month: ['Прошлый месяц', 'Следующий месяц'] }[v];
  return {
    t: 'Планер', wide: 1, act: `<button class="ib" type="button" data-a="plan" data-d="${F.d < A.today ? A.today : F.d}" data-own="${o}" aria-label="Записать показ, звонок или дело">${ic('plus')}</button>`,
    h: `<div class="flt plf"><div class="sg" role="group" aria-label="Вид планера">${V.map(([k, t]) => `<button type="button" data-a="pv" data-k="${k}" aria-pressed="${v === k}">${t}</button>`).join('')}</div>${wide() && team().length > 1 ? `<select data-f="own" aria-label="Чей планер"><option value="${A.me.id}">Мой план</option><option value=""${o ? '' : ' selected'}>Весь центр</option>${team().filter((s) => s.id !== A.me.id).map((s) => `<option value="${s.id}"${o === s.id ? ' selected' : ''}>${esc(nameOf(s.id))}</option>`).join('')}</select>` : ''}<div class="wkn"><button class="ib" type="button" data-a="pm" data-n="-1" aria-label="${x[0]}">${ic('l')}</button><b>${name}</b><button class="ib" type="button" data-a="pm" data-n="1" aria-label="${x[1]}">${ic('r')}</button>${here ? '' : '<button class="lk" type="button" data-a="pm" data-n="0">Сегодня</button>'}</div></div>${v === 'day' && hol(F.d) ? `<p class="hld">${hol(F.d)}</p>` : ''}
${v === 'day' ? day() : v === 'week' ? week() : month()}`,
    init(el) {
      $$('[data-f]', el).forEach((s) => s.addEventListener('change', () => { F.own = s.value; s.blur(); re(s); }));
      const n = $('.dn', el); if (n) { const old = LS.get('note'), size = () => { n.style.height = 'auto'; n.style.height = Math.min(560, Math.max(n.scrollHeight + 3, 0)) + 'px'; }; size(); if (!pend && old && old.me === A.me.id) { pend = old; flush(); } n.addEventListener('input', () => { pend = { me: A.me.id, d: F.d, x: n.value }; LS.set('note', pend); said(''); clearTimeout(timer); timer = setTimeout(flush, 1200); size(); }); n.addEventListener('blur', flush); }
      const f = $('.qad', el); if (f) f.addEventListener('submit', async (e) => {
        e.preventDefault(); const i = f.elements.x, raw = i.value.trim(); if (!raw) { i.focus(); return; } const p = say(raw, A.today, F.d), who1 = own() || A.me.id; i.value = '';
        try { await set('tk', '', { t: p.t, x: p.x, d: p.d, tm: p.tm, own: who1 }); const b = $('#pl', el); if (b && b.isConnected) { b.innerHTML = list(F.d); $('.wkd', el).innerHTML = strip(F.d); } if (p.d !== F.d || p.tm) toast(`Записали: ${when(p.d)}${p.tm ? ' в ' + p.tm : ''}`); } catch (y) { if (!i.value) i.value = raw; toast(y.message, 1); }
      });
    },
  };
}
ACT.pv = (b) => { flush(); F.v = b.dataset.k; LS.set('plan', F.v); re(b); };
ACT.pm = (b) => { flush(); const n = +b.dataset.n, m = addM(F.d.slice(0, 7), n); F.d = !n ? A.today : F.v === 'day' ? addD(F.d, n) : F.v === 'week' ? addD(F.d, n * 7) : m === A.today.slice(0, 7) ? A.today : m + '-01'; re(b); };
ACT.day = (b) => { flush(); F.d = b.dataset.d; if (F.v !== 'day') { F.v = 'day'; LS.set('plan', 'day'); } re(b); };
ACT.latego = () => { const L = tasks().filter((t) => !t.done && t.d < A.today && t.t !== 'show').slice(0, 40); if (L.length) act(() => op(...L.map((t) => ({ op: 'set', c: 'tk', id: t.id, d: { d: A.today, tm: '' } }))), 'Перенесли'); };
