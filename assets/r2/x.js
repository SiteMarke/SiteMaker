/* R2X: расширенная главная страница (блоки из cfg.x). Подключается ДО app.js; без cfg.x движок работает как раньше. */
window.R2X = (K) => {
  'use strict';
  const { S, CFG, C, t, ic, esc, nf, num, card, match, buildQ, sortL, waHref, telHref, sendLead, leadDone, toast, telOk, digits, $, $$, HS, homeCount, bindHome, kzAddr, plural } = K;
  const D = CFG.x; if (!D) return {};
  const kz = () => S.lang === 'kz';
  const L = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? (v[S.lang] ?? v.ru ?? '') : (v ?? ''));
  const count = (f) => S.items.filter((o) => match(o, { deal: 'sale', ...f })).length;
  const marks = (n) => kz() ? 'баға · 2ГИС' : plural(n, ['оценка', 'оценки', 'оценок']) + ' в 2ГИС';

  const btn = (b, cls) => {
    if (!b) return '';
    const h = b.wa ? waHref(C().wa || C().phone, L(b.wa)) : (b.h || '#/');
    return `<a class="btn ${cls}" href="${esc(h)}"${b.wa || /^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''}${b.go ? ` data-go="${b.go}"` : ''}${b.pick ? ' data-pick' : ''}>${b.i ? ic(b.i) : ''}<span>${esc(L(b.t))}</span></a>`;
  };
  const rate = () => (C().rating ? `<a class="xrate" href="${esc(C().gis)}" target="_blank" rel="noopener"><b>${ic('star')}${esc(C().rating)}</b><span>${nf(C().reviews_n)} ${marks(C().reviews_n)}</span></a>` : '');
  const facts = (list) => (list && list.length ? `<dl class="xfacts">${list.map(([b, s]) => `<div><dt>${esc(L(b))}</dt><dd>${esc(L(s))}</dd></div>`).join('')}</dl>` : '');
  const head = (o, more) => (o && (o.t || o.p) ? `<div class="sec-h xsh"><div>${o.k ? `<span class="xk">${esc(L(o.k))}</span>` : ''}<h2>${L(o.t)}</h2>${o.p ? `<p>${L(o.p)}</p>` : ''}</div>${more || ''}</div>` : '');
  const fig = (img, cap, pos, eager) => `<figure class="xf"><img src="${esc(img)}" alt="${esc(L(cap) || CFG.name)}"${eager ? '' : ' loading="lazy"'} decoding="async"${pos ? ` style="object-position:${pos}"` : ''}>${cap ? `<figcaption>${esc(L(cap))}</figcaption>` : ''}</figure>`;
  const SKY = '<svg class="xsky" viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><path d="M20 260V120h90v140M40 142h14M40 168h14M40 194h14M40 220h14M76 142h14M76 168h14M76 194h14M76 220h14"/><path d="M130 260V60h110v200M152 84h18M152 112h18M152 140h18M152 168h18M152 196h18M152 224h18M200 84h18M200 112h18M200 140h18M200 168h18M200 196h18M200 224h18"/><path d="M260 260v-92l62-46 62 46v92M306 260v-46h32v46M284 184h16v16h-16zM344 184h16v16h-16z"/><path d="M404 260V20h84v240M424 44h44M424 70h44M424 96h44M424 122h44M424 148h44M424 174h44M424 200h44M424 226h44"/><path d="M508 260V104h120v156M530 128h20v18h-20zM586 128h20v18h-20zM530 166h20v18h-20zM586 166h20v18h-20zM530 204h20v18h-20zM586 204h20v18h-20z"/><path d="M648 260V72l56-30 56 30v188M672 96h14M672 124h14M672 152h14M672 180h14M672 208h14M722 96h14M722 124h14M722 152h14M722 180h14M722 208h14"/></g></svg>';

  /* ---------- первый экран ---------- */
  function hero() {
    const h = D.hero || {}, a = h.type || 'panel';
    if (Y.H && Y.H[a]) return Y.H[a](h);
    const txt = `<div class="xh-in">${rate()}<h1>${t('hero_t')}</h1><p>${t('hero_p')}</p><div class="xb">${btn(h.b1, 'xa lg')}${btn(h.b2, 'xgl lg')}</div>${facts(h.facts)}</div>`;
    if (a === 'photo') return `<section class="xh x-photo${(D.home || []).some(([k]) => k === 'search') ? '' : ' nos'}"><img class="xh-i" src="${esc(h.img)}" alt="" fetchpriority="high" style="--p:${h.pos || '50% 50%'};--pd:${h.posd || h.pos || '50% 50%'}"><div class="wrap xh-w">${txt}</div></section>`;
    if (a === 'edit') return `<section class="xh x-edit"><div class="wrap xh-w">${txt}${fig(h.img, h.cap, h.pos, true)}</div></section>`;
    if (a === 'calc') return `<section class="xh x-calc${h.img ? ' img' : ''}">${h.img ? `<img class="xh-i" src="${esc(h.img)}" alt="">` : SKY}<div class="wrap xh-w">${txt}${calcCard()}</div></section>`;
    return `<section class="xh x-panel">${h.img ? '' : SKY}<div class="wrap xh-w">${txt}${h.img ? fig(h.img, h.cap, h.pos, true) : ''}</div></section>`;
  }
  const rng = (k, lbl, min, max, step, v) => `<div class="mrow"><label>${lbl}<b data-o="${k}"></b></label><input type="range" data-m="${k}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${esc(lbl)}"></div>`;
  function calcCard() {
    return `<div class="xcalc" data-mort><b class="xct">${kz() ? 'Айлық төлемді есептеу' : 'Посчитайте платёж'}</b>
      ${rng('p', t('m_price'), 5000000, 100000000, 500000, 25000000)}${rng('d', t('m_down'), 0, 80, 5, 20)}${rng('y', t('m_term'), 1, 25, 1, 20)}${rng('r', t('m_rate'), 2, 25, 0.5, 16.5)}
      <div class="xcr"><small data-o="lbl"></small><strong data-o="pay"></strong></div>
      <a class="btn xa lg blk" data-o="wa" target="_blank" rel="noopener">${ic('wa')}<span>${kz() ? 'WhatsApp-қа жіберу' : 'Отправить в WhatsApp'}</span></a>
      <p class="note">${t('m_note')}</p><span hidden><i data-o="loan"></i><i data-o="over"></i><i data-o="tot"></i><i data-o="inc"></i></span></div>`;
  }

  /* ---------- блоки ---------- */
  const B = {
    search() {
      const it = S.items, kinds = ['flat', 'house', 'commercial', 'land', 'business'].filter((k) => it.some((o) => o.kind === k));
      if (!it.length) return '';
      if (kinds.length && !kinds.includes(HS.kind)) HS.kind = kinds[0];
      const hc = homeCount();
      return `<div class="wrap xs-w"><div class="sbox xs">
        <div class="sf"><label>${t('what')}</label><select id="hKind">${kinds.map((k) => `<option value="${k}" ${HS.kind === k ? 'selected' : ''}>${t('k_' + k)}</option>`).join('')}</select></div>
        <div class="sf"><label>${t('price_to')}</label><input id="hP" inputmode="numeric" placeholder="${t('any2')}" value="${HS.pmax ? nf(HS.pmax) : ''}"></div>
        <div class="sf rooms" ${HS.kind === 'flat' || HS.kind === 'house' ? '' : 'hidden'}><label>${t('rooms')}</label><div class="rchips">${['1', '2', '3', '4'].map((r) => `<button type="button" data-hr="${r}" class="${HS.rooms.includes(r) ? 'on' : ''}">${r === '4' ? '4+' : r}</button>`).join('')}</div></div>
        <select id="hD" hidden><option value=""></option></select>
        <a class="btn pr lg" id="hGo" href="#/search${buildQ(hc.f)}">${ic('search')}<span>${t('show_n', { n: K.nObj(hc.n) })}</span></a></div></div>`;
    },
    cats() {
      const l = [['t_r1', { kind: 'flat', rooms: '1' }, 'bld'], ['t_r2', { kind: 'flat', rooms: '2' }, 'bld'], ['t_r3', { kind: 'flat', rooms: '3' }, 'bld'], ['t_r4', { kind: 'flat', rooms: '4' }, 'bld'], ['t_house', { kind: 'house' }, 'house'], ['kp_land', { kind: 'land' }, 'land'], ['t_com', { kind: 'commercial' }, 'store'], ['t_rent', { deal: 'rent' }, 'key']]
        .map(([k, f, i]) => { const n = count(f); return n ? `<a href="#/search${buildQ({ deal: 'sale', ...f })}">${ic(i)}${t(k)}<small>${n}</small></a>` : ''; }).filter(Boolean);
      return l.length > 1 ? `<div class="wrap"><nav class="xcats">${l.join('')}</nav></div>` : '';
    },
    feed(o) {
      let all = sortL(o.f ? S.items.filter((x) => match(x, { deal: 'sale', ...o.f })) : S.items.slice(), o.sort || 'new');
      if (o.pick) { const r = (x) => { const i = o.pick.indexOf(x.id); return i < 0 ? 999 : i; }; all = all.sort((x, y) => r(x) - r(y)); } else if (o.ph) all = all.filter((x) => (x.photos || []).length).concat(all.filter((x) => !(x.photos || []).length));
      if (!all.length) return '';
      const q = '#/search' + buildQ({ deal: 'sale', ...(o.f || {}) }), n = o.n || 6;
      return `<section class="sec xfeed"><div class="wrap">${head(o, `<a class="more" href="${q}">${t('all_n', { n: all.length })}${ic('r')}</a>`)}<div class="xg xg-${o.s || 'duo'}">${all.slice(0, n).map(card).join('')}</div>${all.length > n ? `<div class="more-btn"><a class="btn ln lg" href="${q}">${t('more')} · ${all.length}</a></div>` : ''}</div></section>`;
    },
    gallery(o) {
      return `<section class="sec"><div class="wrap">${head(o)}<div class="xgal">${o.imgs.map((g) => `<a href="${esc(g.h || '#/search')}">${fig(g.i, g.c, g.pos)}</a>`).join('')}</div></div></section>`;
    },
    split(o) {
      return `<section class="sec${o.band ? ' band' : ''}"><div class="wrap"><div class="xsplit${o.rev ? ' xrev' : ''}${o.img ? '' : ' solo'}">${o.img ? fig(o.img, o.cap, o.pos) : ''}<div>${o.k ? `<span class="xk">${esc(L(o.k))}</span>` : ''}<h2>${L(o.t)}</h2>${o.p ? `<p class="lead">${L(o.p)}</p>` : ''}${o.li ? `<ul class="xli">${o.li.map((x) => `<li>${ic('check')}<span>${L(x)}</span></li>`).join('')}</ul>` : ''}${facts(o.facts)}${o.b ? `<div class="xb">${o.b.map((b, i) => btn(b, i ? 'ln' : 'pr')).join('')}</div>` : ''}</div></div></div></section>`;
    },
    steps(o) {
      return `<section class="sec"><div class="wrap">${head(o)}<ol class="xsteps">${o.s.map(([a, b]) => `<li><b>${L(a)}</b><span>${L(b)}</span></li>`).join('')}</ol></div></section>`;
    },
    svc(o) {
      return `<section class="sec${o.band ? ' band' : ''}"><div class="wrap">${head(o)}<div class="xsvc">${o.s.map(([i, a, b, h]) => { const wa = h && h.wa; const u = wa ? waHref(C().wa || C().phone, L(h.wa)) : (h || '#/agency'); return `<a href="${esc(u)}"${wa ? ' target="_blank" rel="noopener"' : ''}><i>${ic(i)}</i><b>${L(a)}</b><span>${L(b)}</span></a>`; }).join('')}</div></div></section>`;
    },
    dual(o) {
      return `<section class="sec"${o.id ? ` id="${o.id}"` : ''}><div class="wrap">${head(o)}<div class="xdual">${o.s.map((d, i) => `<div class="xd${i ? ' b' : ''}"><i>${ic(d.i)}</i><h3>${L(d.t)}</h3><p>${L(d.p)}</p>${btn(d.b, i ? 'xa' : 'pr')}</div>`).join('')}</div></div></section>`;
    },
    rows(o) {
      return `<section class="sec"${o.id ? ` id="${o.id}"` : ''}><div class="wrap">${head(o)}<div class="xrows">${o.s.map((r) => { const n = r.f ? count(r.f) : 0; if (r.f && !n) return ''; const u = r.wa ? waHref(C().wa || C().phone, L(r.wa)) : r.f ? '#/search' + buildQ({ deal: 'sale', ...r.f }) : r.h; return `<a href="${esc(u)}"${r.wa || /^https/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${r.i ? `<i>${ic(r.i)}</i>` : ''}<div><b>${esc(L(r.t))}</b>${r.p ? `<span>${esc(L(r.p))}</span>` : ''}</div>${n ? `<em>${n}</em>` : ''}${ic('r')}</a>`; }).join('')}</div></div></section>`;
    },
    calc(o) {
      return `<section class="sec band"><div class="wrap">${head(o)}${K.mortWidget(o.v || 25000000)}</div></section>`;
    },
    apply() { return `<div id="xapply">${K.mortBand()}</div>`; },
    lead(o) {
      const tabs = o.tabs || ['buy', 'sell'];
      const nm = { buy: kz() ? 'Сатып аламын' : 'Куплю', sell: kz() ? 'Сатамын' : 'Продам', rent: kz() ? 'Жалға аламын' : 'Сниму' };
      return `<section class="sec" id="xlead"><div class="wrap"><div class="xlead">${`<div class="xlt"><h2>${L(o.t)}</h2><p>${L(o.p)}</p>${o.li ? `<ul class="xli">${o.li.map((x) => `<li>${ic('check')}<span>${L(x)}</span></li>`).join('')}</ul>` : ''}</div>`}
        <form class="box form" data-xlead novalidate>
          ${tabs.length > 1 ? `<div class="seg">${tabs.map((k, i) => `<button type="button" data-xt="${k}" class="${i ? '' : 'on'}">${nm[k]}</button>`).join('')}</div>` : ''}<input type="hidden" name="k" value="${tabs[0]}">
          <div><label>${t('rooms')}</label><div class="rchips xr">${['1', '2', '3', '4+'].map((r) => `<button type="button" data-xr="${r}">${r}</button>`).join('')}</div><input type="hidden" name="r"></div>
          <div class="r2"><div><label data-xl>${tabs[0] === 'sell' ? t('f_price') : t('price_to')}</label><input class="inp" name="b" inputmode="numeric" data-money placeholder="25 000 000"></div><div><label>${t('district')}</label><input class="inp" name="d"></div></div>
          <div class="r2"><div><label>${t('f_name')}</label><input class="inp" name="n" autocomplete="name"></div><div><label>${t('f_phone')}</label><input class="inp" name="p" type="tel" inputmode="tel" placeholder="+7" autocomplete="tel"></div></div>
          <button class="btn wa lg blk" type="submit">${ic('wa')}<span>${t('send_wa')}</span></button></form></div></div></section>`;
    },
    rate(o) {
      if (!C().rating) return '';
      return `<section class="sec"><div class="wrap"><div class="xr8"><b>${esc(C().rating)}</b><div><div class="st">★★★★★</div><span>${nf(C().reviews_n)} ${marks(C().reviews_n)}</span></div><p>${L(o && o.p)}</p><a class="btn ln" href="${esc(C().gis)}/tab/reviews" target="_blank" rel="noopener">${t('revs_all')}</a></div></div></section>`;
    },
    note(o) { return `<section class="sec xnote"><div class="wrap"><div>${ic('spark')}<p>${L(o.p)}</p></div></div></section>`; },
    team() { return `<div id="xteam">${K.teamBlock()}</div>`; },
    sell() { return `<section class="sec"><div class="wrap">${K.sellBlock()}</div></section>`; },
    faq() { return K.faqBlock(); },
    cont() { return K.contBlock(); },
  };

  const Y = D.y && window.R2Y ? window.R2Y({ ...K, D, L, kz, btn, rate, marks, count, fig, rng }) : {};      // новые экраны и блоки (y.js)

  /* ---------- карточка без фото ---------- */
  function np(o) {
    const f = [o.area ? num(o.area) + ' м²' : '', o.floor ? (o.floors ? o.floor + '/' + o.floors : o.floor) + (kz() ? ' қабат' : ' этаж') : '', o.kind !== 'flat' && o.land ? num(o.land) + (kz() ? ' сотық' : ' сот.') : ''].filter(Boolean);
    const big = (o.kind === 'flat' || o.kind === 'house') && o.rooms ? `<b>${o.rooms}</b><span>${kz() ? 'бөлме' : 'комн.'}</span>` : ic({ house: 'house', land: 'land', commercial: 'store', business: 'store' }[o.kind] || 'bld');
    const kd = { flat: kz() ? 'Пәтер' : 'Квартира', house: kz() ? 'Үй' : 'Дом', commercial: kz() ? 'Коммерция' : 'Коммерция', land: kz() ? 'Жер телімі' : 'Участок', business: 'Бизнес' }[o.kind] || '';
    return `<div class="xnp v${o.id % 3} k-${o.kind}"><i class="xw"></i><small>${o.sample ? (kz() ? 'Үлгі' : 'Пример') : kd}</small><div class="xb1">${big}</div><div class="xb2">${f.map((x) => `<span>${x}</span>`).join('')}</div>${o.video ? `<em>${ic('play')}${t('vid')}</em>` : ''}</div>`;
  }

  /* ---------- шапка, меню, подвал ---------- */
  function shell() {
    const foot = $('#ftr .fbot');
    if (foot && !$('#xdemo')) foot.insertAdjacentHTML('beforebegin', `<p id="xdemo">${kz() ? 'Бұл SiteMaker дайындаған сайт үлгісі, «' + esc(CFG.name) + '» компаниясының ресми сайты емес.' : 'Это пример сайта, подготовленный SiteMaker. Не официальный сайт «' + esc(CFG.name) + '».'}</p>`);
    const cat = $('#ftr .fgrid') && $('#ftr .fgrid').children[1], cu = cat && $('ul', cat);
    if (cu) {
      const l = [['t_r1', { kind: 'flat', rooms: '1' }], ['t_r2', { kind: 'flat', rooms: '2' }], ['t_r3', { kind: 'flat', rooms: '3' }], ['t_r4', { kind: 'flat', rooms: '4' }], ['t_house', { kind: 'house' }], ['kp_land', { kind: 'land' }], ['t_com', { kind: 'commercial' }], ['t_rent', { deal: 'rent' }]].filter(([, f]) => count(f));
      if (l.length) cu.innerHTML = l.map(([k, f]) => `<li><a href="#/search${buildQ({ deal: 'sale', ...f })}">${t(k)}</a></li>`).join('');
    }
    if (D.rent) {
      $$('#hdr a[href="#/search"],#tabbar a[href="#/search"]').forEach((a) => { a.href = '#/search?deal=rent'; });
      $$('#hdr .nav a[href="#/ipoteka"],#ftr a[href="#/ipoteka"]').forEach((a) => (a.closest('li') || a).remove());
      const m = $('#tabbar a[href="#/ipoteka"]'); if (m) { m.outerHTML = `<a href="${waHref(C().wa || C().phone, kz() ? 'Сәлеметсіз бе!' : 'Здравствуйте!')}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a>`; }
    }
    if (!D.broker) return;
    document.documentElement.classList.add('x-broker');
    const nav = $('#hdr .nav');
    if (nav) nav.innerHTML = `<a href="#/" data-nav="home">${t('home')}</a><a href="#/ipoteka" data-nav="mort">${kz() ? 'Калькулятор' : 'Калькулятор'}</a><a href="#/agency" data-nav="agency">${t('nav_agency')}</a><a href="#/" data-go="contacts">${t('cont_t')}</a>`;
    const tb = $('#tabbar');
    if (tb) tb.innerHTML = `<a href="#/" data-nav="home">${ic('home')}${t('tab_home')}</a><a href="#/ipoteka" data-nav="mort">${ic('pct')}${kz() ? 'Есептеу' : 'Расчёт'}</a><a href="#/" data-go="xapply">${ic('doc')}${kz() ? 'Өтінім' : 'Заявка'}</a><a href="${waHref(C().wa || C().phone, kz() ? 'Сәлеметсіз бе!' : 'Здравствуйте!')}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a><a href="#" data-more>${ic('more')}${t('tab_more')}</a>`;
    const fc = $('#ftr .fgrid'); if (fc && fc.children[1]) fc.children[1].remove();
  }

  /* ---------- события ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-go]'); if (!a) return;
    e.preventDefault();
    const id = a.dataset.go, go = () => { const el = document.getElementById(id); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }); };
    if (document.getElementById(id)) go(); else { location.hash = '#/'; setTimeout(go, 250); }
  });
  function after(root) {
    if (Y.after) Y.after(root);
    if ($('#hP')) bindHome();
    $$('[data-xlead]', root).forEach((F) => {
      const lb = $('[data-xl]', F);
      F.addEventListener('click', (e) => {
        const a = e.target.closest('[data-xt]'), r = e.target.closest('[data-xr]');
        if (a) { F.k.value = a.dataset.xt; $$('[data-xt]', F).forEach((x) => x.classList.toggle('on', x === a)); lb.textContent = a.dataset.xt === 'sell' ? t('f_price') : t('price_to'); }
        if (r) { F.r.value = r.dataset.xr; $$('[data-xr]', F).forEach((x) => x.classList.toggle('on', x === r)); }
      });
      F.b.addEventListener('input', () => { const v = digits(F.b.value); F.b.value = v ? nf(+v) : ''; });
      F.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!F.n.value.trim()) { F.n.focus(); return toast(kz() ? 'Атыңызды жазыңыз' : 'Укажите имя'); }
        if (!telOk(F.p.value)) { F.p.focus(); return toast(t('need_phone')); }
        const k = F.k.value, d = { 'Комнат': F.r.value, [k === 'sell' ? 'Желаемая цена' : 'Бюджет до']: F.b.value ? F.b.value + ' ₸' : '', 'Район': F.d.value };
        if (k === 'rent') d['Сделка'] = 'аренда';
        if (await sendLead(k === 'sell' ? 'sell' : 'pick', F.n.value.trim(), F.p.value.trim(), d)) leadDone(F, t('lead_ok'));
      });
    });
  }
  return { home: () => hero() + (D.home || []).map(([k, o]) => ((Y.B && Y.B[k]) || B[k] ? ((Y.B && Y.B[k]) || B[k])(o || {}) : '')).join(''), after, np, shell };
};
