/* ЮрЗаңКеңес — личная страница сотрудника (данные из кабинета сотрудника и админки). */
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
  function img(u) { u = String(u || ''); return /^https?:\/\//.test(u) || /^img\//.test(u) ? u : ''; }
  function ini(n) { return String(n || '?').trim().charAt(0).toUpperCase(); }
  function defaults(d, f) { if (!f) return d; Object.keys(f).forEach(function (k) { var a = f[k]; if (d[k] === undefined || d[k] === null) d[k] = a; else if (a && typeof a === 'object' && !Array.isArray(a) && typeof d[k] === 'object' && !Array.isArray(d[k])) Object.keys(a).forEach(function (j) { if (d[k][j] === undefined) d[k][j] = a[j]; }); }); return d; }
  function hit(k, a) { try { fetch(API + '/hit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k: k, a: a || 0 }), keepalive: true }).catch(function () {}); } catch (x) {} }

  var I = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></svg>',
    arr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.6"/></svg>'
  };
  var LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="9" width="30" height="30" rx="3.5" transform="rotate(45 24 24)" fill="#fff" stroke="#111" stroke-width="3"/><rect x="15.5" y="15.5" width="17" height="17" rx="2" transform="rotate(45 24 24)" fill="#ffd21a" stroke="#111" stroke-width="2"/></svg>';

  var slug = (location.search.match(/[?&]a=([^&]+)/) || [])[1]; slug = slug ? decodeURIComponent(slug) : '';
  var D = null, A = null, STAFF = [], TOPIC = '';

  Promise.all([
    fetch('data/site.json?v=' + Math.floor(Date.now() / 6e4)).then(function (r) { return r.json(); }).catch(function () { return {}; }),
    fetch(API + '/site').then(function (r) { return r.json(); }).catch(function () { return null; })
  ]).then(function (x) {
    var f = x[0] || {}, j = x[1];
    D = j && j.data ? defaults(j.data, f) : f; D.settings = D.settings || {};
    STAFF = j ? arr(j.staff) : [];
    A = STAFF.filter(function (s) { return s.slug === slug; })[0];
    if (!A) return notFound(j ? 'Сотрудник не найден' : 'Не удалось загрузить страницу');
    render(); hit('page', A.id);
  });

  function notFound(msg) {
    $('#app').innerHTML = '<div class="nf"><div><h1>' + e(msg) + '</h1><p>Посмотрите всех юристов и офисы на главной странице.</p><a class="btn y" href="./#offices">Все офисы ' + I.arr + '</a></div></div>';
    foot();
  }

  function office() { return arr((D.offices || {}).items).filter(function (o) { return o.city === A.city; })[0] || null; }

  function render() {
    var S = D.settings, first = String(A.name || '').split(/\s+/)[0], tel = dig(A.phone || S.phone), w = dig(A.phone || S.wa || S.phone), of = office();
    var hello = 'Здравствуйте, ' + first + '! Пишу с сайта ЮрЗаңКеңес, нужна консультация.';
    document.title = A.name + ' — ' + (A.title || 'автоюрист').toLowerCase() + (A.city ? ' в г. ' + A.city : '') + ' · ЮрЗаңКеңес';
    var md = $('meta[name="description"]'); if (md) md.setAttribute('content', A.name + ' — ' + (A.title || 'автоюрист') + ' ЮрЗаңКеңес' + (A.city ? ', ' + A.city : '') + '. Помощь при ДТП, страховые выплаты, независимая оценка, суд. Консультация бесплатно.');
    $('#hph').href = 'tel:+' + tel; $('#hph').textContent = A.phone || S.phone;
    $('#hwa').href = wa(w, hello); $('#mtel').href = 'tel:+' + tel; $('#mwa').href = wa(w, hello);
    [['#hph', 'call'], ['#mtel', 'call'], ['#hwa', 'wa'], ['#mwa', 'wa']].forEach(function (p) { var el = $(p[0]); el.dataset.hit = p[1]; el.dataset.a = A.id; });
    var bio = A.bio || (first + ' — ' + (A.title || 'автоюрист').toLowerCase() + ' компании ЮрЗаңКеңес' + (A.city ? ' в г. ' + A.city : '') + '. Помогаю после ДТП: подскажу, что делать, проведу независимую оценку ущерба, добьюсь полной страховой выплаты, а если нужно — представлю ваши интересы в суде. Первая консультация — бесплатно.');
    var h = '';
    h += '<section class="lh"><div class="wrap"><div class="port"><div class="ph">' + (img(A.photo) ? '<img src="' + e(img(A.photo)) + '" alt="' + e(A.name) + '">' : '<i>' + e(ini(A.name)) + '</i>') + '</div><span class="sg"></span>'
      + '<div class="bd">' + LOGO.replace('<svg', '<svg width="34" height="34"') + '<div><b>ЮрЗаңКеңес</b><small>' + e(S.rating ? S.rating + ' ★ · ' + (S.ratingCount || '') : 'автоюрист') + '</small></div></div></div>'
      + '<div><span class="tag"><i></i>Автоюрист' + (A.city ? ' · ' + e(A.city) : '') + '</span><h1>' + e(A.name) + '</h1>' + (A.title ? '<p class="role">' + e(A.title) + '</p>' : '')
      + '<p class="bio">' + e(bio) + '</p>'
      + '<div class="badge">Консультация бесплатно</div>'
      + '<div class="hbtns"><a class="btn y" target="_blank" rel="noopener" data-hit="wa" data-a="' + A.id + '" href="' + wa(w, hello) + '">' + I.wa + 'Написать в WhatsApp</a><a class="btn g" data-hit="call" data-a="' + A.id + '" href="tel:+' + tel + '">' + I.tel + e(A.phone || S.phone) + '</a></div>'
      + (of ? '<p class="addr">' + I.pin + '<span>Офис: ' + e(of.city) + ', ' + e(of.addr) + (of.gis ? '<a target="_blank" rel="noopener" href="' + e(of.gis) + '">Маршрут в 2ГИС →</a>' : '') + '</span></p>' : '')
      + '</div></div></section>';

    var sp = D.spec || {};
    if (sp.on !== false && arr(sp.items).length) h += '<section id="help"><div class="wrap"><div class="sh"><span class="kk">Услуги</span><h2>Чем <em>помогу</em></h2><p>Нажмите на услугу — откроется заявка на бесплатную консультацию.</p></div><div class="sgrid">' + arr(sp.items).map(function (x, i) {
      return '<button class="svc" type="button" data-topic="' + e(x.t) + '"><span class="n">0' + (i + 1) + '</span><h3>' + e(x.t) + '</h3><p>' + e(x.s) + '</p><span class="go">Бесплатная консультация ' + I.arr + '</span></button>';
    }).join('') + '</div></div></section>';

    var st = D.steps || {};
    if (st.on !== false && arr(st.items).length) h += '<section class="steps"><div class="wrap"><div class="sh"><span class="kk">' + e(st.kk) + '</span><h2>' + e(st.h2a) + (st.h2b ? ' <em>' + e(st.h2b) + '</em>' : '') + '</h2></div><div class="tgrid">' + arr(st.items).map(function (x) { return '<div class="tst"><h3>' + e(x.t) + '</h3><p>' + e(x.p) + '</p></div>'; }).join('') + '</div></div></section>';

    var rv = D.reviews || {};
    if (rv.on !== false && arr(rv.items).length) h += '<section><div class="wrap"><div class="rhead"><div><span class="kk">' + e(rv.kk) + '</span><h2>' + e(rv.h2a) + (rv.h2b ? ' <em>' + e(rv.h2b) + '</em>' : '') + '</h2></div>' + (S.rating ? '<div class="rate"><b>' + e(S.rating) + '</b><div><span class="s">★★★★★</span><small>' + e(S.ratingCount) + '</small></div></div>' : '') + '</div><div class="rgrid2">'
      + arr(rv.items).map(function (x) { return '<figure class="rv"><span class="s">★★★★★</span><q>' + e(x.q) + '</q><b>' + e(x.a) + '</b><small>' + e(x.src) + '</small></figure>'; }).join('') + '</div></div></section>';

    var topics = arr(sp.items).map(function (x) { return x.t; }).concat(['Другое']); TOPIC = topics[0];
    h += '<section class="lead dk" id="lead"><div class="wrap"><div class="lgrid"><div><span class="kk">Бесплатная консультация</span><h2>' + e(first) + ' <em>ответит лично</em></h2><p style="color:rgba(255,255,255,.7);margin-top:16px;font-size:17px">Опишите ситуацию — подскажу, что делать и на какую выплату можно рассчитывать. Бесплатно и конфиденциально.</p>'
      + '<ul class="lli">' + arr((D.form || {}).li).map(function (x) { return '<li>' + I.ok + e(x) + '</li>'; }).join('') + '</ul></div>'
      + '<form class="form" id="lf" novalidate><div id="fbody"><span class="fl">Что случилось</span><div class="chips" data-ch="topic">' + topics.map(function (t, i) { return '<button type="button" class="' + (i ? '' : 'on') + '" data-v="' + e(t) + '">' + e(t) + '</button>'; }).join('') + '</div>'
      + '<span class="fl">Коротко о ситуации</span><textarea class="inp" id="fm" maxlength="1500" placeholder="Например: ДТП вчера, виновник — другой водитель, страховая предлагает мало"></textarea>'
      + '<div class="two"><div><span class="fl">Имя</span><input class="inp" id="fn" autocomplete="name" maxlength="80" placeholder="Ваше имя"></div><div><span class="fl">Телефон</span><input class="inp" id="fp" type="tel" autocomplete="tel" maxlength="30" placeholder="+7"></div></div>'
      + '<input class="hp" id="fh" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="ferr" id="fe"></div><button class="btn y" type="submit">' + I.wa + 'Отправить заявку</button><p class="fnote">' + e(first) + ' получит заявку в WhatsApp и в личный кабинет.</p></div>'
      + '<div class="fok" id="fok"><i>' + I.ok + '</i><h3>Заявка отправлена</h3><p>' + e(first) + ' свяжется с вами в ближайшее время. Если откроется WhatsApp — просто нажмите «Отправить».</p></div></form></div></div></section>';

    var others = STAFF.filter(function (s) { return s.id !== A.id; });
    if (others.length) h += '<section><div class="wrap"><div class="sh"><span class="kk">Команда</span><h2>Другие <em>специалисты</em></h2></div><div class="others">' + others.map(function (s) {
      return '<a class="oc" href="lawyer.html?a=' + encodeURIComponent(s.slug) + '"><span class="a">' + (img(s.photo) ? '<img src="' + e(img(s.photo)) + '" alt="" loading="lazy">' : e(ini(s.name))) + '</span><span><b>' + e(s.name) + '</b><small>' + e(s.title || 'Автоюрист') + (s.city ? ' · ' + e(s.city) : '') + '</small></span></a>';
    }).join('') + '</div></div></section>';
    $('#app').innerHTML = h;
    foot();
  }

  function foot() {
    var S = (D && D.settings) || {};
    $('#foot').innerHTML = '<div class="wrap"><div class="fg"><div><a class="logo" href="./">' + LOGO + '<span><b>ЮрЗаңКеңес</b><small>автоюрист</small></span></a><p style="margin-top:16px;font-size:14px;max-width:340px">Помощь при ДТП, страховые выплаты, независимая оценка ущерба, суд и кузовной ремонт.</p></div>'
      + '<div class="fo">' + arr(((D || {}).offices || {}).items).map(function (o) { return '<div><b>' + e(o.city) + '</b><span>' + e(o.addr) + '</span></div>'; }).join('') + '</div></div>'
      + '<div class="fb"><span>© ' + new Date().getFullYear() + ' ЮрЗаңКеңес' + (S.hours ? ' · ' + e(S.hours) : '') + '</span><span>Сайт сделан в <a href="https://sitemakerkz.com/" target="_blank" rel="noopener">SiteMaker</a></span></div></div>';
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var hk = t.closest && t.closest('[data-hit]'); if (hk) hit(hk.dataset.hit, +hk.dataset.a || 0);
    var sv = t.closest && t.closest('[data-topic]');
    if (sv) { TOPIC = sv.dataset.topic; $$('[data-ch="topic"] button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === TOPIC); }); $('#lead').scrollIntoView({ behavior: 'smooth' }); return; }
    var ch = t.closest && t.closest('.chips button');
    if (ch) { TOPIC = ch.dataset.v; $$('button', ch.parentNode).forEach(function (b) { b.classList.toggle('on', b === ch); }); return; }
    if (t.closest && t.closest('#burger')) { $('#mnav').classList.toggle('on'); return; }
    if (t.closest && t.closest('#mnav a')) $('#mnav').classList.remove('on');
  });
  document.addEventListener('submit', function (ev) {
    if (!ev.target || ev.target.id !== 'lf' || !A) return; ev.preventDefault();
    var n = $('#fn').value.trim(), p = $('#fp').value.trim(), m = $('#fm').value.trim(), er = $('#fe');
    if (!n || dig(p).length < 11) { er.textContent = !n ? 'Напишите, пожалуйста, имя' : 'Проверьте номер телефона'; er.style.display = 'block'; return; }
    er.style.display = 'none';
    var first = String(A.name || '').split(/\s+/)[0];
    var L = { name: n, phone: p, topic: TOPIC, message: m, a: A.id, city: A.city || '', source: 'Страница: ' + A.name, hp: $('#fh').value };
    try { fetch(API + '/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(L), keepalive: true }).catch(function () {}); } catch (x) {}
    var txt = 'Здравствуйте, ' + first + '! Заявка с сайта ЮрЗаңКеңес:\n• Имя: ' + n + '\n• Телефон: ' + p + '\n• Вопрос: ' + TOPIC + (m ? '\n• Ситуация: ' + m : '');
    window.open(wa(A.phone || (D.settings.wa || D.settings.phone), txt), '_blank', 'noopener');
    $('#fbody').style.display = 'none'; $('#fok').style.display = 'block';
  });
})();
