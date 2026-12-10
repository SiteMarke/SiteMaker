/* Админка Bekkozha&Partners: редактирование главной страницы, разделов и контактов.
   Работает поверх admin.html (window.ADM даёт данные, сохранение, загрузку фото). */
(function () {
  'use strict';
  var A = window.ADM; if (!A) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = A.esc;

  function get(o, p) { return p.split('.').reduce(function (x, k) { return x == null ? undefined : x[k]; }, o); }
  function set(o, p, v) { var ks = p.split('.'), last = ks.pop(); var t = ks.reduce(function (x, k, i) { if (x[k] == null) x[k] = /^\d+$/.test(ks[i + 1] || last) ? [] : {}; return x[k]; }, o); t[last] = v; }

  /* ---------- схема ---------- */
  var S = {
    home: [
      { g: 'Главный экран', h: 'Первое, что видит человек, открыв сайт.', f: [
        ['home.kicker', 'Надпись над заголовком', 'text'], ['home.kicker2', 'Города рядом с надписью', 'text'],
        ['home.h1a', 'Заголовок — первая строка', 'text'], ['home.h1b', 'Заголовок — вторая строка (курсивом)', 'text'],
        ['home.lead', 'Текст под заголовком', 'area'],
        ['home.btn1', 'Кнопка 1', 'text'], ['home.btn2', 'Кнопка 2 (звонок)', 'text'],
        ['home.creds', 'Цифры под текстом', 'list', [['b', 'Цифра', 'text'], ['t', 'Подпись', 'text']], 'Добавить цифру'],
        ['home.photo', 'Фото на главном экране', 'img'],
        ['home.capName', 'Подпись к фото — имя', 'text'], ['home.capRole', 'Подпись к фото — должность', 'text'], ['home.vt', 'Вертикальная надпись у фото', 'text'],
        ['home.score', 'Плашка на фото — цифра (поставьте «-», чтобы скрыть плашку)', 'text'], ['home.scoreSmall', 'Плашка — мелко после цифры', 'text'], ['home.scoreText', 'Плашка — подпись', 'text'],
        ['home.tick', 'Бегущая строка — каждый пункт с новой строки', 'lines']
      ] },
      { g: 'Раздел «Команда» — шапка', h: 'Сами специалисты редактируются во вкладке «Команда».', f: [
        ['teamHead.kk', 'Надпись над заголовком', 'text'],
        ['teamHead.h2a', 'Заголовок — обычным шрифтом (пусто = «Шесть специалистов —», число считается само)', 'text'], ['teamHead.h2b', 'Заголовок — курсивом', 'text'],
        ['teamHead.lead', 'Текст', 'area'],
        ['teamHead.showCount', 'Показывать цифру «сколько специалистов» (считается сама)', 'bool'], ['teamHead.countText', 'Подпись под этой цифрой', 'text'],
        ['teamHead.stats', 'Другие цифры (оставьте поле пустым — оно исчезнет с сайта)', 'list', [['b', 'Цифра', 'text'], ['t', 'Подпись', 'text']], 'Добавить цифру']
      ] },
      { g: 'Поисковики (Google)', h: 'Как сайт выглядит в результатах поиска.', f: [
        ['seo.title', 'Заголовок страницы', 'text'], ['seo.description', 'Описание', 'area']
      ] }
    ],
    sec: [
      { g: 'Навигатор «Что у вас случилось?»', on: 'sit.on', f: [
        ['sit.kk', 'Надпись над заголовком', 'text'], ['sit.h2a', 'Заголовок', 'text'], ['sit.h2b', 'Заголовок — курсивом', 'text'], ['sit.lead', 'Текст', 'area'],
        ['sit.items', 'Ситуации', 'list', [['t', 'Ситуация', 'text'], ['s', 'Подзаголовок', 'text'], ['a', 'Что сделать прямо сейчас — каждый совет с новой строки', 'lines'], ['h', 'Как мы поможем', 'area']], 'Добавить ситуацию']
      ] },
      { g: 'Практика', on: 'practice.on', f: [
        ['practice.kk', 'Надпись над заголовком', 'text'], ['practice.h2a', 'Заголовок', 'text'], ['practice.h2b', 'Заголовок — курсивом', 'text'], ['practice.lead', 'Текст', 'area'],
        ['practice.items', 'Направления', 'list', [['t', 'Направление', 'text'], ['li', 'Пункты — каждый с новой строки', 'lines']], 'Добавить направление']
      ] },
      { g: 'Форматы и стоимость', on: 'formats.on', f: [
        ['formats.kk', 'Надпись над заголовком', 'text'], ['formats.h2a', 'Заголовок', 'text'], ['formats.h2b', 'Заголовок — курсивом', 'text'],
        ['formats.items', 'Карточки услуг', 'list', [['t', 'Название', 'text'], ['pr', 'Цена', 'text'], ['prs', 'Примечание к цене', 'text'], ['li', 'Что входит — каждый пункт с новой строки', 'lines'], ['btn', 'Текст кнопки', 'text'], ['f', 'Что подставить в заявку (формат)', 'text'], ['hot', 'Выделить карточку', 'bool']], 'Добавить карточку'],
        ['formats.pay', 'Строка про оплату', 'list', [['b', 'Жирным', 'text'], ['t', 'Текст', 'text']], 'Добавить пункт'],
        ['formats.steps', 'Этапы работы', 'list', [['t', 'Этап', 'text'], ['p', 'Описание', 'text']], 'Добавить этап']
      ] },
      { g: 'Отзывы', on: 'reviews.on', f: [
        ['reviews.kk', 'Надпись над заголовком', 'text'], ['reviews.h2a', 'Заголовок', 'text'], ['reviews.h2b', 'Заголовок — курсивом', 'text'],
        ['reviews.rating', 'Рейтинг', 'text'], ['reviews.count', 'Подпись к рейтингу', 'text'], ['reviews.link', 'Ссылка «Читать все»', 'text'],
        ['reviews.items', 'Отзывы', 'list', [['q', 'Текст отзыва', 'area'], ['src', 'Подпись (откуда, по какому делу)', 'text']], 'Добавить отзыв']
      ] },
      { g: 'Вопросы и ответы', on: 'faq.on', f: [
        ['faq.kk', 'Надпись над заголовком', 'text'], ['faq.h2a', 'Заголовок', 'text'], ['faq.h2b', 'Заголовок — курсивом', 'text'], ['faq.lead', 'Текст', 'area'],
        ['faq.items', 'Вопросы', 'list', [['q', 'Вопрос', 'text'], ['a', 'Ответ', 'area']], 'Добавить вопрос']
      ] },
      { g: 'Раздел «Контакты» — заголовок', h: 'Сами контакты — во вкладке «Контакты».', f: [
        ['contacts.kk', 'Надпись над заголовком', 'text'], ['contacts.h2a', 'Заголовок', 'text'], ['contacts.h2b', 'Заголовок — курсивом', 'text']
      ] }
    ],
    cont: [
      { g: 'Телефоны и WhatsApp', h: 'Меняются по всему сайту: в шапке, кнопках, форме заявки, подвале и на страницах юристов.', f: [
        ['settings.phone', 'Телефон для звонков', 'text'], ['settings.wa', 'WhatsApp для заявок (номер, например 77474693753)', 'text'], ['settings.wa2', 'WhatsApp для записи на консультацию', 'text']
      ] },
      { g: 'Адрес и часы работы', f: [
        ['settings.address', 'Адрес (полностью)', 'text'], ['settings.addressShort', 'Адрес коротко (в подвале сайта)', 'text'],
        ['settings.hours', 'Часы работы (можно в две строки)', 'area'], ['settings.hoursShort', 'Часы коротко (в подвале сайта)', 'text'],
        ['settings.geo', 'География', 'text'],
        ['settings.map', 'Точка на карте — широта, долгота (например 53.2063, 63.6378)', 'text'],
        ['settings.gis', 'Ссылка на 2ГИС', 'text']
      ] },
      { g: 'Соцсети', f: [
        ['settings.instagram', 'Instagram (без @)', 'text'], ['settings.igNote', 'Подпись к Instagram (например, 6,1 тыс.)', 'text'], ['settings.taplink', 'Ссылка Taplink', 'text']
      ] }
    ]
  };

  /* ---------- отрисовка ---------- */
  function field(f, base) {
    var p = base ? base + '.' + f[0] : f[0], v = get(A.D, p), t = f[2], lb = '<label class="f">' + esc(f[1]) + '</label>';
    if (t === 'text') return lb + '<input data-p="' + p + '" value="' + esc(v == null ? '' : v) + '">';
    if (t === 'area') return lb + '<textarea data-p="' + p + '" rows="3">' + esc(v == null ? '' : v) + '</textarea>';
    if (t === 'lines') return lb + '<textarea data-p="' + p + '" data-t="lines" rows="4">' + esc((Array.isArray(v) ? v : []).join('\n')) + '</textarea>';
    if (t === 'bool') return '<label class="sw"><input type="checkbox" data-p="' + p + '" data-t="bool"' + (v ? ' checked' : '') + '> ' + esc(f[1]) + '</label>';
    if (t === 'img') return lb + '<div class="phbox"><div class="pv" style="width:150px;height:110px">' + (v ? '<img src="' + esc(v) + '" alt="">' : '') + '</div><div><label class="btn sm">Загрузить фото<input type="file" accept="image/*" data-img="' + p + '" hidden></label></div></div>';
    if (t === 'list') return '<div class="lsth"><label class="f">' + esc(f[1]) + '</label></div><div class="lst" data-p="' + p + '">' + list(f, p) + '</div>' + (f[5] ? '' : '<button type="button" class="btn sm" style="margin-top:10px" data-add="' + p + '">+ ' + esc(f[4] || 'Добавить') + '</button>');
    return '';
  }
  var LISTS = {};
  function ttl(x) { x = x || {}; return String((x.b && x.t) ? x.b + ' — ' + x.t : (x.t || x.q || x.b || '')).slice(0, 70) || 'Новый пункт'; }
  function list(f, p) {
    LISTS[p] = f;
    var a = get(A.D, p); if (!Array.isArray(a)) { a = []; set(A.D, p, a); }
    if (!a.length) return '<div class="mut" style="font-size:13px;padding:6px 0">Пусто</div>';
    return a.map(function (x, i) {
      var title = ttl(x);
      return '<details class="it ci"' + (a.length <= 3 ? ' open' : '') + '><summary><b>' + (i + 1) + '.</b> <span>' + esc(title) + '</span>'
        + '<div class="x"><button type="button" data-mv="' + p + '|' + i + '|-1" title="Выше">↑</button><button type="button" data-mv="' + p + '|' + i + '|1" title="Ниже">↓</button>' + (f[5] ? '' : '<button type="button" data-rm="' + p + '|' + i + '" title="Удалить">×</button>') + '</div></summary><div class="cb">'
        + f[3].map(function (sf) { return field(sf, p + '.' + i); }).join('') + '</div></details>';
    }).join('');
  }
  function group(g, i) {
    var on = g.on ? '<label class="sw" style="margin:0 0 6px"><input type="checkbox" data-p="' + g.on + '" data-t="bool"' + (get(A.D, g.on) !== false ? ' checked' : '') + '> Показывать этот раздел на сайте</label>' : '';
    return '<details class="card grp"' + (i === 0 ? ' open' : '') + '><summary><h4>' + esc(g.g) + '</h4>' + (g.on && get(A.D, g.on) === false ? '<span class="pill">скрыт</span>' : '') + '</summary><div class="gb">' + (g.h ? '<p class="mut" style="font-size:13px;margin-bottom:8px">' + esc(g.h) + '</p>' : '') + on + g.f.map(function (f) { return field(f); }).join('') + '</div></details>';
  }
  function render(k) { var box = $('#c-' + k); if (box) box.innerHTML = S[k].map(group).join(''); }
  function renderAll() { ['home', 'sec', 'cont'].forEach(render); }

  /* ---------- изменения ---------- */
  var dirty = false;
  function mark() { dirty = true; $('#savebar').classList.add('on'); }
  function fromEl(el) { var t = el.dataset.t; if (t === 'bool') return el.checked; if (t === 'lines') return el.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); return el.value; }
  document.addEventListener('input', function (ev) {
    var el = ev.target; if (!el.dataset || !el.dataset.p || !el.closest('.cpane')) return; set(A.D, el.dataset.p, fromEl(el)); mark();
    var mm = el.dataset.p.match(/^(.*\.\d+)\.(t|q|b)$/); if (mm) { var ci = el.closest('.ci'), sp = ci && ci.querySelector('summary span'); if (sp) sp.textContent = ttl(get(A.D, mm[1])); }
  });
  document.addEventListener('change', function (ev) {
    var el = ev.target; if (!el.closest || !el.closest('.cpane')) return;
    if (el.dataset.img) {
      var f = el.files[0], p = el.dataset.img; if (!f) return; A.toast('Загружаем фото…');
      A.upload(f, 1600).then(function (u) { set(A.D, p, u); var pv = el.closest('.phbox').querySelector('.pv'); pv.innerHTML = '<img src="' + esc(u) + '" alt="">'; mark(); A.toast('Фото загружено — нажмите «Сохранить»'); }).catch(function (er) { A.toast('Ошибка: ' + er.message, 1); });
      el.value = ''; return;
    }
    if (el.dataset.p) { set(A.D, el.dataset.p, fromEl(el)); mark(); }
  });
  function reList(p) { var box = document.querySelector('.lst[data-p="' + p + '"]'); if (box) box.innerHTML = list(LISTS[p], p); }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-add],[data-rm],[data-mv]'); if (!b || !b.closest('.cpane')) return;
    ev.preventDefault();
    if (b.dataset.add) { var p = b.dataset.add, a = get(A.D, p); a.push({}); reList(p); var l = document.querySelector('.lst[data-p="' + p + '"]').lastElementChild; if (l) { l.open = true; l.scrollIntoView({ behavior: 'smooth', block: 'center' }); } mark(); return; }
    if (b.dataset.rm) { var q = b.dataset.rm.split('|'), arr = get(A.D, q[0]); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '?'; b.title = 'Нажмите ещё раз, чтобы удалить'; setTimeout(function () { if (b.isConnected) { delete b.dataset.sure; b.textContent = '×'; } }, 3000); return; } arr.splice(+q[1], 1); reList(q[0]); mark(); return; }
    if (b.dataset.mv) { var m = b.dataset.mv.split('|'), ar = get(A.D, m[0]), i = +m[1], j = i + (+m[2]); if (j < 0 || j >= ar.length) return; var t = ar[i]; ar[i] = ar[j]; ar[j] = t; reList(m[0]); mark(); }
  });
  $('#saveAll').onclick = function () {
    var b = this; b.disabled = true; b.textContent = 'Сохраняем…';
    A.saveData().then(function () { dirty = false; $('#savebar').classList.remove('on'); A.toast('Сохранено — уже на сайте'); }).catch(function (er) { A.toast('Не сохранилось: ' + er.message, 1); }).then(function () { b.disabled = false; b.textContent = 'Сохранить изменения'; });
  };
  window.addEventListener('beforeunload', function (ev) { if (dirty) { ev.preventDefault(); ev.returnValue = ''; } });

  /* ---------- редактор сайта ---------- */
  function edCount(p) { var b = A.D.edits && A.D.edits[p]; if (!b) return 0; return Object.keys(b.t || {}).length + Object.keys(b.img || {}).length + Object.keys(b.hide || {}).length; }
  function renderEd() {
    var box = $('#c-ed'); if (!box) return;
    var pages = [['home', 'Главная страница', './?edit=1']].concat((A.D.team || []).filter(function (m) { return m.id; }).map(function (m) { return ['lawyer:' + m.id, 'Страница: ' + m.name, 'lawyer.html?m=' + encodeURIComponent(m.id) + '&edit=1']; }));
    box.innerHTML = '<div class="card"><h4>Как это работает</h4><ol style="padding-left:18px;font-size:14px;line-height:1.7">'
      + '<li>Нажмите «Редактировать» у нужной страницы — она откроется в режиме редактора.</li>'
      + '<li>Нажмите на любой текст и пишите прямо на сайте: заголовки, цифры, должности, подписи, кнопки.</li>'
      + '<li>Нажмите на фото — «Заменить фото». Любой блок можно скрыть кнопкой «Скрыть».</li>'
      + '<li>Нажмите «Сохранить» внизу — изменения сразу появятся на сайте у всех.</li></ol>'
      + '<p class="mut" style="font-size:13px;margin-top:8px">Чтобы вернуть элемент как было: выделите его и нажмите «Вернуть как было». Скрытые блоки видны по кнопке «Показать скрытые».</p></div>'
      + '<div class="card"><h4>Страницы сайта</h4>' + pages.map(function (p) {
        var n = edCount(p[0]);
        return '<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid var(--line)"><div><b>' + esc(p[1]) + '</b><div class="mut" style="font-size:12.5px">' + (n ? 'правок: ' + n : 'без правок') + '</div></div>'
          + '<div style="display:flex;gap:6px"><a class="btn sm pr" href="' + esc(p[2]) + '" target="_blank" rel="noopener">Редактировать</a>' + (n ? '<button class="btn sm ghost" data-edreset="' + esc(p[0]) + '">Сбросить правки</button>' : '') + '</div></div>';
      }).join('') + '</div>';
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-edreset]'); if (!b) return;
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Точно сбросить?'; b.classList.add('wn'); return; }
    var p = b.dataset.edreset; if (A.D.edits) delete A.D.edits[p];
    A.saveData().then(function () { A.toast('Правки сброшены — страница снова как была'); renderEd(); }).catch(function (er) { A.toast('Ошибка: ' + er.message, 1); });
  });

  /* ---------- резервная копия ---------- */
  var dl = $('#bkDl'); if (dl) dl.onclick = function () {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(A.D, null, 1)], { type: 'application/json' }));
    a.download = 'bekkozha-site-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500);
  };
  var ul = $('#bkUl'); if (ul) ul.onchange = function () {
    var f = this.files[0]; this.value = ''; if (!f) return;
    f.text().then(function (t) { var d = JSON.parse(t); if (!d || !Array.isArray(d.team) || !d.settings) throw new Error('это не копия сайта');
      if (!confirm('Заменить все данные сайта данными из файла?')) return;
      Object.keys(A.D).forEach(function (k) { delete A.D[k]; }); Object.keys(d).forEach(function (k) { A.D[k] = d[k]; });
      return A.saveData().then(function () { A.toast('Сайт восстановлен из копии'); setTimeout(function () { location.reload(); }, 900); });
    }).catch(function (er) { A.toast('Ошибка: ' + er.message, 1); });
  };

  A.onData(function () { renderAll(); renderEd(); });
})();
