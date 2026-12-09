/* TV ZONA KRG — отрисовка сайта из данных.
   Один и тот же код собирает страницу заранее (для Google) и перерисовывает её в браузере,
   когда в админке что-то поменяли. */
(function (root, factory) {
  var TZ = factory();
  if (typeof module === 'object' && module.exports) module.exports = TZ; else root.TZ = TZ;
})(this, function () {
  'use strict';
  var API = 'https://tvzona-api.tamerlankajrolla2.workers.dev';

  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function arr(a) { return Array.isArray(a) ? a : []; }
  function on(x) { return x && x.on !== false; }
  function digits(p) { var x = String(p || '').replace(/\D/g, ''); if (x.length === 11 && x[0] === '8') x = '7' + x.slice(1); if (x.length === 10) x = '7' + x; return x; }
  function wa(D, text) { return 'https://wa.me/' + digits(D.settings.wa || D.settings.phone) + (text ? '?text=' + encodeURIComponent(text) : ''); }
  function tel(D) { return 'tel:+' + digits(D.settings.phone); }
  // заголовок: часть в *звёздочках* — золотым курсивом
  function h(s) { return e(s).replace(/\*([^*]+)\*/g, '<em>$1</em>'); }
  function src(u, small) { u = String(u || ''); if (small && /^i\/[\w-]+\.webp$/.test(u)) return u.replace('.webp', '-s.webp'); return u; }
  function img(u, alt, cls, small, eager) { return u ? '<img src="' + e(src(u, small)) + '" alt="' + e(alt || '') + '"' + (cls ? ' class="' + cls + '"' : '') + (eager ? '' : ' loading="lazy"') + ' decoding="async">' : ''; }
  function igUrl(D, c) { if (!c) return ''; if (/^https?:/.test(c)) return c; return 'https://www.instagram.com/reel/' + c + '/'; }

  var I = {
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.5-.5-1-1.1-1.3-1.7-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
    ph: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r=".9" fill="currentColor" stroke="none"/></g></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z"/><circle cx="12" cy="10" r="2.6"/></g></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></g></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l10.5-6.5z"/></svg>',
    ar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></g></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M4 7h16M4 12h16M4 17h10"/></svg>'
  };
  var IC = {
    ruler: '<path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4Z"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20M6 15h4"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v9h14v-9M12 8S10.5 3 8 3.6C5.6 4.2 7 8 12 8Zm0 0s1.5-5 4-4.4C18.4 4.2 17 8 12 8Z"/>',
    city: '<path d="M3 21h18M5 21V8l6-3v16M11 21V3l8 4v14M8 10h0M8 14h0M15 9h0M15 13h0M15 17h0"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
    tv: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.2L4 20.5l1.3-4.6A8 8 0 1 1 21 12Z"/>'
  };
  function ico(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (IC[k] || IC.star) + '</g></svg>'; }

  function logo() {
    return '<svg class="lg-i" viewBox="0 0 48 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="3" y="3" width="42" height="27" rx="3.5"/><rect x="7.5" y="7.5" width="33" height="18" rx="1.5" stroke-width="1.2" opacity=".55"/><path d="M17 37l4-7M31 37l-4-7"/></g><text x="24" y="22.4" text-anchor="middle" font-family="Georgia,serif" font-size="12" font-weight="700" fill="currentColor" letter-spacing="1">TV</text></svg>';
  }

  /* ---------- разделы ---------- */
  function header(D) {
    var s = D.settings;
    return '<header class="hd" id="top"><div class="w hdw">'
      + '<a class="brand" href="#top" aria-label="' + e(s.brand) + '">' + logo() + '<span><b>' + e(s.brand) + '</b><small>' + e(s.tagline) + '</small></span></a>'
      + '<nav class="nav" id="nav"><a href="#catalog">Цены</a><a href="#services">Что делаем</a><a href="#works">Работы</a><a href="#how">Как работаем</a><a href="#calc">Расчёт</a><a href="#contacts">Контакты</a></nav>'
      + '<div class="hda"><a class="hph" href="' + tel(D) + '">' + e(s.phone) + '</a>'
      + '<a class="btn gold sm hwa" href="' + e(wa(D, D.hero.waText)) + '" target="_blank" rel="noopener" data-lead="Шапка сайта">' + I.wa + '<span>WhatsApp</span></a>'
      + '<button class="ib" type="button" data-settings aria-label="Настройки">' + I.gear + '</button>'
      + '<button class="ib mb" type="button" id="burger" aria-label="Меню">' + I.menu + '</button></div>'
      + '</div></header>';
  }

  function hero(D) {
    var H = D.hero, cards = arr(H.cards).slice(0, 3);
    return '<section class="hero"><div class="glow"></div><div class="w hgrid">'
      + '<div class="htx">'
      + (H.kicker ? '<div class="kick"><i></i>' + e(H.kicker) + '</div>' : '')
      + '<h1>' + h(H.h1) + '</h1>'
      + '<p class="lead">' + e(H.lead) + '</p>'
      + '<div class="cta"><a class="btn gold" href="#calc">' + e(H.btn1 || 'Рассчитать стоимость') + I.ar + '</a><a class="btn line" href="#works">' + e(H.btn2 || 'Смотреть работы') + '</a></div>'
      + '<ul class="bdg">' + arr(H.badges).map(function (b) { return '<li>' + ico(b.i) + '<span><b>' + e(b.b) + '</b>' + e(b.t) + '</span></li>'; }).join('') + '</ul>'
      + '</div>'
      + '<div class="fan" aria-hidden="true">' + cards.map(function (c, i) { return '<div class="fc f' + i + '">' + img(typeof c === 'string' ? c : (c && c.img), '', '', true, i === 1) + '</div>'; }).join('') + '<div class="ring"><svg class="rt" viewBox="0 0 100 100"><defs><path id="rp" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0"/></defs><text><textPath href="#rp">TV ZONA · KRG · ДИЗАЙН · ЗАМЕР · МОНТАЖ ·</textPath></text></svg>' + logo() + '</div></div>'
      + '</div>'
      + (arr(H.tick).length ? '<div class="tick"><div class="tk">' + [0, 1].map(function () { return arr(H.tick).map(function (t) { return '<span>' + e(t) + '</span>'; }).join(''); }).join('') + '</div></div>' : '')
      + '</section>';
  }

  function head(o, id) {
    return '<div class="sh rv"><div>' + (o.kk ? '<div class="kk">' + e(o.kk) + '</div>' : '') + '<h2>' + h(o.h2) + '</h2></div>' + (o.lead ? '<p>' + e(o.lead) + '</p>' : '') + '</div>';
  }

  function catalog(D) {
    var C = D.catalog; if (!on(C)) return '';
    return '<section class="sec" id="catalog"><div class="w">' + head(C)
      + '<div class="cat">' + arr(C.items).map(function (it, i) {
        return '<article class="cc rv d' + (i % 3) + (it.hot ? ' hot' : '') + '">'
          + '<div class="cim">' + img(it.img, it.t) + (it.tag ? '<span class="tag">' + e(it.tag) + '</span>' : '') + '</div>'
          + '<div class="cbd"><h3>' + e(it.t) + '</h3>'
          + '<div class="pr">' + e(it.p) + '</div>'
          + (it.d ? '<p>' + e(it.d) + '</p>' : '')
          + (arr(it.li).length ? '<ul>' + arr(it.li).map(function (x) { return '<li>' + I.ok + e(x) + '</li>'; }).join('') + '</ul>' : '')
          + '<div class="cbt"><a class="btn gold sm" href="#calc" data-pick="' + e(it.t) + '">Рассчитать</a><a class="btn line sm" href="' + e(wa(D, 'Здравствуйте! Интересует: ' + it.t + ' (' + it.p + ')')) + '" target="_blank" rel="noopener" data-lead="' + e(it.t) + '">' + I.wa + 'Спросить</a></div>'
          + '</div></article>';
      }).join('') + '</div>'
      + (C.note ? '<p class="note rv">' + e(C.note) + '</p>' : '')
      + '</div></section>';
  }

  function promo(D) {
    var P = D.promo; if (!on(P)) return '';
    return '<section class="sec pro" id="promo"><div class="w">' + head(P)
      + '<div class="pg">' + arr(P.items).map(function (it, i) {
        return '<div class="pc rv d' + (i % 3) + '">' + (it.img ? '<div class="pim">' + img(it.img, it.t, '', true) + '</div>' : '')
          + '<div class="pbd"><div class="pi">' + ico(it.i || 'gift') + '</div>' + (it.tag ? '<span class="ptag">' + e(it.tag) + '</span>' : '') + '<h3>' + e(it.t) + '</h3><p>' + e(it.d) + '</p></div></div>';
      }).join('') + '</div></div></section>';
  }

  function services(D) {
    var S = D.services; if (!on(S)) return '';
    return '<section class="sec alt" id="services"><div class="w">' + head(S)
      + '<div class="svs">' + arr(S.items).map(function (it, i) {
        return '<a class="sv rv d' + (i % 4) + '" href="#works" data-cat="' + e(it.cat || '') + '">' + img(it.img, it.t, '', true)
          + '<div class="svb"><h3>' + e(it.t) + '</h3><p>' + e(it.d) + '</p><span class="more">Смотреть работы ' + I.ar + '</span></div></a>';
      }).join('') + '</div></div></section>';
  }

  function works(D) {
    var Wk = D.works; if (!on(Wk)) return '';
    var used = {}; arr(Wk.items).forEach(function (x) { used[x.cat] = 1; });
    var cats = arr(Wk.cats).filter(function (c) { return used[c.id]; });
    return '<section class="sec" id="works"><div class="w">' + head(Wk)
      + '<div class="chips rv" role="tablist"><button class="on" data-f="">Все</button>' + cats.map(function (c) { return '<button data-f="' + e(c.id) + '">' + e(c.t) + '</button>'; }).join('') + '</div>'
      + '<div class="wg" id="wg">' + arr(Wk.items).map(function (it, i) {
        return '<button class="wc" type="button" data-w="' + i + '" data-c="' + e(it.cat) + '">' + img(it.img, it.t, '', true) + (it.ig ? '<span class="pl">' + I.play + '</span>' : '') + '<span class="wt">' + e(it.t) + '</span></button>';
      }).join('') + '</div>'
      + '<div class="wmore"><button class="btn line" type="button" id="wMore">Показать ещё</button>'
      + (D.settings.instagram ? '<a class="btn ghost" href="https://www.instagram.com/' + e(D.settings.instagram) + '/" target="_blank" rel="noopener">' + I.ig + 'Все работы в Instagram</a>' : '') + '</div>'
      + '</div></section>';
  }

  function how(D) {
    var Hw = D.how; if (!on(Hw)) return '';
    return '<section class="sec alt" id="how"><div class="w">' + head(Hw)
      + '<ol class="st">' + arr(Hw.items).map(function (it, i) { return '<li class="rv d' + (i % 5) + '"><span class="n">' + String(i + 1).padStart(2, '0') + '</span><h3>' + e(it.t) + '</h3><p>' + e(it.d) + '</p>' + (it.free ? '<span class="fr">' + e(it.free) + '</span>' : '') + '</li>'; }).join('') + '</ol>'
      + '</div></section>';
  }

  function calc(D) {
    var C = D.calc; if (!on(C)) return '';
    function chips(name, list, multi) { return '<div class="ch" data-name="' + name + '"' + (multi ? ' data-multi="1"' : '') + '>' + arr(list).map(function (x, i) { return '<label><input type="' + (multi ? 'checkbox' : 'radio') + '" name="' + name + '" value="' + e(x) + '"' + (!multi && i === 0 ? ' checked' : '') + '><span>' + e(x) + '</span></label>'; }).join('') + '</div>'; }
    return '<section class="sec calc" id="calc"><div class="w cg">'
      + '<div class="ctx rv">' + (C.kk ? '<div class="kk">' + e(C.kk) + '</div>' : '') + '<h2>' + h(C.h2) + '</h2><p class="lead">' + e(C.lead) + '</p>'
      + '<ul class="ck">' + arr(C.points).map(function (x) { return '<li>' + I.ok + e(x) + '</li>'; }).join('') + '</ul>'
      + '<div class="mgr">' + (C.photo ? img(C.photo, D.settings.manager, '', true) : '') + '<div><b>' + e(D.settings.manager) + '</b><small>' + e(C.managerRole || '') + '</small><a href="' + tel(D) + '">' + e(D.settings.phone) + '</a></div></div></div>'
      + '<form class="fm rv d2" id="leadForm" novalidate>'
      + '<label class="fl">Что нужно</label>' + chips('type', C.types)
      + '<label class="fl">Ширина стены / размер</label>' + chips('size', C.sizes)
      + '<label class="fl">Пожелания <small>(можно несколько)</small></label>' + chips('wish', C.wishes, true)
      + '<div class="f2"><div><label class="fl" for="fName">Имя</label><input id="fName" name="name" autocomplete="name" placeholder="Как к вам обращаться"></div>'
      + '<div><label class="fl" for="fPhone">Телефон</label><input id="fPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 7__ ___ __ __"></div></div>'
      + '<label class="fl" for="fMsg">Комментарий <small>(необязательно)</small></label><textarea id="fMsg" name="msg" rows="2" placeholder="Например: квартира в ЖК, хочу с камином"></textarea>'
      + '<button class="btn gold wide" type="submit">' + I.wa + e(C.btn || 'Получить расчёт в WhatsApp') + '</button>'
      + '<p class="fnote" id="fNote">' + e(C.note || '') + '</p>'
      + '</form></div></section>';
  }

  function about(D) {
    var A = D.about; if (!on(A)) return '';
    return '<section class="sec alt" id="about"><div class="w ab">'
      + '<div class="abim rv">' + img(A.photo, D.settings.brand, '', true) + (A.photo2 ? img(A.photo2, '', 'sm2', true) : '') + '</div>'
      + '<div class="abtx rv d2">' + (A.kk ? '<div class="kk">' + e(A.kk) + '</div>' : '') + '<h2>' + h(A.h2) + '</h2>'
      + arr(A.text).map(function (p) { return '<p>' + e(p) + '</p>'; }).join('')
      + '<div class="nums">' + arr(A.nums).map(function (n) { return '<div><b>' + e(n.b) + '</b><span>' + e(n.t) + '</span></div>'; }).join('') + '</div>'
      + '</div></div></section>';
  }

  function reviews(D) {
    var R = D.reviews; if (!on(R)) return '';
    return '<section class="sec" id="reviews"><div class="w">' + head(R)
      + '<div class="rvw">' + arr(R.items).map(function (it, i) {
        return '<a class="rc rv d' + (i % 4) + '" href="' + e(igUrl(D, it.ig)) + '" target="_blank" rel="noopener">' + img(it.img, it.t, '', true) + '<span class="pl">' + I.play + '</span><span class="wt">' + e(it.t) + '</span></a>';
      }).join('') + '</div>'
      + (R.link ? '<div class="wmore"><a class="btn line" href="' + e(R.link) + '" target="_blank" rel="noopener">' + I.ig + e(R.linkText || 'Все отзывы в Instagram') + '</a></div>' : '')
      + '</div></section>';
  }

  function faq(D) {
    var F = D.faq; if (!on(F)) return '';
    return '<section class="sec alt" id="faq"><div class="w fq">' + head(F)
      + '<div class="fqs">' + arr(F.items).map(function (it, i) { return '<details class="rv"' + (i === 0 ? ' open' : '') + '><summary>' + e(it.q) + '<i></i></summary><p>' + e(it.a) + '</p></details>'; }).join('') + '</div>'
      + '</div></section>';
  }

  function contacts(D) {
    var s = D.settings, C = D.contacts || {};
    var gis = s.gis || ('https://2gis.kz/karaganda/search/' + encodeURIComponent(s.address || ''));
    return '<section class="sec cts" id="contacts"><div class="w">' + head(C)
      + '<div class="cgr">'
      + '<a class="ct rv" href="' + e(wa(D, D.hero.waText)) + '" target="_blank" rel="noopener" data-lead="Контакты">' + I.wa + '<small>WhatsApp · ' + e(s.manager) + '</small><b>' + e(s.phone) + '</b><span>Напишите — ответим и посчитаем</span></a>'
      + '<a class="ct rv d1" href="' + tel(D) + '">' + I.ph + '<small>Позвонить</small><b>' + e(s.phone) + '</b><span>' + e(s.hours) + '</span></a>'
      + '<a class="ct rv d2" href="' + e(gis) + '" target="_blank" rel="noopener">' + I.pin + '<small>Адрес</small><b>' + e(s.address) + '</b><span>' + e(s.geo) + ' · открыть в 2ГИС</span></a>'
      + (s.instagram ? '<a class="ct rv d3" href="https://www.instagram.com/' + e(s.instagram) + '/" target="_blank" rel="noopener">' + I.ig + '<small>Instagram</small><b>@' + e(s.instagram) + '</b><span>' + e(s.igNote || 'Новые работы каждую неделю') + '</span></a>' : '')
      + '</div>'
      + '<div class="cta2 rv"><div><h3>' + h(C.ctaH || 'Создадим *ТВ-зону мечты*') + '</h3><p>' + e(C.ctaP || '') + '</p></div><div class="cta"><a class="btn gold" href="' + e(wa(D, D.hero.waText)) + '" target="_blank" rel="noopener" data-lead="Блок внизу">' + I.wa + 'Написать в WhatsApp</a><a class="btn line" href="' + tel(D) + '">' + I.ph + 'Позвонить</a></div></div>'
      + '</div></section>';
  }

  function footer(D) {
    var s = D.settings;
    return '<footer class="ft"><div class="w fw"><a class="brand" href="#top">' + logo() + '<span><b>' + e(s.brand) + '</b><small>' + e(s.tagline) + '</small></span></a>'
      + '<nav><a href="#catalog">Цены</a><a href="#works">Работы</a><a href="#calc">Расчёт</a><a href="#faq">Вопросы</a><a href="#contacts">Контакты</a></nav>'
      + '<div class="fb"><span>© ' + new Date().getFullYear() + ' ' + e(s.brand) + ' · ' + e(s.addressShort || s.address) + '</span><button type="button" class="lnk" data-settings>Настройки</button></div></div></footer>'
      + '<div class="mbar"><a href="' + tel(D) + '" class="mb1">' + I.ph + 'Позвонить</a><a href="' + e(wa(D, D.hero.waText)) + '" target="_blank" rel="noopener" class="mb2" data-lead="Кнопка внизу экрана">' + I.wa + 'WhatsApp</a></div>'
      + '<a class="fab" href="' + e(wa(D, D.hero.waText)) + '" target="_blank" rel="noopener" aria-label="WhatsApp" data-lead="Плавающая кнопка">' + I.wa + '</a>';
  }

  function page(D) {
    return header(D) + '<main>' + hero(D) + catalog(D) + promo(D) + services(D) + works(D) + how(D) + calc(D) + about(D) + reviews(D) + faq(D) + contacts(D) + '</main>' + footer(D);
  }

  function ld(D) {
    var s = D.settings;
    return JSON.stringify({ '@context': 'https://schema.org', '@type': 'FurnitureStore', name: s.brand, description: D.seo.description, telephone: '+' + digits(s.phone),
      address: { '@type': 'PostalAddress', streetAddress: s.street || s.address, addressLocality: 'Караганда', addressCountry: 'KZ' },
      areaServed: 'Караганда', priceRange: '₸₸', url: s.url, image: s.url + 'img/og.jpg', sameAs: s.instagram ? ['https://www.instagram.com/' + s.instagram + '/'] : [] });
  }

  /* объединяет данные с сервера с данными по умолчанию (новые поля из файла не теряются) */
  function merge(d, f) {
    if (!d) return f; if (!f) return d;
    Object.keys(f).forEach(function (k) {
      var a = f[k];
      if (d[k] === undefined || d[k] === null) d[k] = a;
      else if (a && typeof a === 'object' && !Array.isArray(a) && typeof d[k] === 'object' && !Array.isArray(d[k])) Object.keys(a).forEach(function (j) { if (d[k][j] === undefined) d[k][j] = a[j]; });
    });
    return d;
  }

  return { API: API, page: page, ld: ld, merge: merge, wa: wa, tel: tel, digits: digits, esc: e, src: src, igUrl: igUrl, I: I };
});
