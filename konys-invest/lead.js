/* Konys Invest — заявки с сайта: одно окно на все случаи (перезвонить, участок, показ, рассрочка, подбор, место на карте), формы на страницах и экран «принято».
   Заявка уходит на сервер (KI_API) и сразу появляется в CRM в разделе «Заявки». Пока сервера нет, те же кнопки открывают WhatsApp с готовым текстом. */
window.KLead = (function () {
  'use strict';
  const API = window.KI_API || '', $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]; let X, T;
  const up = () => { X = window.KX; T = X.T; }, esc = (s) => X.esc(s || ''), user = () => (window.KKab.user ? window.KKab.user() : null);
  const dig = (v) => { let d = String(v || '').replace(/\D/g, ''); if (d.length === 10) d = '7' + d; if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); return d.length >= 11 && d.length <= 15 ? d : ''; }, tel = (p) => String(p || '').replace(/^(\d)(\d{3})(\d{3})(\d{2})(\d{2})$/, '+$1 $2 $3 $4 $5');
  // номер сам делится на группы, иностранный не трогаем
  const fmt = (v) => { if (/^\s*\+[^7\s]/.test(v)) return v; let d = v.replace(/\D/g, ''); if (!d) return v.trim() === '+' ? '+' : ''; if (d[0] === '8') d = '7' + d.slice(1); if (d[0] !== '7') d = '7' + d; d = d.slice(0, 11); return '+7' + [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean).map((x) => ' ' + x).join(''); };
  document.addEventListener('input', (e) => { const i = e.target; if (i.matches && i.matches('[data-tel]')) { if (i.hasAttribute('aria-invalid')) { i.removeAttribute('aria-invalid'); const k = i.form && $('.kbe', i.form); if (k) k.textContent = ''; } if (i.selectionStart === i.value.length) i.value = fmt(i.value); } });
  document.addEventListener('focusout', (e) => { const i = e.target; if (i.matches && i.matches('[data-tel]') && dig(i.value)) i.value = tel(dig(i.value)); });

  /* ---------- откуда пришёл человек: метка в ссылке, прошлый сайт или приложение; помним 30 дней ---------- */
  function start() {
    up(); const q = new URLSearchParams(location.search), u = (q.get('utm_source') || q.get('from') || '').toLowerCase(), ua = navigator.userAgent; let h = ''; try { h = new URL(document.referrer).hostname; } catch (e) {} if (h === location.hostname) h = ''; const s = u || h;
    let r = /insta|^ig$/.test(s) || /Instagram/.test(ua) ? 'insta' : /tiktok|^tt$/.test(s) || /musical_ly|BytedanceWebview|TikTok/i.test(ua) ? 'tiktok' : /2gis/.test(s) ? 'gis' : /wa\.me|whatsapp/.test(s) ? 'wa' : /yandex|^ya\./.test(s) ? 'yandex' : /google/.test(s) ? 'google' : ''; if (['gclid', 'yclid', 'ttclid'].some((k) => q.has(k)) || /cpc|paid|ads/.test(q.get('utm_medium') || '')) r = 'ad'; if (r) X.LS.set('ref', { r, t: Date.now() });
  }
  const ref = () => { const r = X.LS.get('ref', null); return r && Date.now() - r.t < 30 * 864e5 ? r.r : ''; };

  /* ---------- общие поля ---------- */
  const fields = () => { const w = X.LS.get('who', {}), u = user(); return `${u ? `<p class="lfu">${T('lf_me', { p: tel(u.ph) })}</p>` : `<div class="lf2"><label class="f">${T('lf_nm')}<input class="in" name="n" maxlength="60" autocomplete="name" value="${esc(w.n)}"></label>${API ? `<label class="f">${T('lf_ph')}<input class="in" name="p" type="tel" inputmode="tel" data-tel autocomplete="tel" placeholder="+7 777 000 00 00" value="${w.p ? tel(w.p) : ''}"></label>` : ''}</div>`}<input class="lfw" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">`; };
  const foot = (b, cls) => `<p class="kbe" role="alert"></p><button class="bt wide ${cls || ''}" type="submit">${API ? '' : X.ic('wa')}${b}</button>${API && !user() ? X.agree() : ''}`;
  const page = () => { const h = location.hash.split('?')[0]; return h.length > 1 ? h : '#/'; };

  /* ---------- отправка ---------- */
  // make() собирает заявку: { kind, text для WhatsApp, msg, obj … } или ничего, если чего-то не хватает
  function bind(f, make, o = {}) {
    f.noValidate = true; const say = (t, wa) => { const e = $('.kbe', f); e.textContent = t || ''; if (wa) e.insertAdjacentHTML('beforeend', ` <a class="lk" href="${wa}" target="_blank" rel="noopener">${T('lf_wa')}</a>`); };
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); if (f.dataset.go) return; say(''); const q = make(say); if (!q) return; const u = user(), n = f.n ? f.n.value.trim() : u ? u.n : '', wa = X.wa([`${T('m_hi')} ${q.text}`, ...(n && !u ? [`${T('m_q4')}: ${n}`] : []), ...(q.url ? [q.url] : [])].join('\n').replace(/\u00a0/g, ' '));
      if (!API && !u) { open(wa, '_blank', 'noopener'); if (o.sent) o.sent(); return; }
      const p = u ? u.ph : dig(f.p.value); if (!p) { say(T('kb_e_phone')); f.p.setAttribute('aria-invalid', 'true'); f.p.focus(); return; }
      const b = $('[type=submit]', f), { text, url, ...j } = q; f.dataset.go = 1; b.disabled = true; b.classList.add('go');
      try {
        const d = { ...j, name: n, phone: p, lang: X.S.lang, ref: ref(), pg: page(), web: f.web ? f.web.value : '' }; let r;
        if (u) r = await window.KKab.req(d); else { let x; try { x = await fetch(API + '/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); r = await x.json(); } catch (y) { throw new Error(T('lf_err')); } if (!x.ok) throw new Error(T({ phone: 'kb_e_phone', many: 'lf_many' }[r.error] || 'lf_err')); X.LS.set('who', { n, p }); }
        if (r.id && !u) X.LS.set('lds', [{ no: r.no, id: r.id, k: j.kind, o: j.obj || '', t: Date.now() }, ...X.LS.get('lds', []).filter((y) => y.id !== r.id)].slice(0, 20)); ok(o.box || f, { ...j, no: r.no, id: r.id, n, p }); if (o.sent) o.sent(r);
      } catch (x) { say(x.message, wa); b.disabled = false; b.classList.remove('go'); delete f.dataset.go; }
    });
  }
  function ok(el, r) {
    const h = X.tx(X.cfg.hours), ob = r.obj && X.byId(r.obj), t = r.d ? T('lf_ok_s', { n: r.no, d: X.day(r.d), t: r.tm, p: tel(r.p) }) : T('lf_ok_p', { n: r.no, p: tel(r.p) }), u = user(), wa = X.wa(`${T('m_hi')} ${T('m_lead', { n: r.no })}${ob ? '\n' + X.head(ob) + '\n' + X.url(ob) : ''}`);
    const s = el.closest('.sheet'), html = `<div class="lfk" role="status"><span class="lfi">${X.ic('ok')}</span><h2>${T('lf_ok')}</h2><p>${t}${h ? ' ' + T('lf_hours', { h: esc(h) }) : ''}</p>${r.kind === 'sell' ? `<p>${T('lf_ok_f')}</p>` : ''}<div class="ac"><a class="bt" href="${wa}" target="_blank" rel="noopener" data-wa>${X.ic('wa')}${T('lf_wa')}</a>${u ? `<a class="bt b2" href="#/kabinet"${s ? ' data-x' : ''}>${T('kb_t')}</a>` : `<button type="button" class="bt b2" data-join>${X.ic('user')}${T('lf_cab')}</button>`}</div>${u ? '' : `<small>${T('lf_cab_p')}</small>`}</div>`;
    if (s) { const d = s.firstChild; d.innerHTML = `<div class="hh"><button type="button" class="ib" data-x aria-label="${T('close')}">${X.ic('x')}</button></div>${html}`; d.scrollTop = 0; } else el.innerHTML = html;
    const j = $('[data-join]', s || el); if (j) j.onclick = () => { X.shut(); window.KKab.join({ n: r.n, p: tel(r.p), ld: r.id }); };
  }

  /* ---------- окно заявки ---------- */
  const strip = (o, lot) => { const l = lot && (o.lots || []).find((x) => x.n === lot); return `<div class="lfo"><span class="cs">${X.pic(o, { w: 200, h: 134, k: 'lf' })}</span><p><b>№${esc(o.id)} ${esc(X.pname(o.pl))}, ${X.area(l ? l.a : o.a1, l ? 0 : o.a2)}</b><small>${l ? T('lt_n', { n: esc(lot) }) + ', ' : ''}${l && l.p ? X.mny(l.p) : X.price(o)}</small></p></div>`; };
  const add = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
  function open_(kind, o = {}) {
    up(); const ob = o.obj && X.byId(o.obj), c = o.calc, u = user();
    if (kind === 'hub') return API || u ? hub() : void open(X.wa(T('m_gen')), '_blank', 'noopener');
    if (!API && !u && (kind === 'call' || kind === 'calc')) return void open(ob ? X.waObj(ob) : X.wa(T('m_gen')), '_blank', 'noopener');
    const t = X.today(), show = kind === 'show', list = show && !ob ? (() => { const my = new Set([...X.S.fav, ...(u ? u.my : [])]); return X.list().filter(X.live).sort((a, b) => my.has(b.id) - my.has(a.id)); })() : null;
    const title = show ? T('kb_req') : kind === 'calc' ? T('lf_calc') : o.at ? T('lf_at') : o.pl ? T('lf_pl', { x: esc(X.pname(o.pl)) }) : ob ? T('lf_obj') : T('lf_call'), nx = ob ? '' : o.at ? T('lf_at_p') : o.pl ? T('lf_pl_p') : show ? '' : T('lf_call_p');
    const s = X.sheet(`${X.hh(title)}<form id="lf">${ob ? strip(ob, o.lot) : ''}${nx ? `<p class="us">${nx}</p>` : ''}${c ? `<dl class="lfd"><div><dt>${T('cl_total')}</dt><dd>${X.mny(c.f)}</dd></div><div><dt>${T('cl_d')}</dt><dd>${X.mny(c.d)}</dd></div><div><dt>${T('cl_m')}</dt><dd>${T('m_', { n: c.m })}</dd></div></dl>` : ''}
      ${list ? `<label class="f">${T('cl_o')}<select name="o">${list.map((x) => `<option value="${esc(x.id)}">№${esc(x.id)} ${esc(X.pname(x.pl))}, ${X.area(x.a1, x.a2)}</option>`).join('')}</select></label>` : ''}${show ? `<div class="r2"><label class="f">${T('kb_day')}<input class="in" type="date" name="d" min="${t}" max="${add(t, 60)}" value="${add(t, 1)}"></label><label class="f">${T('kb_time')}<select name="t">${['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].map((x) => `<option${x === '11:00' ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>` : ''}
      ${fields()}<label class="f">${T('lf_msg')}<textarea class="in" name="x" maxlength="1000" rows="2" placeholder="${T(o.at || o.pl ? 'lf_msg_w' : 'lf_msg_p')}"></textarea></label>${foot(T(show ? 'kb_send' : 'lf_send'))}</form>`), f = $('#lf', s);
    if (API && !show && !u) f.insertAdjacentHTML('beforeend', `<a class="lk lfa" data-wa="${ob ? esc(ob.id) : ''}" href="${ob ? X.waObj(ob) : X.wa(o.pl ? `${T('m_hi')} ${T('m_pick')} ${T('m_q2')}: ${X.pname(o.pl)}` : T('m_gen'))}" target="_blank" rel="noopener">${T('lf_or')}</a>`);
    bind(f, (say) => {
      const b = ob || (list && X.byId(f.o.value)), x = f.x.value.trim(), j = { kind: o.at || o.pl ? 'pick' : kind, msg: x, ...(b ? { obj: b.id } : {}), ...(o.lot ? { lot: o.lot } : {}), ...(c ? { calc: c } : {}), ...(o.at ? { at: o.at } : {}), ...(o.pl ? { pl: o.pl, want: { pl: [o.pl] } } : {}), url: b ? X.url(b) : '' };
      if (show) { if (!f.d.value || f.d.value < t) { say(T('lf_day')); f.d.focus(); return null; } j.d = f.d.value; j.tm = f.t.value; }
      j.text = show ? T('m_show', { n: b.id, x: X.pname(b.pl), d: X.day(j.d), t: j.tm }) : o.pl ? `${T('m_pick')} ${T('m_q2')}: ${X.pname(o.pl)}` : o.at ? `${T('m_pick')} ${T('m_q2')}: https://maps.google.com/?q=${o.at.map((v) => (+v).toFixed(5)).join(',')}` : b ? T('m_obj', { n: b.id, x: X.head(b) }) + (o.lot ? ' ' + T('m_lot', { n: o.lot }) : '') : T('m_gen').replace(T('m_hi'), '').trim(); if (x) j.text += '\n' + x; return j;
    }, { sent: API || u ? null : X.shut });
  }
  // общая кнопка «Заявка»: перезвонить, написать, позвонить, подобрать, продать
  function hub() {
    const ph = X.cfg.phone, row = (tag, ic, a, b, attr) => `<${tag} ${attr}>${X.ic(ic)}<span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span></${tag}>`;
    const s = X.sheet(`${X.hh(T('lf_call'))}<form id="lf"><p class="us">${T('lf_call_p')}</p>${fields()}<label class="f">${T('lf_msg')}<textarea class="in" name="x" maxlength="1000" rows="2" placeholder="${T('lf_msg_w')}"></textarea></label>${foot(T('lf_send'))}</form><div class="lfh">${row('a', 'wa', T('lf_wa'), T('lf_h1'), `data-wa href="${X.wa(T('m_gen'))}" target="_blank" rel="noopener"`)}${row('a', 'phone', T('call'), esc(ph), `data-call href="tel:${ph.replace(/[^\d+]/g, '')}"`)}${row('button', 'find', T('q_t'), T('lf_h3'), 'type="button" data-quiz')}${row('button', 'land', T('lf_h4'), T('lf_h4p'), 'type="button" data-go="satu" data-x')}</div>`), f = $('#lf', s);
    bind(f, () => { const x = f.x.value.trim(); return { kind: x ? 'ask' : 'call', msg: x, text: T('m_gen').replace(T('m_hi'), '').trim() + (x ? '\n' + x : '') }; });
  }
  // короткая форма прямо на странице
  function inline(f) { if (!f) return; up(); f.innerHTML = `${fields()}${foot(T('lf_send_c'))}`; bind(f, () => ({ kind: 'call', msg: '', text: T('m_gen').replace(T('m_hi'), '').trim() })); }
  const was = (id) => { up(); const l = X.LS.get('lds', []).find((x) => x.o === String(id) && Date.now() - x.t < 45 * 864e5); return l ? l.no : 0; };
  return { start, open: open_, fields, foot, bind, inline, was, dig, tel, get api() { return !!API; } };
})();
