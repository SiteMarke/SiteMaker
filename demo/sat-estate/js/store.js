/* SAT Estate — слой данных.
   Сейчас: ДЕМО-режим, данные хранятся в этом браузере (localStorage).
   Потом: заполнить SAT_CONFIG.api адресом сервера (Cloudflare Worker) — сайт и CRM начнут брать данные оттуда. */
window.SAT_CONFIG = { api: '', passHash: '8074fe7e403275736764693025fb8e121f0e330f65b1118d4f81329143369a02' };

window.SAT = (function () {
  const KEY = 'sat-estate-demo-v1';
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const SEED = {
    settings: {
      name: 'SAT Estate', full: 'SAT — Центр Недвижимости', city: 'Астана',
      wa: '77056144585', waTraining: '77026175965',
      address: 'Астана', hours: 'Ежедневно 9:00–20:00',
      ig: 'sat.estate', igFounder: 'altynai_seilhanova'
    },
    agents: [
      { id: 'a1', name: 'Алтынай Сейлханова', role: 'Основатель агентства · эксперт по инвестициям', phone: '77056144585', district: 'Вся Астана', about: 'Не навязываю покупку, а помогаю принять правильное решение. 143 тыс. подписчиков в Instagram.', ig: 'altynai_seilhanova', photo: '', demo: false, services: [] },
      { id: 'a2', name: 'Милана', role: 'Риэлтор', phone: '77715965143', district: 'Астана', about: 'Покупка и продажа квартир в Астане.', ig: 'rieltor.sat.astana', photo: '', demo: false, services: [] },
      { id: 'a3', name: 'Риэлтор SAT', role: 'Риэлтор', phone: '77056144585', district: 'Есильский район', about: 'Пример карточки: имя, фото и пара строк о себе появятся после данных от агентства.', ig: '', photo: '', demo: true, services: [] },
      { id: 'a4', name: 'Специалист по показам', role: 'Показы и приём квартир', phone: '77056144585', district: 'Астана', about: 'Пример карточки: специалист, который проводит показы и принимает квартиры.', ig: '', photo: '', demo: true, services: [] }
    ],
    services: [
      { id: 's1', name: 'Подбор и покупка квартиры', price: 'по договорённости', note: 'Подбор, показы, проверка документов, сделка' },
      { id: 's2', name: 'Продажа вашей квартиры', price: 'по договорённости', note: 'Оценка, фото и реклама, показы, сделка' },
      { id: 's3', name: 'Покупка в ипотеку', price: 'по договорённости', note: 'Подбор программы и объекта под ипотеку' },
      { id: 's4', name: 'Коммерческая недвижимость', price: 'по договорённости', note: 'Помещения под бизнес и аренду' },
      { id: 's5', name: 'Инвестиции в недвижимость', price: 'по договорённости', note: 'Объекты под аренду и перепродажу' },
      { id: 's6', name: 'Консультация', price: 'по договорённости', note: 'Разбор задачи и бюджета' }
    ],
    objects: [
      { id: 'o1', title: '2-комнатная квартира', type: 'Квартира', rooms: 2, area: 58, floor: '7/12', district: 'Есильский район', complex: 'ЖК (пример)', price: 32000000, agent: 'a1', status: 'sale', hot: true, photos: [], desc: 'Пример объекта. Реальные фото, адрес и цена появятся после данных от агентства.', demo: true },
      { id: 'o2', title: '1-комнатная квартира', type: 'Квартира', rooms: 1, area: 38, floor: '4/9', district: 'Алматинский район', complex: 'ЖК (пример)', price: 21500000, agent: 'a2', status: 'sale', hot: true, photos: [], desc: 'Пример объекта.', demo: true },
      { id: 'o3', title: '3-комнатная квартира', type: 'Квартира', rooms: 3, area: 86, floor: '10/16', district: 'Есильский район', complex: 'ЖК (пример)', price: 47000000, agent: 'a1', status: 'sale', hot: false, photos: [], desc: 'Пример объекта.', demo: true },
      { id: 'o4', title: '4-комнатная квартира', type: 'Квартира', rooms: 4, area: 120, floor: '8/14', district: 'Сарыаркинский район', complex: 'ЖК (пример)', price: 62000000, agent: 'a3', status: 'reserved', hot: false, photos: [], desc: 'Пример объекта.', demo: true },
      { id: 'o5', title: 'Коммерческое помещение', type: 'Коммерция', rooms: 0, area: 95, floor: '1/9', district: 'Байконурский район', complex: '', price: 55000000, agent: 'a1', status: 'sale', hot: false, photos: [], desc: 'Пример объекта: помещение под бизнес на первом этаже.', demo: true },
      { id: 'o6', title: '2-комнатная квартира', type: 'Квартира', rooms: 2, area: 64, floor: '3/10', district: 'Нура', complex: 'ЖК (пример)', price: 29000000, agent: 'a2', status: 'sold', hot: false, photos: [], desc: 'Пример проданного объекта.', demo: true }
    ],
    reviews: [],
    leads: [
      { id: 'l1', name: 'Пример: Айгерим', phone: '77000000000', need: 'Купить 2-комнатную, Есиль, до 35 млн', agent: 'a1', object: 'o1', status: 'new', note: '', follow: '', created: Date.now() - 3600e3, source: 'сайт', demo: true },
      { id: 'l2', name: 'Пример: Ерлан', phone: '77000000001', need: 'Продать 1-комнатную', agent: 'a2', object: '', status: 'show', note: 'Показ в субботу', follow: '', created: Date.now() - 86400e3, source: 'сайт', demo: true }
    ]
  };

  let db;
  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || !db.settings) db = JSON.parse(JSON.stringify(SEED));
    for (const k of Object.keys(SEED)) if (!(k in db)) db[k] = JSON.parse(JSON.stringify(SEED[k]));
    return db;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch (e) { alert('Память браузера заполнена: уменьшите количество фото. В рабочей версии фото будут храниться на сервере.'); return false; }
  }
  load();

  const STATUS_LEAD = [['new', 'Новая'], ['work', 'В работе'], ['show', 'Показ'], ['deposit', 'Задаток'], ['deal', 'Сделка'], ['lost', 'Отказ']];
  const STATUS_OBJ = [['sale', 'В продаже'], ['reserved', 'Бронь'], ['sold', 'Продано']];

  return {
    uid, STATUS_LEAD, STATUS_OBJ,
    get: () => db,
    save,
    reset() { db = JSON.parse(JSON.stringify(SEED)); save(); },
    export() { return JSON.stringify(db, null, 1); },
    import(json) { const d = JSON.parse(json); if (!d.settings) throw new Error('Не тот файл'); db = d; save(); },
    agent: (id) => db.agents.find((a) => a.id === id),
    addLead(l) { db.leads.unshift(Object.assign({ id: uid('l'), status: 'new', note: '', follow: '', created: Date.now(), source: 'сайт' }, l)); save(); },
    async checkPass(p) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(p)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('') === SAT_CONFIG.passHash; },
    money: (n) => (Number(n) || 0).toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₸',
    mln: (n) => { const m = (Number(n) || 0) / 1e6; return (m % 1 ? m.toFixed(1).replace('.', ',') : m) + ' млн ₸'; },
    wa: (phone, text) => 'https://wa.me/' + String(phone || '').replace(/\D/g, '') + (text ? '?text=' + encodeURIComponent(text) : ''),
    esc: (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    initials: (n) => String(n || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase(),
    /* Сжатие фото перед сохранением */
    async shrink(file, max = 1100, q = 0.78) {
      const url = URL.createObjectURL(file);
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      return c.toDataURL('image/jpeg', q);
    }
  };
})();
