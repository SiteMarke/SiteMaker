/* TV ZONA KRG — работа страницы: данные с сервера, меню, работы, заявка (WhatsApp + CRM), настройки. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var D0 = JSON.parse($('#d0').textContent), D = D0;
  var K = 'tvz_';
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(K + k); localStorage.setItem(K + k, v); } catch (e) { return null; } }

  /* ---------- данные из админки ---------- */
  function apply(d) {
    D = d;
    $('#root').innerHTML = TZ.page(D);
    if (D.seo && D.seo.title) document.title = D.seo.title;
    init();
  }
  fetch(TZ.API + '/data', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.data) return;
    var d = TZ.merge(j.data, JSON.parse(JSON.stringify(D0)));
    if (JSON.stringify(d) !== JSON.stringify(D0)) apply(d);
  }).catch(function () {});

  /* ---------- появление при прокрутке ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;

  /* ---------- работы: фильтр и «показать ещё» ---------- */
  var PAGE = window.innerWidth < 640 ? 8 : 12, shown = PAGE, filt = '';
  function layout() {
    var cards = $$('#wg .wc'), n = 0, total = 0;
    cards.forEach(function (c) { var ok = !filt || c.dataset.c === filt; if (ok) total++; var vis = ok && n < shown; if (vis) n++; c.hidden = !vis; });
    var m = $('#wMore'); if (m) m.style.display = total > shown ? '' : 'none';
  }
  function setFilter(f) {
    filt = f || ''; shown = PAGE;
    $$('.chips button').forEach(function (b) { b.classList.toggle('on', (b.dataset.f || '') === filt); });
    layout();
  }

  function init() {
    $$('.rv').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });
    shown = PAGE; filt = ''; layout();
  }

  /* ---------- лайтбокс ---------- */
  var cur = -1;
  function visibleIdx() { return $$('#wg .wc').filter(function (c) { return !filt || c.dataset.c === filt; }).map(function (c) { return +c.dataset.w; }); }
  function openLb(i) {
    var it = D.works.items[i]; if (!it) return; cur = i;
    $('#lbImg').src = it.img; $('#lbImg').alt = it.t || '';
    $('#lbT').textContent = it.t || '';
    $('#lbWa').href = TZ.wa(D, 'Здравствуйте! Хочу так же, как на фото: «' + (it.t || 'работа с сайта') + '». Можно рассчитать?');
    var ig = TZ.igUrl(D, it.ig); $('#lbIg').href = ig; $('#lbIg').style.display = ig ? '' : 'none';
    $('#lb').hidden = false; document.body.style.overflow = 'hidden';
  }
  function closeLb() { $('#lb').hidden = true; document.body.style.overflow = ''; cur = -1; }
  function step(d) { var v = visibleIdx(), p = v.indexOf(cur); if (p < 0) return; openLb(v[(p + d + v.length) % v.length]); }

  /* ---------- заявка: сохраняем в CRM и открываем WhatsApp ---------- */
  function lead(o) {
    try {
      fetch(TZ.API + '/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  function val(name) { return $$('#leadForm [name="' + name + '"]:checked').map(function (x) { return x.value; }); }
  function submit(ev) {
    ev.preventDefault();
    var f = $('#leadForm'), nm = $('#fName'), ph = $('#fPhone'), digits = TZ.digits(ph.value), ok = true;
    [nm, ph].forEach(function (x) { x.classList.remove('bad'); });
    if (!nm.value.trim()) { nm.classList.add('bad'); ok = false; }
    if (digits.length !== 11) { ph.classList.add('bad'); ok = false; }
    var note = $('#fNote');
    if (!ok) { note.textContent = 'Укажите имя и номер телефона — так мы сможем ответить.'; note.className = 'fnote'; return; }
    var type = val('type')[0] || '', size = val('size')[0] || '', wish = val('wish'), msg = $('#fMsg').value.trim();
    var text = 'Здравствуйте! Хочу рассчитать: ' + type + '.'
      + (size ? '\nРазмер стены: ' + size : '') + (wish.length ? '\nПожелания: ' + wish.join(', ') : '') + (msg ? '\nКомментарий: ' + msg : '')
      + '\n\nИмя: ' + nm.value.trim() + '\nТелефон: +' + digits;
    lead({ name: nm.value.trim(), phone: '+' + digits, topic: type, message: [size && ('Размер: ' + size), wish.length && ('Пожелания: ' + wish.join(', ')), msg].filter(Boolean).join('\n'), source: 'Форма расчёта' });
    note.textContent = 'Заявка принята! Открываем WhatsApp — нажмите «Отправить».'; note.className = 'fnote ok';
    window.open(TZ.wa(D, text), '_blank');
    f.reset();
  }

  /* ---------- клики ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var b = t.closest('#burger'); if (b) { $('#nav').classList.toggle('open'); return; }
    if (t.closest('#nav a')) $('#nav').classList.remove('open');
    var c = t.closest('.chips button'); if (c) { setFilter(c.dataset.f); return; }
    if (t.closest('#wMore')) { shown += PAGE; layout(); return; }
    var w = t.closest('.wc'); if (w) { openLb(+w.dataset.w); return; }
    if (t.closest('[data-lbx]') || t.id === 'lb') { closeLb(); return; }
    var n = t.closest('[data-lbn]'); if (n) { step(+n.dataset.lbn); return; }
    var sv = t.closest('.sv[data-cat]'); if (sv && sv.dataset.cat && $('.chips button[data-f="' + sv.dataset.cat + '"]')) setFilter(sv.dataset.cat);
    var pk = t.closest('[data-pick]'); if (pk) {
      var ty = $('#leadForm input[name="type"][value="ТВ-зона"]'); if (ty) ty.checked = true;
      var m = $('#fMsg'); if (m) m.value = 'Интересует: ' + pk.dataset.pick;
    }
  });
  document.addEventListener('submit', function (e) { if (e.target.id === 'leadForm') submit(e); });
  document.addEventListener('keydown', function (e) {
    if ($('#lb').hidden) { if (e.key === 'Escape') $('#smOv').hidden = true; return; }
    if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1);
  });
  // свайп в лайтбоксе
  var sx = null;
  $('#lb').addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  $('#lb').addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); sx = null; });

  /* ---------- настройки ---------- */
  var o = $('#smOv');
  function seg(attr, v) { $$('[' + attr + ']', o).forEach(function (b) { b.classList.toggle('on', b.getAttribute(attr) == v); }); }
  function th(v) { document.documentElement.classList.toggle('light', v === 'light'); seg('data-th', v); var m = $('meta[name=theme-color]'); if (m) m.content = v === 'light' ? '#f6f1e8' : '#0d0c0a'; }
  function fs(v) { document.documentElement.style.fontSize = (16 * v) + 'px'; document.body.style.fontSize = (v * (window.innerWidth < 640 ? 15.5 : 16)) + 'px'; seg('data-fs', v); }
  function an(v) { document.documentElement.classList.toggle('no-anim', v == '0'); seg('data-an', v); }
  var t0 = ls('th'); if (t0) th(t0); var f0 = ls('fs'); if (f0) fs(f0); var a0 = ls('an'); if (a0) an(a0);
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-settings]')) { o.hidden = false; return; }
    if (e.target === o || e.target.id === 'smX') { o.hidden = true; return; }
    var b = e.target.closest('[data-th]'); if (b) { th(b.dataset.th); ls('th', b.dataset.th); }
    b = e.target.closest('[data-fs]'); if (b) { fs(b.dataset.fs); ls('fs', b.dataset.fs); }
    b = e.target.closest('[data-an]'); if (b) { an(b.dataset.an); ls('an', b.dataset.an); }
  });

  init();
})();
