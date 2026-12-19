/* Тан-век — каталог, карточка объекта, формы в WhatsApp, ипотечный калькулятор, избранное, настройки */
(function () {
  'use strict';
  var A = window.AV, ALL = window.OBJ || [], O = ALL.filter(function (o) { return !o.status || o.status === 'active'; }), SOLD = ALL.filter(function (o) { return o.status === 'sold'; }), ADDR0 = 'Павлодар, пр. Нурсултана Назарбаева, 21/1, офис 108, 1 этаж';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LS = function (k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  var nf = function (n) { return Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' '); };
  var money = function (n) { return n ? nf(n) + ' ₸' : 'Цена по запросу'; };
  var mln = function (n) { var m = n / 1e6; return m.toFixed(m < 10 ? 2 : 1).replace(/\.?0+$/, '').replace('.', ',') + ' млн ₸'; };
  var tel = function (p) { return 'tel:+' + String(p).replace(/\D/g, ''); };
  var wa = function (text, num) { return 'https://wa.me/' + (num || A.wa) + '?text=' + encodeURIComponent(text); };
  var TYPE = { flat: 'Квартира', 'new': 'Новостройка', house: 'Дом', com: 'Коммерция' };
  var agent = function (id) { return A.team.filter(function (t) { return t.id === id; })[0] || A.team[0]; };
  var PU = function (k) { return k.indexOf('/') > -1 ? k : (window.AV_API || '') + '/p/' + k; };
  var pics = function (o, s) { var r = []; if (Array.isArray(o.photos)) return o.photos.map(function (p) { return PU(s ? (p.t || p.b) : p.b); }); if (o.photos) for (var i = 1; i <= o.photos.n; i++) r.push('img/' + o.photos.dir + '/' + i + (s ? '-s' : '') + '.webp'); return r; };
  var isRent = function (o) { return (o.tags || []).indexOf('Аренда') >= 0; };
  var roomsTxt = function (o) { return o.type === 'com' ? 'Коммерция' : (o.rooms ? o.rooms + (o.type === 'house' ? ' комн.' : '-комн.') : (TYPE[o.type])); };
  var toast = function (t) { var el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('on'); }, 2200); };

  /* ---------- тексты и контакты из админки ---------- */
  var T = A.t || {};
  var RVW = function (n) { n = Math.abs(+n) || 0; var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'оценка' : (a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'оценки' : 'оценок'); };
  var XN = function (k, d, lo, hi) { var v = parseFloat(String(T[k] || '').replace(',', '.')); return isFinite(v) && v >= lo && v <= hi ? v : d; };
  var M_RATE = XN('x_rate', 16, 1, 40), M_DOWN = XN('x_down', 20, 0, 90), M_YEARS = XN('x_years', 15, 1, 30);
  var DOC_T = T.x_seo_t || document.title;
  if (T.x_seo_t) document.title = DOC_T;
  if (T.x_seo_d) { var md = $('meta[name="description"]'); if (md) md.setAttribute('content', T.x_seo_d); }
  String(T.x_hide || '').split(',').forEach(function (id) { id = id.trim(); if (!/^[a-z]{2,12}$/.test(id) || id === 'objects' || id === 'contacts') return; var sc = document.getElementById(id); if (sc && sc.tagName === 'SECTION') { sc.hidden = true; sc.setAttribute('data-off', '1'); $$('a[href="#' + id + '"]').forEach(function (a) { a.hidden = true; a.style.display = 'none'; }); } });
  $$('[data-t]').forEach(function (el) { var v = T[el.getAttribute('data-t')]; if (v) el.textContent = v; });
  $$('a[href^="tel:"]').forEach(function (x) { x.href = tel(A.phone); });
  (function () {
    var hp = $('#hdrPh'), rt = $('#rate'), sc = $('#score'), ig = $('#cIg'), mp = $('#map'), rev = String(A.gis || '').replace(/\/$/, '') + '/tab/reviews';
    if (hp) hp.textContent = A.phone;
    if (rt) { rt.href = rev; rt.innerHTML = '<b>' + esc(A.rating) + '</b><span>' + esc(A.reviews_n) + ' ' + RVW(A.reviews_n) + ' в 2ГИС</span>'; }
    if (sc) { sc.href = rev; sc.innerHTML = '<b>' + esc(A.rating) + '</b><span>★★★★★<br>' + esc(A.reviews_n) + ' ' + RVW(A.reviews_n) + ' в 2ГИС →</span>'; }
    if (ig && A.insta) { ig.href = 'https://instagram.com/' + A.insta; ig.textContent = '@' + A.insta; }
    if (mp && A.address && A.address !== ADDR0) mp.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(A.address) + '&z=16&output=embed';
  })();
  var HIT = function (k, o) { try { if (window.AV_API && navigator.sendBeacon) navigator.sendBeacon(window.AV_API + '/hit', JSON.stringify(o ? { k: k, o: o } : { k: k })); } catch (e) {} };
  // заявка в админку: true — сохранена на сервере, false — сервер недоступен (тогда остаётся WhatsApp)
  var LEAD = function (d) { if (!window.AV_API || !window.fetch) return Promise.resolve(false); return fetch(window.AV_API + '/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), keepalive: true }).then(function (r) { return r.ok; }).catch(function () { return false; }); };
  var phoneOk = function (inp) { var n = String(inp.value).replace(/\D/g, '').length; if (n >= 10 && n <= 15) return true; inp.focus(); toast('Укажите номер телефона полностью'); return false; };
  try { if (!sessionStorage.getItem('tv_v')) { sessionStorage.setItem('tv_v', '1'); HIT('visit'); } } catch (e) {}
  document.addEventListener('click', function (e) { var x = e.target.closest && e.target.closest('a[href]'); if (!x) return; var oid = cur && x.closest('#objModal') ? cur.id : ''; if (x.closest('.ad')) HIT('ad'); else if (x.href.indexOf('wa.me/') > -1) HIT('wa', oid); else if (x.href.indexOf('tel:') === 0) HIT('call', oid); }, true);

  /* ---------- общие ссылки ---------- */
  $$('[data-wa]').forEach(function (a) { a.href = wa(a.getAttribute('data-wa')); a.target = '_blank'; a.rel = 'noopener'; });
  $('#yr').textContent = new Date().getFullYear();
  $('#stN').textContent = O.length;
  $('#cAddr').textContent = A.address; $('#cHours').textContent = A.hours;
  $('#cPh1').textContent = A.phone; $('#cPh1').href = tel(A.phone);
  $('#cPh2').textContent = (A.phone2 && A.phone2 !== A.phone ? A.phone2 + ' · ' : '') + 'написать в WhatsApp'; $('#cPh2').href = wa('Здравствуйте! Пишу с сайта «Тан-век»'); $('#cPh2').target = '_blank';
  (function openNow() {
    var d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Almaty' })), h = d.getHours() + d.getMinutes() / 60, wd = d.getDay(), on = wd >= 1 && wd <= 5 && h >= 10 && h < 18;
    $('#openNow').textContent = on ? 'сейчас открыто' : 'сейчас закрыто — пишите в WhatsApp';
    if (!on) $('.contact .dot').classList.add('off');
  })();

  /* ---------- шапка ---------- */
  var hdr = $('#hdr');
  addEventListener('scroll', function () { hdr.classList.toggle('sc', scrollY > 10); }, { passive: true });
  $('#burger').onclick = function () { document.body.classList.toggle('menu-open'); };
  $$('#nav a').forEach(function (a) { a.onclick = function () { document.body.classList.remove('menu-open'); }; });

  /* ---------- избранное ---------- */
  var favs = LS('tv_favs') || [];
  var onlyFav = false;
  function favUpd() { var n = $('#favN'); n.textContent = favs.length; n.hidden = !favs.length; }
  function toggleFav(id) {
    var i = favs.indexOf(id);
    if (i < 0) { favs.push(id); toast('Добавлено в избранное'); } else { favs.splice(i, 1); toast('Убрано из избранного'); }
    LS('tv_favs', favs); favUpd(); render();
    $$('[data-fav="' + id + '"]').forEach(function (b) { b.classList.toggle('on', favs.indexOf(id) >= 0); });
  }
  $('[data-favs]').onclick = function () {
    if (!favs.length) { toast('Нажмите ♥ на объекте, чтобы сохранить его'); return; }
    onlyFav = !onlyFav; render(); location.hash = 'objects';
  };
  favUpd();

  /* ---------- обложка без фото ---------- */
  function cover(o) {
    var big = o.type === 'com' ? 'Коммерция' : (o.type === 'house' ? 'Дом' : (o.rooms ? o.rooms + '-комнатная' : 'Квартира'));
    return '<div class="cover"><p>' + esc(o.jk || TYPE[o.type]) + '</p><h4>' + esc(big) + (o.area ? ', ' + nf(o.area) + ' м²' : '') + '</h4>' +
      (o.video ? '<span class="vid"><svg><use href="#i-play"/></svg>Видео-обзор внутри</span>' : '') + '</div>';
  }

  /* ---------- каталог ---------- */
  var F = { type: 'all', rooms: 0, max: 0, q: '', sort: 'top' }, STEP = 12, shown = STEP;
  function seg(id, key, num) {
    $$('#' + id + ' button').forEach(function (b) {
      b.onclick = function () { $$('#' + id + ' button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); F[key] = num ? +b.dataset.v : b.dataset.v; onlyFav = false; shown = STEP; render(); };
    });
  }
  seg('fType', 'type'); seg('fRooms', 'rooms', 1);
  $('#fMax').oninput = function () { F.max = +this.value * 1e6 || 0; shown = STEP; render(); };
  $('#fQ').oninput = function () { F.q = this.value.trim().toLowerCase(); shown = STEP; render(); };
  $('#fSort').onchange = function () { F.sort = this.value; shown = STEP; render(); };
  $('#moreBtn').onclick = function () { shown += STEP; render(); };

  function card(o, i) {
    var ph = pics(o, true), big = i === 0 && ph.length && F.type === 'all' && !F.rooms && !F.max && !F.q && F.sort === 'top' && !onlyFav, fav = favs.indexOf(o.id) >= 0, b = [];
    if ((o.tags || []).indexOf('Цена снижена') >= 0) b.push('<span class="bdg g">Цена снижена</span>'); else if (o.top) b.push('<span class="bdg g">Лучшее предложение</span>');
    b.push('<span class="bdg">' + (isRent(o) ? 'Аренда' : TYPE[o.type]) + '</span>');
    var sp = [];
    if (o.area) sp.push('<span><b>' + nf(o.area) + '</b> м²</span>');
    if (o.land) sp.push('<span><b>' + String(o.land).replace('.', ',') + '</b> сот.</span>');
    if (o.floor) sp.push('<span>этаж <b>' + o.floor + '/' + o.floors + '</b></span>');
    else if (o.floors && o.type === 'house') sp.push('<span><b>' + o.floors + '</b> эт.</span>');
    if (o.year) sp.push('<span><b>' + o.year + '</b> г.</span>');
    var rent = isRent(o), per = rent ? (o.price ? '<small>в месяц</small>' : '') : (o.price && o.area && o.type !== 'com' ? '<small>' + nf(o.price / o.area) + ' ₸/м²</small>' : '');
    return '<article class="oc' + (big ? ' big' : '') + '" data-open="' + o.id + '" tabindex="0">' +
      '<div class="oc-img">' + (ph.length ? '<img src="' + (big ? pics(o)[0] : ph[0]) + '" alt="' + esc(o.title + ', ' + o.addr) + '" loading="lazy">' : cover(o)) +
      '<div class="oc-badges">' + b.join('') + '</div>' +
      '<button class="oc-fav' + (fav ? ' on' : '') + '" data-fav="' + o.id + '" aria-label="В избранное"><svg><use href="#i-heart"/></svg></button>' +
      (ph.length ? '<span class="oc-n">' + ph.length + ' фото</span>' : '') + '</div>' +
      '<div class="oc-b"><div class="oc-price">' + (o.price ? (rent ? money(o.price) : mln(o.price)) : 'Цена по запросу') + per + '</div>' +
      '<div class="oc-t">' + esc(o.title) + '</div>' +
      '<div class="oc-a"><svg><use href="#i-pin"/></svg>' + esc((o.jk && o.title.indexOf('ЖК') < 0 ? o.jk + ' · ' : '') + o.addr) + '</div>' +
      (big ? '<div class="oc-x">' + (o.text ? '<p>' + esc(o.text) + '</p>' : '') + '<ul>' + (o.feat || []).slice(0, 4).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul><span class="oc-go">Смотреть объект →</span></div>' : '') +
      '<div class="oc-sp">' + sp.join('') + '</div></div></article>';
  }
  function list() {
    var r = O.filter(function (o) {
      if (onlyFav) return favs.indexOf(o.id) >= 0;
      if (F.type !== 'all' && o.type !== F.type) return false;
      if (F.rooms && (F.rooms === 4 ? (o.rooms || 0) < 4 : o.rooms !== F.rooms)) return false;
      if (F.max && (!o.price || o.price > F.max)) return false;
      if (F.q && (o.title + ' ' + (o.jk || '') + ' ' + o.addr + ' ' + (o.tags || []).join(' ')).toLowerCase().indexOf(F.q) < 0) return false;
      return true;
    });
    var s = F.sort;
    r.sort(function (a, b) {
      if (s === 'cheap') return (a.price || 9e12) - (b.price || 9e12);
      if (s === 'exp') return (b.price || 0) - (a.price || 0);
      if (s === 'area') return (b.area || 0) - (a.area || 0);
      return (pics(b).length ? 1 : 0) - (pics(a).length ? 1 : 0) || (b.top ? 1 : 0) - (a.top ? 1 : 0);
    });
    return r;
  }
  function render() {
    var r = list();
    $('#found').innerHTML = onlyFav ? '♥ Избранное: <b>' + r.length + '</b> · <a href="#objects" id="allBack" style="color:var(--ac);font-weight:600;border-bottom:1px solid">показать все</a>' : 'Найдено объектов: <b>' + r.length + '</b>';
    var back = $('#allBack'); if (back) back.onclick = function (e) { e.preventDefault(); onlyFav = false; render(); };
    var mb = $('#more'); mb.hidden = r.length <= shown; if (!mb.hidden) $('#moreBtn').textContent = 'Показать ещё ' + Math.min(STEP, r.length - shown) + ' из ' + (r.length - shown);
    $('#grid').innerHTML = r.length ? r.slice(0, shown).map(card).join('') : '<div class="empty">Под эти условия на сайте пока ничего нет.<br>Напишите нам — подберём из базы агентства.<br><br><a class="btn btn-g sm" target="_blank" rel="noopener" href="' + wa('Здравствуйте! Ищу недвижимость, на сайте не нашёл подходящий вариант') + '">Написать в WhatsApp</a></div>';
  }
  render();
  $('#grid').addEventListener('click', function (e) {
    var f = e.target.closest('[data-fav]'); if (f) { e.stopPropagation(); toggleFav(f.dataset.fav); return; }
    var c = e.target.closest('[data-open]'); if (c) location.hash = '#/o/' + c.dataset.open;
  });
  $('#grid').addEventListener('keydown', function (e) { var c = e.target.closest('[data-open]'); if (c && e.key === 'Enter') location.hash = '#/o/' + c.dataset.open; });

  /* ---------- первый экран: разделы каталога и фото объекта ---------- */
  (function () {
    var names = { flat: 'Квартиры', 'new': 'Новостройки', house: 'Дома', com: 'Коммерция' }, h = '';
    Object.keys(names).forEach(function (k) { var n = O.filter(function (o) { return o.type === k; }).length; if (n) h += '<button type="button" data-cat="' + k + '">' + names[k] + '<small>' + n + '</small></button>'; });
    var c = $('#cats'); c.innerHTML = h;
    c.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]'); if (!b) return;
      var t = $('#fType button[data-v="' + b.dataset.cat + '"]'); if (t) t.click();
      $('#objects').scrollIntoView({ behavior: 'smooth' });
    });
    var f = O.filter(function (o) { return o.id === T.x_hero && pics(o).length; })[0] || O.filter(function (o) { return pics(o).length; }).sort(function (a, b) { return (b.top ? 1 : 0) - (a.top ? 1 : 0) || (b.price || 0) - (a.price || 0); })[0], hp = $('#heroPic');
    if (f && hp) {
      hp.href = '#/o/' + f.id; hp.hidden = false; $('#heroIn').classList.add('pic');
      hp.innerHTML = '<img src="' + pics(f)[0] + '" alt="' + esc(f.title + ', ' + f.addr) + '"><span><i style="font-style:normal">' + esc(f.title + (f.addr ? ', ' + f.addr : '')) + '</i>' + (f.price ? '<b>' + mln(f.price) + '</b>' : '') + '</span>';
    }
  })();

  /* ---------- карточка объекта ---------- */
  var cur = null, gi = 0, lastY = 0;
  function payment(p) { var loan = p * (1 - M_DOWN / 100), r = M_RATE / 1200, n = M_YEARS * 12; return loan * r / (1 - Math.pow(1 + r, -n)); }
  var yrs = function (t) { return t + ' ' + (t % 10 === 1 && t !== 11 ? 'год' : (t % 10 > 1 && t % 10 < 5 && (t < 10 || t > 20) ? 'года' : 'лет')); };
  function openObj(id) {
    var o = O.filter(function (x) { return x.id === id; })[0]; if (!o) return;
    HIT('obj', o.id);
    cur = o; gi = 0;
    var ph = pics(o), ag = agent(o.agent), sp = [];
    var add = function (k, v) { if (v) sp.push('<div><span>' + k + '</span><b>' + v + '</b></div>'); };
    var rent = isRent(o);
    add('Тип', rent ? 'Аренда' : TYPE[o.type]); add('Комнат', o.rooms || '');
    add('Площадь', o.area ? nf(o.area) + ' м²' : ''); add('Кухня', o.kitchen ? o.kitchen + ' м²' : '');
    add('Участок', o.land ? String(o.land).replace('.', ',') + ' сот.' : '');
    add('Этаж', o.floor ? o.floor + ' из ' + o.floors : (o.floors && o.type === 'house' ? o.floors + ' этажа' : ''));
    add('Дом', [o.wall, o.year ? o.year + ' г.' : ''].filter(Boolean).join(', '));
    add('Цена за м²', !rent && o.price && o.area && o.type !== 'com' ? nf(o.price / o.area) + ' ₸' : '');
    var msg = 'Здравствуйте! Хочу записаться на просмотр: ' + o.title + (o.jk ? ', ' + o.jk : '') + ', ' + o.addr + (o.price ? ' — ' + money(o.price) + (rent ? ' в месяц' : '') : '') + '. ' + location.href.split('#')[0] + '#/o/' + o.id;
    var gal = ph.length
      ? '<div class="gal-main" id="galMain"><img id="galImg" src="' + ph[0] + '" alt="' + esc(o.title) + '">' + (ph.length > 1 ? '<button class="gal-nav p" data-g="-1" aria-label="Назад">‹</button><button class="gal-nav n" data-g="1" aria-label="Вперёд">›</button>' : '') + '</div>' +
        '<div class="thumbs">' + pics(o, true).map(function (s, i) { return '<img src="' + s + '" data-ti="' + i + '" class="' + (i ? '' : 'on') + '" alt="">'; }).join('') + '</div>'
      : '<div class="gal-main">' + cover(o) + (o.video ? '<a class="gal-play" target="_blank" rel="noopener" href="https://www.instagram.com/reel/' + o.video + '/"><svg><use href="#i-play"/></svg>Смотреть видео-обзор</a>' : '') + '</div>';
    $('#objBody').innerHTML = '<div class="ob"><div class="gal">' + gal + '</div><div class="ob-i">' +
      '<span class="jk">' + esc(o.jk || (rent ? 'Аренда' : TYPE[o.type])) + ' · Павлодар' + '</span><h3>' + esc(o.title) + '</h3>' +
      '<div class="oc-a"><svg><use href="#i-pin"/></svg>' + esc(o.addr) + '</div>' +
      '<div class="ob-price"><b>' + money(o.price) + '</b>' + (rent && o.price ? '<span>в месяц</span>' : '') + ((o.tags || []).indexOf('Торг') >= 0 ? '<span>торг возможен</span>' : '') + '</div>' +
      '<div class="specs">' + sp.join('') + '</div>' +
      (o.text ? '<p class="ob-txt">' + esc(o.text) + '</p>' : '') +
      '<ul class="feat">' + (o.feat || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
      (o.price && o.type !== 'com' && !rent ? '<div class="ob-mort">В ипотеку — примерно <b>' + nf(payment(o.price)) + ' ₸/мес</b> <span class="muted">(взнос ' + M_DOWN + '%, ' + yrs(M_YEARS) + ', ' + String(M_RATE).replace('.', ',') + '%)</span> · <a href="#mortgage" data-mort="' + o.price + '" style="color:var(--ac);font-weight:600">посчитать свой вариант</a></div>' : '') +
      '<div class="ob-btns"><a class="btn btn-g w2" target="_blank" rel="noopener" href="' + wa(msg) + '"><svg><use href="#i-wa"/></svg>Записаться на просмотр</a>' +
      '<a class="btn btn-o" href="' + tel(ag.phone) + '"><svg><use href="#i-ph"/></svg>Позвонить</a>' +
      (o.video ? '<a class="btn btn-o" target="_blank" rel="noopener" href="https://www.instagram.com/reel/' + o.video + '/"><svg><use href="#i-play"/></svg>Видео-обзор</a>' : ph.length ? '' : '<a class="btn btn-o" target="_blank" rel="noopener" href="' + wa('Здравствуйте! Пришлите, пожалуйста, фото и подробности: ' + o.title + ', ' + o.addr) + '">Запросить фото</a>') + '</div>' +
      '<form class="ob-cb" id="obCb"><label>Или оставьте номер — перезвоним по этому объекту</label><div><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 7__ ___ __ __" aria-label="Ваш телефон"><button class="btn btn-o" type="submit">Жду звонка</button></div></form>' +
      '<div class="ob-ag"><i>' + ag.name[0] + '</i><div><b>' + esc(ag.name) + '</b><small>' + esc(ag.role) + ' · «Тан-век»</small></div></div>' +
      '<div class="ob-sm"><button data-fav="' + o.id + '" class="' + (favs.indexOf(o.id) >= 0 ? 'on' : '') + '">♥ В избранное</button><button data-share>↗ Поделиться</button></div>' +
      '</div></div>';
    var m = $('#objModal'); m.hidden = false; document.body.style.overflow = 'hidden';
    $('.obj-box').scrollTop = 0;
    document.title = o.title + ', ' + o.addr + ' — Тан-век';
    $('#obCb').onsubmit = function (e) {
      e.preventDefault(); var f = this, btn = $('button', f); if (!phoneOk(f.phone)) return;
      var txt = 'Перезвоните по объекту: ' + o.title + (o.jk ? ', ' + o.jk : '') + ', ' + o.addr + (o.price ? ' — ' + money(o.price) : '');
      btn.disabled = true;
      LEAD({ kind: 'view', phone: f.phone.value, obj: o.id, msg: txt }).then(function (ok) {
        btn.disabled = false;
        if (ok) { f.classList.add('ok'); $('label', f).textContent = 'Заявка принята. Перезвоним вам в рабочее время.'; }
        else { HIT('wa', o.id); open(wa('Здравствуйте! ' + txt + '. Мой номер: ' + f.phone.value), '_blank'); }
      });
    };
  }
  function closeObj() {
    $('#objModal').hidden = true; document.body.style.overflow = ''; cur = null;
    document.title = DOC_T;
  }
  function setG(i) {
    var ph = pics(cur); if (!ph.length) return; gi = (i + ph.length) % ph.length;
    $('#galImg').src = ph[gi]; $$('.thumbs img').forEach(function (t, k) { t.classList.toggle('on', k === gi); });
    var t = $('.thumbs img.on'); if (t) t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }
  $('#objModal').addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('[data-close]')) { history.length > 1 && /^#\/o\//.test(location.hash) ? history.back() : (location.hash = 'objects'); return; }
    var g = t.closest('[data-g]'); if (g) { e.stopPropagation(); setG(gi + +g.dataset.g); return; }
    var th = t.closest('[data-ti]'); if (th) { setG(+th.dataset.ti); return; }
    if (t.id === 'galImg') { openLb(gi); return; }
    var f = t.closest('[data-fav]'); if (f) { toggleFav(f.dataset.fav); return; }
    if (t.closest('[data-share]')) { share(); return; }
    var mo = t.closest('[data-mort]'); if (mo) { setCalc(+mo.dataset.mort); closeObj(); }
  });
  function share() {
    var url = location.href, title = cur.title + ', ' + cur.addr;
    if (navigator.share) navigator.share({ title: title, url: url }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast('Ссылка скопирована'); });
  }
  // свайп по галерее
  (function () {
    var x0 = null;
    $('#objModal').addEventListener('touchstart', function (e) { if (e.target.closest('#galMain')) x0 = e.touches[0].clientX; }, { passive: true });
    $('#objModal').addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) setG(gi + (dx < 0 ? 1 : -1)); x0 = null; }, { passive: true });
  })();

  /* ---------- лайтбокс ---------- */
  var lb = $('#lb'), li = 0;
  function openLb(i) { li = i; lb.hidden = false; lbSet(); }
  function lbSet() { var ph = pics(cur); li = (li + ph.length) % ph.length; $('img', lb).src = ph[li]; $('.lb-c', lb).textContent = (li + 1) + ' / ' + ph.length; }
  lb.addEventListener('click', function (e) {
    if (e.target.closest('[data-lbp]')) { li--; lbSet(); } else if (e.target.closest('[data-lbn]')) { li++; lbSet(); } else if (e.target.tagName !== 'IMG') lb.hidden = true;
  });
  addEventListener('keydown', function (e) {
    if (!lb.hidden) { if (e.key === 'Escape') lb.hidden = true; if (e.key === 'ArrowRight') { li++; lbSet(); } if (e.key === 'ArrowLeft') { li--; lbSet(); } return; }
    if (cur) { if (e.key === 'Escape') $('#objModal [data-close]').click(); if (e.key === 'ArrowRight') setG(gi + 1); if (e.key === 'ArrowLeft') setG(gi - 1); }
    if (!$('#setModal').hidden && e.key === 'Escape') closeSet();
  });

  /* ---------- роутинг ---------- */
  function route() {
    var m = location.hash.match(/^#\/o\/([\w-]+)/);
    if (m) { if (!cur) lastY = scrollY; openObj(m[1]); }
    else if (cur) { closeObj(); }
  }
  addEventListener('hashchange', route); route();

  /* ---------- формы в WhatsApp ---------- */
  $$('.form .seg').forEach(function (s) {
    $$('button', s).forEach(function (b) { b.onclick = function () { $$('button', s).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); }; });
  });
  function segVal(f, n) { var b = $('.seg[data-name="' + n + '"] .on', f); return b ? b.textContent : ''; }
  $('#pickForm').onsubmit = function (e) {
    e.preventDefault(); var f = this;
    var t = 'Здравствуйте! Хочу подборку с сайта «Тан-век».\nИщу: ' + segVal(f, 'what') + ', комнат: ' + segVal(f, 'rooms') +
      (f.budget.value ? '\nБюджет до: ' + f.budget.value + ' млн ₸' : '') + (f.area.value ? '\nРайон / ЖК: ' + f.area.value : '') + (f.name.value ? '\nМеня зовут: ' + f.name.value : '');
    if (!phoneOk(f.phone)) return;
    LEAD({ kind: 'pick', name: f.name.value, phone: f.phone.value, msg: t.replace(/^Здравствуйте! /, '') }).then(function (ok) { if (ok) toast('Заявка принята. Мы свяжемся с вами'); });
    HIT('wa'); open(wa(t + '\nМой номер: ' + f.phone.value), '_blank');
  };
  $('#sellForm').onsubmit = function (e) {
    e.preventDefault(); var f = this;
    var t = 'Здравствуйте! Хочу продать ' + segVal(f, 'what').toLowerCase() + ' — нужна оценка.' + (f.addr.value ? '\nАдрес: ' + f.addr.value : '') +
      (f.area.value ? '\nПлощадь: ' + f.area.value + ' м²' : '') + (f.price.value ? '\nЖелаемая цена: ' + f.price.value + ' млн ₸' : '') + (f.name.value ? '\nМеня зовут: ' + f.name.value : '');
    if (!phoneOk(f.phone)) return;
    LEAD({ kind: 'sell', name: f.name.value, phone: f.phone.value, msg: t.replace(/^Здравствуйте! /, '') }).then(function (ok) { if (ok) toast('Заявка принята. Мы свяжемся с вами'); });
    HIT('wa'); open(wa(t + '\nМой номер: ' + f.phone.value), '_blank');
  };

  /* ---------- услуги, команда, отзывы, вопросы ---------- */
  var SV = A.sv || [];
  $('#svc').innerHTML = SV.map(function (s) { return '<div class="sv rv-in"><i>' + esc(s[0]) + '</i><b>' + esc(s[1]) + '</b><p>' + esc(s[2]) + '</p><a target="_blank" rel="noopener" href="' + wa('Здравствуйте! ' + s[3]) + '">Обсудить в WhatsApp</a></div>'; }).join('');
  $('#teamGrid').innerHTML = A.team.map(function (t) {
    return '<div class="tm rv-in"><div class="av">' + (t.photo ? '<img src="' + esc(PU(t.photo)) + '" alt="">' : esc(String(t.name || '?').charAt(0))) + '</div><div><b>' + esc(t.name) + '</b><small>' + esc(t.role) + '</small><p>' + esc(t.note) + '</p>' +
      '<div class="tl"><a href="' + tel(t.phone) + '"><svg><use href="#i-ph"/></svg>' + esc(t.phone) + '</a></div></div></div>';
  }).join('');
  $('#revs').innerHTML = A.reviews.map(function (r) {
    var ini = r.name.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2);
    return '<div class="rv rv-in"><span class="st">★★★★★</span><q>' + esc(r.text) + '</q><div class="who"><i>' + ini + '</i><div>' + esc(r.name) + '<small>отзыв в 2ГИС</small></div></div></div>';
  }).join('');
  var ADS = (A.ads || []).filter(function (x) { return x && x.title; });
  if (!ADS.length) for (var ai = 0; ai < 30 && T['ad' + ai]; ai++) { try { var ax = JSON.parse(T['ad' + ai]); if (ax && ax.title) ADS.push(ax); } catch (e) {} }
  ADS.forEach(function (x) { if (!/^https?:\/\//i.test(x.url || '')) x.url = ''; if (!/^[0-9a-f-]{36}\.jpg$/.test(x.photo || '')) x.photo = ''; });
  if (ADS.length) {
    $('#partners').hidden = false;
    $('#adsGrid').innerHTML = ADS.map(function (x) {
      var d = String(x.phone || '').replace(/\D/g, '').replace(/^8(\d{10})$/, '7$1'), b = [];
      if (d) b.push('<a class="btn btn-g sm" target="_blank" rel="noopener" href="https://wa.me/' + d + '?text=' + encodeURIComponent('Здравствуйте! Увидел вас на сайте агентства «Тан-век»') + '"><svg><use href="#i-wa"/></svg>WhatsApp</a>', '<a class="btn btn-o sm" href="tel:+' + d + '"><svg><use href="#i-ph"/></svg>Позвонить</a>');
      if (x.url) b.push('<a class="btn btn-o sm" target="_blank" rel="noopener nofollow" href="' + esc(x.url) + '">' + (/instagram\.com/i.test(x.url) ? 'Instagram' : 'Сайт') + '</a>');
      return '<article class="ad"><div class="ad-img">' + (x.photo ? '<img src="' + esc(PU(x.photo)) + '" alt="' + esc(x.title) + '" loading="lazy">' : '<div class="cover"><h4>' + esc(x.title) + '</h4></div>') + (x.tag ? '<span class="bdg">' + esc(x.tag) + '</span>' : '') + '</div>' +
        (x.photo ? '<b>' + esc(x.title) + '</b>' : '') + (x.text ? '<p>' + esc(x.text) + '</p>' : '') + (b.length ? '<div class="ad-b">' + b.join('') + '</div>' : '') + '</article>';
    }).join('');
    var fl = $('#ftrLinks'), pl = document.createElement('a'); pl.href = '#partners'; pl.textContent = 'Партнёры'; fl.insertBefore(pl, fl.lastElementChild);
  }
  /* ---------- проданные объекты ---------- */
  if (SOLD.length && T.x_sold !== '0' && !$('#sold').hasAttribute('data-off')) {
    $('#sold').hidden = false;
    $('#soldGrid').innerHTML = SOLD.slice(0, 12).map(function (o) {
      var ph = pics(o, true)[0];
      return '<div class="sd rv-in"><div class="sd-img">' + (ph ? '<img src="' + esc(ph) + '" alt="' + esc(o.title) + '" loading="lazy">' : cover(o)) + '<span class="bdg">Продано</span></div><b>' + esc(o.title) + '</b><small>' + esc([o.jk, o.addr].filter(Boolean).join(' · ')) + '</small></div>';
    }).join('');
  }
  /* ---------- соцсети из админки ---------- */
  (function () {
    var L = [['x_tt', 'TikTok'], ['x_yt', 'YouTube'], ['x_tg', 'Telegram'], ['x_fb', 'Facebook']].filter(function (s) { return /^https?:\/\/[^\s"<>]+$/i.test(T[s[0]] || ''); });
    if (!L.length) return; $('#cSoc').hidden = false; $('#cSocL').className = 'c-soc';
    $('#cSocL').innerHTML = L.map(function (s) { return '<a target="_blank" rel="noopener" href="' + esc(T[s[0]]) + '">' + s[1] + '</a>'; }).join('');
  })();
  var FAQ = A.faq || [];
  $('#faqList').innerHTML = FAQ.map(function (f) { return '<details><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>'; }).join('');

  /* ---------- ипотечный калькулятор ---------- */
  var cP = $('#cP'), cD = $('#cD'), cT = $('#cT'), cR = $('#cR');
  if ((M_RATE * 10) % 5) cR.step = 0.1; if (M_DOWN % 5) cD.step = 1;
  cR.max = Math.max(+cR.max, Math.ceil(M_RATE)); cR.value = M_RATE; cD.min = Math.min(+cD.min, M_DOWN); cD.value = M_DOWN; cT.max = Math.max(+cT.max, M_YEARS); cT.value = M_YEARS;
  function fill(r) { r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min) * 100 + '%'); }
  function calc() {
    var p = +cP.value, d = +cD.value, t = +cT.value, rate = +cR.value, loan = p * (1 - d / 100), r = rate / 1200, n = t * 12;
    var m = r ? loan * r / (1 - Math.pow(1 + r, -n)) : loan / n;
    $('#cPv').textContent = mln(p); $('#cDv').textContent = d + '% · ' + mln(p * d / 100); $('#cTv').textContent = yrs(t);
    $('#cRv').textContent = String(rate).replace('.', ',') + '%';
    $('#cRes').textContent = nf(m) + ' ₸';
    $('#cSub').textContent = 'Кредит ' + mln(loan) + ' · переплата ' + mln(m * n - loan);
    $('#cWa').href = wa('Здравствуйте! Хочу одобрить ипотеку. Стоимость жилья ' + mln(p) + ', взнос ' + d + '%, срок ' + t + ' лет.');
    $('#cWa').target = '_blank';
    [cP, cD, cT, cR].forEach(fill);
  }
  function setCalc(p) { cP.value = Math.min(+cP.max, p); calc(); setTimeout(function () { location.hash = 'mortgage'; }, 30); }
  [cP, cD, cT, cR].forEach(function (r) { r.oninput = calc; }); calc();

  /* ---------- настройки ---------- */
  function openSet() {
    $('#setBody').innerHTML = '<h3>Настройки</h3>' +
      '<div class="set-row"><span>Избранное: ' + favs.length + '</span><button class="btn btn-o sm" id="favClr"' + (favs.length ? '' : ' disabled') + '>Очистить</button></div>' +
      '<div class="promo"><b>Хотите похожий сайт для бизнеса?</b><a class="ph" href="tel:+77476128411">8 747 612 84 11</a><small><a href="https://wa.me/77476128411?text=' + encodeURIComponent('Здравствуйте! Хочу похожий сайт для бизнеса') + '" target="_blank" rel="noopener">WhatsApp</a> · <a href="https://sitemakerkz.com/" target="_blank" rel="noopener">SiteMaker</a></small></div>';
    $('#favClr').onclick = function () { favs = []; LS('tv_favs', favs); favUpd(); onlyFav = false; render(); openSet(); toast('Избранное очищено'); };
    $('#setModal').hidden = false;
  }
  function closeSet() { $('#setModal').hidden = true; }
  $$('[data-settings]').forEach(function (b) { b.onclick = openSet; });
  $('#setModal').addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeSet(); });

  /* ---------- появление при прокрутке ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv-in,.step,.doc-list li').forEach(function (el) { el.classList.add('rv-in'); io.observe(el); });
  } else $$('.rv-in').forEach(function (el) { el.classList.add('vis'); });
})();
