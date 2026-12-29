/* Уют, Тараз: поведение сайта. LANG и PRE подставляет сборка. */
import SEED from '../seed.json';
import { API, SM, MKR, PLACES, ST } from './data.mjs';
import { ctx, esc, nf, mln, dec, pl, ann, pv, dg, ic, card, mkrOf, smLine } from './ui.mjs';
import { live, order, cnt, hero, feed, mkPanel, neigh, soldLine, soldRows, optD, form, host } from './parts.mjs';
import { NAV, object, contacts, soldPage } from './pages.mjs';

const D = document, H = D.documentElement, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem('uy_' + k)); return v ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('uy_' + k, JSON.stringify(v)); } catch (e) {} } };
const page = H.dataset.page, base = H.dataset.base, home = H.dataset.home, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KX = Math.cos(42.9 * Math.PI / 180) * 111320 / 4, KY = 111200 / 4;
const FRAMES = /^g\/(DhSqGjftKDu|Dg9XjSvNxSd|Dgr2mGZKVCn)\//; // это кадры из видео, а не фотографии: на сайте их не показываем
const norm = (o) => { if (o.photos && o.photos.some((x) => FRAMES.test(x.b))) o.photos = o.photos.filter((x) => !FRAMES.test(x.b)); if (!o.code && o.video) { const m = /\/(?:p|reel)\/([\w-]+)/.exec(o.video); if (m) o.code = m[1]; } if (o.x == null && o.lat && o.lng) { o.x = Math.round((o.lng - 71.295) * KX); o.y = Math.round((42.942 - o.lat) * KY); o.approx = !o.precise; } return o; };
let items = SEED.items.map(norm), sold = SEED.sold.map(norm), c;
const setCtx = (L) => { const C = L.content || {}; c = ctx(LANG, base, home, { api: API, pre: PRE, team: C.team || [], content: C, org: Object.fromEntries(Object.entries({ phone: C.phone, wa: C.wa, phone2: C.phone2, phone3: C.phone3, insta: C.insta }).filter((x) => x[1])) }); };
setCtx({});
const t = (a, b) => c.t(a, b);

/* ---------- живые данные из кабинета ---------- */
const sig = (L) => JSON.stringify([L.items, L.sold, L.content]);
function apply(L) { if (!L || !Array.isArray(L.items) || !(L.items.length || (L.sold || []).length)) return; setCtx(L); items = L.items.map((o) => norm({ ...o })); sold = (L.sold || []).map((o) => norm({ ...o })).sort((a, b) => (b.sold_at || b.created) - (a.sold_at || a.created)); }
const swap = (el, h) => { const x = D.createElement('div'); x.innerHTML = h; const n = x.firstElementChild; if (el.outerHTML !== n.outerHTML) el.replaceWith(n); };
function rerender() {
  const q = (n) => $(`[data-b="${n}"]`), keep = (f, u) => { const v = {}; $$('select', f).forEach((e) => { v[e.name] = e.value; }); u(); return v; };
  if (page === 'home') {
    const h = q('hero'); if (h) { const v = keep(h, () => swap(h, hero(c, items))), f = $('.find'); Object.entries(v).forEach(([n, x]) => { if (x) f.elements[n].value = x; if (!f.elements[n].value) f.elements[n].value = ''; }); countFind(); }
    if (q('feed')) q('feed').innerHTML = feed(c, items); const w = $('[data-sold]'); if (w) w.innerHTML = soldRows(c, sold.slice(0, 6)); const sn = $('[data-sn]'); if (sn) sn.textContent = soldLine(c, sold);
  }
  $$('.host').forEach((h) => swap(h, host(c)));
  if (page === 'kupit') { const s = $('[name=d]'); if (s) { const v = s.value; s.innerHTML = optD(c, items); s.value = v; if (s.selectedIndex < 0) s.value = ''; } filter(); }
  if (page === 'object') showObject();
  if (page === 'kontakty') $('#m').innerHTML = contacts(c).h;
  if (page === 'prodano') $('#m').innerHTML = soldPage(c, sold).h;
  if (page === 'ipoteka') calc();
  $$('[data-nbx]').forEach(renderNb); maps.forEach((m) => m.dots()); marks();
}
async function pull() {
  const cached = LS.get('live'); if (cached) { apply(cached); rerender(); }
  try { const r = await fetch(API + '/objects', { signal: AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined }); if (!r.ok) return; const L = await r.json(); if (!cached || sig(L) !== sig(cached)) { LS.set('live', { items: L.items, sold: L.sold, content: L.content }); apply(L); rerender(); } } catch (e) { /* нет связи: остаются объекты из сборки */ if (page === 'object' && !$('[data-ob]')) showObject(true); }
}
const post = (p, b) => { try { fetch(API + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b || {}), keepalive: true }).catch(() => {}); } catch (e) {} };

/* ---------- подбор и каталог ---------- */
const fval = (f) => { const d = new FormData(f); return { k: d.get('k') || '', r: d.getAll('r').filter(Boolean).map(Number), p: +(d.get('p') || 0), d: d.get('d') || '', nf: !!d.get('nf'), m: !!d.get('m'), x: !!d.get('x') }; };
const match = (o, v) => (!v.k || o.kind === v.k || (v.k === 'commercial' && o.kind === 'business')) && (!v.r.length || (o.kind === 'flat' && v.r.some((r) => (r === 4 ? o.rooms >= 4 : o.rooms === r)))) && (!v.p || (o.price && o.price <= v.p * 1e6)) && (!v.d || o.district === v.d) && (!v.nf || !(o.kind === 'flat' && o.floor === 1)) && (!v.m || o.mortgage) && (!v.x || o.exchange);
function countFind() { const f = $('.find'); if (!f) return; const n = live(items).filter((o) => match(o, fval(f))).length; $('[data-n]', f).textContent = n ? t(`Показать ${cnt(c, n)}`, `${n} нысанды көрсету`) : t('Оставить заявку', 'Өтінім қалдыру'); let h = $('.f0', f); if (!n && !h) { h = D.createElement('p'); h.className = 'f0 nt'; h.textContent = t('Таких объектов сейчас нет. Оставьте заявку, подберём.', 'Қазір ондай нысан жоқ. Өтінім қалдырыңыз, таңдап береміз.'); f.append(h); } else if (n && h) h.remove(); }
const qs = (v) => { const u = new URLSearchParams(); if (v.k) u.set('k', v.k); v.r.forEach((r) => u.append('r', r)); if (v.p) u.set('p', v.p); if (v.d) u.set('d', v.d); ['nf', 'm', 'x'].forEach((x) => v[x] && u.set(x, 1)); return u; };
function filter() {
  const f = $('[data-flt]'); if (!f) return; const v = fval(f), so = $('[data-so]').value; let L = live(items).filter((o) => match(o, v));
  if (!so) L = order(L); else L.sort((a, b) => (so === 'n' ? b.created - a.created : so === 'a' ? (a.price || 1e12) - (b.price || 1e12) : (b.price || 0) - (a.price || 0)));
  $('[data-cnt]').textContent = L.length ? cnt(c, L.length) : t('По этим условиям сейчас ничего нет', 'Бұл шарт бойынша қазір ештеңе жоқ');
  $('[data-b="grid"]').innerHTML = L.map((o, i) => card(c, o, i < 4)).join('') || `<p class="hint">${t('Попробуйте увеличить бюджет или выбрать другой район.', 'Бюджетті көбейтіп немесе басқа ауданды таңдап көріңіз.')}</p>`;
  f.classList.toggle('has', !!(v.k || v.r.length || v.p || v.d || v.nf || v.m || v.x || so));
  const u = qs(v); if (so) u.set('s', so); const q = String(u); history.replaceState(null, '', location.pathname + (q ? '?' + q : '')); marks();
}
function initCat() { const f = $('[data-flt]'); if (!f) return; const u = new URLSearchParams(location.search); const k = $(`[name=k][value="${CSS.escape(u.get('k') || '')}"]`, f); if (k) k.checked = true; u.getAll('r').forEach((r) => { const e = $(`[name=r][value="${CSS.escape(r)}"]`, f); if (e) e.checked = true; }); if (u.get('p')) $('[name=p]', f).value = u.get('p'); if (u.get('d')) $('[name=d]', f).value = u.get('d'); $$('select', f).forEach((e) => { if (e.selectedIndex < 0) e.value = ''; }); ['nf', 'm', 'x'].forEach((n) => { if (u.get(n)) $(`[name=${n}]`, f).checked = true; }); if (u.get('s')) $('[data-so]').value = u.get('s'); filter(); }

/* ---------- карта ---------- */
const maps = []; let svgT;
class City {
  constructor(el) { this.el = el; this.full = 'full' in el.dataset; this.at = el.dataset.at && el.dataset.at.split(',').map(Number); this.sel = 0; maps.push(this); this.load(); }
  async load() {
    try { svgT = svgT || fetch(base + 'a/map.svg?v=' + VER).then((r) => { if (!r.ok) throw 0; return r.text(); }); $('.mv', this.el).innerHTML = await svgT; } catch (e) { this.el.classList.add('fail'); return; }
    this.g = $('#mg', this.el); this.g.removeAttribute('id'); $('svg', this.el).removeAttribute('viewBox'); this.p = $('.mp', this.el); this.fit(); this.dots();
    new ResizeObserver(() => { if (this.W !== this.el.clientWidth) { this.fit(); this.draw(); } }).observe(this.el); if (this.full) this.bind();
  }
  fit() { const W = this.W = this.el.clientWidth, h = this.el.clientHeight; if (this.at) { this.s = W / (W > 600 ? 900 : 620); this.x = W / 2 - this.at[0] * this.s; this.y = h / 2 - this.at[1] * this.s; return; } const X = [], Y = []; MKR.forEach((m) => { if (m[0] < 13) { X.push(m[3]); Y.push(m[4]); } }); this.pins().forEach(([, q]) => { if (q && q[0] < 2300 && q[1] > 700 && q[1] < 2150) { X.push(q[0]); Y.push(q[1]); } }); const a = Math.min(...X), b = Math.min(...Y), w = Math.max(...X) - a, q = Math.max(...Y) - b; this.s = Math.min((W - 76) / w, (h - 92) / q); this.x = (W - w * this.s) / 2 - a * this.s; this.y = (h + 26 - q * this.s) / 2 - b * this.s; }
  draw() {
    this.g.setAttribute('transform', `translate(${this.x} ${this.y}) scale(${this.s})`); this.el.classList.toggle('near', this.s > .55); this.el.classList.toggle('mid', this.s > .3);
    if (this.ls !== this.s) { this.ls = this.s; this.lay(); }
    for (const e of this.p.children) e.style.transform = `translate(${e._x * this.s + this.x}px,${e._y * this.s + this.y}px)`;
  }
  lay() { // раздвигаем ценники, чтобы читались все: рядом свободное место, к точке ведёт линия
    const s = this.s, near = s > .55, B = [], hit = (a) => B.some((b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]);
    const E = [...this.p.children]; E.forEach((e) => { if (e._k === 'pn') { const w = near ? 40 : 11, h = near ? 17 : 10; B.push([e._x * s - w, e._y * s - h, e._x * s + w, e._y * s + h]); } });
    E.filter((e) => e._k === 'pin').forEach((e) => {
      const b = $('b', e), w = (e._w = e._w || b.offsetWidth || 40) / 2 + 2, h = 14, X = e._x * s, Y = e._y * s; let q = null;
      for (let r = 0; r < 130 && !q; r += r ? 7 : 17) for (let i = 0; i < 16 && !q; i++) { const a = -Math.PI / 2 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * Math.PI / 8, dx = Math.cos(a) * r * 1.15, dy = Math.sin(a) * r, z = [X + dx - w, Y + dy - h, X + dx + w, Y + dy + h]; if (r && !hit(z)) { q = [dx, dy]; B.push(z); } }
      q = q || [0, -17]; b.style.transform = `translate(-50%,-50%) translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`; const l = $('i', e); l.style.width = Math.hypot(q[0], q[1]).toFixed(1) + 'px'; l.style.transform = `rotate(${Math.atan2(q[1], q[0]).toFixed(3)}rad)`;
    });
  }
  spot(o, ring) { if (o.x != null) return [o.x, o.y]; const n = mkrOf(o), m = MKR.find((q) => q[0] === n); if (!m || !m[3]) return null; const i = ring[n] = (ring[n] ?? -1) + 1, a = -.9 + i * 1.05, R = 62 + (i > 5 ? 30 : 0); return [m[3] + Math.cos(a) * R, m[4] + Math.sin(a) * R]; }
  pins(ring = {}) { return live(items).map((o) => [o, this.spot(o, ring)]); }
  dots() {
    if (!this.p) return; const h = [], add = (k, x, y, s) => h.push([k, x, y, s]);
    ST.forEach(([a, b, x, y, r]) => add('sl', x, y, `<span class="sl" style="--r:${r}deg">${t(a, b)}</span>`));
    const ring = {}, L = this.pins(ring); if (!this.at && !this.mv) this.fit();
    if (!this.at) sold.forEach((o) => { const q = this.spot(o, ring); if (q) add('dt', q[0], q[1], `<i class="dt"></i>`); });
    MKR.forEach(([n, a, b, x, y]) => x && add('pn', x, y, this.at ? `<span class="pn"><b>${n}</b><small>${t(a, b)}</small></span>` : `<button type="button" class="pn" data-a="mk" data-n="${n}" aria-label="${n}, ${esc(t(a, b))}"><b>${n}</b><small>${t(a, b)}</small></button>`));
    if (this.at) { if ('dot' in this.el.dataset) add('dt', this.at[0], this.at[1], '<i class="dt big"></i>'); } else L.forEach(([o, q]) => q && o.price && add('pin', q[0], q[1], `<a class="pin" href="${c.url(o)}" aria-label="${esc(c.title(o) + ', ' + c.price(o))}"><i></i><b>${o.deal === 'rent' ? t('аренда', 'жалға') : mln(o.price)}</b></a>`));
    this.p.innerHTML = h.map((x) => `<div class="m"${x[0] === 'pin' ? ' style="z-index:2"' : ''}>${x[3]}</div>`).join(''); h.forEach((x, i) => { const e = this.p.children[i]; e._k = x[0]; e._x = x[1]; e._y = x[2]; }); this.ls = 0; this.draw(); if (this.at && +this.el.dataset.m) $$('.mk', this.el).forEach((e) => e.classList.toggle('on', e.dataset.n === this.el.dataset.m)); if (this.sel) this.pick(this.sel, 1);
  }
  pick(n, quiet) {
    this.sel = n; $$('.mk', this.el).forEach((e) => e.classList.toggle('on', e.dataset.n === String(n))); $$('.pn', this.el).forEach((e) => e.classList.toggle('on', e.dataset.n === String(n)));
    if (quiet) return; const p = $('[data-mkp]'); if (p) p.innerHTML = mkPanel(c, n, items, sold);
    const m = MKR.find((q) => q[0] === n); if (this.full && m && m[3]) { const W = this.el.clientWidth, h = this.el.clientHeight, s = Math.max(this.s, .62); this.fly(W / 2 - m[3] * s, h / 2 - m[4] * s, s); }
  }
  fly(x, y, s) { this.mv = 1; if (calm) { this.x = x; this.y = y; this.s = s; return this.draw(); } const a = [this.x, this.y, this.s], t0 = performance.now(), W = this.el.clientWidth / 2, h = this.el.clientHeight / 2, ca = [(W - a[0]) / a[2], (h - a[1]) / a[2]], cb = [(W - x) / s, (h - y) / s]; cancelAnimationFrame(this.r); const f = (n) => { let k = Math.min(1, (n - t0) / 520); k = 1 - (1 - k) ** 3; this.s = a[2] * (s / a[2]) ** k; const cx = ca[0] + (cb[0] - ca[0]) * k, cy = ca[1] + (cb[1] - ca[1]) * k; this.x = W - cx * this.s; this.y = h - cy * this.s; this.draw(); if (k < 1) this.r = requestAnimationFrame(f); }; this.r = requestAnimationFrame(f); }
  zoom(k, px = this.el.clientWidth / 2, py = this.el.clientHeight / 2) { this.mv = 1; const s = Math.min(2.4, Math.max(.11, this.s * k)); k = s / this.s; this.x = px - (px - this.x) * k; this.y = py - (py - this.y) * k; this.s = s; this.draw(); }
  bind() {
    const e = this.el, P = new Map(); let mv = 0;
    e.addEventListener('pointerdown', (v) => { mv = 0; if (v.target.closest('.zm')) return; P.set(v.pointerId, [v.clientX, v.clientY]); cancelAnimationFrame(this.r); });
    addEventListener('pointermove', (v) => { const o = P.get(v.pointerId); if (!o) return; const n = [v.clientX, v.clientY], r = e.getBoundingClientRect(); if (P.size === 1) { this.mv = 1; this.x += n[0] - o[0]; this.y += n[1] - o[1]; } else { const q = [...P.entries()].find(([i]) => i !== v.pointerId)[1], a = Math.hypot(o[0] - q[0], o[1] - q[1]), b = Math.hypot(n[0] - q[0], n[1] - q[1]); this.zoom(b / (a || 1), (n[0] + q[0]) / 2 - r.left, (n[1] + q[1]) / 2 - r.top); this.x += (n[0] - o[0]) / 2; this.y += (n[1] - o[1]) / 2; } mv += Math.abs(n[0] - o[0]) + Math.abs(n[1] - o[1]); P.set(v.pointerId, n); this.draw(); });
    const up = (v) => P.delete(v.pointerId); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    e.addEventListener('click', (v) => { if (mv > 8) { v.preventDefault(); v.stopPropagation(); } }, true); e.addEventListener('dragstart', (v) => v.preventDefault());
    e.addEventListener('wheel', (v) => { v.preventDefault(); const r = e.getBoundingClientRect(); this.zoom(Math.exp(-v.deltaY * (v.ctrlKey ? .01 : .0016)), v.clientX - r.left, v.clientY - r.top); }, { passive: false });
  }
}
function initMaps() { const io = new IntersectionObserver((L) => L.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); new City(e.target); } }), { rootMargin: '500px' }); $$('[data-map]').forEach((e) => { if (!e._m) { e._m = 1; io.observe(e); } }); }

/* ---------- цены похожих квартир ---------- */
function renderNb(b) { const d = $('[name=nd]', b).value; $('[data-nb]', b).innerHTML = neigh(c, items, sold, /^\d+$/.test(d) ? +d : d, +$('[name=nr]', b).value); }

/* ---------- ипотека ---------- */
function calc() {
  const w = $('[data-ln]'); if (!w) return; const f = $('.lf', w), g = (n) => +$(`[name=${n}]`, f).value, md = $('[name=md]:checked', f).value; f.dataset.md = md;
  const d = g('d') / 100, y = g('y'), r = g('r'), n = y * 12, P = md === 'p' ? g('p') * 1e6 : pv(g('m') * 1e3, r, n) / (1 - d), M = md === 'p' ? ann(P * (1 - d), r, n) : g('m') * 1e3;
  const o = { p: mln(P) + '\u00a0млн\u00a0₸', m: nf(g('m') * 1e3) + ' ₸', d: g('d') + '%' + (P ? ', ' + mln(P * d) + '\u00a0млн\u00a0₸' : ''), y: t(y + ' ' + pl(y, 'год', 'года', 'лет'), y + ' жыл'), r: dec(r) + '%' };
  $$('[data-o]', f).forEach((e) => { e.textContent = o[e.dataset.o]; }); $$('input[type=range]', f).forEach((i) => i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min)));
  const all = M * n; $('[data-lr]', w).innerHTML = md === 'p' ? `<small>${t('Платёж', 'Төлем')}</small><b class="big">${c.pay(M)}</b><p>${t('в месяц', 'айына')}. ${t('Переплата за весь срок', 'Барлық мерзімдегі артық төлем')} ${mln(Math.max(0, all - P * (1 - d)))} ${t('млн ₸', 'млн ₸')}.</p>` : `<small>${t('Подойдёт квартира до', 'Мына бағаға дейінгі пәтер сай келеді')}</small><b class="big">${mln(Math.floor(P / 1e5) * 1e5)} ${t('млн ₸', 'млн ₸')}</b><p>${t('Из них свои', 'Оның ішінде өзіңіздікі')} ${mln(P * d)} ${t('млн ₸', 'млн ₸')}.</p>`;
  const lim = md === 'p' ? P * 1.02 : P, L = live(items).filter((x) => x.kind === 'flat' && x.deal !== 'rent' && x.price && x.price <= lim).sort((a, b) => b.price - a.price);
  $('[data-lc]').textContent = L.length ? t('Где продавец согласен на ипотеку, стоит метка «Ипотека». По остальным спросим.', 'Сатушы ипотекаға келіссе, «Ипотека» белгісі тұр. Қалғанын сұрап береміз.') : t('В такой бюджет сейчас ничего нет. Оставьте заявку, сообщим, когда появится.', 'Мұндай бюджетке қазір ештеңе жоқ. Өтінім қалдырыңыз, шыққанда хабарлаймыз.');
  $('[data-lg]').innerHTML = L.slice(0, 8).map((x) => card(c, x)).join(''); marks();
}

/* ---------- избранное ---------- */
let F = LS.get('fav', []);
function marks() { $$('.fv').forEach((b) => b.setAttribute('aria-pressed', F.includes(+b.dataset.id))); $$('[data-fn0]').forEach((e) => { e.hidden = !F.length; e.textContent = F.length; }); }
function showFavs() { const b = $('[data-favs]'); if (!b) return; const L = F.map((i) => items.find((o) => o.id === i)).filter(Boolean); if (!L.length) return; b.innerHTML = `<div class="grid">${L.map((o) => card(c, o)).join('')}</div><p class="more"><a class="btn wa" target="_blank" rel="noopener" href="${esc(c.wa(t('Здравствуйте! Хочу посмотреть эти объекты:\n', 'Сәлеметсіз бе! Мына нысандарды көргім келеді:\n') + L.map((o, i) => `${i + 1}. ${c.title(o)}, ${c.place(o)}, ${c.price(o)} ${new URL(c.url(o), location.href).href}`).join('\n')))}">${ic('wa')}${t('Отправить список в WhatsApp', 'Тізімді WhatsApp-қа жіберу')}</a></p>`; marks(); }

/* ---------- объект ---------- */
function showObject(fail) {
  const m = $('#m'), id = +(H.dataset.id || new URLSearchParams(location.search).get('id')); if (!id) { location.replace(home + 'kupit/'); return; }
  const o = items.find((x) => x.id === id) || sold.find((x) => x.id === id), was = $('[data-ob]', m);
  if (!o) { if (was && !fail) { m.innerHTML = gone(); return; } m.innerHTML = fail || LS.get('live') ? gone() : `<div class="w pt"><p class="hint">${t('Открываем…', 'Ашылуда…')}</p></div>`; return; }
  const j = JSON.stringify(o); if (was && was.dataset.j === j) return; const p = object(c, o, items); if (was && !was.dataset.j && H.dataset.id && JSON.stringify(SEED.items.map(norm).find((x) => x.id === id)) === j) { was.dataset.j = j; return bindGal(); }
  m.innerHTML = p.h; D.title = p.t; $('[data-ob]', m).dataset.j = j; bindGal(); initMaps(); marks();
}
const gone = () => `<div class="w pt gone"><h1>${t('Этого объекта уже нет', 'Бұл нысан енді жоқ')}</h1><p>${t('Его продали или сняли с продажи.', 'Ол сатылды немесе сатылымнан алынды.')}</p><p class="acts"><a class="btn" href="${home}kupit/">${t('Смотреть другие объекты', 'Басқа нысандарды көру')}</a></p></div>`;
function bindGal() { const g = $('[data-gs]'), n = $('[data-gc]'); if (!g || g._b) return; g._b = 1; g.addEventListener('scroll', () => { if (n) n.textContent = `${gi(g) + 1} / ${g.children.length}`; }, { passive: true }); }
const gi = (g) => { let b = 0, m = 1e9; [...g.children].forEach((e, i) => { const d = Math.abs(e.offsetLeft - g.scrollLeft - g.children[0].offsetLeft); if (d < m) { m = d; b = i; } }); return b; };
const gs = (g, k) => { const i = Math.max(0, Math.min(g.children.length - 1, gi(g) + k)); g.scrollTo({ left: g.children[i].offsetLeft - g.children[0].offsetLeft, behavior: calm ? 'auto' : 'smooth' }); };

/* ---------- окна ---------- */
function dlg(html, cls = '') { const d = D.createElement('dialog'); d.className = 'dl ' + cls; d.innerHTML = `<button type="button" class="dx" data-a="x" aria-label="${t('Закрыть', 'Жабу')}">${ic('x')}</button>${html}`; D.body.append(d); d.addEventListener('close', () => { d.remove(); D.body.classList.remove('nos'); }); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); D.body.classList.add('nos'); d.showModal(); return d; }
const settings = () => { const th = LS.get('th', 'light'); return `<h2>${t('Настройки', 'Баптаулар')}</h2><fieldset class="seg"><legend>${t('Оформление', 'Көрінісі')}</legend>${[['light', t('Светлое', 'Жарық')], ['dark', t('Тёмное', 'Қараңғы')], ['auto', t('Как в телефоне', 'Телефондағыдай')]].map(([v, l]) => `<label><input type="radio" name="th" value="${v}"${v === th ? ' checked' : ''}><span>${l}</span></label>`).join('')}</fieldset><fieldset class="seg"><legend>${t('Язык', 'Тіл')}</legend><a class="sg${c.kz ? '' : ' on'}" href="${c.kz ? $('.lng').href : '#'}" data-a="${c.kz ? 'lang' : 'x'}">Русский</a><a class="sg${c.kz ? ' on' : ''}" href="${c.kz ? '#' : $('.lng').href}" data-a="${c.kz ? 'x' : 'lang'}">Қазақша</a></fieldset>${smLine(c)}`; };
function gallery(o, i) {
  const ph = o.photos, d = dlg(`<div class="zg">${ph.map((p) => `<div><img src="${esc(c.img(p.b))}" alt="" loading="lazy"></div>`).join('')}</div><span class="gc"></span>${ph.length > 1 ? `<button type="button" class="ga l" aria-label="${t('Назад', 'Артқа')}">${ic('l')}</button><button type="button" class="ga r" aria-label="${t('Дальше', 'Алға')}">${ic('r')}</button>` : ''}`, 'zoom'), g = $('.zg', d), n = $('.gc', d), u = () => { n.textContent = `${gi(g) + 1} / ${ph.length}`; };
  g.scrollLeft = g.children[i].offsetLeft; u(); g.addEventListener('scroll', u, { passive: true }); $$('.ga', d).forEach((b) => b.addEventListener('click', () => gs(g, b.classList.contains('r') ? 1 : -1))); d.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') gs(g, 1); if (e.key === 'ArrowLeft') gs(g, -1); });
}
const ask = (type, h, p, opt = {}) => { const d = dlg(`<h2>${h}</h2>${p ? `<p>${p}</p>` : ''}${form(c, type, opt)}`); if (opt.id) $('form', d).dataset.obj = opt.id; if (opt.want) $('[name=want]', d).value = opt.want; return d; };

/* ---------- заявка ---------- */
function send(f) {
  const v = Object.fromEntries(new FormData(f)), ty = f.dataset.lead, er = $('.er', f), o = f.dataset.obj && items.find((x) => x.id === +f.dataset.obj); er.textContent = '';
  const bad = [...f.elements].find((e) => e.required && !e.value.trim()) || (dg(v.phone).length < 10 && f.elements.phone);
  if (bad) { er.textContent = bad.name === 'phone' ? t('Напишите телефон полностью, чтобы мы могли ответить.', 'Жауап бере алуымыз үшін телефонды толық жазыңыз.') : t('Заполните это поле.', 'Осы жолды толтырыңыз.'); bad.focus(); return; }
  const who = v.name ? t(`Меня зовут ${v.name}. `, `Менің атым ${v.name}. `) : '', tel = t('Телефон: ', 'Телефон: ') + v.phone;
  const X = { sell: () => { const p = [[v.what, v.where].filter(Boolean).join(', '), v.rooms && t('комнат: ', 'бөлме: ') + v.rooms, v.area && v.area + ' м²', v.floor && t('этаж ', 'қабат ') + v.floor].filter(Boolean).join(', '); return t(`Здравствуйте! ${who}Хочу продать: ${p}. За сколько можно выставить?`, `Сәлеметсіз бе! ${who}Сатқым келеді: ${p}. Қаншаға қоюға болады?`); }, pick: () => t(`Здравствуйте! ${who}Ищу: ${v.want}${v.budget ? ', бюджет ' + v.budget : ''}.`, `Сәлеметсіз бе! ${who}Іздеймін: ${v.want}${v.budget ? ', бюджет ' + v.budget : ''}.`), view: () => t(`Здравствуйте! ${who}Хочу посмотреть: ${o ? c.title(o) + ', ' + c.place(o) + ', ' + c.price(o) : ''}.${v.when ? ' Удобно: ' + v.when + '.' : ''} ${o ? new URL(c.url(o), location.href).href : ''}`, `Сәлеметсіз бе! ${who}Көргім келеді: ${o ? c.title(o) + ', ' + c.place(o) + ', ' + c.price(o) : ''}.${v.when ? ' Ыңғайлы уақыт: ' + v.when + '.' : ''} ${o ? new URL(c.url(o), location.href).href : ''}`), ask: () => t(`Здравствуйте! ${who}${v.msg}`, `Сәлеметсіз бе! ${who}${v.msg}`) };
  const url = c.wa(X[ty]() + ' ' + tel, o ? c.waOf(o) : ''), { name, phone, website, ...data } = v; if (!website) post('/lead', { type: ty, name, phone, data: { ...data, lang: LANG }, obj: o ? o.id : null, website });
  const w = window.open(url, '_blank'); if (!w) location.href = url;
  f.innerHTML = `<div class="okm">${ic('check')}<h3>${t('Текст готов в WhatsApp', 'Мәтін WhatsApp-та дайын')}</h3><p>${t('Осталось нажать «Отправить». Окно не открылось?', '«Жіберу» батырмасын басу ғана қалды. Терезе ашылмады ма?')} <a href="${esc(url)}" target="_blank" rel="noopener">${t('Открыть ещё раз', 'Қайта ашу')}</a></p></div>`;
}

/* ---------- нажатия ---------- */
const toast = (m) => { $$('.toast').forEach((x) => x.remove()); const e = D.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = m; D.body.append(e); setTimeout(() => e.remove(), 2600); };
const theme = (v, save) => { if (save) LS.set('th', v); const dk = v === 'dark' || (v === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches); H.dataset.theme = dk ? 'dark' : 'light'; const m = $('meta[name=theme-color]'); if (m) m.content = dk ? '#0F1724' : '#FFFFFF'; };
const A = {
  fav: (b) => { const id = +b.dataset.id; F = F.includes(id) ? F.filter((x) => x !== id) : [...F, id]; LS.set('fav', F); marks(); if (page === 'izbrannoe') { if (F.length) showFavs(); else location.reload(); } },
  set: () => { $$('dialog').forEach((d) => d.close()); dlg(settings()); }, x: (b, e) => { e.preventDefault(); const d = b.closest('dialog'); if (d) d.close(); },
  menu: () => dlg(`<nav class="mn">${NAV.map(([p, a, b, i]) => `<a href="${home}${p}/">${ic(i)}${t(a, b)}</a>`).join('')}<a href="${home}izbrannoe/">${ic('heart')}${t('Избранное', 'Таңдаулы')}</a><button type="button" data-a="set">${ic('gear')}${t('Настройки', 'Баптаулар')}</button></nav><p class="mt0"><a href="tel:+${dg(c.org.phone)}">${ic('phone')}${c.org.phone}</a></p>`, 'sheet'),
  lang: (b, e) => { e.preventDefault(); LS.set('lang', c.kz ? 'ru' : 'kz'); location.href = b.href + location.search + location.hash; },
  mk: (b) => { const n = +b.dataset.n; maps.forEach((m) => !m.at && m.pick(n)); if (!maps.length) $('[data-mkp]').innerHTML = mkPanel(c, n, items, sold); if (innerWidth < 900 && page === 'karta') scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); else if (innerWidth < 900) { const p = $('[data-mkp]'), r = p.getBoundingClientRect(); if (r.top > innerHeight - 140 || r.top < 60) p.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); } },
  zi: (b) => maps.find((m) => m.el.contains(b)).zoom(1.5), zo: (b) => maps.find((m) => m.el.contains(b)).zoom(1 / 1.5),
  pick: (b) => { const n = +b.dataset.d, m = MKR.find((x) => x[0] === n); ask('pick', t('Заявка на подбор', 'Іздеуге өтінім'), t('Напишем, как только появится подходящий объект.', 'Лайықты нысан шыққанда жазамыз.'), { want: m ? `${n} ${t('мкр', 'ш/а')} ${t(m[1], m[2])}` : '' }); },
  view: (b) => ask('view', t('Записаться на просмотр', 'Көруге жазылу'), t('Согласуем время с хозяином и подтвердим в WhatsApp.', 'Уақытын иесімен келісіп, WhatsApp-та растаймыз.'), { id: b.dataset.id }), ask: () => ask('ask', t('Задать вопрос', 'Сұрақ қою'), t('Консультация бесплатная.', 'Кеңес тегін.')),
  zoom: (b) => { const o = [...items, ...sold].find((x) => x.id === +$('[data-ob]').dataset.ob); if (o) gallery(o, +b.dataset.i); },
  share: async () => { const u = location.href, T = D.title; if (navigator.share) { try { await navigator.share({ title: T, url: u }); } catch (e) {} } else { try { await navigator.clipboard.writeText(u); toast(t('Ссылка скопирована', 'Сілтеме көшірілді')); } catch (e) { prompt(t('Скопируйте ссылку', 'Сілтемені көшіріңіз'), u); } } },
  ps: (b) => { const f = $('.lf'); $('[name=r]', f).value = b.dataset.r; $('[name=d]', f).value = b.dataset.d; $('[name=y]', f).value = b.dataset.y; calc(); },
};
D.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a] && b.tagName !== 'FORM') return A[b.dataset.a](b, e);
  const w = e.target.closest('a[data-wa]'); if (w) { const o = items.find((x) => x.id === +w.dataset.wa); if (o) w.href = c.waObj(o, w.dataset.q); }
  const l = e.target.closest('a[href^="https://wa.me/"],a[href^="tel:"]'); if (l && !l.href.includes(SM.wa)) { const o = $('[data-ob]'), x = o && items.find((q) => q.id === +o.dataset.ob); post('/hit', { k: l.protocol === 'tel:' ? 'call' : 'wa', a: x ? x.agent : '' }); }
});
D.addEventListener('submit', (e) => { const f = e.target; if (f.dataset.lead) { e.preventDefault(); return send(f); } if (f.classList.contains('find')) { e.preventDefault(); const v = fval(f); if (!live(items).some((o) => match(o, v))) return A.pick({ dataset: {} }); location.href = home + 'kupit/' + ([...qs(v)].length ? '?' + qs(v) : ''); } if (f.matches('[data-flt],.lf')) e.preventDefault(); });
D.addEventListener('input', (e) => { const x = e.target; if (x.closest('.find')) countFind(); if (x.closest('[data-flt]')) filter(); if (x.closest('[data-nbx]')) renderNb(x.closest('[data-nbx]')); if (x.closest('.lf')) calc(); if (x.name === 'th') theme(x.value, 1); if (x.name === 'rf') $$('.led li').forEach((l) => { l.hidden = !!x.value && l.dataset.r !== x.value; }), $$('.yr').forEach((y) => { y.hidden = !$('li:not([hidden])', y); }); if (x.dataset.ck) { const k = LS.get('ck', {}); k[x.dataset.ck] = x.checked; LS.set('ck', k); } });
D.addEventListener('reset', (e) => { if (e.target.matches('[data-flt]')) setTimeout(filter); });
D.addEventListener('keydown', (e) => { if (e.target.matches('.gs') && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); gs(e.target, e.key === 'ArrowRight' ? 1 : -1); } });

/* ---------- старт ---------- */
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { if (LS.get('th', 'light') === 'auto') theme('auto'); });
theme(LS.get('th', 'light')); countFind(); initCat(); calcInit(); if (page === 'object') showObject(); showFavs(); marks(); initMaps();
{ const k = LS.get('ck', {}); $$('[data-ck]').forEach((x) => { x.checked = !!k[x.dataset.ck]; }); }
function calcInit() { const f = $('.lf'); if (!f) return; const p = +new URLSearchParams(location.search).get('p'); if (p) $('[name=p]', f).value = p; calc(); }
pull().then(() => { if (page === 'object') { const o = $('[data-ob]'); if (o) post('/view/' + o.dataset.ob); } });
try { if (!sessionStorage.getItem('uyv')) { sessionStorage.setItem('uyv', 1); post('/hit', { k: 'visit' }); } } catch (e) {}
