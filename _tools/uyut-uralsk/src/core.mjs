// Общее для сайта, CRM и сборки: контакты по умолчанию, подписи, цены, разбор и сборка текста объявления.
import { DIST, distBy, OFFICE } from './geo.mjs';

/* global UYUT_API */ // адрес сервера подставляет сборка: рабочий, проверочный или «demo» (всё живёт в браузере)
export const API = (typeof UYUT_API !== 'undefined' && UYUT_API) || 'https://uyut-uralsk-api.tamerlankajrolla2.workers.dev';
export const SITE = 'https://sitemakerkz.com/uyut-uralsk/';
export const SM = { phone: '8 747 612 84 11', wa: '77476128411', url: 'https://sitemakerkz.com/' }; // кто сделал сайт

// Контакты, пока их не поменяли в CRM. Источники: карточка «Уют» в 2ГИС и Instagram re_uyut_uralsk, 29.12.2026
export const CFG = {
  phone: '77781056969', wa: '77781056969', insta: 're_uyut_uralsk', tiktok: '', gis: 'https://2gis.kz/uralsk/firm/70000001025299878',
  addr: { ru: 'ул. Жубана Молдагалиева, 25, 2 этаж, кабинет 110', kk: 'Жұбан Молдағалиев көшесі, 25, 2-қабат, 110-кабинет' }, at: OFFICE,
  hrs: { 1: ['10:00', '18:00'], 2: ['10:00', '18:00'], 3: ['10:00', '18:00'], 4: ['10:00', '18:00'], 5: ['10:00', '18:00'], 6: ['10:00', '18:00'] },
  rate: '', raten: 0,
  rev: [{ n: 'Екатерина Романова', d: '2025-11-19', t: 'Благодаря вам мы нашли удобное и уютное жильё.', tk: 'Сіздердің арқаларыңызда біз өзімізге ыңғайлы және жайлы баспана таптық.', s: '2ГИС' }],
};
export const NAME = { ru: 'Агентство «Уют»', kk: '«Уют» агенттігі' };

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const NB = '\u00a0';
export const nf = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
export const dc = (n, d = 1) => String(Math.round(n * 10 ** d) / 10 ** d).replace('.', ',');
export const pl = (n, a, b, c) => { const x = Math.abs(n) % 100, y = x % 10; return x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c; };
export const dg = (s) => String(s || '').replace(/\D/g, '');
export const phone = (v) => { let d = dg(v); if (d.length === 10) d = '7' + d; if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); return d.length >= 11 && d.length <= 15 ? d : ''; };
export const phf = (p) => String(p || '').replace(/^(\d)(\d{3})(\d{3})(\d{2})(\d{2})$/, '+$1 $2 $3 $4 $5');
export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
export const mln = (p) => dc(p / 1e6, 2) + NB + 'млн';
export const ann = (s, r, n) => { const i = r / 1200; return s <= 0 ? 0 : i ? (s * i) / (1 - (1 + i) ** -n) : s / n; }; // платёж по ипотеке

/* ---------- даты. Уральск живёт по UTC+5 ---------- */
export const dayOf = (t = Date.now()) => new Date(t + 5 * 36e5).toISOString().slice(0, 10);
export const addD = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const dow = (d) => new Date(d + 'T00:00:00Z').getUTCDay() || 7; // понедельник = 1, воскресенье = 7
export const hm = (t = Date.now()) => new Date(t + 5 * 36e5).toISOString().slice(11, 16);
const M = [['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан']];
export const DW = [['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'], ['дүйсенбі', 'сейсенбі', 'сәрсенбі', 'бейсенбі', 'жұма', 'сенбі', 'жексенбі']];
export const DS = [['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'], ['дс', 'сс', 'ср', 'бс', 'жм', 'сн', 'жс']];
export const dl = (d, kz, y) => { const [Y, m, x] = d.split('-'); return kz ? (y ? Y + ' жылғы ' : '') + +x + ' ' + M[1][+m - 1] : +x + ' ' + M[0][+m - 1] + (y ? ' ' + Y : ''); };
// часы работы строкой: «Пн–Пт 10:00–18:00»
export function hours(h, kz) {
  const out = []; let i = 1;
  while (i < 8) { if (!h || !h[i]) { i++; continue; } let j = i; while (j < 7 && h[j + 1] && h[j + 1][0] === h[i][0] && h[j + 1][1] === h[i][1]) j++; out.push(cap(DS[kz ? 1 : 0][i - 1]) + (j > i ? '–' + cap(DS[kz ? 1 : 0][j - 1]) : '') + ' ' + h[i][0] + '–' + h[i][1]); i = j + 1; }
  return out.join(', ');
}
// открыт ли офис и когда ответят
export function openNow(h, now = Date.now()) {
  const d = dayOf(now), t = hm(now), x = h && h[dow(d)];
  if (x && t >= x[0] && t < x[1]) return { on: true, till: x[1] };
  for (let i = 0; i < 8; i++) { const D = addD(d, i), y = h && h[dow(D)]; if (y && (i || t < y[0])) return { on: false, in: i, d: D, at: y[0] }; }
  return { on: false };
}

/* ---------- объекты ---------- */
export const KIND = { flat: ['Квартира', 'Пәтер'], house: ['Дом', 'Үй'], room: ['Комната', 'Бөлме'], land: ['Участок', 'Жер телімі'], com: ['Помещение', 'Коммерциялық үй-жай'], dacha: ['Дача', 'Саяжай'] };
export const KINDS = { flat: ['Квартиры', 'Пәтерлер'], house: ['Дома', 'Үйлер'], room: ['Комнаты', 'Бөлмелер'], land: ['Участки', 'Жер телімдері'], com: ['Коммерция', 'Коммерция'], dacha: ['Дачи', 'Саяжайлар'] };
export const COND = [['новый ремонт', 'жаңа жөндеу'], ['хороший ремонт', 'жақсы жөндеу'], ['косметический ремонт', 'косметикалық жөндеу'], ['средний ремонт', 'орташа жөндеу'], ['требует ремонта', 'жөндеуді қажет етеді'], ['черновая отделка', 'қара өңдеу'], ['предчистовая отделка', 'таза өңдеуге дайын'], ['чистовая отделка', 'таза өңдеу']];
export const MAT = [['кирпич', 'кірпіш'], ['монолит', 'монолит'], ['панель', 'панель'], ['газоблок', 'газоблок'], ['ракушечник', 'ұлутас'], ['сырец', 'қам кесек'], ['дерево', 'ағаш'], ['сэндвич-панель', 'сэндвич-панель']];
export const BATH = [['совмещённый', 'біріктірілген'], ['раздельный', 'бөлек'], ['два и больше', 'екеу және одан көп']];
export const FURN = [['полностью', 'толық'], ['частично', 'ішінара'], ['без мебели', 'жиһазсыз']];
export const HEAT = [['центральное', 'орталық'], ['газовое', 'газбен'], ['электрическое', 'электрмен'], ['комбинированное', 'аралас']];
// что есть в доме и квартире: код, подписи
export const HAS = { ac: ['Кондиционер', 'Кондиционер'], kit: ['Кухонный гарнитур', 'Ас үй жиһазы'], tech: ['Бытовая техника', 'Тұрмыстық техника'], balc: ['Балкон', 'Балкон'], lodj: ['Лоджия', 'Лоджия'], glass: ['Балкон застеклён', 'Балконы әйнектелген'], iso: ['Изолированные комнаты', 'Оқшауланған бөлмелер'], store: ['Кладовка', 'Қойма'], dom: ['Домофон', 'Домофон'], lift: ['Лифт', 'Лифт'], play: ['Детская площадка', 'Балалар алаңы'], park: ['Парковка', 'Автотұрақ'], under: ['Подземный паркинг', 'Жерасты паркинг'], yard: ['Закрытый двор', 'Жабық аула'], cam: ['Видеонаблюдение', 'Бейнебақылау'], guard: ['Охрана', 'Күзет'], net: ['Интернет', 'Интернет'], warm: ['Тёплый пол', 'Жылы еден'], gas: ['Газ', 'Газ'], water: ['Вода', 'Су'], light: ['Свет', 'Жарық'], sew: ['Канализация', 'Кәріз'], garage: ['Гараж', 'Гараж'], bath: ['Баня', 'Монша'] };
export const ROOMS = { yard: ['Двор и дом', 'Аула мен үй'], entr: ['Подъезд', 'Кіреберіс'], hall: ['Прихожая', 'Дәліз'], liv: ['Гостиная', 'Қонақ бөлме'], kit: ['Кухня', 'Ас үй'], bed: ['Спальня', 'Жатын бөлме'], kid: ['Детская', 'Балалар бөлмесі'], bath: ['Ванная', 'Жуынатын бөлме'], balc: ['Балкон', 'Балкон'], plan: ['Планировка', 'Жоспары'], view: ['Вид из окна', 'Терезеден көрініс'] };
const tr = (L, v, kz) => { if (!kz || !v) return v || ''; const x = L.find((a) => a[0] === String(v).toLowerCase()); return x ? x[1] : v; };

export function lang(kz) { // подписи и форматы одного языка
  const t = (a, b) => (kz ? b : a), k = kz ? 1 : 0;
  const c = { kz, t, k };
  c.short = (o) => (!o.price ? t('цена?', 'бағасы?') : o.price >= 1e6 ? dc(o.price / 1e6, 1) + NB + 'млн' : Math.round(o.price / 1e3) + NB + t('тыс', 'мың')); // «13,3 млн» для окна
  c.price = (o) => (o.price ? nf(o.price) + NB + '₸' + (o.deal === 'rent' ? t(' в месяц', ' айына') : o.deal === 'day' ? t(' в сутки', ' тәулігіне') : '') : t('Цена по запросу', 'Бағасын сұраңыз'));
  c.sq = (o) => (o.price && o.area && (!o.deal || o.deal === 'sale') && o.kind !== 'land' ? nf(o.price / o.area) + NB + '₸ ' + t('за', '/') + NB + 'м²' : '');
  c.rooms = (n) => (kz ? `${n} бөлме` : `${n}${NB}${pl(n, 'комната', 'комнаты', 'комнат')}`);
  c.name = (o) => { // «2-комнатная квартира»
    if (o.title) return (kz && o.titlek) || o.title;
    if (o.kind === 'flat') return o.rooms === 0.5 ? t('Студия', 'Студия') : o.rooms ? t(`${o.rooms}-комнатная квартира`, `${o.rooms} бөлмелі пәтер`) : t('Квартира', 'Пәтер');
    if ((o.kind === 'house' || o.kind === 'dacha') && o.rooms) return t(`${KIND[o.kind][0]}, ${c.rooms(o.rooms)}`, `${o.rooms} бөлмелі ${KIND[o.kind][1].toLowerCase()}`);
    return (KIND[o.kind] || KIND.flat)[k];
  };
  c.full = (o) => { const n = c.name(o); return o.cx && !n.includes(o.cx) ? t(`${n} в${NB}ЖК${NB}${o.cx}`, `${n}, «${o.cx}» ТҮК`) : n; };
  c.area = (o) => (o.area ? dc(o.area) + NB + 'м²' : '');
  c.land = (o) => (o.land ? (o.land >= 100 ? dc(o.land / 100, 2) + NB + 'га' : dc(o.land) + NB + t(pl(Math.round(o.land), 'сотка', 'сотки', 'соток'), 'сотық')) : '');
  c.floor = (o) => (o.floor ? (kz ? `${o.floor}${o.floors ? '/' + o.floors : ''}-қабат` : `${o.floor}${o.floors ? '/' + o.floors : ''}${NB}этаж`) : o.floors && o.kind !== 'flat' ? (kz ? `${o.floors} қабатты` : `${o.floors}${NB}${pl(o.floors, 'этаж', 'этажа', 'этажей')}`) : '');
  c.facts = (o) => [c.area(o), c.land(o) && (o.kind === 'land' ? c.land(o) : t('участок ', 'жері ') + c.land(o)), c.floor(o)].filter(Boolean);
  c.dist = (o) => { const d = distBy[o.dist]; return d ? d[kz ? 'kk' : 'ru'] : ''; };
  c.addr = (o) => (o.addr && ((kz && o.addr.kk) || o.addr.ru || o.addr.kk)) || '';
  c.lm = (o) => (o.lm && ((kz && o.lm.kk) || o.lm.ru || o.lm.kk)) || '';
  c.by = (o) => { const d = c.dist(o).replace(/ маңы$/, '').split(', '); return cap(c.lm(o).split(', ').filter((x) => !d.includes(x)).join(', ')); }; // ориентиры без повтора района
  c.place = (o) => [c.dist(o), c.addr(o)].filter((x, i, L) => x && !(i === 0 && L[1] && L[1].includes(x.replace(' ш/а', ' шағын ауданы')))).join(', ') || t('Уральск', 'Орал');
  c.kind = (x, many) => ((many ? KINDS : KIND)[x] || KIND.flat)[k];
  c.has = (x) => (HAS[x] || ['', ''])[k];
  c.room = (x) => (ROOMS[x] || ['', ''])[k];
  c.tx = (o) => (o.tx && ((kz && o.tx.kk) || o.tx.ru || o.tx.kk)) || '';
  c.rows = (o) => [ // таблица на странице объекта
    [t('Комнат', 'Бөлме саны'), o.kind === 'flat' || o.kind === 'house' || o.kind === 'dacha' ? (o.rooms === 0.5 ? t('студия', 'студия') : o.rooms) : ''],
    [t('Площадь', 'Ауданы'), c.area(o)], [t('Кухня', 'Ас үй'), o.kit ? dc(o.kit) + NB + 'м²' : ''], [t('Участок', 'Жер телімі'), c.land(o)],
    [o.kind === 'flat' || o.kind === 'room' || o.kind === 'com' ? t('Этаж', 'Қабаты') : t('Этажей', 'Қабат саны'), o.floor ? (o.floors ? (kz ? `${o.floors} қабаттың ${o.floor}-қабаты` : `${o.floor} из ${o.floors}`) : o.floor) : o.floors],
    [t('Год постройки', 'Салынған жылы'), o.year], [t('Дом', 'Үйдің материалы'), tr(MAT, o.mat, kz)], [t('Состояние', 'Жағдайы'), tr(COND, o.cond, kz)], [t('Потолки', 'Төбе биіктігі'), o.ceil ? dc(o.ceil, 2) + NB + 'м' : ''],
    [t('Санузел', 'Санторап'), tr(BATH, o.bath, kz)], [t('Мебель', 'Жиһаз'), tr(FURN, o.furn, kz)], [t('Отопление', 'Жылыту'), tr(HEAT, o.heat, kz)], [t('Жилой комплекс', 'Тұрғын үй кешені'), o.cx],
  ].filter((r) => r[1]);
  // короткое описание из полей, если своего текста на этом языке нет
  c.auto = (o) => {
    const a = [c.full(o) + (c.area(o) ? ', ' + c.area(o) : '')]; if (o.floor) a.push(kz ? `${o.floors ? o.floors + ' қабатты үйдің ' : ''}${o.floor}-қабатында` : `${o.floor} этаж${o.floors ? ' из ' + o.floors : ''}`); if (o.year) a.push(kz ? `${o.year} жылы салынған үй` : `дом ${o.year} года`); if (o.cond) a.push(tr(COND, o.cond, kz));
    return a.join(', ') + '.';
  };
  c.when = (d) => { const n = Math.round((Date.parse(d) - Date.parse(dayOf())) / 864e5); return n === 0 ? t('сегодня', 'бүгін') : n === 1 ? t('завтра', 'ертең') : n === -1 ? t('вчера', 'кеше') : dl(d, kz); };
  return c;
}
export const RU = lang(false), KK = lang(true);
export const onSite = (o) => o.st === 'on' || o.st === 'dep';
export const fit = (o, w) => { // подходит ли объект под запрос клиента
  if (!onSite(o) || !w) return false; const rent = w.t === 'rent';
  if (rent !== (o.deal === 'rent' || o.deal === 'day')) return false;
  if (w.kind && w.kind.length && !w.kind.includes(o.kind)) return false;
  if (w.rooms && w.rooms.length && (o.kind === 'flat' || o.kind === 'house') && !w.rooms.some((r) => (r === 4 ? o.rooms >= 4 : r === o.rooms))) return false;
  if (w.max && o.price && o.price > w.max * 1.05) return false; if (w.min && o.price && o.price < w.min * 0.8) return false;
  if (w.area && o.area && o.area < w.area * 0.93) return false; if (w.fl && o.floor && (o.floor === 1 || (w.fl === 'nn' && o.floors && o.floor === o.floors))) return false; if (w.pay && w.pay !== 'cash' && o.cash) return false; if (w.dist && w.dist.length && !w.dist.includes(o.dist)) return false;
  return true;
};

/* ---------- текст объявления → поля ---------- */
// район города по ориентирам, которые риелторы пишут в объявлениях
const HOOD = [['kaz', /казииту/], ['avtopark', /автопарк|детсад|променад/], ['tulen', /тюленин|детская больниц/], ['aigul', /айгул/], ['ntb', /нтб|деповск/], ['tec', /тэц/], ['depo', /депо(?!в)|дк молод/], ['city', /сити|универмаг/], ['vokzal', /вокзал|анвар/], ['sokol', /юбилейн|сокол/], ['omega', /омега/], ['nefte', /нефтебаз/], ['hleb', /хлебзавод/], ['dombyt', /дом быта/], ['diana', /прогресс|диана/], ['kunaev', /кунаев/], ['zhenis', /женис|жеңіс|(^|\D)6 ?-?(?:й|м)? ?(?:микрорайон|мкр)/], ['mkr4', /(^|\D)4 ?-?(?:й|м)? ?(?:микрорайон|мкр)/], ['mkr5', /мырза али|(^|\D)5 ?-?(?:й|м)? ?(?:микрорайон|мкр)/], ['astana', /(?:мкр|микрорайон)\S* ?[«"]?астана|астана (?:мкр|микрорайон)|(^|\D)7 ?-?(?:й|м)? ?(?:микрорайон|мкр)/], ['orda', /жана орда|жаңа орда/], ['stroitel', /строитель/], ['sv2', /северо-?восток/], ['baiterek', /(?:мкр|микрорайон)\S* ?[«"]?б[аә]йтерек/], ['samal', /самал/], ['derkul', /деркул|деркөл/], ['zach', /зачаганск|зашаған/], ['kureni', /курен[ияь]/]];
const clean = (s) => s.replace(/[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2300}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE00}-\u{FE0F}\u{25A0}-\u{25FF}\u{200D}\u{E0000}-\u{E007F}]/gu, '');
const numv = (s) => { const x = parseFloat(String(s).replace(/[\s\u00a0]/g, '').replace(',', '.')); return Number.isFinite(x) ? x : 0; };
export function parseAd(src) {
  const raw = String(src || '').replace(/\r/g, ''), s = clean(raw).replace(/\u00a0/g, ' ').replace(/(\d), (\d)(?= ?кв)/g, '$1,$2'), low = s.toLowerCase().replace(/ё/g, 'е'), o = {};
  const has = (re) => re.test(low), g = (re) => { const m = low.match(re); return m || null; };
  o.deal = has(/посуточн|сутк[иа]|тәулік/) ? 'day' : has(/сда[ею]тся|сдам(?![а-я])|сдаю|в аренду|аренда|жалға/) ? 'rent' : 'sale';
  const house = has(/(^|[^а-яә-ө])(дом|коттедж|таунхаус|особняк)([^а-яә-ө]|$)/) && !has(/комнатн\S* квартир|бөлмелі пәтер/) || has(/жер үй|үй сатыл/), landw = has(/участ(ок|ка)|жер телім/);
  o.kind = has(/квартир|пәтер|студи[яю]/) ? 'flat' : house ? 'house' : landw ? 'land' : has(/дач[аиу]|саяжай/) ? 'dacha' : has(/помещени|офис|магазин|бутик|склад|коммерч/) ? 'com' : has(/комнат[ау] в|общежит/) ? 'room' : 'flat';
  const W = { одно: 1, двух: 2, дву: 2, трех: 3, четырех: 4, пяти: 5, шести: 6 };
  let m = g(/комнат\S*\s*[:—-]\s*(\d)/) || g(/(\d)\s*[-–]?\s*(?:х|ти|ух|ех)?\s*[-–]?\s*(?:комн|бөлме)/); if (m) o.rooms = +m[1]; else if ((m = g(/(одно|двух|дву|трех|четырех|пяти|шести)\s*-?\s*комнатн/))) o.rooms = W[m[1]]; else if (has(/студи[яю]/) && o.kind === 'flat') o.rooms = 0.5;
  m = g(/(?:общ\S+ )?(?:площадь|квадратура)(?! кухн| участ)[^\d\n]{0,14}(\d+(?:[.,]\d+)?)/) || g(/(?:аудан|көлем)ы?[^\d\n]{0,10}(\d+(?:[.,]\d+)?)/) || g(/(\d+(?:[.,]\d+)?)\s*(?:м²|м2|кв\.?\s*м|м\.?\s*кв|шаршы)/); if (m) o.area = numv(m[1]);
  m = g(/кухн\S*[^\d\n]{0,14}(\d+(?:[.,]\d+)?)\s*(?:м|кв)/) || g(/площадь кухни[^\d\n]{0,6}(\d+(?:[.,]\d+)?)/); if (m) o.kit = numv(m[1]);
  m = g(/(\d+(?:[.,]\d+)?)\s*(?:сот(?:ок|ки|ка|ых|ық)?(?![а-я]))/); if (m) o.land = numv(m[1]);
  m = g(/этаж\S*\s*[:—-]?\s*(\d{1,2})\s*(?:-?й)?\s*(?:из|\/)\s*(\d{1,2})/) || g(/(\d{1,2})\s*(?:-?й|-?м)?\s*(?:\/|из|этаж\S*\s*(?:из|\/))\s*(\d{1,2})(?:[- ]*(?:этаж|эт(?![а-я])|х|ти)|\s*(?:қабат|$|[.,\n]))/) || g(/(\d{1,2})\s*қабатт\S*\s*(?:үйдің\s*)?(\d{1,2})/);
  if (m) { let [a, b] = [+m[1], +m[2]]; if (/қабатт/.test(m[0])) [a, b] = [b, a]; if (a <= b || !b) { o.floor = a; o.floors = b; } } else if ((m = g(/этаж\S*\s*[:—-]\s*(\d{1,2})/) || g(/(\d{1,2})\s*-?\s*(?:й |ый |ой )?(?:этаж|қабат)(?!н|т)/))) o.floor = +m[1];
  if (o.kind === 'house' && o.floor && !o.floors) { o.floors = o.floor; delete o.floor; }
  m = g(/(?:год\S*|построен\S*|сдан\S*)[^\d\n]{0,18}((?:19|20)\d\d)/) || g(/((?:19|20)\d\d)\s*(?:г(?![а-яё])|год|жыл)/); if (m) o.year = +m[1];
  m = low.match(/(?:цен[аы](?: аренды)?|стоимость|оплата|бағасы)[^\d\n]{0,16}(\d[\d\s.,]*)\s*(млн|миллион|млрд|тыс|мың)?/) || low.match(/(\d[\d\s.,]*)\s*(млн|миллион|тыс|мың)/) || low.match(/(\d[\d\s.]{4,})\s*(?:₸|тг|тенге|теңге)/);
  if (m) { let v = m[2] ? numv(m[1]) : numv(m[1].replace(/[.,](?=\d{3})/g, '')); if (/млн|миллион/.test(m[2] || '')) v *= 1e6; else if (/тыс|мың/.test(m[2] || '')) v *= 1e3; else if (v && v < 1000 && o.deal === 'sale') v *= 1e6; if (v >= 1000) o.price = Math.round(v); }
  m = s.match(/(?<![А-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі])(?:ЖК|жк|ТК|ТҮК)\s*[:—-]?\s*[«"“]?\s*([A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі0-9][^»"”\n,!.:;()]{1,40})/); if (m) { const x = m[1].trim().replace(/\s+(в|на|по|с|от|рядом)\s.*$/i, '').replace(/\s+/g, ' '); o.cx = x === x.toUpperCase() && /[A-ZА-Я]{3}/.test(x) ? x.toLowerCase().replace(/(^|[\s-])\S/g, (c) => c.toUpperCase()) : x; }
  const mm = [...s.matchAll(/(?<![А-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі])(?:ЖК|жк)\s*[:—-]\s*[«"“]?\s*([^»"”\n,!.;()]{2,40})/g)].pop(); if (mm) o.cx = mm[1].trim();
  m = s.match(/(?:адрес|мекен\s?-?жай\S*)\s*[:—-]\s*([^\n]{4,120})/i) || s.match(/((?:ул\.|улица|пр\.|просп\.|проспект)\s+[^\n,!]{3,40},?\s*(?:д\.|дом)?\s*\d+[а-яА-Я]?(?:\/\d+)?)/); if (m) o.addr = { ru: m[1].trim().replace(/[.,;]+$/, '') };
  m = s.match(/(?:в районе|район)\s*:?\s*([^\n]{3,140})/i) || s.match(/маңында?\s*:?\s*([^\n]{3,140})/i); if (m) { const x = m[1].replace(/["“”]([^"“”]+)["“”]/g, '«$1»').replace(/\s+,/g, ',').replace(/[\s.,;]+$/, '').trim(); if (x) o.lm = { ru: cap(x) }; }
  const hood = (z) => HOOD.map(([k, re]) => [k, z.search(re)]).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1])[0], D = hood(((o.lm || {}).ru || '').toLowerCase()) || hood(low); if (D) o.dist = D[0];
  m = s.match(/(?:состояние|жағдайы)\s*[:—-]\s*([^\n]{3,90})/i); const cd = (m ? m[1] : s).toLowerCase(); const C = [[/черновая|қара өңдеу/, 'черновая отделка'], [/предчистов/, 'предчистовая отделка'], [/чистов(ая|ой)/, 'чистовая отделка'], [/требует ремонта|ремонт требуется|без ремонта|нужен ремонт/, 'требует ремонта'], [/нов(ый|ым) ремонт|свеж(ий|им)[^\n]{0,10} ремонт|евроремонт|дизайнерск/, 'новый ремонт'], [/хорош\S*[^\n]{0,16} ремонт|ремонт\s*:?\s*хорош/, 'хороший ремонт'], [/косметическ/, 'косметический ремонт'], [/средн\S* ремонт|ремонт\s*:?\s*средн/, 'средний ремонт'], [/с ремонтом|жөндеу|ремонт сделан/, 'хороший ремонт']].find((x) => x[0].test(cd)); if (C) o.cond = C[1];
  m = g(/потол\S*[^\d\n]{0,12}(\d[.,]\d{1,2})/); if (m) o.ceil = numv(m[1]);
  if (has(/раздельн\S* санузел|санузел\S*\s*[:—-]?\s*(?:санузел\s*)?(?:раздел|сур(?![а-я]))/)) o.bath = 'раздельный'; else if (has(/совмещ\S* санузел|санузел\S*\s*[:—-]?\s*(?:санузел\s*)?(?:совмещ|сус(?![а-я]))/)) o.bath = 'совмещённый'; else if (has(/(два|2|3) санузл/)) o.bath = 'два и больше';
  const mt = [[/кирпич/, 'кирпич'], [/монолит/, 'монолит'], [/панел/, 'панель'], [/газоблок/, 'газоблок'], [/ракуш/, 'ракушечник'], [/сырец|сырцов/, 'сырец']].find((x) => x[0].test(low)); if (mt) o.mat = mt[1];
  if (has(/полностью меблир|с мебелью|мебель есть|жиһазымен/)) o.furn = 'полностью'; else if (has(/без мебели/)) o.furn = 'без мебели'; else if (has(/частично меблир/)) o.furn = 'частично';
  const H = { ac: /кондиционер/, kit: /кухонн\S* гарнитур/, tech: /бытов\S* техник/, glass: /(?<!не )застекл[её]н/, lodj: /лоджи/, iso: /комнаты изолир|изолированн\S* комнат/, store: /кладов/, dom: /домофон/, lift: /лифт/, play: /детск\S* площадк/, under: /подземн\S* парк|паркинг/, park: /парковк|автостоянк/, yard: /закрыт\S* двор/, cam: /видеонаблюд/, guard: /охран/, warm: /т[её]пл\S* пол|пол\S* (?:везде )?(?:т[её]пл|утепл)/, garage: /гараж/, bath: /(^|[^а-я])бан[яю](?![а-я])/ }; o.has = Object.keys(H).filter((k) => H[k].test(low)); if (o.kind === 'house' || o.kind === 'land') { if (has(/газ(?![а-я])/)) o.has.push('gas'); if (has(/вода/)) o.has.push('water'); if (has(/свет(?![а-я])/)) o.has.push('light'); } if (!o.has.length) delete o.has;
  if (has(/только наличн|наличный расч[её]т|за наличные/)) o.cash = 1; else if (has(/ипотек/) && !has(/ипотек\S* не|кроме ипотек/)) o.mort = 1; if (has(/торг(?!ов)|саудаласу/)) o.barg = 1; if (has(/обмен|айырбас/) && !has(/без обмена|обмен не/)) o.swap = 1;
  m = raw.match(/https?:\/\/\S*(?:instagram\.com\/(?:p|reel)|youtu|tiktok)\S*/i); if (m) o.vid = m[0];
  // описание: живые фразы без заголовка, таблицы, телефонов и подписи агентства
  const line = raw.replace(/[\u{1F000}-\u{1FAFF}\u{2300}-\u{27BF}\u{2B00}-\u{2BFF}\u{25A0}-\u{25FF}]\u{FE0F}?/gu, '\n');
  const body = clean(line).replace(/\u00a0/g, ' ').split('\n').map((x) => cap(x.trim().replace(/^[-–—•*+\s]+/, '').replace(/\s+([,.!])/g, '$1').trim())).filter((x) => x && !/^[\p{L}\s.()/]{2,34}\s*(:\s*\S|—\s*\d)/u.test(x) && !/^[\p{L} ]{3,24}:$/u.test(x) && !/^\d[\d\s.,/]*\s*(₸|тг|тенге|м²|м2|кв|этаж|сот|млн|тыс)/i.test(x) && !/^#/.test(x) && !/(звоните|пишите|телефон|whatsapp|ватсап|подробност|https?:|\+?[78][\s(-]*7\d\d)/i.test(x) && !/агентств\S* недвижимости/i.test(x) && !/^(?:срочная )?(?:прода[её]тся|сда[её]тся|предлагает)/i.test(x) && !/^(?:(?:только )?наличный расч|рассмотрим ипотек|торг|услуги агентства)/i.test(x) && !/^(?:санузел|этаж|год постройки|общ\S+ (?:квадратура|площадь)|цена|в (?:панельном|кирпичном|монолитном) доме)/i.test(x) && !(x === x.toUpperCase() && /[А-ЯA-Z]{4}/.test(x)));
  const tx = body.map((x) => (/[.!?…]$/.test(x) ? x : x + '.')).join(' ').replace(/!+/g, '.').replace(/\s+—\s+(?=заезжай)/g, ', ').replace(/\.{2,}/g, '.').replace(/\s{2,}/g, ' ').trim(); if (tx.length > 12) o.tx = /[әғқңөұүһі]/i.test(tx) ? { kk: tx } : { ru: tx };
  Object.keys(o).forEach((k) => { if (!o[k] && o[k] !== 0.5) delete o[k]; }); return o;
}

/* ---------- поля → текст для Instagram и WhatsApp, в том виде, как пишет «Уют» ---------- */
export function makeAd(o, cfg = CFG, url = '', kz = false) {
  const c = kz ? KK : RU, t = c.t, L = [], rent = o.deal === 'rent' || o.deal === 'day', nm = c.name(o).replace(/\u00a0/g, ' '), add = (a, b) => { if (b) L.push(`${a}: ${b}`); };
  L.push('🔑 ' + (kz ? `${nm} ${rent ? 'жалға беріледі' : 'сатылады'}` : `${rent ? 'Сдаётся' : 'Продаётся'} ${o.kind === 'flat' || o.kind === 'room' ? nm.toLowerCase() : nm[0].toLowerCase() + nm.slice(1)}`)); if (o.cx) add(t('ЖК', 'ТҮК'), o.cx);
  add(t('Район', 'Аудан'), c.lm(o) || c.dist(o)); add(t('Адрес', 'Мекенжайы'), c.addr(o)); add(t('Материал стен', 'Үйдің материалы'), tr(MAT, o.mat, kz)); add(t('Год постройки', 'Салынған жылы'), o.year);
  if (o.floor) add(t('Этаж', 'Қабаты'), o.floors ? `${o.floor}/${o.floors}` : o.floor); add(t('Площадь', 'Ауданы'), c.area(o)); add(t('Кухня', 'Ас үй'), o.kit ? dc(o.kit) + ' м²' : ''); add(t('Участок', 'Жер телімі'), c.land(o)); add(t('Санузел', 'Санторап'), tr(BATH, o.bath, kz)); add(t('Ремонт', 'Жөндеуі'), tr(COND, o.cond, kz).replace(/ ремонт$| жөндеу$/, ''));
  const d = c.tx(o); if (d && (!kz || (o.tx && o.tx.kk))) L.push('', d.split('\n')[0]);
  L.push('', `💰 ${t('Цена', 'Бағасы')}: ${c.price(o)}`); const ex = [o.mort && t('Рассмотрим ипотеку', 'Ипотеканы қараймыз'), o.cash && t('Наличный расчёт', 'Қолма-қол есеп айырысу'), o.barg && t('Торг есть', 'Саудаласуға болады'), o.swap && t('Возможен обмен', 'Айырбас мүмкін')].filter(Boolean); if (ex.length) L.push(ex.join('. '));
  if (url) L.push(`📷 ${t('Все фото', 'Барлық фото')}: ${url}`); L.push(`📲 ${phf(cfg.phone)}`, '', t('Агентство недвижимости «Уют», Уральск', '«Уют» жылжымайтын мүлік агенттігі, Орал'));
  return L.join('\n').replace(/\u00a0/g, ' ');
}
