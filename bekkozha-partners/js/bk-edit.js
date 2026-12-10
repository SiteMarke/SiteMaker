/* Bekkozha&Partners — правки «на месте».
   1) На сайте: применяет сохранённые правки (тексты, фото, скрытые блоки) поверх страницы.
   2) Режим редактора (?edit=1, нужен вход в админку): нажимаете на любой текст — меняете его,
      на фото — заменяете, любой блок можно скрыть. Сохраняется на сервер, видно всем. */
(function () {
  'use strict';
  if (!window.BK) return;
  var API = BK.API, LT = 'bk_admin_tok';
  var Q = new URLSearchParams(location.search);
  var LAW = /lawyer\.html$/.test(location.pathname);
  var PAGE = LAW ? 'lawyer:' + (Q.get('m') || '') : 'home';
  var EDIT = Q.get('edit') === '1';
  var E = { t: {}, img: {}, hide: {} };
  var applied = false;

  var css = document.createElement('style');
  css.textContent = '.bk-hid{display:none!important}.drole:empty,.tstat b:empty,.tstat span:empty,#lRole:empty,#lTag:empty,#lShort:empty{display:none}'
    + 'body.bk-ed{padding-bottom:120px}body.bk-ed .bk-hov{outline:2px dashed rgba(122,30,48,.55);outline-offset:2px;cursor:text}'
    + 'body.bk-ed img.bk-hov{cursor:pointer;outline-color:#c9974a}body.bk-ed .bk-sel{outline:2px solid #c9974a!important;outline-offset:3px;background:rgba(201,151,74,.08)}'
    + 'body.bk-ed [contenteditable=true]{outline:2px solid #2f7d4f!important;outline-offset:3px;background:rgba(47,125,79,.06);cursor:text}'
    + 'body.bk-ed.bk-showhid .bk-hid{display:revert!important;opacity:.35;outline:2px dashed #b00020!important}'
    + 'body.bk-ed .rv{opacity:1!important;transform:none!important}'
    + '#bkEd{position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#1c1416;color:#fff;font:500 14px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 -10px 30px rgba(0,0,0,.3);padding:10px 12px calc(10px + env(safe-area-inset-bottom))}'
    + '#bkEd .r{display:flex;gap:8px;align-items:center;flex-wrap:wrap;max-width:1200px;margin:0 auto}#bkEd .s{flex:1;min-width:180px;font-size:13px;color:#e8d9c4}'
    + '#bkEd button,#bkEd select{font:600 13px system-ui,sans-serif;border:1px solid rgba(255,255,255,.25);background:#2b2124;color:#fff;border-radius:6px;padding:9px 12px;cursor:pointer}'
    + '#bkEd button:disabled{opacity:.4;cursor:default}#bkEd .pr{background:#c9974a;border-color:#c9974a;color:#1c1416}#bkEd .wn{background:#7a1e30;border-color:#7a1e30}'
    + '#bkEd .dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#c9974a;margin-right:6px;vertical-align:middle;visibility:hidden}#bkEd.dirty .dot{visibility:visible}'
    + '#bkEdT{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:100000;background:#1c1416;color:#fff;padding:10px 16px;border-radius:8px;font:600 14px system-ui,sans-serif;display:none;max-width:90vw;text-align:center}'
    + '@media(max-width:700px){#bkEd{padding:8px 8px calc(8px + env(safe-area-inset-bottom))}#bkEd .r{gap:5px}#bkEd .s{flex-basis:100%;font-size:12px}#bkEd select{flex:1 1 100%;padding:6px 8px;font-size:12.5px}#bkEd button{padding:6px 8px;font-size:12px}body.bk-ed{padding-bottom:170px}}';
  document.head.appendChild(css);

  /* ---------- адрес элемента на странице ---------- */
  function key(el) {
    var parts = [];
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.id && el.id.indexOf('bk') !== 0) { parts.unshift('#' + el.id); return parts.join('/'); }
      var p = el.parentElement; if (!p) break;
      var i = 0, s = el; while ((s = s.previousElementSibling)) if (s.tagName === el.tagName) i++;
      parts.unshift(el.tagName.toLowerCase() + ':' + i); el = p;
    }
    return parts.join('/');
  }
  function find(k) {
    var segs = String(k).split('/'), el = document.body, i = 0;
    if (segs[0] && segs[0][0] === '#') { el = document.getElementById(segs[0].slice(1)); i = 1; }
    for (; i < segs.length && el; i++) {
      var m = segs[i].split(':'), t = (m[0] || '').toUpperCase(), n = +m[1], c = 0, f = null;
      for (var ch = el.firstElementChild; ch; ch = ch.nextElementSibling) if (ch.tagName === t) { if (c === n) { f = ch; break; } c++; }
      el = f;
    }
    return el;
  }

  /* ---------- безопасный HTML: только текст и простое оформление ---------- */
  var OK = { EM: 1, B: 1, I: 1, STRONG: 1, SMALL: 1, BR: 1, SPAN: 1 };
  function clean(html) {
    var box = document.createElement('div'); box.innerHTML = html;
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1) { c.remove(); return; }
        if (c.tagName === 'DIV' || c.tagName === 'P') { walk(c); var f = document.createDocumentFragment(); if (c.previousSibling) f.appendChild(document.createElement('br')); while (c.firstChild) f.appendChild(c.firstChild); c.replaceWith(f); return; }
        if (!OK[c.tagName]) { c.replaceWith(document.createTextNode(c.textContent)); return; }
        var cls = c.tagName === 'SPAN' ? c.getAttribute('class') : null;
        while (c.attributes.length) c.removeAttribute(c.attributes[0].name);
        if (cls && /^[\w\s-]+$/.test(cls)) c.setAttribute('class', cls);
        walk(c);
      });
    })(box);
    return box.innerHTML.replace(/(<br>\s*)+$/, '').trim();
  }

  /* значки (svg) внутри текста сохраняем как есть */
  function svgs(el) { return Array.prototype.filter.call(el.children, function (c) { return c.tagName.toLowerCase() === 'svg'; }); }
  function setHtml(el, h) { var keep = svgs(el); el.innerHTML = h; keep.forEach(function (x) { el.appendChild(document.createTextNode(' ')); el.appendChild(x); }); }

  /* ---------- применение правок ---------- */
  function bucket(d) { var b = d && d.edits && d.edits[PAGE]; return { t: (b && b.t) || {}, img: (b && b.img) || {}, hide: (b && b.hide) || {} }; }
  function apply() {
    Object.keys(E.t).forEach(function (k) { var el = find(k); if (el && el.getAttribute('contenteditable') !== 'true') setHtml(el, E.t[k]); });
    Object.keys(E.img).forEach(function (k) { var el = find(k); if (el && el.tagName === 'IMG' && el.getAttribute('src') !== E.img[k]) { el.removeAttribute('srcset'); el.src = E.img[k]; } });
    document.querySelectorAll('.bk-hid').forEach(function (el) { el.classList.remove('bk-hid'); });
    Object.keys(E.hide).forEach(function (k) { var el = find(k); if (el) el.classList.add('bk-hid'); });
    applied = true;
  }
  function fromData(d) { if (!dirty) E = bucket(d); apply(); }
  var c0 = BK.cached(); if (c0) fromData(c0);
  BK.load().then(function (d) { fromData(d); setTimeout(apply, 400); });

  if (!EDIT) return;

  /* ================= режим редактора ================= */
  var tok = null; try { tok = JSON.parse(localStorage.getItem(LT) || 'null'); } catch (e) {}
  var authed = tok && tok.token && tok.exp > Date.now();
  var dirty = false, sel = null, editing = null;
  var bar = document.createElement('div'); bar.id = 'bkEd';
  var tt = document.createElement('div'); tt.id = 'bkEdT'; document.body.appendChild(tt);
  var tmr; function toast(m) { tt.textContent = m; tt.style.display = 'block'; clearTimeout(tmr); tmr = setTimeout(function () { tt.style.display = 'none'; }, 2600); }

  if (!authed) {
    bar.innerHTML = '<div class="r"><span class="s">Чтобы редактировать сайт, сначала войдите в админку.</span><button class="pr" id="bkLogin">Войти в админку</button></div>';
    document.body.appendChild(bar);
    document.getElementById('bkLogin').onclick = function () { location.href = 'admin.html'; };
    return;
  }

  document.body.classList.add('bk-ed');
  bar.innerHTML = '<div class="r"><span class="s" id="bkS"><span class="dot"></span>Нажмите на любой текст, чтобы изменить его, или на фото, чтобы заменить.</span>'
    + '<select id="bkPg" title="Страница"></select>'
    + '<button id="bkUp" disabled title="Выделить блок крупнее">⬆ Блок крупнее</button>'
    + '<button id="bkImg" disabled>Заменить фото</button>'
    + '<button id="bkHide" disabled>Скрыть</button>'
    + '<button id="bkUndo" disabled title="Вернуть этот элемент как было">Вернуть как было</button>'
    + '<button id="bkShow">Показать скрытые</button>'
    + '<button class="pr" id="bkSave" disabled>Сохранить</button>'
    + '<button id="bkExit">Выйти</button></div>'
    + '<input type="file" accept="image/*" id="bkFile" hidden>';
  document.body.appendChild(bar);
  var $ = function (id) { return document.getElementById(id); };

  // список страниц
  BK.load().then(function (d) {
    var o = '<option value="./?edit=1"' + (LAW ? '' : ' selected') + '>Главная</option>';
    (d.team || []).forEach(function (m) { var u = 'lawyer.html?m=' + encodeURIComponent(m.id) + '&edit=1'; o += '<option value="' + u + '"' + (PAGE === 'lawyer:' + m.id ? ' selected' : '') + '>Страница: ' + BK.esc(m.name) + '</option>'; });
    $('bkPg').innerHTML = o;
  });
  $('bkPg').onchange = function () { if (dirty && !confirm('Есть несохранённые изменения. Перейти без сохранения?')) { this.value = this.querySelector('[selected]') ? this.querySelector('[selected]').value : this.options[0].value; return; } dirty = false; location.href = this.value; };

  function mark() { dirty = true; bar.classList.add('dirty'); $('bkSave').disabled = false; }
  function inBar(el) { return el.closest && (el.closest('#bkEd') || el.closest('#bkEdT')); }
  function hasText(el) { for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return true; return false; }
  var INL = { EM: 1, B: 1, I: 1, STRONG: 1, SMALL: 1, SPAN: 1, BR: 1 };
  function textTarget(el) {
    var t = el;
    while (t && t !== document.body && !hasText(t)) { if (!INL[t.tagName]) break; t = t.parentElement; }
    if (!t || t === document.body || !hasText(t)) {
      // элемент без своего текста (например, кнопка со значком) — ищем первый вложенный текст
      if (el.children.length === 0 && el.textContent.trim()) t = el; else return null;
    }
    while (INL[t.tagName] && t.parentElement && hasText(t.parentElement) && t.parentElement !== document.body) t = t.parentElement;
    var bad = t.closest('script,style,svg,select,textarea,input,iframe'); if (bad) return null;
    // в элементе не должно быть блоков внутри — иначе редактируем только текст
    for (var c = t.firstElementChild; c; c = c.nextElementSibling) if (!INL[c.tagName] && c.tagName.toLowerCase() !== 'svg') return null;
    return t;
  }
  function select(el) {
    if (sel) sel.classList.remove('bk-sel');
    sel = el; if (sel) sel.classList.add('bk-sel');
    $('bkUp').disabled = !sel || !sel.parentElement || sel.parentElement === document.body;
    $('bkHide').disabled = !sel; $('bkImg').disabled = !(sel && sel.tagName === 'IMG');
    var k = sel && key(sel); $('bkUndo').disabled = !(k && (E.t[k] != null || E.img[k] || E.hide[k]));
    $('bkHide').textContent = sel && sel.classList.contains('bk-hid') ? 'Показать снова' : 'Скрыть';
  }
  function finish() {
    if (!editing) return;
    var el = editing, k = key(el); editing = null;
    el.removeAttribute('contenteditable');
    var keep = el._bkSvg || []; delete el._bkSvg;
    var h = clean(el.innerHTML);
    if (h !== el.dataset.bkOrig) { E.t[k] = h; mark(); }
    el.innerHTML = h; keep.forEach(function (x) { el.appendChild(document.createTextNode(' ')); el.appendChild(x); });
    delete el.dataset.bkOrig; select(el);
  }
  function startEdit(el) {
    if (editing === el) return; finish();
    editing = el; el._bkSvg = svgs(el); el._bkSvg.forEach(function (x) { x.remove(); }); el.dataset.bkOrig = clean(el.innerHTML);
    el.setAttribute('contenteditable', 'true'); el.focus();
    try { var r = document.createRange(); r.selectNodeContents(el); r.collapse(false); var s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) {}
    select(el);
    $('bkS').innerHTML = '<span class="dot"></span>Пишите прямо в выделенном месте. Enter — готово, Shift+Enter — новая строка.';
  }

  document.addEventListener('mouseover', function (ev) { var el = ev.target; if (inBar(el)) return; var t = el.tagName === 'IMG' ? el : textTarget(el); if (t) t.classList.add('bk-hov'); }, true);
  document.addEventListener('mouseout', function (ev) { document.querySelectorAll('.bk-hov').forEach(function (x) { x.classList.remove('bk-hov'); }); }, true);
  document.addEventListener('click', function (ev) {
    var el = ev.target; if (inBar(el)) return;
    if (editing && editing.contains(el)) { ev.preventDefault(); return; }
    ev.preventDefault(); ev.stopPropagation();
    if (el.tagName === 'IMG') { finish(); select(el); $('bkS').innerHTML = '<span class="dot"></span>Фото выделено — нажмите «Заменить фото» или «Скрыть».'; return; }
    var t = textTarget(el);
    if (t) startEdit(t); else { finish(); select(el); $('bkS').innerHTML = '<span class="dot"></span>Блок выделен — его можно скрыть. «Блок крупнее» выделит то, что вокруг.'; }
  }, true);
  ['submit', 'mousedown'].forEach(function (n) { document.addEventListener(n, function (ev) { if (n === 'submit') ev.preventDefault(); }, true); });
  document.addEventListener('keydown', function (ev) {
    if (!editing) return;
    if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); finish(); }
    else if (ev.key === 'Enter') { ev.preventDefault(); document.execCommand('insertLineBreak'); }
    else if (ev.key === 'Escape') { editing.innerHTML = editing.dataset.bkOrig; finish(); }
  }, true);
  document.addEventListener('paste', function (ev) { if (!editing) return; ev.preventDefault(); var t = (ev.clipboardData || window.clipboardData).getData('text'); document.execCommand('insertText', false, t); }, true);
  document.addEventListener('focusout', function (ev) { if (editing && ev.target === editing) setTimeout(function () { if (editing && document.activeElement !== editing) finish(); }, 50); }, true);

  $('bkUp').onclick = function () { finish(); if (sel && sel.parentElement && sel.parentElement !== document.body) select(sel.parentElement); };
  $('bkHide').onclick = function () {
    finish(); if (!sel) return; var k = key(sel);
    if (sel.classList.contains('bk-hid')) { delete E.hide[k]; sel.classList.remove('bk-hid'); toast('Блок снова виден'); }
    else { E.hide[k] = 1; sel.classList.add('bk-hid'); toast('Блок скрыт. Вернуть: «Показать скрытые» → выделить → «Показать снова»'); }
    mark(); select(sel);
  };
  $('bkShow').onclick = function () { var on = document.body.classList.toggle('bk-showhid'); this.textContent = on ? 'Спрятать скрытые' : 'Показать скрытые'; };
  $('bkUndo').onclick = function () {
    finish(); if (!sel) return; var k = key(sel); delete E.t[k]; delete E.img[k]; delete E.hide[k]; mark();
    toast('Вернём как было — нажмите «Сохранить», страница обновится');
    $('bkSave').dataset.reload = 1; select(sel);
  };
  $('bkImg').onclick = function () { $('bkFile').click(); };
  $('bkFile').onchange = function () {
    var f = this.files[0], im = sel; this.value = ''; if (!f || !im || im.tagName !== 'IMG') return;
    toast('Загружаем фото…');
    shrink(f, 1800).then(function (b) { return req('/img', { method: 'POST', body: b, type: 'image/jpeg' }); }).then(function (r) {
      E.img[key(im)] = r.url; im.removeAttribute('srcset'); im.src = r.url; mark(); toast('Фото заменено — нажмите «Сохранить»');
    }).catch(function (e) { toast('Ошибка: ' + e.message); });
  };
  $('bkSave').onclick = function () {
    finish(); var b = this; b.disabled = true; b.textContent = 'Сохраняем…';
    req('/data').then(function (j) {
      var d = (j && j.data) || {}; d.edits = d.edits || {};
      var clean2 = { t: E.t, img: E.img, hide: E.hide };
      if (!Object.keys(E.t).length && !Object.keys(E.img).length && !Object.keys(E.hide).length) delete d.edits[PAGE]; else d.edits[PAGE] = clean2;
      return req('/data', { method: 'PUT', body: JSON.stringify(d) });
    }).then(function () {
      dirty = false; bar.classList.remove('dirty'); toast('Сохранено — уже на сайте');
      try { localStorage.removeItem('bk_data_v1'); } catch (e) {}
      if (b.dataset.reload) setTimeout(function () { location.reload(); }, 700);
    }).catch(function (e) { b.disabled = false; toast('Не сохранилось: ' + e.message); }).then(function () { b.textContent = 'Сохранить'; });
  };
  $('bkExit').onclick = function () { if (dirty && !confirm('Есть несохранённые изменения. Выйти без сохранения?')) return; dirty = false; location.href = 'admin.html'; };
  window.addEventListener('beforeunload', function (ev) { if (dirty) { ev.preventDefault(); ev.returnValue = ''; } });

  function req(path, o) {
    o = o || {}; var h = { Authorization: 'Bearer ' + tok.token };
    if (o.type) h['Content-Type'] = o.type; else if (o.body) h['Content-Type'] = 'application/json';
    return fetch(API + path, { method: o.method || 'GET', headers: h, body: o.body, cache: 'no-store' }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { if (r.status === 401) throw new Error('вход истёк — войдите в админку снова'); if (!r.ok) throw new Error(d.error || ('HTTP ' + r.status)); return d; });
    });
  }
  function shrink(file, max) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { b ? res(b) : rej(new Error('не удалось обработать фото')); }, 'image/jpeg', 0.86); };
      im.onerror = function () { rej(new Error('это не фото')); }; im.src = u;
    });
  }
})();
