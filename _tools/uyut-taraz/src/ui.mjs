// Общие кусочки: цены, подписи, иконки, карточки, двери. Работают и при сборке, и в браузере.
import { ORG, MKR, PLACES, SM } from './data.mjs';
import { doorKind } from './doors.mjs';
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NB = '\u00a0';
export const nbu = (x) => x.replace(/(\d) (м²|м|сот[а-яқ]*|га|млн|₸|этаж[а-я]*|қабат[а-я]*|комнат[а-я]*|бөлме[а-я]*)(?![а-яёқ])/g, '$1' + NB + '$2'); // число и единица не расходятся по строкам
export const nf = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, NB);
export const dec = (n, d = 1) => String(Math.round(n * 10 ** d) / 10 ** d).replace('.', ',');
export const mln = (p) => dec(p / 1e6, p < 1e6 ? 2 : 1);
export const ann = (s, r, n) => { const i = r / 1200; return s <= 0 ? 0 : i ? s * i / (1 - Math.pow(1 + i, -n)) : s / n; };
export const pv = (p, r, n) => { const i = r / 1200; return p <= 0 ? 0 : i ? p * (1 - Math.pow(1 + i, -n)) / i : p * n; };
export const dg = (s) => String(s || '').replace(/\D/g, '');
export const pl = (n, a, b, c) => { const x = n % 100, y = n % 10; return x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c; };
const MR = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MN = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const MK = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];

const I = {
  heart: '<path d="M12 20.500S3.500 15.600 3.500 9.300A4.700 4.700 0 0 1 12 6.600a4.700 4.700 0 0 1 8.500 2.700c0 6.300-8.500 11.200-8.500 11.200Z"/>', phone: '<path d="M6.500 3.500h3l1.600 4.200-2 1.500a12 12 0 0 0 5.700 5.700l1.500-2 4.200 1.600v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200Z"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.300"/><circle cx="9" cy="17" r="2.300"/>', key: '<circle cx="8" cy="15.500" r="4.500"/><path d="m11.300 12.200 8.200-8.200M16 7.500l2.800 2.800"/>', tag: '<path d="M12.600 3.500h7.900v7.900L11 20.900 3.100 13Z"/><circle cx="16.500" cy="7.500" r="1.300"/>',
  map: '<path d="m9 5-5.500 2.500v12L9 17l6 2.500 5.500-2.500V5L15 7.500Z"/><path d="M9 5v12M15 7.500v12"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', r: '<path d="m9.500 5.500 6.500 6.500-6.500 6.500"/>', l: '<path d="M14.500 5.500 8 12l6.500 6.500"/>', up: '<path d="m5.500 14.500 6.500-6.500 6.500 6.500"/>', dn: '<path d="m5.500 9.500 6.500 6.500 6.500-6.500"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.500 5.500 3.500-5.500 3.500Z" fill="currentColor"/>', share: '<path d="M12 15V4M8 7.500 12 3.500l4 4M5 12.500V20h14v-7.500"/>', cal: '<path d="M4 6.500h16V20H4zM4 10.500h16M8 4v4M16 4v4"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', out: '<path d="M14 4.500h5.500V10M19.500 4.500 11 13M10 6H4.500v13.500H18V14"/>', plan: '<path d="M4 4h16v16H4zM4 13h7M11 9v11M15 4v6h5"/>',
  ig: '<rect x="4" y="4" width="16" height="16" rx="4.500"/><circle cx="12" cy="12" r="3.600"/><circle cx="16.600" cy="7.400" r=".9" fill="currentColor"/>', copy: '<path d="M9 9h11v11H9zM6 15H4V4h11v2"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', home: '<path d="m3.500 11.500 8.500-7 8.500 7M6 10v10h12V10"/>', pin: '<path d="M12 21s6.500-6.200 6.500-11a6.500 6.500 0 0 0-13 0c0 4.800 6.500 11 6.500 11Z"/><circle cx="12" cy="10" r="2.300"/>', gift: '<path d="M4 9.500h16V20H4zM12 9.500V20M4 13.500h16"/>', book: '<path d="M5 4.500h10.500A3.500 3.500 0 0 1 19 8v12H8a3 3 0 0 1-3-3Z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>', pct: '<path d="M18.500 5.500l-13 13"/><circle cx="7.500" cy="7.500" r="2.500"/><circle cx="16.500" cy="16.500" r="2.500"/>', lock: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>',
  wa: '<path fill="currentColor" stroke="none" d="M12 2.800a9.100 9.100 0 0 0-7.800 13.800L3 21.200l4.700-1.200A9.100 9.100 0 1 0 12 2.800Zm0 16.600a7.500 7.500 0 0 1-3.800-1l-.3-.2-2.800.7.700-2.700-.2-.3A7.500 7.500 0 1 1 12 19.400Zm4.100-5.600c-.2-.1-1.300-.7-1.500-.7-.2-.1-.4-.1-.5.100l-.7.900c-.1.200-.3.200-.5.100-1.300-.6-2.100-1.100-2.900-2.600-.2-.4.200-.4.600-1.100.1-.1 0-.3 0-.4l-.7-1.600c-.2-.4-.4-.4-.5-.4h-.5a.9.900 0 0 0-.6.300 2.700 2.700 0 0 0-.8 2c0 1.200.9 2.300 1 2.500.1.200 1.700 2.600 4.100 3.600 1.500.7 2.100.7 2.900.6.500-.1 1.300-.6 1.500-1.100.200-.500.200-1 .100-1.100l-.500-.300Z"/>',
};
export const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;

const has = (a, b) => a.replace(/\u00a0/g, ' ').includes(b.replace(/\u00a0/g, ' '));
const DR = { 'Центр': 'Орталық' }; Object.values(PLACES).forEach(([a, b]) => { DR[a] = b; });
export const mkrOf = (o) => { const m = /^(\d+)\s*мкр/.exec(o.district || ''); return m ? +m[1] : 0; };
export const mkr = (n) => MKR.find((m) => m[0] === n);

export function ctx(lang, base, home, live = {}) { // base: корень файлов сайта, home: корень языка
  const kz = lang === 'kz', t = (a, b) => (kz ? b : a);
  const S = { api: '', pre: [], ...live };
  const c = {
    lang, kz, t, base, home, S, org: { ...ORG, ...(live.org || {}) },
    img: (k) => (/^(https?:|data:)/.test(k) ? k : /^g\//.test(k) ? base + k : S.api + '/p/' + k),
    url: (o) => home + 'o/' + (S.pre.includes(o.id) ? o.id + '/' : '?id=' + o.id),
    price: (o) => (o.price ? nf(o.price) + NB + '₸' + (o.deal === 'rent' ? t(o.rent_period === 'day' ? ' в сутки' : ' в месяц', o.rent_period === 'day' ? ' тәулігіне' : ' айына') : '') : t('Цена по запросу', 'Бағасын сұраңыз')),
    rooms: (n) => (kz ? `${n} бөлме` : `${n}${NB}${pl(n, 'комната', 'комнаты', 'комнат')}`),
    kind: (o) => t({ flat: 'Квартира', house: 'Дом', land: 'Участок', commercial: 'Помещение', business: 'Бизнес' }[o.kind], { flat: 'Пәтер', house: 'Үй', land: 'Жер телімі', commercial: 'Коммерциялық үй-жай', business: 'Бизнес' }[o.kind]),
    title: (o) => (kz && o.title_kz) || o.title || (o.kind === 'flat' ? (o.rooms ? t(`${o.rooms}-комнатная квартира`, `${o.rooms} бөлмелі пәтер`) : t('Квартира', 'Пәтер')) : o.kind === 'house' && o.rooms ? t(`Дом, ${o.rooms} ${pl(o.rooms, 'комната', 'комнаты', 'комнат')}`, `${o.rooms} бөлмелі үй`) : c.kind(o)),
    floor: (o) => (o.floor ? (kz ? `${o.floor}${o.floors ? '/' + o.floors : ''}-\u2060қабат` : `${o.floor}${o.floors ? '/' + o.floors : ''}${NB}этаж`) : ''),
    land: (o) => (o.land ? (o.land >= 100 ? dec(o.land / 100, 2) + NB + 'га' : dec(o.land) + NB + t(pl(Math.round(o.land), 'сотка', 'сотки', 'соток'), 'сотық')) : ''),
    area: (o) => (o.area ? dec(o.area) + NB + 'м²' : ''),
    dist: (o) => { const d = o.district || ''; if (!d) return ''; const n = mkrOf(o), m = n && mkr(n); return m ? t(`${n} мкр ${m[1]}`, `${n} ш/а ${m[2]}`) : t(d, DR[d] || d); },
    addr: (o) => (kz && o.address_kz) || o.address || '',
    place: (o) => { const a = c.addr(o), d = c.dist(o), n = mkrOf(o), m = n && mkr(n); if (!a) return d; if (!d) return a; if (m && a.includes(kz ? m[2] : m[1])) return a.replace(kz ? m[2] + ' ш/а' : 'мкр ' + m[1], d); return d + ', ' + a; },
    facts: (o) => [o.kind === 'flat' && o.rooms ? c.rooms(o.rooms) : '', c.area(o), c.land(o) && (o.kind === 'house' ? t('участок ', 'жері ') : '') + c.land(o), c.floor(o)].filter(Boolean),
    date: (ts) => { const d = new Date(ts); return kz ? `${d.getDate()} ${MK[d.getMonth()]}` : `${d.getDate()} ${MR[d.getMonth()]}`; },
    my: (ts) => { const d = new Date(ts); return kz ? `${d.getFullYear()} ж. ${MK[d.getMonth()]}` : `${MN[d.getMonth()]} ${d.getFullYear()}`; },
    pay: (n) => nf(Math.round(n / 1000) * 1000) + NB + '₸',
  };
  c.agent = (o) => (S.team || []).find((a) => a.id === o.agent) || {};
  c.waOf = (o) => dg((o && c.agent(o).wa) || (o && c.agent(o).phone)) || c.org.wa;
  c.wa = (text, num) => `https://wa.me/${dg(num || c.org.wa)}?text=${encodeURIComponent(text)}`;
  c.waObj = (o, q) => { const u = typeof location === 'undefined' ? '' : new URL(c.url(o), location.href).href; return c.wa(t(`Здравствуйте! ${q || 'Интересует объект'}: ${c.title(o)}, ${[c.place(o), c.price(o)].filter(Boolean).join(', ')}. ${u}`, `Сәлеметсіз бе! ${q || 'Мына нысан қызықтырады'}: ${c.title(o)}, ${[c.place(o), c.price(o)].filter(Boolean).join(', ')}. ${u}`), c.waOf(o)); };
  return c;
}

// Номерок: синяя эмаль с белой рамкой
export const plate = (a, b, cls = '') => `<b class="en ${cls}"><i>${a}</i>${b ? `<small>${b}</small>` : ''}</b>`;
const POS = { DfzCRRGDaRw: '38%', DdO0X3xjbUA: '58%', 'DcQQ_IdDai-': '20%', DV3X7koDQMd: '42%', DVIYQrkDaJv: '44%', 'DU-fq-EDeXb': '38%', DUf57WfDdaw: '52%', DW5wk_DjQip: '62%' };
export const focus = (o) => (POS[o.code] ? ` style="object-position:${POS[o.code]} 50%"` : '');
export const small = (p) => p.t || p.b;

export function leaf(c, o, k) {
  const n = o.price ? (o.deal === 'rent' ? plate(dec(o.price / 1000, 0), c.t('тыс ₸', 'мың ₸')) : plate(mln(o.price), c.t('млн ₸', 'млн ₸'))) : plate('?', c.t('цена', 'баға'));
  if (k === 'gate') return `<span class="leaf l"><svg><use href="#d-gate"/></svg>${n}<s></s></span><span class="leaf r"><svg><use href="#d-gate"/></svg><s></s></span>`;
  if (k === 'bar') return `<span class="boom"><i></i></span>${n}`;
  return `<span class="leaf"><svg><use href="#d-${k}"/></svg>${n}<s></s></span>`;
}
// Дверь на площадке: нажал, открылась, за ней фото квартиры
export function door(c, o, st = '') {
  const [k, col] = doorKind(o), p = (o.photos || [])[0], t = c.t;
  const lab = `${c.title(o)}, ${c.place(o)}, ${c.price(o)}`;
  const inner = p ? `<img src="${esc(c.img(small(p)))}" alt="" loading="${st ? 'eager' : 'lazy'}" decoding="async"${focus(o)}>` : `<span class="nop">${ic('play')}${t('Фото скоро', 'Фото жақында')}</span>`;
  return `<article class="dr ${k} ${st}" data-id="${o.id}"${col ? ` style="--c:${col}"` : ''}><button type="button" class="fr" data-a="door" aria-expanded="false" aria-label="${esc(t('Открыть дверь: ', 'Есікті ашу: ') + lab)}"><span class="hole">${inner}${leaf(c, o, k)}</span></button><i class="spill"></i><svg class="mat" aria-hidden="true"><use href="#d-mat"/></svg>
<div class="cap"><b class="pr">${c.price(o)}</b><span>${o.kind === 'flat' ? c.facts(o).slice(0, 2).join(', ') : esc(c.title(o))}</span><span>${esc(o.kind === 'flat' ? c.dist(o) || c.addr(o) : c.facts(o).filter((x) => !has(c.title(o), c.land(o) || '~') || !has(x, c.land(o))).join(', ') || c.place(o))}</span><a class="go" href="${c.url(o)}" data-vt="${o.id}">${t('Зайти', 'Кіру')}${ic('r')}</a></div></article>`;
}
export const askDoor = (c) => { const t = c.t; return `<article class="dr ask" style="--c:#1F6F54"><button type="button" class="fr" data-a="door" aria-expanded="false" aria-label="${t('Открыть дверь: не нашли свою квартиру', 'Есікті ашу: өз пәтеріңізді таппадыңыз ба')}"><span class="hole"><span class="hi"><b>${t('Не нашли свою?', 'Өзіңіздікі жоқ па?')}</b>${t('Напишите, что ищете. Подберём и сообщим, как только появится.', 'Не іздейтініңізді жазыңыз. Таңдап береміз, шыққанда бірден хабарлаймыз.')}</span><span class="leaf"><svg><use href="#d-leather"/></svg>${plate('?', t('ваша', 'сіздікі'))}<s></s></span></span></button><i class="spill"></i><svg class="mat" aria-hidden="true"><use href="#d-mat"/></svg>
<div class="cap"><b class="pr">${t('Ваша дверь', 'Сіздің есігіңіз')}</b><span>${t('Район, комнаты, бюджет', 'Аудан, бөлме, бюджет')}</span><span>${t('ответим в WhatsApp', 'WhatsApp-та жауап береміз')}</span><button type="button" class="go" data-a="pick">${t('Оставить заявку', 'Өтінім қалдыру')}${ic('r')}</button></div></article>`; };

export function floorKey(o) { return o.kind === 'house' || o.kind === 'land' ? 'y' : o.floor ? String(o.floor) : o.kind === 'commercial' || o.kind === 'business' ? '1' : 'y'; }
export function floors(items) { // этажи, на которых что-то продаётся, сверху вниз
  const m = {}; [...items].sort((a, b) => (a.price || 1e12) - (b.price || 1e12)).forEach((o) => { (m[floorKey(o)] = m[floorKey(o)] || []).push(o); });
  const ks = Object.keys(m).filter((k) => k !== 'y').sort((a, b) => b - a); if (m.y) ks.push('y');
  const best = ks.filter((k) => k !== 'y').sort((a, b) => m[b].length - m[a].length || b - a)[0] || ks[0];
  return { m, ks, best };
}
export const landing = (c, items, f) => items.map((o, i) => door(c, o, i === 0 ? 'ajar' : '')).join('') + askDoor(c);

export function tags(c, o) {
  const t = c.t, a = [];
  if (o.status === 'sold') return `<span class="tg sold">${t('Продано', 'Сатылды')}</span>`;
  if (o.status === 'deposit') a.push(['dep', t('Задаток', 'Кепілақы')]);
  if (o.urgent) a.push(['hot', t('Срочно', 'Шұғыл')]);
  if (o.mortgage) a.push(['', t('Ипотека', 'Ипотека')]);
  if (o.exchange) a.push(['', t('Обмен', 'Айырбас')]);
  if (o.bargain) a.push(['', t('Торг', 'Саудалы')]);
  return a.slice(0, 3).map(([k, x]) => `<span class="tg ${k}">${x}</span>`).join('');
}
// Карточка в каталоге
export function card(c, o, eager) {
  const p = (o.photos || [])[0], t = c.t, [k, col] = doorKind(o), reel = /\/reel\//.test(o.video || '');
  const pic = p ? `<img src="${esc(c.img(small(p)))}" alt="${esc(c.title(o) + ', ' + c.place(o))}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${focus(o)}>` : `<span class="shut" style="--c:${col || '#4A3226'}"><svg><use href="#d-${k === 'gate' || k === 'bar' ? 'wood' : k}"/></svg></span>`;
  return `<article class="cd" data-id="${o.id}"><a href="${c.url(o)}" data-vt="${o.id}"><span class="ph">${pic}${o.rooms && o.kind === 'flat' ? plate(o.rooms, '', 'rm') : ''}${reel ? `<span class="vd">${ic('play')}${t('видео', 'бейне')}</span>` : (o.photos || []).length > 1 ? `<span class="vd">${o.photos.length} ${t('фото', 'фото')}</span>` : ''}</span><b class="pr">${c.price(o)}</b><span class="nm">${esc(o.kind === 'flat' && !o.title ? c.facts(o).join(', ') : c.title(o))}</span><span class="pl">${esc(o.kind === 'flat' && !o.title ? c.place(o) : [...c.facts(o).filter((x) => !(o.land && has(c.title(o), c.land(o)) && has(x, c.land(o)))), c.place(o)].filter(Boolean).slice(0, 3).join(', '))}</span><span class="tgs">${tags(c, o)}</span></a>${favBtn(c, o)}</article>`;
}
export const favBtn = (c, o) => `<button type="button" class="fv" data-a="fav" data-id="${o.id}" aria-pressed="false" aria-label="${c.t('В избранное', 'Таңдаулыға')}">${ic('heart')}</button>`;

export const smLine = (c) => `<a class="smk" href="https://wa.me/${SM.wa}?text=${encodeURIComponent(c.t('Здравствуйте! Хочу похожий сайт для бизнеса', 'Сәлеметсіз бе! Бизнесіме осындай сайт керек'))}" target="_blank" rel="noopener"><b>${c.t('Хотите похожий сайт для бизнеса?', 'Бизнесіңізге осындай сайт керек пе?')}</b><span>${SM.phone}</span></a>`;
