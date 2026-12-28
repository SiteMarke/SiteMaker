/* Konys Invest — страница «Карта»: поиск, фильтры, слои, маршрут, измерение. Сама карта в map3d.js. */
window.KKarta = function () {
  'use strict';
  const X = window.KX, M = window.KMap, { S, T, esc, ic, $, $$, nm, places } = X, app = X.app, q0 = X.Q();
  const F = window.KKarta.f || (window.KKarta.f = { g: '', m: '', i: '' }), wide = () => innerWidth >= 900;
  let mode = 'all', cur = null, from = { n: T('mp_ctr'), at: M.CENTER }, to = null, res = null, pts = [], wait = null, dead = 0;
  const flt = (o) => X.inG(o, F.g) && (!F.i || o.pay === 'inst') && (!F.m || (() => { const v = F.m * 1e6, n = X.need(o); return (o.p && o.p <= v) || (o.cashp && o.cashp <= v) || (n && n <= v); })());
  const L = (k) => X.list().filter((o) => X.live(o) && flt(o) && (!k || o.pl === k)), vil = () => X.signs().filter((k) => L(k).length);
  const set = () => ({ price: true, dist: true, b3d: true, poi: true, base: 'relief', ...X.LS.get('map', {}) });
  const ctl = (a, i, t, x) => `<button type="button" data-m="${a}" aria-label="${T(t)}" title="${T(t)}">${x || ic(i)}</button>`;
  app.innerHTML = `<section class="mapp" id="mapp"><h1 class="vh">${T('mp_t')}</h1><div class="rl m3h" id="rl"><p class="mld"><span></span>${T('mp_load')}</p></div>
    <form class="msr" id="msf" role="search" autocomplete="off">${ic('find')}<input id="mq" type="search" enterkeyhint="search" placeholder="${T('mp_q')}" aria-label="${T('mp_q')}" maxlength="80"><button type="button" class="ib" data-m="qx" aria-label="${T('close')}" hidden>${ic('x')}</button></form><div class="mrs" id="mrs" hidden></div>
    <div class="mct">${ctl('lay', 'layers', 'mp_lay')}${ctl('tilt', '', 'mp_3d', '<b id="m3d">2D</b>')}${ctl('north', '', 'mp_n', '<svg class="cmp" id="cmp" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 4 9H8Z" fill="#D2432E"/><path d="m12 21-4-9h8Z" fill="currentColor" opacity=".45"/></svg>')}${ctl('me', 'me', 'mp_me')}<span class="mzz">${ctl('z1', 'plus', 'mp_z1')}${ctl('z2', 'minus', 'mp_z2')}</span></div>
    <aside class="msh" id="msh" aria-live="polite"></aside><p class="mat"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>, <a href="https://dataspace.copernicus.eu" target="_blank" rel="noopener">Copernicus</a></p></section>`;
  const sh = $('#msh'), host = $('#rl'), root = $('#mapp');
  const pad = () => { const r = root.getBoundingClientRect(), b = sh.getBoundingClientRect(); return wide() ? { left: Math.max(0, b.right - r.left), top: 10 } : { bottom: Math.max(0, r.bottom - b.top), top: 56 }; };
  const avoid = () => { const r = root.getBoundingClientRect(); return $$('#msh,#msf,.mct,.mrs', root).filter((e) => !e.hidden).map((e) => { const b = e.getBoundingClientRect(); return [b.left - r.left - 4, b.top - r.top - 4, b.right - r.left + 4, b.bottom - r.top + 4]; }); };

  /* ---------- нижняя шторка, на компьютере боковая панель ---------- */
  const hd = (t, x) => `<div class="mh">${t}<button type="button" class="ib" data-m="${x || 'all'}" aria-label="${T('close')}">${ic('x')}</button></div>`;
  const tools = () => `<div class="mto"><button type="button" class="tg am" data-m="near">${ic('map')}${T('mp_near')}</button><button type="button" class="tg" data-m="route">${ic('route')}${T('mp_route')}</button><button type="button" class="tg" data-m="ms">${ic('ruler')}${T('mp_ms')}</button><button type="button" class="tg" data-m="tour">${ic('plane')}${T('mp_tour')}</button></div>`;
  const offers = (a) => `<div class="mof">${a.map(X.card).join('')}</div>`;
  const vrow = (k) => { const p = places[k], c = M.color(M.mid(p)); return `<button type="button" class="mv" data-v="${k}"><i style="background:${c}"></i><b>${esc(X.pname(k))}</b><span>${p.pp ? X.ppText(p) : T('ask_pr')}</span><small>${X.km(k)} ${T('km')}, ${L(k).length === 1 ? T('plots_1') : T('plots_n', { n: L(k).length })}</small></button>`; };
  function draw() {
    sh.className = 'msh s-' + mode; root.classList.toggle('ptr', mode === 'ms' || mode === 'tap' || mode === 'near'); const v = vil();
    if (mode === 'all') sh.innerHTML = `<div class="mfl">${[['', 'g_all'], ...X.USES].map(([g, t]) => `<button type="button" class="tg" data-g="${g}" aria-pressed="${F.g === g}">${T(t)}</button>`).join('')}<button type="button" class="tg" data-m="inst" aria-pressed="${!!F.i}">${T('t_in')}</button><select data-f="m" class="${F.m ? 'on' : ''}" aria-label="${T('f_mo')}"><option value="">${T('f_mo')}</option>${[2, 3, 5, 10, 15, 25, 50].map((x) => `<option value="${x}"${String(F.m) === String(x) ? ' selected' : ''}>${T('upto', { n: x })}</option>`).join('')}</select></div>
      <div class="mlg"><span class="mn">${v.length ? T('mp_cnt', { n: L().length, v: v.length }) : T('mp_no')}</span>${set().price ? `<span class="mlr">0,8<i style="background:linear-gradient(90deg,${[0.8, 1.4, 2.2, 3.2, 4.6].map((x) => M.color(x)).join(',')})"></i>4,6 ${T('mln')}</span>` : ''}</div><div class="mvs">${v.map(vrow).join('')}</div>${tools()}`;
    if (mode === 'vil') { const p = places[cur], a = L(cur).length ? L(cur) : X.list().filter((o) => X.live(o) && o.pl === cur); sh.innerHTML = `${hd(`<span class="sg">${esc(X.pname(cur))}</span><p class="vp">${p.pp ? T('per', { x: X.ppText(p) }) : T('per_q')}</p>`)}<p class="vd">${T('from_c', { n: X.km(cur) })}${p.n ? ', ' + esc(X.tx(p.n)) : ''}. <span id="mmin"></span></p>${a.length ? offers(a) : `<p class="vd">${T('mp_zero')}</p>`}<div class="mto">${X.API ? `<button type="button" class="tg am" data-lead="pick" data-pl="${cur}">${ic('ask')}${T('lf_btn')}</button>` : `<a class="tg" data-wa href="${X.wa(T('m_hi') + ' ' + T('m_pick') + ' ' + T('m_q2') + ': ' + X.pname(cur))}" target="_blank" rel="noopener">${ic('wa')}${T('write')}</a>`}<button type="button" class="tg" data-m="route">${ic('route')}${T('mp_route')}</button><button type="button" class="tg" data-m="all">${T('mp_all')}</button></div>${a.length ? `<p class="ma">${T('mp_apx')}</p>` : ''}`; time(); }
    if (mode === 'obj') { const o = X.byId(cur); sh.innerHTML = `${hd(X.sign(o))}${offers([o])}<div class="mto">${X.API ? `<button type="button" class="tg am" data-lead="call" data-o="${esc(o.id)}">${ic('ask')}${T('lf_btn')}</button>` : ''}<button type="button" class="tg" data-m="route">${ic('route')}${T('mp_route')}</button><button type="button" class="tg" data-v="${o.pl}">${esc(X.pname(o.pl))}</button></div>`; }
    if (mode === 'mk') { const m = X.marks.find((x) => x.id === cur); sh.innerHTML = `${hd(`<h2>${esc(m[S.lang] || m.kk)}</h2>`)}${m.n ? `<p class="vd">${esc(X.tx(m.n))}</p>` : ''}<div class="mto"><button type="button" class="tg" data-m="route">${ic('route')}${T('mp_route')}</button><button type="button" class="tg am" data-m="near2">${ic('map')}${T('mp_near')}</button></div>`; }
    if (mode === 'route') { const ks = X.signs(); sh.innerHTML = `${hd(`<h2>${T('mp_route')}</h2>`, 'back')}<div class="mrt"><label>${T('mp_from')}<input class="in" id="rf" value="${esc(from ? from.n : '')}" placeholder="${T('mp_q')}" autocomplete="off"></label><div class="mfr" id="rfs"><button type="button" class="tg" data-m="r-me">${ic('me')}${T('mp_me')}</button><button type="button" class="tg" data-m="r-ctr">${T('mp_ctr')}</button><button type="button" class="tg" data-m="r-air">${T('mp_air')}</button><button type="button" class="tg" data-m="r-pick">${ic('map')}${T('mp_pick')}</button></div>
      <label>${T('mp_to')}<select id="rt">${to && to.o ? `<option value="o:${esc(to.o)}" selected>№${esc(to.o)}, ${esc(to.n)}</option>` : to && to.mk ? `<option value="o:" selected>${esc(to.n)}</option>` : ''}${ks.map((k) => `<option value="${k}"${to && to.k === k ? ' selected' : ''}>${esc(X.pname(k))}</option>`).join('')}</select></label></div><div id="rr"></div>`; result(); }
    if (mode === 'ms') { const a = M.area(pts), l = M.len(pts) + (pts.length > 2 ? M.dist(pts[pts.length - 1], pts[0]) : 0); sh.innerHTML = `${hd(`<h2>${T('mp_ms')}</h2>`)}<p class="vd">${T('mp_ms1')}</p>${pts.length > 1 ? `<dl class="mdl">${pts.length > 2 ? `<div><dt>${T('mp_ms2')}</dt><dd>${X.area(+(a / 100).toFixed(a > 1e4 ? 0 : 1))}</dd></div>` : ''}<div><dt>${T(pts.length > 2 ? 'mp_ms3' : 'mp_ms4')}</dt><dd>${l > 2000 ? nm(l / 1000, 1) + ' ' + T('km') : Math.round(l) + ' м'}</dd></div></dl>` : ''}<div class="mto"><button type="button" class="tg" data-m="undo"${pts.length ? '' : ' disabled'}>${ic('undo')}${T('mp_undo')}</button><button type="button" class="tg" data-m="clr"${pts.length ? '' : ' disabled'}>${ic('trash')}${T('mp_clr')}</button></div>`; }
    if (mode === 'lay') { const s = set(); sh.innerHTML = `${hd(`<h2>${T('mp_lay')}</h2>`, 'back')}<div class="sgm">${[['relief', 'mp_b1'], ['plan', 'mp_b2'], ['sat', 'mp_b3']].map(([b, t]) => `<button type="button" data-b="${b}" aria-pressed="${s.base === b}">${T(t)}</button>`).join('')}</div><div class="mly">${[['price', 'mp_l1'], ['dist', 'mp_l2'], ['b3d', 'mp_l3'], ['poi', 'mp_l4']].map(([k, t]) => `<label><span>${T(t)}</span><input type="checkbox" data-l="${k}"${s[k] ? ' checked' : ''}></label>`).join('')}</div>`; }
    if (mode === 'tap') sh.innerHTML = `${hd(`<h2>${T('mp_tap')}</h2>`, 'back')}`; if (mode === 'near') sh.innerHTML = hd(`<h2>${T('mp_near2')}</h2>`);
  }
  const go = (m) => { mode = m; draw(); };
  let prev = 'all';

  /* ---------- маршрут ---------- */
  const toNow = () => { if (mode === 'mk') { const m = X.marks.find((x) => x.id === cur); return { o: '', n: m[S.lang] || m.kk, at: m.at, mk: 1 }; } if (mode === 'obj') { const o = X.byId(cur); return { o: o.id, n: X.pname(o.pl), at: o.geo ? M.centre(o.geo) : X.pt(o.pl) }; } const k = mode === 'vil' ? cur : to && to.k || X.signs()[0]; return { k, n: X.pname(k), at: X.pt(k) }; };
  async function calc() {
    if (!from || !to) return; const e = $('#rr'); if (e) e.innerHTML = `<p class="mn">${T('mp_cnt2')}</p>`; const a = from, b = to; let r = null; try { r = await M.route(a.at, b.at); } catch (x) {} if (a !== from || b !== to || dead) return;
    res = r; M.drawRoute(r); M.mark('mk-a', a.at); M.mark('mk-b', b.at); if (r) M.fit(r.pts); result();
  }
  function result() {
    const e = $('#rr'); if (!e || !from || !to) return; if (!res) { e.innerHTML = `<p class="mn">${T('mp_none')}</p>`; return; } const f = from.at.map((x) => x.toFixed(5)), t = to.at.map((x) => x.toFixed(5));
    e.innerHTML = `<p class="mkm">${nm(res.km, res.km < 10 ? 1 : 0)} ${T('km')}</p><p class="vd">${T('mp_min', { n: Math.round(res.min) })}</p><div class="mto"><a class="tg" href="https://2gis.kz/almaty/directions/points/${f[1]}%2C${f[0]}%7C${t[1]}%2C${t[0]}" target="_blank" rel="noopener">${T('open_g')}</a><a class="tg" href="https://www.google.com/maps/dir/?api=1&origin=${f[0]},${f[1]}&destination=${t[0]},${t[1]}&travelmode=driving" target="_blank" rel="noopener">${T('open_m')}</a></div>`;
  }
  async function time() { const k = cur, e = $('#mmin'); if (!e) return; try { const r = await M.route(M.CENTER, X.pt(k)); if (r && cur === k && $('#mmin')) $('#mmin').textContent = T('mp_min', { n: Math.round(r.min) }) + '.'; } catch (x) {} }
  const clear = () => { res = null; M.drawRoute(null); M.mark('mk-a'); M.mark('mk-b'); };

  /* ---------- выбор на карте ---------- */
  const pick = (k) => { if (mode === 'ms' || mode === 'tap' || mode === 'near') return; M.stopTour(); clear(); cur = k; go('vil'); M.fly({ place: k }); hash('pl=' + k); };
  const plot = (id) => { if (mode === 'ms' || mode === 'tap' || mode === 'near' || !X.byId(id)) return; clear(); cur = String(id); go('obj'); M.fly({ plot: id }); hash('o=' + id); };
  const spot = (id) => { if (mode === 'ms' || mode === 'tap' || mode === 'near') return; clear(); cur = id; go('mk'); M.fly({ at: X.marks.find((x) => x.id === id).at, z: 15.4, p: 55 }); };
  const near = (at) => { go('all'); M.mark('mk-s', at, ic('map')); window.KLead.open('pick', { at }); };
  const hash = (s) => history.replaceState(history.state, '', '#/karta' + (s ? '?' + s : ''));
  const tap = (at) => { if (mode === 'near') { near(at); return; } if (mode === 'ms') { if (pts.length < 40) pts.push(at); M.drawMeasure(pts, 1); draw(); return; } if (mode === 'tap') { from = { n: T('mp_pt'), at }; mode = 'route'; draw(); calc(); return; } return false; };
  const all = () => { M.stopTour(); clear(); M.mark('mk-s'); pts = []; M.drawMeasure([]); cur = null; go('all'); hash(''); };

  /* ---------- события ---------- */
  sh.addEventListener('click', act); $('.mct', root).addEventListener('click', act); $('#msf').addEventListener('click', act);
  function act(e) {
    const t = (s) => e.target.closest(s); let b;
    if ((b = t('[data-v]'))) { e.stopPropagation(); return pick(b.dataset.v); }
    if ((b = t('[data-g]'))) { F.g = b.dataset.g; return refl(); }
    if ((b = t('[data-b]'))) { const s = { ...set(), base: b.dataset.b }; X.LS.set('map', s); M.set({ base: s.base }); return draw(); }
    if (!(b = t('[data-m]'))) return; const m = b.dataset.m;
    if (m === 'inst') { F.i = F.i ? '' : '1'; refl(); }
    if (m === 'all') all(); if (m === 'back') { if (prev === 'vil' && cur) { clear(); go('vil'); M.fly({ place: cur }); } else if (prev === 'obj' && cur) { clear(); go('obj'); M.fly({ plot: cur }); } else if (prev === 'mk' && cur) { clear(); go('mk'); } else if (mode === 'lay') go(prev === 'route' ? 'route' : 'all'); else if (mode === 'tap') go('route'); else all(); }
    if (m === 'lay') { if (mode === 'lay') return go(prev === 'lay' ? 'all' : prev); prev = mode; go('lay'); }
    if (m === 'tilt') M.tilt(); if (m === 'north') M.north(); if (m === 'z1') M.zoom(1); if (m === 'z2') M.zoom(-1);
    if (m === 'route') { prev = mode; to = toNow(); go('route'); calc(); } if (m === 'ms') { pts = []; go('ms'); } if (m === 'near') { clear(); M.mark('mk-s'); go('near'); } if (m === 'near2') near(X.marks.find((x) => x.id === cur).at);
    if (m === 'undo') { pts.pop(); M.drawMeasure(pts, 1); draw(); } if (m === 'clr') { pts = []; M.drawMeasure([]); draw(); }
    if (m === 'tour') { const ks = vil(); M.tour(ks, (k) => { cur = k; go('vil'); }, all); }
    if (m === 'me') me((at) => { M.mark('mk-me', at); M.fly({ at, z: 15, p: 50 }); });
    if (m === 'r-me') me((at) => { from = { n: T('mp_me'), at }; draw(); calc(); }); if (m === 'r-ctr') { from = { n: T('mp_ctr'), at: M.CENTER }; draw(); calc(); } if (m === 'r-air') { from = { n: T('mp_air'), at: [43.3466, 77.0122] }; draw(); calc(); } if (m === 'r-pick') go('tap');
    if (m === 'qx') { $('#mq').value = ''; found([]); $('[data-m=qx]').hidden = true; M.mark('mk-s'); }
  }
  const me = (fn) => M.locate().then((at) => { if (dead) return; if (!M.inside(at)) return X.toast(T('mp_out')); fn(at); }).catch(() => X.toast(T('mp_geo')));
  const refl = () => { M.update({ places: X.mapPlaces(null, flt), plots: X.mapPlots(flt) }); draw(); };
  sh.addEventListener('change', (e) => { const t = e.target; if (t.dataset.f) { F[t.dataset.f] = t.value; refl(); } if (t.dataset.l) { const s = { ...set(), [t.dataset.l]: t.checked }; X.LS.set('map', s); M.set({ [t.dataset.l]: t.checked }); } if (t.id === 'rt') { const v = t.value; to = v.startsWith('o:') ? to : { k: v, n: X.pname(v), at: X.pt(v) }; calc(); } });

  /* ---------- поиск ---------- */
  const mrs = $('#mrs'); let st = 0, seq = 0, tgt = null;
  const found = (a, q, box) => { const el = box || mrs; if (!a.length && !q) { el.hidden = true; el.innerHTML = ''; return; } el.hidden = false; el.innerHTML = a.length ? a.map((r, i) => `<button type="button" data-i="${i}">${ic(r.t === 'obj' ? 'land' : r.t === 'st' ? 'route' : r.t === 'hs' ? 'home' : 'map')}<span><b>${esc(r.n)}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</span></button>`).join('') : `<p>${T('mp_nf')}</p>`; el.onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) take(a[+b.dataset.i], box); }; };
  async function search(q, box) {
    const n = ++seq; q = q.trim(); if (q.length < 2 && !/^\d+$/.test(q)) return found([], '', box); const m = q.match(/^№?\s*(\d{1,4})$/), out = [];
    if (m && !box) { const o = X.byId(m[1]); if (o) out.push({ t: 'obj', id: o.id, n: '№' + o.id + ', ' + X.pname(o.pl), sub: X.area(o.a1, o.a2) + ', ' + X.price(o) }); }
    let a = []; try { a = await M.find(q, S.lang); } catch (e) {} if (n !== seq || dead) return; found([...out, ...a], q, box);
  }
  function take(r, box) {
    if (box) { from = { n: r.n, at: r.at }; box.hidden = true; draw(); calc(); return; }
    found([]); $('#mq').value = r.n; $('#mq').blur(); if (r.t === 'obj') { const o = X.byId(r.id); if (o.geo) plot(o.id); else pick(o.pl); return; }
    const k = r.t === 'pl' && X.signs().find((x) => M.dist(X.pt(x), r.at) < 1600); if (k) return pick(k); clear(); go('all'); M.mark('mk-s', r.at, ic('map')); M.fly({ at: r.at, z: r.z, p: 56 });
  }
  $('#mq').addEventListener('input', (e) => { $('[data-m=qx]').hidden = !e.target.value; clearTimeout(st); st = setTimeout(() => search(e.target.value), 180); });
  $('#mq').addEventListener('focus', () => { M.find('абай', S.lang).catch(() => {}); });
  $('#msf').addEventListener('submit', (e) => { e.preventDefault(); const b = $('[data-i]', mrs); if (b) b.click(); });
  sh.addEventListener('focusin', (e) => { if (e.target.id === 'rf') { e.target.select(); if (!$('#rfx')) $('#rfs').insertAdjacentHTML('beforebegin', '<div class="mrs in-l" id="rfx" hidden></div>'); } });
  sh.addEventListener('input', (e) => { if (e.target.id === 'rf') { clearTimeout(st); st = setTimeout(() => search(e.target.value, $('#rfx')), 200); } });

  /* ---------- запуск ---------- */
  if (q0.pl && places[q0.pl]) { mode = 'vil'; cur = q0.pl; } else if (q0.o && X.byId(q0.o)) { mode = X.byId(q0.o).geo ? 'obj' : 'vil'; cur = mode === 'obj' ? String(q0.o) : X.byId(q0.o).pl; }
  draw(); const c = (q0.c || '').split(',').map(Number), at = c.length >= 3 && c.every((x) => isFinite(x)) ? { at: [c[0], c[1]], z: c[2], b: c[3], p: c[4] } : null;
  M.mount(host, { mode: 'full', lang: S.lang, night: X.night(), set: set(), places: X.mapPlaces(null, flt), plots: X.mapPlots(flt), marks: X.mapMarks(), onMark: spot, view: mode === 'vil' ? { place: cur } : mode === 'obj' ? { plot: cur } : at, intro: !at && mode === 'all' && !window.KKarta.seen, pad, avoid, top: 4, onPick: pick, onPlot: plot, onTap: tap, onTurn: (b, p) => { const e = $('#cmp'), d = $('#m3d'); if (e) e.style.transform = `rotate(${-b}deg)`; if (d) d.textContent = p > 20 ? '2D' : '3D'; } }).then((ok) => {
    if (!host.isConnected) { dead = 1; return; } window.KKarta.seen = 1;
    if (!ok) { host.innerHTML = `<div class="mfa"><p>${T('mp_fail')}</p><a class="bt" href="https://2gis.kz/almaty?m=77.07%2C43.30%2F11" target="_blank" rel="noopener">${T('open_g')}</a></div>`; return; } const m = M.map; if (m) { const e = $('#cmp'); if (e) e.style.transform = `rotate(${-m.getBearing()}deg)`; }
    if (q0.r && mode !== 'all') { prev = mode; to = toNow(); go('route'); calc(); }
  });
  $('#mapp').addEventListener('pointerdown', (e) => { if (!e.target.closest('#msf,#mrs')) found([]); });
};
