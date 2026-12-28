/* Baspana Estate: общее для всех страниц. Настройки, меню, ползунки, запись, программы, квартира на первом экране. */
(() => {
'use strict';
const D = document, H = D.documentElement, kk = H.lang === 'kk', _ = (r, k) => (kk ? k : r), C = window.BECalc;
const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const LS = { get(k, d) { try { const v = localStorage.getItem('be_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('be_' + k, JSON.stringify(v)); } catch (e) {} } };
const R = D.body.dataset.r || './', LB = kk ? R + 'kz/' : R, V = '?v=' + (D.body.dataset.v || 1), PHONE = '77021892920';
const nb = '\u00a0', sp = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, nb), dec = (n, d = 1) => String(+(+n).toFixed(d)).replace('.', ',');
const mln = (n) => (n >= 1e6 ? dec(n / 1e6, n < 1e7 ? 2 : 1) + nb + 'млн' + nb + '₸' : sp(n) + nb + '₸'), tg = (n) => sp(n) + nb + '₸';
const round = (n, s) => Math.round(n / s) * s, wa = (t) => 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(t);
const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const pl = (n, a, b, c) => { const x = n % 10, y = n % 100; return x === 1 && y !== 11 ? a : x > 1 && x < 5 && (y < 12 || y > 14) ? b : c; };
const yrs = (n) => (kk ? n + nb + 'жыл' : n + nb + pl(n, 'год', 'года', 'лет')), mon = (n) => (kk ? n + nb + 'ай' : n + nb + pl(n, 'месяц', 'месяца', 'месяцев'));

/* программы: названия и условия на двух языках */
const PG = {
  otb: { n: _('Жилищный заём Отбасы банка', 'Отбасы банктің тұрғын үй қарызы'), c: _('5% на 6 лет, взнос от 30%', '6 жылға 5%, жарна 30%-дан') },
  p72: { n: '7-20-25', c: _('7% до 25 лет, взнос от 20%. Сданные новостройки до 30 млн ₸', '25 жылға дейін 7%, жарна 20%-дан. 30 млн ₸-ге дейінгі дайын жаңа үй') },
  nauryz: { n: _('«Наурыз»', '«Наурыз»'), c: _('9%, для уязвимых категорий 7%. Взнос от 20%, новостройки. Набор в марте 2027', '9%, әлеуметтік осал топқа 7%. Жарна 20%-дан, жаңа үйлер. Қабылдау 2027 жылғы наурызда') },
  prom: { n: _('Промежуточный заём Отбасы банка', 'Отбасы банктің аралық қарызы'), c: _('8,5%, взнос 50%. Через 3 года ставка падает до 3,5–5%', '8,5%, жарна 50%. 3 жылдан кейін мөлшерлеме 3,5–5%-ға түседі') },
  bank: { n: _('Обычная ипотека банка', 'Банктің қарапайым ипотекасы'), c: _('Около 20%, до 20 лет, взнос от 20%', 'Шамамен 20%, 20 жылға дейін, жарна 20%-дан') },
};
/* числа и дефисы не рвутся на переносе строки */
const tie = (s) => s.replace(/(\d) (млн|лет|года|жыл)/g, '$1' + nb + '$2').replace(/млн ₸/g, 'млн' + nb + '₸').replace(/(\d)–(\d)/g, '$1\u2060–\u2060$2').replace(/([\d%₸])-(?=[а-яәіңғүұқөһ])/g, '$1\u2060-\u2060').replace(/(^|[\s(«\u00a0])(от|до|на|под|за|с|в|к|у|и|а|о|не|по|из) (?=[\dА-Яа-яё«])/gi, '$1$2' + nb);
for (const k in PG) PG[k].c = tie(PG[k].c);
const missText = (m) => ({ down: _('Добавьте ' + mln(round(m[1], 1e4)) + ' взноса', 'Жарнаға ' + mln(round(m[1], 1e4)) + ' қосыңыз'), new: _('Только новостройки', 'Тек жаңа үйлер'), price: _('Только до ' + mln(m[1]), 'Тек ' + mln(m[1]) + ' дейін'), own18: _('Если нет своего жилья', 'Баспанаңыз болмаса'), own5: _('Если 5 лет не было жилья', '5 жыл баспанаңыз болмаса'), max: _('Заём до ' + mln(m[1]), 'Қарыз ' + mln(m[1]) + ' дейін') }[m[0]]);

/* ползунок = размерная линия */
const range = (el, fn) => { const i = $('input', el), up = () => { i.parentElement.style.setProperty('--v', (i.value - i.min) / (i.max - i.min) * 100); fn && fn(+i.value); }; i.addEventListener('input', up); up(); return { set(v) { i.value = v; up(); }, get: () => +i.value, max(m) { i.max = m; up(); }, el: i }; };
const press = (box, fn, multi) => { box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !box.contains(b)) return; if (multi) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); else $$('button', box).forEach((x) => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v, b); }); };

/* настройки */
const theme = (t) => { H.dataset.theme = t; LS.set('theme', t); const m = $('meta[name=theme-color]'); m && (m.content = t === 'dark' ? '#0F0C38' : '#FFFFFF'); $$('[data-th]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.th === t)); dispatchEvent(new CustomEvent('be-theme', { detail: t })); };
const fsz = (v) => { H.dataset.fs = v; LS.set('fs', v); $$('[data-fz]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.fz === v)); };
D.addEventListener('click', (e) => {
  const o = e.target.closest('[data-open]'); if (o) { $$('dialog[open]').forEach((d) => d.close()); $('#' + o.dataset.open).showModal(); return; }
  if (e.target.closest('[data-close]') || e.target.tagName === 'DIALOG') { const d = e.target.closest('dialog'); d && d.close(); return; }
  const t = e.target.closest('[data-th]'); if (t) theme(t.dataset.th); const f = e.target.closest('[data-fz]'); if (f) fsz(+f.dataset.fz);
});
$$('[data-th]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.th === (H.dataset.theme || 'light'))); $$('[data-fz]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.fz === +(H.dataset.fs || 0)));
const hd = $('.hd'), sc = () => hd && hd.classList.toggle('on', scrollY > 6); addEventListener('scroll', sc, { passive: true }); sc();

/* квартира: файлы грузим только там, где она нужна */
const load = (s) => new Promise((ok, no) => { const x = D.createElement('script'); x.src = R + 'a/' + s + V; x.onload = ok; x.onerror = no; D.head.append(x); });
async function flat(stage, o = {}) {
  const fail = () => { const im = $$('img', stage); im.forEach((i) => { i.src = i.src.replace('/plan-', '/flat-'); }); stage.classList.remove('on'); };
  try {
    if (!window.BEFlat) await Promise.all([load('flat-data.js'), load('flat.js')]);
    const cv = $('canvas', stage), api = await window.BEFlat.mount(cv, { base: R + 'a/img/', v: V, theme: H.dataset.theme || 'light', onlost: fail, ...o });
    if (!api) { fail(); return null; } addEventListener('be-theme', (e) => api.theme(e.detail)); requestAnimationFrame(() => stage.classList.add('on')); return api;
  } catch (e) { fail(); return null; }
}

/* первый экран */
const hs = $('#hero-stage');
if (hs) flat(hs, { cam: 'plan', grow: 0, lamp: 0 }).then((a) => { if (!a) return; const go = () => { a.cam(matchMedia('(min-width:900px)').matches ? 'heroW' : 'hero', 2100); ['hall', 'living', 'kitchen', 'bath', 'kids', 'bed', 'balcony'].forEach((r, i) => a.room(r, true, 950, 420 + i * 170)); }; setTimeout(go, 500); });
const hp = $('#h-price');
if (hp) range(hp, (v) => { $('output', hp).innerHTML = mln(v * 1e6); LS.set('p', v * 1e6); $$('[data-plan]').forEach((a) => { a.href = LB + 'plan/?p=' + v; }); dispatchEvent(new CustomEvent('be-price', { detail: v * 1e6 })); });

/* программы на главной: взнос открывает окна */
const hl = $('#h-down');
if (hl) {
  let P = LS.get('p', 27e6), d = .35; const ul = $('#h-prog');
  const show = () => { const D0 = P * d; $('output', hl).innerHTML = Math.round(d * 100) + '%<small>' + mln(round(D0, 1e5)) + '</small>'; const a = C.programs({ P, D: D0, type: 'any', own: 'no' }); a.forEach((p) => { const li = $(`[data-id=${p.id}]`, ul); li.classList.toggle('on', p.ok); $('.v', li).innerHTML = p.ok ? `${tg(round(p.pay, 100))}<small>${_('в месяц', 'айына')}</small>` : missText(p.miss[0]); }); const n = a.filter((p) => p.ok).length; $('#h-n').textContent = _(`При цене ${mln(P)} доступно ${n} из 5`, `${mln(P)} пәтерге сай бағдарлама: ${n}${nb}/${nb}5`); };
  const r = range(hl, (v) => { d = v / 100; show(); }); addEventListener('be-price', (e) => { P = e.detail; show(); });
}

/* запись на консультацию */
const HOL = ['01-01', '01-02', '01-07', '03-08', '03-21', '03-22', '03-23', '05-01', '05-07', '05-09', '07-06', '08-30', '10-25', '12-16', '2027-01-04'];
const WD = _(['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], ['жс', 'дс', 'сс', 'ср', 'бс', 'жм', 'сн']), WDL = _(['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'], ['жексенбі', 'дүйсенбі', 'сейсенбі', 'сәрсенбі', 'бейсенбі', 'жұма', 'сенбі']);
const MN = _(['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан']), MS = _(['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'], ['қаң', 'ақп', 'нау', 'сәу', 'мам', 'мау', 'шіл', 'там', 'қыр', 'қаз', 'қар', 'жел']);
$$('.bk').forEach((bk) => {
  const now = new Date(Date.now() + 5 * 36e5), days = [], cur = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  for (let i = 0; days.length < 10 && i < 40; i++) { const d = new Date(+cur + i * 864e5), w = d.getUTCDay(), md = d.toISOString().slice(5, 10); if (w === 0 || w === 6 || HOL.includes(md) || HOL.includes(d.toISOString().slice(0, 10))) continue; if (i === 0 && now.getUTCHours() >= 15) continue; days.push([d, i === 0]); }
  const S = { d: 0, t: '11:00', f: 'office' }, dv = $('.days', bk), tv = $('.tms', bk);
  const times = () => { const from = days[S.d][1] ? now.getUTCHours() + 1 : 10, a = []; for (let h = Math.max(10, from); h <= 16; h++) a.push(h + ':00'); if (!a.includes(S.t)) S.t = a[0]; tv.innerHTML = a.map((t) => `<button type="button" data-v="${t}" aria-pressed="${t === S.t}">${t}</button>`).join(''); };
  const upd = () => { const d = days[S.d][0], day = kk ? `${d.getUTCDate()} ${MN[d.getUTCMonth()]}, ${WDL[d.getUTCDay()]}` : `${WDL[d.getUTCDay()]}, ${d.getUTCDate()} ${MN[d.getUTCMonth()]}`, n = ($('[name=name]', bk) || {}).value || ''; $('.go', bk).href = wa(_(`Здравствуйте, Айжан! Хочу записаться на бесплатную консультацию: ${day}, ${S.t}, ${S.f === 'office' ? 'в офисе' : 'онлайн'}.${n ? ' Меня зовут ' + n + '.' : ''}`, `Сәлеметсіз бе, Айжан! Тегін кеңеске жазылғым келеді: ${day}, ${S.t}, ${S.f === 'office' ? 'кеңседе' : 'онлайн'}.${n ? ' Менің атым ' + n + '.' : ''}`)); $('.sum', bk).textContent = `${day}, ${S.t}`; };
  dv.innerHTML = days.map(([d], i) => `<button type="button" data-v="${i}" aria-pressed="${i === 0}" aria-label="${WDL[d.getUTCDay()]}, ${d.getUTCDate()} ${MN[d.getUTCMonth()]}"><small>${WD[d.getUTCDay()]}</small><b>${d.getUTCDate()}</b><small>${MS[d.getUTCMonth()]}</small></button>`).join('');
  times(); upd(); press(dv, (v) => { S.d = +v; times(); upd(); }); press(tv, (v) => { S.t = v; upd(); }); press($('.fmt', bk), (v) => { S.f = v; upd(); }); const nm = $('[name=name]', bk); nm && nm.addEventListener('input', upd);
});
/* документы: отметки остаются в телефоне */
const dc = $('#docs'); if (dc) { const s = LS.get('docs', []); $$('input', dc).forEach((i) => { i.checked = s.includes(i.value); i.addEventListener('change', () => LS.set('docs', $$('input:checked', dc).map((x) => x.value))); }); }
window.BE = { $, $$, _, kk, LS, R, LB, V, sp, dec, mln, tg, round, wa, ic, yrs, mon, pl, PG, missText, tie, range, press, flat, MN, now: () => new Date(Date.now() + 5 * 36e5) };
dispatchEvent(new Event('be-ready'));
})();
