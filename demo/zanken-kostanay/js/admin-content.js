/* Админка ЮрЗаңКеңес: редактирование главной, услуг и цен, офисов, разделов и контактов.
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
        ['hero.kicker', 'Надпись над заголовком', 'text'],
        ['hero.h1a', 'Заголовок — белая часть', 'text'], ['hero.h1b', 'Заголовок — жёлтая часть', 'text'],
        ['hero.lead', 'Текст под заголовком', 'area'], ['hero.badge', 'Красная плашка (например «Консультация бесплатно»)', 'text'],
        ['hero.stats', 'Цифры внизу экрана', 'list', [['b', 'Цифра', 'text'], ['t', 'Подпись', 'text']], 'Добавить цифру'],
        ['hero.img', 'Фоновое фото (необязательно, лучше фото вашего офиса или работы)', 'img']
      ] },
      { g: 'Жёлтая карточка «Что сделать сразу после ДТП»', h: 'Справа от заголовка. Если очистить все пункты — карточка скроется.', f: [
        ['hero.cardT', 'Заголовок карточки', 'text'],
        ['hero.card', 'Пункты — каждый с новой строки', 'lines']
      ] },
      { g: 'Поисковики (Google)', h: 'Как сайт выглядит в результатах поиска.', f: [
        ['seo.title', 'Заголовок страницы', 'text'], ['seo.description', 'Описание', 'area']
      ] }
    ],
    price: [
      { g: 'Услуги', on: 'spec.on', h: 'Карточки услуг на сайте. Названия услуг — это и темы в форме заявки, и бегущая строка.', f: [
        ['spec.kk', 'Надпись над заголовком', 'text'], ['spec.h2a', 'Заголовок', 'text'], ['spec.h2b', 'Заголовок — выделенная часть', 'text'], ['spec.lead', 'Текст', 'area'],
        ['spec.items', 'Услуги', 'list', [['t', 'Услуга', 'text'], ['s', 'Пояснение', 'text']], 'Добавить услугу']
      ] },
      { g: 'Цены', on: 'prices.on', h: 'Если написать цену «Бесплатно», она будет выделена.', f: [
        ['prices.kk', 'Надпись над заголовком', 'text'], ['prices.h2a', 'Заголовок', 'text'], ['prices.h2b', 'Заголовок — выделенная часть', 'text'],
        ['prices.items', 'Услуги и цены', 'list', [['s', 'Услуга', 'text'], ['p', 'Цена (например: от 30 000 ₸ или по запросу)', 'text']], 'Добавить услугу'],
        ['prices.note', 'Примечание под ценами', 'area']
      ] }
    ],
    off: [
      { g: 'Офисы', on: 'offices.on', h: 'В каждом офисе — город, адрес, ссылка на 2ГИС и сотрудники с телефонами. Город появится в форме заявки.', f: [
        ['offices.kk', 'Надпись над заголовком', 'text'], ['offices.h2a', 'Заголовок', 'text'], ['offices.h2b', 'Заголовок — выделенная часть', 'text'],
        ['offices.items', 'Офисы', 'list', [['city', 'Город', 'text'], ['addr', 'Адрес', 'text'], ['gis', 'Ссылка на 2ГИС (маршрут)', 'text'],
          ['people', 'Сотрудники', 'list', [['n', 'Имя', 'text'], ['ph', 'Телефон / WhatsApp', 'text']], 'Добавить сотрудника']], 'Добавить офис']
      ] }
    ],
    sec: [
      { g: 'Кузовной ремонт', on: 'repair.on', f: [
        ['repair.kk', 'Надпись над заголовком', 'text'], ['repair.h2a', 'Заголовок', 'text'], ['repair.h2b', 'Заголовок — жёлтая часть', 'text'], ['repair.lead', 'Текст', 'area'],
        ['repair.items', 'Работы — каждая с новой строки', 'lines'],
        ['repair.phone', 'Телефон для записи на ремонт', 'text'], ['repair.btn', 'Текст кнопки', 'text'],
        ['repair.img', 'Фото (необязательно — фото ваших работ)', 'img']
      ] },
      { g: 'Как мы работаем', on: 'steps.on', f: [
        ['steps.kk', 'Надпись над заголовком', 'text'], ['steps.h2a', 'Заголовок', 'text'], ['steps.h2b', 'Заголовок — выделенная часть', 'text'],
        ['steps.items', 'Этапы', 'list', [['t', 'Этап', 'text'], ['p', 'Описание', 'text']], 'Добавить этап']
      ] },
      { g: 'Почему мы', on: 'why.on', f: [
        ['why.kk', 'Надпись над заголовком', 'text'], ['why.h2a', 'Заголовок', 'text'], ['why.h2b', 'Заголовок — выделенная часть', 'text'],
        ['why.items', 'Блоки', 'list', [['t', 'Заголовок блока', 'text'], ['p', 'Текст', 'text']], 'Добавить блок']
      ] },
      { g: 'Отзывы', on: 'reviews.on', f: [
        ['reviews.kk', 'Надпись над заголовком', 'text'], ['reviews.h2a', 'Заголовок', 'text'], ['reviews.h2b', 'Заголовок — выделенная часть', 'text'],
        ['reviews.items', 'Отзывы', 'list', [['q', 'Текст отзыва', 'area'], ['a', 'Имя клиента', 'text'], ['src', 'Подпись (например: отзыв в 2ГИС)', 'text']], 'Добавить отзыв']
      ] },
      { g: 'Вопросы и ответы', on: 'faq.on', f: [
        ['faq.kk', 'Надпись над заголовком', 'text'], ['faq.h2a', 'Заголовок', 'text'], ['faq.h2b', 'Заголовок — выделенная часть', 'text'],
        ['faq.items', 'Вопросы', 'list', [['q', 'Вопрос', 'text'], ['a', 'Ответ', 'area']], 'Добавить вопрос']
      ] },
      { g: 'Форма заявки', h: 'Блок с формой «Бесплатная консультация».', f: [
        ['form.h2a', 'Заголовок', 'text'], ['form.h2b', 'Заголовок — жёлтая часть', 'text'], ['form.lead', 'Текст', 'area'],
        ['form.li', 'Пункты с галочками — каждый с новой строки', 'lines']
      ] }
    ],
    cont: [
      { g: 'Телефон и WhatsApp', h: 'Меняются по всему сайту: в шапке, кнопках и подвале.', f: [
        ['settings.phone', 'Главный телефон', 'text'],
        ['settings.wa', 'WhatsApp для заявок (только цифры, например 77023958521)', 'text']
      ] },
      { g: 'Адрес и график', f: [
        ['settings.address', 'Главный офис — адрес', 'text'],
        ['settings.hours', 'График работы', 'text'],
        ['settings.map', 'Адрес для карты (например: Костанай, ул. Чехова, 105а)', 'text'],
        ['settings.gis', 'Ссылка на 2ГИС', 'text']
      ] },
      { g: 'Рейтинг, Instagram и название', f: [
        ['settings.rating', 'Рейтинг (например 5,0)', 'text'], ['settings.ratingCount', 'Подпись к рейтингу (например 50 оценок в 2ГИС)', 'text'],
        ['settings.instagram', 'Instagram (без @)', 'text'],
        ['settings.brand', 'Название', 'text'], ['settings.brandSub', 'Подпись под названием', 'text']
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
  function ttl(x) { x = x || {}; return String((x.b && x.t) ? x.b + ' — ' + x.t : (x.s && x.p) ? x.s + ' — ' + x.p : (x.n && x.ph) ? x.n + ' — ' + x.ph : (x.city ? x.city + (x.addr ? ' — ' + x.addr : '') : '') || (x.t || x.q || x.b || x.s || x.n || '')).slice(0, 70) || 'Новый пункт'; }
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
  function renderAll() { ['home', 'price', 'off', 'sec', 'cont'].forEach(render); }

  /* ---------- изменения ---------- */
  var dirty = false;
  function mark() { dirty = true; $('#savebar').classList.add('on'); }
  function fromEl(el) { var t = el.dataset.t; if (t === 'bool') return el.checked; if (t === 'lines') return el.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); return el.value; }
  document.addEventListener('input', function (ev) {
    var el = ev.target; if (!el.dataset || !el.dataset.p || !el.closest('.cpane')) return; set(A.D, el.dataset.p, fromEl(el)); mark();
    var mm = el.dataset.p.match(/^(.*\.\d+)\.(t|q|b|s|p|city|addr|n|ph)$/); if (mm) { var ci = el.closest('.ci'), sp = ci && ci.querySelector('summary span'); if (sp) sp.textContent = ttl(get(A.D, mm[1])); }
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
  A.onData(renderAll);
})();
