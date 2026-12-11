(function () {
  var D = window.SITE, page = document.body.dataset.page, app = document.getElementById('app');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸'; }
  function wa(t, num) { return 'https://wa.me/' + (num || D.wa) + '?text=' + encodeURIComponent(t); }
  function q(k) { return new URLSearchParams(location.search).get(k); }
  function agentOf(id) { return D.team.filter(function (a) { return a.id === id; })[0] || D.team[0]; }
  var WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3z"/></svg>';
  var LOGO = '<a class="logo" href="index.html"><span class="mk">5</span><span><b>Пятый Угол</b>агентство недвижимости</span></a>';

  var NAV = [['index.html', 'Главная', 'home'], ['catalog.html', 'Объекты', 'catalog'], ['prodat.html', 'Продать квартиру', 'sell'], ['team.html', 'Команда', 'team'], ['index.html#contacts', 'Контакты', 'x']];
  var navH = NAV.map(function (n) { return '<a href="' + n[0] + '"' + (n[2] === page || (page === 'agent' && n[2] === 'team') ? ' class="on"' : '') + '>' + n[1] + '</a>'; }).join('');
  document.body.insertAdjacentHTML('afterbegin',
    '<div class="demo">Демо-сайт для агентства <b>«Пятый Угол»</b> от <b>SiteMaker</b> · объекты, команда и тексты меняются в админке</div>' +
    '<header class="top"><div class="wrap">' + LOGO + '<nav class="nav">' + navH + '</nav><a class="tbtn" href="' + wa('Здравствуйте! Пишу с сайта «Пятый Угол».') + '" target="_blank" rel="noopener">' + D.phone + '</a>' +
    '<button class="burger" type="button" aria-label="Меню">☰</button></div><nav class="mnav">' + navH + '<a href="tel:+' + D.wa + '">' + D.phone + '</a></nav></header>');
  document.querySelector('.burger').onclick = function () { document.querySelector('.mnav').classList.toggle('on'); };
  document.body.insertAdjacentHTML('beforeend',
    '<footer><div class="wrap"><div>' + LOGO + '<p>Покупка и продажа недвижимости в Уральске, юридическое сопровождение. На рынке ' + D.years + ' лет, ' + D.deals + ' сделок.</p></div>' +
    '<div><b>Офис</b><p>' + esc(D.addr) + '<br>' + D.hours.map(function (h) { return h[0] + ': ' + h[1]; }).join('<br>') + '</p></div>' +
    '<div><b>Связь</b><p><a href="tel:+' + D.wa + '">' + D.phone + '</a><br><a href="' + wa('Здравствуйте!') + '" target="_blank" rel="noopener">WhatsApp</a><br><a href="https://instagram.com/' + D.ig + '" target="_blank" rel="noopener">Instagram @' + D.ig + '</a></p></div></div></footer>' +
    '<a class="fab" href="' + wa('Здравствуйте! Пишу с сайта «Пятый Угол».') + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + WA + '</a>');

  function img(src, alt, o) { return '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy" data-o="' + esc(o || '') + '">'; }
  document.addEventListener('error', function (e) {
    var im = e.target; if (!im || im.tagName !== 'IMG') return;
    if (!im.dataset.r) { im.dataset.r = 1; var s = im.src; setTimeout(function () { im.src = ''; im.src = s; }, 1800); return; }
    var box = document.createElement('div'); box.className = 'img-fb'; box.style.cssText = 'width:100%;height:100%'; box.textContent = im.dataset.o || 'Фото объекта';
    if (im.parentNode) im.parentNode.replaceChild(box, im);
  }, true);

  function cnt(c) { return c === 'all' ? D.objects.length : D.objects.filter(function (o) { return o.cat === c; }).length; }
  function priceH(o) { return o.price ? money(o.price) : 'Цена по запросу'; }
  function meta(o) { return [o.area ? o.area + ' м²' : '', o.floor ? 'этаж ' + o.floor : '', o.district].filter(Boolean).join(' · '); }
  function card(o) {
    return '<a class="obj" href="object.html?id=' + o.id + '"><div class="ph">' + img(o.img, o.title + ', ' + o.district, o.title) + (o.isNew ? '<span class="tag">Новое</span>' : '') + '</div>' +
      '<div class="bd"><div class="pr"' + (o.price ? '' : ' style="font-size:1.05rem"') + '>' + priceH(o) + '</div><div class="nm">' + esc(o.title) + '</div><div class="mt">' + esc(meta(o)) + '</div><span class="go">Подробнее →</span></div></a>';
  }
  function avatar(a) { return a.photo ? '<div class="av ph" style="background-image:url(\'' + esc(a.photo) + '\')"></div>' : '<div class="av">' + a.name[0] + '</div>'; }
  function agentCard(a, full) {
    var n = D.objects.filter(function (o) { return o.agent === a.id; }).length;
    return '<div class="ag">' + avatar(a) + '<b>' + esc(a.name) + '</b><span class="rl">' + esc(a.role) + '</span><p>' + esc(a.about) + '</p>' +
      (full ? a.reviews.slice(0, 1).map(function (r) { return '<q>«' + esc(r) + '»</q>'; }).join('') : '') +
      '<a class="btn dark" style="padding:12px 16px;margin-top:auto" href="agent.html?id=' + a.id + '">Страница риелтора' + (n ? ' · ' + n + ' объект' + (n === 1 ? '' : n < 5 ? 'а' : 'ов') : '') + '</a></div>';
  }
  function moreCard() { return '<div class="more"><b>+' + (D.teamSize - D.team.length) + '</b><span>риелторов команды. У каждого будет своя страница с его объектами, отзывами и кнопкой WhatsApp — добавляются в админке за минуту.</span></div>'; }
  function reviewsH(list) {
    return '<div class="rbig"><b>' + D.rating + '</b><div><div style="color:var(--gold);letter-spacing:2px">★★★★★</div><small style="color:var(--muted)">' + D.reviewsCount + ' оценок в 2ГИС</small></div></div>' +
      '<div class="revs">' + list.map(function (r) { return '<div class="rv"><div class="st">★★★★★</div><p>' + esc(r.text) + '</p><small>' + esc(r.who) + '</small></div>'; }).join('') + '</div>';
  }
  function bonusH() { return '<div class="bonus"><div><h3>Бонус до 100 000 ₸ за рекомендацию</h3><p>Порекомендуйте нас знакомым, которые продают или покупают квартиру, — получите бонус после сделки.</p></div><a class="btn" style="background:#fff;color:#b8301a" target="_blank" rel="noopener" href="' + wa('Здравствуйте! Хочу порекомендовать знакомого и получить бонус.') + '">Порекомендовать</a></div>'; }
  function formH(title, sub, sell) {
    return '<form class="form" id="lead"><h3 style="font-size:1.4rem">' + title + '</h3><p style="margin:0;color:var(--muted)">' + sub + '</p>' +
      '<div class="two"><select name="task">' + (sell ? '<option>Продать</option><option>Оценить квартиру</option><option>Купить</option>' : '<option>Купить</option><option>Продать</option><option>Оценить квартиру</option>') + '<option>Юридическая консультация</option></select>' +
      '<select name="what"><option>1-комнатная</option><option>2-комнатная</option><option>3-комнатная</option><option>Дом</option><option>Участок</option><option>Коммерция</option><option>Готовый бизнес</option></select></div>' +
      '<div class="two"><input name="budget" placeholder="' + (sell ? 'Адрес / район' : 'Бюджет, например 20 млн') + '"><input name="area" placeholder="' + (sell ? 'Площадь, этаж' : 'Район') + '"></div>' +
      '<div class="two"><input name="name" placeholder="Ваше имя" required><input name="phone" placeholder="Телефон" inputmode="tel" required></div>' +
      '<button class="btn wa" type="submit">' + WA.replace('<svg', '<svg style="width:20px;height:20px;fill:#fff"') + ' Отправить в WhatsApp</button></form>';
  }
  function formInit() {
    var f = document.getElementById('lead'); if (!f) return;
    f.onsubmit = function (e) { e.preventDefault(); var v = function (n) { return f.elements[n].value.trim(); };
      window.open(wa('Здравствуйте! Заявка с сайта «Пятый Угол»:\nЗадача: ' + v('task') + '\nОбъект: ' + v('what') + (v('budget') ? '\n' + f.elements.budget.placeholder.split(',')[0] + ': ' + v('budget') : '') + (v('area') ? '\n' + f.elements.area.placeholder.split(',')[0] + ': ' + v('area') : '') + '\nИмя: ' + v('name') + '\nТелефон: ' + v('phone')), '_blank'); };
  }
  function calcH(price) {
    return '<div class="calc"><div>' +
      '<label>Стоимость жилья: <span class="val" id="cP"></span></label><input type="range" id="iP" min="5000000" max="80000000" step="500000" value="' + (price || 20000000) + '">' +
      '<label>Первоначальный взнос: <span class="val" id="cD"></span></label><input type="range" id="iD" min="0" max="50" step="5" value="20">' +
      '<label>Срок: <span class="val" id="cT"></span></label><input type="range" id="iT" min="5" max="25" step="1" value="20">' +
      '<label>Ставка, % годовых: <span class="val" id="cR"></span></label><input type="range" id="iR" min="5" max="25" step="0.5" value="16">' +
      '</div><div class="res"><small>Примерный платёж в месяц</small><b id="cM">—</b><small id="cS"></small>' +
      '<a class="btn gold" id="cBtn" target="_blank" rel="noopener" style="margin-top:10px">Помочь с ипотекой</a><small>Расчёт примерный. Программу подберёт специалист агентства.</small></div></div>';
  }
  function calcInit() {
    var P = document.getElementById('iP'); if (!P) return;
    var Dn = document.getElementById('iD'), T = document.getElementById('iT'), R = document.getElementById('iR');
    function upd() {
      var p = +P.value, d = p * Dn.value / 100, n = T.value * 12, r = R.value / 1200, s = p - d, m = r ? s * r / (1 - Math.pow(1 + r, -n)) : s / n;
      document.getElementById('cP').textContent = money(p); document.getElementById('cD').textContent = Dn.value + '% · ' + money(d);
      document.getElementById('cT').textContent = T.value + ' лет'; document.getElementById('cR').textContent = R.value + '%';
      document.getElementById('cM').textContent = money(m); document.getElementById('cS').textContent = 'Сумма кредита: ' + money(s);
      document.getElementById('cBtn').href = wa('Здравствуйте! Нужна помощь с ипотекой: жильё ' + money(p) + ', взнос ' + Dn.value + '%, срок ' + T.value + ' лет.');
    }
    [P, Dn, T, R].forEach(function (e) { e.oninput = upd; }); upd();
  }
  var STATS = '<div class="stats"><div><b>' + D.deals + '</b><span>успешных сделок</span></div><div><b>' + D.clients + '</b><span>довольных клиентов</span></div><div><b>' + D.rating + ' ★</b><span>' + D.reviewsCount + ' оценок в 2ГИС</span></div></div>';

  var H = '';
  if (page === 'home') {
    H += '<section class="hero"><div class="wrap"><div><span class="pill">📍 Уральск · на рынке ' + D.years + ' лет</span>' +
      '<h1>Найдём для вас <em>лучшее решение</em></h1><p class="lead">Агентство недвижимости «Пятый Угол»: быстро продаём и подбираем жильё, оцениваем по рыночной цене и сопровождаем сделку с юристом — от первого звонка до ключей.</p>' +
      '<div class="cta"><a class="btn gold" href="catalog.html">Смотреть объекты →</a><a class="btn line" style="color:#fff" href="prodat.html">Продать квартиру</a></div>' + STATS + '</div>' +
      '<div class="hgal">' + img(D.photos.team, 'Команда «Пятый Угол»') + img(D.photos.a, 'Квартира') + img(D.photos.b, 'Квартира') + '</div></div></section>';
    H += '<section><div class="wrap"><div class="sh"><span class="k">Каталог</span><h2>Что вы ищете?</h2></div><div class="cats">' +
      D.cats.filter(function (c) { return c.id !== 'all'; }).map(function (c) { var n = cnt(c.id); return '<a class="cat" href="catalog.html?cat=' + c.id + '"><b>' + c.name + '</b><small>' + (n ? n + ' в каталоге' : 'по запросу') + '</small></a>'; }).join('') + '</div></div></section>';
    H += '<section style="padding-top:0"><div class="wrap"><div class="sh" style="display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap"><div><span class="k">Новые объекты</span><h2>Свежие предложения</h2></div><a class="btn dark" href="catalog.html">Все объекты →</a></div><div class="grid">' + D.objects.slice(0, 6).map(card).join('') + '</div></div></section>';
    H += '<section class="dark"><div class="wrap"><div class="sh"><span class="k">Почему мы</span><h2>Продаём быстро — покупаете безопасно</h2></div><div class="steps">' +
      [['Оценка по рынку', 'Называем реальную цену — квартира не висит месяцами'], ['Продажа за недели', 'Клиенты пишут: «проблемную квартиру продали за три недели»'], ['Юрист в сделке', 'Проверяем документы и сопровождаем сделку юридически'], ['Команда ' + D.teamSize + ' человек', 'На каждом этапе с вами профильный специалист']].map(function (s, i) { return '<div class="step"><i>0' + (i + 1) + '</i><h3>' + s[0] + '</h3><p>' + s[1] + '</p></div>'; }).join('') + '</div></div></section>';
    H += '<section><div class="wrap split"><div class="teamph">' + img(D.photos.team, 'Команда «Пятый Угол»') + '</div><div><div class="sh"><span class="k">Команда</span><h2>' + D.teamSize + ' специалиста по недвижимости</h2><p>У каждого риелтора — своя страница с объектами, отзывами и прямой кнопкой WhatsApp. Клиент пишет сразу нужному человеку.</p></div>' +
      '<div class="team" style="grid-template-columns:1fr 1fr">' + D.team.map(function (a) { return agentCard(a, false); }).join('') + '</div><p style="margin-top:16px"><a class="btn line" href="team.html">Вся команда →</a></p></div></div></section>';
    H += '<section style="padding-top:0"><div class="wrap">' + bonusH() + '</div></section>';
    H += '<section style="background:#eceef4"><div class="wrap"><div class="sh"><span class="k">Отзывы</span><h2>Что говорят клиенты</h2></div>' + reviewsH(D.reviews) + '</div></section>';
    H += '<section id="contacts"><div class="wrap split"><div><div class="sh"><span class="k">Заявка</span><h2>Подберём или продадим за вас</h2><p>Оставьте заявку — специалист ответит в WhatsApp.</p></div><ul class="ticks"><li>' + esc(D.addr) + '</li>' + D.hours.map(function (h) { return '<li>' + h[0] + ': ' + h[1] + '</li>'; }).join('') + '<li><a href="tel:+' + D.wa + '">' + D.phone + '</a></li></ul></div>' + formH('Оставить заявку', 'Ответим в течение дня') + '</div></section>';
  }
  if (page === 'catalog') {
    H += '<section style="padding-top:34px"><div class="wrap"><div class="sh"><span class="k">Каталог</span><h2>Объекты «Пятого Угла» в Уральске</h2></div>' +
      '<div class="crmnote">⚙️ <span>Объекты добавляют сами риелторы через админку с телефона — каждый к своей странице.</span></div>' +
      '<div class="filters"><div class="chips" id="chips"></div><select id="fPrice"><option value="0">Любая цена</option><option value="22000000">до 22 млн</option><option value="30000000">до 30 млн</option><option value="50000000">до 50 млн</option></select>' +
      '<select id="fSort"><option value="new">Сначала новые</option><option value="cheap">Сначала дешевле</option><option value="area">По площади</option></select></div><div class="grid" id="list"></div></div></section>';
  }
  if (page === 'object') {
    var o = D.objects.filter(function (x) { return x.id === q('id'); })[0] || D.objects[0], ag = agentOf(o.agent);
    document.title = o.title + ', ' + o.district + ' — «Пятый Угол», Уральск';
    var sp = [o.area ? ['Площадь', o.area + ' м²'] : null, o.floor ? ['Этаж', o.floor] : null, ['Адрес / район', o.district], o.wall ? ['Дом', o.wall] : null, o.year ? ['Год постройки', o.year] : null].filter(Boolean);
    H += '<div class="wrap"><div class="crumbs"><a href="index.html">Главная</a> / <a href="catalog.html?cat=' + o.cat + '">Каталог</a> / ' + esc(o.title) + '</div>' +
      '<div class="op"><div class="ph">' + img(o.img, o.title, o.title) + '</div><div><span class="pill" style="color:#d4461f">' + esc(o.district) + '</span>' +
      '<h1 style="margin-top:12px">' + esc(o.title) + (o.area ? ', ' + o.area + ' м²' : '') + '</h1><div class="pr"' + (o.price ? '' : ' style="font-size:1.4rem"') + '>' + priceH(o) + '</div><dl class="specs">' + sp.map(function (s) { return '<div><dt>' + s[0] + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl>' +
      (o.note ? '<p>' + esc(o.note) + '.</p>' : '') + '<div class="cta"><a class="btn wa" target="_blank" rel="noopener" href="' + wa((o.price ? 'Здравствуйте! Хочу посмотреть объект: ' : 'Здравствуйте! Подскажите цену: ') + o.title + ', ' + o.district + '. ' + location.href) + '">' + (o.price ? 'Записаться на просмотр' : 'Узнать цену') + '</a>' +
      '<a class="btn line" href="https://instagram.com/p/' + o.post + '" target="_blank" rel="noopener">Все фото в Instagram</a></div>' +
      '<div class="box" style="display:flex;gap:14px;align-items:center">' + avatar(ag).replace('class="av', 'style="width:56px;height:56px;flex:none" class="av') + '<div><small style="color:var(--muted)">Объект ведёт</small><br><b>' + esc(ag.name) + '</b><br><a href="agent.html?id=' + ag.id + '" style="color:#d4461f;font-weight:700;text-decoration:none">Страница риелтора →</a></div></div></div></div></div>' +
      '<section style="padding-top:10px"><div class="wrap"><div class="sh"><h2>Платёж в ипотеку</h2></div>' + calcH(o.price) + '</div></section>' +
      '<section style="padding-top:0"><div class="wrap"><div class="sh"><h2>Похожие объекты</h2></div><div class="grid">' + D.objects.filter(function (x) { return x.id !== o.id; }).sort(function (a, b) { return (b.cat === o.cat) - (a.cat === o.cat); }).slice(0, 3).map(card).join('') + '</div></div></section>';
  }
  if (page === 'team') {
    H += '<section style="padding-top:34px"><div class="wrap"><div class="sh"><span class="k">Команда</span><h2>' + D.teamSize + ' специалиста «Пятого Угла»</h2><p>У каждого риелтора своя страница: фото, объекты, отзывы клиентов и прямая кнопка WhatsApp.</p></div>' +
      '<div class="teamph" style="aspect-ratio:16/9;margin-bottom:22px">' + img(D.photos.team, 'Команда «Пятый Угол»') + '</div><div class="team">' + D.team.map(function (a) { return agentCard(a, true); }).join('') + moreCard() + '</div></div></section>';
    H += '<section style="padding-top:0"><div class="wrap">' + bonusH() + '</div></section>';
  }
  if (page === 'agent') {
    var a = agentOf(q('id')), objs = D.objects.filter(function (o) { return o.agent === a.id; });
    document.title = a.name + ' — риелтор «Пятый Угол», Уральск';
    H += '<div class="wrap"><div class="crumbs"><a href="index.html">Главная</a> / <a href="team.html">Команда</a> / ' + esc(a.name) + '</div>' +
      '<div class="aghead"><div class="ph">' + (a.photo ? img(a.photo, a.name) : '<div class="av" style="width:100%;height:100%;border-radius:0;font-size:4rem;background:linear-gradient(135deg,#ff7a3d,#d93a1f);display:grid;place-items:center;color:#fff">' + a.name[0] + '</div>') + '</div>' +
      '<div><span class="pill" style="color:#d4461f">' + esc(a.role) + '</span><h1 style="font-size:clamp(1.8rem,4vw,2.6rem);margin:12px 0 10px">' + esc(a.name) + '</h1><p style="color:var(--muted);max-width:560px">' + esc(a.about) + '</p>' +
      '<div class="cta"><a class="btn wa" target="_blank" rel="noopener" href="' + wa('Здравствуйте, ' + a.name.split(' ')[0] + '! Пишу с сайта «Пятый Угол».') + '">Написать в WhatsApp</a>' + (a.ig ? '<a class="btn line" target="_blank" rel="noopener" href="https://instagram.com/' + a.ig + '">Instagram</a>' : '') + '</div></div></div></div>';
    H += '<section style="padding-top:10px"><div class="wrap"><div class="sh"><h2>Объекты риелтора</h2></div>' + (objs.length ? '<div class="grid">' + objs.map(card).join('') + '</div>' : '<div class="empty">Риелтор добавит свои объекты через админку — они сразу появятся здесь.</div>') + '</div></section>';
    if (a.reviews.length) H += '<section style="background:#eceef4"><div class="wrap"><div class="sh"><h2>Что пишут клиенты</h2></div><div class="revs">' + a.reviews.map(function (r) { return '<div class="rv"><div class="st">★★★★★</div><p>' + esc(r) + '</p><small>Клиент, отзыв в 2ГИС</small></div>'; }).join('') + '</div></div></section>';
  }
  if (page === 'sell') {
    H += '<section class="hero"><div class="wrap"><div><span class="pill">Продажа недвижимости в Уральске</span><h1>Продадим вашу квартиру <em>быстро и по рыночной цене</em></h1>' +
      '<p class="lead">Оценим по рынку, сделаем фото и рекламу, проведём показы и сделку с юридическим сопровождением. Клиенты пишут: «проблемную квартиру продали за три недели».</p>' +
      '<div class="cta"><a class="btn gold" href="#form">Оценить квартиру бесплатно</a></div>' + STATS + '</div><div class="hgal">' + img(D.photos.c, 'Квартира') + img(D.photos.a, 'Квартира') + img(D.photos.b, 'Квартира') + '</div></div></section>';
    H += '<section class="dark"><div class="wrap"><div class="sh"><span class="k">Как продаём</span><h2>4 шага до сделки</h2></div><div class="steps">' +
      [['Оценка', 'Смотрим квартиру и называем реальную рыночную цену'], ['Реклама', 'Фото, видео, Instagram агентства и риелторов, площадки'], ['Показы', 'Сами проводим показы и торгуемся за вашу цену'], ['Сделка', 'Юрист проверяет документы и ведёт сделку до расчёта']].map(function (s, i) { return '<div class="step"><i>0' + (i + 1) + '</i><h3>' + s[0] + '</h3><p>' + s[1] + '</p></div>'; }).join('') + '</div></div></section>';
    H += '<section><div class="wrap"><div class="sh"><span class="k">Отзывы</span><h2>Нам доверили продажу</h2></div>' + reviewsH(D.reviews.slice(0, 3)) + '</div></section>';
    H += '<section style="padding-top:0" id="form"><div class="wrap split"><div>' + bonusH() + '</div>' + formH('Оценить мою квартиру', 'Специалист свяжется в WhatsApp', 1) + '</div></section>';
  }
  app.innerHTML = H;

  if (page === 'catalog') {
    var cat = q('cat') || 'all', list = document.getElementById('list');
    function chips() { document.getElementById('chips').innerHTML = D.cats.map(function (c) { return '<button class="chip' + (c.id === cat ? ' on' : '') + '" data-c="' + c.id + '">' + c.name + '<small>' + cnt(c.id) + '</small></button>'; }).join(''); }
    function draw() {
      var mx = +document.getElementById('fPrice').value, so = document.getElementById('fSort').value;
      var a = D.objects.filter(function (o) { return (cat === 'all' || o.cat === cat) && (!mx || (o.price && o.price <= mx)); });
      if (so === 'cheap') a.sort(function (x, y) { return (x.price || 9e12) - (y.price || 9e12); }); if (so === 'area') a.sort(function (x, y) { return (y.area || 0) - (x.area || 0); });
      list.innerHTML = a.length ? a.map(card).join('') : '<div class="empty" style="grid-column:1/-1">Сейчас в этом разделе нет объектов на сайте.<br><br><a class="btn wa" target="_blank" rel="noopener" href="' + wa('Здравствуйте! Ищу: ' + (D.cats.filter(function (c) { return c.id === cat; })[0] || {}).name + '. Подберёте?') + '">Оставить запрос — подберём</a></div>';
      try { history.replaceState(null, '', cat === 'all' ? 'catalog.html' : 'catalog.html?cat=' + cat); } catch (e) {}
    }
    document.getElementById('chips').onclick = function (e) { var b = e.target.closest('.chip'); if (!b) return; cat = b.dataset.c; chips(); draw(); };
    document.getElementById('fPrice').onchange = draw; document.getElementById('fSort').onchange = draw; chips(); draw();
  }
  calcInit(); formInit();
})();
