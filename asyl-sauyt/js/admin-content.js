/* Админка Asyl Sauyt: редактирование главной, цен, разделов и контактов.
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
        ['hero.h1a', 'Заголовок — первая часть', 'area'], ['hero.h1b', 'Заголовок — вторая часть (оранжевым курсивом)', 'text'],
        ['hero.lead', 'Текст под заголовком', 'area'], ['hero.badge', 'Плашка под текстом', 'text'],
        ['hero.stats', 'Цифры внизу экрана', 'list', [['b', 'Цифра', 'text'], ['t', 'Подпись', 'text']], 'Добавить цифру'],
        ['hero.bg', 'Фоновое фото', 'img']
      ] },
      { g: 'О нас', f: [
        ['about.h2a', 'Заголовок', 'text'], ['about.h2b', 'Заголовок — курсивом', 'text'],
        ['about.text', 'Текст — каждый абзац с новой строки', 'lines'],
        ['about.mission', 'Миссия', 'area'], ['about.years', 'Цифра «лет опыта» на фото', 'text'],
        ['about.principles', 'Ключевые принципы — каждый с новой строки', 'lines'],
        ['about.img1', 'Фото 1 (большое)', 'img'], ['about.img2', 'Фото 2 (маленькое)', 'img']
      ] },
      { g: 'Поисковики (Google)', h: 'Как сайт выглядит в результатах поиска.', f: [
        ['seo.title', 'Заголовок страницы', 'text'], ['seo.description', 'Описание', 'area']
      ] }
    ],
    price: [
      { g: 'Раздел «Цены»', on: 'prices.on', f: [
        ['prices.kk', 'Надпись над заголовком', 'text'], ['prices.h2a', 'Заголовок', 'text'], ['prices.h2b', 'Заголовок — курсивом', 'text'],
        ['prices.note', 'Примечание под вкладками', 'area'], ['prices.biz', 'Оранжевая строка (например «Защита бизнеса — от 100 000 ₸»)', 'text']
      ] },
      { g: 'Разделы цен и услуги', h: 'Каждый раздел — отдельная вкладка на сайте. Внутри — услуги и цены. Если написать цену «Бесплатно», она будет зелёной.', f: [
        ['prices.cats', 'Разделы', 'list', [['t', 'Название раздела (вкладки)', 'text'], ['items', 'Услуги', 'list', [['s', 'Услуга', 'text'], ['p', 'Цена (например: от 50 000 ₸)', 'text']], 'Добавить услугу']], 'Добавить раздел цен']
      ] }
    ],
    sec: [
      { g: 'Специализация', on: 'spec.on', f: [
        ['spec.kk', 'Надпись над заголовком', 'text'], ['spec.h2a', 'Заголовок', 'text'], ['spec.h2b', 'Заголовок — курсивом', 'text'], ['spec.lead', 'Текст', 'area'],
        ['spec.items', 'Направления (они же — темы в форме заявки)', 'list', [['t', 'Направление', 'text'], ['s', 'Пояснение', 'text']], 'Добавить направление']
      ] },
      { g: 'Юридическое сопровождение бизнеса', on: 'biz.on', f: [
        ['biz.kk', 'Надпись над заголовком', 'text'], ['biz.h2a', 'Заголовок', 'text'], ['biz.h2b', 'Заголовок — курсивом', 'text'], ['biz.lead', 'Текст', 'area'],
        ['biz.items', 'Что входит — каждый пункт с новой строки', 'lines'],
        ['biz.price', 'Цена 1', 'text'], ['biz.priceNote', 'Подпись к цене 1', 'text'], ['biz.price2', 'Цена 2', 'text'], ['biz.price2Note', 'Подпись к цене 2', 'text'],
        ['biz.btn', 'Текст кнопки', 'text']
      ] },
      { g: 'Почему выбирают нас', on: 'why.on', f: [
        ['why.kk', 'Надпись над заголовком', 'text'], ['why.h2a', 'Заголовок', 'text'], ['why.h2b', 'Заголовок — курсивом', 'text'],
        ['why.quote', 'Цитата на фото', 'area'], ['why.img', 'Фото', 'img'],
        ['why.items', 'Блоки', 'list', [['t', 'Заголовок блока', 'text'], ['li', 'Пункты — каждый с новой строки', 'lines']], 'Добавить блок']
      ] },
      { g: 'Как мы работаем', on: 'steps.on', f: [
        ['steps.kk', 'Надпись над заголовком', 'text'], ['steps.h2a', 'Заголовок', 'text'], ['steps.h2b', 'Заголовок — курсивом', 'text'],
        ['steps.items', 'Этапы', 'list', [['t', 'Этап', 'text'], ['p', 'Описание', 'text']], 'Добавить этап']
      ] },
      { g: 'Отзывы', on: 'reviews.on', f: [
        ['reviews.kk', 'Надпись над заголовком', 'text'], ['reviews.h2a', 'Заголовок', 'text'], ['reviews.h2b', 'Заголовок — курсивом', 'text'],
        ['reviews.items', 'Отзывы', 'list', [['q', 'Текст отзыва', 'area'], ['a', 'Имя клиента', 'text'], ['src', 'Подпись (например: отзыв в 2ГИС)', 'text']], 'Добавить отзыв']
      ] },
      { g: 'Вопросы и ответы', on: 'faq.on', f: [
        ['faq.kk', 'Надпись над заголовком', 'text'], ['faq.h2a', 'Заголовок', 'text'], ['faq.h2b', 'Заголовок — курсивом', 'text'], ['faq.lead', 'Текст', 'area'],
        ['faq.items', 'Вопросы', 'list', [['q', 'Вопрос', 'text'], ['a', 'Ответ', 'area']], 'Добавить вопрос']
      ] }
    ],
    cont: [
      { g: 'Телефоны и WhatsApp', h: 'Меняются по всему сайту: в шапке, кнопках, форме заявки и подвале.', f: [
        ['settings.phone', 'Основной телефон', 'text'], ['settings.phone2', 'Второй телефон (можно оставить пустым)', 'text'],
        ['settings.wa', 'WhatsApp для заявок (только цифры, например 77778816285)', 'text']
      ] },
      { g: 'Адрес и часы работы', f: [
        ['settings.address', 'Адрес полностью', 'text'], ['settings.addressShort', 'Адрес коротко', 'text'],
        ['settings.hours', 'Часы работы (как написать на сайте)', 'text'],
        ['settings.openFrom', 'Открываемся в (для значка «Открыто», например 10:00)', 'text'], ['settings.openTo', 'Закрываемся в (например 20:00)', 'text'],
        ['settings.map', 'Точка на карте — широта, долгота (например 51.117775, 71.41386)', 'text'],
        ['settings.gis', 'Ссылка на 2ГИС', 'text']
      ] },
      { g: 'Рейтинг и соцсети', f: [
        ['settings.rating', 'Рейтинг (например 5,0)', 'text'], ['settings.ratingCount', 'Подпись к рейтингу (например 33 оценки в 2ГИС)', 'text'],
        ['settings.instagram', 'Instagram (без @)', 'text']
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
  function ttl(x) { x = x || {}; return String((x.b && x.t) ? x.b + ' — ' + x.t : (x.s && x.p) ? x.s + ' — ' + x.p : (x.t || x.q || x.b || x.s || '')).slice(0, 70) || 'Новый пункт'; }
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
  function renderAll() { ['home', 'price', 'sec', 'cont'].forEach(render); }

  /* ---------- изменения ---------- */
  var dirty = false;
  function mark() { dirty = true; $('#savebar').classList.add('on'); }
  function fromEl(el) { var t = el.dataset.t; if (t === 'bool') return el.checked; if (t === 'lines') return el.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); return el.value; }
  document.addEventListener('input', function (ev) {
    var el = ev.target; if (!el.dataset || !el.dataset.p || !el.closest('.cpane')) return; set(A.D, el.dataset.p, fromEl(el)); mark();
    var mm = el.dataset.p.match(/^(.*\.\d+)\.(t|q|b|s|p)$/); if (mm) { var ci = el.closest('.ci'), sp = ci && ci.querySelector('summary span'); if (sp) sp.textContent = ttl(get(A.D, mm[1])); }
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
