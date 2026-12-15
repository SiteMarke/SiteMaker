/* sitemaker — сигнал «открыли пример сайта».
   Когда человек открывает /demo/<имя>/ и смотрит его хотя бы 4 секунды, владельцу sitemaker приходит сообщение в Telegram.
   Отправляется только имя демо, заголовок страницы и номер визита с этого устройства. Cookies и личные данные не собираются.
   Свои заходы не считаются: откройте любое демо один раз с ?me=1 в адресе (вернуть обратно — ?me=0). */
(function () {
  'use strict';
  var API = 'https://sitemaker-demo-ping.tamerlankajrolla2.workers.dev';
  try {
    var m = location.pathname.match(/^\/demo\/([a-z0-9][a-z0-9-]{1,60})(\/|$)/i);
    if (!m) return;
    var slug = m[1].toLowerCase(), ua = navigator.userAgent || '';
    if (navigator.webdriver || /bot|crawl|spider|headless|lighthouse|preview/i.test(ua)) return;
    var LS = window.localStorage;
    if (/[?&]me=1(&|$)/.test(location.search)) LS.setItem('sm_me', '1');
    if (/[?&]me=0(&|$)/.test(location.search)) LS.removeItem('sm_me');
    if (LS.getItem('sm_me') || LS.getItem('sitemaker_token')) return;          // владелец сайта
    var key = 'sm_open_' + slug, st = {};
    try { st = JSON.parse(LS.getItem(key) || '{}') || {}; } catch (e) { st = {}; }
    if (st.t && Date.now() - st.t < 3 * 3600e3) return;                         // не чаще раза в 3 часа с одного устройства
    var done = false;
    var send = function () {
      if (done || document.visibilityState !== 'visible') return;
      done = true;
      var n = (+st.n || 0) + 1;
      try { LS.setItem(key, JSON.stringify({ t: Date.now(), n: n })); } catch (e) {}
      fetch(API + '/o', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ s: slug, t: document.title, n: n }) }).catch(function () {});
    };
    var arm = function () { if (document.visibilityState === 'visible') setTimeout(send, 4000); };
    document.addEventListener('visibilitychange', arm);
    arm();
  } catch (e) {}
})();
