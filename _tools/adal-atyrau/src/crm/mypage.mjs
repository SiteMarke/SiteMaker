// CRM: личная страница сотрудника на сайте. Каждый правит свою, руководитель любую: «Сотрудники», «Страница».
import './photo.js';
import { A, $, ic, esc, pl, boss, full, c, api, act, toast, sheet, ask, set, inp, area, sw, er, dl, dayOf, copy, SITE, DEMO, ROOF_SVG, manUrl, manHref, KK, viewsOf } from './core.mjs';
import { ACT, sec, empty } from './parts.mjs';

// подсказки для услуг: казахский вариант подставляется сам
const SV = [['Продажа квартиры', 'Пәтер сату'], ['Подбор и покупка квартиры', 'Пәтер таңдау және сатып алу'], ['Продажа дома или участка', 'Үй не жер телімін сату'], ['Сдать квартиру в аренду', 'Пәтерді жалға беру'], ['Проверка документов', 'Құжаттарды тексеру'], ['Помощь с ипотекой', 'Ипотека бойынша көмек'], ['Консультация', 'Кеңес беру']];
const PR = [['по договорённости', 'келісім бойынша'], ['бесплатно', 'тегін'], ['1% от суммы сделки', 'мәміле сомасының 1%'], ['2% от суммы сделки', 'мәміле сомасының 2%']];
const kkOf = (L, x) => (L.find((y) => y[0].toLowerCase() === String(x).trim().toLowerCase()) || [])[1] || '';
const list = (id, L) => `<datalist id="${id}">${L.map((x) => `<option value="${esc(x[0])}">`).join('')}</datalist>`;
const who = (id) => (id && boss() && A.st[id]) || A.st[A.me.id] || A.me, vals = (f) => (f ? { ab: { ru: f.abr.value, kk: f.abk.value }, insta: f.insta.value } : {}), form = () => $('#mf');
export const house = (s) => `<span class="hsm">${ROOF_SVG()}<i>${s.pb || s.pic ? `<img src="${esc(c.img(s.pb || s.pic))}" alt="">` : esc((s.n || '?')[0])}</i></span>`; // так портрет стоит на странице: под крышей с логотипа
// фото уменьшаем на телефоне: крупное для страницы и маленькое для списков
export async function putPic(file, id) { const r = await window.CabPhoto.shrink(file, { big: 1200, q: 0.86, th: 420, tq: 0.84 }), up = async (b) => (await api('/crm/photo', { method: 'POST', body: b, headers: { 'Content-Type': 'image/jpeg' } })).key, pb = await up(r.big), pic = await up(r.thumb || r.big); const R = await set('st', id, { pic, pb, ...(form() && form().dataset.id === id ? vals(form()) : {}) }), h = $('.mpg .hsm'); if (h && form().dataset.id === id) h.outerHTML = house(who(id)); return R; } // портрет меняем сразу, даже если человек дописывает текст

export function mypage(id) {
  const s = who(id), my = s.id === A.me.id, n = viewsOf('st', s.id), sv = s.sv || [], R = s.rev || [], ab = s.ab || {}, on = s.web && !s.off, edit = (k, i, x) => `<button class="lk" type="button" data-a="${k}" data-id="${s.id}" data-i="${i}">${x}</button>`;
  return {
    t: my ? 'Моя страница' : 'Страница: ' + s.n, back: my ? '#/more' : '#/team',
    h: `<div class="nar"><div class="mpg">${house(s)}<div><b>${esc(full(s))}</b><small>${esc(s.t || '')}</small>${on ? `<a class="lk" ${DEMO ? '' : 'target="_blank" rel="noopener" '}href="${manHref(s.id)}">${esc(manUrl(s.id).replace('https://', ''))}</a><small>${n ? `Страницу открыли ${n} ${pl(n, 'раз', 'раза', 'раз')}` : 'Страницу пока не открывали'}</small>` : `<small><i class="lt">Страница скрыта</i>${boss() ? '' : '. Показать её может руководитель'}</small>`}</div></div>
${on ? `<p class="bts eq"><a class="bt" ${DEMO ? '' : 'target="_blank" rel="noopener" '}href="${manHref(s.id)}">${ic('out')}Открыть</a><button class="bt li" type="button" data-a="mpsend" data-id="${s.id}">${ic('share')}Отправить</button></p>` : ''}
${boss() ? sec('Что видно клиентам', `<form data-vis="${s.id}">${sw('Показывать на сайте', 'web', s.web, s.id === 'own' ? 'Ваша страница и карточка среди сотрудников. Пока выключено, клиенты видят только центр' : 'Страница, карточка среди сотрудников, имя на своих объектах')}${s.id === 'own' ? '' : sw('Вместо его номера показывать номер центра', 'cen', s.cen, 'Звонки и WhatsApp со страницы пойдут на общий телефон')}</form>`) : ''}
${sec('Фото', `<p class="sub">Лицо крупно, при дневном свете, без надписей и фильтров. Пока фото нет, на странице стоит первая буква имени.</p><p class="bts"><label class="bt sm${s.pb || s.pic ? ' li' : ''} addp">${ic('photo')}${s.pb || s.pic ? 'Поменять фото' : 'Загрузить фото'}<input type="file" accept="image/*" id="mpi"></label>${s.pb || s.pic ? `<button class="bt sm li" type="button" data-a="mpnopic" data-id="${s.id}">Убрать</button>` : ''}</p>`)}
<form class="fm" id="mf" data-id="${s.id}" novalidate>${sec('О себе', `<p class="sub">${my ? 'Имя и фамилию можно поменять в <a class="lk" href="#/me">профиле</a>.' : 'Имя и должность меняются в «Сотрудники», «Изменить».'} Пустой раздел на странице не показываем.</p>${area('На русском', 'abr', ab.ru || '', 'rows="5" maxlength="1500" placeholder="Сколько лет в недвижимости, в каких районах работаете, чем поможете"')}${area('На казахском', 'abk', ab.kk || '', 'rows="5" maxlength="1500" placeholder="Бос қалса, қазақша бетте орысша мәтін тұрады"')}<div class="gap">${inp('Ваш рабочий Instagram', 'insta', s.insta || '', 'maxlength="80" placeholder="имя без @"')}</div>`)}${er}<div class="sv"><button class="bt" type="submit">Сохранить</button></div></form>
${sec('Услуги и цены', `${sv.length ? `<div class="rvs">${sv.map((x, i) => `<div class="rve"><p>${esc(x.n.ru || x.n.kk)}</p><small>${esc((x.p && (x.p.ru || x.p.kk)) || 'по договорённости')}</small>${edit('mpsv', i, 'Изменить')}</div>`).join('')}</div>` : '<p class="sub">Клиенты чаще пишут, когда видят цену. Например: «Консультация, бесплатно».</p>'}<p class="bts"><button class="bt sm li" type="button" data-a="mpsv" data-id="${s.id}" data-i="-1">Добавить услугу</button></p>`)}
${sec('Отзывы', `${R.length ? `<div class="rvs">${R.map((r, i) => `<div class="rve"><p>«${esc(r.t)}»</p><small>${esc([r.n, r.d ? dl(r.d, 0, 1) : '', r.s].filter(Boolean).join(', '))}</small>${edit('mprv', i, 'Изменить')}</div>`).join('')}</div>` : '<p class="sub">Скопируйте сюда, что вам писали клиенты в WhatsApp или Instagram.</p>'}<p class="bts"><button class="bt sm li" type="button" data-a="mprv" data-id="${s.id}" data-i="-1">Добавить отзыв</button></p><p class="hn">Только настоящие отзывы и с согласия клиента.</p>`)}</div>`,
    init(el) {
      $('#mpi', el).addEventListener('change', (e) => { const f = e.target.files[0]; if (f) { toast('Загружаем фото…'); act(() => putPic(f, s.id), 'Фото уже на странице'); } });
      const f = $('#mf', el); f.addEventListener('submit', (e) => { e.preventDefault(); act(() => set('st', s.id, vals(f)), 'Сохранили. На странице уже новый текст'); });
      const v = $('[data-vis]', el); if (v) v.addEventListener('change', (e) => { const x = e.target; act(() => set('st', s.id, { [x.name]: x.checked ? 1 : 0, ...vals(f) }), x.name === 'web' ? (x.checked ? 'Страница на сайте' : 'Страницу скрыли') : 'Сохранили'); });
    },
  };
}
ACT.mpnopic = async (b) => { if (await ask('Убрать фото?', 'На странице вместо него будет первая буква имени.', 'Убрать')) act(() => set('st', b.dataset.id, { pic: '', pb: '', ...vals(form()) }), 'Убрали'); };
ACT.mpsend = (b) => { const s = who(b.dataset.id), u = manUrl(s.id), k = manUrl(s.id, 1), x = `${full(s)}, ${(s.t || '').toLowerCase()}, центр недвижимости «Адал»\n${u}`; sheet('Ссылка на страницу', `<p class="tx url">${esc(u)}</p><p class="bts"><button class="bt" type="button" data-v="c">${ic('copy')}Скопировать</button><a class="bt wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(x)}">${ic('wa')}Отправить</a></p><p class="hn">На казахском: ${esc(k)}</p><p class="hn">Поставьте эту ссылку в шапку своего Instagram.</p>`, { pick: () => copy(u, 'Ссылка скопирована') }); };
ACT.mpsv = (b) => {
  const s = who(b.dataset.id), i = +b.dataset.i, L = s.sv || [], x = L[i] || { n: {}, p: {} }, p = x.p || {}, save = (y) => set('st', s.id, { sv: y, ...vals(form()) });
  sheet(i < 0 ? 'Новая услуга' : 'Услуга', `<form class="fm" novalidate>${list('svl', SV)}${list('prl', PR)}${inp('Что делаете', 'n', x.n.ru || '', 'maxlength="90" list="svl" placeholder="Например: Продажа квартиры"')}${inp('Сколько стоит', 'p', p.ru || '', 'maxlength="50" list="prl" placeholder="Например: 150 000 ₸"')}<details class="dt"${x.n.kk ? ' open' : ''}><summary>То же на казахском</summary><div class="fm">${inp('Қызмет', 'nk', x.n.kk || '', 'maxlength="90"')}${inp('Бағасы', 'pk', p.kk || '', 'maxlength="50"')}</div></details>${er}<button class="bt go" type="submit">Сохранить</button>${i < 0 ? '' : '<p class="bts"><button class="bt li red" type="button" data-v="del">Убрать</button></p>'}</form>`, {
    submit: async (v) => { if (!v.n.trim()) throw new Error('Напишите, что делаете'); const y = { n: { ru: v.n, kk: v.nk.trim() || kkOf(SV, v.n) }, p: { ru: v.p, kk: v.pk.trim() || kkOf(PR, v.p) } }, M = [...L]; if (i < 0) M.push(y); else M[i] = y; await save(M); toast('Сохранили'); },
    pick: (_, close) => { close(); act(() => save(L.filter((__, j) => j !== i)), 'Убрали'); },
  });
};
ACT.mprv = (b) => {
  const s = who(b.dataset.id), i = +b.dataset.i, L = s.rev || [], r = L[i] || { s: 'WhatsApp', d: dayOf() }, save = (y) => set('st', s.id, { rev: y, ...vals(form()) });
  sheet(i < 0 ? 'Новый отзыв' : 'Отзыв', `<form class="fm" novalidate>${area('Текст', 't', r.t || '', 'rows="4" maxlength="900"')}<div class="tw">${inp('Кто написал', 'n', r.n || '', 'maxlength="60"')}${inp('Когда', 'd', r.d || '', 'type="date"')}${inp('Где', 's', r.s || '', 'maxlength="30"')}</div>${er}<button class="bt go" type="submit">Сохранить</button>${i < 0 ? '' : '<p class="bts"><button class="bt li red" type="button" data-v="del">Убрать со страницы</button></p>'}</form>`, {
    submit: async (v) => { if (!v.t.trim()) throw new Error('Вставьте текст отзыва'); const M = [...L]; if (i < 0) M.unshift(v); else M[i] = v; await save(M); toast('Сохранили'); },
    pick: (_, close) => { close(); act(() => save(L.filter((__, j) => j !== i)), 'Убрали'); },
  });
};
