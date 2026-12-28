import { ITEMS } from './items.mjs';
import { ORG, BASE } from './org.mjs';
import { T, money, mln, mlnShort, m2, num, addr, kindName, spec, floorS, payS, objLine, cxName, plru, mkrShort, nbh } from './i18n.mjs';
import { cover, tower, house, building } from './draw.mjs';
import { card, ic, wa } from './ui.mjs';
import { match, parse, str, sorts, EMPTY, has, pmt, loanBy } from './filter.mjs';

const D = document, H = D.documentElement, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const lang = H.lang, t = T[lang], ROOT = H.dataset.r, L = H.dataset.l, C = { lang, l: L, r: ROOT };
const mem = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* приватный режим */ } }, raw(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } } };
const by = (id) => ITEMS.find((o) => o.id === +id), slow = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- язык: меняется на той же странице, с теми же фильтрами и на том же месте ----------
D.addEventListener('click', (e) => { const a = e.target.closest('a[data-lang]'); if (!a) return; mem.raw('ku_lang', a.dataset.lang); try { sessionStorage.setItem('ku_y', location.pathname.replace(/\/ru\//, '/') + '|' + scrollY / Math.max(1, H.scrollHeight)); } catch { /* нет хранилища */ } a.href = a.getAttribute('href').split(/[?#]/)[0] + location.search + location.hash; });
try { const y = sessionStorage.getItem('ku_y'); sessionStorage.removeItem('ku_y'); if (y) { const [p, k] = y.split('|'); if (p === location.pathname.replace(/\/ru\//, '/') && +k > .01) addEventListener('load', () => scrollTo({ top: k * H.scrollHeight, behavior: 'instant' })); } } catch { /* нет хранилища */ }

// ---------- рисунки дорисовываются, когда карточка видна ----------
const paint = (e) => { const o = by(e.dataset.cv); if (o) { e.insertAdjacentHTML('afterbegin', cover(o, { pre: 'c' + (paint.n = (paint.n || 0) + 1) + '_' })); e.removeAttribute('data-cv'); } };
const io = 'IntersectionObserver' in window ? new IntersectionObserver((L2) => L2.forEach((x) => { if (x.isIntersecting) { io.unobserve(x.target); paint(x.target); } }), { rootMargin: '500px 300px' }) : null;
const covers = (r = D) => $$('[data-cv]', r).forEach((e) => (io ? io.observe(e) : paint(e)));

// ---------- избранное ----------
let fav = mem.get('ku_fav', []).filter((i) => by(i));
const marks = (r = D) => { $$('[data-fav]', r).forEach((b) => { const on = fav.includes(+b.dataset.fav); b.setAttribute('aria-pressed', on); const s = $('span', b); if (s) s.textContent = on ? t.favdel : t.favadd; else b.setAttribute('aria-label', on ? t.favdel : t.favadd); }); $$('[data-favn]').forEach((n) => { n.hidden = !fav.length; n.textContent = fav.length; }); };
const toast = (s) => { const e = $('#toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200); };

// ---------- окна ----------
const open = (id) => { const d = $('#' + id); if (d.open) return; $$('dialog[open]').forEach((x) => x.close()); d.showModal(); };
function video(code) { const f = $('#vid .vf'); f.innerHTML = `<iframe src="https://www.instagram.com/reel/${code}/embed/" title="${t.vidh}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen scrolling="no"></iframe>`; $('#vid .vi').href = `https://www.instagram.com/reel/${code}/`; open('vid'); }
$('#vid').addEventListener('close', () => { $('#vid .vf').innerHTML = ''; });
$$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));
D.addEventListener('click', async (e) => {
  const q = (s) => e.target.closest(s); let b;
  if ((b = q('[data-fav]'))) { e.preventDefault(); const id = +b.dataset.fav; fav = fav.includes(id) ? fav.filter((x) => x !== id) : [...fav, id]; mem.set('ku_fav', fav); marks(); if ($('#flist')) favPage(); } else if ((b = q('[data-video]'))) { e.preventDefault(); video(b.dataset.video); } else if ((b = q('[data-open]'))) open(b.dataset.open); else if ((b = q('[data-close]'))) b.closest('dialog').close();
  else if (q('[data-share]')) { const u = location.href.split(/[?#]/)[0]; try { if (navigator.share) await navigator.share({ title: D.title, url: u }); else { await navigator.clipboard.writeText(u); toast(t.copied); } } catch { /* отменили */ } }
});

// ---------- настройки ----------
$$('[data-set]').forEach((s) => { const k = 'ku_' + s.dataset.set, show = () => { const v = mem.raw(k) || (k === 'ku_theme' ? 'light' : 'n'); $$('button', s).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)); }; show(); s.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; mem.raw(k, b.dataset.v); show(); if (k === 'ku_text') H.dataset.text = b.dataset.v; else H.dataset.theme = b.dataset.v === 'auto' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light') : b.dataset.v; }); });

const hdr = $('#hdr'); if (hdr.classList.contains('over')) { const f = () => hdr.classList.toggle('on', scrollY > 40); f(); addEventListener('scroll', f, { passive: true }); }

// ---------- первый экран ----------
const street = $('#street');
if (street) {
  const B = $$('.bld', street), lit = (b, i) => setTimeout(() => b.classList.add('on'), slow ? 0 : 260 + i * 130);
  const phone = innerWidth < 760; if (phone) { const l = $('.lt', street); street.scrollLeft = l.offsetLeft - innerWidth * .5; }
  const vis = B.filter((b) => { const r = b.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth; }); vis.forEach(lit); B.filter((b) => !vis.includes(b)).forEach((b) => b.classList.add('on'));
  let x0 = null, s0 = 0; street.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { x0 = e.clientX; s0 = street.scrollLeft; } });
  addEventListener('pointermove', (e) => { if (x0 == null) return; if (Math.abs(e.clientX - x0) > 6) street.classList.add('drag'); street.scrollLeft = s0 - (e.clientX - x0); }); addEventListener('pointerup', () => { x0 = null; setTimeout(() => street.classList.remove('drag'), 30); });
  street.addEventListener('dragstart', (e) => e.preventDefault());
  const ar = $$('[data-str]'), up = () => { ar[0].disabled = street.scrollLeft < 8; ar[1].disabled = street.scrollLeft > street.scrollWidth - street.clientWidth - 8; const f = $('.far'); if (f) f.style.transform = `translateX(${-street.scrollLeft * .12}px)`; };
  ar.forEach((b) => b.addEventListener('click', () => street.scrollBy({ left: b.dataset.str * innerWidth * .6, behavior: 'smooth' }))); street.addEventListener('scroll', up, { passive: true }); up();
}
const find = $('#find');
if (find) {
  const get = () => { const f = EMPTY(), d = new FormData(find); f.k = d.get('k'); f.r = d.getAll('r').map(Number); if (d.get('m')) f.m = [d.get('m')]; f.to = +d.get('to') || 0; return f; };
  const up = () => { const c = get().k === 'commercial'; $('.fr', find).style.opacity = c ? .4 : 1; $$('.fr input', find).forEach((i) => { i.disabled = c; }); $('[data-n]', find).textContent = t.show(ITEMS.filter((o) => match(o, get())).length); };
  find.addEventListener('change', up); up(); find.addEventListener('submit', (e) => { e.preventDefault(); location.href = `${L}katalog/?${str(get())}`; });
}

// ---------- карты ----------
let mapMod; const mapLib = () => (mapMod ||= import('./map.mjs'));
const whenSeen = (el, f) => { if (!el) return; if (!io) return f(); const o = new IntersectionObserver((x) => { if (x.some((q) => q.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: '400px' }); o.observe(el); };
const row = (o) => `<a href="${L}o/${o.id}/"><b>${o.mkr ? `${mkrShort(o.mkr, lang)}-${o.house}` : o.pl[lang]}</b><span>${kindName(o, lang)}, ${spec(o, lang)}${o.cx ? '<br>' + cxName(o, lang) : ''}</span><em>${mln(o.price)}</em></a>`;
const goItems = (l) => { if (l.length === 1) location.href = `${L}o/${l[0].id}/`; else location.href = `${L}katalog/?q=${encodeURIComponent(l[0].mkr + '-' + l[0].house)}`; };
whenSeen($('#hmap'), async () => {
  const { CityMap } = await mapLib(), box = $('#pick'), chips = $$('#dst a');
  const show = (m) => { chips.forEach((a) => a.classList.toggle('on', a.dataset.m === m)); box.innerHTML = m ? ITEMS.filter((o) => (o.mkr || '-') === m).sort(sorts.low).map(row).join('') + `<p><a class="go" style="display:inline-flex;background:none;color:var(--lit);padding:6px 0" href="${L}katalog/?m=${encodeURIComponent(m)}">${t.seeall}${ic('arr')}</a></p>` : ''; };
  const near = () => { if (innerWidth <= 980 && box.firstChild && box.getBoundingClientRect().top > innerHeight - 200) $('#hmap').scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  const map = new CityMap($('#hmap'), { items: ITEMS, lang, root: ROOT, onPick: (m) => { show(m); near(); }, onItem: goItems });
  $('#dst').addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); const m = a.dataset.m; if (a.classList.contains('on')) { show(null); map.home(); return; } show(m); if (m === '-') { map.sel = null; map.home(); } else map.pick(m); near(); });
});
whenSeen($('#omap'), async () => {
  const { CityMap, proj } = await mapLib(), id = (H.dataset.p.match(/^o\/(\d+)/) || [])[1];
  new CityMap($('#omap'), id ? { items: ITEMS, lang, root: ROOT, focus: by(id), onItem: goItems } : { items: [], lang, root: ROOT, office: proj([ORG.ll[0] * 1e5 - 4360000, ORG.ll[1] * 1e5 - 5110000]) });
});

// ---------- каталог ----------
const flt = $('#flt');
if (flt) {
  let f = parse(new URLSearchParams(location.search)), cmap; const list = $('#list'), q = $('#q'), sort = $('#sort');
  const cards = new Map($$('.card', list).map((c) => [+c.dataset.id, c]));
  const fill = () => { $$('[name=k]', flt).forEach((i) => { i.checked = i.value === f.k; }); ['r', 'm', 'p', 'fl', 'x'].forEach((n) => $$(`[name=${n}]`, flt).forEach((i) => { i.checked = f[n].map(String).includes(i.value); })); [['from', 'млн'], ['to', 'млн'], ['a', 'м²']].forEach(([n, u]) => { const e = flt.elements[n], v = f[n] || ''; if (v && ![...e.options].some((x) => +x.value === v)) e.add(new Option(`${String(v).replace('.', ',')} ${u}`, v)); e.value = v; }); if (q.value.trim() !== f.q) q.value = f.q; sort.value = f.s; };
  const read = () => { const d = new FormData(flt), v = f.v; f = { ...EMPTY(), k: d.get('k') || '', r: d.getAll('r').map(Number), m: d.getAll('m'), p: d.getAll('p'), fl: d.getAll('fl'), x: d.getAll('x'), from: +d.get('from') || 0, to: +d.get('to') || 0, a: +d.get('a') || 0, q: q.value.trim(), s: sort.value, v }; };
  const chips = () => { const c = [], add = (s, g) => c.push([s, g]); if (f.k) add({ flat: t.flat, house: t.house, commercial: t.comm }[f.k], () => { f.k = ''; }); f.r.forEach((r) => add(`${r >= 4 ? '4+' : r} ${lang === 'kk' ? 'бөлме' : 'комн.'}`, () => { f.r = f.r.filter((x) => x !== r); })); f.m.forEach((m) => add(m === '-' ? t.mapout : `${mkrShort(m, lang)} ${lang === 'kk' ? 'ш/а' : 'мкр'}`, () => { f.m = f.m.filter((x) => x !== m); })); if (f.from) add(t.from(String(f.from).replace('.', ',')), () => { f.from = 0; }); if (f.to) add(t.upto(String(f.to).replace('.', ',')), () => { f.to = 0; }); if (f.a) add(`${t.aream} ${f.a} м²`, () => { f.a = 0; }); f.p.forEach((p) => add(p === 'ip' ? t.pay_ip : t.pay_swap, () => { f.p = f.p.filter((x) => x !== p); })); f.x.forEach((p) => add({ drop: t.pay_drop, fin: t.qfin, new: t.qnew }[p], () => { f.x = f.x.filter((x) => x !== p); })); f.fl.forEach((p) => add(p === 'nf' ? t.fl1 : t.fll, () => { f.fl = f.fl.filter((x) => x !== p); })); if (f.q) add(`«${f.q.replace(/[<>&]/g, '')}»`, () => { f.q = ''; q.value = ''; }); return c; };
  const wantText = () => t.w_find + ' ' + chips().map((c) => c[0]).join(', ');
  function run(push = true) {
    const R = ITEMS.filter((o) => match(o, f)).sort(sorts[f.s] || sorts.new); list.replaceChildren(...R.map((o) => cards.get(o.id))); covers(list);
    $('#cnt').textContent = t.found(R.length); $('#none').hidden = !!R.length; $('#fshow').textContent = t.show(R.length); $('#askw').href = wa(ORG.phone, wantText());
    const c = chips(), act = $('#act'); act.innerHTML = c.map((x, i) => `<button type="button" data-i="${i}">${x[0]}${ic('x')}</button>`).join('') + (c.length > 1 ? `<button type="button" data-i="all">${t.reset}</button>` : ''); act.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i === 'all') { const { v, s } = f; f = { ...EMPTY(), v, s }; q.value = ''; } else c[b.dataset.i][1](); fill(); run(); };
    const n = $('#fopen b'); n.hidden = !c.length; n.textContent = c.length;
    $$('#vw button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === f.v)); $('#cmapw').hidden = f.v !== 'map';
    if (f.v === 'map') mapLib().then(({ CityMap }) => { if (!cmap) cmap = new CityMap($('#cmap'), { items: R, lang, root: ROOT, onPick: (m) => { f.m = m ? [m] : []; fill(); run(); }, onItem: goItems }); else cmap.set(R); const one = f.m.length === 1 && f.m[0] !== '-' ? f.m[0] : null; const go = () => { if (!cmap.G) return setTimeout(go, 80); if (cmap.sel !== one) { if (one) cmap.pick(one); else cmap.home(); } }; go(); });
    if (push) { const s = str(f); history.replaceState(null, '', location.pathname + (s ? '?' + s : '')); }
    $$('.tab [data-tab], .nav a').forEach((a) => { const m = /v=map/.test(a.getAttribute('href')); if (/katalog\/(\?v=map)?$/.test(a.getAttribute('href'))) a.toggleAttribute('aria-current', m === (f.v === 'map')); });
  }
  fill(); run(false); flt.addEventListener('change', () => { read(); run(); }); let tm; q.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { read(); run(); }, 160); }); sort.addEventListener('change', () => { read(); run(); });
  const sheet = (on) => D.body.classList.toggle('fopen', on); $('#fopen').onclick = () => sheet(true); $('#fclose').onclick = () => sheet(false); flt.addEventListener('submit', (e) => { e.preventDefault(); sheet(false); scrollTo({ top: 0, behavior: 'smooth' }); }); D.body.addEventListener('click', (e) => { if (e.target === D.body) sheet(false); }); addEventListener('keydown', (e) => { if (e.key === 'Escape') sheet(false); });
  $('#freset').onclick = () => { const { v, s } = f; f = { ...EMPTY(), v, s }; q.value = ''; fill(); run(); }; $('#vw').onclick = (e) => { const b = e.target.closest('button'); if (b) { f.v = b.dataset.v; run(); } };
}

// ---------- продать: дом рисуется по тому, что вписали ----------
const sf = $('#sform');
if (sf) {
  const key = (s) => { const u = s.toUpperCase().replace(/A/g, 'А').replace(/B|V/g, 'В'), z = u.match(/Ш[ЫІИ][ҒГ][ЫІИ]С\D*(\d)/); if (z) return 'Ш' + z[1]; const m = u.match(/(\d+)\s*-?\s*([АБВ])?/); return m ? m[1] + (m[2] || '') : ''; };
  const val = () => { const d = Object.fromEntries(new FormData(sf)); const n = (v) => parseFloat(String(v || '').replace(',', '.')) || 0; let fs = Math.min(20, Math.max(1, Math.round(n(d.fs)) || 9)), fl = Math.min(20, Math.max(1, Math.round(n(d.f)) || 1)); if (fl > fs) fs = fl; return { k: d.k, m: key(d.m || ''), mr: (d.m || '').trim().replace(/[<>&"]/g, ''), h: (d.h || '').trim().replace(/[<>&"]/g, ''), r: +d.r || 3, f: fl, fs, a: n(d.a), p: n(d.p) }; };
  const view = $('#sview'); let last = '';
  const up = () => {
    const v = val(), flat = v.k === 'flat'; $$('.nf', sf).forEach((e) => { e.style.opacity = v.k === 'house' ? .4 : 1; $('input', e).disabled = v.k === 'house'; });
    const o = { id: 900 + (parseInt(v.h) || 0) % 90, kind: v.k, use: 'shop', rooms: v.r, area: v.a || 70, floor: v.f, floors: Math.max(2, v.fs), house: v.h, t: [] };
    const sig = JSON.stringify(o); if (sig !== last) { last = sig; const w = view.clientWidth || 560, hh = view.clientHeight || 480, W = 700, Hh = Math.round(W * hh / w); $('svg', view)?.remove(); view.insertAdjacentHTML('afterbegin', cover(o, { w: W, h: Hh, pre: 'v', big: .7, x: null, maxk: 2.6, part: .5, ruler: flat })); }
    let pl = $('.pl', view); if (!pl) { pl = D.createElement('div'); pl.className = 'pl'; view.append(pl); } pl.innerHTML = `<b>${(v.mr ? (v.m.startsWith('Ш') ? '' : v.m) : '17')}${v.m.startsWith('Ш') ? '' : '-'}${v.h || (v.mr ? '…' : '94')}</b><span>${{ flat: t.yours, house: t.yoursh, commercial: t.yoursc }[v.k]}</span>`;
    const same = ITEMS.filter((x) => x.kind === v.k && (v.k === 'commercial' || (v.r >= 4 ? x.rooms >= 4 : x.rooms === v.r))); let S = same.filter((x) => x.mkr === v.m), w = v.m ? t.estw(mkrShort(v.m, lang)) : ''; if (!S.length) { S = same; w = t.estc; } const P = S.map((x) => x.price).sort((a, b) => a - b); $('#est').textContent = v.m && P.length ? t.est(P.length, mln(P[0]), mln(P[P.length - 1]), w) : t.est0;
  };
  sf.addEventListener('input', up); sf.addEventListener('change', up); up(); new ResizeObserver(() => { last = ''; up(); }).observe(view);
  sf.addEventListener('submit', (e) => { e.preventDefault(); const v = val(), kk = lang === 'kk', a = []; a.push({ flat: kk ? `${v.r >= 5 ? '5+' : v.r} бөлмелі пәтер` : `${v.r >= 5 ? '5+' : v.r}-комнатная квартира`, house: kk ? `жеке үй, ${v.r} бөлме` : `дом, комнат: ${v.r}`, commercial: kk ? 'коммерциялық үй-жай' : 'коммерческое помещение' }[v.k]); if (v.mr) a.push(kk ? `${v.mr} ш/а${v.h ? `, ${v.h}-үй` : ''}` : `${v.mr} мкр${v.h ? `, дом ${v.h}` : ''}`); if (v.k !== 'house') a.push(`${v.f}/${v.fs} ${kk ? 'қабат' : 'этаж'}`); if (v.a) a.push(m2(v.a)); if (v.p) a.push(`${t.w_want.toLowerCase()}: ${String(v.p).replace('.', ',')} млн ₸`); window.open(wa(ORG.phone, `${t.w_sell} ${a.join(', ')}.`), '_blank', 'noopener'); });
}

// ---------- ипотека ----------
const fillR = (i) => i.style.setProperty('--p', ((i.value - i.min) / (i.max - i.min)) * 100 + '%'), pc = (v) => String(v).replace('.', ',') + '%';
const mb = $('#mort');
if (mb) {
  const F = $('form', mb), full = mb.dataset.full, ips = ITEMS.filter((o) => o.pay === 'ip' && o.kind === 'flat'); const sv = mem.get('ku_mort', null); if (sv) for (const k in sv) if (F.elements[k]) F.elements[k].value = sv[k];
  const up = () => {
    const v = Object.fromEntries(['pay', 'dp', 'yr', 'rt'].map((k) => [k, +F.elements[k].value])); $$('input', F).forEach(fillR); mem.set('ku_mort', v);
    const loan = loanBy(v.pay * 1000, v.rt, v.yr), max = loan / (1 - v.dp / 100); const O = { pay: money(v.pay * 1000), dp: pc(v.dp), yr: t.yr(v.yr), rt: pc(v.rt) }; $$('[data-o]', mb).forEach((o) => { o.textContent = O[o.dataset.o]; });
    $('[data-max]', mb).textContent = (lang === 'kk' ? '' : 'до ') + mln(max) + (lang === 'kk' ? '-ге дейін' : ''); $('[data-dp]', mb).textContent = mln(max - loan); $('[data-loan]', mb).textContent = mln(loan);
    const R = ips.filter((o) => o.price <= max).sort(sorts.high), n = full ? 8 : 3; $('[data-fit]', mb).textContent = t.m_fit(R.length); const box = $('[data-list]', mb);
    box.innerHTML = R.length ? R.slice(0, n).map((o) => `<a href="${L}o/${o.id}/"><div class="cv" data-cv="${o.id}"></div><span>${o.rl || o.rooms}${lang === 'kk' ? ' бөлме' : '-комн.'}, ${m2(o.area)}<i>${nbh(addr(o, lang))}</i></span><em>${mlnShort(o.price)}</em></a>`).join('') : `<p class="fn">${t.m_none}</p>`; covers(box);
    const g = $('[data-go]', mb); g.hidden = R.length <= n; g.href = `${L}katalog/?k=flat&p=ip&to=${Math.floor(max / 1e5) / 10}&s=high`;
  };
  F.addEventListener('input', up); up();
}
const oc = $('#calc');
if (oc) { const F = $('form', oc), P = +oc.dataset.price, sv = mem.get('ku_mort', {}); ['dp', 'yr', 'rt'].forEach((k) => { if (sv[k]) F.elements[k].value = sv[k]; }); const up = () => { const v = (k) => +F.elements[k].value; $$('input', F).forEach(fillR); const O = { dp: `${pc(v('dp'))}, ${mlnShort(P * v('dp') / 100)}`, yr: t.yr(v('yr')), rt: pc(v('rt')) }; $$('[data-o]', oc).forEach((o) => { o.textContent = O[o.dataset.o]; }); $('[data-m]', oc).textContent = money(Math.round(pmt(P * (1 - v('dp') / 100), v('rt'), v('yr')) / 1000) * 1000); }; F.addEventListener('input', up); up(); }

// ---------- избранное и сравнение ----------
function favPage() {
  const R = fav.map(by).filter(Boolean), li = $('#flist'); li.innerHTML = R.map((o) => card(o, C, { h: 'h2' })).join(''); $('#fnone').hidden = !!R.length; const s = $('#favsend'); s.hidden = !R.length;
  s.href = wa(ORG.phone, t.w_fav + '\n' + R.map((o, i) => `${i + 1}) ${objLine(o, lang)}\n${BASE}${lang === 'ru' ? 'ru/' : ''}o/${o.id}/`).join('\n')); const cm = $('#fcmp'); cm.hidden = R.length < 2;
  if (R.length > 1) { const A = R.slice(0, 6), low = (g) => { const v = A.map(g), b = Math.min(...v.filter((x) => x > 0)); return v.map((x) => x === b); }, hi = (g) => { const v = A.map(g), b = Math.max(...v); return v.map((x) => x === b); }; const tr = (n, g, b) => `<tr><th>${n}</th>${A.map((o, i) => `<td${b && b[i] ? ' class="best"' : ''}>${g(o) || '—'}</td>`).join('')}</tr>`; const mm = (o) => (o.area ? o.price / o.area : 0);
    $('table', cm).innerHTML = `<thead><tr><th></th>${A.map((o) => `<th><a href="${L}o/${o.id}/">${o.mkr ? mkrShort(o.mkr, lang) + '-' + o.house : o.pl[lang]}</a></th>`).join('')}</tr></thead><tbody>${tr(t.c_price, (o) => mln(o.price), low((o) => o.price))}${tr(t.c_m2, (o) => (o.area ? money(Math.round(mm(o) / 1000) * 1000) : ''), low(mm))}${tr(t.c_area, (o) => (o.area ? m2(o.area) : ''), hi((o) => o.area || 0))}${tr(t.c_floor, (o) => floorS(o, lang))}${tr(t.c_pay, (o) => payS(o, lang))}</tbody>`; }
  covers(li); marks();
}
if ($('#flist')) favPage();
covers(); marks();
