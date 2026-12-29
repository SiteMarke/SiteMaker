// Блоки страниц: сцена с дверями, подбор, карта, цены соседей, проданные двери, Олег, заявки.
import { esc, nf, dec, mln, pl, ic, plate, door, askDoor, card, floors, landing, mkrOf, mkr, dg, tags } from './ui.mjs';
import { MKR, PLACES } from './data.mjs';
import { doorKind } from './doors.mjs';

export const live = (it) => it.filter((o) => o.status === 'active' || o.status === 'deposit');

/* ---------- сцена ---------- */
export function scene(c, items, f) {
  const t = c.t, F = floors(items); f = F.m[f] ? f : F.best;
  const nm = (k) => (k === 'y' ? t('двор', 'аула') : k);
  return `<section class="scene" data-f="${f}" data-b="scene"><div class="w sc-top"><div class="ttl"><h1>${t('Заходите, открыто', 'Кіріңіз, есік ашық')}</h1><p>${t('За каждой дверью квартира, которую мы сейчас продаём в Таразе. Нажмите на любую.', 'Әр есіктің артында Таразда қазір сатып жатқан пәтеріміз. Кез келгенін басыңыз.')}</p></div>
<div class="lift" role="group" aria-label="${t('Этаж', 'Қабат')}"><button type="button" class="ar" data-a="fl" data-d="1" aria-label="${t('Этажом выше', 'Бір қабат жоғары')}">${ic('up')}</button><div class="num" aria-live="polite"><b data-fl>${f === 'y' ? ic('home') : f}</b><span data-fn>${f === 'y' ? t('двор', 'аула') : t('этаж', 'қабат')}</span></div><button type="button" class="ar" data-a="fl" data-d="-1" aria-label="${t('Этажом ниже', 'Бір қабат төмен')}">${ic('dn')}</button><div class="lbs">${F.ks.map((k) => `<button type="button" class="lb${k === 'y' ? ' yd' : ''}" data-a="fl" data-f="${k}" aria-pressed="${k === f}">${nm(k)}</button>`).join('')}</div></div></div>
<div class="track" tabindex="0" aria-label="${t('Двери на этаже', 'Қабаттағы есіктер')}"><div class="tr" data-tr>${landing(c, F.m[f] || [], f)}</div></div></section>`;
}

/* ---------- подбор ---------- */
export function finder(c, items) {
  const t = c.t, n = live(items).length;
  return `<form class="find" data-a="find" action="${c.home}kupit/"><fieldset class="seg"><legend>${t('Что ищете?', 'Не іздейсіз?')}</legend>${[['', t('Всё', 'Бәрі')], ['flat', t('Квартиру', 'Пәтер')], ['house', t('Дом', 'Үй')], ['land', t('Участок', 'Жер')]].map(([v, l], i) => `<label><input type="radio" name="k" value="${v}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}</fieldset>
<fieldset class="rms"><legend>${t('Комнат', 'Бөлме')}</legend>${[1, 2, 3, 4].map((r) => `<label><input type="checkbox" name="r" value="${r}"><span>${r === 4 ? '4+' : r}</span></label>`).join('')}</fieldset>
<label class="rng"><span>${t('Бюджет', 'Бюджет')} <b data-o>${t('любой', 'кез келген')}</b></span><input type="range" name="p" min="8" max="50" step="1" value="50"></label>
<button class="btn" type="submit"><span data-n>${t(`Показать ${n} ${pl(n, 'объект', 'объекта', 'объектов')}`, `${n} нысанды көрсету`)}</span></button></form>`;
}

export function feed(c, items, n = 8) {
  const L = live(items), t = c.t, last = Math.max(...L.map((o) => o.created));
  return `<div class="hd2"><h2>${t('Сейчас в продаже', 'Қазір сатылымда')}</h2><p>${t(`${L.length} ${pl(L.length, 'объект', 'объекта', 'объектов')}, последний добавлен ${c.date(last)}`, `${L.length} нысан, соңғысы ${c.date(last)} қосылды`)}</p></div><div class="grid">${L.slice(0, n).map((o, i) => card(c, o, i < 2)).join('')}</div>${L.length > n ? `<p class="more"><a class="btn alt" href="${c.home}kupit/">${t('Все объекты', 'Барлық нысан')} ${ic('r')}</a></p>` : ''}`;
}

/* ---------- карта ---------- */
export const legend = (c) => `<p class="lgd"><span><i class="on"></i>${c.t('в продаже', 'сатылымда')}</span><span><i></i>${c.t('продано', 'сатылды')}</span><small>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></small></p>`;
export function numbers(c) { // список номеров под картой, работает и без скрипта
  return `<div class="nums">${MKR.map(([n, a, b]) => `<button type="button" data-a="mk" data-n="${n}">${plate(n)}<span>${c.t(a, b)}</span></button>`).join('')}</div>`;
}
export function mapBox(c, full) {
  const t = c.t;
  return `<div class="map${full ? ' full' : ''}" data-map${full ? ' data-full' : ''}><div class="mv" role="img" aria-label="${t('Карта микрорайонов Тараза', 'Тараз ықшамаудандарының картасы')}"></div><div class="mp"></div>${full ? `<div class="zm"><button type="button" data-a="zi" aria-label="${t('Приблизить', 'Жақындату')}">${ic('plus')}</button><button type="button" data-a="zo" aria-label="${t('Отдалить', 'Алыстату')}">${ic('minus')}</button></div>` : ''}</div>`;
}
export function mkPanel(c, n, items, sold) { // что известно про выбранный номер
  const t = c.t, m = mkr(n), p = !m && PLACES[n], nm = m ? c.t(m[1], m[2]) : p ? t(p[0], p[1]) : '';
  if (!nm) return `<p class="hint">${t('Нажмите на номер: покажем, что там продаётся и что уже продали.', 'Нөмірді басыңыз: онда не сатылып жатқанын және не сатылғанын көрсетеміз.')}</p>`;
  const is = (o) => (m ? mkrOf(o) === n : (o.district || '') === p[0]), A = live(items).filter(is), Z = sold.filter(is);
  const row = (o) => `<li><a href="${c.url(o)}"><b>${c.price(o)}</b><span>${esc([c.title(o), ...c.facts(o).slice(o.kind === 'flat' ? 1 : 0)].join(', '))}</span></a></li>`;
  return `<div class="mkh">${m ? plate(n) : ''}<h3>${esc(nm)}</h3>${m && n === 14 ? `<small>${t('раньше Әулиеата', 'бұрынғы Әулиеата')}</small>` : ''}</div>${A.length ? `<p>${t('Сейчас продаём', 'Қазір сатамыз')}:</p><ul class="mkl">${A.map(row).join('')}</ul>` : `<p>${t('Сейчас здесь ничего не продаём.', 'Қазір мұнда сатып жатқанымыз жоқ.')} <button type="button" class="lk" data-a="pick" data-d="${m ? n : ''}">${t('Сообщить, когда появится', 'Шыққанда хабарлау')}</button></p>`}${Z.length ? `<p class="mz">${t('Уже продали', 'Сатып қойдық')}: ${Z.slice(0, 4).map((o) => esc([o.kind === 'flat' ? c.rooms(o.rooms) : c.title(o), o.price ? mln(o.price) + '\u00a0млн\u00a0₸' : '', new Date(o.created).getFullYear()].filter(Boolean).join(', '))).join('; ')}.</p>` : ''}`;
}

/* ---------- цены соседей ---------- */
export function comps(items, sold, d, r) { // d: номер микрорайона или ключ места, r: комнаты
  const all = [...live(items), ...sold].filter((o) => o.kind === 'flat' && o.price && o.deal !== 'rent'), m = mkr(d) || null, p = m ? null : PLACES[d];
  const cx = m ? m[3] : p && p[2], cy = m ? m[4] : p && p[3], here = (o) => (m ? mkrOf(o) === d : (o.district || '') === (p || [])[0]);
  const far = (o) => { if (here(o)) return 0; const q = mkr(mkrOf(o)); const x = o.x ?? (q && q[3]), y = o.y ?? (q && q[4]); return x == null || cx == null ? 9e3 : Math.hypot(x - cx, y - cy); };
  return all.map((o) => ({ o, near: here(o), s: far(o) + Math.abs((o.rooms || 0) - r) * 420 + (o.status === 'sold' ? (Date.now() - o.created) / 864e5 * .35 : 0) })).filter((x) => Math.abs((x.o.rooms || 0) - r) <= 1 && x.s < 2600).sort((a, b) => a.s - b.s).slice(0, 5);
}
export function neigh(c, items, sold, d = 9, r = 3) {
  const t = c.t, L = comps(items, sold, d, r);
  if (!L.length) return `<p class="hint">${t('Похожих объявлений у нас не было. Напишите, посчитаем отдельно.', 'Бізде ұқсас хабарландыру болған жоқ. Жазыңыз, бөлек есептейміз.')}</p>`;
  return `<ul class="nb">${L.map(({ o, near }) => `<li class="${o.status === 'sold' ? 'z' : ''}"><b>${mln(o.price)}<small> ${t('млн ₸', 'млн ₸')}</small></b><span>${esc([c.rooms(o.rooms), c.floor(o), c.area(o)].filter(Boolean).join(', '))}<small>${esc(c.place(o))}${near ? '' : ' · ' + t('рядом', 'жақын жерде')}</small></span><em>${o.status === 'sold' ? t('продано', 'сатылды') : t('в продаже', 'сатылымда')}<small>${c.my(o.created)}</small></em></li>`).join('')}</ul>`;
}
export function neighBox(c, items, sold, cta) {
  const t = c.t, ks = [...MKR.filter((m) => ![14].includes(m[0])).map((m) => [m[0], m[0], c.t(m[1], m[2])]), ['c', t('Ц', 'О'), t('Центр', 'Орталық')], ['v', t('В', 'В'), t('ЖД вокзал', 'Теміржол вокзалы')]];
  return `<div class="nbx" data-nbx><div class="pan"><fieldset><legend>${t('Микрорайон', 'Ықшамаудан')} <b data-dn>${t('Мынбулак', 'Мыңбұлақ')}</b></legend><div class="keys">${ks.map(([v, l, nm]) => `<label title="${nm}"><input type="radio" name="d" value="${v}" data-nm="${nm}"${v === 9 ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset><fieldset><legend>${t('Комнат', 'Бөлме')}</legend><div class="keys">${[1, 2, 3, 4].map((v) => `<label><input type="radio" name="r" value="${v}"${v === 3 ? ' checked' : ''}><span>${v}</span></label>`).join('')}</div></fieldset></div><div class="res"><div data-nb aria-live="polite">${neigh(c, items, sold)}</div><p class="nt">${t('Это цены из наших объявлений, а не суммы сделок.', 'Бұл мәміле сомасы емес, хабарландырудағы бағалар.')}</p>${cta ? `<p class="acts"><a class="btn" href="${c.home}prodat/#zayavka">${t('Узнать цену своей', 'Өзімдікін бағалату')}</a><a class="btn alt" href="${c.home}prodano/">${t('Всё, что продали', 'Барлық сатылғаны')}</a></p>` : ''}</div></div>`;
}

/* ---------- проданные двери ---------- */
export function doorsWall(c, sold) {
  const t = c.t;
  return `<div class="wall" data-wall>${sold.map((o) => { const [k, col] = doorKind(o); return `<button type="button" class="md ${k}" data-a="sd" data-id="${o.id}" style="--c:${col || '#7c8a95'}" aria-label="${esc([c.title(o), c.place(o), c.my(o.created)].join(', '))}"><i>${o.kind === 'flat' && o.rooms ? o.rooms : ''}</i></button>`; }).join('')}</div><p class="wcap" data-wcap aria-live="polite">${t('Нажмите на любую дверь.', 'Кез келген есікті басыңыз.')}</p>`;
}
export const soldLine = (c, L) => c.t(`${L.length} ${pl(L.length, 'объект', 'объекта', 'объектов')} с ноября 2022 года. Отметки «Продано» можно проверить в нашем Instagram.`, `2022 жылдың қарашасынан бері ${L.length} нысан. «Сатылды» белгісін Instagram-нан тексере аласыз.`);
export const soldCap = (c, o) => `<b>${esc(c.title(o))}</b>, ${esc([c.place(o), c.facts(o).slice(o.kind === 'flat' ? 1 : 0).join(', ')].filter(Boolean).join(' · '))}${o.price ? `. ${c.t('В объявлении', 'Хабарландыруда')} ${mln(o.price)} ${c.t('млн ₸', 'млн ₸')}` : ''}, ${c.my(o.created)}.`;

/* ---------- Олег ---------- */
export function host(c) {
  const t = c.t, o = c.org, m = (c.S.team || [])[0] || {}, ph = m.photo;
  return `<div class="host"><article class="dr hostd" style="--c:#4A3226"><button type="button" class="fr" data-a="door" aria-expanded="false" aria-label="${t('Открыть дверь директора', 'Директордың есігін ашу')}"><span class="hole">${ph ? `<img src="${esc(c.img(ph))}" alt="${esc(o.director)}" loading="lazy">` : `<span class="hi"><b>${t('Заходите!', 'Кіріңіз!')}</b>${t('Консультация бесплатная.', 'Кеңес тегін.')}</span>`}<span class="leaf"><svg><use href="#d-leather"/></svg><b class="en nm"><i>${esc(o.director)}</i><small>${t('директор', 'директор')}</small></b><s></s></span></span></button><i class="spill"></i><svg class="mat" aria-hidden="true"><use href="#d-mat"/></svg></article>
<div class="ht"><h2>${t('За этой дверью Олег Мун', 'Бұл есіктің артында Олег Мун')}</h2><blockquote>${t('«Быть агентом по недвижимости для меня это скорее образ жизни, чем работа»', '«Жылжымайтын мүлік агенті болу мен үшін жұмыстан гөрі өмір салты»')}<cite>${t('Олег в Instagram, декабрь 2023', 'Олег Instagram-да, 2023 ж. желтоқсан')}</cite></blockquote><p>${t('Директор агентства. Помогает купить и продать квартиру, дом или участок и ведёт сделку до конца. Консультация бесплатная.', 'Агенттік директоры. Пәтер, үй немесе жер сатып алуға және сатуға көмектеседі, мәмілені соңына дейін жеткізеді. Кеңес тегін.')}</p>
<p class="acts"><a class="btn wa" href="${c.wa(t('Здравствуйте, Олег! Пишу с сайта «Уют».', 'Сәлеметсіз бе, Олег! «Уют» сайтынан жазып отырмын.'))}" target="_blank" rel="noopener">${ic('wa')}${t('Написать Олегу', 'Олегке жазу')}</a><a class="btn alt" href="tel:+${dg(o.phone)}">${ic('phone')}${o.phone}</a></p></div></div>`;
}

/* ---------- советы (из постов Олега) ---------- */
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
  return `<ul class="tips">${TIPS.slice(0, n).map((x) => `<li><a href="${c.home}sovety/#${x[0]}"><b>${c.t(...x[2])}</b><span>${c.t(...x[3])}</span>${ic('r')}</a></li>`).join('')}</ul>`;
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
