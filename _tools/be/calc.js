/* Расчёты Baspana Estate. Все ставки и лимиты лежат в R: поменялись условия, правим только здесь.
   Источники: hcsbk.kz (займы, тарифы, «Наурыз»), krisha.kz («7-20-25», набор «Наурыз»), Instagram агентства (заём 5% при взносе от 30%). */
(() => {
'use strict';
const R = {
  upd: '2026-12',
  otb: { r: 5, years: 6, min: .30, max: 100e6 },
  op: [[16, 5, 6], [20, 4.8, 7], [25, 4.5, 8], [29, 4.2, 9], [35, 4, 10], [41, 3.8, 11], [45, 3.7, 12], [48, 3.5, 14], [53, 3.5, 16], [57, 3.5, 18], [61, 3.5, 21], [66, 3.5, 23], [74, 3.5, 25]],
  prom: { r: 8.5, min: .5, hold: 36, r2: 4.2, y2: 9, max: 200e6 },
  nauryz: { r: 9, rs: 7, loan: 36e6, min: .2, dep: 2e6, m1: 96, m2: 132, save: .0026, k2: .0046346, c2: 11019 },
  p72: { r: 7, years: 25, price: 30e6, min: .2 },
  bank: { r: 20, years: 20, min: .2, lo: 15, hi: 25 },
  dep: { r: 2, prem: .2, premMax: 865000, hold: 36 },
  kdn: .5,
};
const ann = (s, r, n) => { const i = r / 1200; return s <= 0 ? 0 : i ? s * i / (1 - Math.pow(1 + i, -n)) : s / n; };
const pv = (p, r, n) => { const i = r / 1200; return p <= 0 ? 0 : i ? p * (1 - Math.pow(1 + i, -n)) / i : p * n; };
const opRow = (op) => { let q = null; for (const x of R.op) if (op >= x[0]) q = x; return q; };

/* Одна и та же квартира по пяти программам. x: P цена, D взнос, type new|old|any, own no|sold|yes, queue, br ставка банка, by срок банка */
function programs(x) {
  const { P, D } = x, L = x.L || 0, out = [], isNew = x.type !== 'old', br = x.br || R.bank.r, by = x.by || R.bank.years, n = R.nauryz, pr = R.prom;
  /* need0 = сколько взноса просит программа. Не хватает: считаем платёж так, будто взнос уже набран, и пишем, сколько добавить */
  const add = (id, need0, miss, f, etc = {}) => { const d = Math.min(P, Math.max(D, need0)), o = f(d); if (D + 1 < need0) miss.push(['down', need0 - D]); const total = d + o.pay * o.m1 + (o.pay2 ? o.pay2 * o.m2 : 0); out.push({ id, miss, ok: !miss.length, d, ...o, ...etc, total, over: Math.max(0, total - P), need: (o.pay + L) / R.kdn }); };
  add('otb', P * R.otb.min, P - Math.max(D, P * R.otb.min) > R.otb.max ? [['max', R.otb.max]] : [], (d) => ({ rate: R.otb.r, loan: P - d, pay: ann(P - d, R.otb.r, R.otb.years * 12), m1: R.otb.years * 12, years: R.otb.years }));
  { const m = []; if (!isNew) m.push(['new']); if (P > R.p72.price) m.push(['price', R.p72.price]); if (x.own === 'yes') m.push(['own18']); add('p72', P * R.p72.min, m, (d) => ({ rate: R.p72.r, loan: P - d, pay: ann(P - d, R.p72.r, R.p72.years * 12), m1: R.p72.years * 12, years: R.p72.years }), { warn: x.own === 'sold' ? 'sold18' : '' }); }
  { const m = [], r = x.queue ? n.rs : n.r; if (!isNew) m.push(['new']); if (x.own === 'yes' || x.own === 'sold') m.push(['own5']); add('nauryz', Math.max(P * n.min, P - n.loan * (1 - n.min), n.dep), m, (d) => { const S = (P - d) / (1 - n.min); return { rate: r, loan: S, pay: S * (r / 1200 + n.save), m1: n.m1, pay2: Math.max(0, S * n.k2 - n.c2), m2: n.m2, years: 19 }; }, { later: true }); }
  add('prom', P * pr.min, [], (d) => { const S = (P - d) * 2; return { rate: pr.r, loan: S, pay: S * pr.r / 1200, m1: pr.hold, pay2: ann(S / 2, pr.r2, pr.y2 * 12), m2: pr.y2 * 12, years: 3 + pr.y2 }; });
  add('bank', P * R.bank.min, [], (d) => ({ rate: br, loan: P - d, pay: ann(P - d, br, by * 12), m1: by * 12, years: by }));
  return out;
}
/* Лучший вариант: доступен, платёж проходит по доходу, переплата меньше */
function pick(x) {
  const all = programs(x), inc = x.I || 0, C = x.C || Infinity, fits = (p) => !inc || p.need <= inc + 1;
  const ok = all.filter((p) => p.ok), now = ok.filter((p) => !p.later), a = now.filter(fits), good = a.filter((p) => p.pay <= C * 1.02);
  const by = (k) => (p, q) => p[k] - q[k];
  const best = good.sort(by('over'))[0] || a.sort(by('pay'))[0] || ok.filter(fits).sort(by('pay'))[0] || now.sort(by('pay'))[0] || ok.sort(by('pay'))[0] || null;
  return { all, best, state: !best ? 'none' : !fits(best) ? 'income' : best.pay > C * 1.02 ? 'pay' : 'ok' };
}
/* Какую цену потяну: доход, кредиты, накопления */
function afford(x) {
  const p = Math.max(0, x.I * R.kdn - (x.L || 0)), D = x.D, n = R.nauryz, r = x.queue ? n.rs : n.r, cap = (v, id, why) => ({ id, price: Math.max(0, v), why });
  const lim = (id, minD, byPay, hard) => { const c = [['down', D / minD], ['pay', byPay]]; if (hard) c.push(['cap', hard]); c.sort((a, b) => a[1] - b[1]); return cap(c[0][1], id, c[0][0]); };
  const S = Math.min(n.loan, p / (r / 1200 + n.save));
  return [lim('otb', R.otb.min, D + pv(p, R.otb.r, R.otb.years * 12)), lim('p72', R.p72.min, D + pv(p, R.p72.r, R.p72.years * 12), R.p72.price), D < n.dep ? cap(0, 'nauryz', 'dep') : lim('nauryz', n.min, D + S * (1 - n.min)), lim('prom', R.prom.min, D + p / (R.prom.r / 1200) / 2), lim('bank', R.bank.min, D + pv(p, x.br || R.bank.r, (x.by || R.bank.years) * 12))];
}
/* Накопление в Отбасы банке: когда будет 50%, 3 года и ОП 16 */
function saving({ S, B = 0, op = 0, age = 0, a = 0 }) {
  let bal = B, cum = 0, yr = 0, t50 = bal >= S / 2 ? 0 : null, t16 = op >= 16 ? 0 : null; const t36 = Math.max(0, R.dep.hold - age), pts = [[0, bal, op]];
  for (let m = 1; m <= 600 && (t50 == null || t16 == null || m <= t36); m++) {
    bal += a; yr += a; const i = bal * R.dep.r / 1200; bal += i; cum += i; if (m % 12 === 0) { bal += Math.min(yr, R.dep.premMax) * R.dep.prem; yr = 0; }
    const o = op + cum / (S / 1000); if (t50 == null && bal >= S / 2) t50 = m; if (t16 == null && o >= 16) t16 = m; pts.push([m, bal, o]);
  }
  if (t50 == null || t16 == null) return { never: true, t36 };
  const t = Math.max(t50, t16, t36), at = pts[Math.min(t, pts.length - 1)], o = at[2], row = opRow(o) || R.op[0], loan = Math.max(0, S - at[1]);
  return { t50, t16, t36, t, op: o, bal: at[1], rate: row[1], years: row[2], loan, pay: ann(loan, row[1], row[2] * 12) };
}
window.BECalc = { R, ann, pv, opRow, programs, pick, afford, saving };
})();
