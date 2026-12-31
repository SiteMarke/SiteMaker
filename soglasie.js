/* Согласие на обработку персональных данных для форм с телефоном. Подключение: <script src="https://sitemakerkz.com/soglasie.js" data-n="Название бизнеса" data-b="1" defer></script>
   data-b="1": заявка пишется в базу сайта. Без него: заявка уходит владельцу в WhatsApp. data-id: ИИН или БИН владельца, когда он известен.
   Галочка пустая, без неё отправка не проходит. Отметка о согласии уходит вместе с заявкой. */
(function () {
  if (window.__sgl) return; window.__sgl = 1;
  var V = '2026-12-30', S = document.currentScript || {}, d = S.dataset || {}, W = d.n || document.title.split(/[—|·:]/)[0].trim(), ID = d.id || '', B = d.b === '1', ok = false, at = 0, D = document;
  var kk = function () { return /^k[kz]/i.test(D.documentElement.lang || '') || /^k[kz]/i.test(D.documentElement.dataset.lang || ''); };
  var t = function (a, b) { return kk() ? b : a; }, esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var T = 'input[type=tel],input[autocomplete=tel],input[inputmode=tel]', BT = 'button,input[type=submit],a[role=button],a.btn,a.bt';
  var css = '.sgl{display:grid!important;grid-template-columns:26px minmax(0,1fr)!important;gap:11px!important;align-items:center!important;margin:14px 0!important;padding:0!important;min-height:44px;width:100%!important;max-width:100%!important;grid-column:1/-1!important;flex:1 0 100%!important;box-sizing:border-box!important;cursor:pointer;font-size:14px!important;line-height:1.4!important;font-weight:400!important;text-align:left!important;text-transform:none!important;letter-spacing:0!important;color:inherit;background:none!important;border:0;position:static!important}.sgl input{appearance:none!important;-webkit-appearance:none!important;position:static!important;opacity:1!important;width:26px!important;height:26px!important;min-width:26px!important;min-height:0!important;margin:0!important;padding:0!important;border:2px solid #7d8796!important;border-radius:7px!important;background:#fff center/18px no-repeat!important;cursor:pointer;box-shadow:none!important;display:block!important}.sgl input:checked{background-color:#12703f!important;border-color:#12703f!important;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23fff\' stroke-width=\'3.4\'%3E%3Cpath d=\'m5 12.500 4.500 4.500L19 7.500\'/%3E%3C/svg%3E")!important}.sgl input:focus-visible{outline:3px solid #6aa9ff!important;outline-offset:2px}.sgl span{display:block!important;margin:0!important;padding:0!important;font:inherit!important;color:inherit!important;opacity:1!important;position:static!important}.sgl a{color:inherit!important;text-decoration:underline!important;text-underline-offset:3px;font:inherit!important;display:inline!important;padding:0!important;background:none!important}.sgl.no input{border-color:#d92d20!important}.sgl small{display:none;color:#fff!important;background:#b42318!important;border-radius:8px;padding:7px 10px;font-size:13px!important;line-height:1.35!important;grid-column:1/-1}.sgl.no small{display:block}.sgw{border:0;border-radius:18px;padding:0;width:min(620px,calc(100vw - 28px));max-height:86vh;margin:auto;color:#1b2430;background:#fff;font:400 16px/1.5 system-ui,sans-serif}.sgw::backdrop{background:rgba(10,16,26,.6)}.sgw>div{padding:24px 22px;overflow:auto;max-height:86vh;box-sizing:border-box}.sgw h2{margin:0 0 14px;font:700 22px/1.25 system-ui,sans-serif;color:#1b2430}.sgw dt{font-weight:600;margin-top:12px;color:#1b2430}.sgw dd{margin:2px 0 0;color:#3c4757}.sgw button{margin-top:20px;width:100%;min-height:50px;border:0;border-radius:12px;background:#1b2430;color:#fff;font:600 16px system-ui,sans-serif;cursor:pointer}';
  var st = D.createElement('style'); st.textContent = css; D.head.appendChild(st);

  function terms() {
    var L = [
      [t('Кому даю согласие', 'Келісімді кімге беремін'), esc(W) + (ID ? ', ' + t('ИИН/БИН ', 'ЖСН/БСН ') + esc(ID) : '')],
      [t('Чьи данные', 'Кімнің деректері'), t('Мои. Имя и телефон я пишу в форме сам(а).', 'Менің деректерім. Атым мен телефонымды нысанға өзім жазамын.')],
      [t('Какие данные', 'Қандай деректер'), t('Имя, телефон и всё, что я укажу в этой форме: заказ, адрес, дата, комментарий.', 'Атым, телефоным және осы нысанда көрсеткенімнің бәрі: тапсырыс, мекенжай, күні, түсініктеме.')],
      [t('Зачем', 'Не үшін'), t('Чтобы ответить мне и выполнить мою заявку или заказ. Рекламу по этим данным не рассылают.', 'Маған жауап беру және өтінімімді не тапсырысымды орындау үшін. Бұл деректермен жарнама таратпайды.')],
      [t('Что с ними делают', 'Олармен не істейді'), t('Собирают, записывают, хранят, уточняют, используют и удаляют.', 'Жинайды, жазады, сақтайды, нақтылайды, пайдаланады және жояды.')],
      [t('На какой срок', 'Қандай мерзімге'), t('Пока это нужно для моей заявки, но не дольше трёх лет. Раньше, если я отзову согласие.', 'Өтінімім үшін қажет болғанша, бірақ үш жылдан артық емес. Келісімді қайтарып алсам, одан ерте.')],
      [t('Передача другим', 'Басқаларға беру'), t('Только тем, кто выполняет мой заказ, и тому, кто обслуживает сайт. Данные не продают и не публикуют.', 'Тек тапсырысымды орындайтындарға және сайтқа қызмет көрсететін маманға. Деректерді сатпайды және жарияламайды.')],
      [t('Передача за границу', 'Шетелге беру'), B ? t('Есть. Хранится заявка в Казахстане, но по пути может пройти через серверы Cloudflare, а в WhatsApp через его серверы. Они находятся за пределами Казахстана.', 'Бар. Өтінім Қазақстанда сақталады, бірақ жолда Cloudflare серверлері арқылы, ал WhatsApp-та оның серверлері арқылы өтуі мүмкін. Олар Қазақстаннан тыс жерде.') : t('Есть. Заявка уходит через WhatsApp, его серверы находятся за пределами Казахстана.', 'Бар. Өтінім WhatsApp арқылы жіберіледі, оның серверлері Қазақстаннан тыс жерде.')],
      [t('Публикация', 'Жариялау'), t('Нет.', 'Жоқ.')],
      [t('Как отозвать согласие', 'Келісімді қалай қайтарып аламын'), t('Написать или позвонить по номеру, который указан на этом сайте, и попросить удалить данные. Их удалят не позже чем через 15 рабочих дней.', 'Осы сайтта көрсетілген нөмірге жазып не қоңырау шалып, деректерді жоюды сұрау. Оларды 15 жұмыс күнінен кешіктірмей жояды.')]
    ];
    var w = D.createElement('dialog'); w.className = 'sgw'; w.innerHTML = '<div><h2>' + t('Согласие на обработку персональных данных', 'Дербес деректерді өңдеуге келісім') + '</h2><dl style="margin:0">' + L.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl><button type="button">' + t('Понятно', 'Түсінікті') + '</button></div>';
    D.body.appendChild(w); w.addEventListener('click', function (e) { if (e.target === w || e.target.tagName === 'BUTTON') { e.stopPropagation(); w.close(); } }); w.addEventListener('close', function () { w.remove(); }); w.showModal();
  }
  // где форма и какая кнопка её отправляет
  var LOG = '[type=password],[autocomplete=username],[name=login],[name=pw]';
  function box(i) { if (i.matches('[autocomplete=username]') || i.closest('[data-nosgl]')) return null; var f = i.closest('form'), n; if (f && f.querySelector(LOG)) return null; if (f && send(f, 1)) return f; for (n = i.parentElement; n && n !== D.body; n = n.parentElement) if (send(n, 1)) return n; if (f && send(f)) return f; for (n = i.parentElement; n && n !== D.body; n = n.parentElement) if (send(n)) return n; return null; }
  var GO = /отправ|заказ|оформ|запис|брон|whatsapp|получ|рассч|перезвон|жібер|тапсырыс|жазыл/i; // кнопок отправки бывает две: на сайт и в WhatsApp
  function send(x, only) {
    var L = [].filter.call(x.querySelectorAll(BT), function (b) { return !b.closest('.sgl') && !b.hidden; }), s = L.filter(function (b) { return b.type === 'submit' && (b.tagName === 'INPUT' || b.hasAttribute('type') || x.tagName === 'FORM'); }); if (s.length && !(only && !GO.test(s[s.length - 1].textContent + (s[s.length - 1].value || '')))) return s[s.length - 1];
    var tel = x.querySelector(T), a = L.filter(function (b) { return tel && (tel.compareDocumentPosition(b) & 4) && b.textContent.trim().length > 3; }), g = a.filter(function (b) { return GO.test(b.textContent); }); return g[0] || (only ? null : a[0]) || null;
  }
  function add(i) {
    var x = box(i); if (!x || x.querySelector('.sgl')) return; var b = send(x); if (!b) return;
    var l = D.createElement('label'); l.className = 'sgl'; l.lang = D.documentElement.lang || 'ru';
    l.innerHTML = '<input type="checkbox" data-sgl aria-describedby="sgl-e"' + (ok ? ' checked' : '') + '><span></span><small role="alert"></small>'; word(l);
    var p = b, q = b.parentElement; while (q && q !== x && q.querySelectorAll(BT).length >= 1 && !q.querySelector('input:not([type=hidden]),textarea,select')) { p = q; q = q.parentElement; } // весь ряд кнопок, а не одна из них
    p.parentElement.insertBefore(l, p);
  }
  function word(l) { var h = t('Даю <a href="#" data-sgt>согласие на обработку моих персональных данных</a>', '<a href="#" data-sgt>Дербес деректерімді өңдеуге келісім</a> беремін'), m = t('Поставьте галочку, без неё заявку отправить нельзя', 'Белгі қойыңыз, онсыз өтінім жіберілмейді'); if (l.w !== h) { l.w = h; l.children[1].innerHTML = h; l.children[2].textContent = m; } }
  function all() { D.querySelectorAll(T).forEach(add); D.querySelectorAll('.sgl').forEach(word); }
  function stop(e, x) { var l = x && x.querySelector('.sgl'); if (!l || !l.offsetParent || l.firstChild.checked) return false; e.preventDefault(); e.stopImmediatePropagation(); l.classList.add('no'); l.scrollIntoView({ block: 'center', behavior: 'smooth' }); l.firstChild.focus({ preventScroll: true }); return true; }
  window.addEventListener('submit', function (e) { stop(e, e.target); }, true);
  window.addEventListener('click', function (e) {
    var el = e.target; if (!el || !el.closest) return; if (el.closest('[data-sgt]')) { e.preventDefault(); e.stopImmediatePropagation(); return terms(); }
    var b = el.closest(BT); if (!b || b.closest('.sgl,.sgw')) return; for (var x = b.parentElement; x && x !== D.body; x = x.parentElement) if (x.querySelector('.sgl')) { var i = x.querySelector(T); if (!i) continue; var f = box(i), l = x.querySelector('.sgl'); if (f && f.contains(b) && (send(f) === b || (GO.test(b.textContent) && (l.compareDocumentPosition(b) & 4)))) stop(e, x); return; }
  }, true);
  D.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-sgl]')) { ok = e.target.checked; at = ok ? Date.now() : 0; D.querySelectorAll('[data-sgl]').forEach(function (i) { i.checked = ok; i.closest('.sgl').classList.remove('no'); }); } }, true);
  // отметка о согласии вместе с заявкой: поле consent и, если есть комментарий, строка в нём
  var F = window.fetch, PH = /^(ph|phone|tel|p|fphone|contact)$/i, CM = ['comment', 'note', 'msg', 'message', 'comm', 'text', 'x', 'c', 'cm'];
  var stamp = function () { var z = new Date(at + 5 * 36e5).toISOString(); return z.slice(8, 10) + '.' + z.slice(5, 7) + '.' + z.slice(0, 4) + ' ' + z.slice(11, 16); };
  function mark(o, lv) { if (!o || typeof o !== 'object' || Array.isArray(o)) return false; var K = Object.keys(o), has = K.some(function (k) { return PH.test(k) && /\d{3}.*\d{3}/.test(String(o[k])); }), hit = false; if (has) { o.consent = { t: at, v: V }; var c = CM.find(function (k) { return typeof o[k] === 'string'; }); if (c) o[c] = (o[c] ? o[c] + '\n' : '') + '[Согласие на обработку данных: ' + stamp() + ', редакция ' + V + ']'; return true; } if (lv < 2) K.forEach(function (k) { if (mark(o[k], lv + 1)) hit = true; }); return hit; }
  // эти сайты отправляют заявку сразу на сервер в Казахстане
  var KZ = /^https:\/\/(avangard|alina|assem|tanvek|imarket|asyl|bekkozha|tvzona|ll|zk)-api\.tamerlankajrolla2\.workers\.dev\/(lead|order)$/;
  function kz(u) { var m = typeof u === 'string' && u.match(KZ); return m ? 'https://zayavki.sitemakerkz.com/lead.php/' + m[1] + '-api' : u; }
  if (F) window.fetch = function (u, o) { try { if (ok && o && /^post$/i.test(o.method || '') && typeof o.body === 'string' && o.body[0] === '{') { var j = JSON.parse(o.body); if (mark(j, 0)) { o = Object.assign({}, o, { body: JSON.stringify(j) }); u = kz(u); } } } catch (e) { /* отправляем как есть */ } return F.call(this, u, o); };
  var N = navigator, BC = N.sendBeacon && N.sendBeacon.bind(N); if (BC) N.sendBeacon = function (u, b) { // часть сайтов отправляет заявку так, пока открывается WhatsApp
    if (!ok || !(typeof b === 'string' || b instanceof Blob)) return BC(u, b); var go = function (s) { try { var j = s[0] === '{' && JSON.parse(s); if (j && mark(j, 0)) { F.call(window, kz(u), { method: 'POST', body: JSON.stringify(j), keepalive: true }).catch(function () {}); return; } } catch (e) { /* отправляем как есть */ } BC(u, b); };
    if (typeof b === 'string') go(b); else b.text().then(go, function () { BC(u, b); }); return true;
  };
  all(); var tm; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(all, 60); }).observe(D.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['lang'] });
})();
