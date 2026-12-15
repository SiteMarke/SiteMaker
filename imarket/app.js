(() => {
'use strict';
const API = (/^(localhost|127\.)/.test(location.hostname) && window.IM_API) || 'https://imarket-api.tamerlankajrolla2.workers.dev';
const T = window.IM_T, SEED = window.IM_SEED, SM = '77476128411';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('im_' + k)); localStorage.setItem('im_' + k, JSON.stringify(v)); } catch (e) { return null; } };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const dg = (s) => String(s || '').replace(/\D/g, '');
const S = { lang: ls('lang') === 'kk' ? 'kk' : 'ru', theme: ls('theme') || 'light', items: SEED.items, C: { ...SEED.cfg }, cart: ls('cart') || [], ser: 'all', mem: '', bat: 0, max: 0, sort: 'new', view: ls('view') || 'shelf', open: {}, term: 24, live: false };
const t = (k, o) => { let s = (T[k] || [k, k])[S.lang === 'kk' ? 1 : 0]; if (o) for (const x in o) s = s.split('{' + x + '}').join(o[x]); return s.replace(/ (₸|₸-)/g, '\u00a0$1'); };
const pl = (n) => { const f = t('phones').split('|'), a = n % 10, b = n % 100; return n + ' ' + (a === 1 && b !== 11 ? f[0] : a > 1 && a < 5 && (b < 12 || b > 14) ? f[1] : f[2]); };
const loc = (k) => (S.lang === 'kk' && S.C[k + '_kk']) || S.C[k] || '';
const mem = (m) => (m ? (m >= 1024 ? m / 1024 + (S.lang === 'kk' ? ' ТБ' : ' ТБ') : m + ' ГБ') : '');
const mo = (p, n = 24) => Math.ceil(p / n - 0.5);
const used = () => S.items.filter((i) => i.cat === 'used');
const I = { wa: '<path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.5-.5-1-1.1-1.3-1.7-.1-.2 0-.4.1-.5l.4-.5.3-.4v-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3c-.3.3-1 1-1 2.3s1 2.7 1.1 2.9c.1.2 2 3 4.8 4.2 1.8.8 2.5.8 3.4.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2z"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', gear: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>', bag: '<path d="M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2"/>', swap: '<path d="M4 8h15l-4-4M20 16H5l4 4"/>', box: '<path d="M4 4h16v16H4zM4 12h16M9 4v8M15 12v8"/>', ok: '<path d="m4 12.5 5 5L20 6.5"/>', tel: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>' };
const ic = (n) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const WM = '<i>i</i>MARKET';
const waL = (m) => 'https://wa.me/' + dg(S.C.wa) + '?text=' + encodeURIComponent(m);
const hit = (k) => { if (S.live) fetch(API + '/hit', { method: 'POST', body: JSON.stringify({ k }), keepalive: true }).catch(() => {}); };
const toast = (m) => { $$('.toast').forEach((x) => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = m; ($('#dlg').open ? $('#dlg') : document.body).appendChild(d); setTimeout(() => d.remove(), 2800); };

/* модель → «16» + «Pro Max» для коробки */
const part = (n) => { const m = String(n).match(/^iPhone\s+(\d+)\s*(.*)$/i); return m ? [m[1], m[2], +m[1]] : [n, '', 0]; };
const RANK = { '': 0, e: -1, plus: 1, air: 2, pro: 3, 'pro max': 4 };
const rank = (n) => { const p = part(n); return p[2] * 10 + (RANK[p[1].toLowerCase()] ?? 0); };
const full = (i) => i.name + (i.mem ? ' ' + mem(i.mem) : '') + (i.note && /^e-?sim$/i.test(i.note) ? ' eSIM' : '');
const bat = (b) => (b ? `<span class="bt" style="--p:${b}%;${b < 80 ? '--bc:#B86A00' : ''}"><i><u></u></i>${b}%</span>` : '');
const box = (i) => { const p = part(i.name); return `<span class="bx">${i.photo ? `<img src="${API}/p/${esc(i.photo)}" alt="" loading="lazy">` : `<b${p[0].length > 3 ? ' class="t"' : ''}>${esc(p[0])}</b><em>${esc(p[1])}</em><span>${mem(i.mem)}${/^e-?sim$/i.test(i.note) ? ' eSIM' : ''}${bat(i.bat)}</span>`}</span>`; };

/* ---------- отбор ---------- */
const serOf = (i) => { const n = part(i.name)[2]; return n >= 14 ? String(n) : n ? '11–13' : '0'; };
function pick() {
  let L = used().filter((i) => (S.ser === 'all' || serOf(i) === S.ser) && (!S.mem || i.mem === +S.mem) && (!S.bat || i.bat >= S.bat) && (!S.max || mo(i.price) <= S.max));
  const f = { new: (a, b) => rank(b.name) - rank(a.name) || a.mem - b.mem || b.bat - a.bat, lo: (a, b) => a.price - b.price, hi: (a, b) => b.price - a.price, bat: (a, b) => b.bat - a.bat || a.price - b.price }[S.sort];
  return L.sort(f);
}
const tile = (i) => `<button class="u${S.cart.includes(i.id) ? ' in' : ''}" data-it="${i.id}" aria-label="${esc(full(i))}, ${t('t_bat').toLowerCase()} ${i.bat}%, ${nf(i.price)} ₸">${box(i)}<span class="lg"><span class="tg"><b>${nf(i.price)} ₸</b><small>${i.status === 'res' ? `<span class="rs">${t('res')}</span>` : nf(mo(i.price)) + ' ' + t('mo')}</small></span></span></button>`;
function cabinet(title, L, key) {
  const cap = S.open[key] ? 999 : innerWidth < 821 ? 6 : 14, show = L.slice(0, cap + (L.length - cap < 4 ? 3 : 0));
  return `<div class="cab">${title ? `<h3>${title}<small>${L.length} ${t('pcs')}</small></h3>` : ''}<div class="case"><div class="sh">${show.map(tile).join('')}</div></div>${L.length > show.length ? `<button class="btn ln mr" data-more="${key}">${t('more', { n: L.length - show.length })}</button>` : ''}</div>`;
}
function catalog() {
  const L = pick(), el = $('#cat'); if (!el) return;
  if (!L.length) el.innerHTML = `<div class="em"><h3>${t('e_h')}</h3><p>${t('e_p')}</p><button class="btn red" data-reset>${t('reset')}</button></div>`;
  else if (S.view === 'list') el.innerHTML = `<table class="tb"><thead><tr><th>${t('t_m')}</th><th>${t('t_bat')}</th><th class="num">${t('t_p')}</th><th class="num h">${t('t_mo')}</th></tr></thead><tbody>${L.map((i) => `<tr data-it="${i.id}"><td class="m"><button>${esc(full(i))}</button></td><td>${bat(i.bat)}</td><td class="p num">${nf(i.price)} ₸</td><td class="num h">${i.status === 'res' ? t('res') : nf(mo(i.price)) + ' ₸'}</td></tr>`).join('')}</tbody></table>`;
  else if (S.sort !== 'new') el.innerHTML = cabinet('', L, 'flat');
  else { const g = {}; L.forEach((i) => { (g[serOf(i)] = g[serOf(i)] || []).push(i); }); el.innerHTML = Object.keys(g).sort((a, b) => (parseInt(b) || 0) - (parseInt(a) || 0)).map((k) => cabinet('iPhone ' + (k === '0' ? '' : k), g[k], k)).join(''); }
  fill(); const c = $('#fcnt'), n = L.length; if (c) { c.textContent = n ? t('f_show', { n: pl(n) }) : t('none'); c.disabled = !n; }
  $$('[data-ser]').forEach((b) => { b.classList.toggle('on', b.dataset.ser === S.ser); b.setAttribute('aria-pressed', b.dataset.ser === S.ser); });
  $$('[data-view]').forEach((b) => b.classList.toggle('on', b.dataset.view === S.view));
  const sv = { '#fser': S.ser, '#fmem': S.mem, '#fbat': S.bat || '', '#fsort': S.sort }; for (const k in sv) if ($(k)) $(k).value = sv[k];
  $$('[data-rng]').forEach((r) => { r.value = S.max || r.max; }); $$('[data-rv]').forEach((b) => { b.textContent = (S.max ? nf(S.max) : nf(+$('[data-rng]').max)) + ' ₸'; });
  const rs = $('#freset'); if (rs) rs.hidden = !(S.ser !== 'all' || S.mem || S.bat || S.max);
}
/* пустые места на последней полке, чтобы полка шла до конца шкафа */
function fill() { $$('.sh').forEach((g) => { $$('.u.e', g).forEach((x) => x.remove()); const c = getComputedStyle(g).gridTemplateColumns.split(' ').length, n = g.children.length, k = (c - (n % c)) % c; for (let i = 0; i < k; i++) g.insertAdjacentHTML('beforeend', '<span class="u e" aria-hidden="true"><span class="lg"><span class="tg"><b>0</b><small>0</small></span></span></span>'); }); }

/* ---------- страница ---------- */
const CAT = [['iphone', 'pro17', 'big'], ['ipad', 'ipad', 'wd'], ['acc', 'case1', 'hf'], ['audio', 'hero', ''], ['mac', 'ipad2', ''], ['dyson', '', 'tx'], ['ps', '', 'tx']];
function openNow() { const d = new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 6e4), h = d.getHours() + d.getMinutes() / 60, a = +S.C.from, b = +S.C.to; return h >= a && h < b ? `<span class="on1">${t('open', { t: b + ':00' })}</span>` : `<span class="of1">${t('shut', { t: a + ':00' })}</span>`; }
function promo() { const c = S.C; if (!c.promo_on || !loc('promo')) return ''; if (c.promo_until && new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10) > c.promo_until) return ''; return `<span class="promo">${esc(loc('promo'))}</span>`; }
function render() {
  document.documentElement.lang = S.lang; document.documentElement.dataset.theme = S.theme;
  const U = used(), min = U.length ? Math.min(...U.map((i) => mo(i.price))) : 0, mx = U.length ? Math.ceil(Math.max(...U.map((i) => mo(i.price))) / 500) * 500 : 30000, mn = Math.ceil(min / 500) * 500;
  const ser = [...new Set(U.map(serOf))].sort((a, b) => (parseInt(b) || 0) - (parseInt(a) || 0)), mems = [...new Set(U.map((i) => i.mem))].filter(Boolean).sort((a, b) => a - b);
  const rng = `<input type="range" data-rng min="${mn}" max="${mx}" step="500" aria-label="${t('f_month')}">`;
  const nav = [['used', 'n_used'], ['new', 'n_new'], ['pay', 'n_pay'], ['trade', 'n_trade'], ['shop', 'n_shop']];
  $('#app').innerHTML = `
<header class="top"><div class="w"><a class="wm" href="#top" aria-label="iMARKET">${WM}</a><nav>${nav.map(([a, k]) => `<a href="#${a}">${t(k)}</a>`).join('')}</nav>
<div class="r"><a class="ib ct1" href="tel:+${dg(S.C.phone)}" data-call>${esc(S.C.phone)}</a><button class="ib" data-lang lang="${S.lang === 'kk' ? 'ru' : 'kk'}">${S.lang === 'kk' ? 'Рус' : 'Қаз'}</button><button class="ib" data-set aria-label="${t('settings')}">${ic('gear')}</button><button class="ib" data-cart aria-label="${t('book')}">${ic('bag')}<span class="n" data-n hidden></span></button></div></div></header>
<main id="top">
<div class="hero"><div class="ph"><img src="i/hero.webp" alt="iPhone, iPad, MacBook, AirPods и Apple Watch на столе в магазине iMARKET" width="1200" height="800" fetchpriority="high"></div><div class="w">${promo()}<h1>${t('h1', { m: nf(min) })}</h1><p>${t('sub')}</p></div></div>
<div class="w find"><div class="in"><div class="fl"><label for="fser">${t('f_model')}</label><select class="inp" id="fser"><option value="all">${t('any')}</option>${ser.map((s) => `<option value="${s}">iPhone ${s}</option>`).join('')}</select></div>
<div class="fl"><div class="rg"><span class="lb">${t('f_month')}</span><b data-rv></b></div>${rng}</div><button class="btn red" id="fcnt"></button></div></div>
<section id="used" class="wallp"><div class="w"><div class="vh"><div><h2>${t('v_h')}</h2><p class="lead">${t('v_p')} ${S.C.updated ? t('v_d', { d: S.C.updated.split('-').reverse().join('.') }) : t('v_d0')}</p></div></div>
<div class="chips"><button class="chip" data-ser="all">${t('all')}<small>${U.length}</small></button>${ser.map((s) => `<button class="chip" data-ser="${s}">iPhone ${s}<small>${U.filter((i) => serOf(i) === s).length}</small></button>`).join('')}</div>
<div class="flt"><select class="inp" id="fmem" aria-label="${t('t_mem')}"><option value="">${t('mem_any')}</option>${mems.map((m) => `<option value="${m}">${mem(m)}</option>`).join('')}</select><select class="inp" id="fbat" aria-label="${t('t_bat')}"><option value="">${t('bat_any')}</option>${[80, 85, 90, 95].map((b) => `<option value="${b}">${t('bat_from', { n: b })}</option>`).join('')}</select><select class="inp" id="fsort" aria-label="sort">${['new', 'lo', 'hi', 'bat'].map((s) => `<option value="${s}">${t('s_' + s)}</option>`).join('')}</select><button class="ib" id="freset" data-reset>${ic('x')}${t('reset')}</button><div class="seg"><button data-view="shelf">${t('shelf')}</button><button data-view="list">${t('list')}</button></div></div>
<div id="cat"></div></div></section>
<section id="new" class="new"><div class="w"><h2>${t('w_h')}</h2><p class="lead">${t('w_p')}</p><div class="mos">${CAT.map(([k, im, c]) => { const n = S.items.filter((i) => i.cat === k).length; return `<button class="ct ${c}" data-cat="${k}">${im ? `<figure><img src="i/${im}.webp" alt="" loading="lazy"${k === 'audio' ? ' style="transform:scale(1.9);transform-origin:88% 74%"' : k === 'mac' ? ' style="object-position:50% 9%"' : k === 'acc' ? ' style="object-position:50% 55%"' : ''}></figure>` : ''}<h3>${t('k_' + k)}<span>${n ? t('look') : t('price')}</span></h3><p>${t('k_' + k + '_p')}</p></button>`; }).join('')}</div></div></section>
<section id="pay" class="pay"><div class="w"><div><div class="zz" aria-hidden="true">0·0·24</div><h2>${t('p_h')}</h2><p class="lead">${t('p_p')}</p></div>
<div class="calc"><div class="fl"><label for="cs">${t('p_sum')}</label><input class="inp" id="cs" inputmode="numeric" value="${nf(500000)}"></div><div class="fl"><span class="lb">${t('p_term')}</span><div class="seg"><button data-term="12">${t('m12')}</button><button data-term="24">${t('m24')}</button></div></div><div class="big"><span id="cv"></span> <small>${t('per')}</small></div><button class="btn red blk" id="cfit"></button><p class="nt">${t('p_nt')}</p></div></div></section>
<section><div class="w gf"><div><h2>${t('g_h')}</h2><ul class="gl" style="margin-top:22px">${[1, 2, 3, 4, 5].map((n) => `<li>${ic('ok')}<div>${t('g' + n)}<span>${t('g' + n + 'p')}</span></div></li>`).join('')}</ul></div>
<div class="drum"><h3 style="font-size:28px;font-weight:800">${t('d_h')}</h3><p>${t('d_p')}</p><ul><li>1 000 000 ₸</li><li>iPhone 18 Pro</li><li>MacBook</li><li>iPad</li><li>PlayStation</li><li>Dyson</li></ul></div></div></section>
<section id="trade" class="trd"><div class="w"><div><h2>${t('r_h')}</h2><p class="lead">${t('r_p')}</p><ol class="st" style="padding:0;list-style:none">${[1, 2, 3].map((n) => `<li><span>${t('r' + n)}</span></li>`).join('')}</ol></div>
<form class="fm" id="tf" novalidate><div class="fl"><label for="tm">${t('r_m')}</label><input class="inp" id="tm" name="m" placeholder="iPhone 14 Pro" list="ml"><datalist id="ml">${[...new Set(U.map((i) => i.name))].map((x) => `<option value="${esc(x)}">`).join('')}</datalist></div><div class="fl"><label for="tg">${t('t_mem')}</label><select class="inp" id="tg" name="g">${[64, 128, 256, 512, 1024].map((x) => `<option${x === 128 ? ' selected' : ''}>${mem(x)}</option>`).join('')}</select></div><div class="fl"><label for="tb">${t('r_b')}</label><input class="inp" id="tb" name="b" inputmode="numeric" maxlength="3" placeholder="87"></div><div class="fl"><label for="tc">${t('r_c')}</label><select class="inp" id="tc" name="c">${[1, 2, 3, 4].map((n) => `<option>${t('c' + n)}</option>`).join('')}</select></div><div class="fl f2"><label for="tw">${t('r_w')}</label><input class="inp" id="tw" name="w" placeholder="iPhone 16 Pro"></div>${who()}<p class="err f2" hidden></p><button class="btn wa f2">${ic('wa')}${t('send')}</button></form></div></section>
<section id="shop" class="shop"><div class="w"><h2>${t('s_h')}</h2><div class="g"><img src="i/long.webp" alt="Витрина с iPhone" loading="lazy"><img src="i/desk.webp" alt="Зал магазина iMARKET" loading="lazy"><img src="i/seat.webp" alt="Столик у витрины" loading="lazy"></div>
<div class="inf"><div><b>${esc(loc('address'))}</b><p>${esc(S.C.place)}. ${t('daily', { a: S.C.from + ':00', b: S.C.to + ':00' })}<br>${openNow()}</p>${S.C.gis ? `<a class="btn ln" href="${esc(S.C.gis)}" target="_blank" rel="noopener">${t('route')}</a>` : ''}</div>
<div><b>${esc(S.C.phone)}</b><p>@${esc(S.C.insta)}</p><a class="btn wa" data-wa href="${esc(waL(t('wa_hi')))}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a></div>
<div><b>${t('rv', { r: esc(S.C.rating) })}</b><p>${t('rv_p', { a: S.C.ratings, b: S.C.reviews })}</p><div class="tags">${t('rv_t').split('|').map((x) => `<span>${x}</span>`).join('')}</div>${S.C.gis ? `<a class="btn ln" href="${esc(S.C.gis)}/tab/reviews" target="_blank" rel="noopener">${t('rv_a')}</a>` : ''}</div></div></div></section>
<section style="padding-top:0"><div class="w faq"><h2 style="margin-bottom:18px">${t('q0')}</h2>${[1, 2, 3, 4, 5].map((n) => `<details><summary>${t('q' + n)}</summary><p>${t('a' + n)}</p></details>`).join('')}</div></section>
</main>
<footer><div class="w"><div><span class="wm">${WM}</span><p>${t('ft')} ${esc(loc('address'))}</p></div><ul>${nav.map(([a, k]) => `<li><a href="#${a}">${t(k)}</a></li>`).join('')}</ul><ul><li><a href="tel:+${dg(S.C.phone)}" data-call>${esc(S.C.phone)}</a></li><li><a href="https://instagram.com/${esc(S.C.insta)}" target="_blank" rel="noopener">Instagram</a></li><li><button data-set>${t('settings')}</button></li><li><a href="https://sitemakerkz.com/" target="_blank" rel="noopener">${t('by')}</a></li></ul></div></footer>
<div class="bar"><a href="#used">${ic('box')}${t('n_bar')}</a><a href="#trade">${ic('swap')}Trade-in</a><button data-cart>${ic('bag')}${t('book')}<span class="n" data-n hidden></span></button><a data-wa href="${esc(waL(t('wa_hi')))}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a></div>`;
  catalog(); badge(); calc();
  $('#tf').addEventListener('submit', trade); $('#cs').addEventListener('input', (e) => { const v = Math.min(9999999, +dg(e.target.value)); e.target.value = v ? nf(v) : ''; calc(); });
}
const who = () => `<div class="fl"><label>${t('name')}<input class="inp" name="n" autocomplete="name" style="margin-top:8px" value="${esc(ls('n') || '')}"></label></div><div class="fl"><label>${t('phone')}<input class="inp" name="p" type="tel" autocomplete="tel" placeholder="+7 7__ ___ __ __" style="margin-top:8px" value="${esc(ls('p') || '')}"></label></div>`;
function calc() { const v = +dg($('#cs').value), m = mo(v, S.term); $('#cv').textContent = nf(m); $$('[data-term]').forEach((b) => b.classList.toggle('on', +b.dataset.term === S.term)); const f = $('#cfit'); f.textContent = t('p_fit', { m: nf(m) }); f.dataset.m = m; f.hidden = !used().some((i) => mo(i.price) <= m); }
function badge() { const ids = new Set(S.items.map((i) => i.id)); S.cart = S.cart.filter((i) => ids.has(i)); ls('cart', S.cart); $$('[data-n]').forEach((b) => { b.hidden = !S.cart.length; b.textContent = S.cart.length; }); }

/* ---------- окна ---------- */
const D = $('#dlg');
function dlg(h, cls = '') { D.className = cls; D.innerHTML = h; if (!D.open) D.showModal(); D.scrollTop = 0; document.body.style.overflow = 'hidden'; }
D.addEventListener('close', () => { document.body.style.overflow = ''; }); D.addEventListener('click', (e) => { if (e.target === D || e.target.closest('[data-x]')) D.close(); });
const head = (h) => `<div class="dh"><span>${h}</span><button data-x aria-label="${t('close')}">${ic('x')}</button></div>`;
function showItem(id) {
  const i = S.items.find((x) => x.id === id); if (!i) return; hit('item'); const inC = S.cart.includes(id), isU = i.cat === 'used', esim = /^e-?sim$/i.test(i.note);
  dlg(`<div class="it"><div class="l">${box(i)}</div><div class="r"><div class="x"><button data-x class="ib" aria-label="${t('close')}">${ic('x')}</button></div><h3>${esc(full(i))}</h3><div class="pr">${i.price ? nf(i.price) + ' ₸' : t('price')}</div>
  <dl class="spec">${[[t('term'), i.price ? `${nf(mo(i.price))} ₸ × 24<br>${nf(mo(i.price, 12))} ₸ × 12` : ''], [t('state'), isU ? t('c_used') + (i.status === 'res' ? ', ' + t('res').toLowerCase() : '') : ''], [t('t_bat'), i.bat ? bat(i.bat) : ''], [t('color'), esc(i.color)], [t('note'), esim ? 'eSIM' : esc(i.note)], [t('war'), t('war1')], [t('gifts'), /iphone/i.test(i.name) ? t('gifts1') : '']].filter((x) => x[1]).map((x) => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>
  <div class="bs">${inC ? `<button class="btn red" data-cart>${t('inb')}</button>` : `<button class="btn red" data-add="${id}">${t('add')}</button>`}<a class="btn ln" data-wa target="_blank" rel="noopener" href="${esc(waL(t('w_item', { t: line(i) })))}">${ic('wa')}${t('quest')}</a></div></div></div>`, 'big');
}
const line = (i) => full(i) + (i.bat ? `, ${S.lang === 'kk' ? 'батарея' : 'АКБ'} ${i.bat}%` : '') + (i.price ? `, ${nf(i.price)} ₸` : '') + ` (№${i.id})`;
function showCart() {
  const L = S.cart.map((id) => S.items.find((i) => i.id === id)).filter(Boolean), sum = L.reduce((a, i) => a + i.price, 0);
  if (!L.length) return dlg(head(t('b_h')) + `<div class="db"><p style="color:var(--mut);margin-bottom:20px">${t('b_e')}</p><button class="btn red blk" data-go="used">${t('b_e2')}</button></div>`, 's');
  dlg(head(t('b_h')) + `<div class="db">${L.map((i) => `<div class="ci"><div><b>${esc(full(i))}</b><small>${i.bat ? t('t_bat') + ' ' + i.bat + '%' : ''}</small></div><b>${nf(i.price)} ₸</b><button class="ib" data-rm="${i.id}" aria-label="${t('rm')}">${ic('x')}</button></div>`).join('')}<div class="tot"><span>${t('tot')}</span><b>${nf(sum)} ₸</b></div><p class="hint" style="text-align:right">${nf(mo(sum))} ${t('mo')} × 24</p>
  <form class="fm" id="cf" novalidate style="margin-top:18px"><div class="fl"><label>${t('how')}<select class="inp" name="h" style="margin-top:8px"><option>${t('h1a')}</option><option value="d">${t('h2a')}</option></select></label></div><div class="fl"><label>${t('payw')}<select class="inp" name="w" style="margin-top:8px"><option>${t('pw1')}</option><option>${t('pw2')}</option><option>${t('pw3')}</option></select></label></div><div class="fl f2" id="cty" hidden><label>${t('city')}<input class="inp" name="c" style="margin-top:8px"></label></div>${who()}<p class="err f2" hidden></p><button class="btn wa f2">${ic('wa')}${t('send')}</button></form></div>`, 's');
  const F = $('#cf'); F.h.addEventListener('change', () => { $('#cty').hidden = F.h.value !== 'd'; });
  F.addEventListener('submit', (e) => { e.preventDefault(); const how = F.h.value === 'd' ? t('h2a') + (F.c.value ? ': ' + F.c.value.trim() : '') : t('h1a'); send(F, 'buy', `${t('b_h')}:\n${L.map((i) => '• ' + line(i)).join('\n')}\n${t('tot')}: ${nf(sum)} ₸\n${t('how')}: ${how}\n${t('payw')}: ${F.w.value}`, sum, () => { S.cart = []; badge(); catalog(); D.close(); }); });
}
function showCat(k) {
  const L = S.items.filter((i) => i.cat === k);
  if (L.length) return dlg(head(t('k_' + k)) + `<div class="db">${L.map((i) => `<button class="ci" style="width:100%;text-align:left;grid-template-columns:1fr auto" data-it="${i.id}"><span><b>${esc(full(i))}</b><small>${esc([i.color, i.note].filter(Boolean).join(', '))}</small></span><b>${i.price ? nf(i.price) + ' ₸' : t('price')}</b></button>`).join('')}<button class="btn ln blk" style="margin-top:18px" data-q="${k}">${t('q_h')}</button></div>`, 's');
  ask(k);
}
function ask(k) { dlg(head(t('q_h')) + `<div class="db"><form class="fm" id="qf" novalidate><div class="fl f2"><label>${t('q_w')}<input class="inp" name="q" style="margin-top:8px" placeholder="${esc(k === 'iphone' ? t('q_ph') : '')}" value="${esc(k === 'iphone' ? '' : t('k_' + k))}"></label></div>${who()}<p class="err f2" hidden></p><button class="btn wa f2">${ic('wa')}${t('send')}</button></form></div>`, 's'); const F = $('#qf'); F.addEventListener('submit', (e) => { e.preventDefault(); send(F, 'ask', `${t('q_h')}: ${F.q.value.trim() || t('k_' + k)}`, 0, () => D.close()); }); }
function trade(e) { e.preventDefault(); const F = e.target; if (!F.m.value.trim()) return err(F, t('er_m'), F.m); send(F, 'trade', `Trade-in:\n${t('r_m')}: ${F.m.value.trim()}, ${F.g.value}${F.b.value ? `\n${t('r_b')}: ${dg(F.b.value)}` : ''}\n${t('r_c')}: ${F.c.value}${F.w.value ? `\n${t('r_w')}: ${F.w.value.trim()}` : ''}`, 0, () => {}); }
function err(F, m, el) { const p = $('.err', F); p.textContent = m; p.hidden = false; el.focus(); }
function send(F, type, text, total, done) {
  const n = F.n.value.trim(), p = dg(F.p.value); if (p.length < 10 || p.length > 12) return err(F, t('er_ph'), F.p);
  $('.err', F).hidden = true; ls('n', n); ls('p', F.p.value.trim());
  const msg = `${t('wa_hi')}\n\n${text}\n\n${S.lang === 'kk' ? 'Аты' : 'Имя'}: ${n || '-'}\n${t('phone')}: ${F.p.value.trim()}`;
  const w = window.open(waL(msg), '_blank'); if (w) w.opener = null; hit('wa');
  fetch(API + '/order', { method: 'POST', body: JSON.stringify({ type, name: n, phone: F.p.value.trim(), text, total }) }).then((r) => { toast(t(r.ok ? 'ok' : 'fail')); }).catch(() => toast(t('fail')));
  done(); if (!w) location.href = waL(msg);
}
function settings() { dlg(head(t('settings')) + `<div class="db"><div class="sr"><span>${t('lang')}</span><div class="seg"><button data-l="ru" class="${S.lang === 'ru' ? 'on' : ''}">Русский</button><button data-l="kk" class="${S.lang === 'kk' ? 'on' : ''}">Қазақша</button></div></div><div class="sr"><span>${t('theme')}</span><div class="seg"><button data-th="light" class="${S.theme === 'light' ? 'on' : ''}">${t('light')}</button><button data-th="dark" class="${S.theme === 'dark' ? 'on' : ''}">${t('dark')}</button></div></div><a class="pm" href="https://wa.me/${SM}?text=${encodeURIComponent('Здравствуйте! Хочу похожий сайт для бизнеса')}" target="_blank" rel="noopener"><b>${t('want')}</b><span>8 747 612 84 11</span></a></div>`, 's'); }

/* ---------- события ---------- */
const keep = (f) => { const y = scrollY; f(); scrollTo({ top: y, behavior: 'instant' }); };
const go = (id) => { if (D.open) D.close(); $('#' + id).scrollIntoView(); };
document.addEventListener('click', (e) => {
  const q = (s) => e.target.closest(s); let b;
  if ((b = q('[data-wa]'))) return hit('wa'); if (q('[data-call]')) return hit('call');
  if ((b = q('[data-it]'))) return showItem(+b.dataset.it); if ((b = q('[data-cat]'))) return showCat(b.dataset.cat); if ((b = q('[data-q]'))) return ask(b.dataset.q);
  if ((b = q('[data-add]'))) { S.cart.push(+b.dataset.add); badge(); catalog(); showItem(+b.dataset.add); return toast(t('added')); }
  if ((b = q('[data-rm]'))) { S.cart = S.cart.filter((x) => x !== +b.dataset.rm); badge(); catalog(); return showCart(); }
  if (q('[data-cart]')) return showCart(); if (q('[data-set]')) return settings(); if ((b = q('[data-go]'))) return go(b.dataset.go);
  if (q('[data-lang]')) { S.lang = S.lang === 'kk' ? 'ru' : 'kk'; ls('lang', S.lang); return keep(render); }
  if ((b = q('[data-l]'))) { S.lang = b.dataset.l; ls('lang', S.lang); keep(render); return settings(); } if ((b = q('[data-th]'))) { S.theme = b.dataset.th; ls('theme', S.theme); document.documentElement.dataset.theme = S.theme; return settings(); }
  if ((b = q('[data-ser]'))) { S.ser = b.dataset.ser; return catalog(); } if ((b = q('[data-view]'))) { S.view = b.dataset.view; ls('view', S.view); return catalog(); }
  if ((b = q('[data-more]'))) { S.open[b.dataset.more] = 1; return catalog(); } if (q('[data-reset]')) { S.ser = 'all'; S.mem = ''; S.bat = 0; S.max = 0; return catalog(); }
  if ((b = q('[data-term]'))) { S.term = +b.dataset.term; return calc(); } if (q('#fcnt')) return go('used');
  if ((b = q('#cfit'))) { S.ser = 'all'; S.mem = ''; S.bat = 0; const r = $('[data-rng]'); S.max = +b.dataset.m >= +r.max ? 0 : +b.dataset.m; S.sort = 'hi'; catalog(); return go('used'); }
});
document.addEventListener('change', (e) => { const i = e.target.id, v = e.target.value; if (i === 'fser') S.ser = v; else if (i === 'fmem') S.mem = v; else if (i === 'fbat') S.bat = +v; else if (i === 'fsort') S.sort = v; else return; catalog(); });
document.addEventListener('input', (e) => { if (!e.target.matches('[data-rng]')) return; S.max = +e.target.value >= +e.target.max ? 0 : +e.target.value; catalog(); });
let rw = innerWidth, rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth !== rw) { rw = innerWidth; catalog(); } }, 150); });

render();
const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
fetch(API + '/data', { signal: ctl.signal }).then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => { clearTimeout(tm); if (!Array.isArray(d.items)) return; S.live = true; S.items = d.items; const c = d.cfg || {}; S.C = { ...SEED.cfg }; for (const k in c) if (c[k] !== '' || ['promo', 'promo_kk', 'promo_until', 'updated'].includes(k)) S.C[k] = c[k]; if (!D.open) keep(render); else { catalog(); badge(); } try { if (!sessionStorage.getItem('im_v')) { sessionStorage.setItem('im_v', 1); hit('visit'); } } catch (x) {} }).catch(() => {});
})();
