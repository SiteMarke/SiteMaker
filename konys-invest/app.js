/* Konys Invest — сайт. Данные: data.js или сервер админки (KI_API). Тексты: i18n.js. Рисунки: scene.js. Карта: map3d.js и karta.js. Кабинет: kabinet.js. */
(() => {
'use strict';
const K = window.KI, G = window.KGEO, U = window.KU, API = window.KI_API || '';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k, d) { try { const v = localStorage.getItem('ki_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('ki_' + k, JSON.stringify(v)); } catch (e) {} } };
const SM = { tel: '+77476128411', show: '8 747 612 84 11', wa: '77476128411' };
let cfg = K.cfg, objs = K.objs, places = K.places, mks = K.marks || [];
const S = { lang: LS.get('lang', 'kk') === 'ru' ? 'ru' : 'kk', theme: LS.get('theme', 'light'), fs: LS.get('fs', 0), fav: LS.get('fav', []), sel: null, use: 'lph', ua: 6, calc: null };
const app = $('#app');

/* ---------- тексты и числа ---------- */
const T = (k, v) => { let s = (cfg.t && cfg.t[S.lang] && cfg.t[S.lang][k]) || KT[S.lang][k] || KT.kk[k] || k; if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; };
const tx = (o) => { if (!o || typeof o === 'string') return o || ''; const v = o[S.lang]; return v && v.length ? v : o.kk && o.kk.length ? o.kk : o.ru || ''; };
const nb = (s) => s.replace(/\d+-[а-яәіңғүұқөһ]+/gi, '<span class="nb1">$&</span>');
const nm = (n, d = 2) => String(+(+n).toFixed(d)).replace('.', ',');
const sp = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const mny = (n) => (n >= 1e6 ? nm(n / 1e6) + '\u00a0млн\u00a0₸' : sp(n) + '\u00a0₸');
const rng = (a, b) => (b && b !== a ? (a >= 1e6 ? nm(a / 1e6) + '–' + nm(b / 1e6) + '\u00a0млн\u00a0₸' : b < 1e6 ? sp(a) + '–' + sp(b) + '\u00a0₸' : mny(a) + '\u00a0– ' + mny(b)) : mny(a));
const frm = (s) => T('from', { x: s });
const soks = (n) => { if (S.lang === 'kk') return 'сотық'; if (n % 1) return 'сотки'; const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'сотка' : a > 1 && a < 5 && (b < 12 || b > 14) ? 'сотки' : 'соток'; };
const area = (a, b) => { const g = (x) => nm(x / 100) + '\u00a0' + T('ga'); if (a >= 100) return b && b !== a ? nm(a / 100) + '–' + g(b) : g(a); if (b && b >= 100) return nm(a) + '\u00a0' + soks(a) + '\u00a0– ' + g(b); return nm(a) + (b && b !== a ? '–' + nm(b) : '') + '\u00a0' + soks(b || a); };
const MKK = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'], MRU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MK2 = ['қаңтарға', 'ақпанға', 'наурызға', 'сәуірге', 'мамырға', 'маусымға', 'шілдеге', 'тамызға', 'қыркүйекке', 'қазанға', 'қарашаға', 'желтоқсанға'], MK3 = ['қаңтардан', 'ақпаннан', 'наурыздан', 'сәуірден', 'мамырдан', 'маусымнан', 'шілдеден', 'тамыздан', 'қыркүйектен', 'қазаннан', 'қарашадан', 'желтоқсаннан'];
const day = (s, f) => { const [, m, d] = s.split('-').map(Number); return d + ' ' + (S.lang === 'ru' ? MRU : f === 'to' ? MK2 : f === 'since' ? MK3 : MKK)[m - 1]; };
const today = () => { const d = new Date(Date.now() + 5 * 36e5); return d.toISOString().slice(0, 10); };
const pname = (k) => tx(places[k] || { kk: k, ru: k });
const pt = (k) => (places[k] && places[k].pt) || G.pt[k], km = (k) => (places[k] && places[k].km) || G.km[k];

/* условия участка на сегодня: старые сроки не показываем */
function now(o) {
  const t = today(), r = { ...o };
  if (o.next && t >= o.next.from) { r.pp = o.next.pp; if (o.next.p) r.p = o.next.p; if (o.next.p2) r.p2 = o.next.p2; r.next = null; }
  if (o.till && t > o.till) { r.rate = 'ask'; r.till = null; }
  return r;
}
const list = () => objs.filter((o) => o.st !== 'hidden').map(now);
const byId = (id) => list().find((o) => o.id === String(id));
const price = (o) => (o.p ? (o.from ? frm(mny(o.p)) : rng(o.p, o.p2)) : o.pp ? (o.pp2 ? rng(o.pp, o.pp2) : mny(o.pp)) + ' / ' + (S.lang === 'kk' ? 'сотық' : 'сотка') : T('ask_pr'));
const need = (o) => (o.pay !== 'inst' ? 0 : o.dp && o.p ? Math.max(o.p * o.dp / 100, o.dn || 0) : o.dn || 0);
const payShort = (o) => {
  if (o.pay === 'cash') return T('cash'); if (o.pay !== 'inst') return o.swap ? T('swap') : '';
  const a = []; if (o.dn && !o.dp) a.push(T('dn', { x: mny(o.dn) })); else if (o.dp) a.push(T('dn', { x: o.dp + '%' }));
  if (o.m) a.push(T(o.m[0] === o.m[1] ? (a.length ? 'm_' : 'in_m') : a.length ? 'upm' : 'in_up', { n: o.m[1] })); if (o.rate === 0) a.push('0%');
  if (!a.length) return T('inst'); const s = a.join(', '); return s[0].toUpperCase() + s.slice(1);
};
const payLong = (o) => {
  if (o.pay === 'cash') return T('cash') + (o.disc ? ', ' + T('disc', { n: o.disc }) : ''); const a = [];
  if (o.pay === 'inst') { if (o.dp) a.push(T('dp', { x: o.dp })); else if (o.dn) a.push(T('dn_from', { x: mny(o.dn) })); else if (!o.m) a.push(T('inst')); if (o.m) a.push(T(o.m[0] === o.m[1] ? (a.length ? 'm_' : 'in_m') : a.length ? 'upm' : 'in_up', { n: o.m[1] })); if (o.rate === 0) a.push(T('zero')); if (o.rate === 'fix') a.push(T('cl_fix', { n: o.m[1], x: mny(o.add) }).replace(/\.$/, '')); if (!o.m && !o.dp && !o.dn) a.push(T('inst_ask')); }
  if (o.disc) a.push(T('disc', { n: o.disc })); if (o.cashp) a.push(T('cash_p', { x: mny(o.cashp) })); if (o.swap) a.push(T('swap'));
  return a.join(', ');
};
const head = (o) => `${pname(o.pl)}, ${area(o.a1, o.a2)}, ${tx(U[o.use])}`.replace(/\u00a0/g, ' ');
const url = (o) => location.origin + location.pathname + '#/jer/' + o.id;
const wa = (m) => `https://wa.me/${cfg.wa}?text=${encodeURIComponent(m)}`;
const waObj = (o) => wa(`${T('m_hi')} ${T('m_obj', { n: o.id, x: head(o) })}\n${url(o)}`);

/* ---------- значки ---------- */
const I = {
  ask: '<path d="M4 4.500h16v11.500h-8L7.500 20v-4H4Z"/><path d="M8 9h8M8 12.300h5"/>',
  wait: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500v5l3 2"/>',
  wa: '<path d="M3.5 20.5 5 16.2A8.4 8.4 0 1 1 8 19.1Z"/><path d="M8.9 8.2c-.5 2.9 3.900 7.300 6.900 6.900.7-.1 1.300-.8 1.200-1.400l-1.900-1-.9.8c-1.200-.5-2.300-1.600-2.700-2.700l.8-.9-1-1.900c-.700-.2-2.300-.5-2.400.2Z"/>',
  heart: '<path d="M12 20.300 4.700 13A4.700 4.700 0 0 1 11.300 6.300l.7.7.7-.7A4.700 4.700 0 0 1 19.300 13Z"/>', gear: '<circle cx="12" cy="12" r="3.200"/><path d="M19.400 13.500a7.700 7.700 0 0 0 0-3l2-1.500-2-3.400-2.400 1a7.600 7.600 0 0 0-2.600-1.500L14 2.500h-4l-.4 2.600A7.600 7.600 0 0 0 7 6.600l-2.400-1-2 3.400 2 1.500a7.700 7.700 0 0 0 0 3l-2 1.500 2 3.400 2.400-1a7.600 7.600 0 0 0 2.600 1.500l.4 2.600h4l.4-2.600a7.600 7.600 0 0 0 2.600-1.500l2.400 1 2-3.400Z"/>',
  home: '<path d="m3.500 11 8.500-7 8.500 7"/><path d="M5.500 9.500V20h13V9.500"/><path d="M10 20v-6h4v6"/>', land: '<path d="m12 4 9 5-9 5-9-5Z"/><path d="m3 13.500 9 5 9-5"/>', calc: '<rect x="4.500" y="3" width="15" height="18" rx="2"/><path d="M8 7.500h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
  play: '<path d="M7 4.500v15l13-7.500Z"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', down: '<path d="m6 9 6 6 6-6"/>', left: '<path d="m15 5-7 7 7 7"/>', ok: '<path d="m4.500 12.500 5 5 10-11"/>', phone: '<path d="M6.500 3.500h3l1.500 4-2 1.500a12 12 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200Z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.7-4 3.700-6 7.500-6s6.800 2 7.500 6"/>', layers: '<path d="m12 3.500 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>', route: '<circle cx="6" cy="18.500" r="2.500"/><circle cx="18" cy="5.500" r="2.500"/><path d="M8.500 18.500H15a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h6.500"/>', ruler: '<path d="m3.500 15.500 12-12 5 5-12 12Z"/><path d="m7 12 2 2M10 9l2 2M13 6l2 2"/>', find: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>', me: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', undo: '<path d="M8.500 4.500 4 9l4.500 4.500"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', trash: '<path d="M4.500 6.500h15M9 6.500V4h6v2.500M6.500 6.500 7.500 20h9l1-13.500"/>', plane: '<path d="M20.500 3.500 3.500 10.500l6.500 3 3 6.500Z"/><path d="m10 13.500 4-4"/>', cal: '<rect x="4" y="5.500" width="16" height="15" rx="2"/><path d="M4 10.500h16M8.500 3v5M15.500 3v5"/>', doc: '<path d="M6 3.500h8.500L19 8v12.500H6Z"/><path d="M14 3.500V8.500h5M9 13h7M9 16.500h5"/>', out: '<path d="M14 4H5v16h9M10 12h11M17.500 8.500 21 12l-3.500 3.500"/>', key: '<circle cx="8" cy="15.500" r="4.500"/><path d="m11.500 12.500 8-8M16 8l3 3"/>', cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.500"/>', bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15ZM10 20.500h4"/>', share: '<path d="M12 15V3.500M8 7l4-3.500L16 7"/><path d="M5 11v9h14v-9"/>', map: '<path d="M12 21s7-6.200 7-11.500a7 7 0 1 0-14 0C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
};
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const mark = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#fff"/><circle cx="32" cy="32" r="30" fill="#1D4238"/><path d="M34 10.500 40 9v19l-6-5.500Z" fill="#57A585"/><path d="m41.500 16.500 6-1.500v18.500h-6Z" fill="#57A585"/><path d="M17 27.500 27.500 17 37 26v8.500h-5.500V27h-4.500v7.500H17Z" fill="#fff"/><path d="M15 38c9-5.500 24-6 34-2.500" stroke="#57A585" stroke-width="2" fill="none"/><text x="32" y="51.500" text-anchor="middle" font-family="FX,Arial Narrow,Arial,sans-serif" font-weight="800" font-size="17.500" fill="#fff" textLength="41" lengthAdjust="spacingAndGlyphs">KONYS</text></svg>';

/* ---------- рисунок участка ---------- */
const sky = (k) => (G.sky[k] || G.sky.birlik).map((a) => a.map((x) => x / 10));
const night = () => document.documentElement.dataset.theme === 'dark';
const scene = (o, op) => KScene(o, { sky: sky(o.pl), night: night(), ...(op || {}) });
const isFav = (id) => S.fav.includes(id);
const favB = (o) => `<button type="button" class="hf" data-fav="${esc(o.id)}" aria-pressed="${isFav(o.id)}" aria-label="${T('favs')}">${ic('heart')}</button>`;
const stt = (o) => (o.st === 'booked' ? `<span class="st">${T('booked')}</span>` : o.st === 'sold' ? `<span class="st sold">${T('sold')}</span>` : o.opt ? `<span class="st">${T('opt')}</span>` : '');
const ph = (o) => (o.ph || []).map((p) => ({ b: /^[0-9a-f-]{36}\.jpg$/.test(p.b) ? API + '/p/' + p.b : p.b, t: /^[0-9a-f-]{36}\.jpg$/.test(p.t || '') ? API + '/p/' + p.t : p.t || p.b }));
const pic = (o, op) => { const p = ph(o)[0]; return p ? `<img src="${esc(op && op.big ? p.b : p.t)}" alt="${esc(head(o))}" loading="lazy">` : scene(o, op); };
const sign = (o) => `<span class="sg${pname(o.pl).length > 9 ? ' ln' : ''}">${esc(pname(o.pl))}<i>${km(o.pl)} ${T('km')}</i></span>`;
function card(o) {
  const f = tx(o.f) || [];
  return `<article class="cd${o.st === 'booked' || o.st === 'sold' ? ' off' : ''}"><div class="cs">${pic(o)}${sign(o)}${stt(o)}${(o.v || []).length ? `<span class="vi">${ic('play')}<span>${T('video')}</span></span>` : ''}</div>${favB(o)}
    <div class="cb"><h3><a href="#/jer/${esc(o.id)}">${area(o.a1, o.a2)}</a></h3><p class="us">${tx(U[o.use])}${o.area ? ', ' + o.area + ' м²' : ''}</p><p class="pr">${o.old ? `<s>${nm(o.old / 1e6)}</s>` : ''}${price(o)}</p><p class="py">${payShort(o)}</p>${f[0] ? `<p class="ft">${esc(f[0])}</p>` : ''}</div></article>`;
}

/* ---------- шапка, подвал, нижняя панель ---------- */
function chrome() {
  document.documentElement.lang = S.lang; document.title = T('title');
  const n = S.fav.length, h = location.hash.split('?')[0], m = h.match(/^#\/jer\/([\w-]+)/), cur = m && byId(m[1]), W = `data-wa="${cur ? esc(cur.id) : ''}" href="${cur ? waObj(cur) : wa(T('m_gen'))}" target="_blank" rel="noopener"`;
  $('#hd').innerHTML = `<div class="w"><a class="lg" href="#/">${mark}<span>Konys<br>Invest</span></a>
    <nav class="nv" aria-label="${T('menu')}"><a href="#/karta">${T('map')}</a><a href="#/jer">${T('plots')}</a><a href="#/" data-go="bagasy">${T('prices')}</a><a href="#/" data-go="esep">${T('calc')}</a><a href="#/" data-go="tekseru">${T('check')}</a><a href="#/" data-go="bailanys">${T('contacts')}</a></nav>
    <div class="ht"><button type="button" class="ib" data-lang aria-label="${T('lang_a')}">${T('lang')}</button><a class="ib fv" href="#/tandauly" aria-label="${T('favs')}">${ic('heart')}${n ? `<b>${n}</b>` : ''}</a>${KKab.soon ? '' : `<a class="ib cb-i" href="#/kabinet" aria-label="${T('cab')}">${ic('user')}</a>`}<button type="button" class="ib" data-set aria-label="${T('settings')}">${ic('gear')}</button>${API ? `<button type="button" class="bt sm" data-lead="hub">${T('lf_btn')}</button>` : `<a class="bt sm" ${W}>${ic('wa')}${T('write')}</a>`}</div></div>`;
  const on = (p) => (h === p || (p !== '#/' && h.startsWith(p)) ? 'on' : '');
  $('#tb').innerHTML = `<a href="#/" class="${h === '' ? 'on' : on('#/')}">${ic('home')}${T('home')}</a><a href="#/karta" class="${on('#/karta')}">${ic('map')}${T('map')}</a><a href="#/jer" class="${on('#/jer')}">${ic('land')}${T('plots')}</a>${KKab.soon ? `<a href="#/tandauly" class="${on('#/tandauly')}">${ic('heart')}${T('favs')}</a>` : `<a href="#/kabinet" class="${on('#/kabinet')}">${ic('user')}${T('cab')}</a>`}${API ? `<button type="button" class="wa" data-lead="${cur && live(cur) ? 'call' : 'hub'}" data-o="${cur && live(cur) ? esc(cur.id) : ''}">${ic('ask')}${T('lf_tab')}</button>` : `<a class="wa" ${W}>${ic('wa')}${T('write')}</a>`}`;
  $('#ft').innerHTML = `<div class="w"><a class="lg" href="#/">${mark}<span>Konys<br>Invest</span></a><p>${T('ft')}</p>
    <div class="ls"><button type="button" data-set>${T('settings')}</button><a href="https://instagram.com/${esc(cfg.insta)}" target="_blank" rel="noopener">Instagram</a>${cfg.tiktok ? `<a href="https://www.tiktok.com/@${esc(cfg.tiktok)}" target="_blank" rel="noopener">TikTok</a>` : ''}<a href="${esc(cfg.gis)}" target="_blank" rel="noopener">2ГИС</a>${API ? '<a href="crm/" rel="nofollow">CRM</a>' : ''}</div>
    <small>${T('ft_m').replace('Copernicus', '<a href="https://dataspace.copernicus.eu" target="_blank" rel="noopener">Copernicus</a>').replace('MapLibre', '<a href="https://maplibre.org" target="_blank" rel="noopener">MapLibre</a>').replace('OpenStreetMap', '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>')}</small>
    <small>© ${new Date().getFullYear()} Konys Invest. ${T('made')} <a href="https://sitemakerkz.com/" target="_blank" rel="noopener">SiteMaker</a>. ${T('promo')} <a href="https://wa.me/${SM.wa}" target="_blank" rel="noopener">${SM.show}</a></small></div>`;
  bar();
}
const bar = () => { const h = $('#hero'); $('#hd').classList.toggle('on', !h || h.classList.contains('sel') || scrollY > h.offsetHeight - 90 || scrollY > 340); };

/* ---------- карта: сёла и участки ---------- */
const ppMin = (k) => { const p = places[k]; return p && p.pp ? nm(p.pp[0]) + '\u00a0млн' + (p.pp[1] > p.pp[0] || p.from ? '+' : '') : ''; };
const mapPlaces = (main, flt) => Object.keys(places).filter((k) => pt(k)).map((k) => { const p = places[k], n = list().filter((o) => live(o) && o.pl === k && (!flt || flt(o))).length; return { k, name: esc(pname(k)), names: [p.kk, p.ru], at: pt(k), pp: p.pp, from: p.from, n, sub: ppMin(k), sign: n || p.on ? 1 : 0, main: main ? main.includes(k) : true }; });
const mapPlots = (flt) => list().filter((o) => o.geo && live(o) && (!flt || flt(o))).map((o) => ({ id: o.id, geo: o.geo, label: o.p ? nm(o.p / 1e6) + '\u00a0млн' : '№' + o.id, col: o.st === 'booked' ? '#9DB3AA' : '#FFB547' }));

const mapMarks = () => mks.map((m) => ({ id: m.id, at: m.at, t: m.t, n: m[S.lang] || m.kk }));

/* ---------- главная ---------- */
const USES = [['build', 'g_build'], ['biz', 'g_biz'], ['prom', 'g_prom'], ['farm', 'g_farm']];
const inG = (o, g) => !g || (U[o.use] && U[o.use].g === g), live = (o) => o.st !== 'sold';
const nOf = (g) => list().filter((o) => live(o) && inG(o, g)).length, nPl = (k) => list().filter((o) => live(o) && o.pl === k).length;
const ppText = (p) => (p && p.pp ? (p.from ? frm(nm(p.pp[0]) + '\u00a0' + T('mln')) : (p.pp[0] === p.pp[1] ? nm(p.pp[0]) : nm(p.pp[0]) + '–' + nm(p.pp[1])) + '\u00a0' + T('mln')) : '');
const signs = () => Object.keys(places).filter((k) => pt(k) && nPl(k)).sort((a, b) => km(a) - km(b));
function pick(k) {
  S.sel = k; const he = $('#hero'); if (he) he.classList.toggle('sel', !!k); bar(); KMap.fly(k ? { place: k } : null); const el = $('#pk'); if (!el) return; el.innerHTML = panel();
  const b = $('.vs .on', el); if (b) { const v = b.parentNode; v.scrollLeft = b.offsetLeft - v.clientWidth / 2 + b.offsetWidth / 2; }
}
function panel() {
  const k = S.sel, p = k && places[k], n = k && nPl(k);
  const row = `<div class="vs" role="group" aria-label="${T('map_a')}">${signs().map((x) => `<button type="button" data-pin="${x}" class="${x === k ? 'on' : ''}">${esc(pname(x))}</button>`).join('')}</div>`;
  if (!k) return `<h2>${T('pk')}</h2><div class="uz">${USES.map(([g, t]) => `<a href="#/jer?g=${g}">${T(t)}<span>${nOf(g)}</span></a>`).join('')}</div><div class="vsd">${row}</div><a class="bt fm" href="#/karta">${ic('map')}${T('mp_open')}</a>`;
  return `<div class="vl"><div class="vh1"><span class="sg">${esc(pname(k))}</span><button type="button" class="ib" data-pin="" aria-label="${T('close')}">${ic('x')}</button></div>
    <div><p class="vp">${p.pp ? T('per', { x: ppText(p) }) : T('per_q')}</p><p class="vd">${T('from_c', { n: km(k) })}${p.n ? ', ' + esc(tx(p.n)) : ''}</p></div>
    <div class="va"><a class="bt sm" href="#/jer?pl=${k}">${T('see_n', { n })}</a><a class="bt b2 sm" href="#/karta?pl=${k}">${ic('map')}${T('map')}</a>${API ? `<button type="button" class="bt b2 sm" data-lead="pick" data-pl="${k}">${T('lf_tab')}</button>` : `<a class="bt b2 sm" data-wa href="${wa(T('m_hi') + ' ' + T('m_pick') + ' ' + T('m_q2') + ': ' + pname(k))}" target="_blank" rel="noopener">${ic('wa')}${T('write')}</a>`}</div></div>${row}`;
}
function road(keys) {
  const mx = 5.5; return `<ol class="rv">${keys.map((k) => { const p = places[k], n = nPl(k), a = p.pp[0], b = p.from ? Math.min(mx, a + 0.35) : p.pp[1];
    return `<li><button type="button" data-road="${k}"><span class="sg">${esc(pname(k))}<i>${km(k)} ${T('km')}</i></span><span class="br"><i style="left:${(a / mx * 100).toFixed(1)}%;width:${Math.max(1.6, (b - a) / mx * 100).toFixed(1)}%"></i></span><span class="pz">${ppText(p)}</span><span class="nt"><span>${p.n ? esc(tx(p.n)) : ''}</span>${n ? `<b>${n === 1 ? T('plots_1') : T('plots_n', { n })}</b>` : ''}</span></button></li>`; }).join('')}</ol>`;
}
// главная кнопка у участка: заявка, а пока нет сервера, WhatsApp
const ask = (o, t) => (API && live(o) ? `<button type="button" class="bt" data-lead="call" data-o="${esc(o.id)}">${T('lf_btn')}</button>` : `<a class="bt" data-wa="${esc(o.id)}" href="${waObj(o)}" target="_blank" rel="noopener">${ic('wa')}${T(t || 'write')}</a>`);
function top(o) {
  const f = tx(o.f) || [];
  return `<article class="tp"><div class="cs">${pic(o, { w: 480, h: 330, big: 1 })}${sign(o)}</div>${favB(o)}<div class="tx"><div><h3><a href="#/jer/${esc(o.id)}">${area(o.a1, o.a2)}</a></h3><p class="us">${tx(U[o.use])}</p></div>
    <p class="big">${price(o)}</p><dl class="rows">${o.dn ? `<div><dt>${T('cl_d')}</dt><dd>${o.dp || o.p2 ? frm(mny(o.dn)) : mny(o.dn)}</dd></div>` : ''}${o.m ? `<div><dt>${T('cl_m')}</dt><dd>${T('m_', { n: o.m[1] })}${o.rate === 0 ? ', 0%' : ''}</dd></div>` : ''}</dl>
    <ul>${f.slice(0, 3).map((x) => `<li>${esc(x)}</li>`).join('')}</ul><div class="ac">${ask(o)}${(o.v || [])[0] ? `<button type="button" class="bt b2" data-vid="${esc(o.v[0])}">${ic('play')}${T('video')}</button>` : ''}</div></div></article>`;
}
const rank = (a, b) => (b.top || 0) - (a.top || 0) || (a.st === 'booked') - (b.st === 'booked') || String(b.d).localeCompare(a.d);
const avoid = () => { const h = $('#hero'); if (!h) return []; const a = h.getBoundingClientRect(); return $$(S.sel ? '#pk' : '.hc h1,.hc p,#pk', h).map((e) => { let r = e.getBoundingClientRect(); if (e.id !== 'pk') { const g = document.createRange(); g.selectNodeContents(e); r = g.getBoundingClientRect(); } return [r.left - a.left - 6, r.top - a.top - 4, r.right - a.left + 6, r.bottom - a.top + 4]; }); };
const heroPad = () => { const h = $('#hero'), p = $('#pk'); if (!h || !p) return {}; const a = h.getBoundingClientRect(), b = p.getBoundingClientRect(); return innerWidth < 760 ? { top: S.sel ? 70 : Math.max(0, $('.hc p', h).getBoundingClientRect().bottom - a.top - 6), bottom: a.bottom - b.top } : S.sel ? { left: Math.min(520, b.right - a.left), top: 60 } : { left: Math.min(420, innerWidth * .28), top: 185 }; };
function home() {
  const L = list().filter(live).sort(rank), t = L[0], seen = {}, mix = []; // на главной по одному-два участка каждого вида
  L.slice(1).forEach((o) => { const g = U[o.use].g; seen[g] = (seen[g] || 0) + 1; if (seen[g] <= ({ build: 3 }[g] || 1)) mix.push(o); });
  const rest = mix.slice(0, 6), un = document.documentElement.dataset.nog;
  app.innerHTML = `<section class="hero${S.sel ? ' sel' : ''}" id="hero"><div class="rl" id="rl"><picture><source media="(max-width:759px)" srcset="img/hero-m.webp"><img src="img/hero.webp" alt="" fetchpriority="high"></picture></div>
    <div class="w hc"><h1>${T('h1')}</h1><p>${nb(T('hp', { n: cfg.plots }))}</p></div>
    <div class="hb"><div class="w"><div class="pk" id="pk">${panel()}</div></div></div><p class="sr"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>, <a href="https://dataspace.copernicus.eu" target="_blank" rel="noopener">Copernicus</a></p></section>
  <section class="sec" id="jerler"><div class="w"><div class="sh"><h2>${T('new_t')}</h2><p>${T('new_p')}</p></div>${t ? top(t) : ''}<div class="gr">${rest.map(card).join('')}</div>
    <div class="more"><a class="bt" href="#/jer">${T('all_n', { n: L.length })}</a><button type="button" class="bt b2" data-quiz>${T('pick')}</button></div></div></section>
  <section class="sec pd" id="bagasy"><div class="w"><div class="sh"><h2>${T('pr_t')}</h2><p>${T('pr_p')}</p></div><div class="rg"><div><h3>${T('pr_a')}</h3>${road(Object.keys(places).filter((k) => places[k].pp && places[k].d === 't').sort((a, b) => km(a) - km(b)))}</div><div><h3>${T('pr_b')}</h3>${road(Object.keys(places).filter((k) => places[k].pp && places[k].d !== 't').sort((a, b) => km(a) - km(b)))}<p class="dm">${T('pr_f')}</p><div class="pq"><h3>${T('ask_t')}</h3><p>${T('ask_p')}</p><button type="button" class="bt b3" data-quiz>${T('pick')}</button></div></div></div></div></section>
  <section class="sec" id="esep"><div class="w"><div class="sh"><h2>${T('cl_t')}</h2><p>${T('cl_p')}</p></div><div id="calc"></div></div></section>
  <section class="sec" id="maqsat" style="padding-top:0"><div class="w"><div class="sh"><h2>${T('us_t')}</h2><p>${T('us_p')}</p></div><div id="uses"></div></div></section>
  <section class="sec" id="tekseru" style="padding-top:0"><div class="w ck"><div><div class="sh"><h2>${T('ck_t')}</h2><p>${T('ck_p')}</p></div><ol class="n5">${[1, 2, 3, 4, 5].map((i) => `<li><b>${T('ck' + i)}</b><span>${T('ck' + i + 'd')}</span></li>`).join('')}</ol></div>
    <div><div class="qt"><blockquote>«${T('qt')}»</blockquote><p>${T('qt_p')}</p><div><button type="button" class="lk" data-vid="DhVl-3oN-Jc">${T('qt_v')}</button></div></div><div class="how"><h3>${T('how_t')}</h3><ol class="how" style="margin:0">${[1, 2, 3, 4].map((i) => `<li><span>${i}</span><span>${T('how' + i)}</span></li>`).join('')}</ol></div></div></div></section>
  <section class="sec" id="asylhan" style="padding-top:0"><div class="w"><div class="ab"><div class="ph"><img src="img/owner.webp" width="900" height="1200" loading="lazy" alt="${T('ab_t')}"><img src="img/office.webp" width="900" height="1200" loading="lazy" alt="Konys Invest, ${esc(tx(cfg.addr))}"></div>
    <div class="tx"><h2>${T('ab_t')}</h2><p>${nb(T('ab_p1', { n: cfg.fam }))}</p><p>${T('ab_p2')}</p><div class="rt"><b>${esc(cfg.rating)}</b><span>${T('ab_r', { n: cfg.rn })}<br><a class="lk" href="${esc(cfg.gis)}/tab/reviews" target="_blank" rel="noopener">${T('ab_v')}</a></span></div></div></div>
    <div class="rws" tabindex="0">${(cfg.rv || KR).slice().sort((a, b) => (b.l === S.lang) - (a.l === S.lang)).map((r) => `<figure><blockquote lang="${r.l}">${esc(r.t)}</blockquote><figcaption>${T('rv_src', { d: day(r.d) })}</figcaption></figure>`).join('')}</div></div></section>
  <section class="sec sl" id="satu"><div class="w g"><div class="sh"><h2>${T('sl_t')}</h2><p>${T('sl_p')}</p><small>${T('sl_f')}</small></div><form id="sf"><div class="r2"><label>${T('sl_1')}<input class="in" name="pl" required maxlength="60" autocomplete="off"></label><label>${T('sl_4')}<select name="use">${['izh', 'lph', 'kh', 'com', 'prom'].map((u) => `<option value="${u}">${tx(U[u])}</option>`).join('')}</select></label></div><div class="r2"><label>${T('sl_2')}<input class="in" name="ar" inputmode="decimal" maxlength="12"></label><label>${T('sl_3')}<input class="in" name="pr" inputmode="decimal" maxlength="14"></label></div>${KLead.fields()}${KLead.foot(T(API ? 'lf_send' : 'sl_b'), 'b3')}</form></div></section>
  <section class="sec" id="suraq"><div class="w fw"><div class="sh"><h2>${T('fq_t')}</h2></div><div class="fq">${(cfg.faq || KF).map((x, i) => `<details${i ? '' : ' open'}><summary>${esc(tx(x.q))}${ic('down')}</summary><p>${esc(tx(x.a))}</p></details>`).join('')}</div></div></section>
  <section class="sec" id="bailanys" style="padding-top:0"><div class="w ct"><div><div class="sh"><h2>${T('ct_t')}</h2></div><dl><div><dt>${T('ct_a')}</dt><dd>${esc(tx(cfg.addr))}</dd></div><div><dt>${T('ct_h')}</dt><dd>${esc(tx(cfg.hours))}</dd></div><div><dt>${T('ct_p')}</dt><dd><a href="tel:${cfg.phone.replace(/[^\d+]/g, '')}" data-call>${esc(cfg.phone)}</a></dd></div><div><dt>${T('ct_n')}</dt><dd><a class="lk" href="https://instagram.com/${esc(cfg.insta)}" target="_blank" rel="noopener">@${esc(cfg.insta)}</a></dd></div></dl>
    <div class="ac"><a class="bt" data-wa href="${wa(T('m_gen'))}" target="_blank" rel="noopener">${ic('wa')}${T('ct_wa')}</a><a class="bt b2 sm" href="tel:${cfg.phone.replace(/[^\d+]/g, '')}" data-call>${ic('phone')}${T('call')}</a><a class="bt b2 sm" href="https://2gis.kz/almaty/directions/points/%7C${cfg.lon}%2C${cfg.lat}" target="_blank" rel="noopener">${ic('map')}${T('ct_r')}</a></div></div>
    <div class="mp" id="mp"></div></div>${API ? `<div class="w"><div class="lfb"><div><h2>${T('lf_home')}</h2><p>${T('lf_home_p')}</p></div><form id="lfin"></form></div></div>` : ''}</section>`;
  calc($('#calc')); uses(); KLead.inline($('#lfin')); sell($('#sf'));
  const go = () => KMap.mount($('#rl'), { mode: 'hero', lang: S.lang, night: night(), places: mapPlaces(['besagash', 'tuzdybastau', 'birlik', 'talgar', 'tokpanov', 'baiserke']), marks: mapMarks(), view: S.sel ? { place: S.sel } : null, intro: !home.done, set: { poi: false, dist: innerWidth > 1000 }, onPick: pick, avoid, top: 58, pad: heroPad }).then((ok) => { home.done = 1; if (!ok) $$('.hero .fm').forEach((x) => { x.hidden = false; }); });
  if (home.done) go(); else (window.requestIdleCallback || ((f) => setTimeout(f, 400)))(() => { if ($('#rl')) go(); }, { timeout: 1200 });
  const mp = $('#mp'); new IntersectionObserver((e, ob) => { if (e.some((x) => x.isIntersecting)) { ob.disconnect(); mp.innerHTML = `<iframe title="${T('ct_a')}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${cfg.lat},${cfg.lon}&z=15&hl=${S.lang === 'kk' ? 'kk' : 'ru'}&output=embed"></iframe>`; } }, { rootMargin: '400px' }).observe(mp);
}

/* ---------- расчёт рассрочки ---------- */
const canCalc = (o) => o.pay === 'inst' && o.st !== 'sold' && (o.p || o.pp) && !o.opt;
function calc(el, fixed) {
  const L = list().filter(canCalc).sort((a, b) => (b.rate === 0) - (a.rate === 0) || rank(a, b)); if (!L.length) { el.remove(); return; }
  let o = fixed || L.find((x) => x.id === S.calc) || L[0], A, D, N;
  const pp = () => o.pp || o.p / o.a1, full = () => (o.p && !o.a2 ? o.p : o.p && o.pp && !o.pp2 ? o.pp * A : o.p && o.p2 && o.a2 ? o.p + (o.p2 - o.p) * (A - o.a1) / (o.a2 - o.a1) : o.p && !o.p2 ? o.p : pp() * A) + (o.rate === 'fix' && N === o.m[1] ? o.add : 0);
  const know = () => !!(o.dn || o.dp), minD = () => { const f = full(); return know() ? Math.min(f * 0.9, Math.max(o.dn || 0, o.dp ? f * o.dp / 100 : 0)) : f * 0.1; };
  const terms = () => { const [a, b] = o.m || [6, 12], t = [3, 6, 12, 18, 24, 36].filter((x) => x >= a && x <= b); return t.length ? t : [b]; };
  const reset = () => { A = o.a2 ? o.a1 : o.a1; const t = terms(); N = t.includes(12) ? 12 : t[t.length - 1]; D = know() ? minD() : full() * 0.3; };
  const step = 0.5, hasA = () => o.a2 && o.a2 - o.a1 >= 1 && !(o.p && !o.p2 && !o.pp);
  const draw = () => {
    reset(); el.innerHTML = `<div class="cl"><div class="lf">${fixed ? '' : `<div class="fl"><label for="co">${T('cl_o')}</label><select id="co">${L.map((x) => `<option value="${x.id}"${x.id === o.id ? ' selected' : ''}>${esc(pname(x.pl))}, ${area(x.a1, x.a2)}${x.use === 'house' ? ', ' + tx(U.house) : ''}${x.rate === 0 ? ', 0%' : ''}</option>`).join('')}</select></div>`}
      ${hasA() ? `<div class="fl"><label for="ca">${T('cl_a')}<output id="oa"></output></label><input type="range" id="ca" min="${o.a1}" max="${o.a2}" step="${step}" value="${A}"></div>` : ''}
      <div class="fl"><label for="cd">${T('cl_d')}<output id="od"></output></label><input type="range" id="cd" min="0" max="100" step="1" value="0"><small id="md"></small></div>
      ${terms().length > 1 ? `<div class="fl"><span class="lb">${T('cl_m')}</span><div class="sgm" id="cm">${terms().map((x) => `<button type="button" data-n="${x}" aria-pressed="${x === N}">${T('mon', { n: x })}</button>`).join('')}</div></div>` : ''}</div>
      <div class="rs"><p class="mo"><small>${T('cl_res')}</small><span id="rm"></span></p><div class="pb" id="pb" aria-hidden="true"></div><div class="pl2"><div>${T('cl_down')}<b id="r1"></b></div><div><span id="r3"></span><b id="r2"></b></div></div><p class="nb">${T('cl_total')}: <b id="rf"></b>. <span id="rn"></span></p>${API ? `<button type="button" class="bt b3" data-want>${T('lf_calc')}</button><a class="lk" id="rw" data-wa="${esc(o.id)}" target="_blank" rel="noopener">${T('lf_or')}</a>` : `<a class="bt b3" id="rw" data-wa="${esc(o.id)}" target="_blank" rel="noopener">${ic('wa')}${T('cl_send')}</a>`}</div></div>`;
    upd();
  };
  const nice = (x) => Math.round(x / 50000) * 50000;
  const upd = () => {
    const F = full(), mn = nice(minD()), mx = nice(F * 0.9), s = $('#cd', el); if (D < mn) D = mn; if (D > mx) D = mx;
    s.value = mx > mn ? Math.round((D - mn) / (mx - mn) * 100) : 0; $$('input[type=range]', el).forEach((r) => r.style.setProperty('--v', ((r.value - r.min) / (r.max - r.min || 1) * 100) + '%'));
    const M = (F - D) / N, set = (i, v) => { const e = $(i, el); if (e) e.textContent = v; };
    set('#oa', area(A)); set('#od', mny(D)); set('#md', know() ? T('cl_min', { x: mny(mn) }) : T('cl_md')); set('#rm', M >= 1e6 ? mny(Math.round(M / 1e4) * 1e4) : sp(Math.round(M / 1000) * 1000) + '\u00a0₸'); set('#r1', mny(D)); set('#r2', mny(F - D)); set('#r3', T('cl_rest', { n: N })); set('#rf', mny(Math.round(F / 1e4) * 1e4));
    set('#rn', o.rate === 0 ? T('cl_0') + (o.till ? ' ' + T('cl_till', { d: day(o.till, 'to') }) : '') : o.rate === 'fix' ? T('cl_fix', { n: N, x: mny(o.add) }) : (know() && o.m ? '' : T('cl_unk') + ' ') + T('cl_ask'));
    const b = $('#pb', el); b.style.setProperty('--f', Math.max(9, D / F * 100).toFixed(1) + '%'); if (b.childElementCount !== N + 1) b.innerHTML = '<i></i>'.repeat(N + 1);
    $('#rw', el).href = wa(`${T('m_hi')} ${T('m_calc', { x: `№${o.id}, ${pname(o.pl)}, ${area(A)}`, d: mny(D), m: N, p: sp(Math.round(M / 1000) * 1000) + ' ₸' }).replace(/\u00a0/g, ' ')}\n${url(o)}`);
  };
  el.oninput = (e) => { const t = e.target; if (t.id === 'ca') { A = +t.value; D = Math.max(D, minD()); upd(); } if (t.id === 'cd') { const mn = nice(minD()), mx = nice(full() * 0.9); D = nice(mn + (mx - mn) * t.value / 100); upd(); } };
  el.onchange = (e) => { if (e.target.id === 'co') { o = byId(e.target.value) || o; S.calc = o.id; draw(); } };
  el.onclick = (e) => { if (e.target.closest('[data-want]')) return KLead.open('calc', { obj: o.id, calc: { a: A, f: Math.round(full()), d: Math.round(D), m: N } }); const b = e.target.closest('[data-n]'); if (b) { N = +b.dataset.n; $$('[data-n]', el).forEach((x) => x.setAttribute('aria-pressed', x === b)); upd(); } };
  draw();
}

/* ---------- что можно строить ---------- */
const UA = { izh: [3, 12, 6], lph: [3, 25, 7], sad: [4, 12, 6], kh: [10, 300, 34], com: [6, 80, 14], prom: [20, 1600, 150] };
function uses() {
  const el = $('#uses'); if (!el) return; const ks = ['lph', 'izh', 'kh', 'sad', 'com', 'prom'], big = (v) => (UA[S.use][1] > 100 ? Math.round(Math.exp(Math.log(UA[S.use][0]) + (Math.log(UA[S.use][1]) - Math.log(UA[S.use][0])) * v / 100)) : +(UA[S.use][0] + (UA[S.use][1] - UA[S.use][0]) * v / 100).toFixed(0)), inv = (a) => { const [x, y] = UA[S.use]; return y > 100 ? (Math.log(a) - Math.log(x)) / (Math.log(y) - Math.log(x)) * 100 : (a - x) / (y - x) * 100; };
  const draw = () => { const u = U[S.use]; el.innerHTML = `<div class="ug"><div class="tbs" role="tablist">${ks.map((k) => `<button type="button" role="tab" data-u="${k}" aria-selected="${k === S.use}">${tx(U[k])}</button>`).join('')}</div><div class="uv"><div class="pc" id="up"></div><div class="tx"><h3>${tx(u.t)}</h3>
      <ul class="yes">${tx(u.y).map((x) => `<li>${ic('ok')}<span>${esc(x)}</span></li>`).join('')}${tx(u.n).map((x) => `<li>${ic('x').replace('class="ic"', 'class="ic no"')}<span>${esc(x)}</span></li>`).join('')}</ul>
      <div class="fl"><label for="ur">${T('us_s')}<output id="uo"></output></label><input type="range" id="ur" min="0" max="100" step="1" value="${inv(S.ua)}"><small id="ud"></small></div>${nOf(u.g) ? `<a class="bt b2" href="#/jer?u=${S.use}">${T('us_go')}</a>` : ''}</div></div></div>`; pc(); };
  const pc = () => { const r = $('#ur', el); r.style.setProperty('--v', r.value + '%'); const w = Math.sqrt(S.ua * 100 / 1.5); $('#uo', el).textContent = area(S.ua); $('#ud', el).textContent = T('us_d', { a: Math.round(w), b: Math.round(w * 1.5) }); $('#up', el).innerHTML = scene({ id: 'u' + S.use, use: S.use, a1: S.ua, pl: { prom: 'kairat', sad: 'tokpanov', com: 'amangeldi', kh: 'kyzylkairat' }[S.use] || 'birlik', line1: S.use === 'com', rail: S.use === 'prom' && S.ua >= 100, util: 1 }, { w: 480, h: 350, dims: S.ua < 60, pad: 62, exact: 1, k: 'u' }); };
  el.onclick = (e) => { const b = e.target.closest('[data-u]'); if (b) { S.use = b.dataset.u; S.ua = UA[S.use][2]; draw(); } };
  el.oninput = (e) => { if (e.target.id === 'ur') { S.ua = big(+e.target.value); pc(); } };
  draw();
}

/* ---------- каталог ---------- */
const Q = () => Object.fromEntries(new URLSearchParams(location.hash.split('?')[1] || ''));
const ARS = { 1: [0, 6.01], 2: [6, 10.01], 3: [10, 99.99], 4: [100, 1e9] };
function match(o, q) {
  if (!inG(o, q.g) || (q.u && o.use !== q.u) || (q.pl && o.pl !== q.pl)) return false;
  if (q.ar && ARS[q.ar]) { const [a, b] = ARS[q.ar]; if ((o.a2 || o.a1) < a || o.a1 > b) return false; }
  if (q.i && o.pay !== 'inst') return false; if (q.z && !(o.pay === 'inst' && o.rate === 0)) return false;
  if (q.m) { const X = q.m * 1e6, n = need(o); if (!((o.p && o.p <= X) || (o.cashp && o.cashp <= X) || (n && n <= X))) return false; }
  return true;
}
function catalog() {
  const q = Q(), all = list(), set = (k, v) => { const n = { ...Q() }; if (v) n[k] = v; else delete n[k]; if (k === 'g') delete n.u; const s = new URLSearchParams(n).toString(); history.replaceState(history.state, '', '#/jer' + (s ? '?' + s : '')); draw(); };
  const sort = { ch: (a, b) => (a.p || a.pp * a.a1 || 1e15) - (b.p || b.pp * b.a1 || 1e15), nr: (a, b) => km(a.pl) - km(b.pl), bg: (a, b) => (b.a2 || b.a1) - (a.a2 || a.a1), new: rank };
  app.innerHTML = '<div class="cat"><div class="w" id="ct"></div></div>';
  const draw = () => {
    const q = Q(), L = all.filter((o) => match(o, q)).sort((a, b) => (a.st === 'sold') - (b.st === 'sold') || (a.st === 'booked') - (b.st === 'booked') || (sort[q.s] || sort.new)(a, b)), op = (v, t, c) => `<option value="${v}"${String(c || '') === String(v) ? ' selected' : ''}>${t}</option>`, fo = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.f;
    $('#ct').innerHTML = `<h1>${T('cat_t')}</h1><div class="fb"><div class="tbs" role="tablist">${[['', 'g_all'], ...USES].map(([g, t]) => `<button type="button" role="tab" data-g="${g}" aria-selected="${(q.g || (q.u && U[q.u] ? U[q.u].g : '')) === g}">${T(t)}<span>${all.filter((o) => inG(o, g)).length}</span></button>`).join('')}</div>
      <div class="fr"><label>${T('f_pl')}<select data-f="pl">${op('', T('any'), q.pl)}${signs().map((k) => op(k, `${esc(pname(k))} (${nPl(k)})`, q.pl)).join('')}</select></label><label>${T('f_mo')}<select data-f="m">${op('', T('any'), q.m)}${[2, 3, 5, 10, 15, 25, 50].map((x) => op(x, T('upto', { n: x }), q.m)).join('')}</select></label><label>${T('f_ar')}<select data-f="ar">${op('', T('any'), q.ar)}${[1, 2, 3, 4].map((x) => op(x, T('ar' + x), q.ar)).join('')}</select></label><label>${T('f_so')}<select data-f="s">${[['', 'so_new'], ['ch', 'so_ch'], ['nr', 'so_nr'], ['bg', 'so_bg']].map(([v, t]) => op(v, T(t), q.s)).join('')}</select></label></div>
      <div class="fr2"><button type="button" class="tg" data-t="i" aria-pressed="${!!q.i}">${T('t_in')}</button><button type="button" class="tg" data-t="z" aria-pressed="${!!q.z}">${T('t_0')}</button><span class="cn" role="status">${T('found', { n: L.length })}</span></div>${q.m ? `<p class="dm" style="margin:0">${T('mo_h')}</p>` : ''}</div>
      ${L.length ? `<div class="gr">${L.map(card).join('')}</div><p class="dm">${T('sc_n')}</p>` : `<div class="em"><h3 class="fx" style="font-size:32px">${T('em_t')}</h3><p>${T('em_p')}</p><button type="button" class="bt b2" data-reset>${T('reset')}</button></div>`}
      <div class="ask"><div><h2>${T('ask_t')}</h2><p>${T('ask_p')}</p></div><button type="button" class="bt" data-quiz>${T('pick')}</button></div>`;
    if (fo) { const e = $(`[data-f="${fo}"]`); if (e) e.focus(); } const c = $('.tbs [aria-selected=true]'); if (c && c.offsetLeft > innerWidth - 120) c.parentNode.scrollLeft = c.offsetLeft - 40;
  };
  const el = $('#ct'); el.onchange = (e) => { if (e.target.dataset.f) set(e.target.dataset.f, e.target.value); };
  el.onclick = (e) => { const g = e.target.closest('[data-g]'), t = e.target.closest('[data-t]'); if (g) set('g', g.dataset.g); else if (t) set(t.dataset.t, Q()[t.dataset.t] ? '' : '1'); else if (e.target.closest('[data-reset]')) { history.replaceState(history.state, '', '#/jer'); draw(); } };
  draw();
}

/* ---------- страница участка ---------- */
function detail(id) {
  const o = byId(id);
  if (!o) { app.innerHTML = `<div class="cat"><div class="w"><div class="em"><h1 style="font-size:44px;margin:0">${T('nf_t')}</h1><p>${T('nf_p')}</p><a class="bt" href="#/jer">${T('all_n', { n: list().filter(live).length })}</a></div></div></div>`; return; }
  hit('obj', o.id); document.title = head(o) + ' | Konys Invest';
  const was = KLead.was(o.id), P = ph(o), f = tx(o.f) || [], sim = list().filter((x) => x.id !== o.id && live(x) && U[x.use].g === U[o.use].g).sort((a, b) => (b.pl === o.pl) - (a.pl === o.pl) || Math.abs(km(a.pl) - km(o.pl)) - Math.abs(km(b.pl) - km(o.pl))).slice(0, 4), g = o.geo ? KMap.centre(o.geo) : pt(o.pl);
  const kv = [[T('use'), tx(U[o.use].t)], [T('size'), area(o.a1, o.a2)], o.sz ? [T('dims'), o.sz + ' м'] : 0, o.area ? [T('harea'), o.area + ' м²'] : 0, o.c > 1 ? [T('left'), o.c] : 0, [T('dist'), '≈ ' + km(o.pl) + ' ' + T('km')], [T('upd'), day(o.d)]].filter(Boolean);
  app.innerHTML = `<div class="dt"><div class="w"><a class="bk" href="#/jer" data-back>${ic('left')}${T('plots')}</a>
    <div class="top"><div><div class="pic">${P.length ? `<div class="gal">${P.map((p) => `<img src="${esc(p.b)}" alt="${esc(head(o))}">`).join('')}</div>` : scene(o, { w: 480, h: 372, dims: !o.sz && o.a1 < 60, pad: 64, k: 'd' })}${sign(o)}${stt(o)}${favB(o)}</div>${P.length ? '' : `<p class="dm" style="margin-top:10px">${T('sc_n')}</p>`}</div>
      <div class="inf"><div><p class="us">${T('no', { n: o.id })}</p><h1>${area(o.a1, o.a2)}</h1><p class="us">${esc(pname(o.pl))}, ${tx(U[o.use])}</p></div>
        <div><p class="big">${o.old ? `<s>${nm(o.old / 1e6)}</s>` : ''}${price(o)}</p>${o.p && o.pp && !o.from ? `<p class="sub">${T('one', { x: o.pp2 ? rng(o.pp, o.pp2) : mny(o.pp) })}</p>` : ''}${o.next ? `<p class="sub"><b>${T('next', { d: day(o.next.from, 'since'), x: mny(o.next.pp) })}</b></p>` : ''}</div>
        ${payLong(o) ? `<p class="pay">${esc(payLong(o))}${o.till ? '. ' + T('cl_till', { d: day(o.till, 'to') }) : ''}</p>` : ''}
        ${was ? `<p class="lfs">${ic('ok')}<span>${T('lf_was', { n: was })}</span></p>` : ''}<div class="ac">${ask(o, 'wa_see')}${API && live(o) ? `<a class="bt b2 sm" data-wa="${esc(o.id)}" href="${waObj(o)}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a>` : ''}<a class="bt b2 sm" data-call="${esc(o.id)}" href="tel:${cfg.phone.replace(/[^\d+]/g, '')}">${ic('phone')}${T('call')}</a>${live(o) ? `<button type="button" class="bt b2 sm" data-show="${esc(o.id)}">${ic('cal')}${T('kb_req')}</button>` : ''}<button type="button" class="bt b2 sm" data-share="${esc(o.id)}">${ic('share')}${T('share')}</button></div>
        <ul class="fs">${f.map((x) => `<li>${ic('ok')}<span>${esc(x)}</span></li>`).join('')}</ul></div></div>
    ${tx(o.tx) ? `<section><h2>${T('about')}</h2><p style="max-width:70ch;white-space:pre-line">${esc(tx(o.tx))}</p></section>` : ''}
    <section><dl class="kv">${kv.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>
    ${(o.v || []).length ? `<section><h2>${T('vd_t')}</h2><div class="vds">${o.v.map((v, i) => `<button type="button" data-vid="${esc(v)}">${ic('play')}<span><b>${T('vd_n', { n: i + 1 })}</b><br><small>@${esc(cfg.insta)}</small></span></button>`).join('')}</div></section>` : ''}
    ${(o.lots || []).length ? `<section><h2>${T('lt_t')}</h2><p class="dm" style="margin:0 0 16px">${T(API ? 'lt_p2' : 'lt_p', { a: o.lots.filter((l) => !l.s).length, b: o.lots.length })}</p><div class="lts">${o.lots.map((l) => (l.s ? `<span class="s${l.s}"><b>${esc(l.n)}</b><small>${area(l.a)}</small><small>${T('lt_' + l.s)}</small></span>` : API ? `<button type="button" data-lead="call" data-o="${esc(o.id)}" data-l="${esc(l.n)}"><b>${esc(l.n)}</b><small>${area(l.a)}</small><small>${l.p ? mny(l.p) : T('lt_0')}</small></button>` : `<a data-wa="${esc(o.id)}" target="_blank" rel="noopener" href="${wa(`${T('m_hi')} ${T('m_obj', { n: o.id, x: head(o) })} ${T('m_lot', { n: l.n })}\n${url(o)}`)}"><b>${esc(l.n)}</b><small>${area(l.a)}</small><small>${l.p ? mny(l.p) : T('lt_0')}</small></a>`)).join('')}</div></section>` : ''}
    ${canCalc(o) ? `<section><h2>${T('cl_t')}</h2><div id="calc"></div></section>` : ''}
    <section><h2>${T('loc_t')}</h2><div class="lm"><div class="rl" id="rl"></div></div><p class="dm" style="margin-top:12px">${T('from_c', { n: km(o.pl) })}. ${T(o.geo ? 'loc_x' : 'loc_p')}</p><div class="lml"><a class="bt sm" href="#/karta?${o.geo ? 'o=' + esc(o.id) : 'pl=' + o.pl}">${ic('map')}${T('mp_open')}</a><a class="bt b2 sm" href="#/karta?${o.geo ? 'o=' + esc(o.id) : 'pl=' + o.pl}&r=1">${ic('route')}${T('mp_route')}</a><a class="bt b2 sm" href="https://2gis.kz/almaty/geo/${g[1]}%2C${g[0]}?m=${g[1]}%2C${g[0]}%2F14" target="_blank" rel="noopener">${T('open_g')}</a><a class="bt b2 sm" href="https://maps.google.com/?q=${g[0]},${g[1]}&z=14" target="_blank" rel="noopener">${T('open_m')}</a></div></section>
    ${sim.length ? `<section><h2>${T('sim_t')}</h2><div class="gr sim">${sim.map(card).join('')}</div></section>` : ''}</div></div>`;
  if (canCalc(o)) calc($('#calc'), o);
  const rl = $('#rl');
  new IntersectionObserver((e, ob) => { if (e.some((x) => x.isIntersecting)) { ob.disconnect(); if (rl.isConnected) KMap.mount(rl, { mode: 'lite', lang: S.lang, night: night(), places: mapPlaces([o.pl]), plots: mapPlots(), marks: mapMarks(), view: o.geo ? { plot: o.id } : { place: o.pl }, top: 4 }); } }, { rootMargin: '300px' }).observe(rl);
}
function favs() {
  const L = S.fav.map(byId).filter(Boolean);
  app.innerHTML = `<div class="cat"><div class="w"><h1>${T('fav_t')}</h1>${L.length ? `<div class="gr">${L.map(card).join('')}</div>` : `<div class="em"><p>${T('fav_e')}</p><a class="bt" href="#/jer">${T('all_n', { n: list().filter(live).length })}</a></div>`}</div></div>`;
}

/* ---------- окна ---------- */
let lastF = null;
function sheet(html, cls) {
  shut(); lastF = document.activeElement; const d = document.createElement('div'); d.className = 'sheet ' + (cls || ''); d.innerHTML = `<div role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; document.body.appendChild(d); document.body.style.overflow = 'hidden';
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) shut(); }); d.firstChild.focus({ preventScroll: true }); return d;
}
const shut = () => { const s = $('.sheet'); if (s) { s.remove(); document.body.style.overflow = ''; if (lastF && lastF.isConnected) lastF.focus({ preventScroll: true }); } };
const hh = (t) => `<div class="hh"><h2>${t}</h2><button type="button" class="ib" data-x aria-label="${T('close')}">${ic('x')}</button></div>`;
function video(c) { sheet(`<div class="hh"><a class="lk" href="https://www.instagram.com/reel/${esc(c)}/" target="_blank" rel="noopener">Instagram</a><button type="button" class="ib" data-x aria-label="${T('close')}">${ic('x')}</button></div><iframe src="https://www.instagram.com/reel/${esc(c)}/embed/" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="${T('video')}"></iframe><p class="lo">${T('vd_l')}</p>`, 'vid'); }
function settings() {
  const seg = (a, cur, k) => `<div class="sgm">${a.map(([v, t]) => `<button type="button" data-s="${k}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
  const d = sheet(`${hh(T('settings'))}<div class="fm"><div class="fl"><span class="lb">${T('st_l')}</span>${seg([['kk', 'Қазақша'], ['ru', 'Русский']], S.lang, 'lang')}</div><div class="fl"><span class="lb">${T('st_t')}</span>${seg([['light', T('st_1')], ['dark', T('st_2')]], S.theme, 'theme')}</div><div class="fl"><span class="lb">${T('st_f')}</span>${seg([[0, T('st_f0')], [1, T('st_f1')], [2, T('st_f2')]], S.fs, 'fs')}</div>
    <div class="pm"><b>${T('promo')}</b><a href="tel:${SM.tel}">${SM.show}</a><span><a style="font-size:1em" href="https://wa.me/${SM.wa}" target="_blank" rel="noopener">WhatsApp</a>, <a style="font-size:1em" href="https://sitemakerkz.com/" target="_blank" rel="noopener">sitemakerkz.com</a></span></div></div>`);
  d.addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b) return; const k = b.dataset.s, v = k === 'fs' ? +b.dataset.v : b.dataset.v; S[k] = v; LS.set(k, v); look(); route(true); settings(); });
}
function quiz() {
  const s = { g: '', pl: [], m: '' }, P = signs();
  const d = sheet(`${hh(T('q_t'))}<form id="qf"><fieldset class="fl"><legend class="lb" style="margin-bottom:8px">${T('q_1')}</legend><div class="sgm" data-k="g">${USES.map(([g, t]) => `<button type="button" data-v="${g}" aria-pressed="false">${T(t)}</button>`).join('')}</div></fieldset>
    <fieldset class="fl"><legend class="lb" style="margin-bottom:8px">${T('q_2')}</legend><div class="sgm" data-k="pl">${P.map((k) => `<button type="button" data-v="${k}" aria-pressed="false">${esc(pname(k))}</button>`).join('')}</div></fieldset>
    <fieldset class="fl"><legend class="lb" style="margin-bottom:8px">${T('q_3')}</legend><div class="sgm" data-k="m">${[2, 3, 5, 10, 15, 25].map((x) => `<button type="button" data-v="${x}" aria-pressed="false">${x} ${T('mln')}</button>`).join('')}</div></fieldset>
    ${KLead.fields()}${KLead.foot(T(API ? 'lf_send' : 'q_s'))}</form>`);
  d.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; const k = b.parentNode.dataset.k, v = b.dataset.v; if (k === 'pl') { s.pl = s.pl.includes(v) ? s.pl.filter((x) => x !== v) : [...s.pl, v]; b.setAttribute('aria-pressed', s.pl.includes(v)); } else { s[k] = s[k] === v ? '' : v; $$('button', b.parentNode).forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === s[k])); } });
  KLead.bind($('#qf', d), () => { const L = []; if (s.g) L.push(`${T('m_q1')}: ${T(USES.find((x) => x[0] === s.g)[1])}`); if (s.pl.length) L.push(`${T('m_q2')}: ${s.pl.map(pname).join(', ')}`); if (s.m) L.push(`${T('m_q3')}: ${T('upto2', { n: s.m })}`); return { kind: 'pick', msg: '', want: { use: s.g ? Object.keys(U).filter((k) => U[k].g === s.g) : [], pl: s.pl, m: s.m ? s.m * 1e6 : 0 }, text: [T('m_pick'), ...L].join('\n') }; }, { sent: API ? null : shut });
}
// продажа своего участка
function sell(f) {
  if (!f) return; KLead.bind(f, (say) => { const v = f.pl.value.trim(), ar = f.ar.value.trim(), pr = f.pr.value.trim(), num = (x) => Number(x.replace(/\s/g, '').replace(',', '.').replace(/[^\d.]/g, '')) || 0, k = Object.keys(places).find((x) => [places[x].kk, places[x].ru].some((y) => y && y.toLowerCase() === v.toLowerCase())); if (!v) { say(T('sl_1') + '?'); f.pl.focus(); return null; }
    const L = [`${T('m_q2')}: ${v}`, `${T('m_q1')}: ${tx(U[f.use.value])}`]; if (ar) L.push(`${T('m_s2')}: ${ar} ${T('sot')}`); if (pr) L.push(`${T('m_s3')}: ${pr} ${T('mln')}`); return { kind: 'sell', msg: k ? '' : `${T('m_q2')}: ${v}`, ...(k ? { pl: k } : {}), want: { use: [f.use.value], a1: num(ar), m: Math.round(num(pr) * 1e6) }, text: [T('m_sell'), ...L].join('\n') }; });
}
let tt; const toast = (m) => { $$('.to').forEach((x) => x.remove()); const d = document.createElement('div'); d.className = 'to'; d.setAttribute('role', 'status'); d.textContent = m; document.body.appendChild(d); clearTimeout(tt); tt = setTimeout(() => d.remove(), 2400); };

const copy = (u) => { const old = () => { const a = document.createElement('textarea'); a.value = u; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); toast(T('copied')); } catch (x) {} a.remove(); }; if (navigator.clipboard) navigator.clipboard.writeText(u).then(() => toast(T('copied'))).catch(old); else old(); };

/* ---------- сервер: счётчики, заявки, свежие данные ---------- */
const send = (p, b) => { if (!API || navigator.webdriver) return; try { fetch(API + p, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).catch(() => {}); } catch (e) {} };
const hit = (k, o) => send('/hit', { k, o: o || '' });
const agree = () => (API ? `<p class="ag">${T('ag', { x: `<button type="button" class="lk" data-ag>${T('ag_l')}</button>` })}</p>` : '');
async function fresh() {
  if (!API) return;
  const put = (d) => { if (!d) return; if (d.cfg) cfg = { ...K.cfg, ...d.cfg }; if (d.places) places = d.places; if (d.objs) objs = d.objs; if (d.marks && (d.objs || d.marks.length)) mks = d.marks; };
  const c = LS.get('data', null); if (c) put(c);
  try { const r = await fetch(API + '/data'); const d = await r.json(); const s = JSON.stringify(d); if (s !== JSON.stringify(c)) { put(d); LS.set('data', d); chrome(); route(true); } } catch (e) {}
}

/* ---------- маршруты и события ---------- */
const look = () => { const r = document.documentElement; r.dataset.theme = S.theme === 'dark' ? 'dark' : 'light'; r.dataset.fs = S.fs; const m = $('meta[name=theme-color]'); if (m) m.content = S.theme === 'dark' ? '#162F28' : '#FFFFFF'; };
let cur0 = '', from = '', go = '', key = 0; const pos = {};
function route(keep) {
  const h = location.hash || '#/', p = h.split('?')[0], y = scrollY, st = history.state && history.state.ki; KMap.unmount(); shut(); app.onclick = null; document.body.classList.toggle('onmap', p === '#/karta'); chrome();
  const m = p.match(/^#\/jer\/([\w-]+)/);
  if (m) detail(m[1]); else if (p === '#/jer') catalog(); else if (p === '#/tandauly') favs(); else if (p === '#/karta') KKarta(); else if (p.startsWith('#/kabinet')) KKab(); else home();
  if (!keep) { from = cur0; cur0 = h; }
  if (st) key = st; else { key = Date.now(); history.replaceState({ ki: key }, '', location.href); }
  if (p === '#/karta') scrollTo(0, 0); else if (keep) scrollTo({ top: y, behavior: 'instant' }); else if (go) jump(go); else scrollTo({ top: st && pos[st] ? pos[st] : 0, behavior: 'instant' });
  go = ''; bar();
}
const jump = (id) => { const e = document.getElementById(id); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
addEventListener('hashchange', () => route());
addEventListener('scroll', () => { bar(); if (key && history.state && history.state.ki === key) pos[key] = scrollY; }, { passive: true });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
document.addEventListener('click', (e) => {
  const t = (s) => e.target.closest(s); let b;
  if ((b = t('[data-fav]'))) { e.preventDefault(); const id = b.dataset.fav, on = !isFav(id); S.fav = on ? [id, ...S.fav] : S.fav.filter((x) => x !== id); LS.set('fav', S.fav); $$(`[data-fav="${id}"]`).forEach((x) => x.setAttribute('aria-pressed', on)); KKab.fav(); chrome(); toast(T(on ? 'fav_on' : 'fav_off')); if (location.hash === '#/tandauly') favs(); return; }
  if ((b = t('[data-vid]'))) { e.preventDefault(); video(b.dataset.vid); return; }
  if ((b = t('[data-pin]'))) { pick(b.dataset.pin || null); return; }
  if ((b = t('[data-road]'))) { const k = b.dataset.road; if (nPl(k)) location.hash = '#/jer?pl=' + k; else { S.sel = k; pick(k); jump('hero'); } return; }
  if ((b = t('[data-go]'))) { e.preventDefault(); const h = location.hash.split('?')[0]; if (h === '' || h === '#/') jump(b.dataset.go); else { go = b.dataset.go; location.hash = '#/'; } return; }
  if (t('[data-lang]')) { S.lang = S.lang === 'kk' ? 'ru' : 'kk'; LS.set('lang', S.lang); route(true); return; }
  if ((b = t('[data-ag]'))) { const p = b.closest('.ag'), n = p.nextElementSibling; if (n && n.matches('.agp')) n.remove(); else p.insertAdjacentHTML('afterend', `<p class="ag agp">${esc(T('ag_p'))}</p>`); return; } if ((b = t('[data-show]'))) { KLead.open('show', { obj: b.dataset.show }); return; } if ((b = t('[data-lead]'))) { const o = b.dataset; KLead.open(o.lead, { obj: o.o, lot: o.l, pl: o.pl }); return; } if (t('[data-set]')) { settings(); return; } if (t('[data-quiz]')) { quiz(); return; }
  if (t('[data-back]')) { if (/^#\/jer(\?|$)/.test(from)) { e.preventDefault(); history.back(); } return; }
  if ((b = t('[data-share]'))) { const o = byId(b.dataset.share), u = url(o); if (navigator.share) navigator.share({ title: head(o), url: u }).catch(() => {}); else copy(u); return; }
  if ((b = t('[data-wa]'))) hit('wa', b.dataset.wa); if ((b = t('[data-call]'))) hit('call', b.dataset.call);
});

window.KX = { S, LS, agree, K, U, T, tx, esc, ic, $, $$, nm, sp, mny, rng, area, day, today, list, byId, price, payShort, payLong, head, url, wa, waObj, pname, pt, km, card, scene, pic, sign, live, inG, need, nOf, nPl, ppText, signs, USES, mapPlaces, mapPlots, mapMarks, night, toast, sheet, shut, hh, video, copy, hit, send, chrome, route, favs, isFav, Q, API, app, SM, get cfg() { return cfg; }, get places() { return places; }, get objs() { return objs; }, get marks() { return mks; } };
KLead.start(); look(); hit('visit'); if (API) { const c = LS.get('data', null); if (c) { if (c.cfg) cfg = { ...K.cfg, ...c.cfg }; if (c.places) places = c.places; if (c.objs) objs = c.objs; if (c.marks && (c.objs || c.marks.length)) mks = c.marks; } } route(); fresh(); if (!location.hash.startsWith('#/kabinet')) KKab.init();
})();
