/* Админка TV ZONA KRG: цены, работы, тексты разделов и контакты.
   Работает поверх admin.html (window.ADM даёт данные, сохранение и загрузку фото). */
(function () {
  'use strict';
  var A = window.ADM; if (!A) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = A.esc;

  function get(o, p) { return p.split('.').reduce(function (x, k) { return x == null ? undefined : x[k]; }, o); }
  function set(o, p, v) { var ks = p.split('.'), last = ks.pop(); var t = ks.reduce(function (x, k, i) { if (x[k] == null) x[k] = /^\d+$/.test(ks[i + 1] || last) ? [] : {}; return x[k]; }, o); t[last] = v; }

  var H2 = 'Заголовок (слова в *звёздочках* — золотым курсивом)';
  function headF(k) { return [[k + '.kk', 'Надпись над заголовком', 'text'], [k + '.h2', H2, 'text'], [k + '.lead', 'Текст под заголовком', 'area']]; }

  /* ---------- схема ---------- */
  var S = {
    cat: [
      { g: 'Модели и цены', on: 'catalog.on', f: headF('catalog').concat([
        ['catalog.items', 'Модели', 'list', [['t', 'Название', 'text'], ['p', 'Цена (например: от 190 000 ₸)', 'text'], ['img', 'Фото', 'img'], ['d', 'Описание', 'area'], ['li', 'Что входит — каждый пункт с новой строки', 'lines'], ['tag', 'Плашка на фото (например: Популярно)', 'text'], ['hot', 'Выделить карточку золотой рамкой', 'bool']], 'Добавить модель'],
        ['catalog.note', 'Строка под карточками', 'area']
      ]) }
    ],
    works: [
      { g: 'Фото работ', up: 'works.items', on: 'works.on', f: headF('works').concat([
        ['works.items', 'Работы (первые показываются сверху)', 'list', [['img', 'Фото', 'img'], ['t', 'Подпись', 'text'], ['cat', 'Раздел', 'sel'], ['ig', 'Ссылка на видео в Instagram (необязательно)', 'text']], 'Добавить работу']
      ]) },
      { g: 'Разделы работ (кнопки-фильтры)', h: 'Раздел показывается на сайте, только если в нём есть хотя бы одна работа.', f: [
        ['works.cats', 'Разделы', 'list', [['t', 'Название', 'text'], ['id', 'Код латиницей (у существующих разделов не менять)', 'text']], 'Добавить раздел']
      ] }
    ],
    home: [
      { g: 'Главный экран', h: 'Первое, что видит человек, открыв сайт.', f: [
        ['hero.kicker', 'Надпись над заголовком', 'text'], ['hero.h1', H2, 'text'], ['hero.lead', 'Текст под заголовком', 'area'],
        ['hero.btn1', 'Кнопка 1', 'text'], ['hero.btn2', 'Кнопка 2', 'text'],
        ['hero.waText', 'Текст сообщения, которое открывается в WhatsApp с кнопок сайта', 'text'],
        ['hero.badges', 'Плашки под кнопками', 'list', [['b', 'Жирным', 'text'], ['t', 'Мелко', 'text']], 'Добавить плашку'],
        ['hero.cards', 'Три вертикальных фото справа', 'list', [['img', 'Фото', 'img']], 'Добавить фото', 1],
        ['hero.tick', 'Бегущая строка — каждый пункт с новой строки', 'lines']
      ] },
      { g: 'Поисковики (Google)', h: 'Как сайт выглядит в результатах поиска.', f: [
        ['seo.title', 'Заголовок страницы', 'text'], ['seo.description', 'Описание', 'area']
      ] }
    ],
    sec: [
      { g: 'Акции', on: 'promo.on', f: headF('promo').concat([
        ['promo.items', 'Акции', 'list', [['tag', 'Надпись сверху (например: Акция)', 'text'], ['t', 'Заголовок', 'text'], ['d', 'Текст', 'area'], ['img', 'Фото', 'img']], 'Добавить акцию']
      ]) },
      { g: 'Что делаем', on: 'services.on', f: headF('services').concat([
        ['services.items', 'Направления', 'list', [['t', 'Название', 'text'], ['d', 'Коротко', 'text'], ['img', 'Фото (вертикальное)', 'img'], ['cat', 'Какие работы показать при нажатии', 'sel']], 'Добавить направление']
      ]) },
      { g: 'Как работаем', on: 'how.on', f: headF('how').concat([
        ['how.items', 'Этапы', 'list', [['t', 'Этап', 'text'], ['d', 'Описание', 'area'], ['free', 'Плашка (например: бесплатно)', 'text']], 'Добавить этап']
      ]) },
      { g: 'Расчёт стоимости (форма заявки)', on: 'calc.on', f: headF('calc').concat([
        ['calc.points', 'Пункты слева — каждый с новой строки', 'lines'],
        ['calc.types', 'Варианты «Что нужно» — каждый с новой строки', 'lines'],
        ['calc.sizes', 'Варианты «Ширина стены» — каждый с новой строки', 'lines'],
        ['calc.wishes', 'Варианты «Пожелания» — каждый с новой строки', 'lines'],
        ['calc.btn', 'Текст кнопки', 'text'], ['calc.note', 'Подпись под кнопкой', 'text'],
        ['calc.photo', 'Фото менеджера', 'img'], ['calc.managerRole', 'Подпись под именем менеджера', 'text']
      ]) },
      { g: 'О нас', on: 'about.on', f: [
        ['about.kk', 'Надпись над заголовком', 'text'], ['about.h2', H2, 'text'], ['about.text', 'Текст — каждый абзац с новой строки', 'lines'],
        ['about.nums', 'Цифры', 'list', [['b', 'Цифра', 'text'], ['t', 'Подпись', 'text']], 'Добавить цифру'],
        ['about.photo', 'Большое фото', 'img'], ['about.photo2', 'Маленькое фото', 'img']
      ] },
      { g: 'Отзывы', on: 'reviews.on', f: headF('reviews').concat([
        ['reviews.items', 'Видео-отзывы', 'list', [['img', 'Обложка', 'img'], ['t', 'Подпись', 'text'], ['ig', 'Ссылка на видео в Instagram', 'text']], 'Добавить отзыв'],
        ['reviews.link', 'Ссылка на все отзывы', 'text'], ['reviews.linkText', 'Текст этой кнопки', 'text']
      ]) },
      { g: 'Вопросы и ответы', on: 'faq.on', f: [
        ['faq.kk', 'Надпись над заголовком', 'text'], ['faq.h2', H2, 'text'],
        ['faq.items', 'Вопросы', 'list', [['q', 'Вопрос', 'text'], ['a', 'Ответ', 'area']], 'Добавить вопрос']
      ] },
      { g: 'Раздел «Контакты» — тексты', h: 'Сами телефоны и адрес — во вкладке «Контакты».', f: [
        ['contacts.kk', 'Надпись над заголовком', 'text'], ['contacts.h2', H2, 'text'], ['contacts.ctaH', 'Заголовок блока внизу', 'text'], ['contacts.ctaP', 'Текст блока внизу', 'area']
      ] }
    ],
    cont: [
      { g: 'Телефон и WhatsApp', h: 'Меняются по всему сайту: в шапке, кнопках, форме заявки и подвале.', f: [
        ['settings.phone', 'Телефон (как показывать на сайте)', 'text'], ['settings.wa', 'WhatsApp для заявок — только цифры, например 77711943030', 'text'], ['settings.manager', 'Имя менеджера', 'text']
      ] },
      { g: 'Адрес и часы работы', f: [
        ['settings.address', 'Адрес (полностью)', 'text'], ['settings.addressShort', 'Город (в подвале сайта)', 'text'],
        ['settings.hours', 'Часы работы', 'text'], ['settings.geo', 'География работы', 'text'], ['settings.gis', 'Ссылка на 2ГИС', 'text']
      ] },
      { g: 'Название и соцсети', f: [
        ['settings.brand', 'Название', 'text'], ['settings.tagline', 'Подпись под названием', 'text'],
        ['settings.instagram', 'Instagram (без @)', 'text'], ['settings.igNote', 'Подпись к Instagram', 'text']
      ] }
    ]
  };

  /* ---------- отрисовка ---------- */
  function catOpts(v) {
    var cats = (get(A.D, 'works.cats') || []).filter(function (c) { return c && c.id; });
    return '<option value="">— не выбран —</option>' + cats.map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === v ? ' selected' : '') + '>' + esc(c.t || c.id) + '</option>'; }).join('')
      + (v && !cats.some(function (c) { return c.id === v; }) ? '<option selected value="' + esc(v) + '">' + esc(v) + '</option>' : '');
  }
  function field(f, base) {
    var p = base ? base + '.' + f[0] : f[0], v = get(A.D, p), t = f[2], lb = '<label class="f">' + esc(f[1]) + '</label>';
    if (t === 'text') return lb + '<input data-p="' + p + '" value="' + esc(v == null ? '' : v) + '">';
    if (t === 'area') return lb + '<textarea data-p="' + p + '" rows="3">' + esc(v == null ? '' : v) + '</textarea>';
    if (t === 'lines') return lb + '<textarea data-p="' + p + '" data-t="lines" rows="4">' + esc((Array.isArray(v) ? v : []).join('\n')) + '</textarea>';
    if (t === 'bool') return '<label class="sw"><input type="checkbox" data-p="' + p + '" data-t="bool"' + (v ? ' checked' : '') + '> ' + esc(f[1]) + '</label>';
    if (t === 'sel') return lb + '<select data-p="' + p + '">' + catOpts(v) + '</select>';
    if (t === 'img') return lb + '<div class="phbox"><div class="pv" style="width:110px;height:140px">' + (v ? '<img src="' + esc(v) + '" alt="">' : '') + '</div><div><label class="btn sm">Загрузить фото<input type="file" accept="image/*" data-img="' + p + '" hidden></label></div></div>';
    if (t === 'list') return '<div class="lsth"><label class="f">' + esc(f[1]) + '</label></div><div class="lst" data-p="' + p + '">' + list(f, p) + '</div>' + (f[5] ? '' : '<button type="button" class="btn sm" style="margin-top:10px" data-add="' + p + '">+ ' + esc(f[4] || 'Добавить') + '</button>');
    return '';
  }
  var LISTS = {};
  function ttl(x) { x = x || {}; return String((x.b && x.t) ? x.b + ' — ' + x.t : (x.t || x.q || x.b || x.tag || '')).slice(0, 70) || 'Без подписи'; }
  function thumb(x) { return x && x.img ? '<img class="th" src="' + esc(x.img) + '" alt="" loading="lazy">' : ''; }
  function list(f, p) {
    LISTS[p] = f;
    var a = get(A.D, p); if (!Array.isArray(a)) { a = []; set(A.D, p, a); }
    if (!a.length) return '<div class="mut" style="font-size:13px;padding:6px 0">Пусто</div>';
    return a.map(function (x, i) {
      if (typeof x === 'string') { x = { img: x }; a[i] = x; }
      return '<details class="it ci"' + (a.length <= 3 ? ' open' : '') + '><summary><b>' + (i + 1) + '.</b>' + thumb(x) + '<span>' + esc(ttl(x)) + '</span>'
        + '<div class="x"><button type="button" data-mv="' + p + '|' + i + '|-1" title="Выше">↑</button><button type="button" data-mv="' + p + '|' + i + '|1" title="Ниже">↓</button>' + (f[5] ? '' : '<button type="button" data-rm="' + p + '|' + i + '" title="Удалить">×</button>') + '</div></summary><div class="cb">'
        + f[3].map(function (sf) { return field(sf, p + '.' + i); }).join('') + '</div></details>';
    }).join('');
  }
  function group(g, i) {
    var on = g.on ? '<label class="sw" style="margin:0 0 6px"><input type="checkbox" data-p="' + g.on + '" data-t="bool"' + (get(A.D, g.on) !== false ? ' checked' : '') + '> Показывать этот раздел на сайте</label>' : '';
    var up = g.up ? '<div class="up"><p>Загрузите сразу несколько фото — они добавятся в начало списка. Потом подпишите их и выберите раздел.</p><label class="btn pr sm">+ Загрузить фото работ<input type="file" accept="image/*" multiple data-many="' + g.up + '" hidden></label></div>' : '';
    return '<details class="card grp"' + (i === 0 ? ' open' : '') + '><summary><h4>' + esc(g.g) + '</h4>' + (g.on && get(A.D, g.on) === false ? '<span class="pill">скрыт</span>' : '') + '</summary><div class="gb">' + (g.h ? '<p class="mut" style="font-size:13px;margin-bottom:8px">' + esc(g.h) + '</p>' : '') + on + up + g.f.map(function (f) { return field(f); }).join('') + '</div></details>';
  }
  function render(k) { var box = $('#c-' + k); if (box) box.innerHTML = S[k].map(group).join(''); }
  function renderAll() { Object.keys(S).forEach(render); }

  /* ---------- изменения ---------- */
  var dirty = false;
  function mark() { dirty = true; $('#savebar').classList.add('on'); }
  function fromEl(el) { var t = el.dataset.t; if (t === 'bool') return el.checked; if (t === 'lines') return el.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); return el.value; }
  document.addEventListener('input', function (ev) {
    var el = ev.target; if (!el.dataset || !el.dataset.p || !el.closest('.cpane')) return; set(A.D, el.dataset.p, fromEl(el)); mark();
    var mm = el.dataset.p.match(/^(.*\.\d+)\.(t|q|b|tag)$/); if (mm) { var ci = el.closest('.ci'), sp = ci && ci.querySelector('summary span'); if (sp) sp.textContent = ttl(get(A.D, mm[1])); }
  });
  document.addEventListener('change', function (ev) {
    var el = ev.target; if (!el.closest || !el.closest('.cpane')) return;
    if (el.dataset.img) {
      var f = el.files[0], p = el.dataset.img; if (!f) return; A.toast('Загружаем фото…');
      A.upload(f, 1600).then(function (u) { set(A.D, p, u); var pv = el.closest('.phbox').querySelector('.pv'); pv.innerHTML = '<img src="' + esc(u) + '" alt="">'; mark(); A.toast('Фото загружено — нажмите «Сохранить»'); }).catch(function (er) { A.toast('Ошибка: ' + er.message, 1); });
      el.value = ''; return;
    }
    if (el.dataset.many) {
      var files = [].slice.call(el.files), lp = el.dataset.many, done = 0, urls = []; if (!files.length) return;
      A.toast('Загружаем фото: 0 из ' + files.length);
      files.reduce(function (pr, file) { return pr.then(function () { return A.upload(file, 1600).then(function (u) { urls.push(u); done++; A.toast('Загружаем фото: ' + done + ' из ' + files.length); }); }); }, Promise.resolve())
        .then(function () {
          var arr = get(A.D, lp); if (!Array.isArray(arr)) { arr = []; set(A.D, lp, arr); }
          var cat = ((get(A.D, 'works.cats') || [])[0] || {}).id || '';
          urls.reverse().forEach(function (u) { arr.unshift({ img: u, t: '', cat: cat, ig: '' }); });
          reList(lp); mark(); A.toast('Загружено ' + urls.length + ' фото — подпишите их и нажмите «Сохранить»');
        }).catch(function (er) { if (urls.length) { var arr = get(A.D, lp); urls.reverse().forEach(function (u) { arr.unshift({ img: u, t: '', cat: '', ig: '' }); }); reList(lp); mark(); } A.toast('Ошибка: ' + er.message, 1); });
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
  A.onData(renderAll);
})();
