/* Asyl Sauyt — отрисовка сайта из данных (одни и те же шаблоны для сборки и для админки). */
(function (root, factory) {
  var AS = factory();
  if (typeof module === 'object' && module.exports) module.exports = AS; else root.AS = AS;
})(this, function () {
  'use strict';
  var API = 'https://asyl-api.tamerlankajrolla2.workers.dev';
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function arr(a) { return Array.isArray(a) ? a : []; }
  function dg(p) { var x = String(p || '').replace(/\D/g, ''); if (x.length === 11 && x[0] === '8') x = '7' + x.slice(1); if (x.length === 10) x = '7' + x; return x; }
  function fmt(p) { var n = dg(p); return n.length === 11 ? '+' + n[0] + ' ' + n.slice(1, 4) + ' ' + n.slice(4, 7) + ' ' + n.slice(7, 9) + ' ' + n.slice(9, 11) : String(p || ''); }
  function h2(o) { return e(o.h2a || '') + (o.h2b ? ' <em>' + e(o.h2b) + '</em>' : ''); }
  var IC = {
    wa: '<path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 8.6c0 3.3 3 6.4 6.4 6.4l1.1-1.5-2-1-1 .8a5 5 0 0 1-2.8-2.8l.8-1-1-2z"/>',
    tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ig: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".8" fill="currentColor"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" fill="currentColor"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'
  };
  function ic(k, c) { return '<svg class="i' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg>'; }

  function links(S) {
    var wa = dg(S.wa || S.phone);
    return {
      wa: wa, tel: dg(S.phone), tel2: dg(S.phone2), telF: fmt(S.phone), tel2F: fmt(S.phone2),
      waHi: 'https://wa.me/' + wa + '?text=' + encodeURIComponent('Здравствуйте! Пишу с сайта Asyl Sauyt. Хочу записаться на бесплатную консультацию.'),
      ig: String(S.instagram || '').replace(/^@/, ''), gis: S.gis || ''
    };
  }
  function geo(S) { var m = String(S.map || '').split(/[,\s]+/).map(parseFloat).filter(function (x) { return !isNaN(x); }); return m.length === 2 ? m : [51.117775, 71.41386]; }
  function mapSrc(S) { var g = geo(S), la = g[0], lo = g[1]; return 'https://www.openstreetmap.org/export/embed.html?bbox=' + (lo - .007).toFixed(4) + '%2C' + (la - .003).toFixed(4) + '%2C' + (lo + .007).toFixed(4) + '%2C' + (la + .003).toFixed(4) + '&layer=mapnik&marker=' + la + '%2C' + lo; }

  /* слоты: имя -> html */
  function slots(D) {
    var S = D.settings || {}, H = D.hero || {}, A = D.about || {}, L = links(S), o = {};
    o.kicker = e(H.kicker);
    o.h1 = e(H.h1a) + (H.h1b ? '<em>' + e(H.h1b) + '</em>' : '');
    o.lead = e(H.lead);
    o.badge = e(H.badge);
    o.hstats = arr(H.stats).map(function (x) { return '<div class="rv"><b>' + e(x.b) + '</b><span>' + e(x.t) + '</span></div>'; }).join('');
    o.abH2 = h2(A);
    o.abP = arr(A.text).map(function (p) { return '<p>' + e(p) + '</p>'; }).join('');
    o.mission = A.mission ? '«' + e(A.mission) + '»' : '';
    o.years = e(A.years || '10+');
    o.principles = arr(A.principles).map(function (p, i) { return '<div class="pc rv"><b>' + (i < 9 ? '0' : '') + (i + 1) + '.</b><p>' + e(p) + '</p></div>'; }).join('');
    var sp = D.spec || {};
    o.spKk = e(sp.kk); o.spH2 = h2(sp); o.spLead = e(sp.lead);
    o.spec = arr(sp.items).map(function (x, i) { return '<button class="sp rv" data-t="' + e(x.t) + '"><b>' + (i < 9 ? '0' : '') + (i + 1) + '.</b><span><strong>' + e(x.t) + '</strong><small>' + e(x.s) + '</small></span>' + ic('arrow', 'ar') + '</button>'; }).join('');
    o.opts = arr(sp.items).map(function (x) { return '<option>' + e(x.t) + '</option>'; }).join('') + '<option>Другое</option>';
    var bz = D.biz || {};
    o.bzKk = e(bz.kk); o.bzH2 = h2(bz); o.bzLead = e(bz.lead);
    o.bzList = arr(bz.items).map(function (x) { return '<li>' + ic('check') + '<span>' + e(x) + '</span></li>'; }).join('');
    o.bzPrice = (bz.price ? '<div><b>' + e(bz.price) + '</b><span>' + e(bz.priceNote) + '</span></div>' : '') + (bz.price2 ? '<div><b>' + e(bz.price2) + '</b><span>' + e(bz.price2Note) + '</span></div>' : '');
    o.bzBtn = e(bz.btn || 'Обсудить сопровождение') + ' ' + ic('arrow');
    var pr = D.prices || {};
    o.prKk = e(pr.kk); o.prH2 = h2(pr); o.pnote = e(pr.note); o.pbiz = e(pr.biz);
    o.ptabs = arr(pr.cats).map(function (c, i) { return '<button class="pt' + (i ? '' : ' on') + '" data-i="' + i + '" role="tab">' + e(c.t) + '</button>'; }).join('');
    o.ppanes = arr(pr.cats).map(function (c, i) {
      return '<div class="pp' + (i ? '' : ' on') + '" data-i="' + i + '"><h3>' + e(c.t) + '</h3><ul>' + arr(c.items).map(function (r) {
        var free = /^бесплатно$/i.test(String(r.p || '').trim());
        return '<li><span>' + e(r.s) + '</span><i></i><b' + (free ? ' class="free"' : '') + '>' + e(r.p) + '</b></li>';
      }).join('') + '</ul></div>';
    }).join('');
    var w = D.why || {};
    o.whKk = e(w.kk); o.whH2 = h2(w); o.whQ = w.quote ? '«' + e(w.quote) + '»' : '';
    o.why = arr(w.items).map(function (x, i) { return '<div class="wy rv"><h3><i>0' + (i + 1) + '</i>' + e(x.t) + '</h3><ul>' + arr(x.li).map(function (s) { return '<li>' + ic('check') + e(s) + '</li>'; }).join('') + '</ul></div>'; }).join('');
    var st = D.steps || {};
    o.stKk = e(st.kk); o.stH2 = h2(st);
    o.steps = arr(st.items).map(function (x, i) { return '<div class="st rv"><i>' + (i + 1) + '</i><h4>' + e(x.t) + '</h4><p>' + e(x.p) + '</p></div>'; }).join('');
    var rv = D.reviews || {};
    o.rvKk = e(rv.kk); o.rvH2 = h2(rv); o.rating = e(S.rating); o.rcount = e(S.ratingCount);
    o.revs = arr(rv.items).map(function (x) { return '<figure class="rc rv"><div class="s5">' + ic('star') + ic('star') + ic('star') + ic('star') + ic('star') + '</div><blockquote>«' + e(x.q) + '»</blockquote><figcaption><b>' + e(x.a) + '</b><span>' + e(x.src || 'отзыв в 2ГИС') + '</span></figcaption></figure>'; }).join('');
    var fq = D.faq || {};
    o.fqKk = e(fq.kk); o.fqH2 = h2(fq); o.fqLead = e(fq.lead);
    o.faq = arr(fq.items).map(function (x, i) { return '<details class="fq rv"' + (i ? '' : ' open') + '><summary>' + e(x.q) + '<i></i></summary><p>' + e(x.a) + '</p></details>'; }).join('');
    /* контакты */
    o.hours = e(S.hours); o.addrS = e(S.addressShort);
    o.tb = '<a class="js-tel" href="tel:+' + L.tel + '">' + e(L.telF) + '</a><a class="hide" href="' + e(L.waHi) + '" target="_blank" rel="noopener">WhatsApp</a>';
    o.cl = (L.tel ? '<a href="tel:+' + L.tel + '">' + ic('tel') + '<span>' + e(L.telF) + '</span></a>' : '') + (L.tel2 ? '<a href="tel:+' + L.tel2 + '">' + ic('tel') + '<span>' + e(L.tel2F) + '</span></a>' : '')
      + '<div>' + ic('clock') + '<span>' + e(S.hours) + '</span></div><div>' + ic('pin') + '<span>' + e(S.addressShort) + ', Астана</span></div>';
    o.cc = '<div class="it">' + ic('pin') + '<div><small>Адрес</small><b>' + e(S.address) + '</b></div></div>'
      + (L.tel ? '<a class="it" href="tel:+' + L.tel + '">' + ic('tel') + '<div><small>Телефон / WhatsApp</small><b>' + e(L.telF) + '</b></div></a>' : '')
      + (L.tel2 ? '<a class="it" href="tel:+' + L.tel2 + '">' + ic('tel') + '<div><small>Телефон</small><b>' + e(L.tel2F) + '</b></div></a>' : '')
      + '<div class="it">' + ic('clock') + '<div><small>Режим работы</small><b>' + e(S.hours) + '</b></div></div>'
      + (L.ig ? '<a class="it" href="https://instagram.com/' + e(L.ig) + '" target="_blank" rel="noopener">' + ic('ig') + '<div><small>Instagram</small><b>@' + e(L.ig) + '</b></div></a>' : '')
      + '<div class="bt"><a class="btn b-wa sm" href="' + e(L.waHi) + '" target="_blank" rel="noopener">' + ic('wa') + ' WhatsApp</a>' + (L.gis ? '<a class="btn b-nv sm" href="' + e(L.gis) + '" target="_blank" rel="noopener">' + ic('map') + ' Открыть в 2ГИС</a>' : '') + '</div>';
    o.ftc = (L.tel ? '<a href="tel:+' + L.tel + '">' + e(L.telF) + '</a>' : '') + (L.tel2 ? '<a href="tel:+' + L.tel2 + '">' + e(L.tel2F) + '</a>' : '') + '<a href="' + e(L.waHi) + '" target="_blank" rel="noopener">WhatsApp</a>' + (L.ig ? '<a href="https://instagram.com/' + e(L.ig) + '" target="_blank" rel="noopener">Instagram</a>' : '');
    o.mbar = '<a class="btn b-ln" href="tel:+' + L.tel + '">' + ic('tel') + ' Позвонить</a><a class="btn b-wa" href="' + e(L.waHi) + '" target="_blank" rel="noopener">' + ic('wa') + ' WhatsApp</a>';
    return o;
  }
  /* атрибуты: картинки, ссылки, карта */
  function attrs(D) {
    var S = D.settings || {}, L = links(S);
    return {
      waHi: L.waHi, map: mapSrc(S),
      img: { hero: (D.hero || {}).bg || 'img/hero.webp', ab1: (D.about || {}).img1 || 'img/themis-clock.webp', ab2: (D.about || {}).img2 || 'img/gavel-sign.webp', why: (D.why || {}).img || 'img/office.webp' }
    };
  }
  var SECS = ['spec', 'biz', 'prices', 'why', 'steps', 'reviews', 'faq'];

  /* браузер: применить данные к готовой странице */
  function apply(D) {
    if (typeof document === 'undefined') return;
    var o = slots(D), a = attrs(D);
    [].forEach.call(document.querySelectorAll('[data-s]'), function (el) { var k = el.getAttribute('data-s'); if (o[k] !== undefined && el.innerHTML !== o[k]) el.innerHTML = o[k]; });
    [].forEach.call(document.querySelectorAll('.js-wa'), function (el) { el.href = a.waHi; });
    [].forEach.call(document.querySelectorAll('[data-img]'), function (el) { var u = a.img[el.getAttribute('data-img')]; if (!u) return; if (el.tagName === 'IMG') { if (el.getAttribute('src') !== u) el.src = u; } else el.style.setProperty('--hb', 'url("' + u + '")'); });
    var mp = document.querySelector('.map iframe'); if (mp && mp.getAttribute('src') !== a.map) mp.src = a.map;
    SECS.forEach(function (k) { var el = document.querySelector('[data-sec="' + k + '"]'); if (el) el.style.display = (D[k] && D[k].on === false) ? 'none' : ''; });
    [].forEach.call(document.querySelectorAll('[data-sec]'), function (el) { var k = el.getAttribute('data-sec'); [].forEach.call(document.querySelectorAll('a[href="#' + el.id + '"]'), function (l) { l.style.display = el.style.display; }); });
    if (D.seo && D.seo.title && document.body.hasAttribute('data-home')) document.title = D.seo.title;
    window.AS_DATA = D;
    if (window.AS_BIND) window.AS_BIND();
  }
  /* слить данные с сервера с данными по умолчанию */
  function merge(d, f) {
    if (!d) return f; if (!f) return d;
    Object.keys(f).forEach(function (k) {
      var a = f[k];
      if (d[k] === undefined || d[k] === null) d[k] = a;
      else if (a && typeof a === 'object' && !Array.isArray(a) && typeof d[k] === 'object' && !Array.isArray(d[k])) Object.keys(a).forEach(function (j) { if (d[k][j] === undefined) d[k][j] = a[j]; });
    });
    return d;
  }
  /* форма заявки: в CRM + в WhatsApp (общая для главной и страниц услуг) */
  function bindForm(getD) {
    var f = document.getElementById('frm'); if (!f) return;
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var q = function (id) { return document.getElementById(id); }, N = q('fN'), P = q('fP'), ok = true, D = getD() || {}, S = D.settings || {};
      [N, P].forEach(function (x) { x.classList.remove('err'); });
      if (!N.value.trim()) { N.classList.add('err'); ok = false; }
      if (P.value.replace(/\D/g, '').length < 10) { P.classList.add('err'); ok = false; }
      if (!ok) return;
      var L = { name: N.value.trim(), phone: P.value.trim(), topic: q('fT').value, message: (q('fM') ? q('fM').value.trim() : ''), source: f.getAttribute('data-src') || 'Сайт: форма заявки', hp: q('fH') ? q('fH').value : '' };
      var t = 'Здравствуйте! Заявка с сайта Asyl Sauyt.\nИмя: ' + L.name + '\nТелефон: ' + L.phone + '\nВопрос: ' + L.topic + (L.message ? '\nСитуация: ' + L.message : '') + '\nХочу записаться на бесплатную консультацию.';
      window.open('https://wa.me/' + dg(S.wa || S.phone) + '?text=' + encodeURIComponent(t), '_blank');
      try { fetch(API + '/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(L), keepalive: true }).catch(function () {}); } catch (e) {}
      var b = f.querySelector('button[type=submit]'), h = b.innerHTML; b.innerHTML = '✓ Заявка отправлена'; setTimeout(function () { b.innerHTML = h; }, 5000);
    });
  }
  return { API: API, bindForm: bindForm, slots: slots, attrs: attrs, apply: apply, merge: merge, dg: dg, fmt: fmt, esc: e };
});
