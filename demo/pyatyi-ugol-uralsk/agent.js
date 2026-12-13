/* Персональный сайт риелтора «Пятый Угол»: данные берутся из админки (кабинет риелтора → «Мой сайт») */
(function () {
  'use strict';
  var API = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (function () { try { return localStorage.getItem('pu_api'); } catch (e) { return null; } })()) || 'https://pu-api.pyatyi-ugol.workers.dev';
  var AG = 'агентство недвижимости «Пятый Угол»';
  var ICON = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.5-.5-1-1.1-1.3-1.7-.1-.2 0-.4.1-.5l.4-.5.3-.4v-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3c-.3.3-1 1-1 2.3s1 2.7 1.1 2.9c.1.2 2 3 4.8 4.2 1.8.8 2.5.8 3.4.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3z"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>'
  };
  var DEF_STEPS = [
    ['Знакомство', 'Созваниваемся или встречаемся в офисе: обсуждаем задачу, бюджет, район и сроки.'],
    ['Подбор', 'Подбираю варианты под ваш запрос и присылаю фото и видео — смотрите не выходя из дома.'],
    ['Показы', 'Едем только на те объекты, которые вам действительно понравились.'],
    ['Проверка документов', 'Проверяю юридическую чистоту объекта до задатка.'],
    ['Сделка и ключи', 'Торг, задаток, ипотека, нотариус — сопровождаю до передачи ключей.']
  ];
  var CATL = { '1': '1-комнатная', '2': '2-комнатная', '3': '3-комнатная', '4': '4+ комнатная', house: 'Дом', comm: 'Коммерция', land: 'Участок' };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function waN(p) { var d = String(p || '').replace(/\D/g, ''); if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); if (d.length === 10) d = '7' + d; return d.length >= 11 ? d : ''; }
  function telFmt(d) { return d ? '+' + d.replace(/^(\d)(\d{3})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5') : ''; }
  function fm(p) { return p ? Number(p).toLocaleString('ru-RU') + ' ₸' : 'Цена по запросу'; }
  function iu(p, z) { return p.k ? API + '/img/' + p.k + '-' + z : (p[z] || p.s || ''); }
  function agPh(k) { k = k || ''; if (/^[a-z]\/\d+\/[a-z0-9]+$/.test(k)) return API + '/img/' + k + '-s'; if (/^i\/[\w-]+\.webp$/.test(k)) return k; return ''; }
  function ini(n) { return e(String(n || '?').trim().charAt(0).toUpperCase()); }
  function site(a) { var s = a.site; if (typeof s === 'string') { try { s = JSON.parse(s); } catch (x) { s = {}; } } return s && typeof s === 'object' ? s : {}; }
  function hit(k, a, l) { try { fetch(API + '/hit', { method: 'POST', body: JSON.stringify({ k: k, a: a || 0, l: l || 0 }), keepalive: true }).catch(function () {}); } catch (x) {} }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('on'); }, 2400); }
  function slugFromUrl() { var q = new URLSearchParams(location.search); return q.get('a') || q.get('id') || (location.hash || '').replace(/^#/, ''); }

  function fail(msg) {
    $('#app').innerHTML = '<div class="load"><div><b style="display:block;color:var(--ink);font-size:20px;margin-bottom:8px">' + e(msg) + '</b>Посмотрите всех специалистов агентства на главной странице.<br><br><a class="btn" href="./#team">Все риелторы «Пятого Угла»</a></div></div>';
  }

  var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 10000);
  fetch(API + '/site', ctl ? { signal: ctl.signal } : {}).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    clearTimeout(tm);
    var slug = slugFromUrl(), list = d.agents || [];
    var a = list.filter(function (x) { return x.slug === slug; })[0];
    if (!a) { fail(slug ? 'Риелтор не найден' : 'Выберите риелтора'); return; }
    render(a, list, d.listings || [], d.settings || {});
  }).catch(function () { clearTimeout(tm); fail('Не удалось загрузить страницу. Проверьте интернет и обновите.'); });

  function render(a, all, listings, S) {
    var s = site(a), parts = String(a.name).trim().split(/\s+/), first = parts[0], rest = parts.slice(1).join(' ');
    var wa = waN(a.phone), agencyWa = waN(S.wa) || '77754979223', waTo = wa || agencyWa, photo = agPh(a.photo);
    var ig = String(a.ig || '').replace(/[^\w.]/g, '');
    var role = a.title || 'Риелтор';
    var objs = listings.filter(function (l) { return l.agent_id === a.id; });
    var steps = (s.steps && s.steps.length) ? s.steps : DEF_STEPS;
    var prices = (s.prices && s.prices.length) ? s.prices : (Array.isArray(S.services) ? S.services : []).map(function (p) { return [p[0], p[1], 'по договорённости']; });
    var reviews = s.reviews || [];
    var about = a.bio || ('Риелтор агентства недвижимости «Пятый Угол» в Уральске. Помогаю купить и продать квартиру или дом: подбор, показы, проверка документов, ипотека и сопровождение сделки до получения ключей.');
    var waLink = function (t) { return 'https://wa.me/' + waTo + '?text=' + encodeURIComponent(t); };
    var hello = 'Здравствуйте' + (wa ? ', ' + first : '') + '! Пишу с вашего сайта «Пятый Угол».';
    var mono = photo ? '<img src="' + e(photo) + '" alt="' + e(a.name) + '">' : ini(a.name);
    document.title = a.name + ' — ' + role.toLowerCase() + ' в Уральске · Пятый Угол';
    var facts = [objs.length ? [objs.length, 'объектов на сайте'] : null, s.exp ? [s.exp, 'опыт'] : null, s.deals ? [s.deals, 'сделок'] : null, [steps.length, 'шагов до ключей'], ['5.0 ★', 'агентство в 2ГИС']].filter(Boolean).slice(0, 3);
    var others = all.filter(function (x) { return x.id !== a.id; });
    var addr = S.addr || 'Уральск, пр. Нурсултана Назарбаева, 196/2', hours = S.hours || 'Ежедневно 09:00–20:00';

    var h = '';
    h += '<header class="top"><div class="w"><a class="me" href="#"><span class="mono">' + mono + '</span><span><b>' + e(a.name) + '</b><small>' + e(role) + ' · Пятый Угол</small></span></a>' +
      '<nav class="nav"><a href="#about">Обо мне</a><a href="#how">Как работаю</a><a href="#price">Стоимость</a>' + (reviews.length ? '<a href="#reviews">Отзывы</a>' : '') + '<a href="#objects">Объекты</a><a href="#contact">Контакты</a></nav>' +
      '<a class="btn wa sm" data-wa="top" href="' + waLink(hello) + '" target="_blank" rel="noopener">' + ICON.wa + 'WhatsApp</a></div></header>';
    h += '<section class="hero"><div class="w"><div><p class="eye">' + e(role) + ' · Уральск</p><h1>' + e(first) + (rest ? '<i>' + e(rest) + '</i>' : '') + '</h1>' +
      '<p class="spec">' + e(s.spec || 'Покупка и продажа недвижимости в Уральске — от подбора до ключей.') + '</p>' +
      (s.quote ? '<p class="quote">«' + e(s.quote) + '»</p>' : '') +
      '<div class="acts"><a class="btn wa" data-wa="hero" href="' + waLink(hello) + '" target="_blank" rel="noopener">' + ICON.wa + 'Написать</a>' +
      (wa ? '<a class="btn gl" href="tel:+' + wa + '" data-call="1">' + ICON.tel + 'Позвонить</a>' : '') +
      (ig ? '<a class="btn gl" href="https://instagram.com/' + ig + '" target="_blank" rel="noopener">' + ICON.ig + 'Instagram</a>' : '') + '</div>' +
      '<div class="facts" style="grid-template-columns:repeat(' + facts.length + ',1fr)">' + facts.map(function (f) { return '<div><b>' + e(f[0]) + '</b><span>' + f[1] + '</span></div>'; }).join('') + '</div></div>' +
      '<div class="port"><div class="a">' + (photo ? '<img src="' + e(photo) + '" alt="' + e(a.name) + ' — ' + e(role) + '">' : '<span class="big">' + ini(a.name) + '</span>') + '</div>' +
      '<a class="badge" href="./"><i>5</i><span><b>Пятый Угол</b><small>агентство недвижимости · 5.0 ★</small></span></a></div></div></section>';
    h += '<section id="about"><div class="w about"><div><p class="eye">Обо мне</p><h2 class="h2">' + e(first) + ' — <em>ваш риелтор</em> в Уральске</h2></div>' +
      '<div><p class="big rv">' + e(about) + '</p><div class="chips">' + [s.area ? '📍 ' + s.area : '📍 Уральск', 'Ипотека', 'Проверка документов', 'Сопровождение сделки'].map(function (c) { return '<span>' + e(c) + '</span>'; }).join('') + '</div></div></div></section>';
    h += '<section id="how" class="soft"><div class="w"><div class="sh"><div><p class="eye">Как я работаю</p><h2 class="h2">От первого звонка <em>до ключей</em></h2></div><p class="lead" style="max-width:380px">Понятные шаги — вы всегда знаете, что происходит с вашей сделкой.</p></div>' +
      '<div class="steps">' + steps.map(function (x, i) { return '<div class="st rv"><span class="n">' + (i + 1) + '</span><h3>' + e(x[0]) + '</h3><p>' + e(x[1]) + '</p></div>'; }).join('') + '</div></div></section>';
    if (prices.length) h += '<section id="price" class="dark pr"><div class="w"><div class="sh"><div><p class="eye">Стоимость</p><h2 class="h2">Сколько стоят <em>мои услуги</em></h2></div><p class="lead" style="max-width:380px">Без скрытых платежей — условия обсуждаем до начала работы.</p></div>' +
      prices.map(function (p, i) { return '<div class="row"><span class="n">' + String(i + 1).padStart(2, '0') + '</span><div><b>' + e(p[0]) + '</b>' + (p[1] ? '<small>' + e(p[1]) + '</small>' : '') + '</div><span class="p">' + e(p[2] || 'по договорённости') + '</span></div>'; }).join('') +
      '<div class="pnote"><p>Точная стоимость зависит от объекта и задачи. Напишите — посчитаю для вашего случая бесплатно.</p><a class="btn y" data-wa="price" href="' + waLink('Здравствуйте' + (wa ? ', ' + first : '') + '! Подскажите стоимость ваших услуг для моей задачи.') + '" target="_blank" rel="noopener">Узнать стоимость</a></div></div></section>';
    if (reviews.length) h += '<section id="reviews"><div class="w"><div class="sh"><div><p class="eye">Отзывы</p><h2 class="h2">Что говорят <em>клиенты</em></h2></div></div><div class="rvw">' +
      reviews.map(function (r) { return '<figure class="rt rv"><div class="stars">★★★★★</div><p>' + e(r[1]) + '</p><b>' + e(r[0] || 'Клиент') + '</b></figure>'; }).join('') + '</div></div></section>';
    h += '<section id="objects"' + (reviews.length ? ' class="soft"' : '') + '><div class="w"><div class="sh"><div><p class="eye">Объекты</p><h2 class="h2">' + (objs.length ? 'Мои объекты <em>в продаже</em>' : 'Объекты') + '</h2></div><a class="btn ln" href="./#objects">Все объекты агентства</a></div>' +
      (objs.length ? '<div class="grid" id="grid"></div>' + (objs.length > 9 ? '<div class="more"><button class="btn ln" id="moreO" type="button">Показать все · ' + objs.length + '</button></div>' : '')
        : '<div class="empty"><b>Сейчас объектов на сайте нет</b>Напишите мне — подберу варианты под ваш запрос, в том числе те, которых ещё нет на сайте.<br><br><a class="btn wa sm" data-wa="empty" href="' + waLink(hello + ' Помогите подобрать недвижимость.') + '" target="_blank" rel="noopener">' + ICON.wa + 'Подобрать вариант</a></div>') + '</div></section>';
    h += '<section id="contact"><div class="w cont"><div><p class="eye">Контакты</p><h2 class="h2">Свяжитесь <em>со мной</em></h2><p class="lead">Опишите задачу — отвечу в WhatsApp и пришлю подходящие варианты.</p><div class="info" style="margin-top:22px">' +
      (wa ? '<div><small>Телефон</small><a href="tel:+' + wa + '" data-call="1">' + telFmt(wa) + '</a></div><div><small>WhatsApp</small><a data-wa="info" href="' + waLink(hello) + '" target="_blank" rel="noopener">Написать</a></div>' : '<div><small>WhatsApp</small><a data-wa="info" href="' + waLink(hello) + '" target="_blank" rel="noopener">Написать в агентство</a></div>') +
      (ig ? '<div><small>Instagram</small><a href="https://instagram.com/' + ig + '" target="_blank" rel="noopener">@' + e(ig) + '</a></div>' : '') +
      '<div><small>Офис</small><span>' + e(addr) + '<br>' + e(hours) + '</span></div></div></div>' +
      '<form class="form" id="lead"><h3>Оставить заявку</h3><input name="name" placeholder="Ваше имя" required><input name="phone" placeholder="Телефон" inputmode="tel" required>' +
      '<select name="goal" class="full"><option>Купить квартиру</option><option>Продать квартиру</option><option>Купить дом</option><option>Купить в ипотеку</option><option>Коммерческая недвижимость</option><option>Консультация</option></select>' +
      '<input name="budget" class="full" placeholder="Бюджет (необязательно)"><textarea name="need" placeholder="Район, комнаты, сроки"></textarea><button class="btn wa" type="submit">' + ICON.wa + 'Отправить в WhatsApp</button></form></div></section>';
    if (others.length) h += '<section class="soft" style="padding:60px 0"><div class="w"><p class="eye">Команда «Пятого Угла»</p><h2 class="h2" style="margin-bottom:24px">Другие <em>специалисты</em></h2><div class="others">' +
      others.map(function (o) { var p = agPh(o.photo); return '<a href="agent.html?a=' + encodeURIComponent(o.slug) + '"><span class="mono">' + (p ? '<img src="' + e(p) + '" alt="" loading="lazy">' : ini(o.name)) + '</span>' + e(o.name) + '</a>'; }).join('') + '</div></div></section>';
    h += '<footer><div class="w"><div><span class="fname">' + e(a.name) + '</span><p style="margin-top:10px;max-width:360px">' + e(role) + ' агентства <a href="./">«Пятый Угол»</a>, Уральск.</p></div>' +
      '<div><h4>Офис агентства</h4><p>' + e(addr) + '<br>' + e(hours) + '</p></div><div><h4>Агентство</h4><p><a href="./">Главная</a><br><a href="./#objects">Все объекты</a><br><a href="./#team">Все специалисты</a></p></div>' +
      '<div class="bt"><span>© 2026 Пятый Угол · Уральск</span><span>Сайт сделан в <a href="https://sitemakerkz.com/" target="_blank" rel="noopener">SiteMaker</a></span></div></div></footer>';
    h += '<div class="mbar">' + (wa ? '<a class="btn" href="tel:+' + wa + '" data-call="1">' + ICON.tel + 'Позвонить</a>' : '') + '<a class="btn wa" data-wa="bar" href="' + waLink(hello) + '" target="_blank" rel="noopener">' + ICON.wa + 'WhatsApp</a></div>';
    $('#app').innerHTML = h;

    /* объекты */
    var M = objs.map(function (l) { return { l: l, ph: (l.photos || []).map(function (p) { return { s: iu(p, 's'), b: iu(p, 'b'), t: iu(p, 't') }; }) }; });
    function card(x, i) {
      var l = x.l, fl = l.floor ? (l.floor.indexOf('из') >= 0 ? 'этаж ' + l.floor : l.floor) : '';
      return '<button class="obj rv in" type="button" data-o="' + i + '"' + (i >= 9 ? ' hidden' : '') + '><div class="im">' + (x.ph.length ? '<img src="' + e(x.ph[0].s) + '" alt="' + e(l.title) + '" loading="lazy"><span class="pc">📷 ' + x.ph.length + '</span>' : '') + '</div>' +
        '<div class="bd"><span class="op">' + fm(l.price) + '</span><h3>' + e(l.title) + '</h3><span class="oa">' + e(l.addr) + '</span><div class="tg">' + (l.area ? '<span>' + e(l.area) + ' м²</span>' : '') + (fl ? '<span>' + e(fl) + '</span>' : '') + (l.year ? '<span>' + e(l.year) + ' г.</span>' : '') + '</div></div></button>';
    }
    var g = $('#grid'); if (g) { g.innerHTML = M.map(card).join(''); g.onclick = function (ev) { var b = ev.target.closest('[data-o]'); if (b) openObj(+b.dataset.o); }; }
    var mo = $('#moreO'); if (mo) mo.onclick = function () { $$('#grid [hidden]').forEach(function (x) { x.hidden = false; }); mo.parentNode.remove(); };

    var md = $('#md');
    function openObj(i) {
      var x = M[i]; if (!x) return; var l = x.l, P = x.ph, k = 0; hit('obj', a.id, l.id);
      var t = []; if (l.area) t.push(['Площадь', l.area + ' м²']); if (l.kit) t.push(['Кухня', l.kit + ' м²']); if (l.floor) t.push([l.floor.indexOf('из') >= 0 ? 'Этаж' : 'Расположение', l.floor]); if (l.year) t.push(['Год постройки', l.year]); if (l.walls) t.push(['Стены', l.walls]); if (CATL[l.cat]) t.push(['Тип', CATL[l.cat]]);
      md.innerHTML = '<div class="mb' + (P.length ? '' : ' np') + '"><button class="mx" type="button" aria-label="Закрыть">×</button>' +
        (P.length ? '<div class="gal"><div class="gm"><img alt="' + e(l.title) + '">' + (P.length > 1 ? '<button class="gp" type="button" aria-label="Назад">‹</button><button class="gn" type="button" aria-label="Вперёд">›</button>' : '') + '<span class="gc"></span></div>' +
          (P.length > 1 ? '<div class="gt">' + P.map(function (p, j) { return '<button type="button" data-i="' + j + '"><img src="' + e(p.t || p.s) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '') + '</div>' : '') +
        '<div class="mc"><span class="op">' + fm(l.price) + '</span><h3>' + e(l.title) + '</h3><p class="oa">' + e(l.addr) + '</p><div class="mt">' + t.map(function (y) { return '<div><small>' + y[0] + '</small><b>' + e(y[1]) + '</b></div>'; }).join('') + '</div>' +
        (l.notes ? '<p class="mn">' + e(l.notes) + '</p>' : '') + '<a class="btn wa" data-wa="obj" data-l="' + l.id + '" target="_blank" rel="noopener" href="' + waLink('Здравствуйте' + (wa ? ', ' + first : '') + '! Хочу посмотреть объект: ' + l.title + ', ' + l.addr + (l.price ? ', ' + fm(l.price) : '') + '. Пишу с сайта «Пятый Угол».') + '">' + ICON.wa + 'Записаться на показ</a>' +
        (wa ? '<a class="btn ln" href="tel:+' + wa + '" data-call="1">' + ICON.tel + 'Позвонить</a>' : '') + '</div></div>';
      md.classList.add('on'); document.body.style.overflow = 'hidden';
      if (P.length) {
        var gi = $('.gm img', md), gc = $('.gc', md), th = $$('.gt button', md);
        var go = function (j) { k = (j + P.length) % P.length; gi.src = P[k].b; gc.textContent = (k + 1) + ' / ' + P.length; th.forEach(function (b, n) { b.classList.toggle('on', n === k); }); if (th[k]) th[k].scrollIntoView({ block: 'nearest', inline: 'center' }); };
        go(0); md._go = function (d) { go(k + d); };
        var gp = $('.gp', md), gn = $('.gn', md); if (gp) { gp.onclick = function () { go(k - 1); }; gn.onclick = function () { go(k + 1); }; }
        th.forEach(function (b) { b.onclick = function () { go(+b.dataset.i); }; });
        var sx = null, gm = $('.gm', md);
        gm.addEventListener('touchstart', function (ev) { sx = ev.touches[0].clientX; }, { passive: true });
        gm.addEventListener('touchend', function (ev) { if (sx === null) return; var dx = ev.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(k + (dx < 0 ? 1 : -1)); sx = null; });
      }
      $('.mx', md).onclick = closeObj;
    }
    function closeObj() { md.classList.remove('on'); md._go = null; document.body.style.overflow = ''; }
    md.addEventListener('click', function (ev) { if (ev.target === md) closeObj(); });
    addEventListener('keydown', function (ev) { if (!md.classList.contains('on')) return; if (ev.key === 'Escape') closeObj(); if (md._go && ev.key === 'ArrowLeft') md._go(-1); if (md._go && ev.key === 'ArrowRight') md._go(1); });

    /* заявка */
    $('#lead').onsubmit = function (ev) {
      ev.preventDefault(); var f = ev.target, v = function (n) { return (f.elements[n].value || '').trim(); };
      var t = 'Здравствуйте' + (wa ? ', ' + first : '') + '! Заявка с сайта «Пятый Угол»:\n• Имя: ' + v('name') + '\n• Телефон: ' + v('phone') + '\n• Задача: ' + v('goal') + (v('budget') ? '\n• Бюджет: ' + v('budget') : '') + (v('need') ? '\n• Пожелания: ' + v('need') : '');
      hit('wa', a.id); toast('Открываем WhatsApp…'); window.open('https://wa.me/' + waTo + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
    };
    /* счётчики */
    document.addEventListener('click', function (ev) {
      var w = ev.target.closest('[data-wa]'); if (w && w.tagName === 'A') { hit('wa', a.id, +(w.dataset.l || 0)); return; }
      var c = ev.target.closest('[data-call]'); if (c) hit('call', a.id);
    }, true);
    hit('agent', a.id);
  }
})();
