// CRM: строки списков и окна, которые нужны на разных экранах.
import { A, $, $$, ic, esc, NB, nf, dc, pl, all, boss, wide, man, nameOf, team, c, KK, op, set, act, toast, sheet, go, ask, inp, area, sel, chips, sw, er, av, mask, cash, copy, phone, phf, dl, dow, addD, hm, DW, DS, cap, STG, TYPE, SRC, OST, LOST, KIND, oShort, obj, about, who, ago, when, stamp, link, waTo, hello, onSite, fit, wantS, distBy } from './core.mjs';

export const ACT = {}; // что делает кнопка с data-a="…"
export const empty = (t, x = '', b = '') => `<div class="em"><b>${t}</b>${x ? `<p>${x}</p>` : ''}${b}</div>`;
export const sec = (t, h, a = '', k = '') => `<section class="sc ${k}"><header><h2>${t}</h2>${a}</header>${h}</section>`;
export const pill = (l) => `<span class="pl s-${l.st}">${STG[l.st]}</span>`;
export const opill = (o) => `<span class="pl o-${o.st}">${o.st === 'sold' && o.deal !== 'sale' ? 'Сдано' : OST[o.st]}</span>`;
export const callB = (l, k = 'ib2') => `<a class="${k}" href="tel:+${l.ph}" data-a="call" data-id="${l.id}" aria-label="Позвонить">${ic('phone')}${k === 'ib2' ? '' : 'Позвонить'}</a>`;
export const waB = (l, k = 'ib2 wa') => `<a class="${k}" target="_blank" rel="noopener" href="${waTo(l.ph, hello(l))}" data-a="wa" data-id="${l.id}" aria-label="Написать в WhatsApp">${ic('wa')}${k.startsWith('ib2') ? '' : 'WhatsApp'}</a>`;
export const waits = (l) => l.st === 'new' && !l.ta && Date.now() - l.ts > 20 * 6e4;

export const leadRow = (l, x = {}) => `<article class="lr${l.st === 'new' ? ' nw' : ''}" data-id="${l.id}"><a class="lrm" href="#/lead/${l.id}"><span class="lrt"><b>${esc(who(l))}</b>${x.pill === false ? '' : pill(l)}<time${waits(l) ? ' class="hot"' : ''}>${ago(l.re || l.ts)}</time></span><span class="lrx">${esc(about(l))}</span><small>№ ${l.no}, ${SRC[l.src] || 'Сайт'}${l.own ? (l.own === A.me.id && !boss() ? '' : ', ' + esc(nameOf(l.own))) : ', никто не взял'}</small></a><p class="lra">${callB(l)}${waB(l)}${!l.own || (l.st === 'new' && l.own === A.me.id && !l.ta) ? `<button class="bt sm" type="button" data-a="take" data-id="${l.id}">Беру</button>` : ''}</p></article>`;

export const TK = { show: 'Показ', call: 'Позвонить', doc: 'Документы', other: 'Другое' };
export const isLate = (t) => !t.done && (t.d < A.today || (t.d === A.today && t.tm && t.tm < hm()));
export const byTime = (a, b) => (a.d + (a.tm || '99')).localeCompare(b.d + (b.tm || '99'));
export function taskRow(t, x = {}) {
  const l = t.ld && A.ld[t.ld], o = t.ob && obj(t.ob), late = isLate(t), L = [x.day === false ? '' : cap(when(t.d)), o ? oShort(o) + (c.addr(o) && t.t === 'show' ? ', ' + c.addr(o) : '') : '', x.lead === false || !l ? '' : who(l), t.own !== A.me.id ? nameOf(t.own) : ''].filter(Boolean);
  return `<article class="tr${t.done ? ' ok' : ''}${late ? ' late' : ''} k-${t.t}"><button class="ck" type="button" data-a="done" data-id="${t.id}" aria-label="${t.done ? 'Сделано' : 'Отметить сделанным'}">${ic('check')}</button><button class="trm" type="button" data-a="task" data-id="${t.id}"><b>${t.tm ? `<time>${t.tm}</time>` : ''}${esc(t.t === 'show' ? 'Показ' : t.x || TK[t.t])}</b>${L.length ? `<span>${esc(L.join(', '))}</span>` : ''}${t.done && t.res ? `<span class="rs">${esc(t.res)}</span>` : late ? '<span class="lt">Просрочено</span>' : ''}</button></article>`;
}
export const thumb = (o, k = '') => { const p = (o.ph || [])[0]; return `<span class="th ${k}">${p ? `<img src="${esc(c.img(p.t))}" alt="" loading="lazy">` : ic('photo')}</span>`; };
export const objRow = (o, x = {}) => `<a class="or" href="#/object/${o.id}">${thumb(o)}<span class="orm">${o.price ? `<b>${c.price(o)}</b><span>${esc(c.full(o))}</span>` : `<b>${esc(c.full(o))}</b>`}<small>${esc([...c.facts(o), c.dist(o) || c.addr(o)].filter(Boolean).join(', '))}</small>${o.price || !onSite(o) ? '' : '<small>Цена не указана</small>'}${x.more ? `<small>${x.more}</small>` : ''}</span>${x.pill === false ? '' : opill(o)}</a>`;

/* ---------- взять, позвонить, написать ---------- */
ACT.take = (b) => act(() => op({ op: 'take', c: 'ld', id: b.dataset.id }), 'Заявка ваша').then((r) => { if (r && !location.hash.startsWith('#/lead/')) go('#/lead/' + b.dataset.id); });
ACT.call = (b) => { act(() => op({ op: 'ev', c: 'ld', id: b.dataset.id, k: 'call' })); };
ACT.wa = (b) => { act(() => op({ op: 'ev', c: 'ld', id: b.dataset.id, k: 'wa' })); };

/* ---------- новая заявка ---------- */
export function leadSheet(x = {}) {
  const O = all('ob').filter(onSite).sort((a, b) => b.ts - a.ts);
  sheet(x.t === 'buy' ? 'Новый покупатель' : 'Новый клиент', `<form class="fm" novalidate>${inp('Телефон', 'ph', x.ph ? phf(x.ph) : '', 'type="tel" inputmode="tel" data-ph autofocus')}<div data-dup></div>${inp('Имя', 'n', x.n || '', 'maxlength="80" autocomplete="off"')}<fieldset><legend>Что хочет</legend>${chips('t', [['buy', 'Купить'], ['sell', 'Продать'], ['rent', 'Снять'], ['lease', 'Сдать']], x.t || 'buy')}</fieldset><div data-if="buy" class="fm"><fieldset><legend>Сколько комнат</legend>${chips('rooms', [[1, '1'], [2, '2'], [3, '3'], [4, '4+']], [], 1)}</fieldset><div class="tw">${inp('Бюджет до', 'max', '', 'inputmode="decimal" placeholder="Например, 30 млн"')}${sel('Как платит', 'pay', [['', 'Не знаю'], ['cash', 'Наличные'], ['loan', 'Ипотека'], ['otbasy', 'Отбасы банк']], '')}</div>${sel('По какому объекту', 'ob', [['', 'Пока не выбрал'], ...O.map((o) => [o.id, oShort(o) + (o.price ? ', ' + c.price(o) : '')])], x.ob || '')}</div>${area('Что важно', 'note', x.note || '', 'rows="2" maxlength="2000" placeholder="Например: рядом школа, не первый этаж"')}<div class="tw">${sel('Откуда узнал', 'src', Object.entries(SRC).filter(([k]) => k !== 'site'), x.src || 'insta')}${wide() ? sel('Кто ведёт', 'own', team().map((s) => [s.id, s.n]), A.me.id) : ''}</div>${er}<button class="bt go" type="submit">Сохранить клиента</button></form>`, {
    open: (d) => { const f = $('form', d), upd = () => { $('[data-if=buy]', d).hidden = !['buy', 'rent'].includes(f.t.value); }; f.addEventListener('change', upd); upd();
      f.ph.addEventListener('input', () => { const p = phone(f.ph.value), l = p && all('ld').find((y) => (y.ph === p || y.ph2 === p) && y.st !== 'lost'); $('[data-dup]', d).innerHTML = l ? `<p class="note">Этот номер уже есть: ${esc(who(l))}, № ${l.no}, ${STG[l.st].toLowerCase()}. <button type="button" class="lk" data-v="${l.id}">Открыть заявку</button></p>` : ''; }); },
    pick: (v) => go('#/lead/' + v),
    submit: async (v, f) => { if (!phone(v.ph)) throw new Error('Проверьте номер телефона'); const { rooms, max, pay, ...d } = v, need = ['buy', 'rent'].includes(v.t), R = $$('[name=rooms]:checked', f).map((i) => +i.value), M = cash(max, v.t === 'rent'), want = need && (R.length || M || pay) ? { t: v.t, kind: ['flat'], rooms: R, max: M, pay } : ''; const r = await set('ld', '', { ...d, ob: need ? v.ob : '', want }), id = r.docs.find((y) => y[0] === 'ld')[1]; toast('Клиент сохранён'); go('#/lead/' + id); },
  });
}
ACT.newlead = (b) => leadSheet(b.dataset.t ? { t: b.dataset.t } : {});

/* ---------- показ или дело ---------- */
export function taskSheet(x = {}) {
  const t = x.id ? A.tk[x.id] : null, v = t || { t: 'show', d: A.today, own: A.me.id, ...x }, l = v.ld && A.ld[v.ld], seen = l ? [...new Set([l.ob, ...(l.obs || [])])].filter(Boolean) : [], O = [...seen.map(obj).filter(Boolean), ...all('ob').filter((o) => onSite(o) && !seen.includes(String(o.id))).sort((a, b) => b.ts - a.ts)];
  const Q = [0, 1, 2].map((n) => addD(A.today, n)), leads = all('ld').filter((y) => !['won', 'lost'].includes(y.st)).sort((a, b) => b.u - a.u);
  sheet(t ? (t.t === 'other' ? 'Напоминание' : TK[t.t]) : 'Запланировать', `<form class="fm" novalidate>${t ? '' : `<fieldset><legend class="vh">Что</legend>${chips('t', Object.entries(TK), v.t)}</fieldset>`}<div data-if="x">${inp('Что сделать', 'x', v.x || '', 'maxlength="300" placeholder="Например: сфотографировать квартиру, забрать ключи"')}</div>
<fieldset><legend>Когда</legend><div class="chs">${Q.map((d, i) => `<label class="ch"><input type="radio" name="dq" value="${d}"${v.d === d ? ' checked' : ''}><span>${['Сегодня', 'Завтра', 'Послезавтра'][i]}</span></label>`).join('')}</div></fieldset><div class="tw t3">${inp('День', 'd', v.d, 'type="date"')}${inp('Время', 'tm', v.tm || '', 'type="time" step="900"')}</div><p class="note" data-hit hidden></p>
<div data-if="ob">${sel('Объект', 'ob', [['', 'Не выбран'], ...O.map((o) => [o.id, oShort(o) + (c.addr(o) ? ', ' + c.addr(o) : '')])], v.ob || (seen[0] ?? ''))}</div>${x.ld || (t && t.ld) ? '' : sel('Клиент', 'ld', [['', 'Без клиента'], ...leads.map((y) => [y.id, `${who(y)}, № ${y.no}`])], v.ld || '')}${wide() ? sel('Кто делает', 'own', team().map((s) => [s.id, s.n]), v.own) : ''}${er}
<button class="bt go" type="submit">${t ? 'Сохранить' : 'Запланировать'}</button>${t ? `<p class="bts">${l ? `<button class="bt li" type="button" data-v="lead">Открыть заявку</button>` : ''}${l && t.t === 'show' ? `<a class="bt li" target="_blank" rel="noopener" href="${waTo(l.ph, showText(l, t))}" data-v="say">Написать клиенту</a>` : ''}<button class="bt li red" type="button" data-v="del">Удалить</button></p>` : ''}</form>`, {
    open: (d) => { const f = $('form', d), kind = () => (t ? t.t : f.t.value), upd = (e) => {
      if (e && e.target.name === 'dq') f.d.value = e.target.value; if (e && e.target.name === 'd') $$('[name=dq]', f).forEach((r) => { r.checked = r.value === f.d.value; });
      $('[data-if=x]', d).hidden = kind() === 'show'; $('[data-if=ob]', d).hidden = kind() !== 'show' && kind() !== 'doc'; const own = f.own ? f.own.value : v.own, m = (y) => +y.slice(0, 2) * 60 + +y.slice(3), h = f.tm.value && all('tk').find((y) => y.id !== v.id && !y.done && y.own === own && y.d === f.d.value && y.tm && Math.abs(m(y.tm) - m(f.tm.value)) < 45), n = $('[data-hit]', d); n.hidden = !h; if (h) n.textContent = `В ${h.tm} у ${own === A.me.id ? 'вас' : nameOf(own)} уже есть: ${h.t === 'show' ? 'показ' : h.x || TK[h.t]}.`;
    }; f.addEventListener('change', upd); upd(); },
    pick: async (k, close) => { if (k === 'lead') return go('#/lead/' + t.ld); if (k === 'say') return op({ op: 'ev', c: 'ld', id: l.id, k: 'wa', x: 'подтверждение показа' }).catch(() => {}); if (k === 'del' && (await ask('Удалить?', 'Запись пропадёт из календаря.', 'Удалить'))) { close(); act(() => op({ op: 'del', c: 'tk', id: t.id }), 'Удалили'); } },
    submit: async (y) => { const k = t ? t.t : y.t; if (!y.d) throw new Error('Выберите день'); if (k === 'show' && !y.tm) throw new Error('Укажите время показа'); if (k === 'other' && !y.x) throw new Error('Напишите, что сделать'); delete y.dq; const r = await set('tk', t ? t.id : '', { ld: x.ld || (t && t.ld) || '', ...y, ...(k === 'show' ? { x: '' } : {}), ...(k !== 'show' && k !== 'doc' ? { ob: '' } : {}) }), T = r.docs.find((z) => z[0] === 'tk')[2]; toast(t ? 'Сохранили' : 'Записали'); const L = T.ld && A.ld[T.ld]; if (k === 'show' && L && (!t || t.d !== T.d || t.tm !== T.tm)) setTimeout(() => sheet(t ? 'Показ перенесён' : 'Показ назначен', `<p class="tx">${esc(cap(when(T.d)))} в ${T.tm}. Напишите клиенту, чтобы он не забыл.</p><textarea class="cp" rows="7" readonly>${esc(showText(L, T))}</textarea><p class="bts"><a class="bt wa" target="_blank" rel="noopener" href="${waTo(L.ph, showText(L, T))}" data-v="1">${ic('wa')}Написать клиенту</a><button class="bt li" type="button" data-x>Позже</button></p>`, { pick: (_, cl) => { op({ op: 'ev', c: 'ld', id: L.id, k: 'wa', x: 'подтверждение показа' }).catch(() => {}); setTimeout(cl, 300); } }), 60); },
  });
}
export const showText = (l, t) => { const o = t.ob && obj(t.ob), kk = l.lang === 'kk', q = kk ? KK : c, d = `${kk ? dl(t.d, 1) : dl(t.d)}${t.tm ? (kk ? `, сағат ${t.tm}` : ` в ${t.tm}`) : ''}`, pl = o ? [o.cx && (kk ? `«${o.cx}» ТҮК` : 'ЖК ' + o.cx), q.addr(o)].filter(Boolean).join(', ') : ''; return hello(l, kk ? `Көру уақыты: ${d}.${pl ? ` Мекенжайы: ${pl}.` : ''} Күтеміз!` : `Показ ${d}.${pl ? ` Адрес: ${pl}.` : ''} Ждём вас!`) + (o ? '\n' + link(o, kk) : ''); };
ACT.task = (b) => taskSheet({ id: b.dataset.id });
ACT.plan = (b) => taskSheet({ ...(b.dataset.ld ? { ld: b.dataset.ld } : {}), ...(b.dataset.ob ? { ob: b.dataset.ob } : {}), t: b.dataset.t || 'show', ...(b.dataset.d ? { d: b.dataset.d } : {}), ...(b.dataset.tm ? { tm: b.dataset.tm } : {}) });
ACT.done = (b) => {
  const t = A.tk[b.dataset.id]; if (!t) return; if (t.done) { act(() => set('tk', t.id, { done: 0 }), 'Вернули в план'); return; }
  if (t.t !== 'show') { act(() => set('tk', t.id, { done: 1 }), 'Сделано'); return; }
  sheet('Как прошёл показ', `<form class="fm" novalidate>${chips('r', ['Понравилось', 'Думает', 'Не подошло', 'Не пришёл'].map((x) => [x, x]), 'Понравилось')}${area('Что сказал клиент', 'x', '', 'rows="2" maxlength="500"')}${t.ld && A.ld[t.ld] ? sw('Напомнить позвонить завтра', 'next', 1) : ''}<button class="bt go" type="submit">Сохранить</button></form>`, { submit: async (v) => { const L = [{ op: 'set', c: 'tk', id: t.id, d: { done: 1, res: [v.r, v.x].filter(Boolean).join('. ') } }]; if (v.next) L.push({ op: 'set', c: 'tk', d: { t: 'call', x: 'Позвонить после показа', d: addD(A.today, 1), ld: t.ld, own: t.own } }); await op(...L); toast('Записали'); } });
};

/* ---------- отправить клиенту объекты ---------- */
export const sendText = (l, L) => { const kk = l.lang === 'kk', q = kk ? KK : c; return hello(l, kk ? 'Сізге сәйкес нұсқа таптық:' : L.length > 1 ? 'Подобрали для вас варианты:' : 'Подобрали для вас вариант:') + '\n\n' + L.map((o) => `${q.full(o)}, ${q.facts(o).join(', ')}\n${q.price(o)}\n${link(o, kk)}`).join('\n\n'); };
export const sendHref = (l, ids) => waTo(l.ph, sendText(l, ids.map(obj).filter(Boolean)));
export function sent(l, ids) { const L = ids.map(obj).filter(Boolean); if (L.length) act(() => op(...L.slice(0, 20).map((o) => ({ op: 'ev', c: 'ld', id: l.id, k: 'sent', ob: String(o.id), x: oShort(o) })))); }

// запрос клиента: если его не записали, берём похожее на объект, который он смотрел
export const need = (l) => { if (l.want && Object.keys(l.want).some((k) => k !== 't')) return { ...l.want, t: l.t === 'rent' ? 'rent' : 'buy' }; const o = l.ob && obj(l.ob); return o ? { t: o.deal === 'sale' ? 'buy' : 'rent', kind: [o.kind], ...(o.rooms ? { rooms: [Math.min(4, o.rooms)] } : {}), ...(o.price ? { max: o.price * 1.15 } : {}) } : null; };
export const fits = (l) => { const w = ['buy', 'rent', 'ask'].includes(l.t) && need(l); return w ? all('ob').filter((o) => fit(o, w)).sort((a, b) => b.ts - a.ts) : []; };
