/* Ламель — каталог, корзина с заказом в WhatsApp, калькулятор перегородок */
(function () {
  'use strict';
  var D = window.LM || {};
  var WA = D.wa || '77072110251';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var nf = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸'; };
  var ico = function (id) { return '<svg class="i"><use href="#' + id + '"/></svg>'; };
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  function openWA(text) { window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener'); }
  function img(n, small) { return 'i/' + n + (small ? '-s' : '') + '.webp'; }
  var toastT;
  function toast(t) { var el = $('#toast'); $('span', el).textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 2200); }

  /* ---------- products ---------- */
  var ALL = [], BYID = {};
  (D.cats || []).forEach(function (c) { c.items.forEach(function (p) { p.cat = c.id; p.catName = c.name; ALL.push(p); BYID[p.id] = p; }); });
  var price = function (p) { return p.sp && p.sp < p.p ? p.sp : p.p; };

  function priceHtml(p) { return p.sp && p.sp < p.p ? nf(p.sp) + '<s>' + nf(p.p) + '</s>' : nf(p.p); }
  function card(p) {
    var im = p.img || [];
    var pics = im.length ? '<img src="' + img(im[0], 1) + '" alt="' + esc(p.t) + '" loading="lazy">' + (im[1] ? '<img src="' + img(im[1], 1) + '" alt="" loading="lazy">' : '') : '';
    var bd = (p.nw ? '<span class="nw">NEW</span>' : '') + (p.sp && p.sp < p.p ? '<span class="sl">−' + Math.round((1 - p.sp / p.p) * 100) + '%</span>' : '');
    return '<article class="pc rvl" data-id="' + p.id + '"><div class="pi">' + (bd ? '<div class="bd">' + bd + '</div>' : '') + pics + '</div>' +
      '<div class="pb"><span class="pk">' + esc(p.catName) + '</span><h3>' + esc(p.t) + '</h3>' +
      '<div class="pf"><span class="pr">' + priceHtml(p) + '</span><button class="add" data-add="' + p.id + '" aria-label="В корзину">' + ico('i-plus') + '</button></div></div></article>';
  }

  var state = { cat: '', q: '', sort: '' };
  function renderCats() {
    $('#cats').innerHTML = (D.cats || []).map(function (c) {
      var cover = (c.cover || (c.items[0] && c.items[0].img[0]));
      return '<button class="cat" data-cat="' + c.id + '"><span class="ci">' + (cover ? '<img src="' + img(cover, 1) + '" alt="' + esc(c.name) + '" loading="lazy">' : '') + '</span><b>' + esc(c.name) + '</b><small>' + c.items.length + ' ' + plural(c.items.length, 'товар', 'товара', 'товаров') + '</small></button>';
    }).join('');
    $('#tabs').innerHTML = '<button class="tab on" data-cat="">Все</button>' + (D.cats || []).map(function (c) { return '<button class="tab" data-cat="' + c.id + '">' + esc(c.name) + '</button>'; }).join('');
  }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; }
  function renderGrid() {
    var q = state.q.trim().toLowerCase();
    var list = ALL.filter(function (p) { return (!state.cat || p.cat === state.cat) && (!q || (p.t + ' ' + p.d + ' ' + p.catName).toLowerCase().indexOf(q) >= 0); });
    if (state.sort) list = list.slice().sort(function (a, b) { return state.sort === 'asc' ? price(a) - price(b) : price(b) - price(a); });
    $('#grid').innerHTML = list.length ? list.map(card).join('') : '<div class="empty">Ничего не нашли. Напишите нам — сделаем на заказ.</div>';
    $$('.tab').forEach(function (t) { t.classList.toggle('on', t.dataset.cat === state.cat); });
    $$('.cat').forEach(function (t) { t.classList.toggle('on', t.dataset.cat === state.cat); });
    reveal();
  }
  function setCat(c) { state.cat = c; renderGrid(); }

  /* ---------- product modal ---------- */
  var cur = null, curI = 0, mQty = 1;
  function features(t) {
    if (!t) return '';
    var parts = String(t).replace(/([.;])\s+(?=[А-ЯЁA-Z0-9«])/g, '$1\n').split('\n').filter(Boolean);
    return parts.length > 1 ? '<ul style="padding-left:18px;display:grid;gap:4px">' + parts.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : esc(t);
  }
  function openP(id, push) {
    var p = BYID[id]; if (!p) return; cur = p; curI = 0; mQty = 1;
    var im = p.img || [];
    var spec = '';
    if (p.sz) spec += '<div><small>Размеры</small><p>' + esc(p.sz) + '</p></div>';
    if (p.mat) spec += '<div><small>Материалы</small><p>' + esc(p.mat) + '</p></div>';
    if (p.ft) spec += '<div><small>Особенности и комплектация</small><div style="font-size:14.5px;line-height:1.55">' + features(p.ft) + '</div></div>';
    $('#mbox').innerHTML = '<button class="mx" data-close aria-label="Закрыть">' + ico('i-x') + '</button>' +
      '<div class="mg"><div class="big"><img id="mBig" src="' + (im[0] ? img(im[0]) : '') + '" alt="' + esc(p.t) + '">' +
      (im.length > 1 ? '<button class="nv l" data-nv="-1" aria-label="Назад">' + ico('i-l') + '</button><button class="nv r" data-nv="1" aria-label="Вперёд">' + ico('i-r') + '</button>' : '') + '</div>' +
      (im.length > 1 ? '<div class="th">' + im.map(function (n, i) { return '<button data-th="' + i + '" class="' + (i ? '' : 'on') + '"><img src="' + img(n, 1) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="mi"><span class="pk">' + esc(p.catName) + (p.nw ? ' · новинка' : '') + '</span><h3>' + esc(p.t) + '</h3><div class="pr">' + priceHtml(p) + '</div>' +
      '<p class="ds">' + esc(p.d) + '</p><div class="spec">' + spec + '</div>' +
      '<div class="ma"><div class="qty"><button data-q="-1" aria-label="Меньше">−</button><span id="mQ">1</span><button data-q="1" aria-label="Больше">+</button></div>' +
      '<button class="btn btn-acc" data-madd>' + ico('i-cart') + 'В корзину</button></div>' +
      '<button class="btn btn-wa" data-mbuy style="width:100%;margin-top:10px">' + ico('i-wa') + 'Купить в WhatsApp</button>' +
      '<p class="note" style="margin-top:12px">Нужен другой размер или цвет — напишите, обсудим изготовление под ваш заказ.</p></div>';
    $('#mdl').classList.add('on'); document.body.style.overflow = 'hidden';
    if (push !== false) { try { history.replaceState(null, '', '#p' + p.id); } catch (e) {} }
  }
  function showI(i) {
    var im = cur.img || []; if (!im.length) return;
    curI = (i + im.length) % im.length; $('#mBig').src = img(im[curI]);
    $$('.th button').forEach(function (b, k) { b.classList.toggle('on', k === curI); });
    var t = $$('.th button')[curI]; if (t && t.scrollIntoView) t.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function closeM() { $('#mdl').classList.remove('on'); if (!$('#drw').classList.contains('on')) document.body.style.overflow = ''; if (/^#p\d+/.test(location.hash)) { try { history.replaceState(null, '', location.pathname); } catch (e) {} } }

  /* ---------- cart ---------- */
  var cart = {};
  try { cart = JSON.parse(LS.get('lm_cart') || '{}') || {}; } catch (e) { cart = {}; }
  Object.keys(cart).forEach(function (k) { if (!BYID[k]) delete cart[k]; });
  function saveCart() { LS.set('lm_cart', JSON.stringify(cart)); renderCart(); }
  function add(id, n) { cart[id] = (cart[id] || 0) + (n || 1); saveCart(); toast('Добавлено в корзину'); bump(); }
  function bump() { var c = $('#cartCnt'); c.style.transform = 'scale(1.35)'; setTimeout(function () { c.style.transform = ''; }, 200); }
  function cartCount() { return Object.keys(cart).reduce(function (s, k) { return s + cart[k]; }, 0); }
  function cartSum() { return Object.keys(cart).reduce(function (s, k) { return s + price(BYID[k]) * cart[k]; }, 0); }
  function renderCart() {
    var n = cartCount();
    $('#cartCnt').textContent = n; $('#cartCnt').classList.toggle('on', n > 0); $('#mCnt').textContent = n || '';
    var ks = Object.keys(cart);
    $('#cartList').innerHTML = ks.length ? ks.map(function (k) {
      var p = BYID[k];
      return '<div class="ci3"><img src="' + (p.img[0] ? img(p.img[0], 1) : '') + '" alt=""><div><b>' + esc(p.t) + '</b><div class="qty"><button data-cq="' + k + '" data-d="-1">−</button><span>' + cart[k] + '</span><button data-cq="' + k + '" data-d="1">+</button></div></div>' +
        '<div style="text-align:right"><div class="pr">' + nf(price(p) * cart[k]) + '</div><button class="rm" data-rm="' + k + '" aria-label="Удалить">' + ico('i-x') + '</button></div></div>';
    }).join('') : '<div class="cemp">' + ico('i-cart') + '<p>Корзина пока пуста</p><a class="btn btn-line btn-sm" href="#catalog" data-close-cart style="margin-top:14px">Перейти в каталог</a></div>';
    $('#cartFoot').style.display = ks.length ? '' : 'none';
    $('#cartTot').textContent = nf(cartSum());
  }
  function openCart() { $('#drw').classList.add('on'); $('#ov').classList.add('on'); document.body.style.overflow = 'hidden'; }
  function closeCart() { $('#drw').classList.remove('on'); $('#ov').classList.remove('on'); if (!$('#mdl').classList.contains('on')) document.body.style.overflow = ''; }
  function order() {
    var ks = Object.keys(cart); if (!ks.length) return;
    var name = $('#oN').value.trim(), ph = $('#oP').value.trim();
    if (!ph) { $('#oP').focus(); toast('Укажите телефон'); return; }
    var lines = ks.map(function (k, i) { var p = BYID[k]; return (i + 1) + '. ' + p.t + ' — ' + cart[k] + ' шт. × ' + nf(price(p)) + ' = ' + nf(price(p) * cart[k]); });
    var t = 'Здравствуйте! Хочу оформить заказ с сайта:\n\n' + lines.join('\n') + '\n\nИтого: ' + nf(cartSum()) +
      '\nПолучение: ' + $('#oD').value + (name ? '\nИмя: ' + name : '') + '\nТелефон: ' + ph + ($('#oC').value.trim() ? '\nКомментарий: ' + $('#oC').value.trim() : '');
    openWA(t);
  }

  /* ---------- static blocks ---------- */
  function renderStatic() {
    $('#cust').innerHTML = (D.custom || []).map(function (c) {
      return '<button class="cu rvl" data-wa="Здравствуйте! Хочу заказать: ' + esc(c.t) + '. "><span class="ico"><svg class="i"><use href="#' + c.ic + '"/></svg></span><span><b>' + esc(c.t) + '</b><p>' + esc(c.d) + '</p><em>Обсудить ' + ico('i-arrow') + '</em></span></button>';
    }).join('');
    var LBS = [];
    $('#worksGrid').innerHTML = (D.works || []).map(function (w) {
      var i = LBS.push({ src: img(w.img), cap: w.t }) - 1;
      return '<div class="wk rvl" data-lb="' + i + '"><img src="' + img(w.img, 1) + '" alt="' + esc(w.t) + ' — Ламель" loading="lazy"><div class="wt"><b>' + esc(w.t) + '</b><p>' + esc(w.d) + '</p></div></div>';
    }).join('') + '<div class="wk more rvl"><div><b>И ещё более <i>300</i> готовых проектов</b><p>Мебель, перегородки, лестницы и металлоконструкции для квартир, домов и бизнеса.</p></div><a class="btn btn-acc btn-sm" href="https://www.instagram.com/lamel_mebel/" target="_blank" rel="noopener">' + ico('i-ig') + 'Смотреть в Instagram</a></div>';
    $('#gal').innerHTML = (D.gal || []).map(function (g) {
      var i = LBS.push({ src: img(g.img), cap: g.t }) - 1;
      return '<button class="rvl" data-lb="' + i + '" aria-label="' + esc(g.t) + '"><img src="' + img(g.img, 1) + '" alt="' + esc(g.t) + ' — работа Ламель" loading="lazy"></button>';
    }).join('');
    window.__LBS = LBS;
    var cl = (D.clients || []).map(function (c) { return '<div class="lg"><img src="' + img(c) + '" alt="Клиент Ламель" loading="lazy"></div>'; }).join('');
    $('#clientsTr').innerHTML = cl + cl;
    $('#revs').innerHTML = (D.reviews || []).map(function (r) {
      var ini = r.n.split(/\s+/).map(function (x) { return x[0]; }).join('').slice(0, 2).toUpperCase();
      return '<div class="rv rvl"><div class="rs">★★★★★</div><p>' + esc(r.t) + '</p><div class="ra"><span class="av">' + esc(ini) + '</span><span><b>' + esc(r.n) + '</b><small>' + esc(r.d) + ' · 2ГИС</small></span></div></div>';
    }).join('');
    $('#faqList').innerHTML = (D.faq || []).map(function (f, i) {
      return '<div class="qa' + (i ? '' : ' on') + '"><button>' + esc(f.q) + '<i>+</i></button><div class="ans"><div><p>' + esc(f.a) + '</p></div></div></div>';
    }).join('');
  }

  /* ---------- lightbox ---------- */
  var lbI = 0;
  function openLb(i) { var L = window.__LBS || []; if (!L.length) return; lbI = (i + L.length) % L.length; $('#lbI').src = L[lbI].src; $('#lbC').textContent = L[lbI].cap || ''; $('#lb').classList.add('on'); document.body.style.overflow = 'hidden'; }
  function closeLb() { $('#lb').classList.remove('on'); document.body.style.overflow = ''; }

  /* ---------- calculator (формула калькулятора Ламель) ---------- */
  var A = [15600, 20800, 31200, 46800, 64480, 78000];
  var K = { al: 25480, mp: 18200 }, GLASS = 26000, RAIL = 17680, MOV = 23920;
  var C = { s: 2, m: 1, f: 'al' };
  function num(el, def) { var v = parseFloat(String(el.value).replace(',', '.')); return isFinite(v) && v > 0 ? v : def; }
  function calc() {
    var L = num($('#cL'), 1), H = num($('#cH'), 1), s = C.s, maxM = Math.min(s, 5);
    if (C.m > maxM) C.m = maxM;
    var frame = A[s - 1] + K[C.f] * (L + s * H), glass = GLASS * L * H, mov = C.m > 0 ? RAIL * L + MOV * C.m : 0;
    var tot = frame + glass + mov;
    $('#cT').textContent = nf(tot);
    $('#cD').innerHTML = '<div><span>Размер</span><b>' + L + ' × ' + H + ' м (' + (Math.round(L * H * 100) / 100) + ' м²)</b></div>' +
      '<div><span>Секции / подвижных</span><b>' + s + ' / ' + C.m + '</b></div>' +
      '<div><span>Каркас</span><b>' + (C.f === 'al' ? 'Алюминиевый' : 'Металлопрофиль') + '</b></div>';
    $('#cS').innerHTML = [1, 2, 3, 4, 5, 6].map(function (n) { return '<button data-s="' + n + '" class="' + (n === s ? 'on' : '') + '">' + n + '</button>'; }).join('');
    var mm = ''; for (var k = 0; k <= 5; k++) mm += '<button data-m="' + k + '" class="' + (k === C.m ? 'on' : '') + '"' + (k > maxM ? ' disabled' : '') + '>' + k + '</button>';
    $('#cM').innerHTML = mm;
    var v = $('#cV'), w = Math.max(80, Math.min(460, 70 * L)), h = Math.max(50, Math.min(120, 40 * H));
    v.style.width = w + 'px'; v.style.height = h + 'px'; v.classList.toggle('mp', C.f === 'mp');
    var segs = ''; for (var j = 0; j < s; j++) segs += '<i class="' + (j >= s - C.m ? 'mv' : '') + '"></i>';
    v.innerHTML = segs;
    return { L: L, H: H, tot: tot };
  }
  function calcSend() {
    var r = calc(), ph = $('#cp').value.trim();
    if (!ph) { $('#cp').focus(); toast('Укажите телефон'); return; }
    openWA('Здравствуйте! Заявка с калькулятора перегородок:\n— Размер: ' + r.L + ' × ' + r.H + ' м\n— Секций/дверей: ' + C.s + ', из них подвижных: ' + C.m +
      '\n— Каркас: ' + (C.f === 'al' ? 'алюминиевый' : 'металлопрофиль') + '\n— Предварительная стоимость: ' + nf(r.tot) +
      ($('#cn').value.trim() ? '\nИмя: ' + $('#cn').value.trim() : '') + '\nТелефон: ' + ph + ($('#cc').value.trim() ? '\nКомментарий: ' + $('#cc').value.trim() : ''));
  }

  /* ---------- reveal ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -40px 0px' }) : null;
  function reveal() { $$('.rvl:not(.in)').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); }); }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add],[data-cat],.pc,[data-close],[data-nv],[data-th],[data-q],[data-madd],[data-mbuy],[data-cq],[data-rm],[data-wa],[data-lb],[data-s],[data-m],[data-f],.qa>button,[data-close-cart]');
    if (!t) return;
    if (t.matches('[data-add]')) { e.stopPropagation(); add(t.dataset.add, 1); t.classList.add('done'); t.innerHTML = ico('i-check'); setTimeout(function () { t.classList.remove('done'); t.innerHTML = ico('i-plus'); }, 1400); return; }
    if (t.matches('[data-cat]')) { setCat(t.dataset.cat); if (t.classList.contains('cat')) $('#tabs').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (t.matches('.pc')) { openP(t.dataset.id); return; }
    if (t.matches('[data-close]')) { closeM(); return; }
    if (t.matches('[data-nv]')) { showI(curI + +t.dataset.nv); return; }
    if (t.matches('[data-th]')) { showI(+t.dataset.th); return; }
    if (t.matches('[data-q]')) { mQty = Math.max(1, mQty + +t.dataset.q); $('#mQ').textContent = mQty; return; }
    if (t.matches('[data-madd]')) { add(cur.id, mQty); closeM(); return; }
    if (t.matches('[data-mbuy]')) { openWA('Здравствуйте! Хочу купить: ' + cur.t + ' — ' + mQty + ' шт. × ' + nf(price(cur)) + '. Подскажите по наличию и доставке.'); return; }
    if (t.matches('[data-cq]')) { var k = t.dataset.cq; cart[k] = (cart[k] || 0) + +t.dataset.d; if (cart[k] <= 0) delete cart[k]; saveCart(); return; }
    if (t.matches('[data-rm]')) { delete cart[t.dataset.rm]; saveCart(); return; }
    if (t.matches('[data-close-cart]')) { closeCart(); return; }
    if (t.matches('[data-wa]')) { openWA(t.dataset.wa); return; }
    if (t.matches('[data-lb]')) { openLb(+t.dataset.lb); return; }
    if (t.matches('[data-s]')) { C.s = +t.dataset.s; calc(); return; }
    if (t.matches('[data-m]')) { if (!t.disabled) { C.m = +t.dataset.m; calc(); } return; }
    if (t.matches('[data-f]')) { C.f = t.dataset.f; $$('#cF button').forEach(function (b) { b.classList.toggle('on', b === t); }); calc(); return; }
    if (t.matches('.qa>button')) { t.parentNode.classList.toggle('on'); return; }
  });
  $('#mdl').addEventListener('click', function (e) { if (e.target.id === 'mdl') closeM(); });
  $('#cartBtn').onclick = openCart; $('#mCart').onclick = openCart; $('#drwX').onclick = closeCart; $('#ov').onclick = closeCart; $('#oGo').onclick = order;
  $('#lbX').onclick = closeLb; $('#lbL').onclick = function () { openLb(lbI - 1); }; $('#lbR').onclick = function () { openLb(lbI + 1); };
  $('#lb').addEventListener('click', function (e) { if (e.target.id === 'lb') closeLb(); });
  $('#q').addEventListener('input', function () { state.q = this.value; renderGrid(); });
  $('#sort').addEventListener('change', function () { state.sort = this.value; renderGrid(); });
  $('#cL').addEventListener('input', calc); $('#cH').addEventListener('input', calc); $('#cGo').onclick = calcSend;
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeLb(); closeM(); closeCart(); $('#setP').classList.remove('on'); }
    if ($('#lb').classList.contains('on')) { if (e.key === 'ArrowLeft') openLb(lbI - 1); if (e.key === 'ArrowRight') openLb(lbI + 1); }
    else if ($('#mdl').classList.contains('on') && cur) { if (e.key === 'ArrowLeft') showI(curI - 1); if (e.key === 'ArrowRight') showI(curI + 1); }
  });
  var tx = 0; $('#mdl').addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  $('#mdl').addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50 && e.target.closest('.big')) showI(curI + (d < 0 ? 1 : -1)); }, { passive: true });
  window.addEventListener('scroll', function () { $('#hdr').classList.toggle('sc', scrollY > 10); }, { passive: true });
  $('#burger').onclick = function () { var n = $('#nav'); var open = n.style.display === 'flex'; n.style.cssText = open ? '' : 'display:flex;position:absolute;top:64px;left:12px;right:12px;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:10px;box-shadow:var(--sh2)'; };
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { if (innerWidth <= 1100) $('#nav').style.cssText = ''; }); });
  $('#setB').onclick = function () { $('#setP').classList.toggle('on'); };
  var sw = $('#swTheme'); sw.classList.toggle('on', document.documentElement.dataset.theme === 'dark');
  sw.onclick = function () { var d = document.documentElement.dataset.theme !== 'dark'; document.documentElement.dataset.theme = d ? 'dark' : 'light'; sw.classList.toggle('on', d); LS.set('lm_theme', d ? 'dark' : 'light'); };

  renderCats(); renderGrid(); renderStatic(); renderCart(); calc(); reveal();
  var hm = /^#p(\d+)/.exec(location.hash); if (hm && BYID[hm[1]]) openP(hm[1], false);
})();
