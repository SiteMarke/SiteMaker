/* SiteMaker CRM для агентств недвижимости — демо-версия.
   Данные примерные и хранятся только в этом браузере (localStorage). */
(function () {
  'use strict';
  const C = window.RCRM || {};
  const SLUG = C.slug || 'demo';
  const KEY = 'rcrm_' + SLUG + '_v1';
  const DAY = 864e5;
  const T0 = new Date(); T0.setHours(0, 0, 0, 0);
  const TODAY = T0.getTime();
  const NOW = Date.now();
  const MS = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const MG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const MN = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const DW = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const money = (n) => nf(n) + ' ₸';
  const mshort = (n) => {
    const a = Math.abs(n);
    if (a >= 1e6) { const v = n / 1e6; return (a >= 1e8 ? Math.round(v) : (Math.round(v * 10) / 10)).toString().replace('.', ',') + ' млн ₸'; }
    if (a >= 1e3) return Math.round(n / 1e3) + ' тыс ₸';
    return nf(n) + ' ₸';
  };
  const sum = (a, f) => a.reduce((s, x) => s + ((typeof f === 'function' ? f(x) : x[f]) || 0), 0);
  const pl = (n, a, b, c) => { const m = Math.abs(n) % 100, k = m % 10; return m > 10 && m < 20 ? c : k > 1 && k < 5 ? b : k === 1 ? a : c; };
  const sod = (ts) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const hm = (ts) => { const d = new Date(ts); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const dshort = (ts) => { const d = new Date(ts); return d.getDate() + ' ' + MS[d.getMonth()]; };
  const dday = (ts) => {
    const k = Math.round((sod(ts) - TODAY) / DAY);
    if (k === 0) return 'сегодня'; if (k === -1) return 'вчера'; if (k === 1) return 'завтра';
    const d = new Date(ts); return d.getDate() + ' ' + MG[d.getMonth()];
  };
  const ddt = (ts) => dday(ts) + ', ' + hm(ts);
  const ago = (ts) => { const k = Math.floor((NOW - ts) / DAY); return k <= 0 ? 'сегодня' : k + ' дн.'; };
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const waLink = (ph, t) => 'https://wa.me/' + String(ph).replace(/\D/g, '') + (t ? '?text=' + encodeURIComponent(t) : '');
  const telLink = (ph) => 'tel:' + String(ph).replace(/[^\d+]/g, '');

  const ICONS = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    board: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14.6c2 .7 3.2 2.5 3.5 5.4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c.8-4 4-6 8-6s7.2 2 8 6"/>',
    building: '<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16"/><path d="M15 9h4a1 1 0 0 1 1 1v11"/><path d="M8 8h3M8 12h3M8 16h3"/><path d="M2 21h20"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    tasks: '<rect x="3.5" y="4" width="17" height="17" rx="3"/><path d="M8 2.5v3M16 2.5v3M3.5 9.5h17"/><path d="m9 15 2 2 4-4"/>',
    wallet: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H19v4"/><path d="M3 7.5v10A2.5 2.5 0 0 0 5.5 20H21V9H5.5A2.5 2.5 0 0 1 3 7.5Z"/><circle cx="16.5" cy="14.5" r="1.3"/>',
    team: '<circle cx="12" cy="7.5" r="3"/><circle cx="5" cy="10" r="2.3"/><circle cx="19" cy="10" r="2.3"/><path d="M7 20c.4-3.2 2.4-5 5-5s4.6 1.8 5 5"/><path d="M1.5 19c.3-2.3 1.6-3.7 3.5-3.9M22.5 19c-.3-2.3-1.6-3.7-3.5-3.9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    wa: '<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3 3Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-1 .8a4 4 0 0 1-2.1-2.1l.8-1-1-2Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>',
    doc: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    note: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
    more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.6-4.5L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.6 4.5L20 16"/><path d="M20 21v-5h-5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
    send: '<path d="m4 12 16-8-6 16-2.5-6.5Z"/><path d="M11.5 13.5 20 4"/>',
  };
  const ic = (n, cls) => '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';

  /* ---------- reference data ---------- */
  const ST = [
    { k: 'lead', n: 'Новая заявка', p: 0.1 },
    { k: 'match', n: 'Подбор', p: 0.25 },
    { k: 'show', n: 'Показы', p: 0.4 },
    { k: 'deposit', n: 'Задаток', p: 0.75 },
    { k: 'docs', n: 'Оформление', p: 0.9 },
    { k: 'won', n: 'Сделка закрыта', p: 1 },
  ];
  const STI = {}; ST.forEach((s, i) => { STI[s.k] = i; });
  const stName = (k) => k === 'lost' ? 'Отказ' : (ST[STI[k]] || {}).n || k;
  const LOST_R = ['Купили через другое агентство', 'Передумали', 'Не устроила цена', 'Не выходят на связь', 'Отказ банка по ипотеке'];
  const SRC = [['Krisha.kz', 30], ['Instagram', 26], ['Сайт', 16], ['Рекомендация', 12], ['WhatsApp', 9], ['OLX', 5], ['Звонок', 2]];
  const SRC_N = SRC.map((s) => s[0]);
  const CT = { buy: 'Покупатель', sell: 'Продавец', rent: 'Арендатор', landlord: 'Арендодатель' };
  const CS = { active: ['В работе', 'pr'], done: ['Сделка завершена', 'ok'], pause: ['Отложил', 'wn'], lost: ['Отказ', 'cr'] };
  const TT = { show: ['Показ', 'key'], call: ['Звонок', 'phone'], meet: ['Встреча', 'users'], docs: ['Документы', 'doc'] };
  const HK = { call: ['phone', 'Звонок'], wa: ['wa', 'WhatsApp'], show: ['key', 'Показ'], note: ['note', 'Заметка'], deal: ['flag', 'Сделка'], money: ['money', 'Оплата'], new: ['bolt', 'Заявка'] };
  const EXP_C = ['Аренда офиса', 'Реклама Krisha.kz', 'Таргет Instagram', 'Сайт (хостинг)', 'Зарплата офис-менеджера', 'Связь и интернет', 'Прочее'];
  const SRC_EXP = { 'Krisha.kz': 'Реклама Krisha.kz', Instagram: 'Таргет Instagram', 'Сайт': 'Сайт (хостинг)' };
  const DIST = C.districts || ['Центр', 'Защита', 'Ульбинский', 'Аблакетка', 'КШТ', 'Новая Согра', 'Левый берег', 'Медведка', 'Восточный', 'Старый аэропорт'];
  const STREETS = C.streets || ['пр. Независимости', 'ул. Казахстан', 'ул. Ушанова', 'ул. Тохтарова', 'ул. Абая', 'ул. Гоголя', 'ул. Протозанова', 'ул. Кабанбай батыра', 'ул. Бажова', 'ул. Сатпаева', 'ул. Кирова', 'ул. Головкова'];
  const DEF_TEAM = [
    { name: 'Айгерим Сапарова', role: 'Старший риелтор', plan: 1050000, phone: '+7 705 214 33 18' },
    { name: 'Дмитрий Ковалёв', role: 'Риелтор', plan: 800000, phone: '+7 777 640 12 95' },
    { name: 'Жанар Нурланова', role: 'Риелтор', plan: 750000, phone: '+7 701 388 47 02' },
    { name: 'Ерлан Тусупов', role: 'Риелтор', plan: 650000, phone: '+7 747 905 61 24' },
    { name: 'Ольга Белова', role: 'Риелтор по аренде', plan: 350000, phone: '+7 708 172 90 36' },
  ];
  const HUES = [350, 212, 150, 32, 268, 190, 12, 95];
  const FN_M = ['Нурлан', 'Данияр', 'Ержан', 'Бауыржан', 'Арман', 'Тимур', 'Ринат', 'Асхат', 'Виктор', 'Сергей', 'Артём', 'Андрей', 'Олег', 'Павел', 'Максим', 'Евгений', 'Роман', 'Владимир', 'Николай', 'Алмас', 'Игорь', 'Руслан', 'Кайрат', 'Марат', 'Денис'];
  const FN_F = ['Асель', 'Елена', 'Марина', 'Светлана', 'Ирина', 'Алия', 'Гульнара', 'Динара', 'Айжан', 'Мадина', 'Жанна', 'Наталья', 'Юлия', 'Карина', 'Сабина', 'Айдана', 'Галия', 'Толкын', 'Людмила', 'Самал', 'Анна', 'Ольга', 'Татьяна', 'Камила', 'Индира'];
  const LN = ['Жумабаев', 'Петров', 'Абенов', 'Смирнов', 'Касымов', 'Иванов', 'Ахметов', 'Кузнецов', 'Оспанов', 'Попов', 'Беков', 'Соколов', 'Темиров', 'Морозов', 'Сулейменов', 'Новиков', 'Искаков', 'Габдуллин', 'Лебедев', 'Калиев', 'Фёдоров', 'Жакупов', 'Орлов', 'Нургалиев', 'Захаров', 'Утепов', 'Садыков', 'Егоров', 'Рахимов', 'Гусев', 'Ибраев', 'Титов', 'Ермеков', 'Мусин', 'Ким', 'Ли', 'Цой', 'Шевченко', 'Бойко', 'Тулегенов'];
  const fem = (s) => /(ов|ев|ёв|ин)$/.test(s) ? s + 'а' : s;

  /* ---------- seeded random ---------- */
  let seed = 0;
  const R = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = (a) => a[Math.floor(R() * a.length)];
  const wpick = (arr) => { const s = arr.reduce((x, y) => x + y[1], 0); let r = R() * s; for (const [v, w] of arr) { if ((r -= w) < 0) return v; } return arr[0][0]; };
  const round = (n, s) => Math.round(n / s) * s;

  /* ---------- demo data ---------- */
  function gen() {
    seed = 20261221;
    const team = (C.team || DEF_TEAM).map((m, i) => Object.assign({ id: 'a' + (i + 1), hue: HUES[i % HUES.length] }, m));
    const D = { v: 1, gday: TODAY, team, clients: [], objects: [], deals: [], tasks: [], exp: [], set: { split: 50, pct: 1.5, min: 250000 } };
    const used = new Set();
    const person = () => { for (let k = 0; k < 80; k++) { const f = R() < 0.5; let n = pick(f ? FN_F : FN_M) + ' ' + (f ? fem(pick(LN)) : pick(LN)); if (!used.has(n)) { used.add(n); return n; } } return 'Клиент ' + used.size; };
    const phone = () => '+7 7' + pick(['01', '02', '05', '07', '08', '47', '71', '75', '76', '77']) + ' ' + ri(100, 999) + ' ' + String(ri(10, 99)) + ' ' + String(ri(10, 99));
    const aw = team.map((m) => [m.id, m.plan]);
    const agentFor = (deal) => deal === 'rent' && R() < 0.7 ? team[team.length - 1].id : wpick(aw);
    let cn = 0, on = 0, dn = 0, tn = 0;
    const addC = (c) => { c.id = 'c' + (++cn); c.hist = c.hist || []; D.clients.push(c); return c; };
    const addO = (o) => { o.id = 'o' + (++on); D.objects.push(o); return o; };
    const addD = (d) => { d.id = 'd' + (++dn); d.hist = d.hist || []; D.deals.push(d); return d; };
    const addT = (t) => { t.id = 't' + (++tn); D.tasks.push(t); return t; };
    const com = (deal, amount) => deal === 'rent' ? round(amount * 0.5, 1000) : Math.max(D.set.min, round(amount * D.set.pct / 100, 5000));

    const flatPrice = (r) => [0, ri(14, 20), ri(19, 30), ri(27, 42), ri(38, 56)][r] * 1e6 + ri(0, 9) * 1e5;
    const flatArea = (r) => [0, ri(31, 44), ri(43, 62), ri(58, 86), ri(80, 120)][r];
    const rentPrice = (r) => [0, ri(11, 16), ri(15, 22), ri(20, 30), ri(28, 40)][r] * 1e4;

    function mkObject(o) {
      const kind = o.kind || wpick([['flat', 70], ['house', 14], ['commercial', 9], ['land', 7]]);
      const deal = o.deal || (kind === 'flat' && R() < 0.28 ? 'rent' : 'sale');
      const x = Object.assign({ kind, deal, district: pick(DIST), addr: pick(STREETS) + ', ' + ri(2, 140), status: 'active', excl: R() < 0.3, views: ri(40, 380), created: TODAY - ri(3, 60) * DAY }, o);
      if (x.kind === 'flat') { x.rooms = x.rooms || ri(1, 4); x.area = x.area || flatArea(x.rooms); const fl = ri(5, 12); x.floors = x.floors || fl; x.floor = x.floor || ri(1, x.floors); x.price = x.price || (deal === 'rent' ? rentPrice(x.rooms) : flatPrice(x.rooms)); }
      if (x.kind === 'house') { x.area = x.area || ri(90, 230); x.land = x.land || ri(5, 12); x.price = x.price || ri(32, 85) * 1e6; }
      if (x.kind === 'commercial') { x.area = x.area || ri(40, 260); x.price = x.price || round(x.area * ri(280, 420) * 1e3, 1e5); }
      if (x.kind === 'land') { x.land = x.land || ri(6, 15); x.price = x.price || ri(4, 16) * 1e6; }
      const owner = addC({ name: person(), phone: phone(), type: x.deal === 'rent' ? 'landlord' : 'sell', src: wpick(SRC), agent: x.agent || agentFor(x.deal), created: x.created - ri(1, 6) * DAY, status: 'active' });
      x.owner = owner.id; x.agent = owner.agent;
      owner.last = NOW - ri(0, 12) * DAY - ri(1, 8) * 3600e3;
      owner.hist.push({ ts: owner.created, k: 'new', t: 'Собственник обратился: ' + owner.src, who: owner.agent });
      owner.hist.push({ ts: x.created, k: 'note', t: 'Договор на продажу подписан' + (x.excl ? ' (эксклюзив)' : ''), who: owner.agent });
      const ob = addO(x); owner.obj = ob.id;
      return ob;
    }
    (C.objects || []).forEach((o) => mkObject(Object.assign({ real: 1, excl: true, views: ri(260, 520), created: TODAY - ri(6, 14) * DAY, agent: team[0].id }, o)));
    for (let i = 0; i < 17; i++) mkObject({});

    const reqFor = (deal) => { const rooms = ri(1, 4); return { deal, rooms, budget: deal === 'rent' ? rentPrice(rooms) + 2e4 : round(flatPrice(rooms) * (1 + R() * 0.12), 5e5), district: pick(DIST) }; };
    const otext = (r) => r.rooms + '-комн., ' + r.district;

    // closed deals history: 12 months
    for (let m = 11; m >= 0; m--) {
      const d0 = new Date(TODAY); d0.setDate(1); d0.setMonth(d0.getMonth() - m);
      const a = d0.getTime(); const d1 = new Date(a); d1.setMonth(d1.getMonth() + 1); const b = d1.getTime();
      let n = Math.round(4.5 + (11 - m) * 0.32 + R() * 2.4);
      const end = m === 0 ? NOW - 3600e3 : b - 1;
      if (m === 0) n = Math.max(3, Math.round(n * (NOW - a) / (b - a)) + 1);
      for (let i = 0; i < n; i++) {
        const fixed = m === 0 && i < team.length ? team[i].id : null;
        const deal = fixed ? (fixed === team[team.length - 1].id && team.length > 2 ? 'rent' : 'sale') : (R() < 0.82 ? 'sale' : 'rent');
        const closed = a + Math.floor(R() * (end - a));
        const r = reqFor(deal); const amount = deal === 'rent' ? r.budget - 2e4 : round(r.budget * (0.9 + R() * 0.08), 1e5);
        const agent = fixed || agentFor(deal);
        const cl = addC({ name: person(), phone: phone(), type: deal === 'rent' ? 'rent' : 'buy', src: wpick(SRC), agent, created: closed - ri(18, 75) * DAY, status: 'done', req: r, last: closed });
        cl.hist.push({ ts: cl.created, k: 'new', t: 'Заявка: ' + cl.src, who: agent });
        cl.hist.push({ ts: closed, k: 'deal', t: 'Сделка закрыта', who: agent });
        addD({ client: cl.id, obj: null, otitle: (r.rooms) + '-комн. квартира, ' + r.district + (deal === 'rent' ? ' · аренда' : ''), deal, amount, com: com(deal, amount), agent, stage: 'won', created: cl.created, stageAt: closed, closedAt: closed, hist: [{ ts: cl.created, k: 'new', t: 'Заявка с ' + cl.src, who: agent }, { ts: closed, k: 'deal', t: 'Сделка закрыта. Комиссия получена', who: agent }] });
      }
    }
    // lost deals
    for (let i = 0; i < 9; i++) {
      const deal = R() < 0.8 ? 'sale' : 'rent'; const r = reqFor(deal); const agent = agentFor(deal);
      const at = NOW - ri(1, 55) * DAY; const cl = addC({ name: person(), phone: phone(), type: deal === 'rent' ? 'rent' : 'buy', src: wpick(SRC), agent, created: at - ri(5, 30) * DAY, status: 'lost', req: r, last: at });
      const reason = pick(LOST_R);
      cl.hist.push({ ts: cl.created, k: 'new', t: 'Заявка: ' + cl.src, who: agent }, { ts: at, k: 'note', t: 'Отказ: ' + reason, who: agent });
      addD({ client: cl.id, obj: null, otitle: otext(r), deal, amount: r.budget, com: com(deal, r.budget), agent, stage: 'lost', reason, created: cl.created, stageAt: at, closedAt: at, hist: [{ ts: cl.created, k: 'new', t: 'Заявка с ' + cl.src, who: agent }, { ts: at, k: 'note', t: 'Отказ: ' + reason, who: agent }] });
    }
    // active pipeline
    const plan = [['lead', 5], ['match', 5], ['show', 6], ['deposit', 3], ['docs', 3]];
    const freeObj = () => { const l = D.objects.filter((o) => o.status === 'active' && !D.deals.some((d) => d.obj === o.id && !['won', 'lost'].includes(d.stage))); return l.length ? pick(l) : null; };
    const H = 3600e3, HALF = 30 * 60e3;
    const nowR = Math.ceil(NOW / HALF) * HALF;
    let up = 0;
    const upcoming = () => { const k = up++; let t = nowR + H + k * 75 * 60e3; if (t > TODAY + 20.5 * H) t = TODAY + DAY + (9.5 + (k % 6) * 1.5) * H; return t; };
    const earlier = (k) => { const t = nowR - (k + 1) * 100 * 60e3; return t < TODAY + 9 * H ? null : t; };
    plan.forEach(([stage, n]) => {
      for (let i = 0; i < n; i++) {
        let o = null;
        if (['show', 'deposit', 'docs'].includes(stage)) o = freeObj();
        const deal = o ? o.deal : (R() < 0.8 ? 'sale' : 'rent');
        const r = o ? { deal, rooms: o.rooms || 3, budget: round(o.price * (1 + R() * 0.08), deal === 'rent' ? 1e4 : 5e5), district: o.district } : reqFor(deal);
        const agent = o ? o.agent : agentFor(deal);
        const age = stage === 'lead' ? ri(0, 1) : ri(0, 8);
        const stageAt = NOW - age * DAY - ri(1, 9) * 3600e3;
        const created = stageAt - (STI[stage]) * ri(2, 6) * DAY;
        const src = wpick(SRC);
        const cl = addC({ name: person(), phone: phone(), type: deal === 'rent' ? 'rent' : 'buy', src, agent, created, status: 'active', req: r, last: stageAt });
        const amount = o ? o.price : r.budget;
        const h = [{ ts: created, k: 'new', t: 'Заявка с ' + src + ': ' + r.rooms + '-комн., до ' + mshort(r.budget), who: agent }];
        if (STI[stage] >= 1) h.push({ ts: created + 3 * 3600e3, k: 'call', t: 'Созвонились: уточнили бюджет и район (' + r.district + ')', who: agent });
        if (STI[stage] >= 1) h.push({ ts: created + DAY, k: 'wa', t: 'Отправлено ' + ri(3, 7) + ' вариантов в WhatsApp', who: agent });
        if (STI[stage] >= 2) h.push({ ts: stageAt - (stage === 'show' ? 0 : 2 * DAY), k: 'show', t: 'Показ: ' + (o ? objTitleRaw(o) : otext(r)), who: agent });
        if (STI[stage] >= 3) h.push({ ts: stageAt - (stage === 'deposit' ? 0 : DAY), k: 'money', t: 'Внесён задаток ' + money(o && deal === 'rent' ? o.price : 500000), who: agent });
        if (STI[stage] >= 4) h.push({ ts: stageAt, k: 'doc', t: 'Документы переданы нотариусу' + (R() < 0.5 ? ', ипотека одобрена' : ''), who: agent });
        cl.hist = h.map((x) => Object.assign({}, x, { k: x.k === 'doc' ? 'note' : x.k }));
        const d = addD({ client: cl.id, obj: o ? o.id : null, otitle: o ? '' : otext(r), deal, amount, com: com(deal, amount), agent, stage, created, stageAt, hist: h.map((x) => Object.assign({}, x, { k: x.k === 'doc' ? 'note' : x.k })) });
        if (o && ['deposit', 'docs'].includes(stage)) o.status = 'deposit';
        // tasks
        if (stage === 'lead') addT({ type: 'call', title: 'Перезвонить и уточнить запрос', client: cl.id, deal: d.id, agent, due: i < 1 ? TODAY - DAY + 17 * H : upcoming(), done: false });
        if (stage === 'match') addT({ type: 'call', title: 'Отправить новые варианты', client: cl.id, deal: d.id, agent, due: TODAY + (i < 2 ? 1 : 2) * DAY + (10 + i * 1.5) * H, done: false });
        if (stage === 'show') addT({ type: 'show', title: 'Показ: ' + (o ? objTitleRaw(o) : otext(r)), client: cl.id, deal: d.id, obj: o ? o.id : null, agent, due: i === 0 ? (earlier(0) || upcoming()) : i < 4 ? upcoming() : TODAY + DAY + (11 + i) * H, done: i === 0 && !!earlier(0) });
        if (stage === 'deposit') addT({ type: 'docs', title: 'Проверить документы на объект', client: cl.id, deal: d.id, agent, due: i === 0 ? upcoming() : TODAY + i * DAY + 15 * H, done: false });
        if (stage === 'docs') addT({ type: 'meet', title: 'Сделка у нотариуса', client: cl.id, deal: d.id, agent, due: TODAY + (i + 1) * DAY + 11 * 3600e3, done: false });
      }
    });
    // buyers in base without deal
    for (let i = 0; i < 7; i++) {
      const deal = R() < 0.75 ? 'sale' : 'rent'; const r = reqFor(deal); const agent = agentFor(deal);
      const created = NOW - ri(10, 90) * DAY;
      const cl = addC({ name: person(), phone: phone(), type: deal === 'rent' ? 'rent' : 'buy', src: wpick(SRC), agent, created, status: 'pause', req: r, last: created + ri(1, 8) * DAY, note: pick(['Вернуться весной', 'Ждёт продажу своей квартиры', 'Копит на первый взнос', 'Думает до Нового года']) });
      cl.hist.push({ ts: created, k: 'new', t: 'Заявка: ' + cl.src, who: agent }, { ts: cl.last, k: 'note', t: cl.note, who: agent });
    }
    // sold objects for some closed deals (shown in objects as "Продано")
    for (let i = 0; i < 3; i++) { const o = mkObject({}); o.status = 'sold'; }
    // extra tasks
    const own = D.clients.filter((c) => c.type === 'sell');
    addT({ type: 'meet', title: 'Фотосессия объекта', client: own[1] && own[1].id, obj: own[1] && own[1].obj, agent: own[1] ? own[1].agent : team[0].id, due: earlier(1) || upcoming(), done: !!earlier(1) });
    addT({ type: 'meet', title: 'Встреча с собственником: оценка квартиры', client: own[2] && own[2].id, obj: own[2] && own[2].obj, agent: own[2] ? own[2].agent : team[1].id, due: TODAY + DAY + 15 * 3600e3, done: false });
    addT({ type: 'call', title: 'Поздравить клиента с покупкой, попросить отзыв', client: D.deals.find((d) => d.stage === 'won' && d.closedAt > NOW - 7 * DAY) ? D.deals.find((d) => d.stage === 'won' && d.closedAt > NOW - 7 * DAY).client : null, agent: team[2].id, due: TODAY + 3 * DAY + 12 * 3600e3, done: false });
    addT({ type: 'docs', title: 'Продлить рекламу на Krisha.kz', agent: team[0].id, due: TODAY + 4 * DAY + 10 * 3600e3, done: false });
    // expenses
    for (let m = 11; m >= 0; m--) {
      const d0 = new Date(TODAY); d0.setDate(1); d0.setMonth(d0.getMonth() - m); const a = d0.getTime();
      const add = (cat, amount, day) => { const ts = a + (day - 1) * DAY + 12 * 3600e3; if (ts <= NOW) D.exp.push({ id: 'e' + D.exp.length, cat, amount, date: ts }); };
      add('Аренда офиса', 220000, 1); add('Реклама Krisha.kz', round(90000 + R() * 45000, 1000), 3); add('Таргет Instagram', round(60000 + R() * 50000, 1000), 5);
      add('Сайт (хостинг)', 500, 1); add('Зарплата офис-менеджера', 180000, 10); add('Связь и интернет', 18000, 12); add('Прочее', round(15000 + R() * 45000, 1000), 18);
    }
    return D;
  }
  function objTitleRaw(o) {
    if (!o) return '';
    if (o.kind === 'flat') return o.rooms + '-комн. квартира, ' + fmtA(o.area) + ' м²';
    if (o.kind === 'house') return 'Дом ' + fmtA(o.area) + ' м², ' + o.land + ' сот.';
    if (o.kind === 'commercial') return 'Помещение ' + fmtA(o.area) + ' м²';
    if (o.kind === 'land') return 'Участок ' + o.land + ' сот.';
    return 'Объект';
  }
  function fmtA(a) { return String(Math.round(a * 10) / 10).replace('.', ','); }

  /* ---------- storage ---------- */
  let D;
  const TSK = ['created', 'stageAt', 'closedAt', 'last', 'ts', 'due', 'date'];
  function shift(o, d) {
    if (Array.isArray(o)) { o.forEach((x) => shift(x, d)); return; }
    if (o && typeof o === 'object') Object.keys(o).forEach((k) => { if (TSK.includes(k) && typeof o[k] === 'number') o[k] += d; else if (o[k] && typeof o[k] === 'object') shift(o[k], d); });
  }
  function load() {
    try {
      const s = localStorage.getItem(KEY);
      if (s) {
        const x = JSON.parse(s);
        if (x && x.v === 1 && x.team) {
          if (x.gday !== TODAY) { const days = Math.round((TODAY - x.gday) / DAY); shift(x, days * DAY); x.gday = TODAY; }
          D = x; return;
        }
      }
    } catch (e) {}
    D = gen();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }

  /* ---------- lookups ---------- */
  const S = { view: 'home', who: 'all', kb: 'board', af: 'all', ct: 'all', cq: '', tt: 'today', fm: 0, of: 'all' };
  const agent = (id) => D.team.find((m) => m.id === id) || { name: '—', hue: 0, plan: 0 };
  const client = (id) => D.clients.find((c) => c.id === id);
  const obj = (id) => D.objects.find((o) => o.id === id);
  const deal = (id) => D.deals.find((d) => d.id === id);
  const boss = () => S.who === 'all';
  const scope = (arr) => boss() ? arr : arr.filter((x) => x.agent === S.who);
  const ini = (n) => String(n).split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const ava = (id, cls) => { const a = agent(id); return '<span class="ava' + (cls ? ' ' + cls : '') + '" style="--h:' + a.hue + '" title="' + esc(a.name) + '">' + esc(ini(a.name)) + '</span>'; };
  const first = (n) => String(n).split(' ')[0];
  const objTitle = (o) => objTitleRaw(o);
  const dealObj = (d) => d.obj ? objTitle(obj(d.obj)) + ' · ' + obj(d.obj).district : (d.otitle || '');
  const isActive = (d) => !['won', 'lost'].includes(d.stage);
  function monthRange(off) { const d = new Date(TODAY); d.setDate(1); d.setMonth(d.getMonth() - off); const a = d.getTime(); d.setMonth(d.getMonth() + 1); return [a, d.getTime()]; }
  const wonIn = (a, b, list) => (list || scope(D.deals)).filter((d) => d.stage === 'won' && d.closedAt >= a && d.closedAt < b);
  const planOf = () => boss() ? sum(D.team, 'plan') : agent(S.who).plan;
  const reqText = (c) => {
    if (c.type === 'sell' || c.type === 'landlord') { const o = obj(c.obj); return o ? objTitle(o) : '—'; }
    const r = c.req || {}; return r.rooms + '-комн. · до ' + (c.type === 'rent' ? mshort(r.budget) + '/мес' : mshort(r.budget)) + ' · ' + r.district;
  };
  const lateTasks = () => scope(D.tasks).filter((t) => !t.done && t.due < NOW && sod(t.due) < TODAY + DAY);

  /* ---------- UI shell ---------- */
  const NAV = [['home', 'chart', 'Обзор'], ['deals', 'board', 'Сделки'], ['clients', 'users', 'Клиенты'], ['objects', 'building', 'Объекты'], ['tasks', 'tasks', 'Задачи'], ['finance', 'wallet', 'Финансы'], ['team', 'team', 'Команда']];
  const name = C.name || 'Агентство';
  function shell() {
    const site = C.site || '../';
    const wa = C.ctaWa || '77476128411';
    document.body.innerHTML = `
<div class="dbar"><b>Демо CRM для «${esc(name)}»</b><span class="tx">Данные примерные — нажимайте, двигайте сделки, добавляйте клиентов.</span><span class="sp"></span><button id="reset">${ic('refresh')}<span class="hide-m">Сбросить</span></button><a href="${esc(waLink(wa, 'Здравствуйте! Хочу подключить CRM для «' + name + '»'))}" target="_blank" rel="noopener">Подключить</a></div>
<div class="app">
  <aside class="side">
    <div class="brand"><span class="mono">${esc(C.mono || name[0])}</span><div><b>${esc(name)}</b><small>CRM агентства</small></div></div>
    <nav class="snav">${NAV.map(([k, i, l]) => `<button data-v="${k}">${ic(i)}<span>${l}</span>${k === 'tasks' ? '<span class="cnt hide" data-late></span>' : ''}</button>`).join('')}</nav>
    <div class="sfoot"><a href="${esc(site)}" target="_blank" rel="noopener">${ic('globe')}Сайт агентства</a><button id="themeS">${ic('moon')}<span>Тёмная тема</span></button></div>
  </aside>
  <div class="mw">
    <header class="top">
      <span class="mono">${esc(C.mono || name[0])}</span>
      <div class="srch">${ic('search')}<input id="q" placeholder="Поиск: клиент, телефон, объект" autocomplete="off"><div class="sres hide" id="qres"></div></div>
      <div class="topr">
        <select class="role" id="role" title="Чей кабинет открыть"><option value="all">Руководитель</option>${D.team.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select>
        <button class="ib" id="srchM" title="Поиск" style="display:none">${ic('search')}</button>
        <button class="btn pr" id="addTop">${ic('plus')}<span>Добавить</span></button>
      </div>
    </header>
    <main id="main"></main>
  </div>
</div>
<nav class="bnav">${[['home', 'chart', 'Обзор'], ['deals', 'board', 'Сделки'], ['clients', 'users', 'Клиенты'], ['tasks', 'tasks', 'Задачи'], ['more', 'more', 'Ещё']].map(([k, i, l]) => `<button data-v="${k}">${ic(i)}<span>${l}</span>${k === 'tasks' ? '<span class="cnt hide" data-late></span>' : ''}</button>`).join('')}</nav>
<div id="tip"></div><div id="toast"></div>`;
    $$('[data-v]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.v === 'more') return moreMenu(b); go(b.dataset.v); }));
    $('#role').addEventListener('change', (e) => { S.who = e.target.value; S.af = 'all'; render(); toast(boss() ? 'Кабинет руководителя: видно всё агентство' : 'Кабинет риелтора: видны только его клиенты и сделки'); });
    $('#addTop').addEventListener('click', (e) => addMenu(e.currentTarget));
    $('#reset').addEventListener('click', () => { if (!confirm('Вернуть демо-данные к началу?')) return; try { localStorage.removeItem(KEY); } catch (e) {} D = gen(); S.who = 'all'; $('#role').value = 'all'; render(); toast('Демо-данные сброшены'); });
    $('#themeS').addEventListener('click', toggleTheme);
    if (window.matchMedia('(max-width:640px)').matches) { $('#srchM').style.display = ''; $('#srchM').addEventListener('click', searchModal); }
    initSearch();
    initTip();
    syncTheme();
  }
  function go(v) { S.view = v; render(); window.scrollTo(0, 0); }
  function render() {
    $$('[data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === S.view || (b.dataset.v === 'more' && ['objects', 'finance', 'team'].includes(S.view))));
    const n = lateTasks().length + scope(D.tasks).filter((t) => !t.done && sod(t.due) === TODAY && t.due >= NOW).length;
    $$('[data-late]').forEach((x) => { x.textContent = n; x.classList.toggle('hide', !n); });
    const V = { home: vHome, deals: vDeals, clients: vClients, objects: vObjects, tasks: vTasks, finance: vFinance, team: vTeam };
    if ((S.view === 'finance' || S.view === 'team') && !boss()) { $('#main').innerHTML = lockView(); bindLock(); return; }
    (V[S.view] || vHome)();
    save();
  }
  function lockView() {
    return `<div class="card lock">${ic('lock')}<h2>Раздел видит только руководитель</h2><p>Сейчас открыт кабинет риелтора «${esc(agent(S.who).name)}». Риелтор видит только своих клиентов, сделки и задачи, а выручку агентства — нет.</p><button class="btn pr" id="toBoss">Открыть кабинет руководителя</button></div>`;
  }
  function bindLock() { $('#toBoss').addEventListener('click', () => { S.who = 'all'; $('#role').value = 'all'; render(); }); }

  /* ---------- theme ---------- */
  function syncTheme() {
    let t = null; try { t = localStorage.getItem('rcrm_theme'); } catch (e) {}
    if (!t) t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = t;
    const b = $('#themeS'); if (b) b.innerHTML = ic(t === 'dark' ? 'sun' : 'moon') + '<span>' + (t === 'dark' ? 'Светлая тема' : 'Тёмная тема') + '</span>';
  }
  function toggleTheme() { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('rcrm_theme', t); } catch (e) {} syncTheme(); }

  /* ---------- toast & tooltip ---------- */
  let tt;
  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }
  function initTip() {
    const tip = $('#tip');
    document.addEventListener('pointerover', (e) => { const el = e.target.closest('[data-tip]'); if (!el) { tip.classList.remove('on'); return; } tip.innerHTML = el.dataset.tip; tip.classList.add('on'); });
    document.addEventListener('pointermove', (e) => { if (!tip.classList.contains('on')) return; const w = tip.offsetWidth, h = tip.offsetHeight; let x = e.clientX + 14, y = e.clientY - h - 12; if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y < 8) y = e.clientY + 18; tip.style.left = x + 'px'; tip.style.top = y + 'px'; });
    document.addEventListener('scroll', () => tip.classList.remove('on'), true);
  }

  /* ---------- menus ---------- */
  function popMenu(anchor, items) {
    closeMenu();
    const m = document.createElement('div'); m.className = 'menu';
    m.innerHTML = items.map((it, i) => `<button data-i="${i}">${ic(it[0])}${esc(it[1])}</button>`).join('');
    document.body.appendChild(m);
    const r = anchor.getBoundingClientRect(); const w = m.offsetWidth, h = m.offsetHeight;
    let x = Math.min(r.right - w, innerWidth - w - 8); x = Math.max(8, x);
    let y = r.bottom + 6; if (y + h > innerHeight - 8) y = r.top - h - 6;
    m.style.left = x + 'px'; m.style.top = Math.max(8, y) + 'px';
    m.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; closeMenu(); items[+b.dataset.i][2](); });
    setTimeout(() => document.addEventListener('click', closeMenu, { once: true }), 0);
  }
  function closeMenu() { $$('.menu').forEach((m) => m.remove()); }
  function addMenu(a) {
    const it = [['user', 'Клиент / заявка', () => clientForm()], ['board', 'Сделка', () => dealForm()], ['tasks', 'Задача', () => taskForm()], ['building', 'Объект', () => objForm()]];
    if (boss()) it.push(['wallet', 'Расход', () => expForm()]);
    popMenu(a, it);
  }
  function moreMenu(a) {
    const dark = document.documentElement.dataset.theme === 'dark';
    popMenu(a, [['building', 'Объекты', () => go('objects')], ['wallet', 'Финансы', () => go('finance')], ['team', 'Команда', () => go('team')], ['search', 'Поиск', searchModal], [dark ? 'sun' : 'moon', dark ? 'Светлая тема' : 'Тёмная тема', toggleTheme], ['globe', 'Сайт агентства', () => window.open(C.site || '../', '_blank')]]);
  }

  /* ---------- modal ---------- */
  function modal(o) {
    const m = document.createElement('div'); m.className = 'mdl';
    m.innerHTML = `<div class="mbox${o.wide ? ' w' : ''}" role="dialog" aria-modal="true"><div class="mh"><div>${o.head || ''}<h2>${o.title}</h2>${o.sub ? `<p>${o.sub}</p>` : ''}</div><button class="x" data-x aria-label="Закрыть">${ic('x')}</button></div><div class="mc">${o.body}</div>${o.foot ? `<div class="mf">${o.foot}</div>` : ''}</div>`;
    document.body.appendChild(m); document.body.style.overflow = 'hidden';
    const close = () => { m.remove(); if (!$('.mdl')) document.body.style.overflow = ''; };
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-x]')) close(); });
    const onk = (e) => { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onk); } }; document.addEventListener('keydown', onk);
    m.close = close; return m;
  }

  /* ---------- search ---------- */
  function searchHits(q) {
    q = q.trim().toLowerCase(); if (q.length < 2) return [];
    const qd = q.replace(/\D/g, '');
    const out = [];
    scope(D.clients).forEach((c) => { if (c.name.toLowerCase().includes(q) || (qd.length >= 3 && c.phone.replace(/\D/g, '').includes(qd))) out.push(['c', c.id, c.name, CT[c.type] + ' · ' + c.phone, 'user']); });
    scope(D.objects).forEach((o) => { const t = (objTitle(o) + ' ' + o.addr + ' ' + o.district + ' ' + (o.complex || '')).toLowerCase(); if (t.includes(q)) out.push(['o', o.id, objTitle(o), o.addr + ' · ' + mshort(o.price), 'building']); });
    return out.slice(0, 9);
  }
  function hitsHtml(h) { return h.length ? h.map((x) => `<button data-h="${x[0]}:${x[1]}">${ic(x[4])}<span><b>${esc(x[2])}</b><small>${esc(x[3])}</small></span></button>`).join('') : '<div class="empty">Ничего не найдено</div>'; }
  function openHit(v) { const [t, id] = v.split(':'); if (t === 'c') clientCard(id); else objCard(id); }
  function initSearch() {
    const q = $('#q'), res = $('#qres');
    q.addEventListener('input', () => { const h = searchHits(q.value); if (q.value.trim().length < 2) { res.classList.add('hide'); return; } res.innerHTML = hitsHtml(h); res.classList.remove('hide'); });
    res.addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (!b) return; res.classList.add('hide'); q.value = ''; openHit(b.dataset.h); });
    document.addEventListener('click', (e) => { if (!e.target.closest('.srch')) res.classList.add('hide'); });
  }
  function searchModal() {
    const m = modal({ title: 'Поиск', body: `<input class="inp" id="q2" placeholder="Имя, телефон, адрес или ЖК" autocomplete="off"><div class="mini" id="q2r" style="margin-top:12px"></div>` });
    const q = $('#q2', m), r = $('#q2r', m); setTimeout(() => q.focus(), 50);
    q.addEventListener('input', () => { r.innerHTML = q.value.trim().length < 2 ? '' : searchHits(q.value).map((x) => `<div class="mi ck" data-h="${x[0]}:${x[1]}">${ic(x[4])}<span class="sp"><b>${esc(x[2])}</b><small>${esc(x[3])}</small></span></div>`).join('') || '<div class="empty">Ничего не найдено</div>'; });
    r.addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (!b) return; m.close(); openHit(b.dataset.h); });
  }

  /* ---------- charts ---------- */
  function barChart(rows, o) {
    o = o || {};
    const max = Math.max(1, ...rows.map((r) => r.v), o.target || 0) * 1.15;
    const tgt = o.target ? `<div class="tgt" style="bottom:${(o.target / max) * 100}%"><span>${esc(o.targetLabel || '')}</span></div>` : '';
    return `<div class="bars"><div class="pa">${tgt}${rows.map((r) => `<div class="col" data-tip="${esc(r.tip)}">${r.lab ? `<div class="bv num">${esc(r.lab)}</div>` : ''}<div class="bar${r.part ? ' part' : ''}" style="height:${(r.v / max) * 100}%"></div></div>`).join('')}</div><div class="xl">${rows.map((r) => `<span class="${r.on ? 'on' : ''}">${esc(r.l)}</span>`).join('')}</div></div>`;
  }
  function groupChart(rows) {
    const max = Math.max(1, ...rows.map((r) => Math.max(r.a, r.b))) * 1.1;
    return `<div class="bars gbars"><div class="pa">${rows.map((r) => `<div class="col" data-tip="${esc(r.tip)}"><div class="grp"><div class="bar" style="height:${(r.a / max) * 100}%"></div><div class="bar b2" style="height:${(r.b / max) * 100}%"></div></div></div>`).join('')}</div><div class="xl">${rows.map((r) => `<span class="${r.on ? 'on' : ''}">${esc(r.l)}</span>`).join('')}</div></div>`;
  }

  /* ---------- HOME ---------- */
  function vHome() {
    const [a, b] = monthRange(0), [pa] = monthRange(1);
    const el = NOW - a;
    const deals = scope(D.deals);
    const wm = wonIn(a, b);
    const rev = sum(wm, 'com');
    const prev = sum(wonIn(pa, pa + el), 'com');
    const delta = prev ? Math.round((rev - prev) / prev * 100) : 0;
    const plan = planOf();
    const pp = plan ? Math.round(rev / plan * 100) : 0;
    const left = Math.max(0, Math.ceil((b - NOW) / DAY));
    const active = deals.filter(isActive);
    const pipe = sum(active, 'com');
    const fc = rev + sum(active.filter((d) => ['deposit', 'docs'].includes(d.stage)), (d) => d.com * ST[STI[d.stage]].p);
    const newM = deals.filter((d) => d.created >= a).length;
    const d90 = deals.filter((d) => d.created >= NOW - 90 * DAY && d.stage !== 'lead');
    const conv = d90.length ? Math.round(d90.filter((d) => d.stage === 'won').length / d90.length * 100) : 0;
    const me = boss() ? '' : first(agent(S.who).name);
    const h = new Date().getHours();
    const hi = h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
    const today = new Date(TODAY);

    // monthly revenue
    const months = []; for (let m = 11; m >= 0; m--) { const [x, y] = monthRange(m); const v = sum(wonIn(x, y), 'com'); const dt = new Date(x); months.push({ v, l: MS[dt.getMonth()], on: m === 0, part: m === 0, tip: `<b>${MN[dt.getMonth()]} ${dt.getFullYear()}${m === 0 ? ' (по ' + today.getDate() + ' ' + MG[today.getMonth()] + ')' : ''}</b>${money(v)} · ${wonIn(x, y).length} ${pl(wonIn(x, y).length, 'сделка', 'сделки', 'сделок')}`, lab: m === 0 ? mshort(v).replace(' ₸', '') : '' }); }
    const ytd = sum(months, 'v');

    // funnel
    const fst = ST.slice(0, 5).map((s) => ({ s, n: active.filter((d) => d.stage === s.k).length, c: sum(active.filter((d) => d.stage === s.k), 'com') }));
    fst.push({ s: ST[5], n: wm.length, c: rev });
    const fmax = Math.max(1, ...fst.map((f) => f.n));
    const fcol = ['var(--f1)', 'var(--f2)', 'var(--f3)', 'var(--f4)', 'var(--f5)', 'var(--good)'];

    // today tasks
    const tasks = scope(D.tasks).filter((t) => sod(t.due) === TODAY || (!t.done && t.due < NOW)).sort((x, y) => x.due - y.due);
    const late = lateTasks();

    // ranking
    const rank = D.team.map((m) => { const w = wonIn(a, b, D.deals.filter((d) => d.agent === m.id)); const r = sum(w, 'com'); return { m, n: w.length, r, p: m.plan ? Math.round(r / m.plan * 100) : 0 }; }).sort((x, y) => y.r - x.r);

    // sources (90 days)
    const src = SRC_N.map((s) => { const l = deals.filter((d) => d.created >= NOW - 90 * DAY && (client(d.client) || {}).src === s); return { s, n: l.length, w: l.filter((d) => d.stage === 'won').length }; }).filter((x) => x.n).sort((x, y) => y.n - x.n);
    const smax = Math.max(1, ...src.map((x) => x.n));

    // feed
    const feed = []; deals.forEach((d) => (d.hist || []).forEach((e) => { if (e.ts <= NOW && e.ts > NOW - 10 * DAY) feed.push({ e, d }); }));
    feed.sort((x, y) => y.e.ts - x.e.ts);

    $('#main').innerHTML = `
<div class="hello"><div><h1>${hi}${me ? ', ' + esc(me) : ''}!</h1><p>Сегодня ${DW[today.getDay()]}, ${today.getDate()} ${MG[today.getMonth()]} · ${boss() ? 'всё агентство на одном экране' : 'ваши сделки и задачи'}</p></div></div>
${late.length ? `<div class="alert">${ic('clock')}<span>${late.length} ${pl(late.length, 'просроченная задача', 'просроченные задачи', 'просроченных задач')} — клиенты ждут звонка</span><span style="flex:1"></span><button class="btn sm" data-go="tasks" style="color:inherit">Открыть</button></div>` : ''}
<div class="kpis">
  <div class="kpi hero"><div class="l">${ic('trend')}Выручка за ${MN[today.getMonth()].toLowerCase()}</div><div class="v num">${money(rev)}</div><div class="s">${prev ? `<span class="${delta >= 0 ? 'up' : 'dn'}">${delta >= 0 ? '↑' : '↓'} ${Math.abs(delta)}%</span> к тем же дням прошлого месяца` : 'комиссия агентства по закрытым сделкам'}</div></div>
  <div class="kpi"><div class="l">${ic('flag')}План месяца</div><div class="v num">${pp}%</div><div class="meter${pp >= 100 ? ' ok' : ''}"><i style="width:${Math.min(100, pp)}%"></i></div><div class="s">${pp >= 100 ? 'План выполнен 🎉' : 'Осталось ' + mshort(plan - rev) + ' за ' + left + ' ' + pl(left, 'день', 'дня', 'дней')}</div></div>
  <div class="kpi"><div class="l">${ic('check')}Сделок закрыто</div><div class="v num">${wm.length}</div><div class="s">Средняя комиссия ${mshort(wm.length ? rev / wm.length : 0)}</div></div>
  <div class="kpi"><div class="l">${ic('bolt')}Новых заявок</div><div class="v num">${newM}</div><div class="s">Конверсия в сделку ${conv}% · в работе ${active.length}</div></div>
</div>
<div class="g g2">
  <div class="card"><div class="ch"><h3>Выручка по месяцам</h3><span class="sp"></span><small>за год ${mshort(ytd)}</small></div>${barChart(months, { target: plan, targetLabel: 'План ' + mshort(plan) })}</div>
  <div class="card"><div class="ch"><h3>Воронка сделок</h3><span class="sp"></span><small>прогноз месяца <b class="num" style="color:var(--ink)">${mshort(fc)}</b></small></div>
    <div class="funnel">${fst.map((f, i) => `<div class="fr" data-go="deals" data-tip="<b>${esc(f.s.n)}</b>${f.n} ${pl(f.n, 'сделка', 'сделки', 'сделок')} · комиссия ${esc(mshort(f.c))}"><span class="fn">${esc(f.s.n)}</span><span class="ft"><i style="width:${(f.n / fmax) * 100}%;background:${fcol[i]}"></i></span><span class="fv num">${f.n}<small>${mshort(f.c)}</small></span></div>`).join('')}</div>
    <p class="mut" style="font-size:12.5px;margin:14px 0 0">В работе ${active.length} ${pl(active.length, 'сделка', 'сделки', 'сделок')} на ${mshort(pipe)} комиссии. Последняя строка — закрыто в этом месяце.</p>
  </div>
</div>
<div class="g g2 mt">
  <div class="card"><div class="ch"><h3>Задачи на сегодня</h3><span class="sp"></span><button class="lnk" data-go="tasks">Все задачи →</button></div><div class="tl" id="homeTasks">${tasks.length ? tasks.map(taskRow).join('') : '<div class="empty">На сегодня задач нет</div>'}</div></div>
  ${boss() ? `<div class="card"><div class="ch"><h3>Рейтинг риелторов</h3><span class="sp"></span><small>${MN[today.getMonth()]}</small></div><div class="mini">${rank.map((x, i) => `<div class="mi"><b class="mut num" style="width:16px">${i + 1}</b>${ava(x.m.id)}<span class="sp"><b>${esc(x.m.name)}</b><small>${x.n} ${pl(x.n, 'сделка', 'сделки', 'сделок')} · план ${x.p}%</small><span class="meter${x.p >= 100 ? ' ok' : ''}" style="margin:5px 0 0;height:5px"><i style="width:${Math.min(100, x.p)}%"></i></span></span><b class="num">${mshort(x.r)}</b></div>`).join('')}</div></div>`
    : `<div class="card"><div class="ch"><h3>Мой план</h3></div><div class="kv"><div><small>Выручка</small><b>${money(rev)}</b></div><div><small>План</small><b>${money(plan)}</b></div><div><small>Мой доход (${D.set.split}%)</small><b>${money(rev * D.set.split / 100)}</b></div><div><small>В работе</small><b>${active.length} ${pl(active.length, 'сделка', 'сделки', 'сделок')}</b></div></div><div class="meter${pp >= 100 ? ' ok' : ''}" style="margin-top:16px"><i style="width:${Math.min(100, pp)}%"></i></div><small class="mut">Выполнено ${pp}%</small></div>`}
</div>
<div class="g g2e mt">
  <div class="card"><div class="ch"><h3>Откуда приходят клиенты</h3><span class="sp"></span><small>90 дней</small></div><div class="hb">${src.map((x) => `<div class="hbr" data-tip="<b>${esc(x.s)}</b>${x.n} ${pl(x.n, 'заявка', 'заявки', 'заявок')} → ${x.w} ${pl(x.w, 'сделка', 'сделки', 'сделок')}"><span>${esc(x.s)}</span><span class="ft"><i style="width:${(x.n / smax) * 100}%"></i></span><b class="num">${x.n} <span class="mut" style="font-weight:500">/ ${x.w}</span></b></div>`).join('')}</div><p class="mut" style="font-size:12.5px;margin:12px 0 0">Заявок / закрытых сделок по каждому источнику. ${boss() ? 'Окупаемость рекламы — в разделе «Финансы».' : ''}</p></div>
  <div class="card"><div class="ch"><h3>Последние события</h3></div><div class="feed">${feed.slice(0, 7).map(({ e, d }) => { const k = HK[e.k] || HK.note; const c = client(d.client); return `<div class="fe" data-deal="${d.id}" style="cursor:pointer"><span class="dot${e.k === 'deal' || e.k === 'money' ? ' ok' : ''}">${ic(k[0])}</span><div><b>${esc(c ? c.name : '')}</b> — ${esc(e.t)}<small>${esc(ddt(e.ts))} · ${esc(first(agent(e.who).name))}</small></div></div>`; }).join('') || '<div class="empty">Пока событий нет</div>'}</div></div>
</div>`;
    bindCommon();
  }
  function taskRow(t) {
    const c = client(t.client); const late = !t.done && t.due < NOW;
    const k = TT[t.type] || TT.call;
    return `<div class="tk${t.done ? ' done' : ''}${late ? ' late' : ''}" data-task="${t.id}"><button class="cb" data-done="${t.id}" aria-label="Выполнено">${ic('check')}</button><span class="tm num">${sod(t.due) === TODAY ? hm(t.due) : dshort(t.due)}</span><span class="tt"><span class="ty">${ic(k[1])}${k[0]}</span>${esc(t.title)}<small>${c ? esc(c.name) + ' · ' + esc(c.phone) : ''}${late ? ' · <b style="color:var(--crit)">просрочено</b>' : ''}</small></span>${ava(t.agent, 's')}</div>`;
  }
  function bindCommon(root, inModal) {
    root = root || $('#main');
    $$('[data-go]', root).forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
    $$('[data-done]', root).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const t = D.tasks.find((x) => x.id === b.dataset.done); t.done = !t.done; const row = b.closest('.tk'); if (row) row.classList.toggle('done', t.done); if (t.done && t.client) { const c = client(t.client); if (c) { c.hist.push({ ts: Date.now(), k: t.type === 'show' ? 'show' : t.type === 'call' ? 'call' : 'note', t: (TT[t.type] || TT.call)[0] + ': ' + t.title, who: t.agent }); c.last = Date.now(); } const d = deal(t.deal); if (d) d.hist.push({ ts: Date.now(), k: t.type === 'show' ? 'show' : 'note', t: 'Выполнено: ' + t.title, who: t.agent }); } toast(t.done ? 'Задача выполнена ✓' : 'Задача снова открыта'); render(); }));
    if (!inModal) $$('[data-task]', root).forEach((r) => r.addEventListener('click', () => { const t = D.tasks.find((x) => x.id === r.dataset.task); if (t.deal) dealCard(t.deal); else if (t.client) clientCard(t.client); }));
    $$('[data-deal]', root).forEach((r) => r.addEventListener('click', () => dealCard(r.dataset.deal)));
    $$('[data-client]', root).forEach((r) => r.addEventListener('click', () => clientCard(r.dataset.client)));
    $$('[data-obj]', root).forEach((r) => r.addEventListener('click', () => objCard(r.dataset.obj)));
  }

  /* ---------- DEALS ---------- */
  function agentChips() {
    if (!boss()) return '';
    return `<div class="chips"><button class="chip${S.af === 'all' ? ' on' : ''}" data-af="all">Все риелторы</button>${D.team.map((m) => `<button class="chip${S.af === m.id ? ' on' : ''}" data-af="${m.id}">${ava(m.id, 's')}${esc(first(m.name))}</button>`).join('')}</div>`;
  }
  function vDeals() {
    const [a, b] = monthRange(0);
    let list = scope(D.deals); if (boss() && S.af !== 'all') list = list.filter((d) => d.agent === S.af);
    const act = list.filter(isActive);
    const exp = sum(act, (d) => d.com * ST[STI[d.stage]].p);
    const lostM = list.filter((d) => d.stage === 'lost' && d.closedAt >= a);
    let body;
    if (S.kb === 'board') {
      body = `<div class="kb">${ST.map((s, i) => {
        let items = s.k === 'won' ? list.filter((d) => d.stage === 'won' && d.closedAt >= a && d.closedAt < b) : list.filter((d) => d.stage === s.k);
        items.sort((x, y) => (s.k === 'won' ? y.closedAt - x.closedAt : y.stageAt - x.stageAt));
        const lim = s.k === 'won' ? 6 : 50;
        const col = ['var(--f1)', 'var(--f2)', 'var(--f3)', 'var(--f4)', 'var(--f5)', 'var(--good)'][i];
        return `<div class="kc" data-st="${s.k}"><div class="kh"><b>${esc(s.n)}<span>${items.length}</span></b><small class="num">${s.k === 'won' ? 'в этом месяце · ' : ''}${mshort(sum(items, 'com'))} комиссии</small><div class="kp" style="background:${col}"></div></div>${items.slice(0, lim).map(dealCardHtml).join('')}${items.length > lim ? `<button class="kmore" data-kl="won">Ещё ${items.length - lim}</button>` : ''}${!items.length ? '<div class="empty" style="padding:16px 4px;font-size:12.5px">Перетащите сделку сюда</div>' : ''}</div>`;
      }).join('')}</div>`;
    } else {
      const rows = list.filter((d) => isActive(d) || (d.stage === 'won' && d.closedAt >= a) || (d.stage === 'lost' && d.closedAt >= a)).sort((x, y) => (STI[x.stage] ?? 9) - (STI[y.stage] ?? 9) || y.stageAt - x.stageAt);
      body = `<div class="card" style="padding:0"><div class="tbl" style="margin:0"><table><thead><tr><th>Клиент</th><th class="hide-m">Объект / запрос</th><th>Этап</th><th class="r hide-m">Сумма</th><th class="r">Комиссия</th><th class="hide-m">Риелтор</th><th class="r hide-m">На этапе</th></tr></thead><tbody>${rows.map((d) => { const c = client(d.client); return `<tr class="ck" data-deal="${d.id}"><td><span class="who"><span><b>${esc(c.name)}</b><small>${d.deal === 'rent' ? 'Аренда' : 'Покупка'}</small></span></span></td><td class="hide-m ink2">${esc(dealObj(d))}</td><td>${stageBadge(d)}</td><td class="r num hide-m">${mshort(d.amount)}</td><td class="r num"><b>${mshort(d.com)}</b></td><td class="hide-m">${ava(d.agent, 's')} ${esc(first(agent(d.agent).name))}</td><td class="r hide-m mut">${ago(d.stageAt)}</td></tr>`; }).join('')}</tbody></table></div></div>`;
    }
    $('#main').innerHTML = `
<div class="ph"><div><h1>Сделки</h1><p>В работе ${act.length} ${pl(act.length, 'сделка', 'сделки', 'сделок')} · комиссия в воронке ${mshort(sum(act, 'com'))} · ожидаемая ${mshort(exp)}</p></div><span class="sp"></span>
<div class="seg"><button data-kb="board" class="${S.kb === 'board' ? 'on' : ''}">${ic('board')}<span class="hide-m">Канбан</span></button><button data-kb="list" class="${S.kb === 'list' ? 'on' : ''}">${ic('list')}<span class="hide-m">Список</span></button></div>
<button class="btn pr" id="newDeal">${ic('plus')}Сделка</button></div>
${agentChips()}
${S.kb === 'board' ? `<p class="mut hide-m" style="margin:-4px 0 12px;font-size:12.5px">Перетаскивайте карточки между этапами. Нажмите на карточку — откроется история клиента, задачи и комиссия.${lostM.length ? ` · <button class="lnk" id="lostL" style="color:var(--pr-t);font-weight:600">Отказы в этом месяце: ${lostM.length}</button>` : ''}</p>` : ''}
${body}`;
    $$('[data-kb]').forEach((b) => b.addEventListener('click', () => { S.kb = b.dataset.kb; render(); }));
    $$('[data-af]').forEach((b) => b.addEventListener('click', () => { S.af = b.dataset.af; render(); }));
    $('#newDeal').addEventListener('click', () => dealForm());
    const ll = $('#lostL'); if (ll) ll.addEventListener('click', () => lostList(lostM));
    $$('[data-kl]').forEach((b) => b.addEventListener('click', () => { S.kb = 'list'; render(); }));
    bindCommon();
    // drag & drop
    let dragId = null;
    $$('.dc').forEach((c) => {
      c.addEventListener('dragstart', (e) => { dragId = c.dataset.deal; c.classList.add('drag'); try { e.dataTransfer.setData('text/plain', dragId); e.dataTransfer.effectAllowed = 'move'; } catch (er) {} });
      c.addEventListener('dragend', () => { c.classList.remove('drag'); $$('.kc').forEach((k) => k.classList.remove('over')); });
    });
    $$('.kc').forEach((k) => {
      k.addEventListener('dragover', (e) => { e.preventDefault(); k.classList.add('over'); });
      k.addEventListener('dragleave', (e) => { if (!k.contains(e.relatedTarget)) k.classList.remove('over'); });
      k.addEventListener('drop', (e) => { e.preventDefault(); k.classList.remove('over'); const id = dragId || e.dataTransfer.getData('text/plain'); if (id) moveDeal(deal(id), k.dataset.st); dragId = null; });
    });
  }
  function dealCardHtml(d) {
    const c = client(d.client); const days = Math.floor((NOW - d.stageAt) / DAY);
    const stale = isActive(d) && days >= 7;
    return `<div class="dc" draggable="true" data-deal="${d.id}"><div class="dt"><b>${esc(c.name)}</b><span class="cm num">+${mshort(d.com).replace(' ₸', '')}</span></div><div class="do">${esc(dealObj(d))}</div><div class="df">${ava(d.agent, 's')}<span class="num">${mshort(d.amount)}${d.deal === 'rent' ? '/мес' : ''}</span><span class="sp"></span><span class="age${stale ? ' wn' : ''}" ${stale ? 'data-tip="Сделка долго стоит на этапе — пора напомнить клиенту"' : ''}>${d.stage === 'won' ? dshort(d.closedAt) : (stale ? '⚠ ' : '') + (days ? days + ' дн.' : 'сегодня')}</span></div></div>`;
  }
  function stageBadge(d) {
    if (d.stage === 'won') return '<span class="bd ok">' + ic('check') + 'Закрыта</span>';
    if (d.stage === 'lost') return '<span class="bd cr">Отказ</span>';
    return '<span class="bd ' + (STI[d.stage] >= 3 ? 'pr' : '') + '">' + esc(stName(d.stage)) + '</span>';
  }
  function moveDeal(d, st, quiet) {
    if (!d || d.stage === st) return;
    const prev = d.stage;
    d.stage = st; d.stageAt = Date.now();
    if (st === 'won') { d.closedAt = Date.now(); d.hist.push({ ts: Date.now(), k: 'deal', t: 'Сделка закрыта. Комиссия ' + money(d.com), who: d.agent }); const c = client(d.client); if (c) { c.status = 'done'; c.last = Date.now(); c.hist.push({ ts: Date.now(), k: 'deal', t: 'Сделка закрыта', who: d.agent }); } const o = obj(d.obj); if (o) o.status = 'sold'; D.tasks.filter((t) => t.deal === d.id).forEach((t) => { t.done = true; }); }
    else if (st === 'lost') { d.closedAt = Date.now(); }
    else { delete d.closedAt; d.hist.push({ ts: Date.now(), k: 'note', t: 'Этап: ' + stName(prev) + ' → ' + stName(st), who: d.agent }); const c = client(d.client); if (c && c.status !== 'active') c.status = 'active'; const o = obj(d.obj); if (o) o.status = ['deposit', 'docs'].includes(st) ? 'deposit' : 'active'; }
    if (!quiet) toast(st === 'won' ? '🎉 Сделка закрыта! +' + money(d.com) + ' в выручку' : st === 'lost' ? 'Сделка перенесена в отказы' : 'Этап: ' + stName(st));
    render();
  }
  function lostList(list) {
    const m = modal({ title: 'Отказы в этом месяце', sub: 'Причины помогают понять, где теряются клиенты', body: `<div class="mini">${list.map((d) => `<div class="mi ck" data-deal="${d.id}"><span class="sp"><b>${esc(client(d.client).name)}</b><small>${esc(d.reason || '')} · ${esc(dday(d.closedAt))}</small></span>${ava(d.agent, 's')}</div>`).join('')}</div>` });
    $$('[data-deal]', m).forEach((r) => r.addEventListener('click', () => { m.close(); dealCard(r.dataset.deal); }));
  }

  function dealCard(id) {
    const d = deal(id); if (!d) return; const c = client(d.client); const o = obj(d.obj);
    const tasks = D.tasks.filter((t) => t.deal === d.id).sort((x, y) => x.due - y.due);
    const prob = d.stage === 'lost' ? 0 : ST[STI[d.stage]] ? ST[STI[d.stage]].p : 0;
    const m = modal({
      wide: true,
      title: esc(c.name),
      sub: (d.deal === 'rent' ? 'Аренда' : 'Покупка') + ' · ' + esc(c.src) + ' · создана ' + esc(dday(d.created)),
      body: `
<div class="sec"><div class="steps">${ST.map((s, i) => `<button data-mv="${s.k}" class="${d.stage === s.k ? 'on' : (STI[d.stage] > i ? 'past' : '')}">${esc(s.n)}</button>`).join('')}</div>${d.stage === 'lost' ? `<div class="alert" style="margin:10px 0 0">Отказ: ${esc(d.reason || '')}</div>` : ''}</div>
<div class="sec"><div class="acts"><a class="btn sm" href="${esc(telLink(c.phone))}">${ic('phone')}${esc(c.phone)}</a><a class="btn sm" href="${esc(waLink(c.phone, 'Здравствуйте, ' + first(c.name) + '!'))}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a><button class="btn sm" data-client="${c.id}">${ic('user')}Карточка клиента</button>${o ? `<button class="btn sm" data-obj="${o.id}">${ic('building')}Объект</button>` : ''}</div></div>
<div class="sec"><h4>Сделка</h4><div class="fg">
  <div class="fl"><label>Объект / запрос</label><select class="inp" id="dObj"><option value="">${esc(d.otitle || 'Подбирается')}</option>${D.objects.filter((x) => x.status !== 'sold' || x.id === d.obj).map((x) => `<option value="${x.id}" ${x.id === d.obj ? 'selected' : ''}>${esc(objTitle(x) + ' · ' + x.district + ' · ' + mshort(x.price))}</option>`).join('')}</select></div>
  <div class="fl"><label>Риелтор</label><select class="inp" id="dAg" ${boss() ? '' : 'disabled'}>${D.team.map((x) => `<option value="${x.id}" ${x.id === d.agent ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
  <div class="fl"><label>Сумма сделки, ₸</label><input class="inp num" id="dAm" inputmode="numeric" value="${nf(d.amount)}"></div>
  <div class="fl"><label>Комиссия агентства, ₸</label><input class="inp num" id="dCom" inputmode="numeric" value="${nf(d.com)}"><small>${d.deal === 'rent' ? '50% месячной аренды' : D.set.pct + '% от суммы, минимум ' + mshort(D.set.min)} · риелтору ${D.set.split}% = ${mshort(d.com * D.set.split / 100)}</small></div>
</div>
<div class="kv" style="margin-top:14px"><div><small>Вероятность</small><b>${Math.round(prob * 100)}%</b></div><div><small>Ожидаемая комиссия</small><b class="num">${money(d.com * prob)}</b></div><div><small>На этапе</small><b>${esc(ago(d.stageAt))}</b></div><div><small>Запрос клиента</small><b>${esc(reqText(c))}</b></div></div></div>
<div class="sec"><h4>Задачи<span class="sp"></span><button class="btn sm gh" id="dTask">${ic('plus')}Задача</button></h4><div class="tl">${tasks.length ? tasks.map(taskRow).join('') : '<div class="mut" style="font-size:13px">Задач нет. Добавьте следующий шаг, чтобы не забыть клиента.</div>'}</div></div>
<div class="sec"><h4>История</h4><div class="addh"><input class="inp" id="dNote" placeholder="Комментарий: о чём договорились…"><button class="btn pr" id="dAdd">${ic('send')}</button></div><div class="hist">${histHtml(d.hist)}</div></div>`,
      foot: `${isActive(d) ? `<button class="btn dg gh" id="dLost">Отказ</button>` : d.stage === 'lost' ? `<button class="btn gh" data-mv2="lead">Вернуть в работу</button>` : ''}<span class="sp"></span>${isActive(d) && d.stage !== 'docs' ? `<button class="btn" data-next>Следующий этап ${ic('arrow')}</button>` : ''}${isActive(d) ? `<button class="btn ok" data-mv2="won">${ic('check')}Сделка закрыта</button>` : ''}`,
    });
    const re = () => { m.close(); render(); dealCard(id); };
    $$('[data-mv]', m).forEach((b) => b.addEventListener('click', () => { moveDeal(d, b.dataset.mv); re(); }));
    $$('[data-mv2]', m).forEach((b) => b.addEventListener('click', () => { moveDeal(d, b.dataset.mv2); re(); }));
    const nx = $('[data-next]', m); if (nx) nx.addEventListener('click', () => { moveDeal(d, ST[STI[d.stage] + 1].k); re(); });
    $('#dObj', m).addEventListener('change', (e) => { const v = e.target.value; d.obj = v || null; const x = obj(v); if (x) { d.amount = x.price; d.com = calcCom(d.deal, x.price); d.hist.push({ ts: Date.now(), k: 'note', t: 'Выбран объект: ' + objTitle(x), who: d.agent }); } re(); });
    $('#dAg', m).addEventListener('change', (e) => { d.agent = e.target.value; c.agent = d.agent; d.hist.push({ ts: Date.now(), k: 'note', t: 'Передана риелтору: ' + agent(d.agent).name, who: d.agent }); toast('Сделка передана: ' + agent(d.agent).name); re(); });
    $('#dAm', m).addEventListener('change', (e) => { const v = +e.target.value.replace(/\D/g, ''); if (v) { d.amount = v; d.com = calcCom(d.deal, v); } re(); });
    $('#dCom', m).addEventListener('change', (e) => { const v = +e.target.value.replace(/\D/g, ''); if (v >= 0) d.com = v; re(); });
    const add = () => { const v = $('#dNote', m).value.trim(); if (!v) return; d.hist.push({ ts: Date.now(), k: 'note', t: v, who: d.agent }); c.hist.push({ ts: Date.now(), k: 'note', t: v, who: d.agent }); c.last = Date.now(); re(); };
    $('#dAdd', m).addEventListener('click', add); $('#dNote', m).addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });
    $('#dTask', m).addEventListener('click', () => { m.close(); taskForm({ deal: d.id, client: c.id, agent: d.agent }, () => dealCard(id)); });
    const lb = $('#dLost', m); if (lb) lb.addEventListener('click', () => { m.close(); lostForm(d, () => dealCard(id)); });
    bindCommon(m, true);
  }
  function calcCom(type, amount) { return type === 'rent' ? round(amount * 0.5, 1000) : Math.max(D.set.min, round(amount * D.set.pct / 100, 5000)); }
  function histHtml(h) {
    return (h || []).slice().sort((x, y) => y.ts - x.ts).map((e) => { const k = HK[e.k] || HK.note; return `<div class="he"><span class="dot">${ic(k[0])}</span><div>${esc(e.t)}<small>${esc(ddt(e.ts))} · ${esc(agent(e.who).name)}</small></div></div>`; }).join('') || '<div class="mut">Пока пусто</div>';
  }
  function lostForm(d, back) {
    const m = modal({ title: 'Причина отказа', body: `<div class="mini">${LOST_R.map((r) => `<div class="mi ck" data-r="${esc(r)}">${esc(r)}</div>`).join('')}</div>`, foot: `<button class="btn" data-x>Отмена</button>` });
    $$('[data-r]', m).forEach((b) => b.addEventListener('click', () => { d.reason = b.dataset.r; d.hist.push({ ts: Date.now(), k: 'note', t: 'Отказ: ' + d.reason, who: d.agent }); const c = client(d.client); if (c) c.status = 'lost'; m.close(); moveDeal(d, 'lost'); if (back) back(); }));
  }

  /* ---------- CLIENTS ---------- */
  function vClients() {
    let list = scope(D.clients);
    const cnt = (t) => t === 'all' ? list.length : list.filter((c) => c.type === t).length;
    if (S.ct !== 'all') list = list.filter((c) => c.type === S.ct);
    if (S.cq) { const q = S.cq.toLowerCase(), qd = q.replace(/\D/g, ''); list = list.filter((c) => c.name.toLowerCase().includes(q) || (qd.length >= 3 && c.phone.replace(/\D/g, '').includes(qd))); }
    const ord = { active: 0, pause: 1, done: 2, lost: 3 };
    list.sort((a, b) => ord[a.status] - ord[b.status] || (b.last || b.created) - (a.last || a.created));
    const shown = list.slice(0, 80);
    $('#main').innerHTML = `
<div class="ph"><div><h1>Клиенты</h1><p>${scope(D.clients).length} в базе · ${scope(D.clients).filter((c) => c.status === 'active').length} в работе · вся история общения в одном месте</p></div><span class="sp"></span><button class="btn pr" id="newC">${ic('plus')}Клиент</button></div>
<div class="chips">${[['all', 'Все'], ['buy', 'Покупатели'], ['sell', 'Продавцы'], ['rent', 'Арендаторы'], ['landlord', 'Арендодатели']].map(([k, l]) => `<button class="chip${S.ct === k ? ' on' : ''}" data-ct="${k}">${l} <small>${cnt(k)}</small></button>`).join('')}</div>
<div class="card" style="padding:0"><div style="padding:12px 14px;border-bottom:1px solid var(--line)"><input class="inp" id="cq" placeholder="Поиск по имени или телефону" value="${esc(S.cq)}"></div>
<div class="tbl" style="margin:0"><table><thead><tr><th>Клиент</th><th>Тип</th><th class="hide-m">Запрос</th><th class="hide-m">Источник</th><th class="hide-m">Риелтор</th><th class="hide-m">Контакт</th><th class="r">Статус</th></tr></thead><tbody>${shown.map((c) => `<tr class="ck crow" data-client="${c.id}"><td><span class="who"><span><b>${esc(c.name)}</b><small>${esc(c.phone)}</small></span></span></td><td><span class="bd">${CT[c.type]}</span></td><td class="hide-m req">${esc(reqText(c))}</td><td class="hide-m ink2">${esc(c.src)}</td><td class="hide-m">${ava(c.agent, 's')}</td><td class="hide-m mut">${esc(dday(c.last || c.created))}</td><td class="r"><span class="bd ${CS[c.status][1]}">${CS[c.status][0]}</span></td></tr>`).join('') || `<tr><td colspan="7" class="empty">Никого не нашли</td></tr>`}</tbody></table></div>${list.length > shown.length ? `<div class="empty" style="padding:12px">Показаны первые ${shown.length} из ${list.length}</div>` : ''}</div>`;
    $$('[data-ct]').forEach((b) => b.addEventListener('click', () => { S.ct = b.dataset.ct; render(); }));
    const q = $('#cq'); q.addEventListener('input', () => { S.cq = q.value; clearTimeout(q._t); q._t = setTimeout(() => { render(); const n = $('#cq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); });
    $('#newC').addEventListener('click', () => clientForm());
    bindCommon();
  }
  function matchObjs(c) {
    const r = c.req || {}; const deal = c.type === 'rent' ? 'rent' : 'sale';
    return D.objects.filter((o) => o.status === 'active' && o.deal === deal && o.kind === 'flat' && Math.abs((o.rooms || 0) - r.rooms) <= (deal === 'rent' ? 0 : 1) && o.price <= r.budget * 1.08).sort((a, b) => (a.district === r.district ? -1 : 0) - (b.district === r.district ? -1 : 0) || Math.abs(a.rooms - r.rooms) - Math.abs(b.rooms - r.rooms)).slice(0, 4);
  }
  function clientCard(id) {
    const c = client(id); if (!c) return;
    const deals = D.deals.filter((d) => d.client === c.id);
    const o = obj(c.obj);
    const mt = (c.type === 'buy' || c.type === 'rent') && c.status !== 'done' ? matchObjs(c) : [];
    const m = modal({
      wide: true, title: esc(c.name), sub: CT[c.type] + ' · ' + esc(c.src) + ' · в базе с ' + esc(dday(c.created)),
      body: `
<div class="sec"><div class="acts"><a class="btn sm" href="${esc(telLink(c.phone))}">${ic('phone')}${esc(c.phone)}</a><a class="btn sm" href="${esc(waLink(c.phone, 'Здравствуйте, ' + first(c.name) + '!'))}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a><span class="bd ${CS[c.status][1]}" style="align-self:center">${CS[c.status][0]}</span></div></div>
<div class="sec"><h4>${c.type === 'sell' || c.type === 'landlord' ? 'Объект клиента' : 'Что ищет'}</h4>${o ? `<div class="mi ck" data-obj="${o.id}">${ic('building')}<span class="sp"><b>${esc(objTitle(o))}</b><small>${esc(o.addr)} · ${esc(o.district)}</small></span><b class="num">${mshort(o.price)}</b></div>` : `<div class="kv"><div><small>Комнат</small><b>${c.req ? c.req.rooms : '—'}</b></div><div><small>Бюджет</small><b class="num">${c.req ? money(c.req.budget) + (c.type === 'rent' ? '/мес' : '') : '—'}</b></div><div><small>Район</small><b>${esc(c.req ? c.req.district : '—')}</b></div><div><small>Риелтор</small><b>${esc(agent(c.agent).name)}</b></div></div>`}${c.note ? `<p class="ink2" style="margin:10px 0 0">📝 ${esc(c.note)}</p>` : ''}</div>
${mt.length ? `<div class="sec"><h4>Подходящие объекты из базы<span class="sp"></span><small style="text-transform:none;letter-spacing:0;font-weight:500">CRM подбирает сама</small></h4><div class="mini">${mt.map((x) => `<div class="mi">${ic('building')}<span class="sp ck" data-obj="${x.id}" style="cursor:pointer"><b>${esc(objTitle(x))}</b><small>${esc(x.district)} · ${esc(x.addr)}</small></span><b class="num">${mshort(x.price)}</b><button class="btn sm" data-offer="${x.id}">${ic('send')}<span class="hide-m">Отправить</span></button></div>`).join('')}</div></div>` : ''}
<div class="sec"><h4>Сделки<span class="sp"></span>${c.type === 'buy' || c.type === 'rent' ? `<button class="btn sm gh" id="cDeal">${ic('plus')}Сделка</button>` : ''}</h4>${deals.length ? `<div class="mini">${deals.map((d) => `<div class="mi ck" data-deal="${d.id}">${ic('board')}<span class="sp"><b>${esc(dealObj(d))}</b><small>${esc(dday(d.created))} · ${esc(agent(d.agent).name)}</small></span>${stageBadge(d)}<b class="num">${mshort(d.com)}</b></div>`).join('')}</div>` : '<div class="mut" style="font-size:13px">Сделок пока нет</div>'}</div>
<div class="sec"><h4>История общения</h4><div class="addh"><select class="inp" id="cK" style="width:auto;flex:none"><option value="call">Звонок</option><option value="wa">WhatsApp</option><option value="show">Показ</option><option value="note">Заметка</option></select><input class="inp" id="cNote" placeholder="Что обсудили…"><button class="btn pr" id="cAdd">${ic('send')}</button></div><div class="hist">${histHtml(c.hist)}</div></div>`,
      foot: `<button class="btn gh" id="cTask">${ic('tasks')}Напомнить</button><span class="sp"></span>${boss() ? `<select class="inp" id="cAg" style="width:auto">${D.team.map((x) => `<option value="${x.id}" ${x.id === c.agent ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>` : ''}`,
    });
    const re = () => { m.close(); render(); clientCard(id); };
    const add = () => { const v = $('#cNote', m).value.trim(); if (!v) return; const k = $('#cK', m).value; c.hist.push({ ts: Date.now(), k, t: HK[k][1] + ': ' + v, who: c.agent }); c.last = Date.now(); const ad = deals.find(isActive); if (ad) ad.hist.push({ ts: Date.now(), k, t: HK[k][1] + ': ' + v, who: c.agent }); re(); };
    $('#cAdd', m).addEventListener('click', add); $('#cNote', m).addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });
    $$('[data-offer]', m).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const x = obj(b.dataset.offer); c.hist.push({ ts: Date.now(), k: 'wa', t: 'Отправлен вариант: ' + objTitle(x) + ', ' + mshort(x.price), who: c.agent }); c.last = Date.now(); toast('Вариант отправлен клиенту в WhatsApp'); re(); }));
    const cd = $('#cDeal', m); if (cd) cd.addEventListener('click', () => { m.close(); dealForm({ client: c.id }); });
    $('#cTask', m).addEventListener('click', () => { m.close(); taskForm({ client: c.id, agent: c.agent, deal: (deals.find(isActive) || {}).id }, () => clientCard(id)); });
    const ag = $('#cAg', m); if (ag) ag.addEventListener('change', () => { c.agent = ag.value; deals.filter(isActive).forEach((d) => { d.agent = c.agent; }); toast('Клиент передан: ' + agent(c.agent).name); re(); });
    bindCommon(m, true);
  }

  /* ---------- OBJECTS ---------- */
  function photo(o, cls) { return o.photo ? `<img src="${esc(o.photo)}" alt="" loading="lazy">` : ic(o.kind === 'house' ? 'home' : o.kind === 'land' ? 'pin' : 'building', cls); }
  const OST = { active: ['В продаже', ''], deposit: ['Задаток', 'wn'], sold: ['Продано', 'ok'] };
  function ostat(o) { const s = o.status === 'active' && o.deal === 'rent' ? ['Сдаётся', ''] : OST[o.status]; return `<span class="bd ${s[1]}">${s[0]}</span>`; }
  function buyersFor(o) { return D.clients.filter((c) => c.status === 'active' && ((o.deal === 'rent' && c.type === 'rent') || (o.deal === 'sale' && c.type === 'buy')) && c.req && o.kind === 'flat' && Math.abs(c.req.rooms - o.rooms) <= (o.deal === 'rent' ? 0 : 1) && c.req.budget >= o.price * 0.93); }
  function vObjects() {
    let list = scope(D.objects);
    const f = { all: () => true, sale: (o) => o.deal === 'sale' && o.status === 'active', rent: (o) => o.deal === 'rent' && o.status === 'active', deposit: (o) => o.status === 'deposit', sold: (o) => o.status === 'sold' };
    const cnt = (k) => list.filter(f[k]).length;
    const shown = list.filter(f[S.of]).sort((a, b) => (b.photo ? 1 : 0) - (a.photo ? 1 : 0) || (b.real ? 1 : 0) - (a.real ? 1 : 0) || (a.status === 'sold') - (b.status === 'sold') || b.created - a.created);
    $('#main').innerHTML = `
<div class="ph"><div><h1>Объекты</h1><p>${list.filter((o) => o.status !== 'sold').length} в работе · объекты сразу появляются на сайте агентства</p></div><span class="sp"></span><button class="btn pr" id="newO">${ic('plus')}Объект</button></div>
<div class="chips">${[['all', 'Все'], ['sale', 'Продажа'], ['rent', 'Аренда'], ['deposit', 'Задаток'], ['sold', 'Продано']].map(([k, l]) => `<button class="chip${S.of === k ? ' on' : ''}" data-of="${k}">${l} <small>${cnt(k)}</small></button>`).join('')}</div>
<div class="og">${shown.map((o) => { const sh = D.tasks.filter((t) => t.obj === o.id && t.type === 'show').length + (o.real ? 3 : (o.views % 5)); const by = buyersFor(o).length; return `<div class="oc" data-obj="${o.id}"><div class="oph">${photo(o)}${ostat(o)}${o.excl ? '<span class="bd ex">Эксклюзив</span>' : ''}</div><div class="ob"><div class="op num">${money(o.price)}${o.deal === 'rent' ? '<span class="mut" style="font-size:13px;font-weight:500">/мес</span>' : ''}</div><div class="ot">${esc(objTitle(o))}${o.complex ? ', ЖК «' + esc(o.complex) + '»' : ''}</div><div class="oa">${esc(o.district)} · ${esc(o.addr)}</div><div class="of"><span data-tip="Просмотры на сайте">${ic('eye')}${o.views}</span><span data-tip="Показы">${ic('key')}${sh}</span>${by ? `<span data-tip="Подходящих покупателей в базе" style="color:var(--good);font-weight:600">${ic('users')}${by}</span>` : ''}<span class="sp"></span>${ava(o.agent, 's')}</div></div></div>`; }).join('') || '<div class="empty">Нет объектов</div>'}</div>`;
    $$('[data-of]').forEach((b) => b.addEventListener('click', () => { S.of = b.dataset.of; render(); }));
    $('#newO').addEventListener('click', () => objForm());
    bindCommon();
  }
  function objCard(id) {
    const o = obj(id); if (!o) return; const ow = client(o.owner);
    const by = buyersFor(o);
    const shows = D.tasks.filter((t) => t.obj === o.id && t.type === 'show');
    const ppm = o.area ? Math.round(o.price / o.area) : 0;
    const m = modal({
      wide: true, title: esc(objTitle(o)) + (o.complex ? ', ЖК «' + esc(o.complex) + '»' : ''), sub: esc(o.district + ' · ' + o.addr),
      body: `<div class="ophoto">${photo(o)}</div>
<div class="kv"><div><small>Цена</small><b class="num">${money(o.price)}${o.deal === 'rent' ? '/мес' : ''}</b></div>${ppm && o.deal === 'sale' ? `<div><small>За м²</small><b class="num">${money(ppm)}</b></div>` : ''}${o.floor ? `<div><small>Этаж</small><b>${o.floor} из ${o.floors}</b></div>` : ''}<div><small>Комиссия агентства</small><b class="num">${money(calcCom(o.deal, o.price))}</b></div><div><small>Ответственный</small><b>${esc(agent(o.agent).name)}</b></div><div><small>Статус</small><b>${ostat(o)} ${o.excl ? '<span class="bd pr">Эксклюзив</span>' : ''}</b></div></div>
<div class="sec"><h4>Статистика</h4><div class="st" style="margin:0"><div><b class="num">${o.views}</b><small>просмотров на сайте</small></div><div><b class="num">${shows.length + (o.real ? 3 : o.views % 5)}</b><small>показов</small></div><div><b class="num">${by.length}</b><small>подходят покупателям</small></div></div></div>
${ow ? `<div class="sec"><h4>Собственник</h4><div class="mi">${ic('user')}<span class="sp ck" data-client="${ow.id}" style="cursor:pointer"><b>${esc(ow.name)}</b><small>${esc(ow.phone)}</small></span><a class="btn sm" href="${esc(telLink(ow.phone))}">${ic('phone')}</a><a class="btn sm" href="${esc(waLink(ow.phone))}" target="_blank" rel="noopener">${ic('wa')}</a></div></div>` : ''}
${by.length ? `<div class="sec"><h4>Подходящие покупатели из базы</h4><div class="mini">${by.slice(0, 5).map((c) => `<div class="mi"><span class="sp ck" data-client="${c.id}" style="cursor:pointer"><b>${esc(c.name)}</b><small>${esc(reqText(c))}</small></span><button class="btn sm" data-offer="${c.id}">${ic('send')}<span class="hide-m">Предложить</span></button></div>`).join('')}</div></div>` : ''}
${o.descr ? `<div class="sec"><h4>Описание</h4><p class="ink2" style="margin:0">${esc(o.descr)}</p></div>` : ''}`,
      foot: `<select class="inp" id="oSt" style="width:auto"><option value="active" ${o.status === 'active' ? 'selected' : ''}>${o.deal === 'rent' ? 'Сдаётся' : 'В продаже'}</option><option value="deposit" ${o.status === 'deposit' ? 'selected' : ''}>Задаток</option><option value="sold" ${o.status === 'sold' ? 'selected' : ''}>${o.deal === 'rent' ? 'Сдано' : 'Продано'}</option></select><span class="sp"></span>${o.real ? `<a class="btn" href="${esc(C.site || '../')}" target="_blank" rel="noopener">${ic('globe')}На сайте</a>` : ''}`,
    });
    $('#oSt', m).addEventListener('change', (e) => { o.status = e.target.value; toast(o.status === 'sold' ? 'Объект снят с сайта и отмечен проданным' : 'Статус обновлён — на сайте тоже'); m.close(); render(); objCard(id); });
    $$('[data-offer]', m).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const c = client(b.dataset.offer); c.hist.push({ ts: Date.now(), k: 'wa', t: 'Отправлен вариант: ' + objTitle(o) + ', ' + mshort(o.price), who: c.agent }); c.last = Date.now(); toast('Отправлено: ' + c.name); }));
    bindCommon(m, true);
  }

  /* ---------- TASKS ---------- */
  function vTasks() {
    const all = scope(D.tasks);
    const tabs = {
      late: all.filter((t) => !t.done && t.due < NOW),
      today: all.filter((t) => sod(t.due) === TODAY && (t.done || t.due >= NOW)),
      tom: all.filter((t) => !t.done && sod(t.due) === TODAY + DAY),
      week: all.filter((t) => !t.done && t.due >= TODAY + DAY && t.due < TODAY + 8 * DAY),
      done: all.filter((t) => t.done),
    };
    const L = [['late', 'Просрочено'], ['today', 'Сегодня'], ['tom', 'Завтра'], ['week', 'Неделя'], ['done', 'Выполнено']];
    if (S.tt === 'late' && !tabs.late.length) S.tt = 'today';
    const list = tabs[S.tt].sort((a, b) => S.tt === 'done' ? b.due - a.due : a.due - b.due);
    const groups = {}; list.forEach((t) => { const k = dday(t.due); (groups[k] = groups[k] || []).push(t); });
    const shows = all.filter((t) => t.type === 'show' && sod(t.due) === TODAY).length;
    $('#main').innerHTML = `
<div class="ph"><div><h1>Задачи и показы</h1><p>Сегодня ${tabs.today.length} ${pl(tabs.today.length, 'задача', 'задачи', 'задач')}, из них ${shows} ${pl(shows, 'показ', 'показа', 'показов')} · CRM напоминает, чтобы ни один клиент не потерялся</p></div><span class="sp"></span><button class="btn pr" id="newT">${ic('plus')}Задача</button></div>
${agentChips()}
<div class="chips">${L.map(([k, l]) => (k === 'late' && !tabs.late.length) ? '' : `<button class="chip${S.tt === k ? ' on' : ''}" data-tt="${k}" ${k === 'late' ? 'style="color:var(--crit)"' : ''}>${l} <small>${tabs[k].length}</small></button>`).join('')}</div>
<div class="card">${Object.keys(groups).length ? Object.keys(groups).map((g) => `${S.tt === 'week' || S.tt === 'done' || S.tt === 'late' ? `<div class="tday">${esc(g)}</div>` : ''}<div class="tl">${groups[g].filter((t) => !boss() || S.af === 'all' || t.agent === S.af).map(taskRow).join('')}</div>`).join('') : '<div class="empty">Здесь пусто 👌</div>'}</div>`;
    $$('[data-tt]').forEach((b) => b.addEventListener('click', () => { S.tt = b.dataset.tt; render(); }));
    $$('[data-af]').forEach((b) => b.addEventListener('click', () => { S.af = b.dataset.af; render(); }));
    $('#newT').addEventListener('click', () => taskForm());
    bindCommon();
  }

  /* ---------- FINANCE ---------- */
  function vFinance() {
    const [a, b] = monthRange(S.fm);
    const dt = new Date(a);
    const won = wonIn(a, b, D.deals);
    const rev = sum(won, 'com');
    const pay = rev * D.set.split / 100;
    const ex = D.exp.filter((e) => e.date >= a && e.date < b);
    const exs = sum(ex, 'amount');
    const profit = rev - pay - exs;
    const marg = rev ? Math.round(profit / rev * 100) : 0;
    const six = []; for (let m = 5; m >= 0; m--) { const [x, y] = monthRange(m); const r = sum(wonIn(x, y, D.deals), 'com'); const e = sum(D.exp.filter((q) => q.date >= x && q.date < y), 'amount') + r * D.set.split / 100; const d = new Date(x); six.push({ a: r, b: e, l: MS[d.getMonth()], on: m === S.fm, tip: `<b>${MN[d.getMonth()]}</b>Выручка ${money(r)}<br>Расходы ${money(e)}<br>Прибыль ${money(r - e)}` }); }
    const cats = EXP_C.map((c) => ({ c, v: sum(ex.filter((e) => e.cat === c), 'amount') })).filter((x) => x.v);
    // ad ROI, 90 days
    const from = NOW - 90 * DAY;
    const roi = SRC_N.map((s) => {
      const ds = D.deals.filter((d) => d.created >= from && (client(d.client) || {}).src === s);
      const w = D.deals.filter((d) => d.stage === 'won' && d.closedAt >= from && (client(d.client) || {}).src === s);
      const cost = SRC_EXP[s] ? sum(D.exp.filter((e) => e.cat === SRC_EXP[s] && e.date >= from), 'amount') : 0;
      const r = sum(w, 'com');
      return { s, n: ds.length, w: w.length, r, cost, cpl: cost && ds.length ? cost / ds.length : 0, roi: cost ? Math.round(r / cost * 10) / 10 : null };
    }).filter((x) => x.n || x.w).sort((x, y) => y.r - x.r);
    $('#main').innerHTML = `
<div class="ph"><div><h1>Финансы</h1><p>Выручка, выплаты риелторам, расходы и чистая прибыль агентства</p></div><span class="sp"></span><button class="btn" id="newE">${ic('plus')}Расход</button></div>
<div class="chips">${[5, 4, 3, 2, 1, 0].map((m) => { const d = new Date(monthRange(m)[0]); return `<button class="chip${S.fm === m ? ' on' : ''}" data-fm="${m}">${MN[d.getMonth()]}</button>`; }).join('')}</div>
<div class="kpis">
  <div class="kpi hero"><div class="l">${ic('trend')}Выручка · ${MN[dt.getMonth()].toLowerCase()}</div><div class="v num">${money(rev)}</div><div class="s">${won.length} ${pl(won.length, 'сделка', 'сделки', 'сделок')} · комиссии агентства</div></div>
  <div class="kpi"><div class="l">${ic('team')}Выплаты риелторам</div><div class="v num">${money(pay)}</div><div class="s">${D.set.split}% от комиссии по каждой сделке</div></div>
  <div class="kpi"><div class="l">${ic('wallet')}Расходы офиса</div><div class="v num">${money(exs)}</div><div class="s">аренда, реклама, зарплата, прочее</div></div>
  <div class="kpi"><div class="l">${ic('money')}Чистая прибыль</div><div class="v num" style="color:${profit >= 0 ? 'var(--good)' : 'var(--crit)'}">${money(profit)}</div><div class="s">Рентабельность ${marg}%</div></div>
</div>
<div class="g g2">
  <div class="card"><div class="ch"><h3>Выручка и расходы</h3><span class="sp"></span><div class="leg"><span><i style="background:var(--s1)"></i>Выручка</span><span><i style="background:var(--s2)"></i>Расходы с выплатами</span></div></div>${groupChart(six)}
    <div class="tbl" style="margin:14px -18px -18px"><table><thead><tr><th>Месяц</th>${six.map((x) => `<th class="r">${x.l}</th>`).join('')}</tr></thead><tbody><tr><td>Прибыль</td>${six.map((x) => `<td class="r num" style="color:${x.a - x.b >= 0 ? 'var(--good)' : 'var(--crit)'};font-weight:600">${mshort(x.a - x.b).replace(' ₸', '')}</td>`).join('')}</tr></tbody></table></div></div>
  <div class="card"><div class="ch"><h3>Расходы · ${MN[dt.getMonth()].toLowerCase()}</h3><span class="sp"></span><small class="num">${money(exs)}</small></div><div class="hb">${cats.sort((x, y) => y.v - x.v).map((x) => `<div class="hbr" style="grid-template-columns:150px minmax(0,1fr) 86px"><span>${esc(x.c)}</span><span class="ft"><i style="width:${(x.v / Math.max(1, ...cats.map((q) => q.v))) * 100}%;background:var(--s2)"></i></span><b class="num">${mshort(x.v)}</b></div>`).join('') || '<div class="empty">Расходов нет</div>'}</div></div>
</div>
<div class="card mt"><div class="ch"><h3>Окупаемость рекламы</h3><span class="sp"></span><small>за 90 дней</small></div>
<div class="tbl"><table><thead><tr><th>Источник</th><th class="r">Заявок</th><th class="r">Сделок</th><th class="r">Выручка</th><th class="r hide-m">Расход</th><th class="r hide-m">Цена заявки</th><th class="r">Окупаемость</th></tr></thead><tbody>${roi.map((x) => `<tr><td><b>${esc(x.s)}</b></td><td class="r num">${x.n}</td><td class="r num">${x.w}</td><td class="r num">${mshort(x.r)}</td><td class="r num hide-m">${x.cost ? mshort(x.cost) : '<span class="mut">бесплатно</span>'}</td><td class="r num hide-m">${x.cpl ? mshort(x.cpl) : '—'}</td><td class="r">${x.roi == null ? '<span class="mut">—</span>' : `<span class="bd ${x.roi >= 3 ? 'ok' : x.roi >= 1 ? 'wn' : 'cr'}">×${String(x.roi).replace('.', ',')}</span>`}</td></tr>`).join('')}</tbody></table></div>
<p class="mut" style="font-size:12.5px;margin:12px 0 0">×5 значит: каждый вложенный тенге вернулся пятью тенге комиссии. Сразу видно, какую рекламу усилить, а какую отключить.</p></div>
<div class="card mt"><div class="ch"><h3>Поступления · ${MN[dt.getMonth()].toLowerCase()}</h3><span class="sp"></span><small>${won.length} ${pl(won.length, 'сделка', 'сделки', 'сделок')}</small></div>
<div class="tbl"><table><thead><tr><th>Дата</th><th>Клиент</th><th class="hide-m">Объект</th><th>Риелтор</th><th class="r">Комиссия</th><th class="r hide-m">Риелтору</th><th class="r hide-m">Агентству</th></tr></thead><tbody>${won.sort((x, y) => y.closedAt - x.closedAt).map((d) => `<tr class="ck" data-deal="${d.id}"><td class="mut">${dshort(d.closedAt)}</td><td><b>${esc(client(d.client).name)}</b></td><td class="hide-m ink2">${esc(dealObj(d))}</td><td>${ava(d.agent, 's')} <span class="hide-m">${esc(first(agent(d.agent).name))}</span></td><td class="r num"><b>${money(d.com)}</b></td><td class="r num hide-m">${money(d.com * D.set.split / 100)}</td><td class="r num hide-m">${money(d.com * (100 - D.set.split) / 100)}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">Пока нет закрытых сделок</td></tr>'}</tbody></table></div></div>`;
    $$('[data-fm]').forEach((b) => b.addEventListener('click', () => { S.fm = +b.dataset.fm; render(); }));
    $('#newE').addEventListener('click', () => expForm());
    bindCommon();
  }

  /* ---------- TEAM ---------- */
  function vTeam() {
    const [a, b] = monthRange(0);
    const rows = D.team.map((m) => {
      const ds = D.deals.filter((d) => d.agent === m.id);
      const w = wonIn(a, b, ds); const r = sum(w, 'com');
      const leads = ds.filter((d) => d.created >= NOW - 30 * DAY).length;
      const shows = D.tasks.filter((t) => t.agent === m.id && t.type === 'show').length + ds.filter((d) => d.created >= NOW - 30 * DAY && STI[d.stage] >= 2).length * 2;
      const d90 = ds.filter((d) => d.created >= NOW - 90 * DAY && d.stage !== 'lead');
      const conv = d90.length ? Math.round(d90.filter((d) => d.stage === 'won').length / d90.length * 100) : 0;
      const act = ds.filter(isActive).length;
      const late = D.tasks.filter((t) => t.agent === m.id && !t.done && t.due < NOW).length;
      return { m, w: w.length, r, p: m.plan ? Math.round(r / m.plan * 100) : 0, leads, shows, conv, act, late };
    }).sort((x, y) => y.r - x.r);
    $('#main').innerHTML = `
<div class="ph"><div><h1>Команда</h1><p>План и результаты каждого риелтора · у каждого свой кабинет и свои клиенты</p></div><span class="sp"></span><button class="btn pr" id="newA">${ic('plus')}Сотрудник</button></div>
<div class="tg">${rows.map((x, i) => `<div class="card tc"><div class="tch">${ava(x.m.id, 'l')}<div><b>${esc(x.m.name)}</b><small>${esc(x.m.role || 'Риелтор')}</small></div><span class="rk">#${i + 1}</span></div>
<div style="display:flex;align-items:baseline;gap:8px"><b class="num" style="font-size:20px">${money(x.r)}</b><span class="mut num">из ${mshort(x.m.plan)}</span><span style="margin-left:auto;font-weight:700" class="${x.p >= 100 ? 'up' : ''}">${x.p}%</span></div>
<div class="meter${x.p >= 100 ? ' ok' : ''}"><i style="width:${Math.min(100, x.p)}%"></i></div>
<div class="st"><div><b class="num">${x.leads}</b><small>заявок за 30 дн.</small></div><div><b class="num">${x.shows}</b><small>показов</small></div><div><b class="num">${x.w}</b><small>сделок в месяце</small></div><div><b class="num">${x.conv}%</b><small>конверсия</small></div><div><b class="num">${x.act}</b><small>в работе</small></div><div><b class="num">${mshort(x.r * D.set.split / 100).replace(' ₸', '')}</b><small>к выплате, ₸</small></div></div>
${x.late ? `<div class="alert" style="margin:12px 0 0;padding:8px 12px">${ic('clock')}${x.late} ${pl(x.late, 'просроченная задача', 'просроченные задачи', 'просроченных задач')}</div>` : ''}
<div class="acts" style="margin-top:12px"><button class="btn sm" data-as="${x.m.id}">${ic('eye')}Открыть его кабинет</button>${x.m.phone ? `<a class="btn sm" href="${esc(waLink(x.m.phone))}" target="_blank" rel="noopener">${ic('wa')}</a>` : ''}</div></div>`).join('')}</div>`;
    $$('[data-as]').forEach((b) => b.addEventListener('click', () => { S.who = b.dataset.as; $('#role').value = S.who; S.view = 'home'; render(); toast('Открыт кабинет: ' + agent(S.who).name); }));
    $('#newA').addEventListener('click', teamForm);
  }

  /* ---------- forms ---------- */
  const agentOpts = (sel) => D.team.map((m) => `<option value="${m.id}" ${m.id === sel ? 'selected' : ''}>${esc(m.name)}</option>`).join('');
  const defAgent = () => boss() ? D.team[0].id : S.who;
  function formVals(m) { const o = {}; $$('[name]', m).forEach((i) => { o[i.name] = i.value.trim(); }); return o; }
  function clientForm() {
    const m = modal({
      title: 'Новый клиент', sub: 'Заявка сразу попадёт в воронку, а риелтору — напоминание перезвонить',
      body: `<div class="fg">
<div class="fl full"><label>Имя</label><input class="inp" name="name" placeholder="Например, Асель"></div>
<div class="fl"><label>Телефон</label><input class="inp" name="phone" inputmode="tel" placeholder="+7 7__ ___ __ __"></div>
<div class="fl"><label>Кто это</label><select class="inp" name="type">${Object.keys(CT).map((k) => `<option value="${k}">${CT[k]}</option>`).join('')}</select></div>
<div class="fl"><label>Комнат</label><select class="inp" name="rooms">${[1, 2, 3, 4].map((n) => `<option ${n === 2 ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
<div class="fl"><label>Бюджет, ₸</label><input class="inp" name="budget" inputmode="numeric" placeholder="25 000 000"></div>
<div class="fl"><label>Район</label><select class="inp" name="district">${DIST.map((d) => `<option>${esc(d)}</option>`).join('')}</select></div>
<div class="fl"><label>Откуда узнал</label><select class="inp" name="src">${SRC_N.map((s) => `<option>${esc(s)}</option>`).join('')}</select></div>
<div class="fl full"><label>Риелтор</label><select class="inp" name="agent" ${boss() ? '' : 'disabled'}>${agentOpts(defAgent())}</select></div>
<div class="fl full"><label>Комментарий</label><textarea class="inp" name="note" placeholder="Что важно клиенту"></textarea></div></div>`,
      foot: `<button class="btn" data-x>Отмена</button><button class="btn pr" id="save">Сохранить</button>`,
    });
    $('#save', m).addEventListener('click', () => {
      const v = formVals(m); if (!v.name) { $('[name=name]', m).focus(); return; }
      const ag = boss() ? v.agent : S.who; const ts = Date.now();
      const budget = +String(v.budget).replace(/\D/g, '') || (v.type === 'rent' ? 180000 : 25000000);
      const c = { id: uid('c'), name: v.name, phone: v.phone || '+7 700 000 00 00', type: v.type, src: v.src, agent: ag, created: ts, last: ts, status: 'active', note: v.note, req: { rooms: +v.rooms, budget, district: v.district, deal: v.type === 'rent' ? 'rent' : 'sale' }, hist: [{ ts, k: 'new', t: 'Заявка: ' + v.src + (v.note ? '. ' + v.note : ''), who: ag }] };
      D.clients.push(c);
      if (v.type === 'buy' || v.type === 'rent') {
        const d = { id: uid('d'), client: c.id, obj: null, otitle: v.rooms + '-комн., ' + v.district, deal: v.type === 'rent' ? 'rent' : 'sale', amount: budget, com: calcCom(v.type === 'rent' ? 'rent' : 'sale', budget), agent: ag, stage: 'lead', created: ts, stageAt: ts, hist: [{ ts, k: 'new', t: 'Заявка с ' + v.src, who: ag }] };
        D.deals.push(d);
        D.tasks.push({ id: uid('t'), type: 'call', title: 'Перезвонить новому клиенту', client: c.id, deal: d.id, agent: ag, due: ts + 3600e3, done: false });
      }
      m.close(); render(); toast('Клиент добавлен · ' + agent(ag).name + ' получит напоминание'); clientCard(c.id);
    });
  }
  function dealForm(pre) {
    pre = pre || {};
    const cl = scope(D.clients).filter((c) => (c.type === 'buy' || c.type === 'rent'));
    const m = modal({
      title: 'Новая сделка',
      body: `<div class="fg"><div class="fl full"><label>Клиент</label><select class="inp" name="client">${cl.map((c) => `<option value="${c.id}" ${c.id === pre.client ? 'selected' : ''}>${esc(c.name)} · ${CT[c.type]}</option>`).join('')}</select><small>Нового клиента добавьте через «Добавить → Клиент»</small></div>
<div class="fl full"><label>Объект</label><select class="inp" name="obj"><option value="">Пока подбираем</option>${D.objects.filter((o) => o.status === 'active').map((o) => `<option value="${o.id}">${esc(objTitle(o) + ' · ' + o.district + ' · ' + mshort(o.price))}</option>`).join('')}</select></div>
<div class="fl"><label>Этап</label><select class="inp" name="stage">${ST.slice(0, 5).map((s) => `<option value="${s.k}">${esc(s.n)}</option>`).join('')}</select></div>
<div class="fl"><label>Риелтор</label><select class="inp" name="agent" ${boss() ? '' : 'disabled'}>${agentOpts(defAgent())}</select></div></div>`,
      foot: `<button class="btn" data-x>Отмена</button><button class="btn pr" id="save">Создать</button>`,
    });
    $('#save', m).addEventListener('click', () => {
      const v = formVals(m); const c = client(v.client); if (!c) return; const o = obj(v.obj); const ts = Date.now(); const ag = boss() ? v.agent : S.who;
      const type = o ? o.deal : (c.type === 'rent' ? 'rent' : 'sale'); const amount = o ? o.price : (c.req ? c.req.budget : 20000000);
      const d = { id: uid('d'), client: c.id, obj: o ? o.id : null, otitle: o ? '' : reqText(c), deal: type, amount, com: calcCom(type, amount), agent: ag, stage: v.stage, created: ts, stageAt: ts, hist: [{ ts, k: 'new', t: 'Сделка создана', who: ag }] };
      D.deals.push(d); c.status = 'active'; m.close(); S.view = 'deals'; render(); toast('Сделка создана'); dealCard(d.id);
    });
  }
  function taskForm(pre, back) {
    pre = pre || {};
    const cl = scope(D.clients).filter((c) => c.status === 'active');
    const m = modal({
      title: 'Новая задача',
      body: `<div class="fg"><div class="fl"><label>Тип</label><select class="inp" name="type">${Object.keys(TT).map((k) => `<option value="${k}">${TT[k][0]}</option>`).join('')}</select></div>
<div class="fl"><label>Когда</label><select class="inp" name="day"><option value="0">Сегодня</option><option value="1" selected>Завтра</option><option value="2">Послезавтра</option><option value="7">Через неделю</option></select></div>
<div class="fl full"><label>Что сделать</label><input class="inp" name="title" placeholder="Например, показать квартиру на Защите"></div>
<div class="fl"><label>Время</label><input class="inp" name="time" type="time" value="11:00"></div>
<div class="fl"><label>Риелтор</label><select class="inp" name="agent" ${boss() ? '' : 'disabled'}>${agentOpts(pre.agent || defAgent())}</select></div>
<div class="fl full"><label>Клиент</label><select class="inp" name="client"><option value="">—</option>${cl.map((c) => `<option value="${c.id}" ${c.id === pre.client ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div></div>`,
      foot: `<button class="btn" data-x>Отмена</button><button class="btn pr" id="save">Сохранить</button>`,
    });
    $('#save', m).addEventListener('click', () => {
      const v = formVals(m); const [hh, mm] = (v.time || '11:00').split(':').map(Number);
      const due = TODAY + (+v.day) * DAY + (hh * 60 + mm) * 60e3;
      D.tasks.push({ id: uid('t'), type: v.type, title: v.title || TT[v.type][0], client: v.client || null, deal: pre.deal || null, agent: boss() ? v.agent : S.who, due, done: false });
      m.close(); render(); toast('Задача добавлена · напоминание придёт в ' + hm(due)); if (back) back();
    });
  }
  function objForm() {
    const m = modal({
      title: 'Новый объект', sub: 'После сохранения объект сразу появится на сайте агентства',
      body: `<div class="fg"><div class="fl"><label>Тип</label><select class="inp" name="kind"><option value="flat">Квартира</option><option value="house">Дом</option><option value="commercial">Коммерция</option><option value="land">Участок</option></select></div>
<div class="fl"><label>Сделка</label><select class="inp" name="deal"><option value="sale">Продажа</option><option value="rent">Аренда</option></select></div>
<div class="fl"><label>Комнат</label><select class="inp" name="rooms">${[1, 2, 3, 4, 5].map((n) => `<option ${n === 2 ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
<div class="fl"><label>Площадь, м²</label><input class="inp" name="area" inputmode="decimal" placeholder="54"></div>
<div class="fl"><label>Цена, ₸</label><input class="inp" name="price" inputmode="numeric" placeholder="27 500 000"></div>
<div class="fl"><label>Район</label><select class="inp" name="district">${DIST.map((d) => `<option>${esc(d)}</option>`).join('')}</select></div>
<div class="fl full"><label>Адрес</label><input class="inp" name="addr" placeholder="ул. Казахстан, 68"></div>
<div class="fl"><label>Собственник</label><input class="inp" name="owner" placeholder="Имя"></div>
<div class="fl"><label>Телефон собственника</label><input class="inp" name="ophone" inputmode="tel" placeholder="+7 7__ ___ __ __"></div>
<div class="fl full"><label>Ответственный</label><select class="inp" name="agent" ${boss() ? '' : 'disabled'}>${agentOpts(defAgent())}</select></div></div>`,
      foot: `<button class="btn" data-x>Отмена</button><button class="btn pr" id="save">Сохранить</button>`,
    });
    $('#save', m).addEventListener('click', () => {
      const v = formVals(m); const ts = Date.now(); const ag = boss() ? v.agent : S.who;
      const price = +String(v.price).replace(/\D/g, ''); if (!price) { $('[name=price]', m).focus(); return; }
      const ow = { id: uid('c'), name: v.owner || 'Собственник', phone: v.ophone || '+7 700 000 00 00', type: v.deal === 'rent' ? 'landlord' : 'sell', src: 'Звонок', agent: ag, created: ts, last: ts, status: 'active', hist: [{ ts, k: 'new', t: 'Объект принят в работу', who: ag }] };
      const o = { id: uid('o'), kind: v.kind, deal: v.deal, rooms: +v.rooms, area: +String(v.area).replace(',', '.') || 50, land: 8, price, district: v.district, addr: v.addr || '—', status: 'active', excl: false, views: 0, created: ts, owner: ow.id, agent: ag, floor: 0 };
      ow.obj = o.id; D.clients.push(ow); D.objects.push(o);
      const by = buyersFor(o).length;
      m.close(); S.view = 'objects'; render(); toast(by ? 'Объект добавлен · подходит ' + by + ' ' + pl(by, 'покупателю', 'покупателям', 'покупателям') + ' из базы' : 'Объект добавлен и опубликован на сайте'); objCard(o.id);
    });
  }
  function expForm() {
    const m = modal({
      title: 'Новый расход',
      body: `<div class="fg"><div class="fl full"><label>Категория</label><select class="inp" name="cat">${EXP_C.map((c) => `<option>${esc(c)}</option>`).join('')}</select></div><div class="fl full"><label>Сумма, ₸</label><input class="inp" name="amount" inputmode="numeric" placeholder="50 000"></div></div>`,
      foot: `<button class="btn" data-x>Отмена</button><button class="btn pr" id="save">Сохранить</button>`,
    });
    $('#save', m).addEventListener('click', () => { const v = formVals(m); const a = +String(v.amount).replace(/\D/g, ''); if (!a) return; D.exp.push({ id: uid('e'), cat: v.cat, amount: a, date: Date.now() }); m.close(); S.view = 'finance'; S.fm = 0; render(); toast('Расход учтён в прибыли'); });
  }
  function teamForm() {
    const m = modal({
      title: 'Новый сотрудник', sub: 'Сотрудник получит логин и пароль от своего кабинета',
      body: `<div class="fg"><div class="fl full"><label>Имя и фамилия</label><input class="inp" name="name"></div><div class="fl"><label>Должность</label><input class="inp" name="role" value="Риелтор"></div><div class="fl"><label>План в месяц, ₸</label><input class="inp" name="plan" inputmode="numeric" value="800 000"></div><div class="fl full"><label>Телефон</label><input class="inp" name="phone" inputmode="tel"></div></div>`,
      foot: `<button class="btn" data-x>Отмена</button><button class="btn pr" id="save">Добавить</button>`,
    });
    $('#save', m).addEventListener('click', () => {
      const v = formVals(m); if (!v.name) return;
      D.team.push({ id: uid('a'), name: v.name, role: v.role || 'Риелтор', plan: +String(v.plan).replace(/\D/g, '') || 800000, phone: v.phone, hue: HUES[D.team.length % HUES.length] });
      m.close(); const sel = $('#role'); sel.innerHTML = `<option value="all">Руководитель</option>` + D.team.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join(''); render(); toast('Сотрудник добавлен');
    });
  }

  /* ---------- start ---------- */
  load();
  shell();
  render();
})();
