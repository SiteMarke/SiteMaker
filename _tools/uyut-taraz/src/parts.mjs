// Блоки страниц: первый экран, подбор, карта, цены похожих квартир, проданные, директор, заявки.
import { esc, nf, dec, mln, pl, ic, card, line, mkrOf, mkr, dg, tags, small } from './ui.mjs';
import { MKR, PLACES } from './data.mjs';

export const live = (it) => it.filter((o) => o.status === 'active' || o.status === 'deposit');
const hasPh = (o) => ((o.photos || []).length ? 1 : 0);
// сначала объекты с фото, внутри новые раньше старых
export const order = (L) => [...L].sort((a, b) => hasPh(b) - hasPh(a) || b.created - a.created);
export const pic = (c, p, sizes, eager, alt = '') => `<img src="${esc(c.img(small(p)))}"${p.t && p.t !== p.b ? ` srcset="${esc(c.img(p.t))} 800w, ${esc(c.img(p.b))} ${p.w || 1200}w" sizes="${sizes}"` : ''} alt="${esc(alt)}" loading="${eager ? 'eager' : 'lazy'}"${eager ? ' fetchpriority="high"' : ''} decoding="async">`;

/* ---------- первый экран ---------- */
const PRICES = [12, 15, 18, 20, 25, 30, 40, 50];
export const optP = (c) => `<option value="">${c.t('Любая', 'Кез келген')}</option>${PRICES.map((x) => `<option value="${x}">${c.t(`до ${x} млн ₸`, `${x} млн ₸ дейін`)}</option>`).join('')}`;
export const optD = (c, items) => { const L = [...new Set(live(items).map((x) => x.district).filter(Boolean))].sort((a, b) => (parseInt(a) || 99) - (parseInt(b) || 99) || a.localeCompare(b, 'ru')); return `<option value="">${c.t('Любой', 'Кез келген')}</option>${L.map((d) => `<option value="${esc(d)}">${esc(c.dist({ district: d }))}</option>`).join('')}`; };
export const cnt = (c, n) => c.t(`${n} ${pl(n, 'объект', 'объекта', 'объектов')}`, `${n} нысан`);
export function finder(c, items) {
  const t = c.t, n = live(items).length, S = (name, l, o) => `<label class="fd"><span>${l}</span><select name="${name}">${o}</select></label>`;
  return `<form class="find" action="${c.home}kupit/">${S('k', t('Что ищете', 'Не іздейсіз'), [['', t('Любой тип', 'Кез келген')], ['flat', t('Квартира', 'Пәтер')], ['house', t('Дом', 'Үй')], ['land', t('Участок', 'Жер телімі')], ['commercial', t('Помещение', 'Коммерциялық')]].map(([v, l]) => `<option value="${v}">${l}</option>`).join(''))}${S('r', t('Комнат', 'Бөлме саны'), `<option value="">${t('Любое число', 'Кез келген')}</option>${[1, 2, 3].map((r) => `<option value="${r}">${r}</option>`).join('')}<option value="4">${t('4 и больше', '4 және одан көп')}</option>`)}${S('p', t('Цена', 'Бағасы'), optP(c))}${S('d', t('Район', 'Аудан'), optD(c, items))}<button class="btn" type="submit"><span data-n>${t(`Показать ${cnt(c, n)}`, `${n} нысанды көрсету`)}</span></button></form>`;
}
const star = (items) => live(items).filter((o) => (o.photos || []).length > 2 && o.kind === 'flat' && o.deal !== 'rent').sort((a, b) => (b.price || 0) - (a.price || 0))[0]; // крупное фото наверху: самая дорогая квартира, у которой есть снимки
export function hero(c, items) {
  const t = c.t, f = star(items);
  return `<section class="hero" data-b="hero"><div class="w"><div class="hg"><div class="hx"><h1>${t('Недвижимость в Таразе', 'Тараздағы жылжымайтын мүлік')}</h1><p>${t('Квартиры, дома и участки с фото и ценой. Агентство «Уют» показывает объекты и ведёт сделку до получения ключей.', 'Фотосы мен бағасы көрсетілген пәтер, үй және жер телімдері. «Уют» агенттігі нысанды көрсетіп, мәмілені кілт алғанға дейін жүргізеді.')}</p></div>${f ? `<a class="hf" href="${c.url(f)}">${pic(c, f.photos[0], '(min-width:900px) 620px, 100vw', 1, c.title(f))}<span class="hc"><b>${c.price(f)}</b><span>${esc(line(c, f))}, ${esc(c.place(f))}</span></span></a>` : ''}</div>${finder(c, items)}</div></section>`;
}
export function feed(c, items, n = 6) {
  const L = live(items), t = c.t, f = star(items), R = order(L); if (f && R.length > n) R.push(R.splice(R.indexOf(f), 1)[0]);
  return `<div class="hd2 row"><h2>${t('Объекты в продаже', 'Сатылымдағы нысандар')}</h2><a class="all" href="${c.home}kupit/">${t(`Все ${cnt(c, L.length)}`, `Барлық ${L.length} нысан`)}</a></div><div class="grid">${R.slice(0, n).map((o) => card(c, o)).join('')}</div>`;
}
export function services(c) {
  const t = c.t;
  return `<div class="srv"><article><h3>${t('Купить', 'Сатып алу')}</h3><p>${t('Подберём варианты под ваш бюджет и район, договоримся с хозяевами и покажем.', 'Бюджетіңіз бен ауданыңызға сай нұсқаларды таңдап, иелерімен келісіп, көрсетеміз.')}</p><button type="button" class="lk" data-a="pick">${t('Оставить заявку на подбор', 'Іздеуге өтінім қалдыру')}</button></article><article><h3>${t('Продать', 'Сату')}</h3><p>${t('Сделаем фото, разместим объявление на сайте и в Instagram, проведём показы.', 'Фотоға түсіріп, хабарландыруды сайтқа және Instagram-ға орналастырамыз, көрсетілімдерді өткіземіз.')}</p><a class="lk" href="${c.home}prodat/">${t('Узнать цену недвижимости', 'Мүліктің бағасын білу')}</a></article><article><h3>${t('Оформить сделку', 'Мәмілені рәсімдеу')}</h3><p>${t('Сопроводим до конца: документы, расчёт, передача ключей. Консультация бесплатная.', 'Соңына дейін сүйемелдейміз: құжат, есеп айырысу, кілт тапсыру. Кеңес тегін.')}</p><button type="button" class="lk" data-a="ask">${t('Задать вопрос', 'Сұрақ қою')}</button></article></div>`;
}

/* ---------- карта ---------- */
export const legend = (c) => `<p class="lgd"><span><i class="on"></i>${c.t('в продаже', 'сатылымда')}</span><span><i></i>${c.t('продано', 'сатылды')}</span><small>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></small></p>`;
export const numbers = (c) => `<div class="nums">${MKR.map(([n, a, b]) => `<button type="button" data-a="mk" data-n="${n}"><b>${n}</b>${c.t(a, b)}</button>`).join('')}</div>`; // список номеров работает и без карты
export function mapBox(c, full) {
  const t = c.t;
  return `<div class="map${full ? ' full' : ''}" data-map${full ? ' data-full' : ''}><div class="mv" role="img" aria-label="${t('Карта Тараза с объектами', 'Тараздың нысандар картасы')}"></div><div class="mp"></div>${full ? `<div class="zm"><button type="button" data-a="zi" aria-label="${t('Приблизить', 'Жақындату')}">${ic('plus')}</button><button type="button" data-a="zo" aria-label="${t('Отдалить', 'Алыстату')}">${ic('minus')}</button></div>` : ''}</div>`;
}
export function mkPanel(c, n, items, sold) { // что известно про выбранный микрорайон
  const t = c.t, m = mkr(n); if (!m) {
    const G = new Map(); live(items).forEach((o) => { if (o.district) G.set(o.district, (G.get(o.district) || 0) + 1); });
    return `<p class="hint">${t('На метках цена в миллионах тенге. Нажмите, чтобы открыть объект.', 'Белгілердегі баға миллион теңгемен көрсетілген. Нысанды ашу үшін басыңыз.')}</p><ul class="dsl">${[...G].sort((a, b) => b[1] - a[1] || (parseInt(a[0]) || 99) - (parseInt(b[0]) || 99)).slice(0, 8).map(([d, k]) => `<li><a href="${c.home}kupit/?d=${encodeURIComponent(d)}"><span>${esc(c.dist({ district: d }))}</span><b>${k}</b></a></li>`).join('')}</ul>`;
  }
  const A = live(items).filter((o) => mkrOf(o) === n), Z = sold.filter((o) => mkrOf(o) === n), nm = c.t(`${n} мкр ${m[1]}`, `${n} ш/а ${m[2]}`);
  return `<h3>${esc(nm)}</h3>${n === 14 ? `<p class="hint">${t('Раньше Әулиеата', 'Бұрынғы Әулиеата')}</p>` : ''}${A.length ? `<ul class="mkl">${A.map((o) => `<li><a href="${c.url(o)}"><b>${c.price(o)}</b><span>${esc(line(c, o))}</span></a></li>`).join('')}</ul>` : `<p class="hint">${t('Сейчас здесь ничего не продаём.', 'Қазір мұнда сатылымда ештеңе жоқ.')} <button type="button" class="lk" data-a="pick" data-d="${n}">${t('Сообщить, когда появится', 'Шыққанда хабарлау')}</button></p>`}${Z.length ? `<p class="mz">${t('Уже продали здесь', 'Мұнда сатылғаны')}: ${Z.slice(0, 4).map((o) => esc([o.kind === 'flat' ? c.rooms(o.rooms) : c.title(o), o.price ? mln(o.price) + '\u00a0млн\u00a0₸' : '', new Date(o.sold_at || o.created).getFullYear()].filter(Boolean).join(', '))).join('; ')}.</p>` : ''}`;
}

/* ---------- цены похожих квартир ---------- */
export function comps(items, sold, d, r) { // d: номер микрорайона или ключ места, r: комнаты
  const all = [...live(items), ...sold].filter((o) => o.kind === 'flat' && o.price && o.deal !== 'rent'), m = mkr(d) || null, p = m ? null : PLACES[d];
  const cx = m ? m[3] : p && p[2], cy = m ? m[4] : p && p[3], here = (o) => (m ? mkrOf(o) === d : (o.district || '') === (p || [])[0]);
  const far = (o) => { if (here(o)) return 0; const q = mkr(mkrOf(o)); const x = o.x ?? (q && q[3]), y = o.y ?? (q && q[4]); return x == null || cx == null ? 9e3 : Math.hypot(x - cx, y - cy); };
  return all.map((o) => ({ o, near: here(o), s: far(o) + Math.abs((o.rooms || 0) - r) * 420 + (o.status === 'sold' ? (Date.now() - o.created) / 864e5 * .35 : 0) })).filter((x) => Math.abs((x.o.rooms || 0) - r) <= 1 && x.s < 2600).sort((a, b) => a.s - b.s).slice(0, 5);
}
export function neigh(c, items, sold, d = 9, r = 3) {
  const t = c.t, L = comps(items, sold, d, r);
  if (!L.length) return `<p class="hint">${t('Похожих объявлений у нас не было. Напишите, оценим отдельно.', 'Бізде ұқсас хабарландыру болған жоқ. Жазыңыз, бөлек бағалаймыз.')}</p>`;
  return `<ul class="nb">${L.map(({ o }) => `<li><b>${mln(o.price)}&nbsp;млн&nbsp;₸</b><span>${esc([c.rooms(o.rooms), c.area(o), c.floor(o)].filter(Boolean).join(', '))}<small>${esc(c.place(o))}</small></span><em class="${o.status === 'sold' ? 'z' : ''}">${o.status === 'sold' ? t('Продано', 'Сатылды') : t('В продаже', 'Сатылымда')}<small>${c.my(o.sold_at || o.created)}</small></em></li>`).join('')}</ul>`;
}
export function neighBox(c, items, sold, cta) {
  const t = c.t, ks = [...MKR.filter((m) => m[0] !== 14).map((m) => [m[0], c.t(`${m[0]} мкр ${m[1]}`, `${m[0]} ш/а ${m[2]}`)]), ['c', t('Центр', 'Орталық')], ['v', t('ЖД вокзал', 'Теміржол вокзалы')]];
  return `<div class="nbx" data-nbx><div class="nf"><label class="fd"><span>${t('Микрорайон', 'Ықшамаудан')}</span><select name="nd">${ks.map(([v, l]) => `<option value="${v}"${v === 9 ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label class="fd"><span>${t('Комнат', 'Бөлме саны')}</span><select name="nr">${[1, 2, 3, 4].map((v) => `<option value="${v}"${v === 3 ? ' selected' : ''}>${v}</option>`).join('')}</select></label>${cta ? `<a class="btn" href="${c.home}prodat/#zayavka">${t('Оценить мою квартиру', 'Пәтерімді бағалату')}</a>` : ''}</div><div><div data-nb aria-live="polite">${neigh(c, items, sold)}</div><p class="nt">${t('Цены из объявлений агентства, а не суммы сделок.', 'Агенттік хабарландыруларындағы бағалар, мәміле сомасы емес.')}</p></div></div>`;
}

/* ---------- проданные ---------- */
export const soldLine = (c, L) => c.t(`${cnt(c, L.length)} с ноября 2022 года. Нажмите на дату, чтобы открыть объявление в Instagram.`, `2022 жылдың қарашасынан бері ${L.length} нысан. Күнін бассаңыз, Instagram-дағы хабарландыру ашылады.`);
export const soldRows = (c, L) => `<ul class="led">${L.map((o) => { const d = c.my(o.sold_at || o.created); return `<li data-r="${o.kind === 'flat' ? Math.min(o.rooms || 0, 4) : 'o'}"><b>${esc(o.kind === 'flat' && o.rooms ? c.facts(o).join(', ') : line(c, o))}</b><span>${esc(c.place(o))}</span><strong>${o.price ? mln(o.price) + '&nbsp;млн&nbsp;₸' : c.t('цена не указана', 'бағасы жоқ')}</strong><small>${o.code ? `<a href="https://www.instagram.com/p/${o.code}/" target="_blank" rel="noopener">${d}</a>` : d}</small></li>`; }).join('')}</ul>`;

/* ---------- директор ---------- */
export function host(c) {
  const t = c.t, o = c.org, ph = ((c.S.team || [])[0] || {}).photo;
  return `<div class="host${ph ? ' wp' : ''}">${ph ? `<img src="${esc(c.img(ph))}" alt="${esc(o.director)}" loading="lazy">` : ''}<div class="hn"><h2>${esc(o.director)}</h2><p>${t('Директор агентства «Уют»', '«Уют» агенттігінің директоры')}</p></div><div class="ht"><blockquote>${t('«Быть агентом по недвижимости для меня это скорее образ жизни, чем работа»', '«Жылжымайтын мүлік агенті болу мен үшін жұмыстан гөрі өмір салты»')}</blockquote><p class="acts"><a class="btn wa" href="${c.wa(t('Здравствуйте, Олег! Пишу с сайта «Уют».', 'Сәлеметсіз бе, Олег! «Уют» сайтынан жазып отырмын.'))}" target="_blank" rel="noopener">${ic('wa')}${t('Написать в WhatsApp', 'WhatsApp-қа жазу')}</a><a class="btn alt" href="tel:+${dg(o.phone)}">${ic('phone')}${o.phone}</a></p></div></div>`;
}

/* ---------- советы ---------- */
export const TIPS = [
  ['kredit', 'C1ZVsRUMFyM', ['Не берите кредит до подписания', 'Қол қойғанша несие алмаңыз'], ['Перед самой сделкой банк ещё раз запрашивает вашу кредитную историю.', 'Мәміленің алдында банк несие тарихыңызды тағы бір рет сұратады.'],
    [['Одобренную ипотеку могут отменить, если за неделю или даже за день до сделки появился новый кредит, рассрочка или кредитная карта: банк видит, что ваша нагрузка выросла.', 'Сделка срывается, квартиру не покупают.'], ['Мәмілеге бір апта, тіпті бір күн қалғанда жаңа несие, бөліп төлеу немесе несие картасы пайда болса, мақұлданған ипотеканы тоқтатуы мүмкін: банк жүктемеңіз өскенін көреді.', 'Мәміле бұзылады, пәтер алынбай қалады.']],
    [['До подписания не оформляйте кредиты и рассрочку', 'Не открывайте новую кредитную карту', 'Собираетесь что-то купить в долг: сначала спросите нас'], ['Қол қойғанша несие мен бөліп төлеу рәсімдемеңіз', 'Жаңа несие картасын ашпаңыз', 'Қарызға бірдеңе алғыңыз келсе, алдымен бізден сұраңыз']]],
  ['dokumenty', 'ClGAUK2sPkb', ['Какой документ подтверждает право', 'Меншікті қандай құжат растайды'], ['Попросите у продавца один из этих документов.', 'Сатушыдан осы құжаттардың бірін сұраңыз.'],
    [['Продавец должен показать, на каком основании квартира принадлежит ему. Подойдёт любой документ из списка.'], ['Сатушы пәтердің қандай негізде өзіне тиесілі екенін көрсетуі керек. Тізімдегі кез келген құжат жарайды.']],
    [['Договор купли-продажи', 'Договор дарения', 'Свидетельство о праве на наследство', 'Договор о приватизации', 'Свидетельство о праве по завещанию', 'Договор обмена'], ['Сатып алу-сату шарты', 'Сыйға тарту шарты', 'Мұрагерлік құқық туралы куәлік', 'Жекешелендіру шарты', 'Өсиет бойынша құқық туралы куәлік', 'Айырбас шарты']]],
  ['dom', 'CkXjQQpjcep', ['Покупаете дом с участком', 'Жер телімі бар үй аласыз ба'], ['Три проверки до задатка.', 'Кепілақыға дейінгі үш тексеру.'],
    [['С домом документов больше, чем с квартирой: отдельно на дом и отдельно на землю.'], ['Үйдің құжаты пәтерден көп: үйге бөлек, жерге бөлек.']],
    [['Есть правоустанавливающие документы', 'Есть техпаспорт', 'Вы говорите с хозяином или его официальным представителем'], ['Құқық белгілейтін құжаттар бар', 'Техпаспорт бар', 'Сіз иесімен немесе оның ресми өкілімен сөйлесіп тұрсыз']]],
  ['vybor', 'C3CXJDwsNMx', ['С чего начать выбор', 'Таңдауды неден бастау керек'], ['Четыре шага, которые экономят недели просмотров.', 'Апталап қараудан құтқаратын төрт қадам.'],
    [['Когда понятны бюджет и требования, вместо десятков квартир достаточно посмотреть несколько.'], ['Бюджет пен талап анық болса, ондаған пәтердің орнына бірнешеуін көру жеткілікті.']],
    [['Решите, сколько нужно комнат и что должно быть рядом', 'Определите бюджет и держитесь его', 'На осмотре спрашивайте про расходы и район', 'Подумайте, как будете жить через несколько лет'], ['Неше бөлме керек және жанында не болуы керек екенін шешіңіз', 'Бюджетті анықтап, содан шықпаңыз', 'Көргенде шығыны мен ауданы туралы сұраңыз', 'Бірнеше жылдан кейін қалай тұратыныңызды ойлаңыз']]],
  ['novostroyka', 'C1M9cQ9MFzl', ['Новостройка или вторичка', 'Жаңа үй ме, әлде екінші нарық па'], ['Плюсы и минусы каждого варианта.', 'Әр нұсқаның артық-кемі.'],
    [['Новостройка на этапе строительства дешевле, и у квартиры ещё нет истории. Но срок сдачи может сдвинуться, а соседи будут делать ремонт ещё несколько лет.', 'Во вторичку можно въехать сразу, район обжит, с продавцом можно торговаться. Но коммуникации старше, и историю квартиры надо проверять.'], ['Салынып жатқан үй арзанырақ, пәтердің тарихы да жоқ. Бірақ тапсыру мерзімі кешігуі мүмкін, көршілер бірнеше жыл жөндеу жасайды.', 'Екінші нарықтағы пәтерге бірден кіруге болады, ауданы қалыптасқан, сатушымен саудаласуға болады. Бірақ коммуникациясы ескірек, пәтердің тарихын тексеру керек.']], null],
  ['osmotr', 'C1ZWdoPswl-', ['Зачем риелтору осмотр', 'Риелторға қарап шығу не үшін керек'], ['Продаёте? Не избегайте осмотров.', 'Сатып жатырсыз ба? Қараудан қашпаңыз.'],
    [['Чтобы хорошо представить квартиру, риелтор должен знать о ней всё. Осмотр: обязательная часть работы, без него быстро продать не получится.'], ['Пәтерді жақсы таныстыру үшін риелтор ол туралы бәрін білуі керек. Қарап шығу жұмыстың міндетті бөлігі, онсыз тез сатылмайды.']], null],
];
export function tipsTeaser(c, n = 4) {
  return `<ul class="tips">${TIPS.slice(0, n).map((x) => `<li><a href="${c.home}sovety/#${x[0]}"><b>${c.t(...x[2])}</b><span>${c.t(...x[3])}</span></a></li>`).join('')}</ul>`;
}

/* ---------- заявка ---------- */
export function form(c, type, opt = {}) {
  const t = c.t, f = (n, l, a = '') => `<label class="fd"><span>${l}</span><input name="${n}" ${a}></label>`;
  const X = {
    sell: `${f('where', t('Микрорайон или улица', 'Ықшамаудан немесе көше'), 'autocomplete="off" required')}<div class="two"><label class="fd"><span>${t('Что продаёте', 'Не сатасыз')}</span><select name="what">${[t('Квартира', 'Пәтер'), t('Дом', 'Үй'), t('Участок', 'Жер телімі'), t('Помещение', 'Коммерциялық үй-жай')].map((x) => `<option>${x}</option>`).join('')}</select></label>${f('rooms', t('Комнат', 'Бөлме саны'), 'inputmode="numeric" maxlength="2"')}</div><div class="two">${f('area', t('Площадь, м²', 'Ауданы, м²'), 'inputmode="decimal" maxlength="7"')}${f('floor', t('Этаж', 'Қабаты'), 'maxlength="7" placeholder="4/5"')}</div>`,
    pick: `${f('want', t('Что ищете', 'Не іздейсіз'), `required placeholder="${t('2 комнаты, Салтанат или Талас', '2 бөлме, Салтанат немесе Талас')}"`)}${f('budget', t('Бюджет', 'Бюджет'), `placeholder="${t('до 15 млн ₸', '15 млн ₸ дейін')}"`)}`,
    view: `<label class="fd"><span>${t('Когда удобно', 'Қашан ыңғайлы')}</span><input name="when" placeholder="${t('Завтра после 18:00', 'Ертең 18:00-ден кейін')}"></label>`,
    ask: `<label class="fd"><span>${t('Вопрос', 'Сұрақ')}</span><textarea name="msg" rows="3" required></textarea></label>`,
  }[type];
  return `<form class="lead" data-lead="${type}" novalidate>${X}<div class="two">${f('name', t('Как вас зовут', 'Атыңыз кім'), 'autocomplete="given-name"')}${f('phone', t('Телефон', 'Телефон'), 'type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 7__ ___ __ __" required')}</div><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="er" role="alert"></p><button class="btn wa" type="submit">${ic('wa')}${opt.b || t('Отправить в WhatsApp', 'WhatsApp-қа жіберу')}</button><p class="nt">${t('Откроется WhatsApp с готовым текстом. Останется нажать «Отправить».', 'Дайын мәтінмен WhatsApp ашылады. «Жіберу» батырмасын басу ғана қалады.')}</p></form>`;
}
