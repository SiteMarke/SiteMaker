/* ЮрЗаңКеңес — сайт. Тексты, цены, офисы и контакты берутся из админки (API), по умолчанию — из data/site.json. */
(function () {
  'use strict';
  var API = 'https://zanken-api.tamerlankajrolla2.workers.dev';
  try { var o = localStorage.getItem('zk_api'); if (o && /^http:\/\/localhost/.test(o)) API = o; } catch (e) {}
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function arr(a) { return Array.isArray(a) ? a : []; }
  function dig(p) { var x = String(p || '').replace(/\D/g, ''); if (x.length === 11 && x[0] === '8') x = '7' + x.slice(1); if (x.length === 10) x = '7' + x; return x; }
  function wa(num, text) { return 'https://wa.me/' + dig(num) + (text ? '?text=' + encodeURIComponent(text) : ''); }
  function img(u) { u = String(u || ''); if (/^https?:\/\//.test(u) || /^img\//.test(u)) return u; return ''; }

  var I = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></svg>',
    arr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    route: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-8-8 18-2-8-8-2Z"/></svg>',
    svc: [
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17H3v-5l2-5h9l3 5h2a2 2 0 0 1 2 2v3h-2"/><circle cx="7.5" cy="17.5" r="2"/><circle cx="16.5" cy="17.5" r="2"/><path d="M9.5 17.5h5M12 3v2M17 4l-1 1.6M7 4l1 1.6"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z"/><path d="M14.5 9.5c-.4-.9-1.4-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1.1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1.1 0-2.1-.6-2.5-1.5M12 6.5v1.5M12 16v1.5"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4V2.8h6V4M9 11h6M9 15h6M9 19h3"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8M8 10.5l1.8 1.8 3.2-3.6"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0L5 7ZM19 7l-3 7a3.5 3.5 0 0 0 6 0l-3-7Z"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h7M7.5 20v-6M5 14h5l1-4H4l1 4ZM14 4h4l2 3v3h-6zM14 10l-3 0M17 10v3M15 16c0 1.5 1 3 2 3s2-1.5 2-3-2-3-2-3-2 1.5-2 3Z"/></svg>'
    ],
    why: [
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.6"/></svg>'
    ]
  };
  function stars() { return '★★★★★'; }
  function h2(s) { return '<h2>' + e(s.h2a) + (s.h2b ? ' <em>' + e(s.h2b) + '</em>' : '') + '</h2>'; }
  function head(s, p) { return '<div class="sh"><span class="kk">' + e(s.kk) + '</span>' + h2(s) + (p ? '<p>' + e(p) + '</p>' : '') + '</div>'; }
  function show(id, s) { var el = document.getElementById(id); if (!el) return null; el.style.display = (s && s.on === false) ? 'none' : ''; return (s && s.on === false) ? null : el; }

  var D = null, STAFF = null, FORM = { city: '', topic: '' };

  function offices() { return arr((D.offices || {}).items).filter(function (o) { return o && o.city; }); }
  function people(o) {
    if (STAFF && STAFF.length) return STAFF.filter(function (s) { return s.city === o.city; });
    return arr(o.people).filter(function (x) { return x && (x.n || x.ph); }).map(function (x) { return { id: 0, name: x.n, phone: x.ph }; });
  }
  function cityPerson(city) {
    var o = offices().filter(function (x) { return x.city === city; })[0];
    return o ? people(o).filter(function (x) { return dig(x.phone).length >= 11; })[0] : null;
  }
  function ini(n) { return String(n || '?').trim().charAt(0).toUpperCase(); }
  function hit(k, a) { try { if (/[?&]pre=1/.test(location.search)) return; fetch(API + '/hit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k: k, a: a || 0 }), keepalive: true }).catch(function () {}); } catch (e) {} }

  function render() {
    var S = D.settings || {};
    var tel = dig(S.phone), w = dig(S.wa || S.phone);
    $$('[data-tel]').forEach(function (a) { a.href = 'tel:+' + tel; if (a.classList.contains('hph')) a.textContent = S.phone; });
    $$('[data-wa]').forEach(function (a) { a.href = wa(w, 'Здравствуйте! Пишу с сайта ' + (S.brand || 'ЮрЗаңКеңес') + '. Нужна консультация.'); });
    $$('[data-k]').forEach(function (el) { var v = S[el.dataset.k]; if (v) el.textContent = v; });

    /* hero */
    var h = D.hero || {}, hb = img(h.img);
    $('#top').innerHTML = (hb ? '<div class="hbg" style="background-image:url(\'' + e(hb) + '\')"></div>' : '') + '<div class="wrap"><div>'
      + '<span class="tag"><i></i>' + e(h.kicker) + '</span>'
      + '<h1>' + e(h.h1a) + (h.h1b ? '<span>' + e(h.h1b) + '</span>' : '') + '</h1>'
      + (h.lead ? '<p class="lead">' + e(h.lead) + '</p>' : '')
      + (h.badge ? '<div class="badge">' + e(h.badge) + '</div>' : '')
      + '<div class="hbtns"><a class="btn y" href="#lead">Бесплатная консультация ' + I.arr + '</a><a class="btn g" data-tel href="tel:+' + tel + '">' + I.tel + e(S.phone) + '</a></div>'
      + (arr(h.stats).length ? '<div class="stats">' + arr(h.stats).map(function (x) { return '<div class="st"><b>' + e(x.b) + '</b><span>' + e(x.t) + '</span></div>'; }).join('') + '</div>' : '')
      + '</div>'
      + (arr(h.card).length ? '<div class="hcard"><h3>' + e(h.cardT) + '</h3><ol>' + arr(h.card).map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ol><a class="btn d" data-wa target="_blank" rel="noopener" href="' + wa(w, 'Здравствуйте! Попал(а) в ДТП, нужна консультация.') + '">' + I.wa + 'Написать в WhatsApp</a></div>' : '')
      + '</div>';

    /* ticker */
    var sp = arr((D.spec || {}).items).map(function (x) { return x.t; }).filter(Boolean);
    var tk = sp.concat(sp).concat(sp).concat(sp).map(function (t) { return '<span>' + e(t) + '</span>'; }).join('');
    $('#tick').innerHTML = sp.length ? '<div>' + tk + '</div>' : ''; $('#tick').style.display = sp.length ? '' : 'none';

    /* services */
    var s = D.spec || {}, el = show('services', s);
    if (el) el.innerHTML = '<div class="wrap">' + head(s, s.lead) + '<div class="sgrid">' + arr(s.items).map(function (x, i) {
      return '<button class="svc" type="button" data-topic="' + e(x.t) + '"><span class="ic">' + I.svc[i % I.svc.length] + '</span><span class="n">0' + (i + 1) + '</span><h3>' + e(x.t) + '</h3><p>' + e(x.s) + '</p><span class="go">Бесплатная консультация ' + I.arr + '</span></button>';
    }).join('') + '</div></div>';

    /* repair */
    var r = D.repair || {}; el = show('repair', r);
    if (el) { var ri = img(r.img), rp = dig(r.phone);
      el.innerHTML = '<div class="wrap"><div class="rgrid"><div>' + head(r, r.lead) + '<div class="rlist">' + arr(r.items).map(function (x) { return '<div>' + I.ok + e(x) + '</div>'; }).join('') + '</div></div>'
        + '<div class="rbox">' + (ri ? '<div class="rimg"><img src="' + e(ri) + '" alt="' + e(r.kk) + '" loading="lazy"></div>' : '') + '<span class="big">Запись на ремонт</span>'
        + (rp ? '<a class="ph" href="tel:+' + rp + '">' + e(r.phone) + '</a>' : '')
        + '<a class="btn y" target="_blank" rel="noopener" href="' + wa(rp || w, 'Здравствуйте! Хочу записаться на кузовной ремонт.') + '">' + I.wa + e(r.btn || 'Записаться') + '</a>'
        + (rp ? '<a class="btn g" href="tel:+' + rp + '">' + I.tel + 'Позвонить</a>' : '') + '</div></div></div>'; }

    /* steps */
    s = D.steps || {}; el = show('steps', s);
    if (el) el.innerHTML = '<div class="wrap">' + head(s) + '<div class="tgrid">' + arr(s.items).map(function (x) { return '<div class="tst"><h3>' + e(x.t) + '</h3><p>' + e(x.p) + '</p></div>'; }).join('') + '</div></div>';

    /* why */
    s = D.why || {}; el = show('why', s);
    if (el) el.innerHTML = '<div class="wrap">' + head(s) + '<div class="wgrid">' + arr(s.items).map(function (x, i) { return '<div class="wi"><i>' + I.why[i % I.why.length] + '</i><h3>' + e(x.t) + '</h3><p>' + e(x.p) + '</p></div>'; }).join('') + '</div></div>';

    /* prices */
    s = D.prices || {}; el = show('prices', s);
    if (el) el.innerHTML = '<div class="wrap">' + head(s) + '<div class="pgrid"><div><div class="plist">' + arr(s.items).map(function (x) { var free = /беспл/i.test(x.p || ''); return '<div class="pr"><span>' + e(x.s) + '</span><b' + (free ? ' class="free"' : '') + '>' + e(x.p) + '</b></div>'; }).join('') + '</div>' + (s.note ? '<p class="pnote">' + e(s.note) + '</p>' : '') + '</div>'
      + '<a class="btn y" data-wa target="_blank" rel="noopener" href="' + wa(w, 'Здравствуйте! Хочу узнать стоимость услуги.') + '">' + I.wa + 'Узнать стоимость</a></div></div>';

    /* offices */
    s = D.offices || {}; el = show('offices', s);
    if (el) el.innerHTML = '<div class="wrap">' + head(s) + '<div class="ogrid">' + offices().map(function (o) {
      return '<div class="of"><span class="pin">' + I.pin + 'Офис</span><h3>' + e(o.city) + '</h3><p class="ad">' + e(o.addr) + '</p><div class="pp">' + people(o).map(function (p) {
        var d = dig(p.phone), pg = p.slug ? 'lawyer.html?a=' + encodeURIComponent(p.slug) : '';
        return '<div class="pe"><div class="pn">' + (pg ? '<a class="pa" href="' + pg + '">' : '<span class="pa">') + (p.photo ? '<img src="' + e(img(p.photo)) + '" alt="' + e(p.name) + '" loading="lazy">' : '<i>' + e(ini(p.name)) + '</i>') + (pg ? '</a>' : '</span>')
          + '<div><small>' + (pg ? '<a href="' + pg + '">' + e(p.name) + ' →</a>' : e(p.name)) + '</small>' + (d ? '<a class="t" href="tel:+' + d + '" data-hit="call" data-a="' + (p.id || 0) + '">' + e(p.phone) + '</a>' : '') + '</div></div>'
          + (d ? '<div class="ln"><a href="tel:+' + d + '" data-hit="call" data-a="' + (p.id || 0) + '">' + I.tel + 'Звонок</a><a class="w" target="_blank" rel="noopener" data-hit="wa" data-a="' + (p.id || 0) + '" href="' + wa(d, 'Здравствуйте, ' + p.name + '! Пишу с сайта, нужна консультация (' + o.city + ').') + '">' + I.wa + 'WhatsApp</a></div>' : '') + '</div>';
      }).join('') + '</div>' + (o.gis ? '<a class="rt" target="_blank" rel="noopener" href="' + e(o.gis) + '">' + I.route + 'Маршрут в 2ГИС</a>' : '') + '</div>';
    }).join('') + '</div></div>';

    /* reviews */
    s = D.reviews || {}; el = show('reviews', s);
    if (el) el.innerHTML = '<div class="wrap"><div class="rhead"><div><span class="kk">' + e(s.kk) + '</span>' + h2(s) + '</div>'
      + (S.rating ? '<div class="rate"><b>' + e(S.rating) + '</b><div><span class="s">' + stars() + '</span><small>' + e(S.ratingCount) + '</small></div></div>' : '') + '</div>'
      + '<div class="rgrid2">' + arr(s.items).map(function (x) { return '<figure class="rv"><span class="s">' + stars() + '</span><q>' + e(x.q) + '</q><b>' + e(x.a) + '</b><small>' + e(x.src) + '</small></figure>'; }).join('') + '</div></div>';

    /* faq */
    s = D.faq || {}; el = show('faq', s);
    if (el) el.innerHTML = '<div class="wrap"><div class="fgrid"><div class="sh"><span class="kk">' + e(s.kk) + '</span>' + h2(s) + '<p>Не нашли ответ? Напишите нам — юрист ответит лично.</p><div class="hbtns"><a class="btn d" data-wa target="_blank" rel="noopener" href="' + wa(w, 'Здравствуйте! У меня вопрос.') + '">' + I.wa + 'Задать вопрос</a></div></div><div>'
      + arr(s.items).map(function (x, i) { return '<details class="fq"' + (i === 0 ? ' open' : '') + '><summary>' + e(x.q) + '</summary><p>' + e(x.a) + '</p></details>'; }).join('') + '</div></div></div>';

    /* lead form */
    var f = D.form || {}, cities = offices().map(function (o) { return o.city; });
    if (!FORM.city || cities.indexOf(FORM.city) < 0) FORM.city = cities[0] || '';
    var topics = sp.concat(['Другое']);
    if (!FORM.topic || topics.indexOf(FORM.topic) < 0) FORM.topic = topics[0];
    $('#lead').innerHTML = '<div class="wrap"><div class="lgrid"><div><span class="kk">Бесплатная консультация</span><h2>' + e(f.h2a) + (f.h2b ? ' <em>' + e(f.h2b) + '</em>' : '') + '</h2>'
      + (f.lead ? '<p style="color:rgba(255,255,255,.7);margin-top:16px;font-size:17px">' + e(f.lead) + '</p>' : '')
      + '<ul class="lli">' + arr(f.li).map(function (x) { return '<li>' + I.ok + e(x) + '</li>'; }).join('') + '</ul></div>'
      + '<form class="form" id="lf" novalidate><div id="fbody">'
      + (cities.length > 1 ? '<span class="fl">Город</span><div class="chips" data-ch="city">' + cities.map(function (c) { return '<button type="button" class="' + (c === FORM.city ? 'on' : '') + '" data-v="' + e(c) + '">' + e(c) + '</button>'; }).join('') + '</div>' : '')
      + '<span class="fl">Что случилось</span><div class="chips" data-ch="topic">' + topics.map(function (t) { return '<button type="button" class="' + (t === FORM.topic ? 'on' : '') + '" data-v="' + e(t) + '">' + e(t) + '</button>'; }).join('') + '</div>'
      + '<span class="fl">Коротко о ситуации</span><textarea class="inp" id="fm" maxlength="1500" placeholder="Например: ДТП вчера, виновник — другой водитель, страховая предлагает мало"></textarea>'
      + '<div class="two"><div><span class="fl">Имя</span><input class="inp" id="fn" autocomplete="name" maxlength="80" placeholder="Ваше имя"></div><div><span class="fl">Телефон</span><input class="inp" id="fp" type="tel" autocomplete="tel" maxlength="30" placeholder="+7"></div></div>'
      + '<input class="hp" id="fh" tabindex="-1" autocomplete="off" aria-hidden="true">'
      + '<div class="ferr" id="fe"></div><button class="btn y" type="submit">' + I.wa + 'Отправить заявку</button><p class="fnote">Нажимая кнопку, вы отправляете заявку юристу. Это бесплатно.</p></div>'
      + '<div class="fok" id="fok"><i>' + I.ok + '</i><h3>Заявка отправлена</h3><p>Юрист свяжется с вами в ближайшее время. Если откроется WhatsApp — просто нажмите «Отправить».</p></div></form></div></div>';

    /* contacts */
    var mq = encodeURIComponent(S.map || S.address || '');
    $('#contacts').innerHTML = '<div class="wrap"><div class="sh"><span class="kk">Контакты</span><h2>Ждём <em>вас</em></h2></div><div class="cgrid"><div class="cbox">'
      + '<div class="ci">' + I.pin + '<div><small>Главный офис</small>' + e(S.address) + '</div></div>'
      + (S.hours ? '<div class="ci">' + I.clock + '<div><small>График</small>' + e(S.hours) + '</div></div>' : '')
      + '<div class="ci">' + I.tel + '<div><small>Телефон / WhatsApp</small><a href="tel:+' + tel + '">' + e(S.phone) + '</a></div></div>'
      + (S.instagram ? '<div class="ci">' + I.ig + '<div><small>Instagram</small><a target="_blank" rel="noopener" href="https://instagram.com/' + e(S.instagram) + '">@' + e(S.instagram) + '</a></div></div>' : '')
      + '<div class="cbtns"><a class="btn wa" data-wa target="_blank" rel="noopener" href="' + wa(w, 'Здравствуйте! Пишу с сайта.') + '">' + I.wa + 'Написать в WhatsApp</a>' + (S.gis ? '<a class="btn g" target="_blank" rel="noopener" href="' + e(S.gis) + '">' + I.route + 'Маршрут в 2ГИС</a>' : '') + '</div></div>'
      + '<div class="map">' + (mq ? '<iframe title="Карта" loading="lazy" src="https://maps.google.com/maps?q=' + mq + '&amp;z=16&amp;output=embed"></iframe>' : '') + '</div></div></div>';

    /* footer */
    $('#foot').innerHTML = '<div class="wrap"><div class="fg"><div><a class="logo" href="#">' + LOGO + '<span><b>' + e(S.brand || 'ЮрЗаңКеңес') + '</b><small>' + e(S.brandSub || 'автоюрист') + '</small></span></a><p style="margin-top:16px;font-size:14px;max-width:340px">' + e((D.seo || {}).description || '') + '</p></div>'
      + '<div class="fo">' + offices().map(function (o) { var p = people(o)[0] || {}; return '<div><b>' + e(o.city) + '</b><span>' + e(o.addr) + '</span>' + (p.phone ? '<a href="tel:+' + dig(p.phone) + '" data-hit="call" data-a="' + (p.id || 0) + '">' + e(p.phone) + '</a>' : '') + '</div>'; }).join('') + '</div></div>'
      + '<div class="fb"><span>© ' + new Date().getFullYear() + ' ' + e(S.brand || 'ЮрЗаңКеңес') + ' · ' + e(S.hours || '') + '</span><span>Сайт сделан в <a href="https://sitemakerkz.com/" target="_blank" rel="noopener">SiteMaker</a></span></div></div>';
  }

  var LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="9" width="30" height="30" rx="3.5" transform="rotate(45 24 24)" fill="#fff" stroke="#111" stroke-width="3"/><rect x="15.5" y="15.5" width="17" height="17" rx="2" transform="rotate(45 24 24)" fill="#ffd21a" stroke="#111" stroke-width="2"/></svg>';

  /* ---------- данные ---------- */
  function defaults(d, f) { if (!f) return d; Object.keys(f).forEach(function (k) { var a = f[k]; if (d[k] === undefined || d[k] === null) d[k] = a; else if (a && typeof a === 'object' && !Array.isArray(a) && typeof d[k] === 'object' && !Array.isArray(d[k])) Object.keys(a).forEach(function (j) { if (d[k][j] === undefined) d[k][j] = a[j]; }); }); return d; }
  function applySeo() { var s = D.seo || {}; if (s.title) document.title = s.title; var m = $('meta[name="description"]'); if (m && s.description) m.setAttribute('content', s.description); }
  var base = fetch('data/site.json?v=' + Math.floor(Date.now() / 6e4)).then(function (r) { return r.json(); }).catch(function () { return null; });
  base.then(function (f) { if (!f) return; D = JSON.parse(JSON.stringify(f)); if (!document.body.dataset.pre) render(); });
  if (!/[?&]pre=1/.test(location.search)) {
    fetch(API + '/site').then(function (r) { return r.json(); }).then(function (j) {
      return base.then(function (f) { if (!j) return; STAFF = arr(j.staff); D = j.data ? defaults(j.data, f || {}) : JSON.parse(JSON.stringify(f || {})); D.settings = D.settings || {}; render(); if (j.data) applySeo(); });
    }).catch(function () {});
    hit('view');
  }

  /* ---------- взаимодействие ---------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var sv = t.closest && t.closest('[data-topic]');
    if (sv) { FORM.topic = sv.dataset.topic; $$('[data-ch="topic"] button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === FORM.topic); }); var L = $('#lead'); if (L) L.scrollIntoView({ behavior: 'smooth' }); setTimeout(function () { var m = $('#fm'); if (m) m.focus({ preventScroll: true }); }, 700); return; }
    var hk = t.closest && t.closest('[data-hit]');
    if (hk) hit(hk.dataset.hit, +hk.dataset.a || 0);
    else if (t.closest && t.closest('[data-wa]')) hit('wa', 0);
    else if (t.closest && t.closest('[data-tel]')) hit('call', 0);
    var ch = t.closest && t.closest('.chips button');
    if (ch) { var k = ch.parentNode.dataset.ch; FORM[k] = ch.dataset.v; $$('button', ch.parentNode).forEach(function (b) { b.classList.toggle('on', b === ch); }); return; }
    if (t.closest && t.closest('#burger')) { $('#mnav').classList.toggle('on'); return; }
    if (t.closest && t.closest('#mnav a')) { $('#mnav').classList.remove('on'); }
  });
  document.addEventListener('submit', function (ev) {
    if (!ev.target || ev.target.id !== 'lf') return; ev.preventDefault();
    var n = $('#fn').value.trim(), p = $('#fp').value.trim(), m = $('#fm').value.trim(), er = $('#fe');
    if (!n || dig(p).length < 11) { er.textContent = !n ? 'Напишите, пожалуйста, имя' : 'Проверьте номер телефона'; er.style.display = 'block'; return; }
    er.style.display = 'none';
    var cp = cityPerson(FORM.city);
    var L = { name: n, phone: p, topic: FORM.topic, message: m, city: FORM.city, a: cp && cp.id ? cp.id : 0, source: 'Сайт · форма' + (FORM.city ? ' · ' + FORM.city : ''), hp: $('#fh').value };
    var to = cp ? cp.phone : (D.settings.wa || D.settings.phone);
    var txt = 'Здравствуйте! Заявка с сайта ' + ((D && D.settings.brand) || 'ЮрЗаңКеңес') + ':\n• Имя: ' + n + '\n• Телефон: ' + p + (FORM.city ? '\n• Город: ' + FORM.city : '') + '\n• Вопрос: ' + FORM.topic + (m ? '\n• Ситуация: ' + m : '');
    try { fetch(API + '/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(L), keepalive: true }).catch(function () {}); } catch (x) {}
    window.open(wa(to, txt), '_blank', 'noopener');
    $('#fbody').style.display = 'none'; $('#fok').style.display = 'block';
  });
})();
