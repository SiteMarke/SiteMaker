(function () {
  var D = window.RIO, page = document.body.dataset.page, app = document.getElementById('app');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸'; }
  function wa(t) { return 'https://wa.me/' + D.wa + '?text=' + encodeURIComponent(t); }
  function q(k) { return new URLSearchParams(location.search).get(k); }
  var WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3z"/></svg>';

  /* header / footer */
  var NAV = [['index.html', 'Главная', 'home'], ['catalog.html', 'Объекты', 'catalog'], ['ipoteka.html', 'Ипотека без взноса', 'ipoteka'], ['team.html', 'Команда', 'team'], ['index.html#contacts', 'Контакты', 'contacts']];
  var navH = NAV.map(function (n) { return '<a href="' + n[0] + '"' + (n[2] === page ? ' class="on"' : '') + '>' + n[1] + '</a>'; }).join('');
  document.body.insertAdjacentHTML('afterbegin',
    '<div class="demo">Демо-сайт для агентства <b>RIO</b> от <b>SiteMaker</b> · объекты, фото и тексты меняются в админке или приходят из CRM</div>' +
    '<header class="top"><div class="wrap"><a class="logo" href="index.html"><i>RIO</i><span>агентство<br>недвижимости</span></a>' +
    '<nav class="nav">' + navH + '</nav><a class="tbtn" href="' + wa('Здравствуйте! Пишу с сайта RIO.') + '" target="_blank" rel="noopener">' + D.phone + '</a>' +
    '<button class="burger" type="button" aria-label="Меню">☰</button></div><nav class="mnav">' + navH + '<a href="tel:+' + D.wa + '">' + D.phone + '</a></nav></header>');
  document.querySelector('.burger').onclick = function () { document.querySelector('.mnav').classList.toggle('on'); };
  document.body.insertAdjacentHTML('beforeend',
    '<footer><div class="wrap"><div><a class="logo" href="index.html"><i>RIO</i><span>агентство<br>недвижимости</span></a><p>Покупка и продажа квартир и домов в Костанае. Ипотека без первоначального взноса. ' + D.years + ' лет на рынке.</p></div>' +
    '<div><b>Контакты</b><p>' + esc(D.addr) + '<br>' + D.hours.map(function (h) { return h[0] + ': ' + h[1]; }).join('<br>') + '</p></div>' +
    '<div><b>Связь</b><p><a href="tel:+' + D.wa + '">' + D.phone + '</a><br><a href="' + wa('Здравствуйте!') + '" target="_blank" rel="noopener">WhatsApp</a><br><a href="https://instagram.com/' + D.ig + '" target="_blank" rel="noopener">Instagram @' + D.ig + '</a></p></div></div></footer>' +
    '<a class="fab" href="' + wa('Здравствуйте! Пишу с сайта RIO.') + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + WA_SVG + '</a>');

  /* images: Instagram via proxy can be slow — retry once, then a neat placeholder */
  function img(src, alt, o) {
    return '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy" data-o="' + esc(o || '') + '">';
  }
  document.addEventListener('error', function (e) {
    var im = e.target; if (!im || im.tagName !== 'IMG') return;
    if (!im.dataset.r) { im.dataset.r = 1; var s = im.src; setTimeout(function () { im.src = ''; im.src = s; }, 1800); return; }
    var box = document.createElement('div'); box.className = 'img-fb'; box.style.cssText = 'width:100%;height:100%';
    box.textContent = im.dataset.o || 'Фото объекта'; if (im.parentNode) im.parentNode.replaceChild(box, im);
  }, true);

  function cnt(c) { return c === 'all' ? D.objects.length : D.objects.filter(function (o) { return o.cat === c; }).length; }
  function meta(o) { return [o.area + ' м²', o.floor ? 'этаж ' + o.floor : (o.land ? 'участок ' + o.land : ''), o.district].filter(Boolean).join(' · '); }
  function card(o) {
    return '<a class="obj" href="object.html?id=' + o.id + '"><div class="ph">' + img(o.img, o.title + ', ' + o.district, o.title + '\n' + o.district) + (o.isNew ? '<span class="tag">Новое</span>' : '') + '</div>' +
      '<div class="bd"><div class="pr">' + money(o.price) + '</div><div class="nm">' + esc(o.title) + '</div><div class="mt">' + esc(meta(o)) + '</div><span class="go">Подробнее →</span></div></a>';
  }
  function reviewsH(list) {
    return '<div class="rbig"><b>' + D.rating + '</b><div><div style="color:var(--gold);letter-spacing:2px">★★★★★</div><small style="color:var(--muted)">' + D.reviewsCount + ' оценок в 2ГИС</small></div></div>' +
      '<div class="revs">' + list.map(function (r) { return '<div class="rv"><div class="st">★★★★★</div><p>' + esc(r.text) + '</p><small>' + esc(r.who) + '</small></div>'; }).join('') + '</div>';
  }
  function calcH(price) {
    return '<div class="calc"><div>' +
      '<label>Стоимость жилья: <span class="val" id="cP"></span></label><input type="range" id="iP" min="5000000" max="80000000" step="500000" value="' + (price || 22000000) + '">' +
      '<label>Первоначальный взнос: <span class="val" id="cD"></span></label><input type="range" id="iD" min="0" max="50" step="5" value="0">' +
      '<label>Срок: <span class="val" id="cT"></span></label><input type="range" id="iT" min="5" max="25" step="1" value="20">' +
      '<label>Ставка, % годовых: <span class="val" id="cR"></span></label><input type="range" id="iR" min="5" max="25" step="0.5" value="16">' +
      '</div><div class="res"><small>Примерный платёж в месяц</small><b id="cM">—</b><small id="cS"></small>' +
      '<a class="btn gold" id="cBtn" target="_blank" rel="noopener" style="margin-top:10px">Узнать, одобрят ли мне</a><small>Расчёт примерный. Подходящую программу и ставку подберёт менеджер RIO.</small></div></div>';
  }
  function calcInit() {
    var P = document.getElementById('iP'); if (!P) return;
    var Dn = document.getElementById('iD'), T = document.getElementById('iT'), R = document.getElementById('iR');
    function upd() {
      var p = +P.value, d = p * Dn.value / 100, n = T.value * 12, r = R.value / 1200, s = p - d, m = r ? s * r / (1 - Math.pow(1 + r, -n)) : s / n;
      document.getElementById('cP').textContent = money(p); document.getElementById('cD').textContent = Dn.value + '% · ' + money(d);
      document.getElementById('cT').textContent = T.value + ' лет'; document.getElementById('cR').textContent = R.value + '%';
      document.getElementById('cM').textContent = money(m); document.getElementById('cS').textContent = 'Сумма кредита: ' + money(s);
      document.getElementById('cBtn').href = wa('Здравствуйте! Хочу ипотеку: жильё ' + money(p) + ', взнос ' + Dn.value + '%, срок ' + T.value + ' лет. Одобрят ли мне?');
    }
    [P, Dn, T, R].forEach(function (e) { e.oninput = upd; }); upd();
  }
  function formH(title, sub) {
    return '<form class="form" id="lead"><h3 style="font-size:1.4rem">' + title + '</h3><p style="margin:0;color:var(--muted)">' + sub + '</p>' +
      '<div class="two"><select name="task"><option>Купить</option><option>Продать</option><option>Ипотека без взноса</option><option>Оценить квартиру</option></select>' +
      '<select name="what"><option>1-комнатная</option><option>2-комнатная</option><option>3-комнатная</option><option>Дом</option><option>Участок</option><option>Малосемейка</option><option>Готовый бизнес</option></select></div>' +
      '<div class="two"><input name="budget" placeholder="Бюджет, например 20 млн"><input name="area" placeholder="Район"></div>' +
      '<div class="two"><input name="name" placeholder="Ваше имя" required><input name="phone" placeholder="Телефон" inputmode="tel" required></div>' +
      '<button class="btn wa" type="submit">' + WA_SVG.replace('<svg', '<svg style="width:20px;height:20px;fill:#fff"') + ' Отправить в WhatsApp</button></form>';
  }
  function formInit() {
    var f = document.getElementById('lead'); if (!f) return;
    f.onsubmit = function (e) { e.preventDefault(); var v = function (n) { return f.elements[n].value.trim(); };
      window.open(wa('Здравствуйте! Заявка с сайта RIO:\nЗадача: ' + v('task') + '\nОбъект: ' + v('what') + (v('budget') ? '\nБюджет: ' + v('budget') : '') + (v('area') ? '\nРайон: ' + v('area') : '') + '\nИмя: ' + v('name') + '\nТелефон: ' + v('phone')), '_blank'); };
  }

  /* pages */
  var H = '';
  if (page === 'home') {
    H += '<section class="hero"><div class="wrap"><div><span class="pill">📍 ' + D.city + ' · ' + D.years + ' лет на рынке</span>' +
      '<h1>Своя квартира — <em>даже без первоначального взноса</em></h1><p class="lead">Агентство недвижимости RIO: подбираем и продаём квартиры и дома в Костанае, оформляем ипотеку и сопровождаем сделку от А до Я.</p>' +
      '<div class="cta"><a class="btn gold" href="catalog.html">Смотреть объекты →</a><a class="btn line" style="color:#fff" href="ipoteka.html">Ипотека без взноса</a></div>' +
      '<div class="stats"><div><b>' + D.rating + ' ★</b><span>' + D.reviewsCount + ' оценок в 2ГИС</span></div><div><b>' + D.followers + '</b><span>подписчиков в Instagram</span></div><div><b>' + D.years + ' лет</b><span>на рынке Костаная</span></div></div></div>' +
      '<div class="hgal">' + img(D.photos.hero, 'Квартира от RIO') + img(D.photos.a, 'Квартира от RIO') + img(D.photos.b, 'Квартира от RIO') + '</div></div></section>';
    H += '<section><div class="wrap"><div class="sh"><span class="k">Каталог</span><h2>Что вы ищете?</h2></div><div class="cats">' +
      D.cats.filter(function (c) { return c.id !== 'all'; }).map(function (c) { var n = cnt(c.id); return '<a class="cat" href="catalog.html?cat=' + c.id + '"><b>' + c.name + '</b><small>' + (n ? n + ' в каталоге' : 'по запросу') + '</small></a>'; }).join('') + '</div></div></section>';
    H += '<section style="padding-top:0"><div class="wrap"><div class="sh" style="display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap"><div><span class="k">Новые объекты</span><h2>Свежие предложения</h2></div><a class="btn dark" href="catalog.html">Весь каталог →</a></div>' +
      '<div class="grid">' + D.objects.slice(0, 6).map(card).join('') + '</div></div></section>';
    H += '<section class="dark"><div class="wrap"><div class="sh"><span class="k">Как мы работаем</span><h2>От заявки до ключей</h2></div><div class="steps">' +
      [['Заявка', 'Рассказываете, что нужно: купить, продать или ипотека без взноса'], ['Подбор', 'Подбираем объекты под бюджет и район, показываем лично'], ['Ипотека', 'Помогаем с одобрением — в том числе без накоплений'], ['Сделка', 'Проверяем документы и ведём сделку до ключей']].map(function (s, i) { return '<div class="step"><i>0' + (i + 1) + '</i><h3>' + s[0] + '</h3><p>' + s[1] + '</p></div>'; }).join('') + '</div></div></section>';
    H += '<section><div class="wrap"><div class="sh"><span class="k">Команда</span><h2>Риелторы RIO</h2><p>Клиенты благодарят их по имени в отзывах.</p></div><div class="team">' +
      D.team.slice(0, 3).map(function (a) { return '<div class="ag"><div class="av">' + a.name[0] + '</div><b>' + esc(a.name) + '</b><span class="rl">' + esc(a.role) + '</span><p>' + esc(a.about) + '</p></div>'; }).join('') +
      '</div><p style="margin-top:16px"><a class="btn line" href="team.html">Вся команда →</a></p></div></section>';
    H += '<section style="background:#efe9de"><div class="wrap"><div class="sh"><span class="k">Отзывы</span><h2>Что говорят клиенты</h2></div>' + reviewsH(D.reviews) + '</div></section>';
    H += '<section id="contacts"><div class="wrap split"><div><div class="sh"><span class="k">Подбор</span><h2>Подберём квартиру под ваш бюджет</h2><p>Заполните форму — менеджер пришлёт подходящие варианты в WhatsApp.</p></div>' +
      '<ul class="ticks"><li>' + esc(D.addr) + '</li>' + D.hours.map(function (h) { return '<li>' + h[0] + ': ' + h[1] + '</li>'; }).join('') + '<li><a href="tel:+' + D.wa + '">' + D.phone + '</a></li></ul></div>' +
      formH('Заявка на подбор', 'Ответим в течение рабочего дня') + '</div></section>';
  }
  if (page === 'catalog') {
    var cur = q('cat') || 'all';
    H += '<section style="padding-top:34px"><div class="wrap"><div class="sh"><span class="k">Каталог</span><h2>Объекты RIO в Костанае</h2></div>' +
      '<div class="crmnote">⚙️ <span>Объекты на сайт приходят автоматически из CRM агентства или добавляются через админку с телефона.</span></div>' +
      '<div class="filters"><div class="chips" id="chips"></div><select id="fPrice"><option value="0">Любая цена</option><option value="16000000">до 16 млн</option><option value="21000000">до 21 млн</option><option value="26000000">до 26 млн</option><option value="30000000">до 30 млн</option></select>' +
      '<select id="fSort"><option value="new">Сначала новые</option><option value="cheap">Сначала дешевле</option><option value="exp">Сначала дороже</option><option value="area">По площади</option></select></div><div class="grid" id="list"></div></div></section>';
  }
  if (page === 'object') {
    var o = D.objects.filter(function (x) { return x.id === q('id'); })[0] || D.objects[0];
    document.title = o.title + ', ' + o.district + ' — ' + money(o.price) + ' | RIO Костанай';
    var sp = [['Площадь', o.area + ' м²'], o.floor ? ['Этаж', o.floor] : null, o.land ? ['Участок', o.land] : null, ['Район', o.district], o.wall ? ['Дом', o.wall] : null, ['Год постройки', o.year], o.extra ? ['Важно', o.extra] : null].filter(Boolean);
    var desc = o.title + ' в районе «' + o.district.replace(/[«»]/g, '') + '», ' + o.area + ' м²' + (o.floor ? ', этаж ' + o.floor : '') + (o.land ? ', участок ' + o.land : '') + (o.wall ? ', ' + o.wall + ' дом' : '') + ' ' + o.year + ' года.' + (o.extra ? ' ' + o.extra + '.' : '') + ' Покажем объект в удобное время, поможем с ипотекой — в том числе без первоначального взноса.';
    H += '<div class="wrap"><div class="crumbs"><a href="index.html">Главная</a> / <a href="catalog.html?cat=' + o.cat + '">Каталог</a> / ' + esc(o.title) + '</div>' +
      '<div class="op"><div class="ph">' + img(o.img, o.title + ', ' + o.district, o.title) + '</div><div><span class="pill" style="color:#a17b2a">' + esc(o.district) + '</span>' +
      '<h1 style="margin-top:12px">' + esc(o.title) + ', ' + o.area + ' м²</h1><div class="pr">' + money(o.price) + '</div><dl class="specs">' + sp.map(function (s) { return '<div><dt>' + s[0] + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<p>' + esc(desc) + '</p><div class="cta"><a class="btn wa" target="_blank" rel="noopener" href="' + wa('Здравствуйте! Хочу посмотреть объект: ' + o.title + ', ' + o.district + ', ' + o.area + ' м², ' + money(o.price) + '. ' + location.href) + '">Записаться на просмотр</a>' +
      '<a class="btn line" href="https://instagram.com/reel/' + o.post + '" target="_blank" rel="noopener">Видео в Instagram</a></div>' +
      '<div class="box"><b>Платёж в ипотеку</b><p style="margin:6px 0 0;color:var(--muted)">Рассчитайте платёж ниже — менеджер подберёт программу, в том числе без первоначального взноса.</p></div></div></div></div>' +
      '<section style="padding-top:10px"><div class="wrap">' + calcH(o.price) + '</div></section>' +
      '<section style="padding-top:0"><div class="wrap"><div class="sh"><h2>Похожие объекты</h2></div><div class="grid">' + D.objects.filter(function (x) { return x.id !== o.id; }).sort(function (a, b) { return (b.cat === o.cat) - (a.cat === o.cat) || Math.abs(a.price - o.price) - Math.abs(b.price - o.price); }).slice(0, 3).map(card).join('') + '</div></div></section>';
  }
  if (page === 'ipoteka') {
    H += '<section class="hero"><div class="wrap"><div><span class="pill">Ипотека в Костанае</span><h1>Квартира <em>без первоначального взноса</em></h1>' +
      '<p class="lead">Клиенты RIO покупают квартиры даже без накоплений. Подберём программу, поможем с одобрением и найдём квартиру, которая под неё подходит.</p>' +
      '<div class="cta"><a class="btn gold" href="#calc">Рассчитать платёж</a><a class="btn line" style="color:#fff" target="_blank" rel="noopener" href="' + wa('Здравствуйте! Хочу ипотеку без первоначального взноса. Подскажите, что нужно?') + '">Спросить в WhatsApp</a></div></div>' +
      '<div class="hgal">' + img(D.photos.c, 'Квартира') + img(D.photos.a, 'Квартира') + img(D.photos.b, 'Квартира') + '</div></div></section>';
    H += '<section id="calc"><div class="wrap"><div class="sh"><span class="k">Калькулятор</span><h2>Сколько платить в месяц</h2><p>Двигайте ползунки — платёж пересчитается сразу.</p></div>' + calcH(22000000) + '</div></section>';
    H += '<section class="dark"><div class="wrap"><div class="sh"><span class="k">Как это работает</span><h2>4 шага до своей квартиры</h2></div><div class="steps">' +
      [['Консультация', 'Узнаём доход и ситуацию, подбираем программу'], ['Одобрение', 'Помогаем собрать документы и получить одобрение'], ['Подбор квартиры', 'Показываем квартиры, которые подходят под программу'], ['Ключи', 'Проводим сделку и сопровождаем до регистрации']].map(function (s, i) { return '<div class="step"><i>0' + (i + 1) + '</i><h3>' + s[0] + '</h3><p>' + s[1] + '</p></div>'; }).join('') + '</div></div></section>';
    H += '<section><div class="wrap"><div class="sh"><span class="k">Отзывы</span><h2>Купили без накоплений</h2></div>' + reviewsH(D.reviews.filter(function (r) { return /взнос|накоплен/.test(r.text); })) + '</div></section>';
    H += '<section style="padding-top:0"><div class="wrap">' + formH('Узнать, одобрят ли мне', 'Менеджер ответит в WhatsApp') + '</div></section>';
  }
  if (page === 'team') {
    H += '<section style="padding-top:34px"><div class="wrap"><div class="sh"><span class="k">Команда</span><h2>Специалисты RIO</h2><p>У каждого риелтора будет своя страница с его объектами и отзывами — клиенты пишут сразу нужному человеку.</p></div><div class="team">' +
      D.team.map(function (a) { return '<div class="ag" id="' + a.id + '"><div class="av">' + a.name[0] + '</div><b>' + esc(a.name) + '</b><span class="rl">' + esc(a.role) + '</span><p>' + esc(a.about) + '</p>' +
        a.reviews.map(function (r) { return '<q>«' + esc(r) + '»</q>'; }).join('') + '<a class="btn wa" style="padding:12px 16px;margin-top:auto" target="_blank" rel="noopener" href="' + wa('Здравствуйте! Хочу связаться с ' + a.name + ' (RIO).') + '">Написать</a></div>'; }).join('') + '</div></div></section>';
    H += '<section style="background:#efe9de"><div class="wrap"><div class="sh"><span class="k">Отзывы</span><h2>Клиенты о команде</h2></div>' + reviewsH(D.reviews) + '</div></section>';
  }
  app.innerHTML = H;

  if (page === 'catalog') {
    var cat = q('cat') || 'all', list = document.getElementById('list');
    function chips() { document.getElementById('chips').innerHTML = D.cats.map(function (c) { return '<button class="chip' + (c.id === cat ? ' on' : '') + '" data-c="' + c.id + '">' + c.name + '<small>' + cnt(c.id) + '</small></button>'; }).join(''); }
    function draw() {
      var mx = +document.getElementById('fPrice').value, so = document.getElementById('fSort').value;
      var a = D.objects.filter(function (o) { return (cat === 'all' || o.cat === cat) && (!mx || o.price <= mx); });
      if (so === 'cheap') a.sort(function (x, y) { return x.price - y.price; }); if (so === 'exp') a.sort(function (x, y) { return y.price - x.price; }); if (so === 'area') a.sort(function (x, y) { return y.area - x.area; });
      list.innerHTML = a.length ? a.map(card).join('') : '<div class="empty" style="grid-column:1/-1">Сейчас в этом разделе нет объектов.<br><br><a class="btn wa" target="_blank" rel="noopener" href="' + wa('Здравствуйте! Ищу: ' + (D.cats.filter(function (c) { return c.id === cat; })[0] || {}).name + '. Подберёте?') + '">Оставить запрос — подберём</a></div>';
      try { history.replaceState(null, '', cat === 'all' ? 'catalog.html' : 'catalog.html?cat=' + cat); } catch (e) {}
    }
    document.getElementById('chips').onclick = function (e) { var b = e.target.closest('.chip'); if (!b) return; cat = b.dataset.c; chips(); draw(); };
    document.getElementById('fPrice').onchange = draw; document.getElementById('fSort').onchange = draw; chips(); draw();
  }
  calcInit(); formInit();
})();
