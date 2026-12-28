/* Baspana Estate: расчёт, Отбасы банк, разбор отказа */
(() => {
'use strict';
const { $, $$, _, kk, LS, sp, dec, mln, tg, round, wa, yrs, mon, PG, missText, tie, range, press, MN, now, LB } = window.BE, C = window.BECalc;

/* ---------- сколько платить ---------- */
const list = $('#c-list');
if (list) {
  const S = { P: LS.get('p', 27e6), k: .35, type: 'any', own: 'no', queue: false, br: C.R.bank.r, by: C.R.bank.years }; let open = 'otb';
  const row = (a, b) => `<div><dt>${a}</dt><dd class="num">${b}</dd></div>`;
  const how = (p) => (p.id === 'nauryz' ? _(`Первые 8 лет ${tg(round(p.pay, 100))}: проценты и пополнение депозита. Потом 11 лет по ${tg(round(p.pay2, 100))}.`, `Алғашқы 8 жыл ${tg(round(p.pay, 100))}: пайыз және депозитті толықтыру. Содан кейін 11 жыл ${tg(round(p.pay2, 100))}-ден.`) : p.id === 'prom' ? _(`Три года только проценты, ${tg(round(p.pay, 100))}. Потом 9 лет по ${tg(round(p.pay2, 100))} под 4,2%, если половину внесли сразу.`, `Үш жыл тек пайыз, ${tg(round(p.pay, 100))}. Жартысын бірден салсаңыз, кейін 9 жыл 4,2%-бен ${tg(round(p.pay2, 100))}-ден.`) : p.id === 'otb' ? _('По правилам банка нужны 50% и три года накоплений. Если на руках 30–35%, Айжан расскажет, как оформить.', 'Банк ережесі бойынша 50% және үш жыл жинақ керек. Қолда 30–35% болса, қалай рәсімдеуді Айжан айтады.') : p.id === 'p72' ? _('Только готовая новостройка от застройщика. Заявки принимают, пока у банков есть деньги программы.', 'Тек құрылыс компаниясынан дайын жаңа үй. Өтінім банктерде бағдарлама ақшасы болғанша қабылданады.') : '');
  /* в сообщение идёт открытая программа, а если она не подходит, самая дешёвая из доступных */
  const link = (all) => {
    const ok = all.filter((p) => p.ok).sort((a, b) => a.over - b.over), x = ok.find((p) => p.id === open) || ok[0], D = round(S.P * S.k, 1e5), k = Math.round(S.k * 100);
    $('#c-wa').href = wa(_(`Здравствуйте, Айжан! Считал на сайте: квартира ${mln(S.P)}, взнос ${mln(D)} (${k}%).${x ? ` Интересует «${PG[x.id].n.replace(/[«»]/g, '')}», платёж около ${tg(round(x.pay, 100))}.` : ''}`, `Сәлеметсіз бе, Айжан! Сайттан есептедім: пәтер ${mln(S.P)}, жарна ${mln(D)} (${k}%).${x ? ` «${PG[x.id].n.replace(/[«»]/g, '')}» қызықтырады, төлемі шамамен ${tg(round(x.pay, 100))}.` : ''}`).replace(/\u00a0|\u2060/g, ' ').replace(/ +/g, ' '));
  };
  const draw = () => {
    const D = S.P * S.k, all = C.programs({ P: S.P, D, type: S.type, own: S.own, queue: S.queue, br: S.br, by: S.by }), max = Math.max(...all.map((p) => p.over));
    list.innerHTML = all.map((p) => `<li data-id="${p.id}" class="${p.ok ? 'on' : ''}"><details ${open === p.id ? 'open' : ''}><summary class="r"><span class="win" aria-hidden="true"></span><div><h3>${PG[p.id].n}</h3><p class="c">${PG[p.id].c}</p></div><div class="v num">${p.ok ? tg(round(p.pay, 100)) + `<small>${_('в месяц', 'айына')}</small>` : p.miss.map(missText).join('. ')}</div></summary>
<div class="in"><dl>${p.ok ? '' : row(_('Платёж, если условие выполнить', 'Шарт орындалса, төлем'), tg(round(p.pay, 100)))}${row(_('Переплата', 'Артық төлем'), mln(round(p.over, 1e5)))}${row(_('Нужен доход от', 'Қажет табыс'), tg(round(p.need, 1000)))}${row(_('Срок', 'Мерзімі'), yrs(p.years))}</dl><div class="ov" aria-hidden="true"><i style="width:${Math.max(1.5, p.over / max * 100)}%"></i></div>${how(p) ? `<p class="mut">${tie(how(p))}</p>` : ''}${p.id === 'bank' ? `<div class="dl" id="b-r"><div class="q"><label for="b-ri">${_('Ставка банка', 'Банк мөлшерлемесі')}</label><output></output></div><div class="rg"><i></i><input id="b-ri" type="range" min="15" max="25" step=".5" value="${S.br}"></div></div><div class="dl" id="b-y"><div class="q"><label for="b-yi">${_('Срок', 'Мерзімі')}</label><output></output></div><div class="rg"><i></i><input id="b-yi" type="range" min="3" max="25" step="1" value="${S.by}"></div></div>` : ''}</div></details></li>`).join('');
    $$('details', list).forEach((d) => d.addEventListener('toggle', () => { const id = d.closest('li').dataset.id; if (d.open) { open = id; $$('details[open]', list).forEach((x) => { if (x !== d) x.open = false; }); } else if (open === id) open = ''; link(all); }));
    bank(); link(all);
  };
  const bank = () => { const a = $('#b-r'), b = $('#b-y'); if (!a) return; const live = () => { const all = C.programs({ P: S.P, D: S.P * S.k, type: S.type, own: S.own, queue: S.queue, br: S.br, by: S.by }), p = all.find((x) => x.id === 'bank'), li = a.closest('li'), dd = $$('dl dd', li), v = $('.v', li); const n = p.ok ? 0 : 1; if (p.ok) v.innerHTML = tg(round(p.pay, 100)) + `<small>${_('в месяц', 'айына')}</small>`; else dd[0].innerHTML = tg(round(p.pay, 100)); dd[n].innerHTML = mln(round(p.over, 1e5)); dd[n + 1].innerHTML = tg(round(p.need, 1000)); dd[n + 2].innerHTML = yrs(p.years); link(all); }; let first = 2; range(a, (v) => { S.br = v; $('output', a).textContent = dec(v) + '%'; if (first > 0) first--; else live(); }); range(b, (v) => { S.by = v; $('output', b).textContent = yrs(v); if (first > 0) first--; else live(); }); };
  $('#c-p input').value = S.P / 1e6;
  let ready = 0; const go = () => ready && draw();
  range($('#c-p'), (v) => { S.P = v * 1e6; LS.set('p', S.P); $('#c-p output').innerHTML = mln(S.P); $('#c-d output').innerHTML = Math.round(S.k * 100) + `%<small>${mln(round(S.P * S.k, 1e5))}</small>`; go(); });
  range($('#c-d'), (v) => { S.k = v / 100; $('#c-d output').innerHTML = v + `%<small>${mln(round(S.P * S.k, 1e5))}</small>`; go(); });
  press($('#c-t'), (v) => { S.type = v; go(); }); press($('#c-o'), (v) => { S.own = v; go(); }); $('#c-q').addEventListener('change', (e) => { S.queue = e.target.checked; go(); }); ready = 1; draw();

  /* какую квартиру потяну */
  const A = { I: 6e5, L: 0, D: 8e6 }, al = $('#a-list');
  const why = (w, id) => ({ down: _('упёрлись во взнос', 'жарна шектеп тұр'), pay: _('упёрлись в доход', 'табыс шектеп тұр'), cap: _('предел программы', 'бағдарлама шегі'), dep: _('нужно 2 млн ₸ на депозите', 'депозитте 2 млн ₸ керек') }[w]);
  const ad = () => { const r = C.afford(A), m = Math.max(...r.map((x) => x.price), 1); al.innerHTML = r.map((x) => `<li class="${x.price > 5e6 ? 'on' : ''}"><div class="r"><span class="win" aria-hidden="true"></span><div><h3>${PG[x.id].n}</h3><p class="c">${why(x.why)[0].toUpperCase() + why(x.why).slice(1)}</p></div><div class="v num">${x.price > 5e6 ? (kk ? `${mln(Math.floor(x.price / 1e5) * 1e5)}<small>дейін</small>` : `<small>до</small>${mln(Math.floor(x.price / 1e5) * 1e5)}`) : _('Не хватает', 'Жетпейді')}</div></div><div class="ov" aria-hidden="true"><i style="width:${x.price / m * 100}%"></i></div></li>`).join(''); };
  let rd = 0; const g2 = () => rd && ad(); range($('#a-i'), (v) => { A.I = v * 1e3; $('#a-i output').innerHTML = tg(A.I); g2(); }); range($('#a-l'), (v) => { A.L = v * 1e3; $('#a-l output').innerHTML = tg(A.L); g2(); }); range($('#a-d'), (v) => { A.D = v * 1e6; $('#a-d output').innerHTML = mln(A.D); g2(); }); rd = 1; ad();
}

/* ---------- Отбасы банк: дата займа ---------- */
const oo = $('#o-out');
if (oo) {
  const S = { S: 25e6, B: 2e6, a: 25e4, age: 6, op: 0 }, date = (m) => { const d = now(), y = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + m, 1)); return kk ? `${y.getUTCFullYear()} ж. ${MN[y.getUTCMonth()]}` : `${['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'][y.getUTCMonth()]} ${y.getUTCFullYear()}`; };
  const draw = () => {
    const r = C.saving(S); if (r.never) { oo.innerHTML = `<div class="when"><h3>${_('С таким пополнением половину не собрать', 'Мұндай толықтырумен жартысы жиналмайды')}</h3><p class="mut">${_('Увеличьте ежемесячную сумму или внесите больше сразу.', 'Айлық соманы көбейтіңіз немесе бірден көбірек салыңыз.')}</p></div>`; return; }
    const T = [[_('Три года депозиту', 'Депозитке үш жыл'), r.t36], [_('Половина цены, ', 'Бағаның жартысы, ') + mln(S.S / 2), r.t50], [_('Показатель 16', 'Көрсеткіш 16'), r.t16]], mx = Math.max(r.t, 1);
    const rich = Math.min(1, r.bal / S.S);
    oo.innerHTML = `<div class="when"><p class="mut">${r.t ? _('Заём можно брать', 'Қарыз алуға болады') : _('Всё сошлось', 'Бәрі дайын')}</p><p class="dsp big1">${r.t ? date(r.t) : _('Уже сейчас', 'Қазір')}</p>${r.t ? `<p class="mut">${_('через ', '')}${yrsMon(r.t)}${_('', ' кейін')}</p>` : ''}</div><ul class="tl">${T.map(([n, t]) => `<li class="${t === r.t && r.t ? 'last' : ''}"><span>${n}</span><b>${t ? date(t) : _('готово', 'дайын')}</b><div class="ov" aria-hidden="true"><i style="width:${Math.max(t / mx * 100, t ? 2 : 0)}%"></i></div></li>`).join('')}</ul>
<dl class="res"><div><dt>${_('На депозите будет', 'Депозитте болады')}</dt><dd class="num">${mln(round(r.bal, 1e5))}</dd></div><div><dt>${_('Заём', 'Қарыз')}</dt><dd class="num">${mln(round(r.loan, 1e5))}</dd></div><div><dt>${_('Ставка при показателе ', 'Мөлшерлеме, көрсеткіш ')}${Math.floor(r.op)}</dt><dd class="num">${dec(r.rate)}%, ${_('до ', '')}${yrs(r.years)}${_('', ' дейін')}</dd></div><div><dt>${_('Платёж', 'Төлем')}</dt><dd class="num">${tg(round(r.pay, 100))}</dd></div></dl><p class="sm mut">${_('Учли 2% годовых по депозиту и премию государства 20%, не больше 173 000 ₸ в год.', 'Депозит бойынша жылдық 2% және мемлекет сыйлықақысы 20% ескерілді, жылына 173 000 ₸-ден аспайды.')}</p><div class="bts" style="margin-top:18px"><a class="bt" target="_blank" rel="noopener" href="${wa(_(`Здравствуйте, Айжан! Коплю в Отбасы банке: цена ${mln(S.S)}, на депозите ${mln(S.B)}, вношу ${tg(S.a)} в месяц. По расчёту заём ${r.t ? 'в ' + date(r.t) : 'уже сейчас'}. Можно ли быстрее?`, `Сәлеметсіз бе, Айжан! Отбасы банкте жинап жүрмін: бағасы ${mln(S.S)}, депозитте ${mln(S.B)}, айына ${tg(S.a)} саламын. Есеп бойынша қарыз ${r.t ? date(r.t) : 'қазір'}. Тезірек бола ма?`).replace(/\u00a0/g, ' '))}"><svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg>${_('Спросить, можно ли быстрее', 'Тезірек бола ма, сұрау')}</a></div>`;
  };
  const yrsMon = (m) => { const y = Math.floor(m / 12), k = m % 12; return [y ? yrs(y) : '', k ? mon(k) : ''].filter(Boolean).join(' '); };
  let rd = 0; const go = () => rd && draw(), O = (id, k, mul, f) => range($(id), (v) => { S[k] = v * mul; $(id + ' output').innerHTML = f(v * mul, v); go(); });
  O('#o-s', 'S', 1e6, mln); O('#o-b', 'B', 1e6, (n) => (n ? mln(n) : '0 ₸')); O('#o-a', 'a', 1e3, tg); O('#o-m', 'age', 1, (n) => (n ? yrsMon(n) : _('Не открыт', 'Ашылмаған'))); O('#o-p', 'op', 1, (n) => String(n)); rd = 1; draw();
}

/* ---------- разбор отказа ---------- */
const rs = $('#rsum');
if (rs) {
  const on = new Set(LS.get('rs', [])), T = $$('.rs h2').map((h) => h.textContent), DO = [_('закажите отчёт на 1cb.kz и закройте просрочки', '1cb.kz сайтынан есеп алып, кешіктіруді жабыңыз'), _('попросите работодателя показывать полную зарплату и подумайте о созаёмщике', 'жұмыс берушіден толық жалақыны көрсетуді сұрап, бірге қарыз алушыны ойластырыңыз'), _('проверьте долги на eGov и оплатите их', 'eGov арқылы қарызды тексеріп, төлеңіз'), _('закройте самые мелкие кредиты', 'ең ұсақ несиелерді жабыңыз'), _('месяц не подавайте новых заявок', 'бір ай жаңа өтінім бермеңіз')];
  /* порядок: сначала то, что держит всё остальное */
  const ORD = [4, 2, 0, 3, 1];
  const draw = () => { $$('.tg').forEach((b) => b.setAttribute('aria-pressed', on.has(+b.dataset.i))); LS.set('rs', [...on]); const a = ORD.filter((i) => on.has(i)); if (!a.length) return; rs.firstElementChild.innerHTML = `<h3>${_('С чего начать', 'Неден бастау керек')}</h3><ol class="stp">${a.map((i) => `<li>${DO[i][0].toUpperCase() + DO[i].slice(1)}.</li>`).join('')}</ol>`; $('a.bt', rs).href = wa(_('Здравствуйте, Айжан! Банк отказал в ипотеке. Похоже на мой случай: ', 'Сәлеметсіз бе, Айжан! Банк ипотекадан бас тартты. Менің жағдайыма ұқсайды: ') + a.map((i) => T[i].toLowerCase()).join(', ') + '.'); };
  const zero = rs.firstElementChild.innerHTML;
  $$('.tg').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); draw(); if (!on.size) { rs.firstElementChild.innerHTML = zero; $$('.tg').forEach((x) => x.setAttribute('aria-pressed', 'false')); } })); draw();
}
})();
