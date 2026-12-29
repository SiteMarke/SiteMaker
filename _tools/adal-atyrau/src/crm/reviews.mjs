// CRM: отзывы клиентов. Клиент пишет сам по ссылке, на сайт отзыв попадает, когда его посмотрит руководитель.
import { A, ic, esc, all, boss, nameOf, op, set, act, ask, who, dl, copy, SITE, DEMO, waTo } from './core.mjs';
import { ACT, sec, empty } from './parts.mjs';
import { askBtn, askList } from './deals.mjs';

export const stars = (n) => `<span class="strs" role="img" aria-label="Оценка ${n} из 5">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ''}>${ic('star')}</i>`).join('')}</span>`;
const link = () => `${SITE}otzyv/${boss() ? '' : '?a=' + A.me.id}`;
export const rvCard = (r) => { const l = r.ld && A.ld[r.ld], b = (st, x, k = '') => `<button class="bt sm${k}" type="button" data-a="rvst" data-id="${r.id}" data-st="${st}">${x}</button>`; return `<article class="rvc">${stars(r.s)}<p class="tx pre">${esc(r.t)}</p><small>${esc([r.n || 'Без имени', dl(r.d, 0, 1), r.own ? 'о сотруднике: ' + nameOf(r.own) : ''].filter(Boolean).join(', '))}${l ? ` <a class="lk" href="#/lead/${l.id}">Карточка клиента</a>` : '. По общей ссылке'}</small>${boss() ? `<p class="bts">${r.st === 'on' ? b('off', 'Убрать с сайта', ' li') : b('on', 'Показать на сайте')}${r.st === 'new' ? b('off', 'Не показывать', ' li') : ''}${r.st === 'off' ? `<button class="bt sm li red" type="button" data-a="rvdel" data-id="${r.id}">Удалить</button>` : ''}</p>` : ''}</article>`; };
export const rvNew = () => all('rv').filter((r) => r.st === 'new').sort((a, b) => b.ts - a.ts);
export function reviews() {
  const L = (s) => all('rv').filter((r) => r.st === s && (boss() || r.own === A.me.id)).sort((a, b) => b.ts - a.ts), N = L('new'), Y = L('on'), X = L('off'), Q = askList();
  return {
    t: 'Отзывы', back: '#/more',
    h: `<div class="nar">${N.length ? sec(`${boss() ? 'Ждут вас' : 'Ждут проверки руководителя'} <i>${N.length}</i>`, N.map(rvCard).join('')) : ''}
${Q.length ? sec('Попросите отзыв', `<p class="sub">Эти клиенты закрыли сделку, но их ещё не просили.</p>${Q.slice(0, 10).map((l) => `<div class="mt1"><a href="#/lead/${l.id}"><b>${esc(who(l))}</b><small>Сделка ${dl(l.dd || new Date(l.cts).toISOString().slice(0, 10))}</small></a>${askBtn(l)}</div>`).join('')}`) : ''}
${sec('На сайте', Y.length ? Y.map(rvCard).join('') : empty('Отзывов по ссылке пока нет', 'После сделки нажмите «Попросить отзыв»: клиенту откроется короткая форма, а отзыв придёт сюда.'))}
${sec('Общая ссылка', `<p class="sub">${boss() ? 'Для тех, с кем работали до CRM: отправьте в WhatsApp или поставьте в Instagram.' : 'Отзыв по этой ссылке будет про вас.'}</p><p class="tx url">${esc(link())}</p><p class="bts"><button class="bt sm" type="button" data-a="rvcopy">${ic('copy')}Скопировать</button><a class="bt sm wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Здравствуйте! Напишите, пожалуйста, пару слов о том, как мы с вами работали, это займёт минуту:\n${link()}`)}">${ic('wa')}Отправить</a></p>`)}
${X.length ? sec('Не показываем', X.map(rvCard).join('')) : ''}${boss() ? '<p class="hn">Текст и оценку клиента изменить нельзя, можно только показать или убрать. Отзывы, которые вы вписали сами, лежат в «Настройках сайта».</p>' : ''}</div>`,
  };
}
ACT.rvst = (b) => act(() => set('rv', b.dataset.id, { st: b.dataset.st }), b.dataset.st === 'on' ? 'Отзыв уже на сайте' : 'Убрали');
ACT.rvdel = async (b) => { if (await ask('Удалить отзыв?', 'Он пропадёт навсегда.', 'Удалить')) act(() => op({ op: 'del', c: 'rv', id: b.dataset.id }), 'Удалили'); };
ACT.rvcopy = () => copy(link(), 'Ссылка скопирована');
