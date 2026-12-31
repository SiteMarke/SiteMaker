import { ITEMS, ORG, BASE } from './data.mjs';
import { T, TAG, L, mln, money, num, m2, landS, kindName, spec, addr, price, line, dkName } from './i18n.mjs';
import { ic, wa } from './ui.mjs';
import { match, parse, str, sorts, EMPTY, pmt, loanBy } from './filter.mjs';
const D = document, H = D.documentElement, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const lang = H.lang, t = T[lang], kk = lang === 'kk', ROOT = H.dataset.r, LL = H.dataset.l, by = (id) => ITEMS.find((o) => o.id === +id);
const mem = { raw(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } }, get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { mem.raw(k, JSON.stringify(v)); } };

// язык меняется на той же странице, с теми же фильтрами и на том же месте
D.addEventListener('click', (e) => { const a = e.target.closest('a[data-lang]'); if (!a) return; mem.raw('ts_lang', a.dataset.lang); try { sessionStorage.setItem('ts_y', location.pathname.replace('/ru/', '/') + '|' + scrollY / Math.max(1, H.scrollHeight)); } catch { /* нет хранилища */ } a.href = a.getAttribute('href').split(/[?#]/)[0] + location.search + location.hash; });
try { const y = sessionStorage.getItem('ts_y'); sessionStorage.removeItem('ts_y'); if (y) { const [p, k] = y.split('|'); if (p === location.pathname.replace('/ru/', '/') && +k > .01) addEventListener('load', () => scrollTo({ top: k * H.scrollHeight, behavior: 'instant' })); } } catch { /* нет хранилища */ }

// избранное
let fav = mem.get('ts_fav', []).filter(by);
const marks = () => { $$('[data-fav]').forEach((b) => { const on = fav.includes(+b.dataset.fav); b.setAttribute('aria-pressed', on); if (!$('span', b)) b.setAttribute('aria-label', on ? t.favdel : t.favadd); }); $$('[data-favn]').forEach((n) => { n.hidden = !fav.length; n.textContent = fav.length; }); if ($('#flist')) favPage(); };
const toast = (s) => { const e = $('#toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200); };
function favPage() { const li = $('#flist'); $$('.card', li).forEach((c) => { c.hidden = !fav.includes(+c.dataset.id); }); $('#fnone').hidden = !!fav.length; const s = $('#favsend'); s.hidden = !fav.length; s.href = wa(ORG.phone, t.w_fav + '\n' + fav.map(by).map((o, i) => `${i + 1}) ${line(o, lang)}\n${BASE}${kk ? '' : 'ru/'}n/${o.id}/`).join('\n')); }

// окна, видео, общие кнопки
const open = (id) => { const d = $('#' + id); if (d.open) return; $$('dialog[open]').forEach((x) => x.close()); d.showModal(); };
function video(v) { $('#vid .vf').innerHTML = `<iframe src="https://www.instagram.com/reel/${v}/embed/" title="${t.vidh}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen scrolling="no"></iframe>`; $('#vid .vi').href = `https://www.instagram.com/reel/${v}/`; open('vid'); }
$('#vid').addEventListener('close', () => { $('#vid .vf').innerHTML = ''; });
$$('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));
D.addEventListener('click', async (e) => {
  const q = (s) => e.target.closest(s); let b;
  if ((b = q('[data-fav]'))) { const i = +b.dataset.fav; fav = fav.includes(i) ? fav.filter((x) => x !== i) : [...fav, i]; mem.set('ts_fav', fav); marks(); } else if ((b = q('[data-video]'))) video(b.dataset.video); else if ((b = q('[data-open]'))) open(b.dataset.open); else if ((b = q('[data-close]'))) b.closest('dialog').close();
  else if (q('[data-share]')) { const u = location.href.split(/[?#]/)[0]; try { if (navigator.share) await navigator.share({ title: D.title, url: u }); else { await navigator.clipboard.writeText(u); toast(t.copied); } } catch { /* отменили */ } }
});
$$('[data-set]').forEach((s) => { const k = 'ts_' + s.dataset.set, show = () => { const v = mem.raw(k) || (k === 'ts_theme' ? 'light' : 'n'); $$('button', s).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)); }; show(); s.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; mem.raw(k, b.dataset.v); show(); $$('button', s).forEach((x) => x.setAttribute('aria-pressed', x === b)); if (k === 'ts_text') H.dataset.text = b.dataset.v; else H.dataset.theme = b.dataset.v === 'auto' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light') : b.dataset.v; }); });

// карты
const mapLib = () => import('./map.mjs');
const seen = (el, f) => { if (!el) return; const o = new IntersectionObserver((x) => { if (x.some((q) => q.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: '300px' }); o.observe(el); };
const pop = $('#pop');
const showPop = (o) => { if (!pop) return; pop.hidden = !o; if (!o) return; pop.innerHTML = `<button class="ib" type="button" data-px aria-label="${t.close}">${ic('x')}</button><p class="pr">${price(o, lang)}</p><b>${kindName(o, lang)}</b><p>${addr(o, lang)}</p><p class="sp">${spec(o, lang)}</p><div class="g2"><a class="btn gr" href="${LL}n/${o.id}/">${t.open}</a><button class="btn" type="button" data-video="${o.v}">${ic('play')}${t.video}</button></div>`; };
let hmap, cmap; pop?.addEventListener('click', (e) => { if (e.target.closest('[data-px]')) (cmap || hmap).pick(null); });
const find = $('#find');
if (find) {
  const get = () => { const f = EMPTY(), d = new FormData(find); f.k = d.get('k') || ''; if (d.get('m')) f.m = [d.get('m')]; f.to = +d.get('to') || 0; return f; }, R = () => ITEMS.filter((o) => match(o, get()));
  const up = (e) => { const r = R(); $('[data-n]', find).textContent = t.show(r.length); if (e && hmap) hmap.set(r); };
  find.addEventListener('change', up); up(); find.addEventListener('submit', (e) => { e.preventDefault(); location.href = `${LL}katalog/?${str(get())}`; });
  mapLib().then(({ CityMap }) => { const side = () => (innerWidth >= 960 ? [84, 70, 40, $('.hp').getBoundingClientRect().right + 60] : [56, 74, 30, 48]); hmap = new CityMap($('#hmap'), { items: R(), lang, root: ROOT, pad: side, onSel: showPop }); });
}
seen($('#omap'), () => mapLib().then(({ CityMap }) => { const id = (H.dataset.p.match(/^n\/(\d+)/) || [])[1]; new CityMap($('#omap'), id ? { items: [], focus: by(id), lang, root: ROOT } : { items: [], office: ORG.ll, lang, root: ROOT }); }));

// каталог
const flt = $('#flt');
if (flt) {
  let f = parse(new URLSearchParams(location.search)); const list = $('#list'), q = $('#q'), sort = $('#sort'), cards = new Map($$('.card', list).map((c) => [+c.dataset.id, c]));
  const fill = () => { $$('[name=kk]').forEach((i) => { i.checked = i.value === f.k; }); ['r', 'm', 't'].forEach((n) => $$(`[name=${n}]`, flt).forEach((i) => { i.checked = f[n].map(String).includes(i.value); })); ['from', 'to'].forEach((n) => { const e = flt.elements[n], v = f[n] || ''; if (v && ![...e.options].some((x) => +x.value === v)) e.add(new Option(num(v) + ' млн', v)); e.value = v; }); if (q.value.trim() !== f.q) q.value = f.q; sort.value = f.s; };
  const read = () => { const d = new FormData(flt); f = { ...f, k: $('[name=kk]:checked')?.value || '', r: d.getAll('r').map(Number), m: d.getAll('m'), t: d.getAll('t'), from: +d.get('from') || 0, to: +d.get('to') || 0, q: q.value.trim(), s: sort.value }; };
  const chips = () => { const c = [], add = (s, g) => c.push([s, g]); if (f.from) add(kk ? `${num(f.from)} млн-нан` : `от ${num(f.from)} млн`, () => { f.from = 0; }); if (f.to) add(t.upto(num(f.to)), () => { f.to = 0; }); f.r.forEach((r) => add(kk ? `${r >= 5 ? '5+' : r} бөлме` : `${r >= 5 ? '5+' : r} комн.`, () => { f.r = f.r.filter((x) => x !== r); })); f.m.forEach((m) => add(dkName(m, lang), () => { f.m = f.m.filter((x) => x !== m); })); f.t.forEach((k) => add(k === 'drop' ? (kk ? 'Бағасы түскен' : 'Цена снижена') : TAG[k][L[lang]], () => { f.t = f.t.filter((x) => x !== k); })); if (f.q) add(`«${f.q.replace(/[<>&"]/g, '')}»`, () => { f.q = ''; q.value = ''; }); return c; };
  function run(push = true) {
    const R = ITEMS.filter((o) => match(o, f)).sort(sorts[f.s] || sorts.new); list.replaceChildren(...R.map((o) => cards.get(o.id))); $('#cnt').textContent = t.found(R.length); $('#none').hidden = !!R.length; $('#fshow').textContent = t.show(R.length);
    const c = chips(), act = $('#act'), K = { flat: t.flat, house: t.house, land: t.land, biz: t.biz }[f.k]; $('#askw').href = wa(ORG.phone, `${t.w_find} ${[K, ...c.map((x) => x[0])].filter(Boolean).join(', ')}`);
    act.innerHTML = c.map((x, i) => `<button type="button" data-i="${i}">${x[0]}${ic('x')}</button>`).join('') + (c.length > 1 ? `<button type="button" class="cl2" data-i="all">${t.reset}</button>` : ''); act.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i === 'all') clear(); else { c[b.dataset.i][1](); fill(); run(); } };
    const n = $('#fopen b'); n.hidden = !c.length; n.textContent = c.length; $$('#vw button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === f.v)); const M = f.v === 'map'; $('#cmapw').hidden = !M; list.hidden = M; list.classList.toggle('rows', f.v === 'list');
    if (M) { const no = R.filter((o) => !o.ll).length; $('#nopt').textContent = no ? t.nopt(no) : ''; mapLib().then(({ CityMap }) => { if (!cmap) cmap = new CityMap($('#cmap'), { items: R, lang, root: ROOT, pad: () => [60, innerWidth < 700 ? 74 : 90, 30, 50], onSel: showPop }); else cmap.set(R); }); }
    if (push) { const s = str(f); history.replaceState(null, '', location.pathname + (s ? '?' + s : '')); }
    $$('.nav a, .mn a').forEach((a) => { const h = a.getAttribute('href'); if (/katalog\/(\?v=map)?$/.test(h)) { if (/v=map/.test(h) === M) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
  }
  const clear = () => { const { v, s, k } = f; f = { ...EMPTY(), v, s, k }; q.value = ''; fill(); run(); }, on = () => { read(); run(); };
  fill(); run(false); flt.addEventListener('change', on); $('.cbar .seg').addEventListener('change', on); sort.addEventListener('change', on); let tm; q.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(on, 160); });
  const sheet = (x) => D.body.classList.toggle('fopen', x); $('#fopen').onclick = () => sheet(true); $('#fclose').onclick = () => sheet(false); flt.addEventListener('submit', (e) => { e.preventDefault(); sheet(false); scrollTo({ top: 0, behavior: 'smooth' }); }); D.body.addEventListener('click', (e) => { if (e.target === D.body) sheet(false); }); addEventListener('keydown', (e) => { if (e.key === 'Escape') sheet(false); });
  $('#freset').onclick = clear; $('#vw').onclick = (e) => { const b = e.target.closest('button'); if (b) { f.v = b.dataset.v; run(); } };
}

// продать: сообщение собирается на глазах
const sf = $('#sform');
if (sf) {
  const n = (v) => parseFloat(String(v || '').replace(',', '.').replace(/[^\d.]/g, '')) || 0;
  const msg = () => { const d = Object.fromEntries(new FormData(sf)), a = []; const K = d.k; a.push({ house: t.house, flat: t.flat, land: t.land, biz: t.biz }[K].toLowerCase()); if (d.d.trim()) a.push(d.d.trim()); if (K !== 'land' && n(d.a)) a.push(m2(n(d.a))); if (K !== 'flat' && n(d.l)) a.push(landS(n(d.l), lang)); if ((K === 'flat' || K === 'house') && n(d.r)) a.push(kk ? `${n(d.r)} бөлме` : `комнат: ${n(d.r)}`); let s = `${t.w_sell} ${a.join(', ')}.`; if (n(d.p)) s += kk ? ` Бағасы ${num(n(d.p))} млн ₸.` : ` Цена ${num(n(d.p))} млн ₸.`; s += d.b === '1' ? (kk ? ' Саудасы бар.' : ' Торг есть.') : (kk ? ' Саудасы жоқ.' : ' Без торга.'); if (d.s === '1') s += kk ? ' Айырбас қараймын.' : ' Рассмотрю обмен.'; return s.replace(/\u00a0/g, ' '); };
  const up = () => { const K = new FormData(sf).get('k'), off = { a: K === 'land', l: K === 'flat', r: K === 'land' || K === 'biz' }; $$('[data-f]', sf).forEach((e) => { e.hidden = off[e.dataset.f]; }); $('#pv').textContent = msg(); };
  sf.addEventListener('input', up); sf.addEventListener('change', up); up(); sf.addEventListener('submit', (e) => { e.preventDefault(); window.open(wa(ORG.phone, msg()), '_blank', 'noopener'); });
}

// ипотека
const fillR = (i) => i.style.setProperty('--p', ((i.value - i.min) / (i.max - i.min)) * 100 + '%'), pc = (v) => num(v) + '%', sv = mem.get('ts_mort', {});
const load = (F) => Object.keys(sv).forEach((k) => { if (F.elements[k]) F.elements[k].value = sv[k]; }), vals = (F) => { const v = {}; $$('input', F).forEach((i) => { fillR(i); v[i.name] = +i.value; }); mem.set('ts_mort', Object.assign(sv, v)); return v; };
const mb = $('#mort');
if (mb) { const F = $('form', mb), li = $('#mlist'), C = $$('.card', li).map((c) => [by(c.dataset.id), c]); load(F); const up = () => { const v = vals(F), loan = loanBy(v.pay * 1000, v.rt, v.yr), max = loan / (1 - v.dp / 100), O = { pay: money(v.pay * 1000), dp: pc(v.dp), yr: t.yrs(v.yr), rt: pc(v.rt) }; $$('[data-o]', mb).forEach((o) => { o.textContent = O[o.dataset.o]; }); $('[data-max]', mb).textContent = t.mup(mln(max) + (kk ? '-ға' : '') ); $('[data-dp]', mb).textContent = mln(max - loan); $('[data-loan]', mb).textContent = mln(loan); const R = C.filter(([o]) => o.price <= max).sort((a, b) => b[0].price - a[0].price); $('#mfit').textContent = t.mfit(R.length); li.replaceChildren(...R.map((x) => x[1])); }; F.addEventListener('input', up); up(); }
const oc = $('#calc');
if (oc) { const F = $('form', oc), P = +oc.dataset.price; load(F); const up = () => { const v = vals(F), O = { dp: `${pc(v.dp)}, ${mln(P * v.dp / 100)}`, yr: t.yrs(v.yr), rt: pc(v.rt) }; $$('[data-o]', oc).forEach((o) => { o.textContent = O[o.dataset.o]; }); $('[data-m]', oc).textContent = money(Math.round(pmt(P * (1 - v.dp / 100), v.rt, v.yr) / 1000) * 1000); }; F.addEventListener('input', up); up(); }

// фото во весь экран
const lb = $('#lb');
if (lb) {
  const A = $$('[data-ph]'), im = $('img', lb); let i = 0; const show = (k) => { i = (k + A.length) % A.length; const a = A[i].dataset.ph; im.src = `${ROOT}f/${a}.webp`; im.alt = A[i].getAttribute('aria-label'); $('p', lb).textContent = A[i].getAttribute('aria-label').replace(/, \d+$/, ''); };
  D.addEventListener('click', (e) => { const b = e.target.closest('[data-ph]'), s = e.target.closest('[data-lb]'); if (b) { show(A.indexOf(b)); lb.showModal(); } else if (s) show(i + +s.dataset.lb); }); lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
  let x0 = null; lb.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); lb.addEventListener('pointerup', (e) => { if (x0 != null && Math.abs(e.clientX - x0) > 50) show(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
}
marks();
