// CRM: календарь показов и дел.
import { A, $, $$, ic, esc, pl, all, boss, wide, team, dl, dow, addD, DS, DW, cap, when } from './core.mjs';
import { ACT, empty, taskRow, byTime } from './parts.mjs';

const F = { d: '', own: '' };
const mon = (d) => addD(d, 1 - dow(d));
export function calendar() {
  if (!F.d) F.d = A.today; const w = mon(F.d), D = [0, 1, 2, 3, 4, 5, 6].map((i) => addD(w, i)), T = all('tk').filter((t) => (wide() ? !F.own || t.own === F.own : true)).sort(byTime), of = (d) => T.filter((t) => t.d === d), late = T.filter((t) => !t.done && t.d < A.today && t.d < w), row = (t) => taskRow(t, { day: false }), M = `${dl(D[0]).split(' ')[1] === dl(D[6]).split(' ')[1] ? +D[0].slice(8) : dl(D[0])}–${dl(D[6])}`;
  return {
    t: 'Календарь', wide: 1, act: `<button class="ib" type="button" data-a="plan" data-d="${F.d < A.today ? A.today : F.d}" aria-label="Записать показ или звонок">${ic('plus')}</button>`,
    h: `<div class="flt"><div class="wkn"><button class="ib" type="button" data-a="wk" data-n="-7" aria-label="Прошлая неделя">${ic('l')}</button><b>${M}</b><button class="ib" type="button" data-a="wk" data-n="7" aria-label="Следующая неделя">${ic('r')}</button>${F.d !== A.today ? '<button class="lk" type="button" data-a="wk" data-n="0">Сегодня</button>' : ''}</div>${wide() && all('st').length > 1 ? `<select data-f="own" aria-label="Чей календарь"><option value="">Все сотрудники</option>${team().map((s) => `<option value="${s.id}"${F.own === s.id ? ' selected' : ''}>${esc(s.id === A.me.id ? 'Мой календарь' : s.n)}</option>`).join('')}</select>` : ''}</div>
${late.length ? `<div class="over1"><p><b>Просрочено: ${late.length}</b></p>${late.slice(-6).map((t) => taskRow(t)).join('')}</div>` : ''}
<div class="wkd" role="group" aria-label="День">${D.map((d) => { const n = of(d).filter((t) => !t.done).length; return `<button type="button" data-a="day" data-d="${d}" aria-pressed="${d === F.d}"${d === A.today ? ' class="now"' : ''}><small>${DS[0][dow(d) - 1]}</small><b>${+d.slice(8)}</b><i>${n || ''}</i></button>`; }).join('')}</div>
<div class="dayl"><h2>${cap(when(F.d))}${['сегодня', 'завтра', 'вчера'].includes(when(F.d)) ? ', ' + dl(F.d) : ''}</h2>${of(F.d).length ? of(F.d).map(row).join('') : empty('Ничего не записано', '', `<button class="bt sm li" type="button" data-a="plan" data-d="${F.d}">Записать показ или звонок</button>`)}</div>
<div class="wkg">${D.map((d) => `<section${d === A.today ? ' class="now"' : ''}><header><b>${cap(DS[0][dow(d) - 1])}</b> ${+d.slice(8)}<button class="ib" type="button" data-a="plan" data-d="${d}" aria-label="Записать на ${dl(d)}">${ic('plus')}</button></header>${of(d).map(row).join('')}</section>`).join('')}</div>`,
    init(el) { $$('[data-f]', el).forEach((s) => s.addEventListener('change', () => { F.own = s.value; s.dispatchEvent(new CustomEvent('repaint', { bubbles: true })); })); },
  };
}
ACT.wk = (b) => { F.d = +b.dataset.n ? addD(mon(F.d), +b.dataset.n) : A.today; if (+b.dataset.n && mon(F.d) === mon(A.today)) F.d = A.today; b.dispatchEvent(new CustomEvent('repaint', { bubbles: true })); };
ACT.day = (b) => { F.d = b.dataset.d; b.dispatchEvent(new CustomEvent('repaint', { bubbles: true })); };
