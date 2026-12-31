(() => {
'use strict';
const S = window.SG, T = S.t, C = S.c, $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)], NB = '\u00a0';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const f = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]), num = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, NB);
const mln = (n) => (Math.round(n / 1e5) / 10).toString().replace('.', ',') + NB + T.mln, tg = (n) => num(n) + NB + T.tg, wa = (t) => `https://wa.me/${S.wa}?text=${encodeURIComponent(t)}`;
const ann = (s, r, n) => { const i = r / 1200; return s <= 0 ? 0 : s * i / (1 - Math.pow(1 + i, -n)); }, pv = (p, r, n) => { const i = r / 1200; return p * (1 - Math.pow(1 + i, -n)) / i; };
const yrs = (n) => n + NB + (n % 10 === 1 && n % 100 !== 11 ? T.yr[0] : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? T.yr[1] : T.yr[2]);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* окна и тема */
document.addEventListener('click', (e) => {
  const o = e.target.closest('[data-open]'); if (o) { const d = $('#' + o.dataset.open); d.showModal(); return; }
  const d = e.target.closest('dialog'); if (d && (e.target === d || e.target.closest('[data-close],.mnav a'))) d.close();
});
const dark = matchMedia('(prefers-color-scheme:dark)'), th = $('#th'), root = document.documentElement;
const pt = () => { const c = root.dataset.theme || 'light'; th.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === c)); };
th.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; root.dataset.theme = b.dataset.t; try { localStorage.setItem('sg_theme', b.dataset.t); } catch (_) {} pt(); }); pt();

const fill = (i) => i.style.setProperty('--v', ((i.value - i.min) / (i.max - i.min)) * 100 + '%');

/* карта */
const map = $('#map');
if (map) {
  const sel = $('#city'), go = $('#go'), card = $('#card'), A = C.astana;
  const pick = (k, move) => {
    const c = C[k]; sel.value = k; $$('.ct').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === k));
    if (k === 'astana') go.setAttribute('d', ''); else {
      const mx = (c.x + A.x) / 2, my = (c.y + A.y) / 2 - Math.hypot(c.x - A.x, c.y - A.y) * .28; go.setAttribute('d', `M${c.x} ${c.y}Q${mx} ${my} ${A.x} ${A.y}`);
      const L = go.getTotalLength(); go.style.strokeDasharray = L; if (move && !calm) go.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 850, easing: 'cubic-bezier(.3,.7,.2,1)' });
    }
    const h = [`<p class="km">${esc(k === 'astana' ? T.here : f(T.km, { n: num(c.km) }))}</p>`];
    if (c.q) h.push(`<q>${esc(c.q)}</q><p class="wh">${esc(c.a)}, ${esc(f(T.q_src, { w: c.w }))}${c.tr ? '. ' + esc(T.tr[0].toUpperCase() + T.tr.slice(1)) : ''}</p>`); else h.push(`<p class="tx">${esc(k === 'astana' ? T.ast : k === 'semey' ? T.semey : T.no)}</p>`);
    const v = { g: c.g, n: c.n }; h.push(`<a class="btn sky" target="_blank" rel="noopener" href="${wa(f(k === 'astana' ? T.msg_a : T.msg, v))}">${esc(f(k === 'astana' ? T.cta_a : T.cta, v))}</a>`); card.innerHTML = h.join('');
    const fc = $('#f [name=ct]'); if (fc && move) { fc.value = k; msg(); }
  };
  sel.addEventListener('change', () => pick(sel.value, 1)); map.addEventListener('click', (e) => { const b = e.target.closest('.ct'); if (b) pick(b.dataset.c, 1); });
  setTimeout(() => pick('oskemen', 0));
}

/* аренда */
const rn = $('#rn');
if (rn) {
  const ry = $('#ry'), rd = $('#rd');
  const run = () => {
    [rn, ry, rd].forEach(fill); const p = +rn.value, y = +ry.value, D = +rd.value; $('#o_rn').textContent = tg(p); $('#o_ry').textContent = yrs(y); $('#o_rd').textContent = mln(D);
    $('#r_paid').textContent = f(T.paid, { y: yrs(y), n: mln(p * y * 12) });
    const row = (id, r, n, cap) => { const c = [[D + pv(p, r, n), T.lim_pay], [D / .2, T.lim_dn]]; if (cap) c.push([cap, T.lim_cap]); c.sort((a, b) => a[0] - b[0]); const v = Math.floor(c[0][0] / 1e5) * 1e5; $('#r_' + id).textContent = f(T.upto, { n: mln(v) }); $('#b_' + id).style.width = Math.min(100, v / 40e6 * 100) + '%'; $('#n_' + id).textContent = c[0][1]; return v; };
    const a = row('a', 7, 300, 30e6), b = row('b', 20.5, 180);
    $('#r_go').href = wa([T.f_hi, S.lg === 'ru' ? `Плачу за аренду ${tg(p)} в месяц, на взнос есть ${mln(D)}. По расчёту на сайте по 7-20-25 выходит квартира до ${mln(a)}, по обычной ипотеке до ${mln(b)}. Что из этого реально?` : `Жалға айына ${tg(p)} төлеймін, жарнаға ${mln(D)} бар. Сайттағы есеп бойынша 7-20-25-пен ${mln(a)}, кәдімгі ипотекамен ${mln(b)} дейінгі пәтер шығады. Қайсысы шынайы?`].join(' ').replace(/\u00a0/g, ' '));
  };
  [rn, ry, rd].forEach((i) => i.addEventListener('input', run)); run();
}

/* программы */
const fp = $('#fp');
if (fp) {
  const fd = $('#fd'), fk = $('#fk'); let kind = 'new';
  const run = () => {
    [fp, fd].forEach(fill); const P = +fp.value, D = Math.min(P, +fd.value), N = kind === 'new'; $('#o_fp').textContent = mln(P); $('#o_fd').textContent = mln(D);
    const need = (k) => D + 1 < P * k ? [0, f(T.dn, { n: mln(Math.ceil((P * k - D) / 1e5) * 1e5) })] : null, R = {
      p7: !N ? [0, T.nw] : P > 30e6 ? [0, T.pr] : need(.2) || [1, f(T.okp, { n: num(Math.round(ann(P - D, 7, 300) / 1000) * 1000) })],
      ob: !N ? [0, T.nw] : need(.3) || [1, T.okl], gr: !N ? [0, T.nw] : P - D > 50e6 ? [0, T.ln] : need(.2) || [1, T.okl], bq: !N ? [0, T.nw] : need(.1) || [1, T.okl], um: [0, T.cl], ra: !N ? [0, T.nw] : [1, T.bk] };
    $$('.pr').forEach((a) => { const [o, t] = R[a.dataset.p], s = a.querySelector('[data-s]'); s.dataset.ok = o; s.textContent = t; a.dataset.off = o ? 0 : 1; });
    const old = $('#old'); old.hidden = N; old.textContent = T.old;
  };
  fk.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; kind = b.dataset.k; fk.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); run(); });
  [fp, fd].forEach((i) => i.addEventListener('input', run)); run();
}

/* заявка: сообщение собирается на глазах */
const F = $('#f'); let msg = () => {};
if (F) {
  msg = () => {
    const v = (n) => (F.elements[n].value || '').trim(), L = [T.f_hi], c = C[v('ct')], a = (k, x) => { if (x) L.push(f(T[k], { v: x })); };
    a('f_nm', v('nm')); if (c) L.push(f(T.f_ct, { v: S.lg === 'ru' ? c.g : c.n })); a('f_wh', v('wh')); a('f_dn', v('dn') && v('dn') + NB + T.tg); a('f_in', v('in') && v('in') + NB + T.tg); a('f_tx', v('tx'));
    $('#bb').textContent = L.join('\n'); $('#fgo').href = wa(L.join('\n').replace(/\u00a0/g, ' '));
  };
  F.addEventListener('input', (e) => { const i = e.target; if (i.name === 'dn' || i.name === 'in') { const d = i.value.replace(/\D/g, '').slice(0, 10); i.value = d ? num(d).replace(/\u00a0/g, ' ') : ''; } msg(); });
  F.addEventListener('change', msg); F.addEventListener('submit', (e) => { e.preventDefault(); $('#fgo').click(); }); msg();
}
})();
