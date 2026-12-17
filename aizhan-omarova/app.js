(function () {
  'use strict';
  var A = window.AV, F = window.FL, D = document, $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var R = { live: ['Гостиные', 'гостиная'], kit: ['Кухни', 'кухня'], bed: ['Спальни', 'спальня'], bath: ['Санузлы', 'санузел'], hall: ['Прихожие', 'прихожая'] };
  var src = function (f, n, s) { return 'img/' + f.id + '/' + n + (s ? '-s' : '') + '.webp'; }, ar = function (f) { return f.area ? String(f.area).replace('.', ',') + ' м²' : ''; };
  var nm = function (f) { return [f.jk, ar(f)].filter(Boolean).join(', '); }, ic = function (n) { return '<svg aria-hidden="true"><use href="#' + n + '"/></svg>'; };
  var T = $('#tt'), tm; if (T.showPopover) T.popover = 'manual';
  function toast(t, ms) { T.textContent = t; if (T.showPopover) { try { T.hidePopover(); } catch (e) {} T.showPopover(); } T.classList.add('on'); clearTimeout(tm); tm = setTimeout(function () { T.classList.remove('on'); if (T.hidePopover) try { T.hidePopover(); } catch (e) {} }, ms || 2600); }

  /* связь: WhatsApp с готовым текстом, а пока номера нет, Instagram Direct (текст копируется) */
  var IG = 'https://ig.me/m/' + A.insta, url = function (t) { return A.wa ? 'https://wa.me/' + A.wa + '?text=' + encodeURIComponent(t) : IG; };
  function bind(a, t) { a.href = url(t); a.target = '_blank'; a.rel = 'noopener'; a.onclick = A.wa ? null : function () { copy(t); }; }
  function copy(t) { if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast('Текст скопирован. Вставьте его в сообщение', 5000); }, function () {}); }
  $$('[data-msg]').forEach(function (a) { bind(a, a.dataset.msg); });
  $('#ctB').textContent = A.wa ? 'Написать в WhatsApp' : 'Написать в Instagram';
  $('#fmN').textContent = A.wa ? 'Откроется WhatsApp с готовым сообщением, останется нажать «Отправить».' : 'Откроется Instagram, а текст скопируется. Останется вставить его в сообщение.';
  $('#yr').textContent = new Date().getFullYear();
  $('#fm').onsubmit = function (e) { e.preventDefault(); var t = 'Здравствуйте, Айжан! Нужен ремонт.', f = this.elements; [['jk', 'ЖК или адрес'], ['area', 'Площадь, м²'], ['st', 'Сейчас'], ['name', 'Имя']].forEach(function (x) { var v = f[x[0]].value.trim(); if (v) t += '\n' + x[1] + ': ' + v; }); if (!A.wa) copy(t); window.open(url(t), '_blank', 'noopener'); };

  function specs(f) { return [['Площадь', ar(f)], ['Комнат', f.rooms], ['Этаж', f.floor && f.floor + (f.floors ? ' из ' + f.floors : '')], ['Застройщик', f.dev], ['Класс', f.cls], ['Дом', [f.wall, f.year && f.year + ' года'].filter(Boolean).join(', ')], ['Потолки', f.ceil], ['Ремонт готов', f.done]].filter(function (x) { return x[1]; }).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join(''); }
  var askT = function (f) { return f.sold ? 'Здравствуйте, Айжан! Понравилась проданная квартира: ' + nm(f) + '. Будет ли похожая?' : 'Здравствуйте, Айжан! Интересует квартира: ' + nm(f) + '. Она ещё продаётся? Какая цена?'; };

  /* новая квартира */
  var N = F.filter(function (f) { return f.now && !f.sold; })[0];
  if (N) { $('#nwG').innerHTML = [3, 5, 7].map(function (n) { return '<button class="ph" type="button" data-fl="' + N.id + '" data-n="' + n + '"><img src="' + src(N, n, n !== 3) + '" loading="lazy" width="600" height="800" alt="' + esc(N.jk + ', ' + R[N.rooms_[n - 1]][1]) + '"></button>'; }).join(''); $('#nwT').textContent = 'Новая квартира в ' + N.jk; $('#nwP').textContent = N.text; $('#nwD').innerHTML = specs(N); bind($('#nwB'), askT(N)); } else $('#new').hidden = true;

  /* по комнатам */
  var all = []; F.slice().sort(function (a, b) { return (a.now ? 1 : 0) - (b.now ? 1 : 0); }).forEach(function (f) { f.rooms_.forEach(function (r, i) { all.push({ f: f, r: r, n: i + 1 }); }); });
  $('#rT').innerHTML = Object.keys(R).map(function (k, i) { return '<button type="button" role="tab" data-r="' + k + '" aria-selected="' + !i + '">' + R[k][0] + '</button>'; }).join('');
  function room(k) { $('#rL').innerHTML = all.filter(function (x) { return x.r === k; }).map(function (x) { return '<button type="button" data-fl="' + x.f.id + '" data-n="' + x.n + '"><span class="ph"><img src="' + src(x.f, x.n, 1) + '" loading="lazy" width="600" height="800" alt="' + esc(R[k][1] + ', ' + nm(x.f)) + '"></span><span class="cp">' + esc(nm(x.f)) + '</span></button>'; }).join(''); $('#rL').scrollLeft = 0; $$('#rT button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.r === k); }); }
  $('#rT').onclick = function (e) { var b = e.target.closest('button'); if (b) { room(b.dataset.r); b.scrollIntoView({ inline: 'center', block: 'nearest' }); } }; room('live');

  /* квартиры */
  $('#gr').innerHTML = F.filter(function (f) { return f !== N; }).map(function (f) { return '<button class="c" type="button" data-fl="' + f.id + '"><span class="ph"><img src="' + src(f, 1, 1) + '" loading="lazy" width="600" height="800" alt="' + esc(nm(f)) + '">' + (f.sold ? '<span class="sl">Продана</span>' : '') + '</span><h3>' + esc(f.jk) + '</h3><p>' + esc([ar(f), f.rooms && f.rooms + '-комнатная', !f.area && f.dev].filter(Boolean).join(', ')) + '</p></button>'; }).join('');

  /* окно квартиры */
  var M = $('#fl'), cur, gi = 1, back, t0 = D.title;
  function show(id, n) {
    var f = F.filter(function (x) { return x.id === id; })[0]; if (!f) return hide(); cur = f; if (!M.open) back = D.activeElement;
    $('#flB').innerHTML = '<div class="gm" id="gm"><img id="gi" alt=""><span class="gc" id="gc"></span><button class="ib gn l" type="button" data-g="-1" aria-label="Предыдущее фото">' + ic('l') + '</button><button class="ib gn r" type="button" data-g="1" aria-label="Следующее фото">' + ic('r') + '</button></div><div class="fi">' + (f.sold ? '<span class="soldp">Продана</span>' : '') + '<h2 id="flT">' + esc(f.jk) + '</h2><p class="tx">' + esc(f.text) + '</p><dl class="dl">' + specs(f) + '</dl><div class="bt"><a class="btn" id="flA">' + (f.sold ? 'Хочу похожую' : 'Узнать цену и наличие') + '</a><button class="btn o" type="button" id="flS">Поделиться</button></div><div class="th">' + f.rooms_.map(function (r, i) { return '<button type="button" data-t="' + (i + 1) + '" aria-label="Фото ' + (i + 1) + ', ' + R[r][1] + '"><img src="' + src(f, i + 1, 1) + '" loading="lazy" alt=""></button>'; }).join('') + '</div></div>';
    bind($('#flA'), askT(f)); $('#flS').onclick = function () { var u = location.href.split('#')[0] + '#/k/' + f.id; if (navigator.share) navigator.share({ title: nm(f), url: u }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast('Ссылка скопирована'); }); };
    pic(n || 1); D.title = nm(f) + ' | Айжан Омарова'; if (!M.open) M.showModal(); $('#flB').scrollTop = 0;
  }
  function pic(n) { var k = cur.rooms_.length; gi = (n - 1 + k) % k + 1; $('#gi').src = src(cur, gi); $('#gi').alt = nm(cur) + ', ' + R[cur.rooms_[gi - 1]][1]; $('#gc').textContent = gi + ' из ' + k; $$('.th button', M).forEach(function (b) { b.setAttribute('aria-current', +b.dataset.t === gi); }); }
  function hide() { if (M.open) M.close(); cur = null; D.title = t0; if (back && back.focus) back.focus({ preventScroll: true }); back = null; }
  function leave() { if (/^#\/k\//.test(location.hash)) { var y = scrollY; history.replaceState(null, '', location.pathname + location.search); hide(); scrollTo(0, y); } else hide(); }
  var want = 1; function route() { var m = location.hash.match(/^#\/k\/([\w-]+)/); if (m) show(m[1], want); else if (M.open) hide(); want = 1; }
  D.addEventListener('click', function (e) { var b = e.target.closest('[data-fl]'); if (!b) return; want = +b.dataset.n || 1; location.hash = '#/k/' + b.dataset.fl; });
  addEventListener('hashchange', route);
  M.addEventListener('cancel', function (e) { e.preventDefault(); leave(); });
  M.addEventListener('click', function (e) { if (e.target === M || e.target.closest('[data-x]')) return leave(); var g = e.target.closest('[data-g]'), t = e.target.closest('[data-t]'); if (g) pic(gi + +g.dataset.g); if (t) { pic(+t.dataset.t); if (matchMedia('(max-width:640px)').matches) $('#flB').scrollTo({ top: 0, behavior: 'smooth' }); } });
  D.addEventListener('keydown', function (e) { if (!cur) return; if (e.key === 'ArrowRight') pic(gi + 1); if (e.key === 'ArrowLeft') pic(gi - 1); });
  (function () { var x = null; M.addEventListener('touchstart', function (e) { x = e.touches.length === 1 && e.target.closest('#gm') ? e.touches[0].clientX : null; }, { passive: true }); M.addEventListener('touchend', function (e) { if (x === null) return; var d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 40) pic(gi + (d < 0 ? 1 : -1)); x = null; }); })();

  /* настройки */
  var S = $('#set'); $('#setB').onclick = function () { S.showModal(); }; S.onclick = function (e) { if (e.target === S || e.target.closest('[data-x]') || e.target.closest('.mn a')) S.close(); };
  function size(v) { D.documentElement.style.setProperty('--fs', v); try { localStorage.setItem('ao_fs', v); } catch (e) {} $$('#sz button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === String(v)); }); }
  $('#sz').onclick = function (e) { var b = e.target.closest('button'); if (b) size(b.dataset.v); }; var fs; try { fs = localStorage.getItem('ao_fs'); } catch (e) {} size(fs || '1');
  if ('IntersectionObserver' in window) { var v = {}, io = new IntersectionObserver(function (es) { es.forEach(function (e) { v[e.target.id] = e.isIntersecting; }); $('#bar').classList.toggle('on', !v.top && !v.contacts && !v.fm); }); ['top', 'contacts', 'fm'].forEach(function (i) { io.observe($('#' + i)); }); }
  route();
})();
