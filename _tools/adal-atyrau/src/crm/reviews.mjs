// CRM: отзывы клиентов. Клиент пишет сам по ссылке, на сайт отзыв попадает, когда его посмотрит руководитель.
// Старые отзывы из 2ГИС и WhatsApp переносят руками (man): руководитель любые, сотрудник про себя.
import { A, ic, esc, all, boss, nameOf, team, op, set, act, ask, who, dl, copy, sheet, inp, area, sel, chips, sw, er, SITE, DEMO, waTo } from './core.mjs';
import { ACT, sec, empty } from './parts.mjs';
import { askBtn, askList } from './deals.mjs';

const SRCS = { gis: '2ГИС', google: 'Google', insta: 'Instagram', wa: 'WhatsApp', other: 'Другое' };
export const stars = (n) => `<span class="strs" role="img" aria-label="Оценка ${n} из 5">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ''}>${ic('star')}</i>`).join('')}</span>`;
const link = () => `${SITE}otzyv/${boss() ? '' : '?a=' + A.me.id}`;
export const rvCard = (r) => { const l = r.ld && A.ld[r.ld], b = (st, x, k = '') => `<button class="bt sm${k}" type="button" data-a="rvst" data-id="${r.id}" data-st="${st}">${x}</button>`; return `<article class="rvc">${stars(r.s)}<p class="tx pre">${esc(r.t)}</p><small>${esc([r.n || 'Без имени', dl(r.d, 0, 1), r.src && r.src !== 'other' ? SRCS[r.src] : '', r.own ? 'о сотруднике: ' + nameOf(r.own) : r.man ? 'о центре' : ''].filter(Boolean).join(', '))}${l ? ` <a class="lk" href="#/lead/${l.id}">Карточка клиента</a>` : r.man ? (r.old ? '. Из прежнего агентства' : '') : '. По общей ссылке'}</small>${boss() ? `<p class="bts">${r.st === 'on' ? b('off', 'Убрать с сайта', ' li') : b('on', 'Показать на сайте')}${r.st === 'new' ? b('off', 'Не показывать', ' li') : ''}${r.man ? `<button class="bt sm li" type="button" data-a="rvadd" data-id="${r.id}">Изменить</button>` : ''}${r.st === 'off' ? `<button class="bt sm li red" type="button" data-a="rvdel" data-id="${r.id}">Удалить</button>` : ''}</p>` : r.man && r.st === 'new' && r.by === A.me.id ? `<p class="bts"><button class="bt sm li red" type="button" data-a="rvdel" data-id="${r.id}">Удалить</button></p>` : ''}</article>`; };
export const rvNew = () => all('rv').filter((r) => r.st === 'new').sort((a, b) => b.ts - a.ts);
export function reviews() {
  const L = (s) => all('rv').filter((r) => r.st === s && (boss() || r.own === A.me.id)).sort((a, b) => String(b.d || '').localeCompare(a.d || '') || b.ts - a.ts), N = L('new'), Y = L('on'), X = L('off'), Q = askList();
  return {
    t: 'Отзывы', back: '#/more', act: `<button class="ib" type="button" data-a="rvadd" aria-label="Добавить отзыв">${ic('plus')}</button>`,
    h: `<div class="nar"><p class="bts"><button class="bt" type="button" data-a="rvadd">${ic('plus')}Перенести отзыв</button></p><p class="hn">${boss() ? 'Из 2ГИС, WhatsApp или Instagram. Сразу встанет на сайт и на страницу сотрудника.' : 'Из 2ГИС, WhatsApp или Instagram, если он про вас. На сайт попадёт, когда его посмотрит руководитель.'}</p>${N.length ? sec(`${boss() ? 'Ждут вас' : 'Ждут проверки руководителя'} <i>${N.length}</i>`, N.map(rvCard).join('')) : ''}
${Q.length ? sec('Попросите отзыв', `<p class="sub">Эти клиенты закрыли сделку, но их ещё не просили.</p>${Q.slice(0, 10).map((l) => `<div class="mt1"><a href="#/lead/${l.id}"><b>${esc(who(l))}</b><small>Сделка ${dl(l.dd || new Date(l.cts).toISOString().slice(0, 10))}</small></a>${askBtn(l)}</div>`).join('')}`) : ''}
${sec('На сайте', Y.length ? Y.map(rvCard).join('') : empty('Отзывов по ссылке пока нет', 'После сделки нажмите «Попросить отзыв»: клиенту откроется короткая форма, а отзыв придёт сюда.'))}
${sec('Общая ссылка', `<p class="sub">${boss() ? 'Для тех, с кем работали до CRM: отправьте в WhatsApp или поставьте в Instagram.' : 'Отзыв по этой ссылке будет про вас.'}</p><p class="tx url">${esc(link())}</p><p class="bts"><button class="bt sm" type="button" data-a="rvcopy">${ic('copy')}Скопировать</button><a class="bt sm wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Здравствуйте! Напишите, пожалуйста, пару слов о том, как мы с вами работали, это займёт минуту:\n${link()}`)}">${ic('wa')}Отправить</a></p>`)}
${X.length ? sec('Не показываем', X.map(rvCard).join('')) : ''}${boss() ? '<p class="hn">Отзыв, который клиент написал по ссылке, изменить нельзя, можно только показать или убрать. Перенесённые вами отзывы можно поправить.</p>' : ''}</div>`,
  };
}
ACT.rvadd = (b) => {
  const r = (b.dataset.id && A.rv[b.dataset.id]) || { s: 5, src: 'gis', d: '' }, me = boss();
  sheet(b.dataset.id ? 'Отзыв' : 'Перенести отзыв', `<form class="fm" novalidate>${area('Текст отзыва', 't', r.t || '', 'rows="6" maxlength="1500" placeholder="Перепишите слова клиента как есть"')}<div class="tw">${inp('Кто написал', 'n', r.n || '', 'maxlength="60" autocomplete="off"')}${inp('Когда', 'd', r.d || '', `type="date" max="${A.today}"`)}</div><div><span class="lb" style="margin-top:0">Оценка</span>${chips('s', [5, 4, 3, 2, 1].map((n) => [String(n), String(n)]), String(r.s || 5))}</div><div class="tw">${sel('Где оставили', 'src', Object.entries(SRCS), r.src || 'other')}${me ? sel('О ком отзыв', 'own', [['', 'О центре в целом'], ...team().map((s) => [s.id, s.n])], r.own || '') : ''}</div>${sw('Сотрудник тогда работал в другом агентстве', 'old', r.old)}<p class="hn">Если в тексте есть название прежнего агентства, поставьте вместо него многоточие. Под отзывами на сайте будет сказано, что часть из них с прежнего места работы: так клиент, который найдёт оригинал в 2ГИС, увидит, что всё честно.</p>${er}<button class="bt go" type="submit">${b.dataset.id ? 'Сохранить' : me ? 'Показать на сайте' : 'Отправить на проверку'}</button></form>`, {
    submit: async (v) => { if (String(v.t || '').trim().length < 3) throw new Error('Впишите текст отзыва'); await set('rv', b.dataset.id || '', { t: v.t, n: v.n, d: v.d, s: +v.s, src: v.src, old: v.old ? 1 : 0, ...(me ? { own: v.own || '' } : {}) }); },
  });
};
ACT.rvst = (b) => act(() => set('rv', b.dataset.id, { st: b.dataset.st }), b.dataset.st === 'on' ? 'Отзыв уже на сайте' : 'Убрали');
ACT.rvdel = async (b) => { if (await ask('Удалить отзыв?', 'Он пропадёт навсегда.', 'Удалить')) act(() => op({ op: 'del', c: 'rv', id: b.dataset.id }), 'Удалили'); };
ACT.rvcopy = () => copy(link(), 'Ссылка скопирована');
