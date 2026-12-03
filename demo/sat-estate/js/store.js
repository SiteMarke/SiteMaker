/* SAT Estate — слой данных.
   Сейчас: ДЕМО-режим, данные хранятся в этом браузере (localStorage).
   Потом: заполнить SAT_CONFIG.api адресом сервера (Cloudflare Worker) — сайт и CRM начнут брать данные оттуда. */
window.SAT_CONFIG = { api: '', passHash: '8074fe7e403275736764693025fb8e121f0e330f65b1118d4f81329143369a02' };

window.SAT = (function () {
  const KEY = 'sat-estate-v6';
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  const SEED = {
    settings: {
      name: 'SAT Estate', full: 'SAT — Центр Недвижимости', city: 'Астана',
      wa: '77056144585', waTraining: '77026175965',
      address: 'Астана, ул. Кабанбай Батыра, 49 · 2 этаж (вход с Espresso Day)', hours: 'Встречи по записи',
      ig: 'sat.estate', igFounder: 'altynai_seilhanova'
    },
    agents: [
      { id: 'a1', name: 'Алтынай Сейлханова', role: 'Директор SAT · эксперт по инвестициям в недвижимость', phone: '77056144585', district: 'Вся Астана', spec: 'Директор агентства. Квартиры бизнес-класса, коммерция, инвестиции', quote: 'Не навязываю покупку, а помогаю принять правильное решение', about: 'Основатель и директор агентства SAT. Снимаю видео-обзор каждого объекта — их смотрят 143 тысячи человек в Instagram. Работаю с ЖК BI Group, NAK, Svoy Dom, Sensata и с коммерческой недвижимостью.', ig: 'altynai_seilhanova', igf: '143 тыс.', photo: 'img/team/altynai.jpg', cover: '', steps: [], services: [] },
      { id: 'a2', name: 'Жибек Хамидуллина', role: 'Руководитель отдела продаж SAT', phone: '77474588983', district: 'Астана', spec: 'Руководитель отдела продаж', quote: '', about: 'Руководитель отдела продаж агентства SAT. Помогаю с покупкой и продажей недвижимости в Астане и подбираю риэлтора под вашу задачу.', ig: '', igf: '', photo: 'img/team/zhibek.jpg', cover: '', steps: [], services: [] },
      { id: 'a3', name: 'Милана Адлялиева', role: 'Риэлтор SAT', phone: '77715965143', district: 'Астана', spec: 'Покупка и продажа квартир', quote: '', about: 'Риэлтор агентства SAT. Помогаю купить и продать квартиру в Астане: подбор, показы, проверка документов и сопровождение сделки.', ig: 'rieltor.sat.astana', igf: '1,6 тыс.', photo: 'img/team/milana.jpg', cover: '', steps: [], services: [] },
      { id: 'a4', name: 'Нигара Курмангалиева', role: 'Риэлтор SAT', phone: '77760660313', district: 'Астана', spec: 'Покупка и продажа квартир', quote: '', about: 'Риэлтор агентства SAT. Помогаю купить и продать квартиру в Астане: подбор, показы, проверка документов и сопровождение сделки.', ig: '', igf: '', photo: 'img/team/nigara.jpg', cover: '', steps: [], services: [] },
      { id: 'a5', name: 'Ержан Базарбай', role: 'Риэлтор SAT', phone: '77001982404', district: 'Астана', spec: 'Покупка и продажа квартир', quote: '', about: 'Риэлтор агентства SAT. Помогаю купить и продать квартиру в Астане: подбор, показы, проверка документов и сопровождение сделки.', ig: '', igf: '', photo: 'img/team/erzhan.jpg', cover: '', steps: [], services: [] },
      { id: 'a6', name: 'Перизат Абдыкадырова', role: 'Риэлтор SAT', phone: '77012556969', district: 'Астана', spec: 'Покупка и продажа квартир', quote: '', about: 'Риэлтор агентства SAT. Помогаю купить и продать квартиру в Астане: подбор, показы, проверка документов и сопровождение сделки.', ig: '', igf: '', photo: 'img/team/perizat.jpg', cover: '', steps: [], services: [] },
      { id: 'a7', name: 'Жанара Мухтарова', role: 'Риэлтор SAT', phone: '77714898508', district: 'Астана', spec: 'Покупка и продажа квартир', quote: '', about: 'Риэлтор агентства SAT. Помогаю купить и продать квартиру в Астане: подбор, показы, проверка документов и сопровождение сделки.', ig: '', igf: '', photo: 'img/team/zhanara.jpg', cover: '', steps: [], services: [] },
      { id: 'a8', name: 'Асем Куниязова', role: 'Риэлтор SAT', phone: '77777497788', district: 'Астана', spec: 'Покупка и продажа квартир', quote: '', about: 'Риэлтор агентства SAT. Помогаю купить и продать квартиру в Астане: подбор, показы, проверка документов и сопровождение сделки.', ig: '', igf: '', photo: 'img/team/asem.jpg', cover: '', steps: [], services: [] },
      { id: 'a9', name: 'Айгуль Амиргалиева', role: 'Риэлтор SAT', phone: '77757440911', district: 'Астана', spec: 'Покупка и продажа квартир', quote: '', about: 'Риэлтор агентства SAT. Помогаю купить и продать квартиру в Астане: подбор, показы, проверка документов и сопровождение сделки.', ig: '', igf: '', photo: 'img/team/aigul.jpg', cover: '', steps: [], services: [] }
    ],
    services: [
      { id: 's1', name: 'Продажа недвижимости до 50 млн ₸', price: '500 000 ₸', note: 'Комиссия агентства. Работаем на основании договора.' },
      { id: 's2', name: 'Продажа недвижимости дороже 50 млн ₸', price: '1% от суммы сделки', note: 'Комиссия агентства. Работаем на основании договора.' },
      { id: 's3', name: 'Фото- и видеосъёмка объекта', price: '15 000 ₸', note: 'Предоплата за профессиональную съёмку для рекламы. Входит в комиссию и вычитается из неё при успешной сделке. Если сделка не состоялась, не возвращается: покрывает уже сделанную съёмку.' },
      { id: 's4', name: 'Подбор и покупка квартиры', price: 'по договорённости', note: 'Подбор, видео-обзор, показ, проверка документов, сделка' },
      { id: 's5', name: 'Коммерческая недвижимость', price: 'по договорённости', note: 'Помещения и склады — продажа и аренда' },
      { id: 's6', name: 'Консультация', price: 'по договорённости', note: 'Разберём задачу и бюджет' }
    ],
    objects: [
 {
  "id": "o1",
  "title": "3-комнатная квартира",
  "complex": "ЖК «Headliner Exclusive»",
  "rooms": 3,
  "studio": false,
  "area": 106,
  "ceil": "3 м",
  "floor": "9/16",
  "cls": "Бизнес",
  "dev": "BI Group",
  "price": 165000000,
  "hot": true,
  "tag": "Мой любимый ЖК",
  "photos": [
   "img/headliner-1.jpg",
   "img/headliner-2.jpg",
   "img/headliner-3.jpg",
   "img/headliner-4.jpg"
  ],
  "video": "https://www.instagram.com/reel/DgcvECMIVPt/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o2",
  "title": "3-комнатная квартира",
  "complex": "ЖК «Qasteev»",
  "rooms": 3,
  "studio": false,
  "area": 105,
  "ceil": "3 м",
  "floor": "3/21",
  "cls": "Бизнес",
  "dev": "BI Group",
  "price": 138000000,
  "hot": true,
  "tag": "Красота в каждой детали",
  "photos": [
   "img/qasteev105-1.jpg",
   "img/qasteev105-2.jpg",
   "img/qasteev105-3.jpg",
   "img/qasteev105-4.jpg",
   "img/qasteev105-5.jpg",
   "img/qasteev105-6.jpg",
   "img/qasteev105-7.jpg"
  ],
  "video": "https://www.instagram.com/reel/DfwnMcCxV0A/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o3",
  "title": "3-комнатная студийная",
  "complex": "ЖК «Поколение Бизнес»",
  "rooms": 3,
  "studio": true,
  "area": 80,
  "ceil": "3 м",
  "floor": "2/16",
  "cls": "Бизнес",
  "dev": "BI Group",
  "price": 77000000,
  "hot": true,
  "tag": "В центре столицы, рядом LRT",
  "photos": [
   "img/pokolenie-1.jpg",
   "img/pokolenie-2.jpg",
   "img/pokolenie-3.jpg",
   "img/pokolenie-4.jpg"
  ],
  "video": "https://www.instagram.com/reel/DgNUDdbxHvn/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o5",
  "title": "3-комнатная квартира",
  "complex": "ЖК «Sunset Avenue»",
  "rooms": 3,
  "studio": false,
  "area": 146,
  "ceil": "3 м",
  "floor": "11/12",
  "cls": "Бизнес",
  "dev": "Sensata Group",
  "price": 190000000,
  "hot": false,
  "tag": "Вид — супер, ремонт — тоже",
  "photos": [
   "img/sunset-1.jpg",
   "img/sunset-2.jpg",
   "img/sunset-3.jpg",
   "img/sunset-4.jpg",
   "img/sunset-5.jpg"
  ],
  "video": "https://www.instagram.com/reel/Dfo_TFPI-EZ/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o6",
  "title": "4-комнатная студийная",
  "complex": "ЖК «Isma»",
  "rooms": 4,
  "studio": true,
  "area": 110,
  "ceil": "3,2 м",
  "floor": "12/14",
  "cls": "Бизнес",
  "dev": "Isma Invest",
  "price": 110000000,
  "hot": false,
  "tag": "ТОП ЖК, о котором мало кто знает",
  "photos": [
   "img/isma-1.jpg",
   "img/isma-2.jpg",
   "img/isma-3.jpg",
   "img/isma-4.jpg"
  ],
  "video": "https://www.instagram.com/reel/DfzZWsSI40U/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": "В ЖК есть бесплатная гостевая комната для жителей."
 },
 {
  "id": "o7",
  "title": "2-комнатная студийная",
  "complex": "ЖК «Capital Park Sky»",
  "rooms": 2,
  "studio": true,
  "area": 57,
  "ceil": "3 м",
  "floor": "17/22",
  "cls": "Бизнес",
  "dev": "BI Group",
  "price": 53500000,
  "hot": false,
  "tag": "Топ район и ЖК",
  "photos": [
   "img/capital-1.jpg",
   "img/capital-2.jpg",
   "img/capital-3.jpg",
   "img/capital-4.jpg"
  ],
  "video": "https://www.instagram.com/reel/DfrzoHWIxRP/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o8",
  "title": "2-комнатная студийная",
  "complex": "ЖК «Arai Towers»",
  "rooms": 2,
  "studio": true,
  "area": 53,
  "ceil": "3 м",
  "floor": "6/21",
  "cls": "Бизнес",
  "dev": "NAK",
  "price": 52000000,
  "hot": false,
  "tag": "",
  "photos": [
   "img/arai-1.jpg",
   "img/arai-2.jpg",
   "img/arai-3.jpg"
  ],
  "video": "https://www.instagram.com/reel/DgF-KXJxTVE/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o9",
  "title": "2-комнатная студийная",
  "complex": "ЖК «Qasteev»",
  "rooms": 2,
  "studio": true,
  "area": 47,
  "ceil": "3 м",
  "floor": "8/15",
  "cls": "Бизнес",
  "dev": "BI Group",
  "price": 55000000,
  "hot": false,
  "tag": "Новый ЖК у Ботанического сада",
  "photos": [
   "img/qasteev47-1.jpg",
   "img/qasteev47-2.jpg",
   "img/qasteev47-3.jpg"
  ],
  "video": "https://www.instagram.com/reel/DgaJ4k4Iigv/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o10",
  "title": "2-комнатная студийная",
  "complex": "ЖК «Gauhartas»",
  "rooms": 2,
  "studio": true,
  "area": 44,
  "ceil": "3 м",
  "floor": "6/9",
  "cls": "Комфорт",
  "dev": "Svoy Dom",
  "price": 35500000,
  "hot": false,
  "tag": "Возле будущего Aspan Mall",
  "photos": [
   "img/gauhartas-1.jpg",
   "img/gauhartas-2.jpg",
   "img/gauhartas-3.jpg"
  ],
  "video": "https://www.instagram.com/reel/DgQMq9cIQQY/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o11",
  "title": "3-комнатная квартира",
  "complex": "ЖК «Grand Turan Business»",
  "rooms": 3,
  "studio": false,
  "area": 103,
  "ceil": "3,3 м",
  "floor": "12/12",
  "cls": "Бизнес",
  "dev": "BI Group",
  "price": 95000000,
  "hot": false,
  "tag": "Хан Шатыр, 1-я линия Туран",
  "photos": [
   "img/grandturan-1.jpg",
   "img/grandturan-2.jpg",
   "img/grandturan-3.jpg",
   "img/grandturan-4.jpg"
  ],
  "video": "https://www.instagram.com/reel/DgKgcQeIneM/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o12",
  "title": "3-комнатная квартира",
  "complex": "ЖК «MOD Urban»",
  "rooms": 3,
  "studio": false,
  "area": 107,
  "ceil": "3 м",
  "floor": "9/12",
  "cls": "Бизнес",
  "dev": "BI Group",
  "price": 111000000,
  "hot": false,
  "tag": "Спальный район левого берега",
  "photos": [
   "img/modurban-1.jpg",
   "img/modurban-2.jpg",
   "img/modurban-3.jpg",
   "img/modurban-4.jpg"
  ],
  "video": "https://www.instagram.com/reel/DgIiSWcRI9t/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o13",
  "title": "3-комнатная студийная",
  "complex": "ЖК «ABYROI»",
  "rooms": 3,
  "studio": true,
  "area": 68,
  "ceil": "3 м",
  "floor": "8/12",
  "cls": "Комфорт",
  "dev": "BI Group",
  "price": 65000000,
  "hot": false,
  "tag": "Уютная и красивая",
  "photos": [
   "img/abyroi-1.jpg",
   "img/abyroi-2.jpg",
   "img/abyroi-3.jpg",
   "img/abyroi-4.jpg"
  ],
  "video": "https://www.instagram.com/reel/DgXY23-IjbN/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o14",
  "title": "3-комнатная студийная",
  "complex": "ЖК «Arena Style»",
  "rooms": 3,
  "studio": true,
  "area": 76,
  "ceil": "3 м",
  "floor": "6/9",
  "cls": "Комфорт+",
  "dev": "BI Group",
  "price": 70500000,
  "hot": false,
  "tag": "Возле Барыс Арены",
  "photos": [
   "img/arena-1.jpg",
   "img/arena-2.jpg",
   "img/arena-3.jpg",
   "img/arena-4.jpg"
  ],
  "video": "https://www.instagram.com/reel/Df4ssF3IMKQ/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o15",
  "title": "3-комнатная квартира",
  "complex": "ЖК «BAIDAULET»",
  "rooms": 3,
  "studio": false,
  "area": 90,
  "ceil": "3 м",
  "floor": "5/12",
  "cls": "Комфорт",
  "dev": "Svoy Dom",
  "price": 67000000,
  "hot": false,
  "tag": "Квартира по вкусной цене",
  "photos": [
   "img/baidaulet-1.jpg",
   "img/baidaulet-2.jpg",
   "img/baidaulet-3.jpg",
   "img/baidaulet-4.jpg"
  ],
  "video": "https://www.instagram.com/reel/DfuW6auI5v1/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o16",
  "title": "2-комнатная квартира",
  "complex": "ЖК «Asylym Park 1»",
  "rooms": 2,
  "studio": false,
  "area": 70,
  "ceil": "3 м",
  "floor": "9/9",
  "cls": "Бизнес",
  "dev": "NAK",
  "price": 63500000,
  "hot": false,
  "tag": "2-я линия Мангилик Ел",
  "photos": [
   "img/asylym-1.jpg",
   "img/asylym-2.jpg",
   "img/asylym-3.jpg",
   "img/asylym-4.jpg"
  ],
  "video": "https://www.instagram.com/reel/DgR_bbUob0G/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o17",
  "title": "2-комнатная студийная",
  "complex": "ЖК «GreenLine Verda»",
  "rooms": 2,
  "studio": true,
  "area": 47,
  "ceil": "3 м",
  "floor": "8/9",
  "cls": "Бизнес",
  "dev": "BI Group",
  "price": 57000000,
  "hot": false,
  "tag": "Ремонт: вживую ещё красивее",
  "photos": [
   "img/greenline-1.jpg",
   "img/greenline-2.jpg",
   "img/greenline-3.jpg",
   "img/greenline-4.jpg"
  ],
  "video": "https://www.instagram.com/reel/Df7Kq1ko9cM/",
  "agent": "a1",
  "type": "Квартира",
  "status": "sale",
  "district": "",
  "desc": ""
 },
 {
  "id": "o18",
  "type": "Коммерция",
  "title": "Помещение 602 м²",
  "complex": "1-я линия пр. Республики",
  "rooms": 0,
  "studio": false,
  "area": 602,
  "ceil": "от 2,5 м",
  "floor": "",
  "cls": "Коммерция",
  "dev": "",
  "price": 275000000,
  "hot": false,
  "tag": "Отдельный склад, мощность 85 кВт",
  "photos": [
   "img/comm602-1.jpg",
   "img/comm602-2.jpg",
   "img/comm602-3.jpg",
   "img/comm602-4.jpg"
  ],
  "video": "https://www.instagram.com/reel/DgVG1zvosWs/",
  "agent": "a1",
  "deal": "Продажа · аренда 400 м² — 1 500 000 ₸/мес",
  "status": "sale",
  "district": "",
  "desc": "Продажа всего помещения 602 м² — 275 000 000 ₸. Аренда 400 м² — 1 500 000 ₸ в месяц. Высота потолков от 2,5 м, выделенная мощность 85 кВт, отдельный склад. Подойдёт под шоурум, студию, школу танцев.",
  "rent": ""
 },
 {
  "id": "o19",
  "type": "Коммерция",
  "title": "Лаундж-бар 236 м²",
  "complex": "1-я линия пр. Туран",
  "rooms": 0,
  "studio": false,
  "area": 236,
  "ceil": "от 3 м",
  "floor": "",
  "cls": "Коммерция",
  "dev": "",
  "price": 220000000,
  "hot": false,
  "tag": "Место под летник, разрешение есть",
  "photos": [
   "img/lounge236-1.jpg",
   "img/lounge236-2.jpg",
   "img/lounge236-3.jpg"
  ],
  "video": "https://www.instagram.com/reel/Df-FqwVoxlP/",
  "agent": "a1",
  "deal": "Продажа",
  "status": "sale",
  "district": "",
  "desc": "Отдельный склад, выделенная мощность 45 кВт."
 },
 {
  "id": "o20",
  "type": "Коммерция",
  "title": "Склад класса А · 3 400 м²",
  "complex": "ул. Жаханша Досмухамед-улы, 18/2",
  "rooms": 0,
  "studio": false,
  "area": 3400,
  "ceil": "от 10 м",
  "floor": "",
  "cls": "Коммерция",
  "dev": "",
  "price": 0,
  "rent": "4 500 ₸/м² с НДС",
  "hot": false,
  "tag": "Аренда · 2 ворот для погрузки",
  "photos": [
   "img/sklad-1.jpg",
   "img/sklad-2.jpg",
   "img/sklad-3.jpg",
   "img/sklad-4.jpg"
  ],
  "video": "https://www.instagram.com/reel/Dfy8QTCsKoH/",
  "agent": "a1",
  "deal": "Аренда",
  "phone": "77026175965",
  "status": "sale",
  "district": "",
  "desc": ""
 }
],
    reviews: [],
    leads: []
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

  const STEPS = [
    { t: 'Знакомство', d: 'Созваниваемся или встречаемся в офисе: обсуждаем задачу, бюджет, район и сроки.' },
    { t: 'Подбор и видео-обзоры', d: 'Подбираю варианты и присылаю видео-обзоры — вы смотрите квартиры не выходя из дома.' },
    { t: 'Показы', d: 'Едем только на те квартиры, которые понравились по видео.' },
    { t: 'Проверка документов', d: 'Проверяю юридическую чистоту объекта до задатка.' },
    { t: 'Сделка и ключи', d: 'Торг, задаток, ипотека, нотариус — сопровождаю до передачи ключей.' }
  ];
  const STATUS_LEAD = [['new', 'Новая'], ['work', 'В работе'], ['show', 'Показ'], ['deposit', 'Задаток'], ['deal', 'Сделка'], ['lost', 'Отказ']];
  const STATUS_OBJ = [['sale', 'В продаже'], ['reserved', 'Бронь'], ['sold', 'Продано']];

  return {
    uid, STATUS_LEAD, STATUS_OBJ, STEPS,
    steps: (a) => (a && a.steps && a.steps.length ? a.steps : STEPS),
    prices: (a) => (a && a.services && a.services.length ? a.services : db.services),
    reviewsOf: (id) => db.reviews.filter((r) => !id || r.agent === id),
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
