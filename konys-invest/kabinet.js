/* Konys Invest — кабинет покупателя: участок, график платежей, документы, показы, избранное. Данные отдаёт сервер (KI_API).
   Пока сервер не подключён, кабинета нет в меню, а пример открывается по адресу #/kabinet?demo=1. */
window.KKab = (function () {
  'use strict';
  let X, T, me = null, tok = null, demo = false, mode = 'in', full = {}; const API = window.KI_API || '', $ = (s, r = document) => r.querySelector(s), STEP = { new: 0, talk: 0, show: 0, book: 1, docs: 2, inst: 3, done: 4 };
  const err = (c) => T({ wrong: 'kb_e_wrong', many: 'kb_e_many', phone: 'kb_e_phone', pin: 'kb_e_pin', exists: 'kb_e_exists', auth: 'kb_e_auth' }[c] || 'kb_e_net');
  async function api(p, o = {}) {
    const h = {}, m = o.method || (o.json ? 'POST' : 'GET'); if (tok) h.Authorization = 'Bearer ' + tok; if (o.json) h['Content-Type'] = 'application/json'; const q = { method: m, headers: h, body: o.json ? JSON.stringify(o.json) : undefined };
    let r; try { r = demo ? await window.KDemo.call(p, q) : await fetch(API + p, q); } catch (e) { throw Object.assign(new Error(err('net')), { code: 'net' }); }
    if (o.blob && r.ok) return r.blob(); let d = {}; try { d = await r.json(); } catch (e) {} if (!r.ok) throw Object.assign(new Error(err(d.error)), { code: d.error }); return d;
  }
  const loadDemo = () => new Promise((ok, no) => { if (window.KDemo) return ok(); const s = document.createElement('script'); s.src = 'demo.js?v=3'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const full_ = (n) => X.sp(n) + '\u00a0₸', add = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10), gap = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5), day = (d) => X.day(d) + (d.slice(0, 4) !== X.today().slice(0, 4) ? ' ' + d.slice(0, 4) : '');
  const plan = (d) => { let left = d.pays.reduce((s, p) => s + p.a, 0); const t = X.today(); return d.sch.map((s) => { const c = Math.min(left, s.a); left -= c; return { d: s.d, a: s.a, got: c, rest: s.a - c, n: gap(s.d, t) }; }); };
  const telH = (p) => p.replace(/^(\d)(\d{3})(\d{3})(\d{2})(\d{2})$/, '+$1 $2 $3 $4 $5'), manWa = (m) => (me.man && me.man.ph ? `https://wa.me/${me.man.ph}?text=${encodeURIComponent(m)}` : X.wa(m)), name = (d, o) => (o ? `№${o.id} ${X.pname(o.pl)}, ${X.area(o.a1, o.a2)}` : T('kb_s1'));

  /* ---------- вход и регистрация ---------- */
  function gate(msg) {
    const reg = mode === 'reg', E = X.esc, f = (k, t, ex) => `<label class="f">${T(t)}<input class="in" name="${k}" ${ex}></label>`;
    X.app.innerHTML = `<div class="cat"><div class="w kbg"><div><h1>${T('kb_t')}</h1><p class="kbp">${T('kb_p')}</p><ul class="fs">${[1, 2, 3, 4].map((i) => `<li>${X.ic('ok')}<span>${T('kb_b' + i)}</span></li>`).join('')}</ul></div>
      ${API ? `<form id="kf" class="kbf"><h2>${T(reg ? 'kb_reg' : 'kb_in')}</h2>${reg ? f('n', 'kb_nm', 'maxlength="60" autocomplete="name" required') : ''}${f('p', 'kb_ph', 'type="tel" autocomplete="username" placeholder="+7 777 000 00 00" required')}${f('c', reg ? 'kb_pin2' : 'kb_pin', `type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" minlength="6" maxlength="40" required`)}<p class="kbe" role="alert">${E(msg || '')}</p><button class="bt wide" type="submit">${T(reg ? 'kb_reg' : 'kb_in')}</button>${reg ? X.agree() : ''}
        <div class="kbl"><button type="button" class="lk" data-m="${reg ? 'in' : 'reg'}">${T(reg ? 'kb_has' : 'kb_no')}</button>${reg ? '' : `<a class="lk" href="${X.wa(T('m_code'))}" target="_blank" rel="noopener">${T('kb_forgot')}</a>`}<a class="lk" href="#/kabinet?demo=1">${T('kb_demo')}</a></div></form>`
      : `<div class="kbf"><h2>${T('kb_soon')}</h2><p>${T('kb_soon2')}</p><a class="bt wide" href="#/kabinet?demo=1">${T('kb_demo')}</a></div>`}</div></div>`;
    const F = $('#kf'); if (!F) return; $('[data-m]', F).onclick = () => { mode = reg ? 'in' : 'reg'; gate(); };
    F.onsubmit = async (e) => { e.preventDefault(); const b = $('.bt', F), say = (t) => { $('.kbe', F).textContent = t; }; say(''); b.disabled = true; try { const r = await api(reg ? '/me/reg' : '/me/login', { json: { phone: F.p.value, pin: F.c.value, ...(reg ? { name: F.n.value, fav: X.S.fav } : {}) } }); tok = r.token; X.LS.set('me', tok); me = r.me; merge(); X.chrome(); draw(); scrollTo(0, 0); } catch (x) { say(x.message); b.disabled = false; } };
  }
  // избранное: то, что отмечено на этом телефоне, и то, что уже лежит на сервере
  const merge = () => { if (demo || !me) return; const a = [...new Set([...X.S.fav, ...(me.fav || [])])]; if (a.length !== (me.fav || []).length) api('/me/fav', { method: 'PUT', json: { fav: a } }).catch(() => {}); me.fav = a; X.S.fav = a; X.LS.set('fav', a); };

  /* ---------- сделка ---------- */
  function road(d, P, sum, got) {
    let c = 0; const pst = P.map((x) => { c += x.a; return { at: Math.min(100, c / sum * 100), ok: !x.rest }; }), p = Math.min(100, got / sum * 100);
    return `<div class="kr" style="--p:${p.toFixed(1)}%" role="img" aria-label="${T('kb_paid')}: ${X.mny(got)}"><div class="kr-s"><span class="sg">${Math.round(p)}%</span></div><div class="kr-r"><i></i>${pst.slice(0, -1).map((x) => `<b style="left:${x.at.toFixed(1)}%" class="${x.ok ? 'on' : ''}"></b>`).join('')}</div><div class="kr-l"><span>${P[0] ? day(P[0].d) : ''}</span><span>${P.length ? day(P[P.length - 1].d) : ''}</span></div></div>`;
  }
  function deal(d) {
    const o = X.byId(d.obj) || X.objs.find((x) => x.id === d.obj), P = plan(d), sum = d.price + (d.pay === 'inst' ? d.add : 0), got = d.pays.reduce((s, p) => s + p.a, 0), nx = P.find((x) => x.rest > 0), st = STEP[d.stage] ?? 0, lot = d.lot && o && (o.lots || []).find((l) => l.n === d.lot), all = full[d.id], first = Math.max(0, P.findIndex((x) => x.rest > 0) - 1), rows = all ? P : P.slice(first, first + 5), done = Object.keys(d.chk).length;
    return `<section class="kd"><div class="kd-t">${o ? `<a class="cs" href="#/jer/${X.esc(o.id)}">${X.pic(o, { w: 400, h: 268 })}${X.sign(o)}</a>` : ''}<div><h2>${o ? X.area(lot ? lot.a : o.a1, lot ? 0 : o.a2) : T('kb_s1')}</h2><p class="us">${o ? `${T('no', { n: o.id })}${d.lot ? ', ' + T('lt_n', { n: X.esc(d.lot) }) : ''}, ${X.tx(X.U[o.use])}` : ''}</p>${sum ? `<p class="pr">${X.mny(sum)}</p>` : ''}${o ? `<a class="lk" href="#/karta?${o.geo ? 'o=' + X.esc(o.id) : 'pl=' + o.pl}&r=1">${T('kb_road')}</a>` : ''}</div></div>
      <ol class="kst">${[1, 2, 3, 4, 5].map((i) => `<li class="${i - 1 < st || d.stage === 'done' ? 'ok' : i - 1 === st ? 'on' : ''}"><span>${T('kb_s' + i)}</span></li>`).join('')}</ol>
      ${P.length ? `<div class="kp"><div><span>${T('kb_paid')}</span><b>${full_(got)}</b></div><div><span>${T('kb_left')}</span><b>${full_(Math.max(0, sum - got))}</b></div>${road(d, P, sum, got)}</div>
      ${nx ? `<div class="kn${nx.n < 0 ? ' late' : ''}"><div><span>${T('kb_next')}</span><b>${full_(nx.rest)}</b><em>${day(nx.d)}, ${nx.n < 0 ? T('kb_late', { n: -nx.n }) : nx.n === 0 ? T('kb_today') : T('kb_days', { n: nx.n })}</em></div><div class="ac"><a class="bt b3 sm" target="_blank" rel="noopener" href="${manWa(T('m_paid', { n: o ? o.id : '', x: full_(nx.rest) }).replace(/\u00a0/g, ' '))}">${X.ic('wa')}${T('kb_told')}</a><button type="button" class="bt b2 sm" data-ics="${X.esc(d.id)}">${X.ic('cal')}${T('kb_ics')}</button></div></div>` : `<p class="kf">${X.ic('ok')}${T('kb_full')}</p>`}
      <h3>${T('kb_sch')}</h3><ol class="ks">${rows.map((x) => `<li class="${!x.rest ? 'ok' : x === nx ? 'nx' : ''}${x.rest && x.n < 0 ? ' late' : ''}"><span>${day(x.d)}</span><b>${full_(x.a)}</b><em>${!x.rest ? T('kb_ok') : x.got ? T('kb_part', { x: X.mny(x.got) }) : x.n < 0 ? T('kb_late', { n: -x.n }) : ''}</em></li>`).join('')}</ol>${P.length > rows.length || all ? `<button type="button" class="lk" data-all="${X.esc(d.id)}">${all ? T('kb_less') : T('kb_all', { n: P.length })}</button>` : ''}` : ''}
      ${st >= 1 ? `<h3>${T('kb_chk')} <small>${done} / 6</small></h3><ul class="kc">${[1, 2, 3, 4, 5, 6].map((i) => `<li class="${d.chk[i] ? 'ok' : ''}">${X.ic(d.chk[i] ? 'ok' : 'wait')}<span>${T(i < 6 ? 'ck' + i : 'kb_c6')}</span></li>`).join('')}</ul>` : ''}
      ${d.files.length ? `<h3>${T('kb_fl')}</h3><ul class="kfl">${d.files.map((f) => `<li><button type="button" data-file="${X.esc(f.k)}" data-d="${X.esc(d.id)}">${X.ic('doc')}<span>${X.esc(f.n)}<small>${f.s > 1e6 ? X.nm(f.s / 1048576, 1) + ' МБ' : Math.max(1, Math.round(f.s / 1024)) + ' КБ'}</small></span></button></li>`).join('')}</ul>` : ''}</section>`;
  }
  function draw() {
    const D = me.deals, sel = me.sel.map(X.byId).filter(Boolean), fav = (demo ? me.fav : X.S.fav).map(X.byId).filter((o) => o && !me.sel.includes(o.id)), m = me.man, grid = (t, a) => (a.length ? `<section class="kg"><h2>${t}</h2><div class="gr">${a.map(X.card).join('')}</div></section>` : '');
    X.app.innerHTML = `<div class="cat"><div class="w">${demo ? `<p class="kdm">${T('kb_demo_b')} <a class="lk" href="crm/" target="_blank">CRM</a></p>` : ''}<div class="kh"><div><h1>${me.n ? T('kb_hi', { n: X.esc(me.n) }) : T('kb_t')}</h1><p>${telH(me.ph)}</p></div><div class="ac"><button type="button" class="bt sm" data-req>${X.ic('cal')}${T('kb_req')}</button>${demo ? '' : `<button type="button" class="bt b2 sm" data-pin2>${X.ic('key')}${T('kb_cp')}</button><button type="button" class="bt b2 sm" data-out>${X.ic('out')}${T('kb_out')}</button>`}</div></div>
      ${me.ok ? '' : `<p class="kw">${T('kb_wait')}</p>`}<div class="kl"><div>${D.length ? D.map(deal).join('') : `<div class="em"><p>${T('kb_empty')}</p><a class="bt" href="#/jer">${T('see_all')}</a></div>`}</div>
      <aside>${me.shows.length ? `<section class="ka"><h3>${T('kb_sh')}</h3>${me.shows.map((s) => { const o = X.byId(s.obj); return `<div class="ksh"><b>${day(s.d)}${s.tm ? ', ' + s.tm : ''}</b>${o ? `<a href="#/jer/${X.esc(o.id)}">${X.esc(name(0, o))}</a><a class="lk" href="#/karta?${o.geo ? 'o=' + X.esc(o.id) : 'pl=' + o.pl}&r=1">${T('kb_road')}</a>` : ''}</div>`; }).join('')}</section>` : ''}
        <section class="ka km"><h3>${T('kb_man')}</h3><p><b>${X.esc(m ? m.n : 'Асылхан')}</b><span>${m && m.ph ? telH(m.ph) : X.esc(X.cfg.phone)}</span></p><div class="ac"><a class="bt sm" href="${manWa(T('m_gen'))}" target="_blank" rel="noopener">${X.ic('wa')}WhatsApp</a><a class="bt b2 sm" href="tel:+${m && m.ph ? m.ph : X.cfg.wa}">${X.ic('phone')}${T('call')}</a></div></section></aside></div>
      ${grid(T('kb_sel'), sel)}${grid(T('favs'), fav)}</div></div>`;
    X.app.onclick = click;
  }
  async function click(e) {
    const q = (s) => e.target.closest(s); let b; if ((b = q('[data-all]'))) { const k = b.dataset.all; full[k] = !full[k]; const y = scrollY; draw(); scrollTo({ top: y, behavior: 'instant' }); return; } if (q('[data-req]')) return show(''); if ((b = q('[data-ics]'))) return ics(me.deals.find((d) => d.id === b.dataset.ics)); if (q('[data-out]')) { tok = null; me = null; X.LS.set('me', null); X.chrome(); return gate(); } if (q('[data-pin2]')) return pin();
    if ((b = q('[data-file]'))) { const w = window.open('', '_blank'), f = me.deals.find((d) => d.id === b.dataset.d).files.find((x) => x.k === b.dataset.file); try { const r = await api(`/me/file?d=${b.dataset.d}&k=${f.k}`, { blob: 1 }), u = URL.createObjectURL(r); if (w && !/word|excel|sheet|document/.test(f.t)) w.location = u; else { if (w) w.close(); const a = document.createElement('a'); a.href = u; a.download = f.n; a.click(); } setTimeout(() => URL.revokeObjectURL(u), 6e4); } catch (x) { if (w) w.close(); X.toast(x.message); } }
  }
  // платежи в календарь телефона: напоминание за день в 10:00
  function ics(d) {
    const o = X.byId(d.obj), z = (s) => s.replace(/-/g, ''), P = plan(d).filter((x) => x.rest > 0), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Konys Invest//Kabinet//KK', 'CALSCALE:GREGORIAN'];
    P.forEach((x, i) => L.push('BEGIN:VEVENT', `UID:${d.id}-${i}-${z(x.d)}@konys-invest`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${z(x.d)}`, `DTEND;VALUE=DATE:${z(add(x.d, 1))}`, `SUMMARY:${T('kb_ics_t', { x: full_(x.rest) }).replace(/\u00a0/g, ' ').replace(/,/g, '\\,')}`, `DESCRIPTION:Konys Invest${o ? '\\, №' + o.id + ' ' + X.pname(o.pl) : ''}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Konys Invest', 'TRIGGER:-PT14H', 'END:VALARM', 'END:VEVENT')); L.push('END:VCALENDAR');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([L.join('\r\n')], { type: 'text/calendar' })); a.download = 'konys-tolem.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  function pin() {
    const s = X.sheet(`${X.hh(T('kb_cp'))}<form id="kp"><label class="f">${T('kb_old')}<input class="in" type="password" name="a" autocomplete="current-password" required></label><label class="f">${T('kb_pin2')}<input class="in" type="password" name="b" autocomplete="new-password" minlength="6" maxlength="40" required></label><p class="kbe" role="alert"></p><button class="bt wide" type="submit">${T('kb_cp')}</button></form>`), f = $('#kp', s);
    f.onsubmit = async (e) => { e.preventDefault(); try { const r = await api('/me/pin', { json: { old: f.a.value, pin: f.b.value } }); tok = r.token; X.LS.set('me', tok); X.shut(); X.toast(T('kb_done')); } catch (x) { $('.kbe', f).textContent = x.code === 'wrong' ? T('kb_e_old') : x.message; } };
  }

  /* ---------- запись на показ: и из кабинета, и со страницы участка ---------- */
  function show(id) {
    X = window.KX; T = X.T; const on = !!(me && (demo || tok)), t = X.today(), L = X.list().filter(X.live), my = on ? new Set([...me.sel, ...(demo ? me.fav : X.S.fav), ...me.deals.map((d) => d.obj)]) : new Set(X.S.fav), srt = [...L].sort((a, b) => my.has(b.id) - my.has(a.id)), cur = id && X.byId(id), need = !on;
    const s = X.sheet(`${X.hh(T('kb_req'))}<form id="kq">${cur ? `<p class="us">${X.esc(name(0, cur))}</p>` : `<label class="f">${T('cl_o')}<select name="o">${srt.map((o) => `<option value="${X.esc(o.id)}">${X.esc(name(0, o))}</option>`).join('')}</select></label>`}<div class="r2"><label class="f">${T('kb_day')}<input class="in" type="date" name="d" min="${t}" max="${add(t, 60)}" value="${add(t, 1)}" required></label><label class="f">${T('kb_time')}<select name="t">${['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].map((x) => `<option${x === '11:00' ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>${need ? `<label class="f">${T('kb_nm')}<input class="in" name="n" maxlength="60" autocomplete="name"></label>${API ? `<label class="f">${T('kb_ph')}<input class="in" name="p" type="tel" autocomplete="tel" placeholder="+7 777 000 00 00" required></label>` : ''}` : ''}<label class="f">${T('kb_com')}<input class="in" name="x" maxlength="300"></label><p class="kbe" role="alert"></p><button class="bt wide" type="submit">${need && !API ? X.ic('wa') : ''}${T('kb_send')}</button>${need ? X.agree() : ''}</form>`), f = $('#kq', s);
    f.onsubmit = async (e) => {
      e.preventDefault(); const o = cur || X.byId(f.o.value), b = $('.bt', f), x = f.x.value.trim(), say = (m) => { $('.kbe', f).textContent = m; }; say('');
      if (on) { b.disabled = true; try { const r = await api('/me/req', { json: { obj: o.id, d: f.d.value, tm: f.t.value, x, lang: X.S.lang } }); me = r.me; X.shut(); if (location.hash.startsWith('#/kabinet')) draw(); X.toast(T('kb_sent')); } catch (er) { say(er.message); b.disabled = false; } return; }
      if (!API) { open(X.wa(`${T('m_hi')} ${T('m_show', { n: o.id, x: X.pname(o.pl), d: X.day(f.d.value), t: f.t.value })}${f.n.value.trim() ? `\n${T('m_q4')}: ${f.n.value.trim()}` : ''}${x ? '\n' + x : ''}\n${X.url(o)}`), '_blank', 'noopener'); return X.shut(); }
      b.disabled = true; try { await api('/lead', { json: { kind: 'show', name: f.n.value, phone: f.p.value, msg: x || T('kb_req'), obj: o.id, d: f.d.value, tm: f.t.value, lang: X.S.lang } }); X.shut(); X.toast(T('kb_sent')); } catch (er) { say(er.code === 'bad' ? err('phone') : er.message); b.disabled = false; }
    };
  }

  async function page() {
    X = window.KX; T = X.T; const q = X.Q(), dm = !!q.demo; if (dm !== demo) { me = null; tok = null; demo = dm; }
    if (demo) { if (me) return draw(); X.app.innerHTML = '<div class="cat"><div class="w"><div class="em"><p>…</p></div></div></div>'; try { await loadDemo(); await window.KDemo.start(); tok = await window.KDemo.buyer(); me = (await api('/me')).me; draw(); } catch (e) { demo = false; tok = null; gate(); } return; }
    if (!API) return gate(); tok = tok || X.LS.get('me', null); if (!tok) return gate(); if (me) draw(); else X.app.innerHTML = '<div class="cat"><div class="w"><div class="em"><p>…</p></div></div></div>';
    try { me = (await api('/me')).me; merge(); if (location.hash.startsWith('#/kabinet')) draw(); } catch (e) { if (e.code === 'auth') { tok = null; me = null; X.LS.set('me', null); gate(e.message); } else if (!me) gate(e.message); }
  }
  let tF = 0; page.soon = !API; page.show = show; page.fav = () => { const t = window.KX.LS.get('me', null); if (!API || !t || demo) return; tok = tok || t; X = window.KX; T = X.T; if (me) me.fav = X.S.fav; clearTimeout(tF); tF = setTimeout(() => api('/me/fav', { method: 'PUT', json: { fav: X.S.fav } }).catch(() => {}), 900); };
  return page;
})();
