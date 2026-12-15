/* Мини-сайт сотрудника АН Rayony 07: создаётся автоматически для каждого сотрудника, наполняется в кабинете → «Мой сайт» */
(function () {
  'use strict';
  var API = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (function () { try { return localStorage.getItem('r7_api'); } catch (e) { return null; } })()) || 'https://r7-api.rayony07.workers.dev';
  var DEF = window.R7_DEF || {};
  var SM = { wa: '77476128411', phone: '8 747 612 84 11' };
  var ICON = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.5-.5-1-1.1-1.3-1.7-.1-.2 0-.4.1-.5l.4-.5.3-.4v-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3c-.3.3-1 1-1 2.3s1 2.7 1.1 2.9c.1.2 2 3 4.8 4.2 1.8.8 2.5.8 3.4.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3z"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
  };
  var DEF_STEPS = [
    ['Знакомство', 'Созваниваемся или встречаемся в офисе: обсуждаем задачу, бюджет, район и сроки.'],
    ['Подбор', 'Подбираю варианты под ваш запрос и присылаю фото и видео — смотрите, не выходя из дома.'],
    ['Показы', 'Едем только на те объекты, которые вам действительно понравились.'],
    ['Проверка документов', 'Проверяю юридическую чистоту объекта до задатка.'],
    ['Сделка и ключи', 'Торг, задаток, ипотека, нотариус — сопровождаю до передачи ключей.']
  ];
  /* тексты мини-сайта по должности: показываются, пока сотрудник не заполнил свои */
  var RK = {
    head: {
      spec: 'Руковожу агентством недвижимости «Rayony 07» в Уральске: отвечаю за команду, сделки и качество работы.',
      about: 'Руководитель агентства недвижимости «Rayony 07» в Уральске. Ко мне можно обратиться по продаже недвижимости, сложным сделкам и вопросам к работе агентства: подберу специалиста под вашу задачу и проконтролирую сделку.',
      h: 'возглавляет <em>агентство</em>', how: 'Как мы работаем', howh: 'Порядок <em>в каждой сделке</em>',
      steps: [['Обращение', 'Вы пишете или звоните, рассказываете, что нужно продать, купить или сдать.'], ['Специалист', 'Назначаю специалиста, который подходит под ваш район и тип недвижимости.'], ['План', 'Согласовываем цену, сроки и условия до начала работы.'], ['Контроль', 'Слежу за ходом сделки и на связи, если появились вопросы.'], ['Сделка', 'Документы, расчёт и передача ключей — вместе со специалистом агентства.']]
    },
    deputy: {
      spec: 'Помогаю клиентам и команде агентства «Rayony 07»: организация сделок, документы, вопросы по работе агентства.',
      about: 'Заместитель руководителя агентства недвижимости «Rayony 07» в Уральске. Подскажу, к какому специалисту обратиться, помогу с организацией сделки и отвечу на вопросы по работе агентства.',
      h: 'заместитель <em>руководителя</em>', how: 'Чем помогу', howh: 'От вопроса <em>до решения</em>',
      steps: [['Вопрос', 'Вы описываете задачу в WhatsApp или по телефону.'], ['Специалист', 'Подключаю сотрудника, который ведёт нужный район или тип недвижимости.'], ['Организация', 'Согласовываем показы, встречи и документы.'], ['Сопровождение', 'Остаюсь на связи до завершения сделки.']]
    },
    rop: {
      spec: 'Руковожу отделом продаж «Rayony 07»: помогаю продать и купить недвижимость в Уральске и веду сделки вместе с командой.',
      about: 'Руководитель отдела продаж агентства недвижимости «Rayony 07» в Уральске. Помогаю с оценкой, продажей и покупкой недвижимости, подбираю менеджера под задачу и контролирую сделку до получения ключей.',
      h: 'руководит <em>отделом продаж</em>'
    },
    media: {
      eye: 'Съёмка недвижимости · Уральск',
      spec: 'Снимаю видео-обзоры и фото недвижимости для агентства «Rayony 07» в Уральске.',
      about: 'Мобилограф агентства недвижимости «Rayony 07». Снимаю видео-обзоры и фото квартир, домов и коммерческих помещений, чтобы покупатель мог рассмотреть объект ещё до показа.',
      h: 'мобилограф <em>агентства</em>', how: 'Как проходит съёмка', howh: 'От заявки <em>до готового ролика</em>', howp: 'Понятные шаги — от договорённости о времени до публикации.',
      chips: ['Видео-обзоры', 'Фото объектов', 'Съёмка на месте'], hello: ' Пишу по поводу съёмки недвижимости.',
      fact: 'шага съёмки', lead: 'Опишите объект — отвечу в WhatsApp, и договоримся о времени съёмки.',
      goals: ['Видео-обзор объекта', 'Фото объекта', 'Видео и фото', 'Другой вопрос'], bud: 'Адрес объекта (необязательно)', budK: 'Адрес', need: 'Тип объекта, площадь, удобное время',
      steps: [['Заявка', 'Вы пишете, какой объект нужно снять и где он находится.'], ['Время', 'Договариваемся о дне съёмки, чтобы в помещении был хороший свет.'], ['Съёмка', 'Снимаю комнаты, вид из окон, двор и важные детали.'], ['Монтаж', 'Собираю видео-обзор и передаю его специалисту агентства.']]
    }
  };
  function roleKind(r) { r = String(r || '').toLowerCase(); return /мобилограф|фотограф|видеограф|оператор/.test(r) ? 'media' : /заместитель/.test(r) ? 'deputy' : /отдела? продаж|\bроп\b/.test(r) ? 'rop' : /основатель|руководитель агентства|^руководитель$|директор/.test(r) ? 'head' : ''; }
  var KIND = { flat: 'Квартира', house: 'Дом', commercial: 'Коммерция', land: 'Участок', business: 'Бизнес' };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function waN(p) { var d = String(p || '').replace(/\D/g, ''); if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); if (d.length === 10) d = '7' + d; return d.length >= 11 ? d : ''; }
  function telFmt(d) { return d ? '+' + d.replace(/^(\d)(\d{3})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5') : ''; }
  function nf(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function fm(o) { if (!o.price) return 'Цена по запросу'; return nf(o.price) + ' ₸' + (o.deal === 'rent' ? (o.rent_period === 'day' ? ' / сутки' : ' / мес') : ''); }
  function num(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }
  function pu(k) { return k ? API + '/p/' + k : ''; }
  function ini(n) { return e(String(n || '?').trim().charAt(0).toUpperCase()); }
  function hit(k, a) { try { fetch(API + '/hit', { method: 'POST', body: JSON.stringify({ k: k, a: a || '' }), keepalive: true }).catch(function () {}); } catch (x) {} }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('on'); }, 2400); }
  function slugFromUrl() { var q = new URLSearchParams(location.search); return q.get('a') || q.get('id') || (location.hash || '').replace(/^#/, ''); }
  function otitle(o) {
    var p = [];
    if (o.kind === 'flat') p.push(o.rooms ? o.rooms + '-комнатная квартира' : 'Квартира');
    else if (o.kind === 'house') p.push(o.title || (o.rooms ? o.rooms + '-комнатный дом' : 'Дом'));
    else p.push(o.title || KIND[o.kind] || 'Объект');
    if (o.area) p.push(num(o.area) + ' м²');
    return p.join(' · ');
  }
  function oaddr(o) { return ['Уральск', o.complex ? 'ЖК ' + o.complex : '', o.district, o.address].filter(Boolean).join(', '); }

  function fail(msg) {
    $('#app').innerHTML = '<div class="load"><div><b style="display:block;color:var(--ink);font-size:20px;margin-bottom:8px">' + e(msg) + '</b>Посмотрите всех специалистов агентства на сайте.<br><br><a class="btn" href="./#/agency">Специалисты АН Rayony 07</a></div></div>';
  }

  var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
  fetch(API + '/objects', ctl ? { signal: ctl.signal } : {}).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    clearTimeout(tm);
    var C = {}, k; for (k in DEF) C[k] = DEF[k]; var c = d.content || {}; for (k in c) C[k] = c[k];
    var team = (c.team && c.team.length) ? c.team : (DEF.team || []);
    var slug = slugFromUrl();
    var a = team.filter(function (x) { return x.id === slug; })[0];
    if (!a) { fail(slug ? 'Специалист не найден' : 'Выберите специалиста'); return; }
    if (a.site && a.site.off) { fail('Страница временно недоступна'); return; }
    render(a, team, d.items || [], C);
  }).catch(function () { clearTimeout(tm); fail('Не удалось загрузить страницу. Проверьте интернет и обновите.'); });

  function render(a, all, items, S) {
    var s = a.site || {}, parts = String(a.name).trim().split(/\s+/), first = parts[0], rest = parts.slice(1).join(' ');
    var wa = waN(a.wa || a.phone), tel = waN(a.phone || a.wa), agencyWa = waN(S.wa || S.phone), waTo = wa || agencyWa, photo = pu(a.photo);
    var ig = String(a.insta || '').replace(/[^\w.]/g, '');
    var role = a.role || 'Риелтор';
    var objs = items.filter(function (o) { return o.agent === a.id; });
    var R = RK[roleKind(role)] || {};
    var steps = (s.steps && s.steps.length) ? s.steps : (R.steps || DEF_STEPS);
    var prices = s.prices || [];
    var reviews = (s.reviews || []).filter(function (r) { return r[0] && r[1]; });
    var about = a.about || R.about || ('Специалист агентства недвижимости «Rayony 07» в Уральске. Помогаю купить, продать и арендовать недвижимость: подбор, показы, проверка документов, ипотека и сопровождение сделки до получения ключей.');
    var waLink = function (t) { return 'https://wa.me/' + waTo + '?text=' + encodeURIComponent(t); };
    var hello = 'Здравствуйте' + (wa ? ', ' + first : '') + '! Пишу с вашего сайта АН Rayony 07.' + (R.hello || '');
    var mono = photo ? '<img src="' + e(photo) + '" alt="' + e(a.name) + '">' : ini(a.name);
    document.title = a.name + ' — ' + role.toLowerCase() + ' в Уральске · АН Rayony 07';
    var dm = $('meta[name=description]'); if (dm) dm.setAttribute('content', a.name + ' — ' + role.toLowerCase() + ' агентства недвижимости «Rayony 07» в Уральске. ' + (objs.length ? objs.length + ' объектов, ' : '') + 'связь в WhatsApp.');
    var facts = [objs.length ? [objs.length, 'объектов на сайте'] : null, s.exp ? [s.exp, 'опыт'] : null, s.deals ? [s.deals, 'сделок'] : null, [(S.rating || '5.0') + ' ★', 'агентство в 2ГИС'], [steps.length, R.fact || (steps.length > 4 ? 'шагов до ключей' : 'шага до результата')]].filter(Boolean).slice(0, 3);
    var others = all.filter(function (x) { return x.id !== a.id && !(x.site && x.site.off); });
    var addr = S.address || 'Уральск, ул. Женис, 21, каб. 6', hours = S.hours || '';
    var chips = (s.area ? s.area.split(/[,;]+/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 6).map(function (x) { return '📍 ' + x; }) : ['📍 Уральск']).concat(R.chips || ['Ипотека', 'Проверка документов', 'Сопровождение сделки']);

    var h = '';
    h += '<header class="top"><div class="w"><a class="me" href="#"><span class="mono">' + mono + '</span><span><b>' + e(a.name) + '</b><small>' + e(role) + ' · АН Rayony 07</small></span></a>' +
      '<nav class="nav"><a href="#about">Обо мне</a><a href="#how">Как работаю</a>' + (prices.length ? '<a href="#price">Услуги</a>' : '') + (reviews.length ? '<a href="#reviews">Отзывы</a>' : '') + (objs.length || !R.goals ? '<a href="#objects">Объекты</a>' : '') + '<a href="#contact">Контакты</a></nav>' +
      '<a class="btn wa sm" data-wa="top" href="' + waLink(hello) + '" target="_blank" rel="noopener">' + ICON.wa + 'WhatsApp</a></div></header>';
    h += '<section class="hero"><div class="w"><div><p class="eye">' + e(R.eye || role + ' · Уральск') + '</p><h1>' + e(first) + (rest ? '<i>' + e(rest) + '</i>' : '') + '</h1>' +
      '<p class="spec">' + e(s.spec || R.spec || 'Покупка, продажа и аренда недвижимости в Уральске — от подбора до ключей.') + '</p>' +
      (s.quote ? '<p class="quote">«' + e(s.quote) + '»</p>' : '') +
      '<div class="acts"><a class="btn wa" data-wa="hero" href="' + waLink(hello) + '" target="_blank" rel="noopener">' + ICON.wa + 'Написать</a>' +
      (tel ? '<a class="btn gl" href="tel:+' + tel + '" data-call="1">' + ICON.tel + 'Позвонить</a>' : '') +
      (ig ? '<a class="btn gl" href="https://instagram.com/' + ig + '" target="_blank" rel="noopener">' + ICON.ig + 'Instagram</a>' : '') + '</div>' +
      '<div class="facts" style="grid-template-columns:repeat(' + facts.length + ',1fr)">' + facts.map(function (f) { return '<div><b>' + e(f[0]) + '</b><span>' + f[1] + '</span></div>'; }).join('') + '</div></div>' +
      '<div class="port"><div class="a">' + (photo ? '<img src="' + e(photo) + '" alt="' + e(a.name) + ' — ' + e(role) + '">' : '<span class="big">' + ini(a.name) + '</span>') + '</div>' +
      '<a class="badge" href="./"><i><img src="logo-mark.png" alt=""></i><span><b>АН Rayony 07</b><small>агентство недвижимости · ' + e(S.rating || '5.0') + ' ★</small></span></a></div></div></section>';
    h += '<section id="about"><div class="w about"><div><p class="eye">Обо мне</p><h2 class="h2">' + e(first) + ' — ' + (R.h || '<em>ваш специалист</em> в Уральске') + '</h2></div>' +
      '<div><p class="big rv">' + e(about) + '</p><div class="chips">' + chips.map(function (x) { return '<span>' + e(x) + '</span>'; }).join('') + '</div></div></div></section>';
    h += '<section id="how" class="soft"><div class="w"><div class="sh"><div><p class="eye">' + (R.how || 'Как я работаю') + '</p><h2 class="h2">' + (R.howh || 'От первого звонка <em>до ключей</em>') + '</h2></div><p class="lead" style="max-width:380px">' + (R.howp || 'Понятные шаги — вы всегда знаете, что происходит с вашей сделкой.') + '</p></div>' +
      '<div class="steps">' + steps.map(function (x, i) { return '<div class="st rv"><span class="n">' + (i + 1) + '</span><h3>' + e(x[0]) + '</h3><p>' + e(x[1]) + '</p></div>'; }).join('') + '</div></div></section>';
    if (prices.length) h += '<section id="price" class="dark pr"><div class="w"><div class="sh"><div><p class="eye">Услуги</p><h2 class="h2">Чем я помогу <em>и сколько стоит</em></h2></div><p class="lead" style="max-width:380px">Без скрытых платежей — условия обсуждаем до начала работы.</p></div>' +
      prices.map(function (p, i) { return '<div class="row"><span class="n">' + String(i + 1).padStart(2, '0') + '</span><div><b>' + e(p[0]) + '</b>' + (p[1] ? '<small>' + e(p[1]) + '</small>' : '') + '</div><span class="p">' + e(p[2] || 'по договорённости') + '</span></div>'; }).join('') +
      '<div class="pnote"><p>Точная стоимость зависит от объекта и задачи. Напишите — посчитаю для вашего случая бесплатно.</p><a class="btn y" data-wa="price" href="' + waLink('Здравствуйте' + (wa ? ', ' + first : '') + '! Подскажите стоимость услуг для моей задачи.') + '" target="_blank" rel="noopener">Узнать стоимость</a></div></div></section>';
    if (reviews.length) h += '<section id="reviews"><div class="w"><div class="sh"><div><p class="eye">Отзывы</p><h2 class="h2">Что говорят <em>клиенты</em></h2></div></div><div class="rvw">' +
      reviews.map(function (r) { return '<figure class="rt rv"><div class="stars">★★★★★</div><p>' + e(r[1]) + '</p><b>' + e(r[0] || 'Клиент') + '</b></figure>'; }).join('') + '</div></div></section>';
    if (objs.length || !R.goals) h += '<section id="objects"' + (reviews.length ? ' class="soft"' : '') + '><div class="w"><div class="sh"><div><p class="eye">Объекты</p><h2 class="h2">' + (objs.length ? 'Мои объекты <em>на сайте</em>' : 'Объекты') + '</h2></div><a class="btn ln" href="./#/search">Все объекты агентства</a></div>' +
      (objs.length ? '<div class="grid" id="grid"></div>' + (objs.length > 9 ? '<div class="more"><button class="btn ln" id="moreO" type="button">Показать все · ' + objs.length + '</button></div>' : '')
        : '<div class="empty"><b>Сейчас объектов на сайте нет</b>Напишите мне — подберу варианты под ваш запрос, в том числе те, которых ещё нет на сайте.<br><br><a class="btn wa sm" data-wa="empty" href="' + waLink(hello + ' Помогите подобрать недвижимость.') + '" target="_blank" rel="noopener">' + ICON.wa + 'Подобрать вариант</a></div>') + '</div></section>';
    h += '<section id="contact"><div class="w cont"><div><p class="eye">Контакты</p><h2 class="h2">Свяжитесь <em>со мной</em></h2><p class="lead">' + (R.lead || 'Опишите задачу — отвечу в WhatsApp и пришлю подходящие варианты.') + '</p><div class="info" style="margin-top:22px">' +
      (tel ? '<div><small>Телефон</small><a href="tel:+' + tel + '" data-call="1">' + telFmt(tel) + '</a></div>' : '') +
      '<div><small>WhatsApp</small><a data-wa="info" href="' + waLink(hello) + '" target="_blank" rel="noopener">' + (wa ? 'Написать' : 'Написать в агентство') + '</a></div>' +
      (ig ? '<div><small>Instagram</small><a href="https://instagram.com/' + ig + '" target="_blank" rel="noopener">@' + e(ig) + '</a></div>' : '') +
      '<div><small>Офис</small><span>' + e(addr) + (hours ? '<br>' + e(hours) : '') + '</span></div></div></div>' +
      '<form class="form" id="lead"><h3>Оставить заявку</h3><input name="name" placeholder="Ваше имя" required><input name="phone" placeholder="Телефон" inputmode="tel" required>' +
      '<select name="goal" class="full">' + (R.goals || ['Купить квартиру', 'Продать квартиру', 'Купить дом', 'Снять квартиру', 'Купить в ипотеку', 'Коммерческая недвижимость', 'Консультация']).map(function (x) { return '<option>' + e(x) + '</option>'; }).join('') + '</select>' +
      '<input name="budget" class="full" placeholder="' + (R.bud || 'Бюджет (необязательно)') + '"><textarea name="need" placeholder="' + (R.need || 'Район, комнаты, сроки') + '"></textarea><button class="btn wa" type="submit">' + ICON.wa + 'Отправить в WhatsApp</button></form></div></section>';
    if (others.length) h += '<section class="soft" style="padding:60px 0"><div class="w"><p class="eye">Команда АН Rayony 07</p><h2 class="h2" style="margin-bottom:24px">Другие <em>специалисты</em></h2><div class="others">' +
      others.map(function (o) { var p = pu(o.photo); return '<a href="agent.html?a=' + encodeURIComponent(o.id) + '"><span class="mono">' + (p ? '<img src="' + e(p) + '" alt="" loading="lazy">' : ini(o.name)) + '</span>' + e(o.name) + '</a>'; }).join('') + '</div></div></section>';
    h += '<footer><div class="w"><div><span class="fname">' + e(a.name) + '</span><p style="margin-top:10px;max-width:360px">' + e(role) + ' агентства недвижимости <a href="./">«Rayony 07»</a>, Уральск.</p></div>' +
      '<div><h4>Офис агентства</h4><p>' + e(addr) + (hours ? '<br>' + e(hours) : '') + '</p></div><div><h4>Агентство</h4><p><a href="./">Главная</a><br><a href="./#/search">Все объекты</a><br><a href="./#/agency">Все специалисты</a><br><a href="./#/sell">Подать заявку на продажу</a></p></div>' +
      '<div class="bt"><span>© ' + new Date().getFullYear() + ' АН Rayony 07 · Уральск</span><span><a href="https://wa.me/' + SM.wa + '?text=' + encodeURIComponent('Здравствуйте! Хочу похожий сайт для бизнеса') + '" target="_blank" rel="noopener">Хотите похожий сайт для бизнеса? ' + SM.phone + '</a> · Сайт сделан в <a href="https://sitemakerkz.com/" target="_blank" rel="noopener">SiteMaker</a></span></div></div></footer>';
    h += '<div class="mbar">' + (tel ? '<a class="btn" href="tel:+' + tel + '" data-call="1">' + ICON.tel + 'Позвонить</a>' : '') + '<a class="btn wa" data-wa="bar" href="' + waLink(hello) + '" target="_blank" rel="noopener">' + ICON.wa + 'WhatsApp</a></div>';
    $('#app').innerHTML = h;

    /* объекты */
    var M = objs.map(function (o) { return { o: o, ph: (o.photos || []).map(function (p) { return { s: pu(p.t || p.b), b: pu(p.b), t: pu(p.t || p.b) }; }) }; });
    function card(x, i) {
      var o = x.o, fl = o.floor ? o.floor + (o.floors ? '/' + o.floors : '') + ' этаж' : '';
      return '<button class="obj rv in" type="button" data-o="' + i + '"' + (i >= 9 ? ' hidden' : '') + '><div class="im">' + (x.ph.length ? '<img src="' + e(x.ph[0].s) + '" alt="' + e(otitle(o)) + '" loading="lazy"><span class="pc">📷 ' + x.ph.length + '</span>' : '<div class="ph0"><img src="logo-mark.png" alt=""></div>') + (o.video ? '<span class="vid">▶ Видео-обзор</span>' : '') + '</div>' +
        '<div class="bd"><span class="op">' + fm(o) + '</span><h3>' + e(otitle(o)) + '</h3><span class="oa">' + e(oaddr(o)) + '</span><div class="tg">' + (fl ? '<span>' + e(fl) + '</span>' : '') + (o.year ? '<span>' + e(o.year) + ' г.</span>' : '') + (o.mortgage ? '<span>Ипотека</span>' : '') + (o.deal === 'rent' ? '<span>Аренда</span>' : '') + '</div></div></button>';
    }
    var g = $('#grid'); if (g) { g.innerHTML = M.map(card).join(''); g.onclick = function (ev) { var b = ev.target.closest('[data-o]'); if (b) openObj(+b.dataset.o); }; }
    var mo = $('#moreO'); if (mo) mo.onclick = function () { $$('#grid [hidden]').forEach(function (x) { x.hidden = false; }); mo.parentNode.remove(); };

    var md = $('#md');
    function openObj(i) {
      var x = M[i]; if (!x) return; var o = x.o, P = x.ph, k = 0, vOk = !!(window.R7V && window.R7V.ok(o.video)); hit('obj', a.id);
      try { var vk = 'r7v' + o.id; if (!sessionStorage.getItem(vk)) { sessionStorage.setItem(vk, 1); fetch(API + '/view/' + o.id, { method: 'POST' }).catch(function () {}); } } catch (er) {}
      var t = []; if (o.area) t.push(['Площадь', num(o.area) + ' м²']); if (o.area_kitchen) t.push(['Кухня', num(o.area_kitchen) + ' м²']); if (o.floor) t.push(['Этаж', o.floor + (o.floors ? ' из ' + o.floors : '')]); if (o.year) t.push(['Год постройки', o.year]); if (o.material) t.push(['Дом', o.material]); if (o.condition) t.push(['Состояние', o.condition]); if (o.land) t.push(['Участок', num(o.land) + ' сот.']);
      md.innerHTML = '<div class="mb' + (P.length || vOk ? '' : ' np') + '"><button class="mx" type="button" aria-label="Закрыть">×</button>' +
        (P.length ? '<div class="gal"><div class="gm"><img alt="' + e(otitle(o)) + '">' + (P.length > 1 ? '<button class="gp" type="button" aria-label="Назад">‹</button><button class="gn" type="button" aria-label="Вперёд">›</button>' : '') + '<span class="gc"></span></div>' +
          (P.length > 1 ? '<div class="gt">' + P.map(function (p, j) { return '<button type="button" data-i="' + j + '"><img src="' + e(p.t) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '') + '</div>' : (vOk ? '<div class="gal gv">' + window.R7V.html(o.video, 'Видео-обзор') + '</div>' : '')) +
        '<div class="mc"><span class="op">' + fm(o) + '</span><h3>' + e(otitle(o)) + '</h3><p class="oa">' + e(oaddr(o)) + '</p><div class="mt">' + t.map(function (y) { return '<div><small>' + y[0] + '</small><b>' + e(y[1]) + '</b></div>'; }).join('') + '</div>' +
        (o.descr ? '<p class="mn">' + e(o.descr.length > 420 ? o.descr.slice(0, 420) + '…' : o.descr) + '</p>' : '') +
        '<a class="btn wa" data-wa="obj" target="_blank" rel="noopener" href="' + waLink('Здравствуйте' + (wa ? ', ' + first : '') + '! Хочу посмотреть объект № ' + o.id + ': ' + otitle(o) + ', ' + oaddr(o) + (o.price ? ', ' + fm(o) : '') + '. Пишу с сайта АН Rayony 07.') + '">' + ICON.wa + 'Записаться на показ</a>' +
        (tel ? '<a class="btn ln" href="tel:+' + tel + '" data-call="1">' + ICON.tel + 'Позвонить</a>' : '') +
        (vOk && P.length ? '<div class="vin">' + window.R7V.html(o.video, 'Видео-обзор') + '</div>' : '') + (o.video && !vOk ? '<a class="lnk" href="' + e(o.video) + '" target="_blank" rel="noopener">' + ICON.play + 'Смотреть видео-обзор</a><br>' : '') +
        '<a class="lnk" href="./#/a/' + o.id + '">Подробнее на сайте агентства →</a></div></div>';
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
    function closeObj() { md.classList.remove('on'); $$('iframe', md).forEach(function (f) { f.remove(); }); md._go = null; document.body.style.overflow = ''; }
    md.addEventListener('click', function (ev) { if (ev.target === md) closeObj(); });
    addEventListener('keydown', function (ev) { if (!md.classList.contains('on')) return; if (ev.key === 'Escape') closeObj(); if (md._go && ev.key === 'ArrowLeft') md._go(-1); if (md._go && ev.key === 'ArrowRight') md._go(1); });

    /* заявка */
    $('#lead').onsubmit = function (ev) {
      ev.preventDefault(); var f = ev.target, v = function (n) { return (f.elements[n].value || '').trim(); };
      var t = 'Здравствуйте' + (wa ? ', ' + first : '') + '! Заявка с сайта АН Rayony 07:\n• Имя: ' + v('name') + '\n• Телефон: ' + v('phone') + '\n• Задача: ' + v('goal') + (v('budget') ? '\n• ' + (R.budK || 'Бюджет') + ': ' + v('budget') : '') + (v('need') ? '\n• Пожелания: ' + v('need') : '');
      hit('wa', a.id); toast('Открываем WhatsApp…'); window.open('https://wa.me/' + waTo + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
    };
    /* счётчики */
    document.addEventListener('click', function (ev) {
      var w = ev.target.closest('[data-wa]'); if (w && w.tagName === 'A') { hit('wa', a.id); return; }
      var c = ev.target.closest('[data-call]'); if (c) hit('call', a.id);
    }, true);
    try { var sk = 'r7a' + a.id; if (!sessionStorage.getItem(sk)) { sessionStorage.setItem(sk, 1); hit('agent', a.id); } } catch (er) { hit('agent', a.id); }
  }
})();
