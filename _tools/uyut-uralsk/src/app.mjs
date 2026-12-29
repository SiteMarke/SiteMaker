/* «Уют», Уральск: поведение сайта. LANG, PRE, IX и UYUT_API подставляет сборка. */
/* global LANG, PRE, IX */
import { API, CFG, SITE, esc, nf, dc, ann, phone, fit, onSite, dayOf } from './core.mjs';
import { ctx, ic, MARK, card, status, dayChips, timeChips, NB, dg, mln } from './ui.mjs';
import * as P from './pages.mjs';
import { CityMap } from './citymap.mjs';
import { OFFICE } from './geo.mjs';
import { STAFF, OBJS } from './seed.mjs';
import { req, pic, DEMO, WA } from './net.mjs';

const D = document, H = D.documentElement, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)], page = H.dataset.page, CAT = page === 'kupit' || page === 'snyat';
const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem('ur_' + k)); return v ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('ur_' + k, JSON.stringify(v)); } catch (e) { /* память закрыта: сайт работает и так */ } } };
const S = { objs: OBJS, sold: [], team: STAFF, cfg: CFG }, c = ctx(LANG === 'kz', H.dataset.base, H.dataset.home, S, { pre: PRE, ix: IX, site: SITE, api: DEMO ? '' : API }), t = c.t;
const demoPic = {}; const img0 = c.img; c.img = (k) => (/^[0-9a-f-]{36}\.jpg$/.test(k) ? demoPic[k] || img0(k) : img0(k));

/* ---------- живые данные из CRM ---------- */
const take = (L) => { if (!L || !Array.isArray(L.objs)) return false; S.objs = L.objs; S.sold = L.sold || []; S.team = (L.team || []).length ? L.team : STAFF; S.cfg = c.cfg = { ...CFG, ...(L.cfg || {}) }; return true; };
const put = (n, h) => { const e = $(`[data-b="${n}"]`); if (e && e.innerHTML !== h) e.innerHTML = h; };
function paint() {
  $$('[data-phone]').forEach((e) => { e.textContent = `+${S.cfg.phone}`.replace(/^\+(\d)(\d{3})(\d{3})(\d{2})(\d{2})$/, '+$1 $2 $3 $4 $5'); }); $$('[data-phone],[data-tel]').forEach((e) => { e.href = 'tel:+' + S.cfg.phone; }); $$('[data-waq]').forEach((e) => { e.href = c.wa(c.hi); }); put('faddr', P.fAddr(c)); put('place', P.place(c)); put('team', P.team(c)); put('review', P.review(c));
  if (page === 'home') { const f = $('[data-find]'), v = f && Object.fromEntries(new FormData(f)); put('frieze', P.frieze(c)); put('cats', P.cats(c)); put('fresh', P.fresh(c)); put('rents', P.rents(c)); put('find', P.find(c)); finder(v); }
  if (page === 'ipoteka') put('loanfit', P.loanFit(c));
  if (CAT) { const f = $('[data-filter]'), v = f && Object.fromEntries(new FormData(f)), x = D.createElement('div'); x.innerHTML = (page === 'snyat' ? P.rent : P.buy)(c).h; const n = $('[data-b=buy]', x), o = $('[data-b=buy]'); if (n && o && n.innerHTML !== o.innerHTML) o.replaceWith(n); if (v && $('[data-filter]')) Object.entries(v).forEach(([k, y]) => fill1($('[data-filter]').elements[k], y)); filter(); }
  if (page === 'object') showOb(); if (page === 'izbrannoe') showFavs(); if (page === 'karta') pinsOn(); hearts(); loans();
}
async function pull() {
  if (WA) return;
  const old = LS.get('live'); if (old && !DEMO && take(old)) paint();
  try { const r = await req('/data', { signal: AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined }); if (!r.ok) return; const L = await r.json(), s = JSON.stringify(L); if (DEMO) for (const o of L.objs.concat(L.sold || [])) for (const p of o.ph || []) for (const k of [p.b, p.t]) if (/^[0-9a-f-]{36}\.jpg$/.test(k) && !demoPic[k]) demoPic[k] = await pic(k); if ((DEMO || s !== JSON.stringify(old)) && take(L)) { LS.set('live', L); paint(); } } catch (e) { if (page === 'object' && !$('.ob')) showOb(1); } // нет связи: остаются объекты из сборки
}
const hit = (k, a) => { req('/hit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k, ...(a ? { a: String(a) } : {}) }), keepalive: true }).catch(() => {}); };

/* ---------- настройки ---------- */
const theme = (v) => { LS.set('th', v); const d = v === 'dark' || (v === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches); H.dataset.theme = d ? 'dark' : 'light'; $$('[data-th]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.th === v)); };
const big = (v) => { LS.set('big', v); if (v) H.dataset.big = ''; else delete H.dataset.big; $$('[data-big]').forEach((b) => b !== H && b.setAttribute('aria-checked', !!v)); };
function toast(x) { $$('.toast').forEach((e) => e.remove()); const e = D.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = x; D.body.append(e); setTimeout(() => e.remove(), 2600); }

/* ---------- избранное ---------- */
let FV = LS.get('fav', []); const hearts = () => { $$('[data-fav]').forEach((b) => { const on = FV.includes(+b.dataset.fav); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? t('Убрать из избранного', 'Таңдаулыдан алып тастау') : t('В избранное', 'Таңдаулыға қосу')); }); $$('[data-fc]').forEach((e) => { e.textContent = FV.length || ''; }); };
function showFavs() { const L = FV.map((id) => S.objs.find((o) => +o.id === id && onSite(o))).filter(Boolean), e = $('[data-favs]'); if (!e) return; e.innerHTML = L.length ? `<div class="gd">${L.map((o) => card(c, o)).join('')}</div><p class="ftb" style="margin-top:28px"><a class="bt wa" target="_blank" rel="noopener" data-hit="wa" href="${c.wa(`${c.hi} ${t('Мне понравились:', 'Маған ұнағандар:')}\n${L.map((o) => c.full(o) + ' ' + c.link(o)).join('\n')}`.replace(/\u00a0/g, ' '))}">${ic('wa')}${t('Отправить список риелтору', 'Тізімді риелторға жіберу')}</a></p>` : `<p class="ld">${t('Нажмите на сердечко у квартиры, и она останется здесь.', 'Пәтердегі жүрекшені бассаңыз, ол осында сақталады.')}</p><p class="ftb" style="margin-top:20px"><a class="bt" href="${c.to('kupit/')}">${t('Смотреть квартиры', 'Пәтерлерді көру')}</a></p>`; hearts(); }

/* ---------- поиск и каталог ---------- */
const fill1 = (e, v) => { if (!e) return; if (e.type === 'checkbox') e.checked = !!v; else e.value = v; };
const nearTop = (o) => o.floors && o.floor === o.floors, roomsOk = (o, r) => !r || (o.kind !== 'room' && (+r === 4 ? o.rooms >= 4 : o.rooms === +r));
// поиск на главной: считает, сколько объектов подходит, и открывает каталог с этими условиями
function finder(v) {
  const f = $('[data-find]'); if (!f) return; const E = f.elements; if (v && v.deal) $$('[name=deal]', f).forEach((x) => { if (x.value === v.deal && !x.disabled) x.checked = true; });
  const rent = E.deal.value === 'rent'; if (rent !== !!f.rent || v) { f.rent = rent; E.max.innerHTML = P.priceOpts(c, rent); const d = E.dist.value; E.dist.innerHTML = P.distOpts(c, rent); E.dist.value = d; if (E.dist.selectedIndex < 0) E.dist.value = ''; f.action = c.to(rent ? 'snyat/' : 'kupit/'); }
  if (v) { for (const k of ['rooms', 'max', 'dist']) { E[k].value = v[k] || ''; if (E[k].selectedIndex < 0) E[k].value = ''; } }
  const top = +E.max.value * (rent ? 1e3 : 1e6), n = P.live(c).filter((o) => (o.deal !== 'sale') === rent && roomsOk(o, E.rooms.value) && (!top || (o.price && o.price <= top)) && (!E.dist.value || o.dist === E.dist.value)).length; f.none = !n; $('[data-fn]', f).textContent = n ? t('Показать ', 'Көрсету: ') + P.nObj(c, n) : t('Оставить заявку на подбор', 'Іздеуге өтінім қалдыру');
}
function find(f) { if (f.none) return $('#pick').scrollIntoView(); const u = new URLSearchParams(); for (const k of ['rooms', 'max', 'dist']) if (f.elements[k].value) u.set(k, f.elements[k].value); location.href = f.action + (String(u) ? '?' + u : ''); }
function filter() {
  const f = $('[data-filter]'), g = $('[data-b=grid]'), n = $('[data-count]'), rent = page === 'snyat'; if (!g) return; const v = f ? Object.fromEntries(new FormData(f)) : {}, m = parseFloat(String(v.max || '').replace(',', '.')) || 0, top = m * (rent ? 1e3 : 1e6);
  let L = P.live(c).filter((o) => (o.deal !== 'sale') === rent && (!v.kind || o.kind === v.kind) && roomsOk(o, v.rooms) && (!v.dist || o.dist === v.dist) && (!v.mort || o.mort) && (!v.fl || (o.floor && o.floor > 1 && (v.fl === 'nf' || !nearTop(o)))) && (!m || (o.price && o.price <= top)));
  const by = { a: (a, b) => (a.price || 1e15) - (b.price || 1e15), d: (a, b) => (b.price || 0) - (a.price || 0), q: (a, b) => (b.area || b.land || 0) - (a.area || a.land || 0) }[v.s]; if (by) L = [...L].sort(by);
  g.innerHTML = L.map((o, i) => card(c, o, i < 4)).join(''); if (n) n.textContent = L.length ? t(`Нашлось: ${L.length}`, `Табылды: ${L.length}`) : t('По этим условиям пока пусто. Измените их или оставьте заявку ниже.', 'Бұл шарттармен әзірге ештеңе жоқ. Шарттарды өзгертіңіз не төменде өтінім қалдырыңыз.'); hearts();
  if (f) { const u = new URLSearchParams(); Object.entries(v).forEach(([k, x]) => x && u.set(k, x)); try { history.replaceState(null, '', location.pathname + (String(u) ? '?' + u : '')); } catch (e) { /* в окне просмотра адрес менять нельзя */ } }
}

/* ---------- ипотека ---------- */
function loans() { $$('[data-loan]').forEach((f) => { if (f.on) return; f.on = 1; const go = () => { const v = Object.fromEntries(new FormData(f)), p = v.p * 1e6, s = p * (1 - v.f / 100), n = v.y * 12, m = ann(s, +v.r, n), o = (k, x) => { $(`[data-out=${k}]`, f).textContent = x; }; o('p', dc(+v.p, 1) + NB + 'млн' + NB + '₸'); o('f', v.f + '%, ' + mln(p - s)); o('y', c.kz ? v.y + ' жыл' : v.y + NB + (v.y % 10 === 1 && +v.y !== 11 ? 'год' : v.y % 10 > 1 && v.y % 10 < 5 && (v.y < 10 || v.y > 20) ? 'года' : 'лет')); o('r', dc(+v.r, 1) + '%'); $('[data-m]', f).textContent = nf(Math.round(m / 100) * 100) + NB + '₸'; $('[data-s]', f).textContent = nf(s) + NB + '₸'; $('[data-o]', f).textContent = nf(Math.max(0, m * n - s)) + NB + '₸'; $$('input[type=range]', f).forEach(track); $('[data-lw]', f).href = c.wa(t(`Здравствуйте! Хочу обсудить ипотеку: жильё ${dc(+v.p, 1)} млн, первый взнос ${v.f}%, срок ${v.y} лет, платёж около ${nf(m)} ₸.`, `Сәлеметсіз бе! Ипотеканы талқылағым келеді: баспана ${dc(+v.p, 1)} млн, бастапқы жарна ${v.f}%, мерзімі ${v.y} жыл, төлемі шамамен ${nf(m)} ₸.`).replace(/\u00a0/g, ' ')); }; f.addEventListener('input', go); go(); }); }
const track = (e) => e.style.setProperty('--v', ((e.value - e.min) / (e.max - e.min)) * 100 + '%');

/* ---------- заявки ---------- */
const mask = (v) => { let d = dg(v); if (!d) return ''; if (d[0] === '8') d = '7' + d.slice(1); if (d[0] !== '7') d = '7' + d; if (d[1] === '8') d = '7' + d.slice(2); if (d.length > 11 && d[1] === '7') d = d.slice(1); d = d.slice(0, 11); return '+7' + (d.length > 1 ? ' ' + d.slice(1, 4) : '') + (d.length > 4 ? ' ' + d.slice(4, 7) : '') + (d.length > 7 ? ' ' + d.slice(7, 9) : '') + (d.length > 9 ? ' ' + d.slice(9, 11) : ''); };
function forms(r = D) {
  $$('.fm', r).forEach((f) => {
    if (f.on) return; f.on = 1; const m = f.elements.max, out = $('[data-out=max]', f), show = () => { if (!m) return; track(m); const rent = f.elements.t && f.elements.t.value === 'rent'; out.textContent = +m.value >= +m.max ? t('любой', 'кез келген') : rent ? t(`до ${m.value} тысяч ₸ в месяц`, `айына ${m.value} мың ₸ дейін`) : t(`до ${dc(+m.value, 1)} млн ₸`, `${dc(+m.value, 1)} млн ₸ дейін`); };
    if (m) m.addEventListener('input', show); show();
    f.addEventListener('change', (e) => {
      const n = e.target.name, v = e.target.value, w = (k) => $(`[data-if=${k}]`, f); if (n === 'kind') { if (w('rooms')) w('rooms').hidden = v !== 'flat' && v !== 'house'; if (w('fl')) w('fl').hidden = v !== 'flat'; }
      if (n === 't' && m) { const rent = v === 'rent'; m.min = rent ? 50 : 3; m.max = rent ? 300 : 40; m.step = rent ? 10 : 0.5; m.value = rent ? 150 : 15; if (w('pay')) w('pay').hidden = rent; show(); }
      if (n === 'd') $('[data-tms]', f).innerHTML = timeChips(c, v, f.elements.tm && f.elements.tm.value);
      if (n === 't' && $('[data-pl]', f)) $('[data-pl]', f).textContent = v === 'lease' ? t('Желаемая цена, тысяч ₸ в месяц', 'Қалаған бағаңыз, айына мың ₸') : t('Желаемая цена, млн ₸', 'Қалаған бағаңыз, млн ₸');
    });
  });
}
const REFS = [[/instagram/, 'insta'], [/tiktok/, 'tiktok'], [/2gis/, 'gis'], [/krisha/, 'krisha'], [/whatsapp|wa\.me/, 'wa']], refOf = () => { const r = LS.get('ref') || ''; return r; };
if (!LS.get('ref')) { const r = REFS.find((x) => x[0].test(D.referrer + location.search)); if (r) LS.set('ref', r[1]); }
async function submit(f) {
  const v = Object.fromEntries(new FormData(f)), k = f.dataset.form, er = $('.er', f), go = $('.go', f), ph = phone(v.ph), num = (x) => parseFloat(String(x || '').replace(',', '.')) || 0, fail = (x, e) => { er.textContent = x; er.hidden = false; if (e) e.focus(); };
  er.hidden = true; if (!ph || ph.length < 11) return fail(t('Проверьте номер: нужно 11 цифр, например +7 701 234 56 78.', 'Нөмірді тексеріңіз: 11 сан керек, мысалы +7 701 234 56 78.'), f.elements.ph);
  const b = { k, n: v.n, ph, lang: c.kz ? 'kk' : 'ru', web: v.web, ref: refOf() }; let say = '';
  if (k === 'pick') {
    const rooms = new FormData(f).getAll('rooms').map(Number), rent = v.t === 'rent', any = +v.max >= +f.elements.max.max, rm = v.kind === 'flat' || v.kind === 'house' ? rooms : [], fl = v.kind === 'flat' ? v.fl : '', pay = rent ? '' : v.pay; b.want = { t: rent ? 'rent' : 'buy', kind: [v.kind], rooms: rm, fl, pay, ...(any ? {} : { max: v.max * (rent ? 1e3 : 1e6) }) };
    say = (rent ? t('Хочу снять: ', 'Жалдағым келеді: ') : t('Хочу купить: ', 'Сатып алғым келеді: ')) + [c.kind(v.kind).toLowerCase(), rm.length ? rm.map((r) => (r === 4 ? '4+' : r)).join(', ') + t(' комн.', ' бөлме') : '', { nf: t('не первый этаж', 'бірінші қабат емес'), nn: t('не первый и не последний этаж', 'бірінші де, соңғы да қабат емес') }[fl], any ? '' : rent ? t(`до ${v.max} тысяч в месяц`, `айына ${v.max} мыңға дейін`) : t(`до ${dc(+v.max, 1)} млн`, `${dc(+v.max, 1)} млн дейін`), { cash: t('наличные', 'қолма-қол'), loan: 'ипотека', otbasy: 'Отбасы банк' }[pay]].filter(Boolean).join(', ');
  }
  if (k === 'sell') { const ls = v.t === 'lease'; b.k = ls ? 'lease' : 'sell'; b.x = [c.kind(v.kind), v.addr, num(v.area) ? dc(num(v.area)) + ' м²' : '', num(v.price) ? (ls ? nf(num(v.price) < 1000 ? num(v.price) * 1e3 : num(v.price)) + ' ₸ в месяц' : dc(num(v.price), 2) + ' млн ₸') : ''].filter(Boolean).join(', '); say = (ls ? t('Хочу сдать: ', 'Жалға бергім келеді: ') : t('Хочу продать: ', 'Сатқым келеді: ')) + b.x; }
  if (k === 'show') { b.ob = f.dataset.ob; b.ask = { d: v.d, tm: v.tm }; const o = S.objs.find((x) => String(x.id) === String(b.ob)); say = t('Хочу посмотреть: ', 'Көргім келеді: ') + (o ? c.full(o) + ' ' + c.link(o) : '') + `, ${c.when(v.d)}, ${v.tm}`; }
  go.disabled = true; const txt = go.textContent; go.textContent = t('Отправляем…', 'Жіберілуде…'); let R = null; try { const r = await req('/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined }); R = await r.json(); if (!r.ok && R.error === 'many') { go.disabled = false; go.textContent = txt; return fail(t('Слишком много заявок подряд. Позвоните нам или напишите в WhatsApp.', 'Қатарынан тым көп өтінім. Бізге қоңырау шалыңыз не WhatsApp-қа жазыңыз.')); } if (!r.ok) R = null; } catch (e) { R = null; }
  const wa = c.wa(`${c.hi} ${say}${v.n ? `. ${t('Меня зовут', 'Атым')} ${v.n}` : ''}`.replace(/\u00a0/g, ' ')), st = $('span', Object.assign(D.createElement('div'), { innerHTML: status(c) })), open = st && st.className === 'on', box = D.createElement('div'); box.className = 'dn'; box.tabIndex = -1;
  box.innerHTML = R ? `<b>${t(`Заявка${R.no ? ' № ' + R.no : ''} у нас`, `Өтініміңіз қабылданды${R.no ? ', № ' + R.no : ''}`)}</b><p>${open ? t('Перезвоним в ближайшее время.', 'Жақын арада қоңырау шаламыз.') : st ? st.textContent + t('. Тогда и перезвоним.', '. Сол кезде қоңырау шаламыз.') : t('Перезвоним в рабочее время.', 'Жұмыс уақытында қоңырау шаламыз.')}</p><a class="bt wa" href="${wa}" target="_blank" rel="noopener" data-hit="wa">${ic('wa')}${t('Написать в WhatsApp, так быстрее', 'WhatsApp-қа жазу, солай тезірек')}</a>` : `<b>${WA ? t('Заявка готова', 'Өтінім дайын') : t('Не получилось отправить', 'Жіберілмеді')}</b><p>${WA ? t('Осталось отправить её в WhatsApp, текст уже написан.', 'Енді WhatsApp арқылы жіберіңіз, мәтіні дайын.') : t('Похоже, нет связи. Отправьте эту же заявку в WhatsApp, текст уже готов.', 'Байланыс жоқ сияқты. Осы өтінімді WhatsApp арқылы жіберіңіз, мәтіні дайын.')}</p><a class="bt wa" href="${wa}" target="_blank" rel="noopener">${ic('wa')}${t('Отправить в WhatsApp', 'WhatsApp-қа жіберу')}</a>`;
  f.replaceWith(box); box.focus({ preventScroll: true }); box.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

/* ---------- объект ---------- */
const obId = () => +(H.dataset.id || new URLSearchParams(location.search).get('id') || 0);
function showOb(off) {
  const id = obId(), o = S.objs.find((x) => +x.id === id) || S.sold.find((x) => +x.id === id), m = $('#m'); if (!o) { if (H.dataset.id && !off && $('.ob')) { const b = OBJS.find((x) => +x.id === id); if (b) { m.innerHTML = P.object(c, { ...b, st: 'off' }).h; hearts(); } return; } m.innerHTML = `<div class="w pg"><h1>${t('Объявление не найдено', 'Хабарландыру табылмады')}</h1><p class="ld">${off ? t('Нет связи с сервером. Обновите страницу чуть позже.', 'Сервермен байланыс жоқ. Сәл кейін бетті жаңартыңыз.') : t('Возможно, объект уже продан и снят с сайта.', 'Нысан сатылып, сайттан алынған болуы мүмкін.')}</p><p class="ftb" style="margin-top:22px"><a class="bt" href="${c.to('kupit/')}">${t('Смотреть другие', 'Басқаларын көру')}</a></p></div>`; return; }
  const p = P.object(c, o), x = D.createElement('div'); x.innerHTML = p.h; const f = $('.vs .fm'), busy = f && (f.elements.ph.value || f.contains(D.activeElement)); if ($('.ob') && ($('.ob').outerHTML === x.firstElementChild.outerHTML || busy || $('.vs .dn'))) return; m.innerHTML = p.h; D.title = p.t; forms(); loans(); hearts();
}
function viewer(o, i) {
  const L = o.ph, d = D.createElement('dialog'); d.className = 'vw'; d.setAttribute('aria-label', t('Просмотр фото', 'Фотоны көру')); d.innerHTML = `<div class="vh1"><span data-n></span><button class="ib" type="button" aria-label="${t('Закрыть', 'Жабу')}">${ic('x')}</button></div><button class="ib va p" type="button" aria-label="${t('Назад', 'Артқа')}">${ic('l')}</button><button class="ib va n" type="button" aria-label="${t('Вперёд', 'Алға')}">${ic('r')}</button><div class="vs1">${L.map((p, j) => `<figure><img ${Math.abs(j - i) < 2 ? '' : 'loading="lazy" '}src="${esc(c.img(p.b))}" alt="${esc(p.l ? c.room(p.l) : c.full(o))}"></figure>`).join('')}</div>`;
  D.body.append(d); d.showModal(); const s = $('.vs1', d), at = () => Math.round(s.scrollLeft / s.clientWidth), go = (n) => s.scrollTo({ left: Math.max(0, Math.min(L.length - 1, n)) * s.clientWidth, behavior: 'smooth' }), lab = () => { const n = at(); $('[data-n]', d).textContent = `${n + 1} ${t('из', '/')} ${L.length}${L[n] && L[n].l ? ', ' + c.room(L[n].l).toLowerCase() : ''}`; };
  s.style.scrollBehavior = 'auto'; s.scrollLeft = i * s.clientWidth; lab(); s.addEventListener('scroll', lab, { passive: true }); $('.vh1 .ib', d).onclick = () => d.close(); $('.p', d).onclick = () => go(at() - 1); $('.n', d).onclick = () => go(at() + 1); d.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(at() + 1); if (e.key === 'ArrowLeft') go(at() - 1); });
  let y0 = null; s.addEventListener('touchstart', (e) => { y0 = e.touches.length === 1 && (!window.visualViewport || visualViewport.scale < 1.05) ? e.touches[0] : null; }, { passive: true }); s.addEventListener('touchend', (e) => { const z = e.changedTouches[0]; if (y0 && z.clientY - y0.clientY > 110 && Math.abs(z.clientX - y0.clientX) < 60) d.close(); }, { passive: true }); d.addEventListener('close', () => { const g = $('[data-gl]'), b = g && g.children[at()]; d.remove(); if (b) { g.scrollTo({ left: b.offsetLeft - g.offsetLeft - parseFloat(getComputedStyle(g).paddingLeft), behavior: 'auto' }); b.focus({ preventScroll: true }); } });
}

/* ---------- карта ---------- */
let M, dealF = '';
function pinsOn() {
  const el = $('[data-map]'); if (!el) return; if (!M) { M = new CityMap($('.mpc', el), { kz: c.kz, thin: 1 }); const at = (e) => { const b = e.target.closest('[data-s]'), z = e.target.closest('[data-z]'), i = e.target.closest('[data-pin]'); if (z) M.zoom(+z.dataset.z > 0 ? 1.5 : 1 / 1.5); if (b) { dealF = b.dataset.s; $$('[data-s]', el).forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(1); } if (i) pick(+i.dataset.pin, 1); }; el.addEventListener('click', at); const l = $('[data-list]', el); let tm; l.addEventListener('scroll', () => { clearTimeout(tm); tm = setTimeout(() => { const r = l.getBoundingClientRect(), m = r.left + r.width / 2, b = [...l.children].find((x) => { const q = x.getBoundingClientRect(); return q.left <= m && q.right >= m; }); if (b && b.dataset.id && l.moved) pick(+b.dataset.id); }, 120); }, { passive: true }); l.addEventListener('pointerdown', () => { l.moved = 1; }); }
  const mk = (o) => { const e = D.createElement(o ? 'button' : 'span'); e.className = 'mk1' + (o ? (o.deal === 'sale' ? '' : ' rn') : ' of'); if (o) { e.type = 'button'; e.dataset.pin = o.id; e.setAttribute('aria-label', `${c.full(o)}, ${c.price(o)}`); e.textContent = c.short(o); } else e.innerHTML = MARK; return e; };
  const pick = (id, sc) => { $$('.mk1,.mi', el).forEach((e) => e.classList.toggle('on', +(e.dataset.pin || e.dataset.id) === id)); M.draw(); const o = S.objs.find((x) => +x.id === id); if (o && o.at) { const [x, y] = M.px(...o.at); if (x < 60 || y < 130 || x > M.w - 90 || y > M.h - 230) M.fly(o.at[0], o.at[1] + 70 / M.k); } if (sc) { const b = $(`.mi[data-id="${id}"]`, el); $('[data-list]', el).moved = 0; if (b) b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); } };
  function draw(f) { const L = P.live(c).filter((o) => o.at && (!dealF || (o.deal === 'sale') === (dealF === 'sale'))); M.clear(); M.pin(mk(), ...OFFICE); L.forEach((o) => M.pin(mk(o), ...o.at)); $('[data-list]', el).innerHTML = L.map((o) => `<a class="mi" data-id="${o.id}" href="${c.url(o)}">${(o.ph || [])[0] ? `<img src="${esc(c.img(o.ph[0].t))}" alt="" loading="lazy">` : `<span class="np">${MARK}</span>`}<span><b style="color:var(--ink)">${c.price(o)}</b>${esc(c.name(o))}<br>${c.facts(o).join(', ')}<br>${esc(c.addr(o) || c.dist(o))}</span></a>`).join('') || `<a class="mi" href="${c.to('')}#pick"><span class="mt">${t('Здесь пока пусто. Опишите, что ищете, и мы подберём.', 'Мұнда әзірге ештеңе жоқ. Не іздейтініңізді жазыңыз, табамыз.')}</span></a>`; if (f) M.fit(L.length ? L.map((o) => o.at) : [OFFICE], M.w > 700 ? [110, 110, 170, 70] : [150, 74, 200, 24], 0.9); }
  draw(!pinsOn.done); pinsOn.done = 1;
}

/* ---------- общий слушатель ---------- */
D.addEventListener('click', (e) => {
  const q = (s) => e.target.closest(s); let b;
  if ((b = q('[data-hit]'))) hit(b.dataset.hit, b.dataset.o);
  if (q('[data-menu]')) { const m = $('#menu'); m.showModal(); return; } if (q('[data-close]')) { q('dialog').close(); return; } if (e.target.id === 'menu') { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left) e.target.close(); } if (q('#menu nav a')) $('#menu').close();
  if ((b = q('[data-th]'))) return theme(b.dataset.th); if ((b = q('button[data-big]'))) return big(!('big' in H.dataset));
  if ((b = q('[data-fav]'))) { const id = +b.dataset.fav; FV = FV.includes(id) ? FV.filter((x) => x !== id) : [id, ...FV]; LS.set('fav', FV); hearts(); if (page === 'izbrannoe') showFavs(); else toast(FV.includes(id) ? t('Сохранили в избранном', 'Таңдаулыға сақталды') : t('Убрали из избранного', 'Таңдаулыдан алынды')); return; }
  if ((b = q('[data-gl] [data-i]'))) { const o = S.objs.find((x) => +x.id === obId()) || S.sold.find((x) => +x.id === obId()) || OBJS.find((x) => +x.id === obId()); if (o) viewer(o, +b.dataset.i); return; }
  if (q('[data-share]')) { const u = location.href.split('#')[0], T = D.title; if (navigator.share) navigator.share({ title: T, url: u }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(() => toast(t('Ссылка скопирована', 'Сілтеме көшірілді')), () => toast(u)); else toast(u); }
});
D.addEventListener('submit', (e) => { if (e.target.matches('.fm')) { e.preventDefault(); submit(e.target); } if (e.target.matches('[data-loan],[data-filter]')) e.preventDefault(); if (e.target.matches('[data-find]')) { e.preventDefault(); find(e.target); } });
D.addEventListener('input', (e) => { if (e.target.type === 'tel') { const x = e.target, end = x.selectionStart === x.value.length; if (end) x.value = mask(x.value); } if (e.target.closest('[data-filter]')) filter(); if (e.target.closest('[data-find]')) finder(); });
D.addEventListener('focusin', (e) => { if (e.target.type === 'tel' && !e.target.value) e.target.value = '+7 '; }); D.addEventListener('focusout', (e) => { if (e.target.type === 'tel' && dg(e.target.value).length < 2) e.target.value = ''; });

// страницы собраны заранее, а дни показа должны идти от сегодняшнего
const days = () => { const e = $('[data-dy]'); if (!e) return; const h = dayChips(c); if (e.innerHTML !== h) { e.innerHTML = h; $('[data-tms]').innerHTML = timeChips(c, $('[name=d]:checked', e).value); } };
theme(LS.get('th', 'light')); big(LS.get('big', false)); days(); forms(); hearts(); finder();
if (CAT) { const f = $('[data-filter]'), u = new URLSearchParams(location.search); if (f) u.forEach((v, k) => fill1(f.elements[k], v)); filter(); }
if (page === 'karta') pinsOn(); if (page === 'izbrannoe') showFavs(); if (page === 'object' && H.dataset.id) hearts(); loans();
$$('[data-status]').forEach((e) => { e.innerHTML = status(c); });
pull(); let seen = 0; try { seen = sessionStorage.getItem('ur_v'); sessionStorage.setItem('ur_v', '1'); } catch (e) { /* приватный режим */ } if (!seen) hit('visit'); if (page === 'object' && obId()) hit('ob', obId());
