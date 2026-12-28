/* Домострой.kz: сайт. Данные: data.js или сервер админки (DSA). Тексты: i18n.js. Лента: tape.js. Карты: geo.js, hood.js. */
(() => {
'use strict';
const K = window.DS, X = window.DST, G = window.DSG, API = window.DSA || '';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k, d) { try { const v = localStorage.getItem('ds_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('ds_' + k, JSON.stringify(v)); } catch (e) {} } };
const SM = { tel: '+77476128411', show: '8 747 612 84 11', wa: '77476128411' };
let cfg = K.cfg, objs = K.objs;
const calm = () => S.still || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const S = { lang: LS.get('lang', 'ru') === 'kk' ? 'kk' : 'ru', theme: LS.get('theme', 'light'), fs: LS.get('fs', 0), still: LS.get('still', 0), fav: LS.get('fav', []), step: 1, more: 0, br: Object.assign({ r: 2, o: [], d: [], b: null, p: '' }, LS.get('br', {})), sl: { r: 0, d: '', z: 0 }, dc: { m: 'sell', k: [] }, cl: { m: 1, p: 32e6, d: 20, y: 20, r: 20 } };
const app = $('#app');

/* ---------- тексты и числа ---------- */
const T = (k, v) => { let s = (cfg.t && cfg.t[S.lang] && cfg.t[S.lang][k]) || X[S.lang][k] || X.ru[k] || k; if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; };
const tx = (o) => (!o || typeof o === 'string' ? o || '' : o[S.lang] || o.ru || o.kk || '');
const nm = (n, d = 1) => String(+(+n).toFixed(d)).replace('.', ',');
const sp = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
const mny = (n) => sp(n) + '\u00a0₸', mln = (n) => (n >= 1e6 ? nm(n / 1e6, 2) + '\u00a0' + T('mln') : mny(n));
const yrs = (n) => { const a = n % 10, b = n % 100; return n + '\u00a0' + T(a === 1 && b !== 11 ? 'yr1' : a > 1 && a < 5 && (b < 12 || b > 14) ? 'yr2' : 'yr5'); };
const MRU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], MKK = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
const day = (s) => { const [y, m, d] = s.split('-').map(Number); return S.lang === 'kk' ? `${y} жылғы ${d} ${MKK[m - 1]}` : `${d} ${MRU[m - 1]} ${y}`; };
const astana = () => new Date(Date.now() + 5 * 36e5), tel = () => cfg.phone.replace(/[^\d+]/g, '');
const wa = (m) => `https://wa.me/${cfg.wa}?text=${encodeURIComponent(m.replace(/\u00a0/g, ' '))}`;
const gen = () => wa(`${T('hi')} ${T('m_gen')}`);
const low = (s) => s.charAt(0).toLowerCase() + s.slice(1), up = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- значки ---------- */
const I = {
  wa: '<path d="M3.5 20.5 5 16.2A8.4 8.4 0 1 1 8 19.1Z"/><path d="M8.900 8.200c-.5 2.900 3.900 7.300 6.900 6.900.7-.1 1.300-.8 1.200-1.400l-1.900-1-.9.8c-1.200-.5-2.300-1.600-2.700-2.700l.8-.9-1-1.900c-.7-.2-2.300-.5-2.400.2Z"/>',
  gear: '<circle cx="12" cy="12" r="3.200"/><path d="M19.400 13.500a7.700 7.700 0 0 0 0-3l2-1.500-2-3.400-2.400 1a7.600 7.600 0 0 0-2.600-1.500L14 2.500h-4l-.4 2.600A7.600 7.600 0 0 0 7 6.600l-2.400-1-2 3.400 2 1.500a7.700 7.700 0 0 0 0 3l-2 1.500 2 3.400 2.400-1a7.600 7.600 0 0 0 2.600 1.500l.4 2.600h4l.4-2.600a7.600 7.600 0 0 0 2.600-1.500l2.400 1 2-3.400Z"/>',
  phone: '<path d="M6.500 3.500h3l1.500 4-2 1.500a12 12 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200Z"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', down: '<path d="m6 9 6 6 6-6"/>', left: '<path d="m15 5-7 7 7 7"/>', ok: '<path d="m4.500 12.500 5 5 10-11"/>',
  heart: '<path d="M12 20.300 4.700 13A4.700 4.700 0 0 1 11.300 6.300l.7.7.7-.7A4.700 4.700 0 0 1 19.300 13Z"/>', plan: '<path d="M4 4h16v16H4Z"/><path d="M12 4v7M4 14h6M14 14h6M10 14v6"/>', tag: '<path d="M3.500 12.500V4.500a1 1 0 0 1 1-1h8l8 8-9 9Z"/><circle cx="8" cy="8" r="1.300"/>', pin: '<path d="M12 21s-7-6.500-7-11.500a7 7 0 0 1 14 0C19 14.500 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>', share: '<path d="M12 15V3.500M8 7l4-3.500L16 7"/><path d="M5 11.500V20h14v-8.500"/>', copy: '<path d="M9 9h11v11H9Z"/><path d="M15 5V4H4v11h1"/>', list: '<path d="M4 6h16M4 12h16M4 18h16"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/>'
};
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const mark = '<svg class="mk" viewBox="0 0 64 64" aria-hidden="true"><path d="M12 50 31 7l5.500 0L18 50ZM30.500 7H37l16 43h-6.500ZM5 45h54v6.500H5ZM5 48h6v11H5ZM53 48h6v11h-6Z"/></svg>';

/* ---------- запрос на подбор ---------- */
const RM = [1, 2, 3, 4], OP = ['balc', 'open', 'split', 'ward'], OX = ['nf', 'nl', 'park', 'rem'], DK = ['esil', 'nura', 'almaty', 'saryarka', 'baikonur', 'saraishyk'], LB = ['esil', 'nura'], RB = ['almaty', 'saryarka', 'baikonur', 'saraishyk'], PY = ['cash', 'mort', 'swap', 'inst'];
const BV = [15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 100, 120, 150, 200, 201];
const budT = (i) => (BV[i] > 200 ? T('over') : T('upto', { n: BV[i] }));
function brief() {
  const b = S.br, a = [up(T('br_find', { x: T('br_r' + (b.r || 0)) }))]; if (b.o.length) a[0] += ': ' + b.o.map((k) => low(T('o_' + k))).join(', ');
  if (b.d.length) a.push(T(b.d.length > 1 ? 'br_dn' : 'br_d1', { x: b.d.map((k) => T('d_' + k)).join(', ') }));
  if (b.b != null) a.push(T('br_b', { x: budT(b.b) }) + (b.p ? ', ' + low(T('p_' + b.p)) : '')); else if (b.p) a.push(T('br_pay', { x: low(T('p_' + b.p)) }));
  return a.map((s) => s.replace(/\u00a0/g, ' ') + '.').join(' ');
}
const save = () => LS.set('br', S.br);

/* ---------- шапка, подвал, нижняя панель ---------- */
const live = () => objs.filter((o) => o.st !== 'hidden');
const nav = () => [['podbor', 'n_pick'], ...(live().length ? [['kv', 'n_objs']] : []), ['prodat', 'n_sell'], ['dokumenty', 'n_docs'], ['ipoteka', 'n_calc'], ['otzyvy', 'n_says'], ['ofis', 'n_office']];
const navA = ([id, t], c) => (id === 'kv' ? `<a href="#/kv"${c || ''}>${T(t)}</a>` : `<a href="#/" data-go="${id}"${c || ''}>${T(t)}</a>`);
function chrome() {
  document.documentElement.lang = S.lang; document.title = T('title');
  $('#hd').innerHTML = `<div class="w"><a class="lg" href="#/" data-go="podbor">${mark}<span>Домострой.kz</span></a><nav class="nv">${nav().map((x) => navA(x)).join('')}</nav>
    <div class="ht"><button type="button" class="ib" data-lang aria-label="${T('lang_a')}">${T('lang')}</button>${S.fav.length ? `<a class="ib" href="#/fav" aria-label="${T('fav')}">${ic('heart')}<b>${S.fav.length}</b></a>` : ''}<button type="button" class="ib" data-set aria-label="${T('settings')}">${ic('gear')}</button><a class="ib tl" href="tel:${tel()}" data-call aria-label="${T('call')}">${ic('phone')}<span>${esc(cfg.phone)}</span></a></div></div>`;
  $('#hd').classList.toggle('fv', S.fav.length > 0); const has = live().length;
  $('#tb').innerHTML = `<a href="#/" data-go="podbor">${ic('plan')}${T('n_pick')}</a>${has ? `<a href="#/kv">${ic('list')}${T('n_objs')}</a>` : ''}<a href="#/" data-go="prodat">${ic('tag')}${T('n_sell')}</a>${has ? '' : `<a href="#/" data-go="ofis">${ic('pin')}${T('n_office')}</a>`}<a class="g" data-wa href="${gen()}" target="_blank" rel="noopener">${ic('wa')}<span>${T('write')}</span></a>`;
  $('#ft').innerHTML = `<div class="w"><a class="lg" href="#/" data-go="podbor">${mark}<span>Домострой.kz</span></a><p>${T('ft_p')}<br>${esc(tx(cfg.addr))}<br>${esc(tx(cfg.hours))}</p>
    <nav>${nav().map((x) => navA(x)).join('')}<button type="button" data-set>${T('settings')}</button><a href="${esc(cfg.gis)}" target="_blank" rel="noopener">2ГИС</a>${cfg.insta ? `<a href="https://instagram.com/${esc(cfg.insta)}" target="_blank" rel="noopener">Instagram</a>` : ''}</nav>
    <small>© ${astana().getUTCFullYear()} Домострой.kz. ${T('ft_o')} <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>.<br>${T('ft_m')} <a href="https://sitemakerkz.com/" target="_blank" rel="noopener">SiteMaker</a>. ${T('promo')} <a href="https://wa.me/${SM.wa}" target="_blank" rel="noopener">${SM.show}</a></small></div>`;
  bar();
}
const bar = () => { const h = $('#podbor'), y = scrollY; $('#hd').classList.toggle('on', !h || y > 24); $('#tb').classList.toggle('on', !h || y > h.offsetHeight - innerHeight * 0.55); };

/* ---------- первый экран: лента складывается в план, карту и шкалу ---------- */
let tape = null, first = true, introT = 0;
const dots = { baiterek: 'b', shatyr: 'l', expo: 'r', vokzal: 'r vk', office: 'r' };
const wide = () => innerWidth >= 1000;
const mapFit = (r) => (wide() ? { k: Math.min(r.height / 1880, r.width / 2250), ox: r.x + r.width * 0.43, oy: r.y + r.height * 0.47 } : { k: r.height / 1500, ox: r.x + r.width * 0.42, oy: r.y + r.height * 0.5 });
const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; };
const clip = (a, r) => { let [x1, y1, x2, y2] = a, t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1; for (const [p, q] of [[-dx, x1 - r[0]], [dx, r[2] - x1], [-dy, y1 - r[1]], [dy, r[3] - y1]]) { if (!p) { if (q < 0) return null; continue; } const t = q / p; if (p < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; } } return [x1 + t0 * dx, y1 + t0 * dy, x1 + t1 * dx, y1 + t1 * dy]; };
let fills = {}; const FA = 0.44;
function box() { const h = $('#podbor'), a = h.getBoundingClientRect(), s = $('#stage').getBoundingClientRect(); return { W: h.clientWidth, H: h.clientHeight, r: { x: s.left - a.left, y: s.top - a.top, width: s.width, height: s.height } }; }
let anim = null;
function scene(o) {
  if (!tape) return; if (o && o.dur) anim = { o, t: performance.now() + o.dur * 0.8 }; const { r } = box(), st = $('#stage'), lb = $('#lab'), b = S.br, L = []; o = o || {}; let list = [], thin = [];
  st.dataset.s = S.step; lb.classList.remove('in'); const put = (t, x, y, c) => L.push(`<span class="${c || ''}" style="left:${(x - r.x).toFixed(1)}px;top:${(y - r.y).toFixed(1)}px">${t}</span>`);
  if (S.step !== 2) tape.setFills([]);
  if (S.step === 1) {
    const f = {}; b.o.forEach((k) => { f[k] = 1; }); const p = window.planOf(b.r || 2, f), pw = p.x1 - p.x0 + 0.9, ph = p.y1 - p.y0 + 0.7, k = Math.min(r.width / pw, r.height / ph, 62), ox = r.x + r.width / 2 - (p.x0 + p.x1) / 2 * k, oy = r.y + r.height / 2 - (p.y0 + p.y1) / 2 * k, M = (x, y) => [ox + x * k, oy + y * k], w = Math.max(5, Math.min(12, k * 0.24));
    list = p.S.map((s) => [...M(s[0], s[1]), ...M(s[2], s[3]), w * s[4]]); thin = p.T.map((q) => (q.r ? { ...q, x: ox + q.x * k, y: oy + q.y * k, r: q.r * k } : { ...q, p: q.p.map((a) => M(a[0], a[1])) }));
    p.lab.forEach(([t, x, y]) => { if (t === 'bath') return; put(T('l_' + t), ...M(x, y), t === 'balc' || t === 'ward' ? 'sm' : ''); });
  } else if (S.step === 2) {
    const { k, ox, oy } = mapFit(r), M = (x, y) => [ox + x * k, oy + y * k], R = wide() ? [r.x - 14, r.y - 30, r.x + r.width + 400, r.y + r.height + 8] : [-20, r.y - 4, innerWidth + 20, r.y + r.height + 4], w = wide() ? 6.5 : 5;
    G.arcs.forEach(([ow, p]) => { const water = ['almaty+esil', 'esil+saraishyk', 'baikonur+esil', 'nura+saryarka'].includes(ow.join('+')); for (let i = 0; i < p.length - 2; i += 2) { const c = clip([...M(p[i], p[i + 1]), ...M(p[i + 2], p[i + 3])], R); if (!c || Math.hypot(c[2] - c[0], c[3] - c[1]) < 1.500) continue; list.push([...c, ow.length > 1 ? w : w * 0.6, ow.length > 1 ? 1 : 0.55]); if (water) thin.push({ p: [[c[0] + 1, c[1] + w * 1.5], [c[2] + 1, c[3] + w * 1.5]], c: '#9CC3CC', w: w * 0.8, a: 0.75 }); } });
    DK.forEach((d) => { const f = fills[d] || (fills[d] = { a: 0 }); f.p = []; const q = G.poly[d]; for (let i = 0; i < q.length; i += 2) f.p.push(M(q[i], q[i + 1])); f.c = '#C98F45'; f.to = b.d.includes(d) ? FA : 0; });
    tape.setFills(DK.map((d) => fills[d]), R);
    DK.forEach((d) => { const [x, y] = G.lab[d]; put(T('d_' + d), ...M(x, y), 'ds' + (b.d.includes(d) ? ' on' : '')); });
    Object.keys(dots).forEach((d) => { const [x, y] = M(...G.lm[d]); thin.push({ x, y, r: d === 'office' ? 5 : 2.6, c: d === 'office' ? '#FFE9B0' : '#fff', f: d === 'office' ? '#FFE9B0' : 'rgba(255,255,255,.9)' }); if (d === 'vokzal' && !wide()) return; put(T('m_' + d), x, y, 'lm ' + dots[d] + (d === 'office' ? ' me' : '')); });
    { const [x, y] = M(-585, -275); put(T('m_river'), x, y, 'rv'); }
  } else {
    const n = BV.length, pad = 6, x0 = r.x + pad, x1 = r.x + r.width - pad, y = r.y + r.height * (wide() ? 0.66 : 0.76), cur = b.b == null ? 4 : b.b, st1 = (x1 - x0) / (n - 1), hh = Math.min(r.height * 0.2, 74);
    list.push([x0, y, x0 + st1 * cur, y, 9]); list.push([x0 + st1 * cur, y, x1, y, 4, 0.5]);
    BV.forEach((v, i) => { const on = i <= cur, big = [20, 50, 100, 200].includes(v), h = i === cur ? hh * 1.500 : big ? hh * 0.72 : hh * 0.42; list.push([x0 + st1 * i, y, x0 + st1 * i, y - h, i === cur ? 8 : 4, on ? 1 : 0.45]); if (big) put(v, x0 + st1 * i, y + 22, 'tk'); });
  }
  tape.setThin(thin); lb.innerHTML = L.join(''); tape.to(list, o); const say = () => lb.classList.add('in'); clearTimeout(scene.t); if (o.now) say(); else scene.t = setTimeout(say, (o.wait || 0) + (o.soft ? 120 : 520));
}
function pane() {
  const b = S.br, p = $('#pane'); if (!p) return; if (S.step === 3 && b.b == null) b.b = 4; const ch = (k, t, on, a) => `<button type="button" class="ch" data-${a}="${k}" aria-pressed="${!!on}">${t}</button>`;
  $$('[data-step]').forEach((e) => e.setAttribute('aria-selected', +e.dataset.step === S.step));
  const say = { 1: b.r ? T('r' + b.r) : '', 2: b.d.length ? (b.d.length > 2 ? b.d.length + ' / 6' : b.d.map((d) => T('d_' + d)).join(', ')) : T('d_any'), 3: b.b != null ? budT(b.b) : b.p ? T('p_' + b.p) : '' }; $$('[data-step] small').forEach((e, i) => { e.textContent = say[i + 1]; });
  if (S.step === 1) p.innerHTML = `<div class="sg" role="group" aria-label="${T('st1')}">${RM.map((r) => `<button type="button" class="ch" data-r="${r}" aria-pressed="${b.r === r}" aria-label="${T('r' + r)}">${r < 4 ? r : '4+'}</button>`).join('')}<span>${T('rooms')}</span></div><div class="cs" role="group" aria-label="${T('st_a')}">${OP.map((o) => ch(o, T('o_' + o), b.o.includes(o), 'o')).join('')}${S.more || b.o.some((o) => OX.includes(o)) ? OX.map((o) => ch(o, T('o_' + o), b.o.includes(o), 'o')).join('') : `<button type="button" class="ch mo" data-more>${T('more')}</button>`}</div>`;
  else if (S.step === 2) p.innerHTML = `<div class="cs">${ch('L', T('b_left'), LB.every((d) => b.d.includes(d)), 'bk')}${ch('R', T('b_right'), RB.every((d) => b.d.includes(d)), 'bk')}${ch('', T('d_any'), !b.d.length, 'bk')}</div><div class="cs ds" role="group" aria-label="${T('st2')}">${DK.map((d) => ch(d, T('d_' + d), b.d.includes(d), 'd')).join('')}</div>`;
  else p.innerHTML = `<div class="cs" role="group" aria-label="${T('pay')}">${PY.map((k) => ch(k, T('p_' + k), b.p === k, 'p')).join('')}</div>${b.p === 'mort' ? `<p class="hn">${T('per_m', { x: mny(Math.round(ann((BV[b.b == null ? 4 : b.b] > 200 ? 200 : BV[b.b == null ? 4 : b.b]) * 8e5, S.cl.r, S.cl.y) / 1000) * 1000) })}. <a href="#/" data-go="ipoteka" data-calc>${T('per_l')}</a></p>` : ''}`;
  $('#hint').textContent = T(S.step === 1 ? 'plan_n' : S.step === 2 ? 'map_n' : 'bud_n'); $('#osm').hidden = S.step !== 2;
  const v = $('#bv'); v.hidden = S.step !== 3; if (S.step === 3) { v.querySelector('b').textContent = budT(b.b == null ? 4 : b.b); const i = $('input', v); i.value = b.b == null ? 4 : b.b; i.setAttribute('aria-valuetext', budT(+i.value)); }
  $('#brf').textContent = brief(); const go = $('#go'); go.href = wa(`${T('hi_n')} ${brief()}\n${T('m_gen')}`); const nx = $('#nx'), end = S.step > 2; go.classList.toggle('b2', !end); go.setAttribute('aria-label', T('send_n') + ', WhatsApp'); $('span', go).textContent = T(end ? 'send_n' : 'send_s'); nx.hidden = end; nx.textContent = T(S.step === 1 ? 'next_d' : 'next_b'); save();
}
function hero() {
  const h = $('#podbor'); if (!h) return; const cv = $('canvas', h); tape = window.Tape(cv); fills = {}; const fit = () => { const b = box(); tape.size(b.W, b.H); };
  fit(); const { W, H } = box(); tape.light(W * 0.78, H * 0.16, 1); pane(); cancelAnimationFrame(introT); clearTimeout(introT);
  if (first && !calm() && S.step === 1) { $('#lab').classList.remove('in'); tape.to(window.wallLines(W, H), { lay: 1, gap: 46, dur: 430 }); introT = setTimeout(() => { introT = 0; if (tape) scene({ dur: 860, stag: 300 }); }, 1120); } else scene({ now: 1 });
  first = false; let lw = innerWidth, lh = box().H;
  const ro = new ResizeObserver(() => { const b = box(); if (!tape || (Math.abs(b.H - lh) < 2 && innerWidth === lw)) return; const same = innerWidth === lw; lw = innerWidth; lh = b.H; fit(); if (!introT) scene(same && anim && performance.now() < anim.t ? { ...anim.o } : { now: 1 }); tape.draw(); }); ro.observe(h); ro.observe($('#stage')); hero.off = () => { ro.disconnect(); clearTimeout(introT); introT = 0; if (tape) tape.kill(); tape = null; };
  h.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && tape) { const a = h.getBoundingClientRect(); tape.light(e.clientX - a.left, e.clientY - a.top); } });
  $('#stage').addEventListener('click', (e) => { if (S.step !== 2) return; const { r } = box(), a = h.getBoundingClientRect(), m = mapFit(r), x = (e.clientX - a.left - m.ox) / m.k, y = (e.clientY - a.top - m.oy) / m.k, d = DK.find((k) => inPoly(G.poly[k], x, y)); if (d) pickD(d); });
  $('#bv input').addEventListener('input', (e) => { const v = +e.target.value; if (v === S.br.b) return; S.br.b = v; pane(); scene({ dur: 260, stag: 0, soft: 1 }); });
}
const soon = () => { if (introT) { clearTimeout(introT); introT = 0; } };
const pickD = (d) => { const b = S.br; b.d = b.d.includes(d) ? b.d.filter((x) => x !== d) : [...b.d, d]; mapSel(); };
const mapSel = () => { DK.forEach((d) => { if (fills[d]) fills[d].to = S.br.d.includes(d) ? FA : 0; }); $$('#lab .ds').forEach((e, i) => e.classList.toggle('on', S.br.d.includes(DK[i]))); tape.run(); pane(); };
function heroClick(e) {
  const t = (s) => e.target.closest(s), b = S.br; let q; const an = calm() ? { now: 1 } : null;
  if ((q = t('[data-step]'))) { soon(); const n = +q.dataset.step; if (n !== S.step) { S.step = n; pane(); scene(an || { dur: 820, stag: 260 }); } return 1; }
  if (t('#nx')) { soon(); S.step++; pane(); scene(an || { dur: 820, stag: 260 }); const y = $('#podbor').offsetTop; if (scrollY > y + 80) scrollTo({ top: y, behavior: 'smooth' }); return 1; }
  if ((q = t('#pane [data-r]'))) { soon(); b.r = +q.dataset.r; pane(); scene(an || { dur: 680, stag: 200 }); return 1; }
  if ((q = t('#pane [data-o]'))) { soon(); const k = q.dataset.o; b.o = b.o.includes(k) ? b.o.filter((x) => x !== k) : [...b.o, k]; pane(); if (OP.includes(k)) scene(an || { dur: 460, stag: 0, soft: 1 }); return 1; }
  if (t('[data-more]')) { S.more = 1; pane(); return 1; }
  if ((q = t('#pane [data-d]'))) { pickD(q.dataset.d); return 1; }
  if ((q = t('#pane [data-bk]'))) { const v = q.dataset.bk, g = v === 'L' ? LB : v === 'R' ? RB : []; b.d = g.length && g.every((x) => b.d.includes(x)) ? b.d.filter((x) => !g.includes(x)) : g.length ? [...new Set([...b.d, ...g])] : []; mapSel(); return 1; }
  if ((q = t('#pane [data-p]'))) { b.p = b.p === q.dataset.p ? '' : q.dataset.p; if (b.b == null && b.p) b.b = 4; pane(); return 1; }
  return 0;
}

/* ---------- главная ---------- */
const ann = (s, r, y) => { const m = r / 1200, n = y * 12; return m ? s * m / (1 - Math.pow(1 + m, -n)) : s / n; };
const isOpen = () => { const h = astana().getUTCHours(); return h >= cfg.h1 && h < cfg.h2; };
const quote = (q) => `<blockquote lang="${S.lang === 'ru' && q.ru ? 'ru' : q.l}">«${esc(S.lang === 'ru' && q.ru ? q.ru : q.o)}»</blockquote><cite>${day(q.d)}${q.w ? ', ' + T('sy_l') : ''}${S.lang === 'ru' && q.ru ? ', ' + T('sy_tr') : ''}</cite>`;
const rows = () => (cfg.rv && cfg.rv.length ? cfg.rv : window.DSR);
function home() {
  const L = live().filter((o) => o.st !== 'sold').sort(rank), ph = {}; Object.entries(cfg.photo || {}).forEach(([k, v]) => { ph[k] = purl(v); });
  app.innerHTML = `<section class="hero" id="podbor"><canvas aria-hidden="true"></canvas><div class="w hg">
    <div class="hx"><h1>${T('h1')}</h1><p>${T('hp')}</p></div>
    <div class="sw"><div class="stage" id="stage"><div class="lab" id="lab" aria-hidden="true"></div><div class="bv" id="bv" hidden><b></b><input type="range" min="0" max="${BV.length - 1}" step="1" value="4" aria-label="${T('bud')}"></div></div><p class="hint"><span id="hint"></span><span id="osm" hidden> ${T('map_c')}</span></p></div>
    <div class="ask"><div class="tabs" role="tablist">${[1, 2, 3].map((i) => `<button type="button" role="tab" data-step="${i}" aria-selected="${i === S.step}">${T('st' + i)}<small></small></button>`).join('')}</div><div id="pane"></div>
      <p class="brf" id="brf" role="status"></p><div class="ac"><a class="bt" id="go" data-wa target="_blank" rel="noopener">${ph.nurbek ? `<img src="${esc(ph.nurbek)}" alt="" width="34" height="34">` : ic('wa')}<span>${T('send_n')}</span></a><button type="button" class="bt" id="nx"></button></div><a class="lk" href="#/" data-go="prodat">${T('sell_l')}</a></div></div></section>
  ${L.length ? `<section class="sec" id="kv"><div class="w"><div class="sh"><h2>${T('ob_t')}</h2></div><div class="gr">${L.slice(0, 6).map(card).join('')}</div><p class="more"><a class="bt b3" href="#/kv">${T('ob_all', { n: L.length })}</a></p></div></section>` : ''}
  <section class="sec story" id="svoi"><canvas aria-hidden="true"></canvas><div class="w"><h2 class="st"><span>${T('s1')}</span><span>${T('s2')}</span><span>${T('s3')}</span><span>${T('s4')}</span></h2><div class="sq"><p class="ld">${T('s_p')}</p><blockquote lang="${S.lang}">«${T('s_q')}»</blockquote><cite>${T('s_s')}</cite></div><div class="sr"><p>${T('sh_t')}</p><button type="button" class="bt b3" data-adv>${ic('share')}<span>${T('sh_b')}</span></button></div></div></section>
  <section class="sec says" id="otzyvy"><div class="w"><div class="sh"><h2>${T('sy_t')}</h2><p>${T('sy_p', { r: esc(cfg.rating), n: cfg.rn })}</p></div><dl class="rws">${rows().map((r) => `<div><dt>${esc(tx(r.t))}</dt><dd>${quote(r.q)}</dd></div>`).join('')}</dl><p class="more"><a class="lk" href="${esc(cfg.gis)}/tab/reviews" target="_blank" rel="noopener">${T('sy_all')}</a></p></div></section>
  <section class="sec sell" id="prodat"><div class="w sg2"><div class="sh"><h2>${T('sl_t')}</h2><p>${T('sl_p')}</p>${ph.nurlan ? `<img class="pt" src="${esc(ph.nurlan)}" alt="Нурлан" loading="lazy">` : ''}</div><form id="sf" autocomplete="on"><fieldset><legend>${T('sl_r')}</legend><div class="sg">${RM.map((r) => `<button type="button" class="ch" data-sr="${r}" aria-pressed="${S.sl.r === r}" aria-label="${T('r' + r)}">${r < 4 ? r : '4+'}</button>`).join('')}</div></fieldset>
    <label>${T('sl_d')}<select name="d"><option value="">${T('sl_dn')}</option>${DK.map((d) => `<option value="${d}">${T('d_' + d)}</option>`).join('')}</select></label><div class="r2"><label>${T('sl_a')}<input name="a" inputmode="decimal" maxlength="6"></label><label>${T('sl_c')}<input name="c" inputmode="decimal" maxlength="8" placeholder="${T('sl_ch')}"></label></div><label>${T('sl_n')}<input name="n" maxlength="60" autocomplete="given-name"></label><label class="ck"><input type="checkbox" name="z"><span>${T('sl_z')}</span></label><button class="bt" type="submit">${ic('wa')}<span>${T('sl_b')}</span></button></form></div></section>
  <section class="sec docs" id="dokumenty"><div class="w"><div class="sh"><h2>${T('dc_t')}</h2><p>${T('dc_p')}</p></div><div id="dc"></div></div></section>
  <section class="sec calc" id="ipoteka"><div class="w"><div class="sh"><h2>${T('cl_t')}</h2></div><div id="cl"></div></div></section>
  <section class="sec off" id="ofis"><div class="w og"><div class="ox"><h2>${T('of_t')}</h2><p class="now ${isOpen() ? 'y' : ''}">${T(isOpen() ? 'of_on' : 'of_off')}</p><dl><div><dt>${T('of_a')}</dt><dd>${esc(tx(cfg.addr))}</dd></div><div><dt>${T('of_h')}</dt><dd>${esc(tx(cfg.hours))}. ${T('of_hv')}</dd></div><div><dt>${T('of_g')}</dt><dd>${T('of_gv')}</dd></div><div><dt>${T('of_pay')}</dt><dd>${T('of_payv')}</dd></div></dl>
    <div class="ac"><a class="bt" href="tel:${tel()}" data-call>${ic('phone')}<span>${esc(cfg.phone)}</span></a><a class="bt b3" data-wa href="${gen()}" target="_blank" rel="noopener">${ic('wa')}<span>WhatsApp</span></a></div>
    <p class="rts"><a class="lk" href="https://2gis.kz/astana/directions/points/%7C${cfg.lon}%2C${cfg.lat}" target="_blank" rel="noopener">${T('of_2g')}</a><a class="lk" href="https://www.google.com/maps/dir/?api=1&destination=${cfg.lat},${cfg.lon}" target="_blank" rel="noopener">${T('of_gm')}</a><a class="lk" href="https://yandex.kz/maps/?rtext=~${cfg.lat},${cfg.lon}" target="_blank" rel="noopener">${T('of_ya')}</a><button type="button" class="lk" data-vc>${T('of_vc')}</button></p></div>
    <div class="hood"><canvas id="hood" role="img" aria-label="${T('of_mp')}: ${esc(tx(cfg.addr))}"></canvas></div>${ph.office ? `<figure class="oph"><img src="${esc(ph.office)}" alt="${T('n_office')}" loading="lazy"><figcaption>${T('of_ph')}</figcaption></figure>` : ''}</div></section>
  <section class="sec faq" id="voprosy"><div class="w"><h2>${T('fq_t')}</h2><div>${(cfg.faq && cfg.faq.length ? cfg.faq : window.DSF).map((x, i) => `<details${i ? '' : ' open'}><summary>${esc(tx(x.q))}${ic('down')}</summary><p>${esc(tx(x.a))}</p></details>`).join('')}</div></div></section>`;
  hero(); story(); docs(); calc();
  const hc = $('#hood'); if (window.Hood) { const hd = window.Hood(hc, G, { name: 'Домострой.kz', st: { 'Сатпаева': S.lang === 'kk' ? 'Сәтбаев' : 'Сатпаева', 'Куйши Дина': S.lang === 'kk' ? 'Күйші Дина' : 'Куйши Дина', 'Майлина': S.lang === 'kk' ? 'Майлин' : 'Майлина', 'Петрова': S.lang === 'kk' ? 'Петров' : 'Петрова', 'Жирентаева': S.lang === 'kk' ? 'Жирентаев' : 'Жирентаева' }, calm: calm() }); home.off = () => { hd.kill(); if (hero.off) hero.off(); if (story.off) story.off(); }; }
}

/* ---------- «себе, родным, друзьям» ---------- */
function story() {
  const s = $('#svoi'), cv = $('canvas', s), t = window.Tape(cv); let on = calm(), W = 0;
  const lay = (o) => { const a = s.getBoundingClientRect(), R = $$('.st span', s).map((e) => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return [q.left - a.left, q.top - a.top, q.right - a.left, q.bottom - a.top]; }); W = s.clientWidth; t.size(W, s.clientHeight); const w = W > 900 ? 11 : 7, g = W > 900 ? 34 : 15, L = [], n = R.length, p0 = [R[0][0] - g, R[0][1] - (W > 900 ? 60 : 34)], p1 = [R[n - 1][0] - g, R[n - 1][3] + (W > 900 ? 30 : 16)], dx = (p1[0] - p0[0]) / (p1[1] - p0[1]); L.push([p0[0], p0[1], p1[0], p1[1], w]);
    R.forEach((q) => { const y = q[3] + (W > 900 ? 2 : 1), x = p0[0] + dx * (y - p0[1]); L.push([x, y, q[2] + (W > 900 ? 26 : 8), y, w * 0.42]); }); t.light(W * 0.55, s.clientHeight * 0.25, 1); t.to(L, o); };
  if (on) lay({ now: 1 }); const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); if (!on) { on = true; lay({ lay: 1, gap: 170, dur: 700 }); } } }, { threshold: 0.3 }); io.observe($('.st', s));
  const ro = new ResizeObserver(() => { if (on && Math.abs(s.clientWidth - W) > 1) lay({ now: 1 }); }); ro.observe(s); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (on && calm()) lay({ now: 1 }); });
  const sc = () => { if (on) t.light(W * (0.2 + 0.7 * (1 - (s.getBoundingClientRect().top + s.clientHeight * 0.4) / innerHeight)), s.clientHeight * 0.3); }; addEventListener('scroll', sc, { passive: true }); story.off = () => { removeEventListener('scroll', sc); ro.disconnect(); io.disconnect(); t.kill(); };
}

/* ---------- документы ---------- */
const docItems = () => window.DSD[S.dc.m].filter((g) => !g.k || S.dc.k.includes(g.k)).flatMap((g) => g.i.map((i) => ({ t: tx(i[0]), d: i[1] ? tx(i[1]) : '', x: !!g.k })));
function docs() {
  const el = $('#dc'); if (!el) return; const m = S.dc.m, sit = window.DSD.sell.filter((g) => g.k);
  el.innerHTML = `<div class="tabs dk" role="tablist"><button type="button" role="tab" data-dm="sell" aria-selected="${m === 'sell'}">${T('dc_1')}</button><button type="button" role="tab" data-dm="buy" aria-selected="${m === 'buy'}">${T('dc_2')}</button></div><div class="dg${m === 'buy' ? ' one' : ''}">${m === 'sell' ? `<div role="group" aria-label="${T('dc_w')}"><h3>${T('dc_w')}</h3><div class="cs">${sit.map((g) => `<button type="button" class="ch" data-dk="${g.k}" aria-pressed="${S.dc.k.includes(g.k)}">${tx(g.t)}</button>`).join('')}</div></div>` : ''}
    <div><h3>${T(m === 'sell' ? 'dc_l' : 'dc_c')}</h3><ul class="dl">${docItems().map((i) => `<li class="${i.x ? 'x' : ''}">${ic('ok')}<div><b>${esc(i.t)}</b>${i.d ? `<span>${esc(i.d)}</span>` : ''}</div></li>`).join('')}</ul><div class="ac"><a class="bt b3" href="https://wa.me/?text=${encodeURIComponent(docText())}" target="_blank" rel="noopener">${ic('wa')}<span>${T('dc_s')}</span></a><button type="button" class="bt b3" data-dcopy>${ic('copy')}<span>${T('dc_k')}</span></button></div><p class="dm">${T('dc_f')}</p></div></div>
    <div class="hlp"><p>${T('dc_h')}</p><a class="bt" data-wa href="${wa(`${T('hi_n')} ${T('dc_am')}`)}" target="_blank" rel="noopener">${ic('wa')}<span>${T('dc_a')}</span></a></div>`;
}
const docText = () => T(S.dc.m === 'sell' ? 'dc_m1' : 'dc_m2') + ':\n' + docItems().map((i) => '• ' + i.t + (i.d ? '. ' + i.d : '')).join('\n') + '\n\n' + location.href.split('#')[0];

/* ---------- ипотека ---------- */
function calc(fixed) {
  const el = $('#cl'); if (!el) return; const c = S.cl; if (fixed) c.p = fixed; const P = c.m === 2; if (P) { c.p = Math.min(c.p, 3e7); c.d = Math.max(20, c.d); c.y = Math.min(25, c.y); }
  const f = (id, l, min, max, step, v) => `<div class="fl"><label for="c${id}">${l}<output id="o${id}"></output></label><input type="range" id="c${id}" min="${min}" max="${max}" step="${step}" value="${v}"></div>`;
  el.innerHTML = `<div class="cg"><div><div class="tabs" role="tablist"><button type="button" role="tab" data-cm="1" aria-selected="${!P}">${T('cl_1')}</button><button type="button" role="tab" data-cm="2" aria-selected="${P}">${T('cl_2')}</button></div>${f('p', T('cl_p'), 10, P ? 30 : 150, 0.5, c.p / 1e6)}${f('d', T('cl_d'), P ? 20 : 10, 80, 1, c.d)}${f('y', T('cl_y'), 1, P ? 25 : 30, 1, c.y)}${P ? '' : f('r', T('cl_r'), 2, 26, 0.5, c.r)}</div>
    <div class="rs"><p class="big"><b id="rm"></b><span>${T('cl_mo')}</span></p><dl><div><dt>${T('cl_cr')}</dt><dd id="r1"></dd></div><div><dt>${T('cl_ov')}</dt><dd id="r2"></dd></div><div><dt>${T('cl_in')}</dt><dd id="r3"></dd></div></dl><a class="bt" id="rw" data-wa target="_blank" rel="noopener">${ic('wa')}<span>${T('cl_b')}</span></a><p class="dm">${P ? T('cl_n2') : T('cl_n1')}</p></div></div>`;
  const upd = () => {
    const R = P ? 7 : c.r, D = c.p * c.d / 100, s = c.p - D, m = ann(s, R, c.y), set = (i, v) => { const e = $(i, el); if (e) e.textContent = v; }, rnd = (x) => Math.round(x / 1000) * 1000;
    $$('input', el).forEach((i) => i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min) * 100 + '%'));
    set('#op', mln(c.p)); set('#od', `${mln(Math.round(D / 1e4) * 1e4)} (${c.d}%)`); set('#oy', yrs(c.y)); set('#or', nm(c.r) + '%'); set('#rm', mny(rnd(m))); set('#r1', mln(Math.round(s / 1e4) * 1e4)); set('#r2', mln(Math.round((m * c.y * 12 - s) / 1e5) * 1e5)); set('#r3', mny(rnd(m * 2)));
    $('#rw', el).href = wa(`${T('hi_n')} ${T('cl_m', { p: mln(c.p), d: mln(Math.round(D / 1e4) * 1e4), y: yrs(c.y), r: nm(R), m: mny(rnd(m)) })}`);
  };
  el.oninput = (e) => { const k = e.target.id[1], v = +e.target.value; c[k] = k === 'p' ? v * 1e6 : v; upd(); };
  el.onclick = (e) => { const b = e.target.closest('[data-cm]'); if (b) { c.m = +b.dataset.cm; calc(); } }; upd();
}

/* ---------- объекты ---------- */
const rank = (a, b) => (b.top || 0) - (a.top || 0) || (a.st === 'booked') - (b.st === 'booked') || String(b.dt).localeCompare(a.dt);
const byId = (id) => live().find((o) => o.id === String(id)), kd = (o) => o.k || 'flat', rent = (o) => o.deal === 'rent';
const purl = (k) => (/^[0-9a-f-]{36}\.jpg$/.test(k || '') ? API + '/p/' + k : k || ''), pics = (o) => (o.ph || []).map((p) => ({ b: purl(p.b), t: purl(p.t || p.b) }));
const oname = (o) => (kd(o) === 'flat' ? (o.r ? T('rm', { n: o.r > 4 ? '5+' : o.r }) : T('stud')) : T({ house: 'hs', com: 'cm', land: 'ld' }[kd(o)]));
const ohead = (o) => [oname(o), o.a ? nm(o.a) + ' м²' : '', kd(o) === 'land' || kd(o) === 'house' ? (o.s ? T('sotk', { n: nm(o.s) }) : '') : '', o.d ? T('d_' + o.d) : ''].filter(Boolean).join(', ');
const oprice = (o) => (o.p ? (rent(o) ? T('pr_mo', { x: mny(o.p) }) : mny(o.p)) : T('pr_ask')), floor = (o) => (o.fl ? (o.fls ? T('fl', { a: o.fl, b: o.fls }) : T('fl1', { a: o.fl })) : '');
const ourl = (o) => location.origin + location.pathname + '#/kv/' + o.id, waO = (o) => wa(`${T('hi_n')} ${T('m_obj', { id: o.id, x: ohead(o) })}\n${ourl(o)}`), isFav = (id) => S.fav.includes(id);
const facade = (o) => window.DSFacade(o, esc(ohead(o)));
const pic = (o, big) => { const p = pics(o)[0]; return p ? `<img src="${esc(big ? p.b : p.t)}" alt="${esc(ohead(o))}" data-o="${esc(o.id)}" loading="lazy">` : facade(o); };
document.addEventListener('error', (e) => { const i = e.target.dataset && e.target.dataset.o, o = i && objs.find((x) => String(x.id) === i); if (o) e.target.outerHTML = facade(o); }, true);
const favB = (o) => `<button type="button" class="hf" data-fav="${esc(o.id)}" aria-pressed="${isFav(o.id)}" aria-label="${T('fav')}">${ic('heart')}</button>`, stt = (o) => (o.st === 'booked' || o.st === 'sold' ? `<span class="bd">${T(o.st)}</span>` : '');
function card(o) { return `<article class="cd${o.st === 'sold' ? ' off' : ''}"><div class="pc">${pic(o)}${stt(o)}</div>${favB(o)}<p class="pr">${oprice(o)}</p><h3><a href="#/kv/${esc(o.id)}">${esc(oname(o))}${o.a ? ', ' + nm(o.a) + ' м²' : ''}</a></h3><p class="ds2">${[floor(o), o.d ? T('d_' + o.d) : '', o.zk ? esc(o.zk) : ''].filter(Boolean).join(', ')}</p></article>`; }
const Q = () => Object.fromEntries(new URLSearchParams(location.hash.split('?')[1] || ''));
function catalog() {
  const all = live(), set = (k, v) => { const n = { ...Q() }; if (v) n[k] = v; else delete n[k]; const s = new URLSearchParams(n).toString(); history.replaceState(history.state, '', '#/kv' + (s ? '?' + s : '')); draw(); }; app.innerHTML = '<div class="cat"><div class="w" id="ct"></div></div>';
  if (!all.length) { $('#ct').innerHTML = `<div class="em"><h1>${T('em0_t')}</h1><p>${T('em0_p')}</p><a class="bt" href="#/" data-go="podbor">${T('em0_b')}</a></div>`; return; }
  const op = (v, t, c) => `<option value="${v}"${String(c || '') === String(v) ? ' selected' : ''}>${t}</option>`, kinds = ['flat', 'house', 'com', 'land'].filter((k) => all.some((o) => kd(o) === k)), hasR = all.some(rent);
  const so = { ch: (a, b) => (a.p || 1e15) - (b.p || 1e15), ex: (a, b) => (b.p || 0) - (a.p || 0) };
  const draw = () => {
    const q = Q(), M = (q.deal === 'rent' ? [150, 200, 250, 300, 400, 500].map((x) => x * 1000) : [20, 25, 30, 35, 40, 50, 60, 80, 100, 150].map((x) => x * 1e6)), L = all.filter((o) => (!q.deal || (q.deal === 'rent') === rent(o)) && (!q.k || kd(o) === q.k) && (!q.r || (q.r === '4' ? o.r >= 4 : o.r === +q.r)) && (!q.d || o.d === q.d) && (!q.m || (o.p && o.p <= +q.m))).sort((a, b) => (a.st === 'sold') - (b.st === 'sold') || (so[q.s] || rank)(a, b)), fo = document.activeElement && document.activeElement.dataset.f;
    $('#ct').innerHTML = `<h1>${T('ob_h')}</h1><div class="fb">${hasR ? `<label>${T('f_deal')}<select data-f="deal">${op('', T('f_anyp'), q.deal)}${op('sale', T('f_sale'), q.deal)}${op('rent', T('f_rent'), q.deal)}</select></label>` : ''}${kinds.length > 1 ? `<label>${T('f_kind')}<select data-f="k">${op('', T('f_any'), q.k)}${kinds.map((k) => op(k, T('k_' + k), q.k)).join('')}</select></label>` : ''}<label>${T('f_r')}<select data-f="r">${op('', T('f_any'), q.r)}${RM.map((r) => op(r, r < 4 ? r : '4+', q.r)).join('')}</select></label><label>${T('f_d')}<select data-f="d">${op('', T('f_any'), q.d)}${DK.filter((d) => all.some((o) => o.d === d)).map((d) => op(d, T('d_' + d), q.d)).join('')}</select></label><label>${T('f_m')}<select data-f="m">${op('', T('f_anyp'), q.m)}${M.map((x) => op(x, mln(x), q.m)).join('')}</select></label><label>${T('f_s')}<select data-f="s">${[['', 'so_new'], ['ch', 'so_ch'], ['ex', 'so_ex']].map(([v, t]) => op(v, T(t), q.s)).join('')}</select></label></div><p class="cn" role="status">${T('found', { n: L.length })}</p>
      ${L.length ? `<div class="gr">${L.map(card).join('')}</div>` : `<div class="em"><h2>${T('em_t')}</h2><p>${T('em_p')}</p><div class="ac"><button type="button" class="bt b3" data-rst>${T('em_r')}</button><a class="bt" href="#/" data-go="podbor">${T('em0_b')}</a></div></div>`}`;
    if (fo) { const e = $(`[data-f="${fo}"]`); if (e) e.focus(); }
  };
  const el = $('#ct'); el.onchange = (e) => { if (e.target.dataset.f) set(e.target.dataset.f, e.target.value); }; el.onclick = (e) => { if (e.target.closest('[data-rst]')) { history.replaceState(history.state, '', '#/kv'); draw(); } }; draw();
}
function detail(id) {
  const o = byId(id); if (!o) { app.innerHTML = `<div class="cat"><div class="w"><div class="em"><h1>${T('nf_t')}</h1><p>${T('nf_p')}</p><a class="bt" href="#/kv">${T('back')}</a></div></div></div>`; return; }
  hit('obj', o.id); document.title = ohead(o) + ' | Домострой.kz'; const P = pics(o), sim = live().filter((x) => x.id !== o.id && x.st !== 'sold' && kd(x) === kd(o) && rent(x) === rent(o)).sort((a, b) => (b.d === o.d) - (a.d === o.d) || Math.abs((a.p || 0) - (o.p || 0)) - Math.abs((b.p || 0) - (o.p || 0))).slice(0, 3);
  const kv = [[T('a_area'), o.a ? nm(o.a) + ' м²' : ''], [T('a_land'), o.s ? T('sotk', { n: nm(o.s) }) : ''], [T('a_floor'), o.fl ? o.fl + (o.fls ? ' ' + T('of') + ' ' + o.fls : '') : ''], [T('a_year'), o.y], [T('a_dist'), o.d ? T('d_' + o.d) : ''], [T('a_adr'), tx(o.adr)], [T('a_zk'), o.zk], [T('a_ren'), tx(o.ren)], [T('a_upd'), o.dt ? day(o.dt) : ''], [T('a_id'), o.id]].filter((x) => x[1]);
  app.innerHTML = `<div class="dt"><div class="w"><a class="bk" href="#/kv" data-back>${ic('left')}${T('back')}</a><div class="top"><div class="gal${P.length > 1 ? ' m' : ''}">${P.length ? P.map((p, i) => `<img src="${esc(p.b)}" alt="${esc(ohead(o))}, ${i + 1}"${i ? ' loading="lazy"' : ''}>`).join('') : facade(o)}</div>
    <div class="inf"><h1>${esc(oname(o))}${o.a ? ', ' + nm(o.a) + ' м²' : ''}</h1>${stt(o)}<p class="big">${oprice(o)}</p>${o.p && o.a && !rent(o) ? `<p class="sub">${T('pr_m2', { x: mny(Math.round(o.p / o.a / 1000) * 1000) })}</p>` : ''}<p class="tg">${[o.mort ? T('mort') : '', o.barg ? (o.mort ? low(T('barg')) : T('barg')) : ''].filter(Boolean).join(', ')}</p><div class="ac"><a class="bt" data-wa="${esc(o.id)}" href="${waO(o)}" target="_blank" rel="noopener">${ic('wa')}<span>${T('see')}</span></a><a class="bt b3" data-call="${esc(o.id)}" href="tel:${tel()}">${ic('phone')}<span>${T('call')}</span></a></div><p class="rts"><button type="button" class="lk" data-share="${esc(o.id)}">${T('share')}</button><button type="button" class="lk" data-fav="${esc(o.id)}" aria-pressed="${isFav(o.id)}">${T('fav')}</button></p>${P.length ? '' : `<p class="dm">${T('no_ph')}</p>`}</div></div>
    <dl class="kv">${kv.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>${tx(o.tx) ? `<section><h2>${T('about')}</h2><p class="ab">${esc(tx(o.tx))}</p></section>` : ''}</div>${!rent(o) && o.p && o.mort ? `<section class="sec calc"><div class="w"><div class="sh"><h2>${T('cl_t')}</h2></div><div id="cl"></div></div></section>` : ''}${sim.length ? `<div class="w"><section class="sim"><h2>${T('sim')}</h2><div class="gr">${sim.map(card).join('')}</div></section></div>` : ''}</div>`;
  if ($('#cl')) { S.cl.m = 1; calc(Math.min(15e7, Math.max(1e7, o.p))); }
}
function favs() { const L = S.fav.map(byId).filter(Boolean); app.innerHTML = `<div class="cat"><div class="w"><h1>${T('fav')}</h1>${L.length ? `<div class="gr">${L.map(card).join('')}</div>` : `<div class="em"><p>${T('fav_e')}</p><a class="bt" href="#/kv">${T('ob_h')}</a></div>`}</div></div>`; }

/* ---------- окна ---------- */
let lastF = null;
function sheet(html) { shut(); lastF = document.activeElement; const d = document.createElement('div'); d.className = 'sheet'; d.innerHTML = `<div role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; document.body.appendChild(d); document.body.style.overflow = 'hidden'; d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]')) shut(); }); d.firstChild.focus({ preventScroll: true }); return d; }
const shut = () => { const s = $('.sheet'); if (s) { s.remove(); document.body.style.overflow = ''; if (lastF && lastF.isConnected) lastF.focus({ preventScroll: true }); } };
function settings() {
  const seg = (a, cur, k) => `<div class="sg t">${a.map(([v, t]) => `<button type="button" class="ch" data-s="${k}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
  const d = sheet(`<div class="hh"><h2>${T('settings')}</h2><button type="button" class="ib" data-x aria-label="${T('close')}">${ic('x')}</button></div><div class="fm"><div><b>${T('se_l')}</b>${seg([['ru', 'Русский'], ['kk', 'Қазақша']], S.lang, 'lang')}</div><div><b>${T('se_t')}</b>${seg([['light', T('se_t1')], ['dark', T('se_t2')]], S.theme, 'theme')}</div><div><b>${T('se_f')}</b>${seg([[0, T('se_f0')], [1, T('se_f1')]], S.fs, 'fs')}</div><div><b>${T('se_m')}</b>${seg([[0, T('se_m1')], [1, T('se_m0')]], S.still, 'still')}</div>
    <div class="pm"><b>${T('promo')}</b><a href="tel:${SM.tel}">${SM.show}</a><span><a href="https://wa.me/${SM.wa}" target="_blank" rel="noopener">WhatsApp</a> <a href="https://sitemakerkz.com/" target="_blank" rel="noopener">sitemakerkz.com</a></span></div></div>`);
  d.addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b) return; const k = b.dataset.s, v = k === 'fs' || k === 'still' ? +b.dataset.v : b.dataset.v; S[k] = v; LS.set(k, v); look(); route(true); settings(); });
}
let tt; const toast = (m) => { $$('.to').forEach((x) => x.remove()); const d = document.createElement('div'); d.className = 'to'; d.setAttribute('role', 'status'); d.textContent = m; document.body.appendChild(d); clearTimeout(tt); tt = setTimeout(() => d.remove(), 2400); };
const copy = (u, m) => { const old = () => { const a = document.createElement('textarea'); a.value = u; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); toast(m); } catch (x) {} a.remove(); }; if (navigator.clipboard) navigator.clipboard.writeText(u).then(() => toast(m)).catch(old); else old(); };
const site = () => location.href.split('#')[0];
const vcard = () => { const v = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Домострой.kz;;;;', 'FN:Домострой.kz', 'ORG:Домострой.kz', `TEL;TYPE=CELL:${tel()}`, `ADR;TYPE=WORK:;;${tx(cfg.addr).replace(/^Астана,\s*/, '').replace(/,/g, '\\,')};Астана;;;Казахстан`, `URL:${site()}`, 'NOTE:' + T('ft_p'), 'END:VCARD'].join('\r\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([v], { type: 'text/vcard' })); a.download = 'Domostroy.vcf'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };

/* ---------- сервер: счётчики, заявки, свежие данные ---------- */
const send = (p, b) => {
  if (!API) { const d = p === '/lead' && LS.get('local', null); if (d) { d.leads = [{ id: Date.now(), ts: Date.now(), st: 'new', ...b }, ...(d.leads || [])].slice(0, 60); LS.set('local', d); } return; } if (navigator.webdriver) return; try { fetch(API + p, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).catch(() => {}); } catch (e) {} };
const hit = (k, o) => send('/hit', { k, o: o || '' }), lead = (kind, msg, name, obj) => send('/lead', { kind, msg, name: name || '', obj: obj || '', lang: S.lang });
function trial(d) {
  if (d.cfg) cfg = { ...K.cfg, ...d.cfg }; if (d.objs) objs = d.objs; const b = document.createElement('div'); b.className = 'trial'; b.innerHTML = `<span>${T('tr_t')}</span><a href="admin.html">${T('tr_a')}</a><button type="button">${T('tr_x')}</button>`; document.body.appendChild(b); document.documentElement.style.setProperty('--tr', b.offsetHeight + 'px'); $('button', b).onclick = () => { try { localStorage.removeItem('ds_local'); } catch (e) {} location.reload(); }; route(true);
}
async function fresh() {
  if (!API) { const d = LS.get('local', null); if (d) trial(d); return; } const put = (d) => { if (!d) return; if (d.cfg) cfg = { ...K.cfg, ...d.cfg }; if (d.objs) objs = d.objs; }, c = LS.get('data', null); if (c) put(c);
  try { const r = await fetch(API + '/data'), d = await r.json(); if (JSON.stringify(d) !== JSON.stringify(c)) { put(d); LS.set('data', d); route(true); } } catch (e) {}
}

/* ---------- маршруты и события ---------- */
const look = () => { const r = document.documentElement; r.dataset.theme = S.theme === 'dark' ? 'dark' : 'light'; r.dataset.fs = S.fs; r.dataset.still = S.still; };
let cur0 = '', from = '', go = '', key = 0; const pos = {};
function route(keep) {
  const h = location.hash || '#/', p = h.split('?')[0], y = scrollY, st = history.state && history.state.ds; if (home.off) { home.off(); home.off = null; } shut(); chrome(); const m = p.match(/^#\/kv\/([\w-]+)/);
  if (m) detail(m[1]); else if (p === '#/kv') catalog(); else if (p === '#/fav') favs(); else home();
  if (!keep) { from = cur0; cur0 = h; } if (st) key = st; else { key = Date.now(); history.replaceState({ ds: key }, '', location.href); }
  if (keep) scrollTo({ top: y, behavior: 'instant' }); else if (go) jump(go); else scrollTo({ top: st && pos[st] ? pos[st] : 0, behavior: 'instant' }); go = ''; bar();
}
const jump = (id) => { const e = document.getElementById(id); if (e) e.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); };
addEventListener('hashchange', () => route());
addEventListener('scroll', () => { bar(); if (key && history.state && history.state.ds === key) pos[key] = scrollY; if (tape && !matchMedia('(hover:hover)').matches) { const h = $('#podbor'); if (h && scrollY < h.offsetHeight) tape.light(h.clientWidth * (0.78 - scrollY / h.offsetHeight * 0.7), h.clientHeight * 0.2 + scrollY * 0.8); } }, { passive: true });
addEventListener('deviceorientation', (e) => { const h = $('#podbor'); if (!tape || !h || calm() || scrollY > h.offsetHeight || e.gamma == null) return; tape.light(h.clientWidth * (0.5 + Math.max(-1, Math.min(1, e.gamma / 35)) * 0.6), h.clientHeight * (0.35 + Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 40)) * 0.4)); });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
document.addEventListener('click', (e) => {
  const t = (s) => e.target.closest(s); let b; if (heroClick(e)) return;
  if ((b = t('[data-fav]'))) { e.preventDefault(); const id = b.dataset.fav, on = !isFav(id); S.fav = on ? [id, ...S.fav] : S.fav.filter((x) => x !== id); LS.set('fav', S.fav); $$(`[data-fav="${id}"]`).forEach((x) => x.setAttribute('aria-pressed', on)); chrome(); toast(T(on ? 'fav_on' : 'fav_off')); if (location.hash === '#/fav') favs(); return; }
  if ((b = t('[data-go]'))) { e.preventDefault(); if (b.dataset.calc != null) { const v = BV[S.br.b == null ? 4 : S.br.b]; S.cl.p = Math.min(150, v) * 1e6; S.cl.m = 1; calc(); } const h = location.hash.split('?')[0]; if (h === '' || h === '#/') jump(b.dataset.go); else { go = b.dataset.go; location.hash = '#/'; } return; }
  if (t('[data-lang]')) { S.lang = S.lang === 'ru' ? 'kk' : 'ru'; LS.set('lang', S.lang); route(true); return; } if (t('[data-set]')) { settings(); return; }
  if ((b = t('[data-sr]'))) { S.sl.r = S.sl.r === +b.dataset.sr ? 0 : +b.dataset.sr; $$('[data-sr]').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.sr === S.sl.r)); return; }
  if ((b = t('[data-dm]'))) { S.dc.m = b.dataset.dm; docs(); return; } if ((b = t('[data-dk]'))) { const k = b.dataset.dk; S.dc.k = S.dc.k.includes(k) ? S.dc.k.filter((x) => x !== k) : [...S.dc.k, k]; const y = b.getBoundingClientRect().top; docs(); const n = $(`[data-dk="${k}"]`); n.focus({ preventScroll: true }); scrollBy(0, n.getBoundingClientRect().top - y); return; }
  if (t('[data-dcopy]')) { copy(docText(), T('dc_ks')); return; } if (t('[data-vc]')) { vcard(); return; }
  if (t('[data-adv]')) { const m = T('sh_m', { tel: cfg.phone }); if (navigator.share) navigator.share({ title: 'Домострой.kz', text: m, url: site() }).catch(() => {}); else copy(m + '\n' + site(), T('sh_ok')); return; }
  if (t('[data-back]')) { if (/^#\/kv(\?|$)/.test(from)) { e.preventDefault(); history.back(); } return; }
  if ((b = t('[data-share]'))) { const o = byId(b.dataset.share), u = ourl(o); if (navigator.share) navigator.share({ title: ohead(o), url: u }).catch(() => {}); else copy(u, T('copied')); return; }
  if ((b = t('[data-wa]'))) { hit('wa', b.dataset.wa); if (b.id === 'go') lead('pick', brief()); } if ((b = t('[data-call]'))) hit('call', b.dataset.call);
});
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'sf') return; e.preventDefault(); const f = e.target, v = (n) => f[n].value.trim(), r = S.sl.r, a = [up(T('sm_t', { x: S.lang === 'kk' ? T('br_r' + r).replace(/пәтер$/i, 'пәтерімді') : T('br_r' + r) }))]; if (v('d')) a.push(T('br_d1', { x: T('d_' + v('d')) })); if (v('a')) a.push(T('sm_a', { x: v('a') })); if (v('c')) a.push(T('sm_c', { x: v('c') })); if (f.z.checked) a.push(T('sm_z')); if (v('n')) a.push(T('sm_n', { x: v('n') }));
  const m = a.join('. ') + '.'; hit('wa'); lead('sell', m, v('n')); open(wa(`${T('hi_l')} ${m}\n${T('m_gen')}`), '_blank', 'noopener');
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && tape) tape.run(); });

look(); route(); hit('visit'); fresh();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (tape && !introT) scene({ now: 1 }); });
})();
