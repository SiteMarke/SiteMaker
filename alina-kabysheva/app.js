/* Каталог, карточка объекта, формы в WhatsApp, ипотека, избранное */
(function () {
  'use strict';
  var API = window.AV_API || '', done = 0;
  function boot(d) { if (done) return; done = 1; var A = window.AV, O = window.OBJ; if (d && d.cfg) for (var k in d.cfg) A[k] = d.cfg[k]; if (d && d.objs) O = d.objs; main(A, O); }
  if (API && window.fetch) { setTimeout(boot, 4000); fetch(API + '/data').then(function (r) { return r.ok ? r.json() : null; }).then(boot, function () { boot(); }); } else boot();

  function main(A, O) {
  var D = document;
  var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LS = function (k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  var nf = function (n) { return Math.round(n).toLocaleString('ru-RU').replace(/[,\s]/g, ' '); }, dec = function (n) { return String(n).replace('.', ','); };
  var sq = function (o) { return (o.area % 1 ? dec(o.area) : nf(o.area)) + (o.type === 'land' ? ' сот.' : ' м²'); };
  var mln = function (n) { return dec((n / 1e6).toFixed(n < 1e7 ? 2 : 1).replace(/\.?0+$/, '')) + ' млн ₸'; };
  var wa = function (t) { return 'https://wa.me/' + A.wa + '?text=' + encodeURIComponent(t); };
  var ic = function (n) { return '<svg aria-hidden="true"><use href="#' + n + '"/></svg>'; };
  var pu = function (k) { return k.indexOf('/') > -1 ? k : API + '/p/' + k; };
  var ph = function (o, s) { return (o.photos || []).map(function (p) { return pu(s ? p.t : p.b); }); };
  var hit = function (k, o) { try { if (API && navigator.sendBeacon) navigator.sendBeacon(API + '/hit', JSON.stringify({ k: k, o: o || '' })); } catch (e) {} };
  var pl = function (n, a, b, c) { var x = n % 10, y = n % 100; return x === 1 && y !== 11 ? a : x > 1 && x < 5 && (y < 12 || y > 14) ? b : c; };
  var price = function (o) { return o.price ? (o.rent ? nf(o.price) + ' ₸' : mln(o.price)) : o.from ? 'от ' + nf(o.from) + ' ₸/м²' : 'Цена по запросу'; };
  var place = function (o) { return [o.jk, o.addr].filter(Boolean).join(', '); };
  var toast = function (t) { var e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('on'); }, 2200); };

  /* тексты и контакты из админки */
  $$('[data-c]').forEach(function (e) { var v = A[e.dataset.c]; if (v) e.textContent = v; e.hidden = !v; });
  $('#quote').textContent = '«' + String(A.quote || '').replace(/^[«"]|[»".]+$/g, '') + '»'; $('#quote').hidden = !A.quote;
  $('#rExp').hidden = !A.exp; $('#rMate').hidden = !A.mate; $('#rSt').hidden = !(A.stories || []).length;
  $('#mateTel').textContent = A.mate_tel || ''; $('#mateTel').href = 'tel:+' + String(A.mate_tel || '').replace(/\D/g, '');
  $('#stL').innerHTML = (A.stories || []).map(function (x) { return '<a target="_blank" rel="noopener" href="' + esc(x.u) + '">' + esc(x.t) + '</a>'; }).join('<br>');
  $('#tel').textContent = A.phone; $('#tel').href = 'tel:+' + String(A.phone).replace(/\D/g, '');
  $('#ins').textContent = '@' + A.insta; $('#ins').href = 'https://www.instagram.com/' + A.insta + '/'; $('#ins').hidden = !A.insta;
  if (A.portrait) { var por = $('#por'); por.src = pu(A.portrait); por.hidden = false; }
  try { if (!sessionStorage.ak_v) { sessionStorage.ak_v = 1; hit('visit'); } } catch (e) {}
  D.addEventListener('click', function (e) { var l = e.target.closest('a[href]'); if (!l) return; var h = l.href; if (h.indexOf('wa.me/' + A.wa) > -1) hit('wa', cur && cur.id); else if (h.indexOf('tel:') === 0) hit('call', cur && cur.id); }, true);

  $$('[data-wa]').forEach(function (a) { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  $('#yr').textContent = new Date().getFullYear();

  /* избранное */
  var favs = (LS('ak_favs') || []).filter(function (id) { return O.some(function (o) { return o.id === id; }); }), onlyFav = false;
  function favUpd() { var n = $('#favN'); n.textContent = favs.length; n.hidden = !favs.length; $$('[data-fav]').forEach(function (b) { var on = favs.indexOf(b.dataset.fav) > -1; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
  function togFav(id) { var i = favs.indexOf(id); if (i < 0) { favs.push(id); toast('Добавлено в избранное'); } else { favs.splice(i, 1); toast('Убрано из избранного'); } LS('ak_favs', favs); if (onlyFav) render(); favUpd(); }
  $('#favBtn').onclick = function () { if (!favs.length && !onlyFav) return toast('Нажмите на сердечко у объекта, и он появится здесь'); onlyFav = !onlyFav; render(); go('objects'); };
  function go(id) { D.getElementById(id).scrollIntoView(); }

  /* каталог */
  var F = { t: 'all', r: 0, max: 0, q: '' }, STEP = 9, shown = STEP;
  var T = { all: function () { return true; }, flat: function (o) { return o.type === 'flat' && !o.rent; }, house: function (o) { return o.type === 'house'; }, com: function (o) { return o.type === 'com'; }, land: function (o) { return o.type === 'land'; }, rent: function (o) { return !!o.rent; } };
  $('#fType').innerHTML = [['all', 'Все'], ['flat', 'Квартиры'], ['house', 'Дома'], ['com', 'Коммерция'], ['land', 'Участки'], ['rent', 'Аренда']].filter(function (x) { return x[0] === 'all' || O.some(T[x[0]]); }).map(function (x) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (x[0] === 'all') + '">' + x[1] + ' <small>' + O.filter(T[x[0]]).length + '</small></button>'; }).join('');
  function list() {
    if (onlyFav) return O.filter(function (o) { return favs.indexOf(o.id) > -1; });
    return O.filter(function (o) {
      return T[F.t](o) && (!F.r || (F.r === 4 ? o.rooms >= 4 && o.type === 'flat' : o.rooms === F.r && o.type === 'flat')) && (!F.max || (o.price && !o.rent && o.price <= F.max)) &&
        (!F.q || (o.title + ' ' + place(o) + ' ' + (o.dev || '')).toLowerCase().indexOf(F.q) > -1);
    });
  }
  function cover(o) { return '<div class="cov"><b>' + esc(o.jk || 'Астана') + '</b>' + (o.video ? '<span>' + ic('i-play') + 'Есть видео-обзор</span>' : '') + '</div>'; }
  function specs(o) { return [o.area && sq(o), o.type === 'flat' && o.rooms && o.rooms + '-комн.', o.floor && (o.floors ? o.floor + '/' + o.floors + ' этаж' : o.floor + ' этаж'), o.levels && o.levels + ' уровня', o.year && o.year + ' г.'].filter(Boolean).join(' · '); }
  function card(o) {
    var p = ph(o, 1);
    return '<article class="oc"><a href="#/o/' + o.id + '"><div class="im">' + (p.length ? '<img src="' + p[0] + '" alt="' + esc(o.title + ', ' + place(o)) + '" loading="lazy" width="720" height="540">' + (o.rent ? '<i class="tg">Аренда</i>' : '') + '<i class="cn">' + p.length + ' фото</i>' : cover(o) + (o.rent ? '<i class="tg">Аренда</i>' : '')) + '</div>' +
      '<p class="pr">' + price(o) + (o.rent && o.price ? ' <small>в месяц</small>' : '') + '</p><h3>' + esc(o.title) + '</h3><p class="pl">' + esc(place(o)) + '</p><p class="sp">' + specs(o) + '</p></a>' +
      '<button class="fv" type="button" data-fav="' + o.id + '" aria-label="В избранное">' + ic('i-heart') + '</button></article>';
  }
  function render() {
    var r = list(), v = r.slice(0, onlyFav ? 99 : shown);
    $('#filters').hidden = onlyFav;
    $('#found').innerHTML = onlyFav ? 'Избранное: ' + r.length + ' <button type="button" class="lk" id="back">Показать все объекты</button>' : 'Найдено: ' + r.length + ' ' + pl(r.length, 'объект', 'объекта', 'объектов');
    if (onlyFav) $('#back').onclick = function () { onlyFav = false; render(); };
    $('#grid').innerHTML = v.length ? v.map(card).join('') : '<div class="emp"><b>' + (onlyFav ? 'В избранном пока пусто' : 'По этим условиям на сайте ничего нет') + '</b><p>Напишите, что ищете, и я подберу варианты.</p><a class="btn" target="_blank" rel="noopener" href="' + wa('Здравствуйте, Алина! Не нашёл подходящий вариант на сайте. Ищу: ') + '">' + ic('i-wa') + 'Написать Алине</a></div>';
    $('#more').hidden = v.length >= r.length; $('#more').textContent = 'Показать ещё ' + (r.length - v.length);
    favUpd();
  }
  $('#more').onclick = function () { shown = 99; render(); };
  function seg(id, fn) { $(id).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; $$('button', this).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); fn(b.dataset.v, b); }); }
  seg('#fType', function (v) { F.t = v; var f = v === 'all' || v === 'flat'; $('#rBox').hidden = !f; $('#mBox').hidden = v === 'rent'; if (!f) { F.r = 0; $$('#fRooms button').forEach(function (x, i) { x.setAttribute('aria-pressed', !i); }); } if (v === 'rent') { F.max = 0; $('#fMax').value = ''; } shown = STEP; render(); });
  seg('#fRooms', function (v) { F.r = +v; shown = STEP; render(); });
  $('#fMax').oninput = function () { F.max = (parseFloat(this.value.replace(',', '.')) || 0) * 1e6; render(); };
  $('#fQ').oninput = function () { F.q = this.value.trim().toLowerCase(); render(); };
  D.addEventListener('click', function (e) { var b = e.target.closest('[data-fav]'); if (b) { e.preventDefault(); togFav(b.dataset.fav); } });

  /* объект */
  var M = $('#obj'), cur = null, gi = 0, ret = null, title0 = D.title;
  function open(id) {
    var o = O.filter(function (x) { return x.id === id; })[0]; if (!o) return close();
    if (cur !== o) hit('obj', o.id); cur = o; gi = 0; if (!M.open) ret = D.activeElement;
    var p = ph(o), s = ph(o, 1), row = function (k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>' : ''; };
    var link = location.href.split('#')[0] + '#/o/' + o.id, nm = o.title + (place(o) ? ', ' + place(o) : '');
    $('#objIn').innerHTML = '<div class="gal">' + (p.length ? '<div class="gm" id="gm"><button type="button" class="gz" aria-label="Открыть фото на весь экран"><img id="gi" src="' + p[0] + '" alt="' + esc(nm) + '"></button>' + (p.length > 1 ? '<button class="gn l" type="button" data-g="-1" aria-label="Предыдущее фото">' + ic('i-arr') + '</button><button class="gn r" type="button" data-g="1" aria-label="Следующее фото">' + ic('i-arr') + '</button><i class="cn" id="gc">1 / ' + p.length + '</i>' : '') + '</div><div class="th">' + s.map(function (x, i) { return '<button type="button" data-ti="' + i + '" aria-label="Фото ' + (i + 1) + '"' + (i ? '' : ' class="on"') + '><img src="' + x + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '<div class="gm nov">' + cover(o) + '</div>') + '</div>' +
      '<div class="oi"><p class="opr">' + price(o) + (o.rent && o.price ? ' <small>в месяц</small>' : '') + '</p>' + (o.price && o.area && !o.rent && o.type === 'flat' ? '<p class="mu">' + nf(o.price / o.area) + ' ₸ за м²</p>' : '') +
      '<h2 id="objT">' + esc(o.title) + '</h2><p class="pl">' + esc(place(o)) + '</p>' + (o.text ? '<p class="tx">' + esc(o.text) + '</p>' : '') +
      '<dl>' + row('Площадь', o.area && sq(o)) + row(o.type === 'house' ? 'Спален' : 'Комнат', o.rooms) + row('Этаж', o.floor && (o.floors ? o.floor + ' из ' + o.floors : o.floor)) + row('Уровней', o.levels) + row('Потолки', o.ceil && esc(o.ceil)) + row('Год дома', o.year) + row('Застройщик', o.dev && esc(o.dev)) + '</dl>' +
      ((o.feat || []).length ? '<ul class="ft">' + o.feat.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="bt"><a class="btn" target="_blank" rel="noopener" href="' + wa('Здравствуйте, Алина! Интересует: ' + nm + '. ' + (o.price || o.from ? 'Можно записаться на просмотр?' : 'Подскажите цену и когда можно посмотреть?') + '\n' + link) + '">' + ic('i-wa') + (o.price || o.from ? 'Записаться на просмотр' : 'Узнать цену') + '</a>' +
      (o.video ? '<a class="btn ln" target="_blank" rel="noopener" href="https://www.instagram.com/reel/' + o.video + '/">' + ic('i-play') + 'Смотреть видео-обзор</a>' : '') + '</div>' +
      '<div class="lks"><a class="lk" href="tel:+' + String(A.phone).replace(/\D/g, '') + '">Позвонить</a><button class="lk" type="button" data-share>Поделиться</button>' + (o.price && !o.rent && o.type === 'flat' ? '<button class="lk" type="button" data-mort>Посчитать ипотеку</button>' : '') + '</div></div>';
    $('#objFav').dataset.fav = o.id; favUpd();
    if (!M.open) M.showModal(); $('.ob', M).scrollTop = 0; D.title = nm + ' | Алина Кабышева';
  }
  function close() { if (M.open) M.close(); if (cur) { cur = null; D.title = title0; if (ret && ret.focus) ret.focus({ preventScroll: true }); } }
  function leave() { if (/^#\/o\//.test(location.hash)) { var y = scrollY; history.replaceState(null, '', location.pathname + location.search); close(); scrollTo(0, y); } else close(); }
  function setG(i) { var p = ph(cur); if (!p.length) return; gi = (i + p.length) % p.length; $('#gi').src = p[gi]; if ($('#gc')) $('#gc').textContent = gi + 1 + ' / ' + p.length; $$('.th button').forEach(function (b, k) { b.classList.toggle('on', k === gi); if (k === gi) b.parentNode.scrollTo({ left: b.offsetLeft - 90, behavior: 'smooth' }); }); if (Z.open) $('img', Z).src = p[gi]; }
  var Z = $('#zoom');
  M.addEventListener('cancel', function (e) { e.preventDefault(); leave(); });
  M.addEventListener('click', function (e) {
    var t = e.target; if (t === M || t.closest('[data-x]')) return leave();
    var g = t.closest('[data-g]'); if (g) return setG(gi + +g.dataset.g);
    var h = t.closest('[data-ti]'); if (h) return setG(+h.dataset.ti);
    if (t.closest('.gz')) { $('img', Z).src = ph(cur)[gi]; return Z.showModal(); }
    if (t.closest('[data-share]')) { var u = location.href; if (navigator.share) navigator.share({ title: D.title, url: u }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast('Ссылка скопирована'); }); return; }
    if (t.closest('[data-mort]')) { var v = cur.price; leave(); cP.value = v; calc(); go('mortgage'); }
  });
  Z.addEventListener('click', function (e) { var g = e.target.closest('[data-g]'); if (g) setG(gi + +g.dataset.g); else Z.close(); });
  D.addEventListener('keydown', function (e) { if (!cur) return; if (e.key === 'ArrowRight') setG(gi + 1); if (e.key === 'ArrowLeft') setG(gi - 1); });
  [M, Z].forEach(function (el) { var x = null; el.addEventListener('touchstart', function (e) { x = e.touches.length === 1 && e.target.closest('#gm,#zoom') ? e.touches[0].clientX : null; }, { passive: true }); el.addEventListener('touchend', function (e) { if (x === null) return; var d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 40) setG(gi + (d < 0 ? 1 : -1)); x = null; }); });
  function route() { var m = location.hash.match(/^#\/o\/([\w-]+)/); if (m) open(m[1]); else close(); }
  addEventListener('hashchange', route);

  /* первый экран */
  (function () {
    var o = O.filter(function (x) { return ph(x).length; })[0], a = $('#heroPic'), im = $('img', a);
    $('#cntAll').textContent = O.length + ' ' + pl(O.length, 'объект', 'объекта', 'объектов');
    if (!o) { $('span', a).hidden = true; return; }
    a.href = '#/o/' + o.id; $('span', a).textContent = [o.jk || o.title, o.area && sq(o)].filter(Boolean).join(', ');
    if (im.getAttribute('src') !== ph(o)[0]) { im.src = ph(o)[0]; im.alt = o.title + ', ' + place(o); }
  })();

  /* ипотека */
  var cP = $('#cP'), cD = $('#cD'), cT = $('#cT'), cR = $('#cR');
  function calc() {
    var p = +cP.value, d = +cD.value, t = +cT.value, r = +cR.value / 1200, l = p * (1 - d / 100), n = t * 12, m = r ? l * r / (1 - Math.pow(1 + r, -n)) : l / n;
    $('#vP').textContent = mln(p); $('#vD').textContent = d + '%, ' + mln(p * d / 100); $('#vT').textContent = t + ' ' + pl(t, 'год', 'года', 'лет'); $('#vR').textContent = dec(cR.value) + '%'; $('#cRes').textContent = nf(m) + ' ₸';
    $('#cWa').href = wa('Здравствуйте, Алина! Хочу купить квартиру в ипотеку. Стоимость ' + mln(p) + ', взнос ' + d + '%, срок ' + t + ' ' + pl(t, 'год', 'года', 'лет') + '.');
    [cP, cD, cT, cR].forEach(function (x) { x.style.setProperty('--p', (x.value - x.min) / (x.max - x.min) * 100 + '%'); });
  }
  if (A.rate) cR.value = A.rate; [cP, cD, cT, cR].forEach(function (x) { x.oninput = calc; }); calc();

  /* заявки */
  function send(f, kind, head, rows) {
    f.onsubmit = function (e) {
      e.preventDefault(); var t = '', tel = f.elements.phone, v = tel.value.trim(), n = v.replace(/\D/g, '').length;
      if (v && (n < 10 || n > 15)) { tel.focus(); return toast('Проверьте номер телефона: не хватает цифр'); }
      var m = ''; rows.forEach(function (r) { var x = f.elements[r[0]].value.trim(); if (!x) return; t += '\n' + r[1] + ': ' + x; if (r[0] !== 'name') m += '\n' + r[1] + ': ' + x; });
      if (v && API) try { fetch(API + '/lead', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: kind, name: f.elements.name.value.trim(), phone: v, msg: m.trim() }) }).catch(function () {}); } catch (x) {}
      hit('wa'); window.open(wa(head + t + (v ? '\nТелефон: ' + v : '')), '_blank', 'noopener');
    };
  }
  send($('#sellF'), 'sell', 'Здравствуйте, Алина! Хочу продать недвижимость, нужна оценка.', [['what', 'Что продаю'], ['addr', 'ЖК или адрес'], ['area', 'Площадь, м²'], ['name', 'Имя']]);
  send($('#pickF'), 'pick', 'Здравствуйте, Алина! Помогите подобрать вариант.', [['what', 'Ищу'], ['budget', 'Бюджет'], ['wish', 'Пожелания'], ['name', 'Имя']]);
  $('#faq').hidden = !(A.faq || []).length; $('#faqL').innerHTML = (A.faq || []).map(function (q) { return '<details><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>'; }).join('');

  /* меню и настройки */
  var S = $('#set');
  $('#setBtn').onclick = function () { S.showModal(); };
  S.addEventListener('click', function (e) { if (e.target === S || e.target.closest('[data-x]') || e.target.closest('.mn a')) S.close(); });
  function size(v) { D.documentElement.style.setProperty('--fs', v); LS('ak_fs', v); $$('#fs button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === String(v)); }); }
  $('#fs').onclick = function (e) { var b = e.target.closest('button'); if (b) size(b.dataset.v); }; size(LS('ak_fs') || '1');
  if ('IntersectionObserver' in window) { var vis = {}, io = new IntersectionObserver(function (es) { es.forEach(function (e) { vis[e.target.id] = e.isIntersecting; }); $('#bar').classList.toggle('on', !vis.top && !vis.contacts); }); io.observe($('#top')); io.observe($('#contacts')); }
  render(); route();
  }
})();
