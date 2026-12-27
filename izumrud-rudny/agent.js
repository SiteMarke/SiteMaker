/* у общей записи агентства нет личного мини-сайта: ведём на главную */
if (new URLSearchParams(location.search).get('a') === 'office') location.replace('./');
/* Мини-сайт сотрудника АН Izumrud: создаётся автоматически для каждого сотрудника, наполняется в кабинете → «Мой сайт» */
(function () {
  'use strict';
  var API = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.IZ_API) || 'https://izumrud-api.tamerlankajrolla2.workers.dev';
  var DEF = window.IZ_DEF || {};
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
      spec: 'Руковожу агентством недвижимости «Izumrud» в Рудном: отвечаю за команду, сделки и качество работы.',
      about: 'Руководитель агентства недвижимости «Izumrud» в Рудном. Ко мне можно обратиться по продаже недвижимости, сложным сделкам и вопросам к работе агентства: подберу специалиста под вашу задачу и проконтролирую сделку.',
      h: 'возглавляет <em>агентство</em>', how: 'Как мы работаем', howh: 'Порядок <em>в каждой сделке</em>',
      steps: [['Обращение', 'Вы пишете или звоните, рассказываете, что нужно продать, купить или сдать.'], ['Специалист', 'Назначаю специалиста, который подходит под ваш район и тип недвижимости.'], ['План', 'Согласовываем цену, сроки и условия до начала работы.'], ['Контроль', 'Слежу за ходом сделки и на связи, если появились вопросы.'], ['Сделка', 'Документы, расчёт и передача ключей — вместе со специалистом агентства.']]
    },
    deputy: {
      spec: 'Помогаю клиентам и команде агентства «Izumrud»: организация сделок, документы, вопросы по работе агентства.',
      about: 'Заместитель руководителя агентства недвижимости «Izumrud» в Рудном. Подскажу, к какому специалисту обратиться, помогу с организацией сделки и отвечу на вопросы по работе агентства.',
      h: 'заместитель <em>руководителя</em>', how: 'Чем помогу', howh: 'От вопроса <em>до решения</em>',
      steps: [['Вопрос', 'Вы описываете задачу в WhatsApp или по телефону.'], ['Специалист', 'Подключаю сотрудника, который ведёт нужный район или тип недвижимости.'], ['Организация', 'Согласовываем показы, встречи и документы.'], ['Сопровождение', 'Остаюсь на связи до завершения сделки.']]
    },
    rop: {
      spec: 'Руковожу отделом продаж «Izumrud»: помогаю продать и купить недвижимость в Рудном и веду сделки вместе с командой.',
      about: 'Руководитель отдела продаж агентства недвижимости «Izumrud» в Рудном. Помогаю с оценкой, продажей и покупкой недвижимости, подбираю менеджера под задачу и контролирую сделку до получения ключей.',
      h: 'руководит <em>отделом продаж</em>'
    },
    media: {
      eye: 'Съёмка недвижимости · Рудный',
      spec: 'Снимаю видео-обзоры и фото недвижимости для агентства «Izumrud» в Рудном.',
      about: 'Мобилограф агентства недвижимости «Izumrud». Снимаю видео-обзоры и фото квартир, домов и коммерческих помещений, чтобы покупатель мог рассмотреть объект ещё до показа.',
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
  function pu(k) { return !k ? '' : /^g\//.test(k) ? './' + k : API + '/p/' + k; }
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
  var MON = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  function rel(ts) { if (!ts) return ''; var d = new Date(ts), n = new Date(), d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime(); if (ts >= d0) return 'сегодня'; if (ts >= d0 - 864e5) return 'вчера'; return d.getDate() + ' ' + MON[d.getMonth()] + (d.getFullYear() !== n.getFullYear() ? ' ' + d.getFullYear() : ''); }
  function ppm(o) { return o.price && o.area && o.deal === 'sale' && /^(flat|house|commercial)$/.test(o.kind) ? Math.round(o.price / o.area) : 0; }
  function isDown(o) { return o.price_old && o.price && o.price_old > o.price; }
  function bdgs(o, max) { var b = []; if (o.status === 'deposit') b.push('<span class="rb dep">Задаток</span>'); if (o.hot) b.push('<span class="rb hot">🔥 Горячее</span>'); if (o.urgent) b.push('<span class="rb urg">⚡ Срочно</span>'); if (isDown(o)) b.push('<span class="rb down">↓ Цена снижена</span>'); if (o.kind === 'flat' && (o.newb || (o.year && o.year >= new Date().getFullYear() - 1))) b.push('<span class="rb new">Новостройка</span>'); return b.slice(0, max || 3).join(''); }
  var SVG = { pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>', cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="3.5"/></svg>', clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>', eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>', ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' };
  function oaddr(o) { return ['Рудный', o.complex ? 'ЖК ' + o.complex : '', o.district, o.address].filter(Boolean).join(', '); }

  function fail(msg) {
    $('#app').innerHTML = '<div class="load"><div><b style="display:block;color:var(--ink);font-size:20px;margin-bottom:8px">' + e(msg) + '</b>Посмотрите всех специалистов агентства на сайте.<br><br><a class="btn" href="./#/agency">Специалисты АН Izumrud</a></div></div>';
  }

  var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
  fetch(API + '/objects', ctl ? { signal: ctl.signal } : {}).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    clearTimeout(tm);
    var C = {}, k; for (k in DEF) C[k] = DEF[k]; var c = d.content || {}; for (k in c) C[k] = c[k];
    var team = ((c.team && c.team.length) ? c.team : (DEF.team || [])).filter(function (m) { return m && !m.hidden && m.id !== 'tamerlan' && String(m.phone || '').replace(/\D/g, '').slice(-10) !== '7476128411'; });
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
    var objs = items.filter(function (o) { return o.agent === a.id; }).sort(function (x, y) { return (y.created || 0) - (x.created || 0) || (y.id || 0) - (x.id || 0); });
    var R = RK[roleKind(role)] || {};
    var steps = (s.steps && s.steps.length) ? s.steps : (R.steps || DEF_STEPS);
    var prices = s.prices || [];
    var reviews = (s.reviews || []).filter(function (r) { return r[0] && r[1]; });
    var about = a.about || R.about || ('Специалист агентства недвижимости «Izumrud» в Рудном. Помогаю купить, продать и арендовать недвижимость: подбор, показы, проверка документов, ипотека и сопровождение сделки до получения ключей.');
    var waLink = function (t) { return 'https://wa.me/' + waTo + '?text=' + encodeURIComponent(t); };
    var hello = 'Здравствуйте' + (wa ? ', ' + first : '') + '! Пишу с вашего сайта АН Izumrud.' + (R.hello || '');
    var mono = photo ? '<img src="' + e(photo) + '" alt="' + e(a.name) + '">' : ini(a.name);
    document.title = a.name + ' — ' + role.toLowerCase() + ' в Рудном · АН Izumrud';
    var dm = $('meta[name=description]'); if (dm) dm.setAttribute('content', a.name + ' — ' + role.toLowerCase() + ' агентства недвижимости «Izumrud» в Рудном. ' + (objs.length ? objs.length + ' объектов, ' : '') + 'связь в WhatsApp.');
    var facts = [objs.length ? [objs.length, 'объектов на сайте'] : null, s.exp ? [s.exp, 'опыт'] : null, s.deals ? [s.deals, 'сделок'] : null, S.rating ? [S.rating + ' ★', 'агентство в 2ГИС'] : null, [steps.length, R.fact || (steps.length > 4 ? 'шагов до ключей' : 'шага до результата')]].filter(Boolean).slice(0, 3);
    var others = all.filter(function (x) { return x.id !== a.id && !(x.site && x.site.off); });
    var addr = 'Рудный, ' + (S.address || 'ул. Ленина, 48к1'), hours = S.hours || '';
    var chips = (s.area ? s.area.split(/[,;]+/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 6).map(function (x) { return '📍 ' + x; }) : ['📍 Рудный']).concat(R.chips || ['Ипотека', 'Проверка документов', 'Сопровождение сделки']);

    var h = '';
    h += '<header class="top"><div class="w"><a class="me" href="#"><span class="mono">' + mono + '</span><span><b>' + e(a.name) + '</b><small>' + e(role) + ' · АН Izumrud</small></span></a>' +
      '<nav class="nav"><a href="#about">Обо мне</a><a href="#how">Как работаю</a>' + (prices.length ? '<a href="#price">Услуги</a>' : '') + (reviews.length ? '<a href="#reviews">Отзывы</a>' : '') + (objs.length || !R.goals ? '<a href="#objects">Объекты</a>' : '') + '<a href="#contact">Контакты</a></nav>' +
      '<a class="btn wa sm" data-wa="top" href="' + waLink(hello) + '" target="_blank" rel="noopener">' + ICON.wa + 'WhatsApp</a></div></header>';
    h += '<section class="hero"><div class="w"><div><p class="eye">' + e(R.eye || role + ' · Рудный') + '</p><h1>' + e(first) + (rest ? '<i>' + e(rest) + '</i>' : '') + '</h1>' +
      '<p class="spec">' + e(s.spec || R.spec || 'Покупка, продажа и аренда недвижимости в Рудном — от подбора до ключей.') + '</p>' +
      (s.quote ? '<p class="quote">«' + e(s.quote) + '»</p>' : '') +
      '<div class="acts"><a class="btn wa" data-wa="hero" href="' + waLink(hello) + '" target="_blank" rel="noopener">' + ICON.wa + 'Написать</a>' +
      (tel ? '<a class="btn gl" href="tel:+' + tel + '" data-call="1">' + ICON.tel + 'Позвонить</a>' : '') +
      (ig ? '<a class="btn gl" href="https://instagram.com/' + ig + '" target="_blank" rel="noopener">' + ICON.ig + 'Instagram</a>' : '') + '</div>' +
      '<div class="facts" style="grid-template-columns:repeat(' + facts.length + ',1fr)">' + facts.map(function (f) { return '<div><b>' + e(f[0]) + '</b><span>' + f[1] + '</span></div>'; }).join('') + '</div></div>' +
      '<div class="port"><div class="a">' + (photo ? '<img src="' + e(photo) + '" alt="' + e(a.name) + ' — ' + e(role) + '">' : '<span class="big">' + ini(a.name) + '</span>') + '</div>' +
      '<a class="badge" href="./"><i><img src="logo-mark.svg" alt=""></i><span><b>АН Izumrud</b><small>агентство недвижимости' + (S.rating ? ' · ' + e(S.rating) + ' ★' : '') + '</small></span></a></div></div></section>';
    h += '<section id="about"><div class="w about"><div><p class="eye">Обо мне</p><h2 class="h2">' + e(first) + ' — ' + (R.h || '<em>ваш специалист</em> в Рудном') + '</h2></div>' +
      '<div><p class="big rv">' + e(about) + '</p><div class="chips">' + chips.map(function (x) { return '<span>' + e(x) + '</span>'; }).join('') + '</div></div></div></section>';
    h += '<section id="how" class="soft"><div class="w"><div class="sh"><div><p class="eye">' + (R.how || 'Как я работаю') + '</p><h2 class="h2">' + (R.howh || 'От первого звонка <em>до ключей</em>') + '</h2></div><p class="lead" style="max-width:380px">' + (R.howp || 'Понятные шаги — вы всегда знаете, что происходит с вашей сделкой.') + '</p></div>' +
      '<div class="steps">' + steps.map(function (x, i) { return '<div class="st rv"><span class="n">' + (i + 1) + '</span><h3>' + e(x[0]) + '</h3><p>' + e(x[1]) + '</p></div>'; }).join('') + '</div></div></section>';
    if (prices.length) h += '<section id="price" class="dark pr"><div class="w"><div class="sh"><div><p class="eye">Услуги</p><h2 class="h2">Чем я помогу <em>и сколько стоит</em></h2></div><p class="lead" style="max-width:380px">Без скрытых платежей — условия обсуждаем до начала работы.</p></div>' +
      prices.map(function (p, i) { return '<div class="row"><span class="n">' + String(i + 1).padStart(2, '0') + '</span><div><b>' + e(p[0]) + '</b>' + (p[1] ? '<small>' + e(p[1]) + '</small>' : '') + '</div><span class="p">' + e(p[2] || 'по договорённости') + '</span></div>'; }).join('') +
      '<div class="pnote"><p>Точная стоимость зависит от объекта и задачи. Напишите — посчитаю для вашего случая бесплатно.</p><a class="btn y" data-wa="price" href="' + waLink('Здравствуйте' + (wa ? ', ' + first : '') + '! Подскажите стоимость услуг для моей задачи.') + '" target="_blank" rel="noopener">Узнать стоимость</a></div></div></section>';
    if (reviews.length) h += '<section id="reviews"><div class="w"><div class="sh"><div><p class="eye">Отзывы</p><h2 class="h2">Что говорят <em>клиенты</em></h2></div></div><div class="rvw">' +
      reviews.map(function (r) { return '<figure class="rt rv"><div class="stars">★★★★★</div><p>' + e(r[1]) + '</p><b>' + e(r[0] || 'Клиент') + '</b></figure>'; }).join('') + '</div></div></section>';
    if (objs.length || !R.goals) h += '<section id="objects"' + (reviews.length ? ' class="soft"' : '') + '><div class="w"><div class="sh"><div><p class="eye">Объекты</p><h2 class="h2">' + (objs.length ? 'Мои объекты <em>на сайте</em>' : 'Объекты') + '</h2></div><a class="btn ln" href="./#/search">Все объекты агентства</a></div>' +
      (objs.length ? '<div class="lst" id="grid"></div>' + (objs.length > 9 ? '<div class="more"><button class="btn ln" id="moreO" type="button">Показать все · ' + objs.length + '</button></div>' : '')
        : '<div class="empty"><b>Сейчас объектов на сайте нет</b>Напишите мне — подберу варианты под ваш запрос, в том числе те, которых ещё нет на сайте.<br><br><a class="btn wa sm" data-wa="empty" href="' + waLink(hello + ' Помогите подобрать недвижимость.') + '" target="_blank" rel="noopener">' + ICON.wa + 'Подобрать вариант</a></div>') + '</div></section>';
    h += '<section id="contact"><div class="w cont"><div><p class="eye">Контакты</p><h2 class="h2">Свяжитесь <em>со мной</em></h2><p class="lead">' + (R.lead || 'Опишите задачу — отвечу в WhatsApp и пришлю подходящие варианты.') + '</p><div class="info" style="margin-top:22px">' +
      (tel ? '<div><small>Телефон</small><a href="tel:+' + tel + '" data-call="1">' + telFmt(tel) + '</a></div>' : '') +
      '<div><small>WhatsApp</small><a data-wa="info" href="' + waLink(hello) + '" target="_blank" rel="noopener">' + (wa ? 'Написать' : 'Написать в агентство') + '</a></div>' +
      (ig ? '<div><small>Instagram</small><a href="https://instagram.com/' + ig + '" target="_blank" rel="noopener">@' + e(ig) + '</a></div>' : '') +
      '<div><small>Офис</small><span>' + e(addr) + (hours ? '<br>' + e(hours) : '') + '</span></div></div></div>' +
      '<form class="form" id="lead"><h3>Оставить заявку</h3><input name="name" placeholder="Ваше имя" required><input name="phone" placeholder="Телефон" inputmode="tel" required>' +
      '<select name="goal" class="full">' + (R.goals || ['Купить квартиру', 'Продать квартиру', 'Купить дом', 'Снять квартиру', 'Купить в ипотеку', 'Коммерческая недвижимость', 'Консультация']).map(function (x) { return '<option>' + e(x) + '</option>'; }).join('') + '</select>' +
      '<input name="budget" class="full" placeholder="' + (R.bud || 'Бюджет (необязательно)') + '"><textarea name="need" placeholder="' + (R.need || 'Район, комнаты, сроки') + '"></textarea><button class="btn wa" type="submit">' + ICON.wa + 'Отправить в WhatsApp</button></form></div></section>';
    if (false) h += '<section class="soft" style="padding:60px 0"><div class="w"><p class="eye">Команда АН Izumrud</p><h2 class="h2" style="margin-bottom:24px">Другие <em>специалисты</em></h2><div class="others">' +
      others.map(function (o) { var p = pu(o.photo); return '<a href="agent.html?a=' + encodeURIComponent(o.id) + '"><span class="mono">' + (p ? '<img src="' + e(p) + '" alt="" loading="lazy">' : ini(o.name)) + '</span>' + e(o.name) + '</a>'; }).join('') + '</div></div></section>';
    h += '<footer><div class="w"><div><span class="fname">' + e(a.name) + '</span><p style="margin-top:10px;max-width:360px">' + e(role) + ' агентства недвижимости <a href="./">«Izumrud»</a>, Рудный.</p></div>' +
      '<div><h4>Офис агентства</h4><p>' + e(addr) + (hours ? '<br>' + e(hours) : '') + '</p></div><div><h4>Агентство</h4><p><a href="./">Главная</a><br><a href="./#/search">Все объекты</a><br><a href="./#/agency">Все специалисты</a><br><a href="./#/sell">Подать заявку на продажу</a></p></div>' +
      '<div class="bt"><span>© ' + new Date().getFullYear() + ' АН Izumrud · Рудный</span><span><a href="https://wa.me/' + SM.wa + '?text=' + encodeURIComponent('Здравствуйте! Хочу похожий сайт для бизнеса') + '" target="_blank" rel="noopener">Хотите похожий сайт для бизнеса? ' + SM.phone + '</a> · Сайт сделан в <a href="https://sitemakerkz.com/" target="_blank" rel="noopener">SiteMaker</a></span></div></div></footer>';
    h += '<div class="mbar">' + (tel ? '<a class="btn" href="tel:+' + tel + '" data-call="1">' + ICON.tel + 'Позвонить</a>' : '') + '<a class="btn wa" data-wa="bar" href="' + waLink(hello) + '" target="_blank" rel="noopener">' + ICON.wa + 'WhatsApp</a></div>';
    $('#app').innerHTML = h;

    /* объекты */
    var M = objs.map(function (o) { return { o: o, ph: (o.photos || []).map(function (p) { return { s: pu(p.t || p.b), b: pu(p.b), t: pu(p.t || p.b) }; }) }; });
    function card(x, i) {
      var o = x.o, P = x.ph, p = ppm(o), tg = [];
      if (o.mortgage) tg.push('<span class="rt2 g">' + SVG.ok + 'Ипотека</span>');
      if (o.bargain) tg.push('<span class="rt2">Торг</span>');
      if (o.furniture && !/без/i.test(o.furniture)) tg.push('<span class="rt2">' + e(o.furniture) + '</span>');
      if (o.condition) tg.push('<span class="rt2">' + e(o.condition) + '</span>');
      if (o.material) tg.push('<span class="rt2">' + e(o.material) + '</span>');
      if (o.year) tg.push('<span class="rt2">' + e(o.year) + ' г.</span>');
      var snip = (o.descr || o.near || '').replace(/\s+/g, ' ').slice(0, 220), n = Math.min(P.length, 6);
      var msg = 'Здравствуйте' + (wa ? ', ' + first : '') + '! Интересует объект № ' + o.id + ': ' + otitle(o) + (o.price ? ', ' + fm(o) : '') + '. Пишу с вашего сайта.';
      return '<article class="ro" data-o="' + i + '"' + (i >= 9 ? ' hidden' : '') + '><div class="rph">' +
        (P.length ? '<img src="' + e(P[0].s) + '" alt="' + e(otitle(o)) + '" loading="lazy" decoding="async">' + (n > 1 ? '<div class="rz">' + P.slice(0, n).map(function (_, j) { return '<span data-z="' + j + '"></span>'; }).join('') + '</div><div class="rd">' + P.slice(0, n).map(function (_, j) { return '<i' + (j ? '' : ' class="on"') + '></i>'; }).join('') + '</div>' : '') + '<span class="rpc">' + SVG.cam + P.length + '</span>'
          : '<div class="rph0"><img src="logo-mark.svg" alt=""><span>' + (o.video ? '▶ Видео-обзор' : 'Фото скоро') + '</span></div>') +
        '<div class="rbs">' + bdgs(o) + (o.video && P.length ? '<span class="rb vid">▶ Видео</span>' : '') + '</div></div>' +
        '<div class="rcb"><div class="rpr">' + fm(o) + (isDown(o) ? '<s>' + nf(o.price_old) + '</s>' : '') + '</div>' + (p ? '<div class="rppm">' + nf(p) + ' ₸/м²</div>' : '') +
        '<h3 class="rtt">' + e(otitle(o)) + '</h3><div class="rad">' + SVG.pin + '<span>' + e(oaddr(o)) + '</span></div>' +
        (snip ? '<p class="rsn">' + e(snip) + '</p>' : '') + (tg.length ? '<div class="rtg">' + tg.slice(0, 5).join('') + '</div>' : '') +
        '<div class="rbt"><div class="rme">' + SVG.clock + rel(o.created) + (o.views ? ' <span>' + SVG.eye + o.views + '</span>' : '') + ' <span class="rno">№ ' + o.id + '</span></div>' +
        '<div class="rac">' + (tel ? '<a class="rbn" href="tel:+' + tel + '" data-call="1" aria-label="Позвонить">' + ICON.tel + '</a>' : '') + '<a class="rbn wa" data-wa="card" href="' + waLink(msg) + '" target="_blank" rel="noopener">' + ICON.wa + '<span>WhatsApp</span></a></div></div></div></article>';
    }
    var g = $('#grid'); if (g) { g.innerHTML = M.map(card).join(''); g.onclick = function (ev) { if (ev.target.closest('a')) return; var b = ev.target.closest('[data-o]'); if (b) openObj(+b.dataset.o); };
      var zs = function (el, j) { var r = el.closest('.ro'), x = M[+r.dataset.o], im = $('.rph img', r); if (!x || !im || !x.ph[j]) return; im.src = x.ph[j].s; $$('.rd i', r).forEach(function (d, k) { d.classList.toggle('on', k === j); }); };
      g.addEventListener('mouseover', function (ev) { var z = ev.target.closest('[data-z]'); if (z) zs(z, +z.dataset.z); });
      g.addEventListener('mouseout', function (ev) { var r = ev.target.closest('.rz'); if (r && !r.contains(ev.relatedTarget)) zs(r, 0); });
      var tx = null, tr = null, tk = 0;
      g.addEventListener('touchstart', function (ev) { var r = ev.target.closest('.rph'); tr = r && $('.rz', r) ? r : null; if (tr) { tx = ev.touches[0].clientX; tk = Math.max(0, [].indexOf.call($$('.rd i', tr), $('.rd i.on', tr))); } }, { passive: true });
      g.addEventListener('touchend', function (ev) { if (!tr || tx === null) return; var dx = ev.changedTouches[0].clientX - tx, n = $$('.rd i', tr).length; if (Math.abs(dx) > 35) { zs(tr, (tk + (dx < 0 ? 1 : -1) + n) % n); tr._sw = Date.now(); } tx = null; }, { passive: true });
      g.addEventListener('click', function (ev) { var r = ev.target.closest('.rph'); if (r && r._sw && Date.now() - r._sw < 400) { ev.stopPropagation(); } }, true); }
    var mo = $('#moreO'); if (mo) mo.onclick = function () { $$('#grid [hidden]').forEach(function (x) { x.hidden = false; }); mo.parentNode.remove(); };

    var md = $('#md');
    function openObj(i) {
      var x = M[i]; if (!x) return; var o = x.o, P = x.ph, k = 0, vOk = !!(window.IZV && window.IZV.ok(o.video)); hit('obj', a.id);
      try { var vk = 'r7v' + o.id; if (!sessionStorage.getItem(vk)) { sessionStorage.setItem(vk, 1); fetch(API + '/view/' + o.id, { method: 'POST' }).catch(function () {}); } } catch (er) {}
      var t = [['Город', 'Рудный'], ['Район', o.district], ['Жилой комплекс', o.complex], ['Адрес', o.address], ['Комнат', o.kind === 'flat' || o.kind === 'house' ? o.rooms : ''], ['Тип дома', o.material], ['Год постройки', o.year],
        ['Этаж', o.floor ? (o.floors ? o.floor + ' из ' + o.floors : o.floor) : (o.floors && o.kind === 'house' ? o.floors : '')],
        ['Площадь', o.area ? num(o.area) + ' м²' + (o.area_live ? ', жилая ' + num(o.area_live) : '') + (o.area_kitchen ? ', кухня ' + num(o.area_kitchen) : '') : ''], ['Участок', o.land ? num(o.land) + ' сот.' : ''],
        ['Состояние', o.condition], ['Санузел', o.bathroom], ['Балкон', o.balcony], ['Потолки', o.ceiling ? num(o.ceiling) + ' м' : ''], ['Отопление', o.heating], ['Парковка', o.parking], ['Мебель', o.furniture], ['Назначение', o.purpose],
        ['Ипотека', o.mortgage ? 'Можно в ипотеку' : ''], ['Торг', o.bargain ? 'Возможен' : ''], ['Обмен', o.exchange ? 'Возможен' : '']].filter(function (y) { return y[1] !== '' && y[1] != null && y[1] !== 0; }), pm = ppm(o);
      md.innerHTML = '<div class="mb' + (P.length || vOk ? '' : ' np') + '"><button class="mx" type="button" aria-label="Закрыть">×</button>' +
        (P.length ? '<div class="gal"><div class="gm"><img alt="' + e(otitle(o)) + '">' + (P.length > 1 ? '<button class="gp" type="button" aria-label="Назад">‹</button><button class="gn" type="button" aria-label="Вперёд">›</button>' : '') + '<span class="gc"></span></div>' +
          (P.length > 1 ? '<div class="gt">' + P.map(function (p, j) { return '<button type="button" data-i="' + j + '"><img src="' + e(p.t) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '') + '</div>' : (vOk ? '<div class="gal gv">' + window.IZV.html(o.video, 'Видео-обзор') + '</div>' : '')) +
        '<div class="mc"><span class="op">' + fm(o) + '</span>' + (isDown(o) ? '<div class="mdrop">↓ Цена снижена на ' + nf(o.price_old - o.price) + ' ₸ · <s>' + nf(o.price_old) + ' ₸</s></div>' : '') + (pm ? '<div class="rppm">' + nf(pm) + ' ₸/м²</div>' : '') +
        '<h3>' + e(otitle(o)) + '</h3><p class="oa">' + e(oaddr(o)) + '</p><div class="msub">№ ' + o.id + (o.created ? ' · опубликовано ' + rel(o.created) : '') + (o.views ? ' · ' + o.views + ' просм.' : '') + '</div>' +
        (bdgs(o, 6) ? '<div class="mbd">' + bdgs(o, 6) + '</div>' : '') +
        '<h4 class="mh">Характеристики</h4><dl class="mch">' + t.map(function (y) { return '<div><dt>' + y[0] + '</dt><dd>' + e(y[1]) + '</dd></div>'; }).join('') + '</dl>' +
        (o.descr ? '<h4 class="mh">Описание</h4><p class="mn">' + e(o.descr.trim()) + '</p>' : '') + (o.near ? '<h4 class="mh">Рядом</h4><p class="mn">' + e(o.near) + '</p>' : '') +
        '<a class="btn wa" data-wa="obj" target="_blank" rel="noopener" href="' + waLink('Здравствуйте' + (wa ? ', ' + first : '') + '! Хочу посмотреть объект № ' + o.id + ': ' + otitle(o) + ', ' + oaddr(o) + (o.price ? ', ' + fm(o) : '') + '. Пишу с сайта АН Izumrud.') + '">' + ICON.wa + 'Записаться на показ</a>' +
        (tel ? '<a class="btn ln" href="tel:+' + tel + '" data-call="1">' + ICON.tel + 'Позвонить</a>' : '') +
        (vOk && P.length ? '<div class="vin">' + window.IZV.html(o.video, 'Видео-обзор') + '</div>' : '') + (o.video && !vOk ? '<a class="lnk" href="' + e(o.video) + '" target="_blank" rel="noopener">' + ICON.play + 'Смотреть видео-обзор</a><br>' : '') +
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
      var t = 'Здравствуйте' + (wa ? ', ' + first : '') + '! Заявка с сайта АН Izumrud:\n• Имя: ' + v('name') + '\n• Телефон: ' + v('phone') + '\n• Задача: ' + v('goal') + (v('budget') ? '\n• ' + (R.budK || 'Бюджет') + ': ' + v('budget') : '') + (v('need') ? '\n• Пожелания: ' + v('need') : '');
      try { fetch(API + '/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, body: JSON.stringify({ type: /родать/.test(v('goal')) ? 'sell' : /потек/.test(v('goal')) ? 'mort' : 'pick', name: v('name'), phone: v('phone'), agent: a.id, data: { 'Задача': v('goal'), 'Бюджет': v('budget'), 'Пожелания': v('need') } }) }).catch(function () {}); } catch (er) {}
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
