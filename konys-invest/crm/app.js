/* Konys Invest CRM — каркас: вход, меню, поиск, быстрое добавление, обновление данных */
(() => {
  'use strict';
  const { $, $$, esc, L, ic, A, S, LS, api, av, toast } = C, root = $('#root');
  const PAGES = { today: [['Бүгін', 'Сегодня'], 'today'], leads: [['Өтінімдер', 'Заявки'], 'inbox'], deals: [['Мәмілелер', 'Сделки'], 'deals'], clients: [['Клиенттер', 'Клиенты'], 'clients'], plots: [['Жерлер', 'Участки'], 'plots'], map: [['Карта', 'Карта'], 'map'], pay: [['Төлемдер', 'Платежи'], 'pay'], cal: [['Күнтізбе', 'Календарь'], 'cal'], rep: [['Есептер', 'Отчёты'], 'rep'], staff: [['Қызметкерлер', 'Сотрудники'], 'staff'], site: [['Сайт', 'Сайт'], 'site'], set: [['Баптаулар', 'Настройки'], 'set'] };
  const list = () => Object.keys(PAGES).filter((k) => (k === 'staff' ? C.boss() : k === 'site' ? C.may('site') : true));
  const badge = (k) => { if (k === 'today') { const n = C.tasksOf((t) => !t.done && t.d && t.d <= C.today() && mineT(t)).length; return n ? `<b>${n}</b>` : ''; } if (k === 'leads') { const n = C.newLeads().filter((l) => !l.ta && mineT(l)).length; return n ? `<b${C.leadHot() ? ' class="bad"' : ''}>${n}</b>` : ''; } if (k === 'deals') { const n = C.V('dl').filter((d) => d.stage === 'new').length; return n ? `<b>${n}</b>` : ''; } if (k === 'pay') { const n = C.dues().filter((x) => x.st === 'late').length; return n ? `<b class="bad">${n}</b>` : ''; } return ''; };
  const mineT = (t) => C.boss() || !t.own || t.own === A.me.id;
  let page = 'today', arg = '';

  /* ---------- вход ---------- */
  async function login(msg) {
    C.closeAll(); let create = false, code = false; try { const s = await api('/status', {}, 0); create = s.pass === false; code = !!s.code; } catch (e) { msg = msg || e.message; }
    root.innerHTML = `<div class="lgi"><form id="lf" autocomplete="on"><div class="lgx"><img src="../img/logo.webp?v=1" alt=""><span>Konys<br>Invest</span><span style="flex:1"></span><button type="button" class="b sm" data-lg>${L('Рус', 'Қаз')}</button></div><h1>${create ? L('CRM ашу', 'Открытие CRM') : 'CRM'}</h1><p class="mut">${create ? L('Алғашқы кіру. Телефон мен құпиясөзді ойлап жазыңыз, осыдан кейін солармен кіресіз.', 'Первый вход. Укажите телефон и придумайте пароль, дальше вы будете входить с ними.') : L('Телефон мен құпиясөзіңізді жазыңыз.', 'Введите телефон и пароль.')}</p>
      ${create ? `<label class="f"><span>${L('Атыңыз', 'Ваше имя')}</span><input class="in" name="n" maxlength="60" value="Асылхан" required></label>` : ''}<label class="f"><span>${L('Телефон', 'Телефон')}</span><input class="in" name="ph" type="tel" autocomplete="username" placeholder="+7 777 000 00 00" required></label><label class="f"><span>${L('Құпиясөз', 'Пароль')}</span><input class="in" name="pw" type="password" autocomplete="${create ? 'new-password' : 'current-password'}" required></label>${create ? `<label class="f"><span>${L('Құпиясөзді қайталаңыз', 'Повторите пароль')}</span><input class="in" name="p2" type="password" autocomplete="new-password" required></label>${code ? `<label class="f"><span>${L('Ашу коды (сайтты жасаған адам береді)', 'Код открытия (даёт тот, кто сделал сайт)')}</span><input class="in" name="code" autocomplete="off" maxlength="40" required></label>` : ''}` : ''}
      <p class="er" id="le">${esc(msg || '')}</p><button class="b pr w" type="submit">${create ? L('Ашу', 'Открыть') : L('Кіру', 'Войти')}</button></form></div>`;
    $('[data-lg]').onclick = () => { setLang(); login(); }; const f = $('#lf');
    f.onsubmit = async (e) => { e.preventDefault(); const say = (t) => { $('#le').textContent = t; }, b = $('.b.pr', f); say(''); if (create) { if (f.pw.value.length < 8) return say(C.err('short')); if (f.pw.value !== f.p2.value) return say(L('Құпиясөздер бірдей емес', 'Пароли не совпадают')); } b.disabled = true; try { const r = await api('/login', { method: 'POST', json: { phone: f.ph.value, password: f.pw.value, ...(create ? { create: 1, name: f.n.value, code: code ? f.code.value.trim() : '' } : {}) } }, 0); C.login(r.token); await start(); } catch (x) { say(x.message); b.disabled = false; } };
  }
  C.onOut = (m) => { C.logout(); if (C.DEMO) return location.reload(); login(m); };
  const setLang = () => { S.lang = S.lang === 'kk' ? 'ru' : 'kk'; LS.set('lang', S.lang); document.documentElement.lang = S.lang; }, look = () => { document.documentElement.dataset.theme = S.theme; };

  /* ---------- каркас ---------- */
  function shell() {
    const nav = (k) => `<a class="nv${k === page ? ' on' : ''}" href="#/${k}" data-p="${k}">${ic(PAGES[k][1])}<span>${L(...PAGES[k][0])}</span>${badge(k)}</a>`;
    root.innerHTML = `<aside class="sd"><a class="lg" href="#/today"><img src="../img/logo.webp?v=1" alt=""><span>Konys Invest<small>CRM</small></span></a><nav>${list().map(nav).join('')}</nav>
      <div class="me"><div class="me-c">${av(A.me.id)}<span>${esc(A.me.n)}<small>${A.me.role === 'own' ? L('Басшы', 'Руководитель') : L('Менеджер', 'Менеджер')}</small></span></div><div class="me-t"><button type="button" class="ib" data-lang title="${L('Орысша', 'Қазақша')}">${L('Рус', 'Қаз')}</button><button type="button" class="ib" data-theme2 title="${L('Көрініс', 'Оформление')}">${ic(S.theme === 'dark' ? 'sun' : 'moon')}</button><a class="ib" href="../" target="_blank" title="${L('Сайтты ашу', 'Открыть сайт')}">${ic('ext')}</a>${C.DEMO ? '' : `<button type="button" class="ib" data-out title="${L('Шығу', 'Выйти')}">${ic('out')}</button>`}</div></div></aside>
      <main class="mn">${C.DEMO ? `<div class="dm"><span>${L('Демо: клиенттер мен сомалар ойдан алынған мысал.', 'Демо: клиенты и суммы придуманы для примера.')}</span><label><span class="hd-d">${L('Кіру:', 'Войти как:')} </span><select data-as>${C.V('st').filter((s) => !s.off).map((s) => `<option value="${s.id}"${s.id === A.me.id ? ' selected' : ''}>${esc(s.n)}${s.role === 'own' ? L(', басшы', ', руководитель') : L(', менеджер', ', менеджер')}</option>`).join('')}</select></label><a href="../#/kabinet?demo=1" target="_blank">${L('Сатып алушының кабинеті', 'Кабинет покупателя')}</a><button type="button" class="hd-d" data-reset>${L('Қайта бастау', 'Начать заново')}</button></div>` : ''}
      <header class="tp"><h1 id="tt"></h1><div class="fd"><span>${ic('find')}</span><input class="in" id="gq" type="search" placeholder="${L('Клиент, телефон немесе жер №', 'Клиент, телефон или № участка')}" autocomplete="off"><div class="fdr" id="gr" hidden></div></div><button type="button" class="ib hd-m" data-find aria-label="${L('Іздеу', 'Поиск')}">${ic('find')}</button><button type="button" class="b pr hd-d" data-add>${ic('plus')}${L('Қосу', 'Добавить')}</button></header><div id="vw"></div></main>
      <nav class="bn"><a href="#/today" data-p="today">${ic('today')}${L('Бүгін', 'Сегодня')}${badge('today')}</a><a href="#/leads" data-p="leads">${ic('inbox')}${L('Өтінімдер', 'Заявки')}${badge('leads')}</a><button type="button" class="ad" data-add aria-label="${L('Қосу', 'Добавить')}">${ic('plus')}</button><a href="#/deals" data-p="deals">${ic('deals')}${L('Мәмілелер', 'Сделки')}${badge('deals')}</a><button type="button" data-menu>${ic('menu')}${L('Мәзір', 'Меню')}${badge('pay')}</button></nav>`;
    marks();
  }
  const title = () => { const n = C.newLeads().filter((l) => !l.ta).length; document.title = (n ? `(${n}) ` : '') + L(...PAGES[page][0]) + ' — Konys Invest CRM'; };
  const marks = () => $$('[data-p]').forEach((a) => a.classList.toggle('on', a.dataset.p === page));
  function draw(keep) {
    const y = scrollY; if (!$('#vw')) shell(); $('#tt').textContent = L(...PAGES[page][0]); title(); if (window.KMap) KMap.unmount(); const el = $('#vw'); ['click', 'input', 'change', 'keydown', 'dragstart', 'dragend', 'dragover', 'drop'].forEach((k) => { el['on' + k] = null; }); V2[page](el, arg); marks(); scrollTo(0, keep ? y : 0);
  }
  const badges = () => { $$('[data-p]').forEach((a) => { const o = $('b', a), n = badge(a.dataset.p); if (o) o.remove(); if (n) a.insertAdjacentHTML('beforeend', n); }); title(); };
  const refresh = () => { badges(); draw(true); };
  function route() {
    const h = location.hash.replace(/^#\/?/, ''), [p, id] = h.split('?')[0].split('/'); const v = $('#vw'), bare = !v || !v.firstChild; if (p === 'deal' && id) { if (bare) { page = 'deals'; draw(); } return C.dealWin(id); } if (p === 'client' && id) { if (bare) { page = 'clients'; draw(); } return C.clientWin(id); }
    C.quiet(C.closeAll); page = PAGES[p] && list().includes(p) ? p : 'today'; arg = id || ''; draw();
  }
  C.refresh = refresh; C.page = () => page; C.hush = 0; C.quiet = (f) => { C.hush++; try { return f(); } finally { C.hush--; } };
  // окно карточки закрыли: адрес возвращаем на раздел
  C.back = () => { if (/^#\/(deal|client)\//.test(location.hash)) history.replaceState(null, '', '#/' + page); refresh(); };

  /* ---------- поиск ---------- */
  function search(q) {
    const el = $('#gr'); q = q.trim().toLowerCase(); if (!q) { el.hidden = true; return; } const dg = q.replace(/\D/g, ''), r = [];
    C.V('cl').forEach((c) => { if ((c.n || '').toLowerCase().includes(q) || (dg.length > 3 && ((c.ph || '').includes(dg.replace(/^8/, '7')) || (c.ph || '').includes(dg)))) r.push(`<a href="#/client/${c.id}">${ic('user')}<span>${esc(C.cname(c))}<small>${C.ph(c.ph)}</small></span></a>`); });
    C.V('ld').forEach((l) => { if (l.st === 'new' && ((l.n || '').toLowerCase().includes(q) || (dg.length > 3 && (l.ph || '').includes(dg.replace(/^8/, '7'))))) r.push(`<a href="#/leads/${l.id}">${ic('inbox')}<span>${esc(l.n || C.ph(l.ph))}<small>${L('Жаңа өтінім', 'Новая заявка')}, №${l.no}</small></span></a>`); });
    A.objs.forEach((o) => { if ((/^№?\d+$/.test(q) && o.id === q.replace('№', '')) || C.pname(o.pl).toLowerCase().includes(q)) r.push(`<a href="#/plots/${o.id}">${ic('plots')}<span>${esc(C.objT(o))}<small>${C.objP(o)}</small></span></a>`); });
    el.innerHTML = r.length ? r.slice(0, 14).join('') : `<p>${L('Ештеңе табылмады', 'Ничего не найдено')}</p>`; el.hidden = false;
  }

  /* ---------- добавить ---------- */
  const addMenu = () => { const w = C.win(`${C.hd(L('Не қосамыз?', 'Что добавить?'))}<div class="wb"><div class="fg"><button type="button" class="b" data-a="ld">${ic('inbox')}${L('Өтінім', 'Заявка')}</button><button type="button" class="b" data-a="cl">${ic('user')}${L('Клиент', 'Клиент')}</button><button type="button" class="b" data-a="tk">${ic('today')}${L('Іс, көрсету', 'Задача, показ')}</button><button type="button" class="b" data-a="pay">${ic('pay')}${L('Төлем', 'Платёж')}</button>${C.may('obj') ? `<button type="button" class="b" data-a="obj">${ic('plots')}${L('Жер', 'Участок')}</button>` : ''}${C.may('obj') || C.may('site') ? `<button type="button" class="b" data-a="map">${ic('map')}${L('Картадан орын', 'Место на карте')}</button>` : ''}</div></div>`); w.el.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; w.close(); ({ ld: () => C.leadForm(), cl: () => C.clientForm(), tk: () => C.taskForm({}), pay: () => C.payPick(), obj: () => C.objForm(null), map: () => C.mapAdd() })[b.dataset.a](); }); };
  const menu = () => { const w = C.win(`${C.hd(L('Мәзір', 'Меню'))}<div class="wb"><div class="fg">${list().filter((k) => !['today', 'leads', 'deals'].includes(k)).map((k) => `<a class="b" href="#/${k}" data-x style="justify-content:flex-start">${ic(PAGES[k][1])}${L(...PAGES[k][0])}${badge(k).replace('<b', '<b class="pill bad"').replace('class="bad"', '')}</a>`).join('')}</div><div class="qk"><button type="button" class="b sm" data-lang>${L('Орысша', 'Қазақша')}</button><button type="button" class="b sm" data-theme2>${ic(S.theme === 'dark' ? 'sun' : 'moon')}${S.theme === 'dark' ? L('Жарық', 'Светлая тема') : L('Қараңғы', 'Тёмная тема')}</button><a class="b sm" href="../" target="_blank">${ic('ext')}${L('Сайт', 'Сайт')}</a>${C.DEMO ? '' : `<button type="button" class="b sm" data-out>${ic('out')}${L('Шығу', 'Выйти')}</button>`}</div></div>`); };

  document.addEventListener('click', async (e) => {
    const t = (s) => e.target.closest(s); if (t('[data-add]')) return addMenu(); if (t('[data-menu]')) return menu(); if (t('[data-lang]')) { setLang(); C.closeAll(); shell(); return draw(true); } if (t('[data-theme2]')) { S.theme = S.theme === 'dark' ? 'light' : 'dark'; LS.set('theme', S.theme); look(); C.closeAll(); shell(); return draw(true); }
    if (t('[data-out]')) { C.logout(); location.hash = ''; return login(); } if (t('[data-find]')) { $('.tp').classList.toggle('s'); $('#gq').focus(); return; } if (t('[data-reset]')) { if (await C.ask(L('Мысал деректерді бастапқы қалпына келтіреміз бе?', 'Вернуть примеры в исходное состояние?'))) { await KDemo.reset(); location.hash = ''; await enter('own'); } return; }
    if (t('.fdr a')) { $('#gr').hidden = true; $('#gq').value = ''; } else if (!t('.fd') && $('#gr')) $('#gr').hidden = true;
  });
  document.addEventListener('input', (e) => { if (e.target.id === 'gq') search(e.target.value); });
  document.addEventListener('change', async (e) => { if (e.target.matches('[data-as]')) { await enter(e.target.value); toast(A.me.role === 'own' ? L('Басшы барлығын көреді', 'Руководитель видит всё') : L('Менеджер өз клиенттерін ғана көреді', 'Менеджер видит своих клиентов')); } });
  // подсказка у столбиков графиков
  let tip = null; const hide = () => { if (tip) { tip.remove(); tip = null; } }; const showT = (b, x, y) => { hide(); tip = document.createElement('div'); tip.className = 'tip'; tip.innerHTML = b.dataset.tip; document.body.appendChild(tip); const r = tip.getBoundingClientRect(); tip.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2)) + 'px'; tip.style.top = Math.max(8, y - r.height - 12) + 'px'; };
  document.addEventListener('pointermove', (e) => { const b = e.target.closest && e.target.closest('[data-tip]'); if (b) showT(b, e.clientX, b.getBoundingClientRect().top + 20); else hide(); }); document.addEventListener('focusin', (e) => { if (e.target.matches('[data-tip]')) { const r = e.target.getBoundingClientRect(); showT(e.target, r.left + r.width / 2, r.top + 20); } else hide(); }); addEventListener('scroll', hide, { passive: true });

  /* ---------- запуск ---------- */
  async function start() { root.innerHTML = '<p class="boot">Konys Invest</p>'; try { await C.load(); } catch (e) { if (C.DEMO || C.token) root.innerHTML = `<div class="em" style="min-height:100vh;align-content:center"><p>${esc(e.message)}</p><button class="b pr" onclick="location.reload()">${L('Жаңарту', 'Обновить')}</button></div>`; return; } shell(); route(); C.pushInit(); }
  const enter = async (id) => { C.login(await KDemo.staff(id)); await start(); };
  addEventListener('hashchange', route); look(); document.documentElement.lang = S.lang;
  (async () => { try { if (C.DEMO) { await KDemo.start(); await enter('own'); } else if (C.token) await start(); else await login(); } catch (e) { console.error(e); root.innerHTML = `<div class="em" style="min-height:100vh;align-content:center"><p>${esc(e.message)}</p></div>`; } })();
  // новые заявки ловим каждые 20 секунд, в свёрнутой вкладке раз в минуту
  let busyT = 0; const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
  C.tick = async () => { if (!A.me || C.DEMO || busyT) return; busyT = 1; try { const ch = await C.poll(1), n = (A.fresh || []).map((id) => A.ld[id]).filter(Boolean); if (n.length) { C.beep(); toast(L('Жаңа өтінім: ', 'Новая заявка: ') + (n[0].n || C.ph(n[0].ph)), [L('Ашу', 'Открыть'), () => C.go('#/leads/' + n[0].id)]); } if (ch) { if (!C.stack.length && !typing()) refresh(); else badges(); } } catch (e) {} busyT = 0; };
  let k = 0; setInterval(() => { k++; if (!document.hidden || k % 3 === 0) C.tick(); }, 20000); document.addEventListener('visibilitychange', () => { if (!document.hidden) C.tick(); });
})();
