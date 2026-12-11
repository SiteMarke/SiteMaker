/* Данные сайта «Пятый Угол». В рабочей версии объекты и команда меняются в админке. */
(function () {
  function IG(code, retry) {
    return 'https://wsrv.nl/?url=' + encodeURIComponent('https://www.instagram.com/p/' + code + '/media/?size=l') + '&w=340&h=424&fit=cover' + (retry ? '&r=2' : '');
  }
  window.SITE = {
    name: 'Пятый Угол', short: '5', sub: 'агентство недвижимости', city: 'Уральск',
    wa: '77754979223', phone: '+7 775 497 92 23', ig: '5ugol.uralsk',
    addr: 'пр. Нурсултана Назарбаева, 196/2', hours: [['Ежедневно', '09:00–20:00']],
    rating: '5.0', reviewsCount: 155, years: '8+', deals: '1800+', clients: '3600+', teamSize: 22,
    photos: { team: IG('DfHyIuWDTui'), a: IG('DgPWAqTDRUP'), b: IG('DghgyMVDTT2'), c: IG('DgekZE0jRlh') },
    cats: [
      { id: 'all', name: 'Все объекты' }, { id: '1', name: '1-комнатные' }, { id: '2', name: '2-комнатные' }, { id: '3', name: '3-комнатные' },
      { id: 'house', name: 'Дома' }, { id: 'land', name: 'Участки' }, { id: 'comm', name: 'Коммерция' }, { id: 'biz', name: 'Готовый бизнес' }
    ],
    objects: [
      { id: 'tsiolkovskogo-1k', cat: '1', title: '1-комнатная квартира', district: 'ул. Циолковского, 1/4', area: 51.4, floor: '1 из 5', wall: 'кирпичный', year: 2023, price: 21300000, note: 'Кухня 13,8 м², гардеробная, свежий ремонт', img: IG('DgPWAqTDRUP'), post: 'DgPWAqTDRUP', agent: 'artem', isNew: 1 },
      { id: 'severo-vostok-3k', cat: '3', title: '3-комнатная квартира', district: 'мкр Северо-Восток, 23', area: 63.2, floor: '5 из 9', year: 1991, note: 'Комнаты изолированные, ориентир — магазин «Лебедь»', img: IG('DghgyMVDTT2'), post: 'DghgyMVDTT2', agent: 'artem', isNew: 1 },
      { id: 'mkr-astana-2k', cat: '2', title: '2-комнатная квартира', district: 'мкр Астана (7 мкр), 4', area: 54, floor: '5 из 5', year: 2006, note: 'Кухня 8,2 м²', img: IG('DgekZE0jRlh'), post: 'DgekZE0jRlh', agent: 'artem', isNew: 1 },
      { id: 'chekhova-2k', cat: '2', title: '2-комнатная квартира', district: 'ул. Чехова, 19 (Нефтебаза, Омега)', area: 53.9, floor: '5 из 5', wall: 'кирпичный', year: 1973, note: 'Комнаты изолированные, окна на две стороны', img: IG('DgNWPBLDa6S', 1), post: 'DgNWPBLDa6S', agent: 'artem' },
      { id: 'karbysheva-3k', cat: '3', title: '3-комнатная квартира', district: 'р-н ДК Молодёжи, ул. Карбышева', area: 56.9, floor: '4 из 5', wall: 'кирпичный', year: 1975, note: 'Кухня-студия, хороший ремонт, балкон застеклён', img: IG('DfhirnWDXIC'), post: 'DfhirnWDXIC', agent: 'artem' },
      { id: 'matrosova-3k', cat: '3', title: '3-комнатная квартира', district: 'ул. Матросова, 170 (р-н Циолковского)', area: 61, floor: '1 из 5', year: 1981, img: IG('DfPBXDXDSSX'), post: 'DfPBXDXDSSX', agent: 'artem' },
      { id: 'konaeva-3k', cat: '3', title: '3-комнатная квартира', district: '6 мкр, мкр им. Конаева, 4', img: IG('DgR4EhNDWyU', 1), post: 'DgR4EhNDWyU', agent: 'artem' },
      { id: 'zachagansk-dom', cat: 'house', title: 'Частный дом с большим участком', district: 'Зачаганск, р-н Автомобилист', img: IG('DfJ0RYejYon'), post: 'DfJ0RYejYon', agent: 'artem' },
      { id: 'dostyk-komm', cat: 'comm', title: 'Коммерческое помещение', district: 'ул. Достык, 64 (10 мкр)', note: 'Отличное расположение в развивающемся районе', img: IG('DfFTPr_jY7k'), post: 'DfFTPr_jY7k', agent: 'artem' },
      { id: 'avtomojka', cat: 'biz', title: 'Готовый бизнес: автомойка самообслуживания', district: '6 мкр, р-н Байтерек', price: 77500000, img: IG('DgS0Bd7jVgi'), post: 'DgS0Bd7jVgi', agent: 'artem' }
    ],
    team: [
      { id: 'artem', name: 'Артём Хрокалов', role: 'Руководитель агентства · риелтор высшей категории', photo: IG('DfmidvMN93r'), ig: 'artem_estate',
        about: 'Руководит «Пятым Углом». Оценивает квартиры по рынку и продаёт даже сложные объекты в короткие сроки.',
        reviews: ['Риелтор Артём — настоящий профессионал своего дела, помог продать проблемную квартиру в течение трёх недель.', 'Спасибо большое за сопровождение сделки — от начала и до конца. Артём всегда был на связи, помогал.', 'Было приятно работать с Артёмом. Очень пунктуальный, грамотный специалист. Всё очень подробно рассказал, оформление прошло очень хорошо.'] },
      { id: 'svetlana', name: 'Светлана', role: 'Риелтор',
        about: 'Продажа и подбор квартир в Уральске, сопровождение сделки.',
        reviews: ['Спасибо большое Артёму и Светлане за помощь в продаже квартиры! Профессионалы своего дела, всегда на связи, помогут, подскажут. Продали быстро!'] }
    ],
    reviews: [
      { text: 'Если захочу вновь купить или продать квартиру, то только в этой компании. Мне сэкономили кучу времени, оценив квартиру по рыночной стоимости.', who: 'Клиент, отзыв в 2ГИС' },
      { text: 'Риелтор Артём — настоящий профессионал своего дела, помог продать проблемную квартиру в течение трёх недель.', who: 'Клиент, отзыв в 2ГИС' },
      { text: 'Спасибо большое Артёму и Светлане за помощь в продаже квартиры! Профессионалы своего дела, всегда на связи. Продали быстро!', who: 'Клиент, отзыв в 2ГИС' },
      { text: 'Было приятно работать с Артёмом. Очень пунктуальный, грамотный специалист. Всё очень подробно рассказал, оформление прошло очень хорошо. Всем советую!', who: 'Клиент, отзыв в 2ГИС' }
    ]
  };
})();
