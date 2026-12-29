// CRM: сделки. Закрыть сделку, шаги до ключей, список с итогами и кому что предложить.
import { A, $, $$, ic, esc, NB, nf, pl, all, boss, wide, nameOf, team, c, op, set, act, toast, sheet, go, inp, sel, chips, sw, er, cash, phone, phf, dl, addD, dayOf, cap, oShort, obj, who, hello, waTo, onSite, SITE, ago } from './core.mjs';
import { ACT, sec, empty, fits } from './parts.mjs';

const OPEN = ['new', 'work', 'show', 'dep'], SELL = (l) => l.t === 'sell' || l.t === 'lease', mine = (l) => wide() || l.own === A.me.id;
export const PAY = { cash: 'Наличные', loan: 'Ипотека', otbasy: 'Отбасы банк' };
export const STEPS = [['dep', 'Задаток внесён'], ['docs', 'Документы проверены'], ['sign', 'Договор подписан'], ['money', 'Расчёт прошёл'], ['reg', 'Право оформлено на покупателя'], ['keys', 'Ключи переданы']];
export const isDeal = (l) => l.st === 'won' && (!SELL(l) || l.sum || l.com); // заявка хозяина закрывается вместе со сделкой, второй раз её не считаем
const sum = (n) => nf(n) + NB + '₸', money = (n) => (n >= 1e6 ? String(Math.round(n / 1e4) / 100).replace('.', ',') + NB + 'млн' + NB + '₸' : sum(n));
// комиссию пишут по-разному: «2%», «2», «570 тысяч», «570 000»
export const comOf = (v, S) => { const s = String(v || '').replace(/[\s\u00a0₸]/g, '').replace(',', '.'), n = parseFloat(s); if (!Number.isFinite(n) || n <= 0) return 0; return /%/.test(s) || n <= 10 ? Math.round((S * n) / 100) : Math.round(n < 1000 ? n * 1000 : n); };
const into = (l, id) => l.ob === id || (l.obs || []).includes(id);

/* ---------- окно сделки ---------- */
export function dealSheet(x = {}) {
  const l0 = x.ld && A.ld[x.ld], buyer = l0 && !SELL(l0) ? l0 : null, made = l0 && SELL(l0) && all('ob').find((o) => o.pv && o.pv.op === l0.ph), shown = buyer && all('tk').filter((t) => t.ld === buyer.id && t.t === 'show' && t.ob).sort((a, b) => b.d.localeCompare(a.d))[0], ob0 = String(x.ob || (shown && shown.ob) || (buyer && (buyer.ob || (buyer.obs || []).slice(-1)[0])) || (made && made.id) || ''), o0 = ob0 && obj(ob0), rent = (o0 && o0.deal !== 'sale') || (buyer && buyer.t === 'rent');
  const O = all('ob').filter((o) => ['on', 'dep', 'check', 'draft'].includes(o.st) || String(o.id) === ob0).sort((a, b) => onSite(b) - onSite(a) || b.ts - a.ts), B = all('ld').filter((l) => OPEN.includes(l.st) && !SELL(l) && (mine(l) || !l.own)).sort((a, b) => into(b, ob0) - into(a, ob0) || b.u - a.u), man = rent ? 'Кто снял' : 'Покупатель';
  sheet('Закрыть сделку', `<form class="fm" novalidate>${sel(rent ? 'Что сдали' : 'Что продали', 'ob', [['', 'Объекта нет в базе'], ...O.map((o) => [o.id, `${oShort(o)}, № ${o.id}${o.price ? ', ' + c.price(o) : ''}`])], ob0)}
${buyer ? `<p class="own"><span>${man}: <b>${esc(who(buyer))}</b></span></p>` : `<div><span class="lb" style="margin-top:0">${man}</span>${B.length ? chips('who', [['base', 'Есть в базе'], ['new', 'Новый']], 'base') : '<input type="hidden" name="who" value="new">'}<div data-if="base"${B.length ? '' : ' hidden'} class="gap1">${sel('Кто', 'ld', B.map((l) => [l.id, `${who(l)}${into(l, ob0) ? ', смотрел этот объект' : l.n ? ', ' + phf(l.ph) : ''}`]), (B[0] || {}).id)}</div><div data-if="new"${B.length ? ' hidden' : ''} class="tw gap1">${inp('Имя', 'n', '', 'maxlength="80" autocomplete="off"')}${inp('Телефон', 'ph', '', 'type="tel" inputmode="tel" data-ph')}</div></div>`}
<div class="tw">${inp(rent ? 'Сумма в месяц, ₸' : 'Сумма сделки, ₸', 'sum', (o0 && o0.price && nf(o0.price)) || '', `inputmode="decimal" data-cash${rent ? '="1"' : ''} placeholder="${rent ? 'Например, 250 000' : 'Например, 28,5 млн'}"`)}${inp('Комиссия, ₸ или %', 'com', (o0 && o0.pv && o0.pv.com) || '', 'maxlength="20" autocomplete="off" placeholder="Например, 2%"')}</div><p class="hn" data-com hidden></p>
<div class="tw">${inp('Когда', 'dd', A.today, `type="date" max="${A.today}"`)}${sel('Как заплатили', 'pay', [['', 'Не указано'], ...Object.entries(PAY)], (buyer && buyer.want && buyer.want.pay) || '')}</div>${wide() ? sel('Кто закрыл', 'own', team().map((s) => [s.id, s.n]), (buyer && buyer.own) || (o0 && o0.own) || A.me.id) : ''}
<div data-if="sold"${o0 && o0.st !== 'sold' ? '' : ' hidden'}>${sw(rent ? 'Убрать с сайта: сдано' : 'Убрать с сайта в проданные', 'sold', 1)}</div>${er}<button class="bt go" type="submit">Закрыть сделку</button>${x.ob && o0.st !== 'sold' ? `<p class="bts"><button class="bt li sm" type="button" data-v="sold">${rent ? 'Отметить сданным' : 'Отметить проданным'} без сделки</button><button class="bt li sm" type="button" data-v="off">${rent ? 'Сдали' : 'Продали'} без нас, снять с сайта</button></p>` : ''}</form>`, {
    open: (d) => {
      const f = $('form', d), S = () => cash(f.sum.value, rent), upd = (e) => {
        if (e && e.target.name === 'ob') { const o = obj(f.ob.value); if (o && o.price) f.sum.value = nf(o.price); f.com.value = (o && o.pv && o.pv.com) || ''; if (f.own && o) f.own.value = o.own; $('[data-if=sold]', d).hidden = !o || o.st === 'sold'; }
        if (f.who) { const w = f.elements.who.value; $('[data-if=base]', d).hidden = w !== 'base'; $('[data-if=new]', d).hidden = w !== 'new'; }
        const h = $('[data-com]', d), n = comOf(f.com.value, S()); h.hidden = !n; h.textContent = n ? 'Комиссия: ' + sum(n) : '';
      }; f.addEventListener('change', upd); f.addEventListener('input', (e) => { if (['sum', 'com'].includes(e.target.name)) upd(); }); upd();
    },
    pick: (v, close) => { close(); act(() => set('ob', String(x.ob), { st: v }), v === 'sold' ? 'Отметили' : 'Сняли с сайта'); },
    submit: async (v) => {
      const S = cash(v.sum, rent), fresh = !buyer && v.who === 'new', id = buyer ? buyer.id : fresh ? '' : v.ld; if (!S) throw new Error(rent ? 'Напишите сумму в месяц' : 'Напишите сумму сделки'); if (fresh && !phone(v.ph)) throw new Error('Проверьте телефон покупателя: по нему вы его не потеряете'); if (!fresh && !id) throw new Error('Выберите покупателя');
      const r = await op({ op: 'deal', c: 'ld', id, sold: v.sold ? 1 : 0, d: { ob: v.ob, sum: S, com: comOf(v.com, S), pay: v.pay, dd: v.dd, ...(v.own ? { own: v.own } : {}), ...(fresh ? { n: v.n, ph: v.ph, t: rent ? 'rent' : 'buy', src: 'office' } : {}) } }), d = r.docs.find((y) => y[0] === 'ld')[2]; setTimeout(() => done(d), 80);
    },
  });
}
ACT.dealnew = (b) => dealSheet({ ...(b.dataset.ld ? { ld: b.dataset.ld } : {}), ...(b.dataset.ob ? { ob: b.dataset.ob } : {}) });

/* ---------- после сделки: отзыв, напоминание, другие покупатели ---------- */
export const rvUrl = (l) => `${SITE}${l.lang === 'kk' ? 'kz/' : ''}otzyv/?k=${l.rk}`, rvOf = (l) => all('rv').find((r) => r.ld === l.id);
export const askText = (l) => { const s = SELL(l), kk = l.lang === 'kk'; return `${hello(l, kk ? (s ? 'Мәмілеңіз құтты болсын!' : 'Жаңа баспанаңыз құтты болсын!') + ' Бәрі қалай өткенін екі-үш сөзбен жазып жіберсеңіз, бір минут қана алады:' : (s ? 'Поздравляем с продажей!' : l.t === 'rent' ? 'Поздравляем с новым домом!' : 'Поздравляем с покупкой!') + ' Напишите, пожалуйста, пару слов о том, как всё прошло, это займёт минуту:')}\n${rvUrl(l)}`; };
export const askBtn = (l, k = 'bt sm wa', x = 'Попросить отзыв') => (l.rk ? `<a class="${k}" target="_blank" rel="noopener" href="${waTo(l.ph, askText(l))}" data-a="rvask" data-id="${l.id}">${ic('wa')}${x}</a>` : '');
ACT.rvask = (b) => { setTimeout(() => act(() => op({ op: 'ev', c: 'ld', id: b.dataset.id, k: 'rvq' })), 60); };
function done(l) {
  const id = String(l.ob || ''), W = id ? all('ld').filter((y) => y.id !== l.id && OPEN.includes(y.st) && !SELL(y) && into(y, id)) : [];
  sheet('Сделка закрыта', `<p class="big">${sum(l.sum || 0)}</p><p class="sub">${l.com ? `Комиссия ${sum(l.com)}. ` : ''}Поздравляем!</p><p class="bts">${askBtn(l, 'bt wa')}<button class="bt li" type="button" data-v="mon">${ic('bell')}Позвонить через месяц</button></p><p class="hn">Клиенту придёт ссылка, где он напишет отзыв. А звонок через месяц напомнит о вас, когда квартиру будут искать его знакомые.</p>${W.length ? `<section class="sc"><header><h2>Этой квартирой интересовались ещё</h2></header>${W.slice(0, 6).map((y) => `<div class="mt1"><a href="#/lead/${y.id}" data-v="l${y.id}"><b>${esc(who(y))}</b><small>Предложите другую, пока не ушёл</small></a></div>`).join('')}</section>` : ''}`, { pick: (v, close) => { if (v === 'mon') { close(); act(() => set('tk', '', { t: 'call', x: 'Спросить, как дела после сделки', d: addD(A.today, 30), ld: l.id, own: l.own || A.me.id }), 'Записали в календарь'); } else if (v[0] === 'l') go('#/lead/' + v.slice(1)); } });
}

/* ---------- шаги сделки в карточке клиента ---------- */
export const steps1 = (l) => { const D = l.ck || []; return `<ul class="cks1">${STEPS.map(([k, t]) => `<li><button type="button" data-a="dstep" data-id="${l.id}" data-k="${k}" aria-pressed="${D.includes(k)}"><i>${ic('check')}</i>${t}</button></li>`).join('')}</ul>`; };
ACT.dstep = (b) => { const l = A.ld[b.dataset.id], k = b.dataset.k, D = l.ck || []; act(() => set('ld', l.id, { ck: D.includes(k) ? D.filter((x) => x !== k) : [...D, k] })); };

/* ---------- список сделок ---------- */
export function deals() {
  const W = all('ld').filter((l) => isDeal(l) && mine(l)).sort((a, b) => (b.cts || 0) - (a.cts || 0)), G = all('ld').filter((l) => l.st === 'dep' && mine(l)).sort((a, b) => b.u - a.u), M = {}; W.forEach((l) => { const m = dayOf(l.cts || l.u).slice(0, 7); (M[m] = M[m] || []).push(l); });
  const tot = (L, k) => L.reduce((s, l) => s + (l[k] || 0), 0), mon = (m) => cap(new Intl.DateTimeFormat('ru-RU', { month: 'long', ...(m.slice(0, 4) === A.today.slice(0, 4) ? {} : { year: 'numeric' }), timeZone: 'UTC' }).format(new Date(m + '-15T00:00:00Z'))), now = M[A.today.slice(0, 7)] || [], num = (t, v) => `<div><dt>${t}</dt><dd>${v}</dd></div>`;
  const row = (l) => { const o = l.ob && obj(l.ob), r = rvOf(l); return `<article class="dr"><a href="#/lead/${l.id}"><b>${l.sum ? sum(l.sum) : 'Сумма не указана'}</b><span>${esc([who(l), o ? oShort(o) : ''].filter(Boolean).join(', '))}</span><small>${esc([dl(dayOf(l.cts || l.u)), l.com ? 'комиссия ' + sum(l.com) : '', wide() ? nameOf(l.own) : ''].filter(Boolean).join(', '))}</small></a>${r ? `<a class="lk" href="#/reviews">Отзыв: ${r.s} из 5</a>` : l.rq ? `<span class="sub">Отзыв попросили ${ago(l.rq)}</span>` : askBtn(l, 'bt sm li')}</article>`; };
  return {
    t: 'Сделки', back: '#/more', act: `<button class="ib" type="button" data-a="dealnew" aria-label="Закрыть сделку">${ic('plus')}</button>`,
    h: `<p class="sub mn1">${mon(A.today.slice(0, 7))}</p><dl class="nums n3">${num('Сделок', now.length)}${num('На сумму', tot(now, 'sum') ? money(tot(now, 'sum')) : '0 ₸')}${num('Комиссия', tot(now, 'com') ? money(tot(now, 'com')) : '0 ₸')}</dl><p class="bts"><button class="bt" type="button" data-a="dealnew">${ic('key')}Закрыть сделку</button></p>
${G.length ? sec(`Внесли задаток <i>${G.length}</i>`, G.map((l) => { const o = l.ob && obj(l.ob), n = (l.ck || []).length; return `<article class="dr"><a href="#/lead/${l.id}"><b>${esc(who(l))}</b><span>${esc(o ? oShort(o) : 'Объект не выбран')}</span><small>${n ? `Готово ${n} из ${STEPS.length}` : 'Шаги сделки ещё не отмечали'}${wide() && l.own ? ', ' + esc(nameOf(l.own)) : ''}</small><i class="pb1" style="--p:${Math.round((n / STEPS.length) * 100)}%"></i></a><button class="bt sm" type="button" data-a="dealnew" data-ld="${l.id}">Закрыть</button></article>`; }).join('')) : ''}
${W.length ? Object.entries(M).map(([m, L]) => sec(`${mon(m)} <i>${L.length}</i>`, L.map(row).join(''), L.length > 1 && tot(L, 'com') ? `<span class="sub">комиссия ${money(tot(L, 'com'))}</span>` : '')).join('') : sec('Закрытые сделки', empty('Сделок пока нет', 'Нажмите «Закрыть сделку», выберите квартиру и покупателя, впишите сумму и комиссию. Квартира сама уйдёт с сайта в проданные.'))}`,
  };
}

/* ---------- кому есть что предложить: новая квартира под запрос или его квартиру уже продали ---------- */
export const offers = () => all('ld').filter((l) => ['new', 'work', 'show'].includes(l.st) && !SELL(l) && (boss() || l.own === A.me.id)).map((l) => {
  const seen = new Set([l.ob, ...(l.obs || [])].filter(Boolean).map(String)), sent = Math.max(l.ts, ...(l.h || []).filter((h) => h.k === 'sent').map((h) => h.t)), F = fits(l).filter((o) => !seen.has(String(o.id))), N = F.filter((o) => (o.pts || o.ts) > sent), o = l.ob && obj(l.ob), gone = o && (o.st === 'sold' || o.st === 'off') && (o.sat || o.u) > sent;
  return N.length ? { l, o: N[0], x: `Подходит новая: ${oShort(N[0])}${N.length > 1 ? ` и ещё ${N.length - 1}` : ''}` } : gone ? { l, o: F[0], x: `${oShort(o)}: уже ${o.st === 'sold' ? 'продано' : 'снято'}. ${F.length ? 'Предложите другую' : 'Спросите, что ещё подойдёт'}` } : null;
}).filter(Boolean).sort((a, b) => b.l.u - a.l.u);
export const askList = () => all('ld').filter((l) => l.st === 'won' && l.rk && !l.rq && !rvOf(l) && (l.own === A.me.id || (boss() && !l.own)) && Date.now() - (l.cts || l.u) < 60 * 864e5).sort((a, b) => (b.cts || 0) - (a.cts || 0));
