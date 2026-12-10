/* Bekkozha&Partners — главная страница берёт тексты, блоки и контакты из админки.
   В HTML уже лежит та же информация по умолчанию, скрипт только обновляет её, если в админке что-то изменили. */
(function () {
  'use strict';
  if (!window.BK) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var e = BK.esc;
  var ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var OLD = { phone: '+7 747 469 37 53', ph: '77474693753', wa: '77474693753', wa2: '77780474228', wa2show: '+7 778 047 42 28', map: '53.2063048, 63.6378255' };
  function arr(x) { return Array.isArray(x) ? x : []; }
  function digits(p) { var x = String(p || '').replace(/\D/g, ''); if (x.length === 11 && x[0] === '8') x = '7' + x.slice(1); if (x.length === 10) x = '7' + x; return x; }
  function fmt(d) { d = digits(d); return d.length === 11 ? '+' + d[0] + ' ' + d.slice(1, 4) + ' ' + d.slice(4, 7) + ' ' + d.slice(7, 9) + ' ' + d.slice(9) : d; }
  function h2(a, b) { return e(a || '') + (b ? ' <em>' + e(b) + '</em>' : ''); }
  function txt(el, v) { if (!el || v == null) return; el.textContent = v; el.style.display = String(v).trim() === '' ? 'none' : ''; }
  function html(el, v) { if (el && v != null) el.innerHTML = v; }
  function show(sec, on) {
    var s = document.getElementById(sec); if (!s) return;
    s.style.display = on === false ? 'none' : '';
    $$('a[href="#' + sec + '"]').forEach(function (a) { if (a.closest('.nav') || a.closest('footer')) a.style.display = on === false ? 'none' : ''; });
  }
  function head(sec, o) {
    var s = document.getElementById(sec); if (!s || !o) return;
    txt($('.kk', s), o.kk);
    var h = $('.h2', s); if (h && (o.h2a || o.h2b)) html(h, h2(o.h2a, o.h2b));
  }
  function replaceText(from, to) {
    if (!from || !to || from === to) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) if (n.nodeValue.indexOf(from) >= 0) list.push(n);
    list.forEach(function (t) { t.nodeValue = t.nodeValue.split(from).join(to); });
  }

  function contacts(S) {
    if (!S) return;
    var ph = digits(S.phone), wa = digits(S.wa), wa2 = digits(S.wa2);
    if (ph) window.__PH = ph;
    if (ph && ph !== OLD.ph) {
      $$('a[href^="tel:"]').forEach(function (a) { a.href = 'tel:+' + ph; });
      replaceText(OLD.phone, S.phone ? fmt(S.phone) : OLD.phone);
    }
    if (wa && wa !== OLD.wa) { $$('a[href*="wa.me/' + OLD.wa + '"]').forEach(function (a) { a.href = a.href.replace('wa.me/' + OLD.wa, 'wa.me/' + wa); }); }
    if (wa) { window.__WA = wa; if (window.__BP) window.__BP.setWA(wa); }
    if (wa2 && wa2 !== OLD.wa2) {
      $$('a[href*="wa.me/' + OLD.wa2 + '"]').forEach(function (a) { a.href = a.href.replace('wa.me/' + OLD.wa2, 'wa.me/' + wa2); });
      replaceText(OLD.wa2show, fmt(wa2));
    }
    var c = document.getElementById('contacts');
    if (c) {
      $$('.inf .row', c).forEach(function (r) {
        var k = ($('small', r) || {}).textContent, sp = $('span', r); if (!sp) return;
        if (k === 'Адрес' && S.address) sp.textContent = S.address;
        if (k === 'Часы' && S.hours) sp.innerHTML = e(S.hours).replace(/\n/g, '<br>');
        if (k === 'Instagram' && S.instagram) sp.innerHTML = '<a href="https://instagram.com/' + e(S.instagram.replace(/^@/, '')) + '" target="_blank" rel="noopener">@' + e(S.instagram.replace(/^@/, '')) + '</a>' + (S.igNote ? ' · ' + e(S.igNote) : '');
        if (k === 'География' && S.geo) sp.textContent = S.geo;
      });
      if (S.gis) $$('a[href^="https://2gis"]', c).forEach(function (a) { a.href = S.gis; });
      var m = String(S.map || '').match(/(-?\d+(?:\.\d+)?)\s*[,; ]\s*(-?\d+(?:\.\d+)?)/), fr = $('iframe', c);
      if (m && fr && String(S.map).trim() !== OLD.map) {
        var la = +m[1], lo = +m[2], src = 'https://www.openstreetmap.org/export/embed.html?bbox=' + (lo - 0.008).toFixed(4) + '%2C' + (la - 0.0035).toFixed(4) + '%2C' + (lo + 0.008).toFixed(4) + '%2C' + (la + 0.0035).toFixed(4) + '&layer=mapnik&marker=' + la + '%2C' + lo;
        if (fr.getAttribute('src') !== src) fr.setAttribute('src', src);
      }
    }
    var fp = $$('footer h4').filter(function (x) { return x.textContent === 'Связь'; })[0];
    if (fp && fp.nextElementSibling) fp.nextElementSibling.innerHTML = e(S.addressShort || S.address || '') + '<br><a href="tel:+' + (ph || OLD.ph) + '">' + e(S.phone ? fmt(S.phone) : OLD.phone) + '</a><br>' + e(S.hoursShort || '');
    if (S.taplink) $$('a[href*="taplink.cc"]').forEach(function (a) { a.href = S.taplink; var sm = $('small', a); if (sm) sm.textContent = S.taplink.replace(/^https?:\/\//, ''); });
  }

  function hero(H) {
    var s = $('.hero'); if (!s || !H) return;
    var kk = $('.kk', s); if (kk && H.kicker) kk.innerHTML = e(H.kicker) + (H.kicker2 ? '<span class="hm">&nbsp;· ' + e(H.kicker2) + '</span>' : '');
    var h1 = $('h1', s); if (h1 && (H.h1a || H.h1b)) h1.innerHTML = e(H.h1a || '') + (H.h1b ? '<em>' + e(H.h1b) + '</em>' : '');
    txt($('.lead', s), H.lead);
    var b = $$('.acts .btn', s); if (b[0] && H.btn1) b[0].innerHTML = e(H.btn1) + ' ' + ARROW; if (b[1]) txt(b[1], H.btn2);
    if (arr(H.creds).length) html($('.creds', s), H.creds.map(function (c) { return '<div class="rv in"><b>' + e(c.b) + '</b><span>' + e(c.t) + '</span></div>'; }).join(''));
    var im = $('.pt .im img', s); if (im && H.photo && im.getAttribute('src') !== H.photo) im.src = H.photo;
    if (im && H.capName) im.alt = H.capName + (H.capRole ? ' — ' + H.capRole : '');
    txt($('.pt .vt', s), H.vt); txt($('.pt .cap b', s), H.capName); txt($('.pt .cap small', s), H.capRole);
    var sc = $('.pt .score', s);
    if (sc) { if (H.score === '-') sc.style.display = 'none'; else if (H.score) { sc.style.display = ''; html($('b', sc), e(H.score) + (H.scoreSmall ? '<small>' + e(H.scoreSmall) + '</small>' : '')); txt($('span', sc), H.scoreText); } }
    var tr = $('.tick .tr', s);
    if (tr && arr(H.tick).length) { var one = H.tick.map(function (t) { return '<span>' + e(t) + '</span><em>§</em> '; }).join(''); tr.innerHTML = one + one; }
  }

  function sit(O) {
    if (!O) return; show('situations', O.on); head('situations', O);
    var s = document.getElementById('situations'); txt($('.lead', s), O.lead);
    var it = arr(O.items).filter(function (x) { return x && x.t; }); if (!it.length) return;
    it.forEach(function (x) { x.a = arr(x.a).filter(Boolean); x.s = x.s || ''; x.h = x.h || ''; });
    html($('#sts'), it.map(function (x, i) { return '<button class="st' + (i ? '' : ' on') + '" data-i="' + i + '"><span>' + String(i + 1).padStart(2, '0') + '</span><b>' + e(x.t) + '</b><small>' + e(x.s) + '</small></button>'; }).join(''));
    if (window.__BP) window.__BP.setSIT(it);
    var cs = $('#cS'); if (cs) cs.innerHTML = it.map(function (x, i) { return '<button type="button" class="chip' + (i ? '' : ' on') + '">' + e(x.t) + '</button>'; }).join('') + '<button type="button" class="chip">Другое</button>';
    $$('.st').forEach(function (b) { b.addEventListener('click', function () { var t = $('b', b).textContent; $$('#cS .chip').forEach(function (x) { x.classList.toggle('on', x.textContent === t); }); }); });
  }

  function practice(O) {
    if (!O) return; show('practice', O.on); head('practice', O);
    var s = document.getElementById('practice'); txt($('.lead', s), O.lead);
    var it = arr(O.items).filter(function (x) { return x && x.t; }); if (!it.length) return;
    html($('.prt', s), it.map(function (x, i) { return '<div class="px rv in"><div class="pn">§ ' + String(i + 1).padStart(2, '0') + '</div><h3>' + e(x.t) + '</h3><ul>' + arr(x.li).filter(Boolean).map(function (l) { return '<li>' + e(l) + '</li>'; }).join('') + '</ul></div>'; }).join(''));
  }

  function formats(O) {
    if (!O) return; show('formats', O.on); head('formats', O);
    var s = document.getElementById('formats');
    var it = arr(O.items).filter(function (x) { return x && x.t; });
    if (it.length) html($('.fmt', s), it.map(function (x, i) {
      return '<div class="fc' + (x.hot ? ' hot' : '') + ' rv in"><span class="rn">' + (ROM[i] || i + 1) + '</span><h3>' + e(x.t) + '</h3><div class="pr">' + e(x.pr || '') + (x.prs ? ' <small>· ' + e(x.prs) + '</small>' : '') + '</div><ul>' + arr(x.li).filter(Boolean).map(function (l) { return '<li>' + e(l) + '</li>'; }).join('') + '</ul><a class="btn ' + (x.hot ? 'b-brass' : 'b-line') + '" href="#book" data-f="' + e(x.f || '') + '">' + e(x.btn || 'Записаться') + '</a></div>';
    }).join(''));
    var fs = []; it.forEach(function (x) { if (x.f && fs.indexOf(x.f) < 0) fs.push(x.f); });
    var cf = $('#cF'); if (cf && fs.length) cf.innerHTML = fs.map(function (f, i) { return '<button type="button" class="chip' + (i ? '' : ' on') + '">' + e(f) + '</button>'; }).join('');
    $$('[data-f]', s).forEach(function (a) { a.addEventListener('click', function () { $$('#cF .chip').forEach(function (c) { c.classList.toggle('on', c.textContent === a.dataset.f); }); }); });
    var pay = arr(O.pay).filter(function (x) { return x && (x.b || x.t); });
    if (pay.length) html($('.pay', s), pay.map(function (p) { return '<span><b>' + e(p.b) + '</b> — ' + e(p.t) + '</span>'; }).join(''));
    var st = arr(O.steps).filter(function (x) { return x && x.t; });
    if (st.length) html($('.proc', s), st.map(function (p, i) { return '<div class="pr5 rv in"><i>' + (i + 1) + '</i><h4>' + e(p.t) + '</h4><p>' + e(p.p || '') + '</p></div>'; }).join(''));
  }

  function reviews(O) {
    if (!O) return; show('reviews', O.on); head('reviews', O);
    var s = document.getElementById('reviews');
    var r = $('.rate', s);
    if (r) { txt($('b', r), O.rating); var sp = $('span', r); if (sp) sp.innerHTML = '<i>★★★★★</i><br>' + e(O.count || '') + (O.link ? '<br><a href="' + e(O.link) + '" target="_blank" rel="noopener" style="color:var(--brass2);border-bottom:1px solid">Читать все →</a>' : ''); }
    var it = arr(O.items).filter(function (x) { return x && x.q; }); if (!it.length) return;
    html($('#slider'), it.map(function (x, i) { return '<figure class="sl' + (i ? '' : ' on') + '"><blockquote>«' + e(String(x.q).replace(/^«|»$/g, '')) + '»</blockquote><figcaption><span>★★★★★</span> ' + e(x.src || '') + '</figcaption></figure>'; }).join(''));
    var cn = $('.cn', s); if (cn) cn.innerHTML = '<b id="ci">01</b> / ' + String(it.length).padStart(2, '0');
    if (window.__BP) window.__BP.reSlider();
  }

  function faq(O) {
    if (!O) return; show('faq', O.on); head('faq', O);
    var s = document.getElementById('faq'); txt($('.lead', s), O.lead);
    var it = arr(O.items).filter(function (x) { return x && x.q; }); if (!it.length) return;
    var box = $$('.fq', s)[0]; if (!box) return;
    html(box.parentNode, it.map(function (x, i) { return '<details class="fq rv in"><summary><span>' + (ROM[i] || i + 1) + '.</span>' + e(x.q) + '<i></i></summary><p>' + e(x.a || '').replace(/\n/g, '<br>') + '</p></details>'; }).join(''));
  }

  function teamHead(O) {
    var s = document.getElementById('team'); if (!s || !O) return;
    txt($('.kk', s), O.kk); txt($('.thead .lead', s), O.lead);
    var h = $('.h2', s);
    if (h) {
      if (O.h2a) h.innerHTML = e(O.h2a) + (O.h2b ? ' <em>' + e(O.h2b) + '</em>' : '');
      else txt($('em', h), O.h2b);
    }
    var ts = $('.tstat', s); if (!ts) return;
    var cnt = document.getElementById('tCount'), n = cnt ? cnt.textContent : String(window.__TEAMN || 6), parts = [];
    if (O.showCount !== false) parts.push('<div><b id="tCount">' + e(n) + '</b><span>' + e(O.countText || 'специалистов') + '</span></div>');
    arr(O.stats).forEach(function (x) { if (x && (String(x.b || '').trim() || String(x.t || '').trim())) parts.push('<div>' + (String(x.b || '').trim() ? '<b>' + e(x.b) + '</b>' : '') + (String(x.t || '').trim() ? '<span>' + e(x.t) + '</span>' : '') + '</div>'); });
    ts.innerHTML = parts.join(''); ts.style.display = parts.length ? '' : 'none';
  }

  function apply(d) {
    if (!d) return;
    try { contacts(d.settings); } catch (er) {}
    if (!$('.hero')) return; // страница юриста: только контакты
    try { hero(d.home); } catch (er) {}
    try { sit(d.sit); } catch (er) {}
    try { practice(d.practice); } catch (er) {}
    try { formats(d.formats); } catch (er) {}
    try { reviews(d.reviews); } catch (er) {}
    try { faq(d.faq); } catch (er) {}
    try { teamHead(d.teamHead); } catch (er) {}
    try { head('contacts', d.contacts); } catch (er) {}
    try {
      if (d.seo && d.seo.title) document.title = d.seo.title;
      var md = $('meta[name="description"]'); if (md && d.seo && d.seo.description) md.setAttribute('content', d.seo.description);
    } catch (er) {}
  }
  var c = BK.cached(); if (c) apply(c);
  BK.load().then(apply);
})();
