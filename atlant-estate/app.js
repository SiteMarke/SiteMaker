/* Atlant Estate — сайт агентства недвижимости. SiteMaker */
(function(){
'use strict';
var D=window.AT||{objects:[],team:[],agents:{},reviews:[]};
var OBJ=D.objects.slice();
var CFG={wa:'77027537510',phone:'77027537510',api:''};
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

/* ---------------- тексты ---------------- */
var T={ru:{
city:'Астана',callc:'Call-центр · Пн–Сб',cta:'Оставить заявку',n_flat:'Квартиры',n_new:'Новостройки',n_house:'Дома и участки',n_com:'Коммерческая',n_sell:'Продать',n_mort:'Ипотека',n_about:'О компании',n_career:'Карьера',n_cont:'Контакты',n_fav:'Избранное',n_all:'Все объекты',
f_about:'Агентство недвижимости в Астане. Больше 10 лет помогаем купить, продать и оформить квартиру в ипотеку — честно и без лишнего стресса.',f_buy:'Купить',f_srv:'Услуги',addr_s:'Астана, ул. Аскара Токпанова, 33, офис 311',hours:'Пн–Пт 10:00–19:00, Сб 10:00–15:00',f_note:'Информация на сайте не является публичной офертой',settings:'Настройки',lang_t:'Язык сайта',write_sp:'Написать специалисту',
home:'Главная',buy:'Купить',t_buy:'Купить',t_sell:'Продать',t_mort:'Ипотека',any_type:'Все объекты',rooms:'Комнатность',price:'Стоимость, млн ₸',area:'Площадь, м²',from:'от',to:'до',q_ph:'ЖК, улица, район…',show_n:'Показать {n}',offers:'предложений',offer1:'предложение',offer2:'предложения',
h1:'Недвижимость в Астане — <em>купить, продать, оформить ипотеку</em>',h1_lead:'Квартиры на вторичном рынке, новостройки без комиссии, дома и коммерция. Подберём, проверим документы и проведём сделку до ключей.',
st_years:'лет на рынке',st_rate:'рейтинг в 2ГИС',st_rev:'отзывов',st_obj:'объектов в базе',
cats_h:'Что ищете?',c_flat:'Вторичный рынок',c_new:'Без комиссии от застройщиков',c_house:'Дома, коттеджи, участки',c_com:'Офисы, здания, бизнес',
spec_h:'Специальные предложения',spec_s:'Подборка самых интересных вариантов от наших специалистов',all_obj:'Все объекты',
srv_h:'Чем мы поможем',s1:'Подбор новостройки без комиссии',s1s:'Официальные партнёры застройщиков',s2:'Продадим вашу квартиру',s2s:'Оценка, реклама, показы, сделка',s3:'Срочный выкуп за 2–3 дня',s3s:'Документы — на нас',s4:'Ипотека без подтверждения дохода',s4s:'Первоначальный взнос от 10%',
new_h:'Новостройки от застройщиков',new_s:'Покупка новостройки через нас — без комиссии для покупателя',
why_h:'Почему Atlant Estate',w1:'Больше 10 лет на рынке',w1s:'Знаем каждый район и ЖК Астаны',w2:'Сертифицированы PANA',w2s:'Команда прошла сертификацию Национальной палаты риелторов',w3:'Юридическая чистота',w3s:'Проверяем документы и защищаем сделку',w4:'До получения ключей',w4s:'Сопровождаем на каждом этапе',
rev_h:'Отзывы клиентов',rev_s:'4,7 ★ — 109 отзывов в 2ГИС',rev_all:'Все отзывы в 2ГИС',
pick_h:'Подберём квартиру под ваш бюджет',pick_p:'Оставьте номер — специалист перезвонит за 15 минут, уточнит пожелания и пришлёт подборку. Бесплатно.',name:'Ваше имя',phone:'Телефон',req:'Что ищете: район, комнаты, бюджет',send:'Отправить заявку',
partners_h:'Партнёры-застройщики',
cat_all:'Все объекты',cat_flat:'Квартиры',cat_new:'Новостройки',cat_house:'Дома и участки',cat_com:'Коммерческая недвижимость',
h_cat:{'':'Недвижимость в Астане',flat:'Купить квартиру в Астане',new:'Новостройки Астаны',house:'Дома и участки',commercial:'Коммерческая недвижимость'},
dist_all:'Все районы',more_f:'Ещё',reset:'Сбросить',sort_new:'Сначала новые',sort_cheap:'Сначала дешевле',sort_exp:'Сначала дороже',sort_area:'По площади',
o_bargain:'Торг',o_furn:'С мебелью',o_mort:'Подходит под ипотеку',map:'Карта',list:'Список',hide_map:'Скрыть карту',show_map:'Показать карту',
empty_h:'Ничего не нашлось',empty_p:'Измените фильтры или оставьте заявку — подберём вариант под вас.',empty_btn:'Подобрать под меня',
r_flat:'{n}-комн. кв.',r_euro:'евро-{n}',studio:'Студия',flat:'Квартира',house:'Дом',land:'Участок',com:'Коммерция',newb:'Новостройка',m2:'м²',sot:'сот.',fl:'{f}/{n} эт.',fl1:'{f} эт.',
ask:'Цена по запросу',per_m2:'{p} ₸/м²',show_ph:'Показать телефон',photos:'фото',nophoto:'Фото по запросу',
d_desc:'Описание',d_chars:'Характеристики',d_view:'Запланируйте просмотр',d_view_s:'Выберите удобный день — специалист подтвердит время',d_mort:'Рассчитайте ипотеку',d_map:'На карте',d_sim:'Похожие объекты',d_units:'Квартиры и цены',d_approx:'Расположение показано примерно',
c_code:'Код объекта',c_area:'Общая площадь',c_rooms:'Комнат',c_floor:'Этаж / этажность',c_year:'Год постройки',c_repair:'Состояние',c_walls:'Стены',c_ceil:'Потолки',c_cls:'Класс жилья',c_dev:'Застройщик',c_ready:'Срок сдачи',c_land:'Участок',c_levels:'Этажей',c_dist:'Район',c_cx:'Жилой комплекс',
time:'Время',asap:'Как можно скорее',morning:'Утром (10–13)',day:'Днём (13–16)',evening:'Вечером (16–19)',book:'Записаться на просмотр',
agent_def:'Отдел продаж',agent_def_r:'Atlant Estate · ответим за 5 минут',call:'Позвонить',wa:'WhatsApp',fav:'В избранное',faved:'В избранном',share:'Поделиться',copied:'Ссылка скопирована',mort_s:'Ипотека',
m_price:'Стоимость недвижимости',m_down:'Первоначальный взнос',m_term:'Срок, лет',m_rate:'Ставка, %',m_pay:'Ежемесячный платёж',m_loan:'Сумма кредита',m_over:'Переплата',m_inc:'Рекомендуемый доход',m_note:'Расчёт примерный. Точные условия зависят от банка и программы — специалист подберёт лучший вариант бесплатно.',m_get:'Получить одобрение',
p_7:'7-20-25',p_7s:'Новостройки · взнос от 20% · до 25 лет',p_mk:'Рыночная',p_mks:'Вторичка и новостройки · ставка банка',p_own:'Своя ставка',p_owns:'Введите ставку банка',
mort_h:'Ипотека с Atlant Estate',mort_p:'Подберём программу и банк, соберём документы и проведём через одобрение — от заявки до ключей.',
mi1:'Без подтверждения дохода',mi1s:'Есть программы с косвенным доходом',mi2:'Первоначальный взнос от 10%',mi2s:'А по некоторым программам — без взноса',mi3:'Сравним предложения банков',mi3s:'Чтобы переплата была минимальной',mi4:'Консультация бесплатно',mi4s:'Расчёт за 15 минут',
docs_h:'Какие документы нужны',faq_h:'Частые вопросы',
sell_h:'Продадим вашу квартиру — быстро и выгодно',sell_p:'Оценим честно, сделаем профессиональные фото и видео, запустим рекламу на всех площадках и проведём сделку с юридической защитой.',
sl1:'Реальные покупатели',sl1s:'Широкая база клиентов и call-центр',sl2:'Честная оценка',sl2s:'Цена по рынку, без занижения',sl3:'Юридическая защита',sl3s:'Проверка документов и безопасные расчёты',sl4:'Быстро и без стресса',sl4s:'Показы и переговоры берём на себя',
sell_f:'Оценить мою квартиру',f_type:'Тип объекта',f_rooms:'Комнат',f_area:'Площадь, м²',f_addr:'Адрес или ЖК',f_price:'Желаемая цена, ₸',f_c:'Комментарий',
steps_h:'Как мы работаем',buyout_h:'Срочный выкуп за 2–3 дня',buyout_p:'Нужны деньги быстро? Выкупим квартиру сами — без показов и долгого ожидания. Документы берём на себя, расчёт быстрый и безопасный.',buyout_b:'Узнать сумму выкупа',
about_h:'Atlant Estate — агентство недвижимости в Астане',about_p:'Команда с опытом больше 10 лет на рынке недвижимости Астаны. Помогаем купить квартиру на вторичном рынке и в новостройках, выгодно продать вашу, оформить ипотеку и провести сделку до ключей — просто, понятно и без лишнего стресса.',
team_h:'Наша команда',office_h:'Наш офис',career_h:'Карьера в Atlant Estate',career_p:'Хотите развиваться в недвижимости? Начните с нуля — с наставником, обучением и доходом без потолка в первичном или вторичном рынке.',
cr1:'Обучение с нуля',cr1s:'Наставник и система обучения',cr2:'Доход от 1 000 000 ₸',cr2s:'Без потолка — зависит от вас',cr3:'Быстрый старт',cr3s:'Первые сделки уже в первые месяцы',cr4:'Сильная команда',cr4s:'Поддержка на каждом этапе сделки',cr_f:'Записаться на собеседование',
cont_h:'Контакты',cont_addr:'Астана, ул. Аскара Токпанова, 33, БЦ «ARS», 3 этаж, офис 311',route:'Построить маршрут',
fav_h:'Избранное',fav_e:'Вы пока ничего не добавили в избранное',fav_eb:'Перейти в каталог',
l_general:'Оставить заявку',l_general_s:'Специалист перезвонит в течение 15 минут',l_view:'Запись на просмотр',l_sell:'Оценка квартиры',l_mort:'Консультация по ипотеке',l_career:'Собеседование',l_pick:'Подбор квартиры',l_buyout:'Срочный выкуп',
ok_h:'Заявка отправлена!',ok_p:'Мы откроем WhatsApp с вашей заявкой — нажмите «Отправить». Специалист ответит в течение 15 минут.',bad_ph:'Укажите номер телефона полностью',
lead_t:'Здравствуйте! Заявка с сайта Atlant Estate',l_obj:'Объект',l_name:'Имя',l_phone:'Телефон',l_when:'Когда',l_msg:'Комментарий',
units_r:'{n}-комн.',from_p:'от {p}',to_p:'до {p}'
},kz:{
city:'Астана',callc:'Call-орталық · Дс–Сб',cta:'Өтінім қалдыру',n_flat:'Пәтерлер',n_new:'Жаңа үйлер',n_house:'Үйлер мен жер',n_com:'Коммерциялық',n_sell:'Сату',n_mort:'Ипотека',n_about:'Компания туралы',n_career:'Мансап',n_cont:'Байланыс',n_fav:'Таңдаулылар',n_all:'Барлық нысандар',
f_about:'Астанадағы жылжымайтын мүлік агенттігі. 10 жылдан астам уақыт пәтер сатып алуға, сатуға және ипотека рәсімдеуге көмектесеміз.',f_buy:'Сатып алу',f_srv:'Қызметтер',addr_s:'Астана, Асқар Тоқпанов к-сі, 33, 311 кеңсе',hours:'Дс–Жм 10:00–19:00, Сб 10:00–15:00',f_note:'Сайттағы ақпарат жария оферта емес',settings:'Баптаулар',lang_t:'Сайт тілі',write_sp:'Маманға жазу',
home:'Басты бет',buy:'Сатып алу',t_buy:'Сатып алу',t_sell:'Сату',t_mort:'Ипотека',any_type:'Барлық нысандар',rooms:'Бөлме саны',price:'Бағасы, млн ₸',area:'Ауданы, м²',from:'бастап',to:'дейін',q_ph:'ТК, көше, аудан…',show_n:'{n} көрсету',offers:'ұсыныс',offer1:'ұсыныс',offer2:'ұсыныс',
h1:'Астанадағы жылжымайтын мүлік — <em>сатып алу, сату, ипотека</em>',h1_lead:'Қайталама нарықтағы пәтерлер, комиссиясыз жаңа үйлер, үйлер және коммерция. Таңдаймыз, құжаттарды тексереміз, кілтке дейін сүйемелдейміз.',
st_years:'жыл нарықта',st_rate:'2ГИС рейтингі',st_rev:'пікір',st_obj:'нысан базада',
cats_h:'Не іздейсіз?',c_flat:'Қайталама нарық',c_new:'Құрылыс салушылардан комиссиясыз',c_house:'Үйлер, коттедждер, жер',c_com:'Кеңселер, ғимараттар, бизнес',
spec_h:'Арнайы ұсыныстар',spec_s:'Мамандарымыздың ең қызықты нұсқалары',all_obj:'Барлық нысандар',
srv_h:'Қалай көмектесеміз',s1:'Комиссиясыз жаңа үй таңдау',s1s:'Құрылыс салушылардың ресми серіктесі',s2:'Пәтеріңізді сатамыз',s2s:'Бағалау, жарнама, көрсету, мәміле',s3:'2–3 күнде жедел сатып алу',s3s:'Құжаттар — бізде',s4:'Табысты растаусыз ипотека',s4s:'Бастапқы жарна 10%-дан',
new_h:'Құрылыс салушылардан жаңа үйлер',new_s:'Біз арқылы жаңа үй сатып алу — сатып алушыға комиссиясыз',
why_h:'Неге Atlant Estate',w1:'Нарықта 10 жылдан астам',w1s:'Астананың әр ауданын білеміз',w2:'PANA сертификаты',w2s:'Ұлттық риелторлар палатасының сертификаты',w3:'Заңдық тазалық',w3s:'Құжаттарды тексеріп, мәмілені қорғаймыз',w4:'Кілтті алғанға дейін',w4s:'Әр кезеңде сүйемелдейміз',
rev_h:'Клиенттер пікірі',rev_s:'4,7 ★ — 2ГИС-те 109 пікір',rev_all:'2ГИС-тегі барлық пікірлер',
pick_h:'Бюджетіңізге пәтер таңдаймыз',pick_p:'Нөміріңізді қалдырыңыз — маман 15 минутта хабарласып, таңдау жібереді. Тегін.',name:'Атыңыз',phone:'Телефон',req:'Не іздейсіз: аудан, бөлме, бюджет',send:'Өтінім жіберу',
partners_h:'Серіктес құрылыс салушылар',
cat_all:'Барлық нысандар',cat_flat:'Пәтерлер',cat_new:'Жаңа үйлер',cat_house:'Үйлер мен жер',cat_com:'Коммерциялық мүлік',
h_cat:{'':'Астанадағы жылжымайтын мүлік',flat:'Астанадан пәтер сатып алу',new:'Астананың жаңа үйлері',house:'Үйлер мен жер учаскелері',commercial:'Коммерциялық мүлік'},
dist_all:'Барлық аудандар',more_f:'Тағы',reset:'Тазарту',sort_new:'Алдымен жаңалары',sort_cheap:'Алдымен арзандары',sort_exp:'Алдымен қымбаттары',sort_area:'Ауданы бойынша',
o_bargain:'Саудаласу',o_furn:'Жиһазымен',o_mort:'Ипотекаға жарайды',map:'Карта',list:'Тізім',hide_map:'Картаны жасыру',show_map:'Картаны көрсету',
empty_h:'Ештеңе табылмады',empty_p:'Сүзгілерді өзгертіңіз немесе өтінім қалдырыңыз — сізге нұсқа таңдаймыз.',empty_btn:'Маған таңдау',
r_flat:'{n} бөлмелі',r_euro:'евро-{n}',studio:'Студия',flat:'Пәтер',house:'Үй',land:'Жер',com:'Коммерция',newb:'Жаңа үй',m2:'м²',sot:'сотық',fl:'{f}/{n} қабат',fl1:'{f} қабат',
ask:'Бағасы сұрау бойынша',per_m2:'{p} ₸/м²',show_ph:'Телефонды көрсету',photos:'фото',nophoto:'Фото сұрау бойынша',
d_desc:'Сипаттама',d_chars:'Сипаттамалары',d_view:'Көруге жазылу',d_view_s:'Ыңғайлы күнді таңдаңыз — маман уақытты растайды',d_mort:'Ипотеканы есептеу',d_map:'Картада',d_sim:'Ұқсас нысандар',d_units:'Пәтерлер мен бағалар',d_approx:'Орналасуы шамамен көрсетілген',
c_code:'Нысан коды',c_area:'Жалпы аудан',c_rooms:'Бөлмелер',c_floor:'Қабат / қабаттылық',c_year:'Салынған жылы',c_repair:'Жағдайы',c_walls:'Қабырғалар',c_ceil:'Төбе биіктігі',c_cls:'Тұрғын үй класы',c_dev:'Құрылыс салушы',c_ready:'Тапсыру мерзімі',c_land:'Жер учаскесі',c_levels:'Қабаттар',c_dist:'Аудан',c_cx:'Тұрғын үй кешені',
time:'Уақыт',asap:'Мүмкіндігінше тез',morning:'Таңертең (10–13)',day:'Түсте (13–16)',evening:'Кешке (16–19)',book:'Көруге жазылу',
agent_def:'Сату бөлімі',agent_def_r:'Atlant Estate · 5 минутта жауап береміз',call:'Қоңырау шалу',wa:'WhatsApp',fav:'Таңдаулыға',faved:'Таңдаулыда',share:'Бөлісу',copied:'Сілтеме көшірілді',mort_s:'Ипотека',
m_price:'Мүліктің құны',m_down:'Бастапқы жарна',m_term:'Мерзімі, жыл',m_rate:'Мөлшерлеме, %',m_pay:'Ай сайынғы төлем',m_loan:'Несие сомасы',m_over:'Артық төлем',m_inc:'Ұсынылатын табыс',m_note:'Есеп шамамен. Нақты шарттар банк пен бағдарламаға байланысты — маман тегін таңдап береді.',m_get:'Мақұлдау алу',
p_7:'7-20-25',p_7s:'Жаңа үйлер · жарна 20%-дан · 25 жылға дейін',p_mk:'Нарықтық',p_mks:'Банк мөлшерлемесі',p_own:'Өз мөлшерлемесі',p_owns:'Банк мөлшерлемесін енгізіңіз',
mort_h:'Atlant Estate-пен ипотека',mort_p:'Бағдарлама мен банкті таңдаймыз, құжаттарды жинаймыз және мақұлдаудан өткіземіз.',
mi1:'Табысты растаусыз',mi1s:'Жанама табыспен бағдарламалар бар',mi2:'Бастапқы жарна 10%-дан',mi2s:'Кейбір бағдарламаларда — жарнасыз',mi3:'Банк ұсыныстарын салыстырамыз',mi3s:'Артық төлем аз болуы үшін',mi4:'Кеңес тегін',mi4s:'15 минутта есептейміз',
docs_h:'Қандай құжаттар керек',faq_h:'Жиі қойылатын сұрақтар',
sell_h:'Пәтеріңізді тез әрі тиімді сатамыз',sell_p:'Әділ бағалаймыз, кәсіби фото мен видео түсіреміз, барлық алаңдарда жарнама береміз және мәмілені заңдық қорғаумен өткіземіз.',
sl1:'Нақты сатып алушылар',sl1s:'Кең клиенттер базасы',sl2:'Әділ бағалау',sl2s:'Нарықтық баға',sl3:'Заңдық қорғау',sl3s:'Құжаттарды тексеру',sl4:'Тез әрі стресссіз',sl4s:'Көрсетулерді өзімізге аламыз',
sell_f:'Пәтерімді бағалау',f_type:'Нысан түрі',f_rooms:'Бөлмелер',f_area:'Ауданы, м²',f_addr:'Мекенжай немесе ТК',f_price:'Қалаған баға, ₸',f_c:'Түсініктеме',
steps_h:'Қалай жұмыс істейміз',buyout_h:'2–3 күнде жедел сатып алу',buyout_p:'Ақша тез керек пе? Пәтеріңізді өзіміз сатып аламыз — көрсетусіз. Құжаттар бізде, есеп айырысу тез әрі қауіпсіз.',buyout_b:'Сатып алу сомасын білу',
about_h:'Atlant Estate — Астанадағы жылжымайтын мүлік агенттігі',about_p:'Астана нарығында 10 жылдан астам тәжірибесі бар команда. Пәтер сатып алуға, сатуға, ипотека рәсімдеуге және мәмілені кілтке дейін өткізуге көмектесеміз.',
team_h:'Біздің команда',office_h:'Біздің кеңсе',career_h:'Atlant Estate-тегі мансап',career_p:'Жылжымайтын мүлікте дамығыңыз келе ме? Тәлімгермен, оқумен және шексіз табыспен нөлден бастаңыз.',
cr1:'Нөлден оқыту',cr1s:'Тәлімгер және оқу жүйесі',cr2:'Табыс 1 000 000 ₸-ден',cr2s:'Шексіз — өзіңізге байланысты',cr3:'Жылдам бастау',cr3s:'Алғашқы мәмілелер алғашқы айларда',cr4:'Мықты команда',cr4s:'Әр кезеңде қолдау',cr_f:'Сұхбатқа жазылу',
cont_h:'Байланыс',cont_addr:'Астана, Асқар Тоқпанов к-сі, 33, «ARS» БО, 3 қабат, 311 кеңсе',route:'Бағыт құру',
fav_h:'Таңдаулылар',fav_e:'Сіз әзірге ештеңе қоспадыңыз',fav_eb:'Каталогқа өту',
l_general:'Өтінім қалдыру',l_general_s:'Маман 15 минут ішінде хабарласады',l_view:'Көруге жазылу',l_sell:'Пәтерді бағалау',l_mort:'Ипотека бойынша кеңес',l_career:'Сұхбат',l_pick:'Пәтер таңдау',l_buyout:'Жедел сатып алу',
ok_h:'Өтінім жіберілді!',ok_p:'WhatsApp-та өтініміңіз ашылады — «Жіберу» басыңыз. Маман 15 минутта жауап береді.',bad_ph:'Телефон нөмірін толық көрсетіңіз',
lead_t:'Сәлеметсіз бе! Atlant Estate сайтынан өтінім',l_obj:'Нысан',l_name:'Аты',l_phone:'Телефон',l_when:'Қашан',l_msg:'Түсініктеме',
units_r:'{n} бөлмелі',from_p:'{p} бастап',to_p:'{p} дейін'
}};
var L='ru';try{if(localStorage.getItem('at-lang')==='kz')L='kz'}catch(e){}
function t(k,v){var s=T[L][k];if(s==null)s=T.ru[k];if(s==null)return k;if(v&&typeof s==='string')s=s.replace(/\{(\w+)\}/g,function(m,x){return v[x]!=null?v[x]:''});return s}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fmt(n){return String(Math.round(n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')}
function money(n){return fmt(n)+' ₸'}
function mln(n){var m=n/1e6;var s=(m>=100?m.toFixed(0):m>=10?m.toFixed(1):m.toFixed(2)).replace(/\.?0+$/,'').replace('.',',');return s+' млн'}
function plural(n,a,b,c){n=Math.abs(n)%100;var n1=n%10;if(n>10&&n<20)return c;if(n1>1&&n1<5)return b;if(n1===1)return a;return c}
function offersW(n){return L==='kz'?t('offers'):plural(n,t('offer1'),t('offer2'),t('offers'))}
function digits(s){return String(s||'').replace(/\D/g,'')}
function phoneFmt(p){var d=digits(p);if(d.length===11&&d[0]==='8')d='7'+d.slice(1);return d.length===11?'+7 '+d.slice(1,4)+' '+d.slice(4,7)+' '+d.slice(7,9)+' '+d.slice(9):p}
function toast(m){var e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},2600)}
function ico(n,c){return '<svg class="i'+(c?' '+c:'')+'"><use href="#i-'+n+'"/></svg>'}

/* ---------------- объекты ---------------- */
var byId={};OBJ.forEach(function(o){byId[o.id]=o});
var PV='?v=2';function photos(o){var a=[];for(var k=1;k<=(o.ph||0);k++)a.push({f:'p/'+o.id+'/'+k+'.webp'+PV,s:'p/'+o.id+'/'+k+'-s.webp'+PV});return a}
function kindName(o){if(o.cat==='house')return o.area&&o.land&&!o.rooms&&o.id===303?t('land'):t('house');if(o.cat==='commercial')return t('com');return t('flat')}
function roomsTxt(o){if(!o.rooms)return '';return o.euro?t('r_euro',{n:o.rooms}):t('r_flat',{n:o.rooms})}
function areaTxt(o){if(o.area&&o.area2)return fmt(o.area)+'–'+fmt(o.area2)+' '+t('m2');return o.area?String(o.area).replace('.',',')+' '+t('m2'):''}
function title(o){
  if(o.cat==='new'||o.cat==='commercial'||(o.cat==='house'&&o.complex))return o.complex;
  var p=[];var r=roomsTxt(o);p.push(r?(o.euro?(L==='kz'?r+' пәтер':'Квартира '+r):r.replace(' кв.',' квартира')):t('flat'));
  if(o.area)p.push(areaTxt(o));if(o.floor)p.push(o.floors?t('fl',{f:o.floor,n:o.floors}):t('fl1',{f:o.floor}));
  return p.join(', ');
}
function params(o){
  var p=[];
  if(o.cat==='new'){if(o.units){p.push(o.units.map(function(u){return u[0]}).join(', ')+'-'+(L==='kz'?'бөлмелі':'комн.'))}if(o.area)p.push(areaTxt(o));if(o.ready)p.push(o.ready);if(o.cls)p.push(o.cls)}
  else if(o.cat==='house'){p.push(kindName(o));if(o.area)p.push(areaTxt(o));if(o.land)p.push(o.land+' '+t('sot'))}
  else if(o.cat==='commercial'){if(o.area)p.push(areaTxt(o));if(o.land)p.push(o.land+' '+t('sot'));if(o.levels)p.push(o.levels+' '+(L==='kz'?'деңгей':'уровня'))}
  else{var r=roomsTxt(o);p.push(r||t('flat'));if(o.area)p.push(areaTxt(o));if(o.floor)p.push(o.floors?t('fl',{f:o.floor,n:o.floors}):t('fl1',{f:o.floor}))}
  return p;
}
function priceTxt(o){if(!o.price)return t('ask');return (o.pfrom?t('from')+' ':'')+money(o.price)}
function perM2(o){if(!o.price||!o.area||o.pfrom||o.area2||o.cat==='house')return '';return t('per_m2',{p:fmt(o.price/o.area)})}
function addrTxt(o){var a=[];if(o.cat!=='new'&&o.cat!=='commercial'&&!(o.cat==='house'&&o.complex)&&o.complex)a.push((L==='kz'?'ТК «':'ЖК «')+o.complex+'»');if(o.address)a.push(o.address);return 'Астана'+(a.length?', '+a.join(', '):'')}
function distTxt(o){return o.district?(o.district+(L==='kz'?' ауданы':o.district.indexOf('р-н')>-1?'':' район')):''}
function tagsOf(o){var a=[];if(o.cat==='new')a.push(['g',t('newb')]);if(o.hot&&o.cat!=='new')a.push(['d','★ Топ']);if(o.repair&&o.cat==='flat')a.push(['',o.repair]);if(o.bargain)a.push(['',t('o_bargain')]);return a.slice(0,3)}

/* ---------------- избранное ---------------- */
var FAV=[];try{FAV=JSON.parse(localStorage.getItem('at-fav')||'[]')}catch(e){FAV=[]}
function isFav(id){return FAV.indexOf(id)>-1}
function toggleFav(id){var i=FAV.indexOf(id);if(i>-1)FAV.splice(i,1);else FAV.push(id);try{localStorage.setItem('at-fav',JSON.stringify(FAV))}catch(e){}favBadge();$$('[data-fav="'+id+'"]').forEach(function(b){b.classList.toggle('on',isFav(id));var s=b.querySelector('span');if(s)s.textContent=isFav(id)?t('faved'):t('fav')});toast(isFav(id)?t('faved'):'✓')}
function favBadge(){var b=$('#favN');b.textContent=FAV.length;b.hidden=!FAV.length}

/* ---------------- карточка ---------------- */
function phBlock(o,big){
  var ps=photos(o),h='<div class="ph">';
  if(ps.length){h+='<a class="sl" href="#/obj/'+o.id+'" aria-label="'+esc(title(o))+'">'+ps.slice(0,big?20:8).map(function(p,i){return '<img src="'+p.s+'" alt="'+esc(title(o))+'" loading="'+(i?'lazy':'lazy')+'" decoding="async">'}).join('')+'</a>';
    if(ps.length>1)h+='<span class="cnt">1/'+Math.min(ps.length,8)+'</span><button class="arr l" type="button" data-sl="-1" aria-label="Назад">'+ico('l')+'</button><button class="arr r" type="button" data-sl="1" aria-label="Вперёд">'+ico('r')+'</button>'}
  else h+='<a class="nophoto" href="#/obj/'+o.id+'">'+ico(o.cat==='new'?'new':o.cat==='house'?'house':o.cat==='commercial'?'shop':'flat')+'<span>'+t('nophoto')+'</span></a>';
  var tg=tagsOf(o);if(tg.length)h+='<div class="tags">'+tg.map(function(x){return '<span class="tag '+x[0]+'">'+esc(x[1])+'</span>'}).join('')+'</div>';
  h+='<button class="fav'+(isFav(o.id)?' on':'')+'" type="button" data-fav="'+o.id+'" aria-label="'+t('fav')+'">'+ico('heart')+'</button></div>';
  return h;
}
function card(o){
  var pm=perM2(o),d=distTxt(o);
  return '<article class="card">'+phBlock(o)+
  '<div class="cb"><a href="#/obj/'+o.id+'"><div class="pr">'+priceTxt(o)+'</div>'+(pm?'<div class="pm">'+pm+'</div>':'')+
  '<div class="pa">'+params(o).map(function(x,i){return (i?'<i>•</i>':'')+esc(x)}).join('')+'</div>'+
  '<div class="ad">'+esc(o.cat==='new'||o.cat==='commercial'||(o.cat==='house'&&o.complex)?o.complex:addrTxt(o))+'</div>'+
  (d?'<div class="dist">'+ico('pin')+esc(d)+'</div>':'')+'</a>'+
  '<div class="cact"><button class="btn b-line sm" type="button" data-showph="'+o.id+'">'+ico('phone')+'<span>'+t('show_ph')+'</span></button><a class="btn b-wa sm" style="flex:0 0 auto;width:42px;padding:0" href="'+waObj(o)+'" target="_blank" rel="noopener" aria-label="WhatsApp">'+ico('wa')+'</a></div></div></article>';
}
function agentOf(o){if(o.agent){var a=(D.agents||{})[o.agent];if(a)return a;var m=D.team.filter(function(x){return x.k===o.agent})[0];if(m)return {n:m.n,r:m.r,p:m.p}}return {n:t('agent_def'),r:t('agent_def_r'),p:CFG.phone,def:1}}
function objUrl(o){return location.href.split('#')[0]+'#/obj/'+o.id}
function waObj(o){var a=agentOf(o);return 'https://wa.me/'+digits(a.p)+'?text='+encodeURIComponent((L==='kz'?'Сәлеметсіз бе! Сайттағы нысан қызықтырады: ':'Здравствуйте! Интересует объект с сайта: ')+title(o)+', '+priceTxt(o)+' — '+objUrl(o))}

/* ---------------- фильтры ---------------- */
function parseQ(s){var o={};(s||'').split('&').forEach(function(p){if(!p)return;var kv=p.split('=');o[decodeURIComponent(kv[0])]=decodeURIComponent(kv[1]||'')});return o}
function buildQ(o){return Object.keys(o).filter(function(k){return o[k]!==''&&o[k]!=null}).map(function(k){return encodeURIComponent(k)+'='+encodeURIComponent(o[k])}).join('&')}
function filt(f){
  var rooms=(f.rooms||'').split(',').filter(Boolean).map(Number),opts=(f.opts||'').split(',').filter(Boolean);
  var pmin=f.pmin?parseFloat(String(f.pmin).replace(',','.'))*1e6:0,pmax=f.pmax?parseFloat(String(f.pmax).replace(',','.'))*1e6:0;
  var amin=f.amin?+f.amin:0,amax=f.amax?+f.amax:0,q=(f.q||'').toLowerCase().trim();
  var r=OBJ.filter(function(o){
    if(f.cat&&o.cat!==f.cat)return false;
    if(rooms.length){var rs=o.units?o.units.map(function(u){return u[0]}):[o.rooms||0];if(!rs.some(function(x){return rooms.indexOf(x>=4?4:x)>-1}))return false}
    if(pmin&&(!o.price||(o.units?Math.max.apply(null,o.units.map(function(u){return u[3]||u[2]})):o.price)<pmin))return false;
    if(pmax&&(!o.price||o.price>pmax))return false;
    if(amin&&(!o.area||(o.area2||o.area)<amin))return false;
    if(amax&&(!o.area||o.area>amax))return false;
    if(f.dist&&o.district!==f.dist)return false;
    if(opts.indexOf('bargain')>-1&&!o.bargain)return false;
    if(opts.indexOf('furn')>-1&&!o.furn)return false;
    if(opts.indexOf('mort')>-1&&!(o.mort||o.cat==='new'))return false;
    if(q){var hay=[title(o),o.complex,o.address,o.district,o.desc,o.dev].join(' ').toLowerCase();if(q.split(/\s+/).some(function(w){return hay.indexOf(w)<0}))return false}
    return true});
  var s=f.sort||'new';
  r.sort(function(a,b){
    if(s==='cheap')return (a.price||9e12)-(b.price||9e12);
    if(s==='exp')return (b.price||0)-(a.price||0);
    if(s==='area')return (b.area||0)-(a.area||0);
    return (a.rank||99)-(b.rank||99)});
  return r;
}
function districts(){var s={};OBJ.forEach(function(o){if(o.district&&o.district.indexOf('р-н')<0)s[o.district]=1});return Object.keys(s).sort()}

/* ---------------- ипотека ---------------- */
function mortHTML(id,price){
  price=price||30000000;
  return '<div class="mgrid" data-mort="'+id+'"><div>'+
  '<div class="progs" style="margin:0 0 16px">'+
   '<button type="button" class="prog on" data-prog="7"><b>'+t('p_7')+'</b><span>'+t('p_7s')+'</span><em>7%</em></button>'+
   '<button type="button" class="prog" data-prog="19"><b>'+t('p_mk')+'</b><span>'+t('p_mks')+'</span><em>~19%</em></button>'+
   '<button type="button" class="prog" data-prog="own"><b>'+t('p_own')+'</b><span>'+t('p_owns')+'</span><em>%</em></button></div>'+
  '<div class="fgrid">'+
   '<div class="fld" style="grid-column:1/-1"><label>'+t('m_price')+'</label><input class="inp" inputmode="numeric" data-m="price" value="'+fmt(price)+'"></div>'+
   '<div class="fld"><label>'+t('m_down')+' — <b data-m="dpct">20%</b></label><input class="inp" inputmode="numeric" data-m="down" value="'+fmt(price*.2)+'"><input class="range" type="range" min="0" max="90" step="1" value="20" data-m="drange"></div>'+
   '<div class="fld"><label>'+t('m_term')+' — <b data-m="tv">20</b></label><input class="inp" inputmode="numeric" data-m="term" value="20"><input class="range" type="range" min="1" max="25" step="1" value="20" data-m="trange"></div>'+
   '<div class="fld"><label>'+t('m_rate')+'</label><input class="inp" inputmode="decimal" data-m="rate" value="7"></div>'+
  '</div><p class="note">'+t('m_note')+'</p></div>'+
  '<div class="mres"><div><small>'+t('m_pay')+'</small><div class="big" data-m="pay">—</div></div>'+
   '<div class="line"><span>'+t('m_loan')+'</span><b data-m="loan">—</b></div>'+
   '<div class="line"><span>'+t('m_over')+'</span><b data-m="over">—</b></div>'+
   '<div class="line"><span>'+t('m_inc')+'</span><b data-m="inc">—</b></div>'+
   '<button class="btn b-gold full" type="button" data-lead="mort" style="margin-top:6px">'+t('m_get')+'</button></div></div>';
}
function mortCalc(box){
  var g=function(k){return box.querySelector('[data-m="'+k+'"]')};
  var price=+digits(g('price').value)||0,down=+digits(g('down').value)||0,term=Math.max(1,Math.min(30,+digits(g('term').value)||1)),rate=parseFloat(String(g('rate').value).replace(',','.'))||0;
  if(down>price)down=price;var pct=price?Math.round(down/price*100):0;g('dpct').textContent=pct+'%';g('drange').value=pct;g('tv').textContent=term;g('trange').value=term;
  var loan=price-down,n=term*12,r=rate/1200,pay=loan<=0?0:(r?loan*r/(1-Math.pow(1+r,-n)):loan/n);
  g('pay').textContent=money(pay);g('loan').textContent=money(loan);g('over').textContent=money(Math.max(0,pay*n-loan));g('inc').textContent=t('from')+' '+money(pay*2);
}
function mortBind(box){
  var g=function(k){return box.querySelector('[data-m="'+k+'"]')};
  function nf(e){var el=e.target;var v=digits(el.value);el.value=v?fmt(+v):''}
  g('price').addEventListener('input',function(e){nf(e);var p=+digits(g('price').value)||0;var pct=+g('drange').value;g('down').value=fmt(p*pct/100);mortCalc(box)});
  g('down').addEventListener('input',function(e){nf(e);mortCalc(box)});
  g('drange').addEventListener('input',function(){var p=+digits(g('price').value)||0;g('down').value=fmt(p*(+g('drange').value)/100);mortCalc(box)});
  g('term').addEventListener('input',function(){mortCalc(box)});
  g('trange').addEventListener('input',function(){g('term').value=g('trange').value;mortCalc(box)});
  g('rate').addEventListener('input',function(){$$('.prog',box).forEach(function(b){b.classList.toggle('on',b.dataset.prog==='own')});mortCalc(box)});
  $$('.prog',box).forEach(function(b){b.addEventListener('click',function(){$$('.prog',box).forEach(function(x){x.classList.remove('on')});b.classList.add('on');
    if(b.dataset.prog==='7'){g('rate').value='7';if(+g('drange').value<20){g('drange').value=20;g('drange').dispatchEvent(new Event('input'))}if(+g('term').value>25){g('term').value=25}}
    else if(b.dataset.prog==='19'){g('rate').value='19'}else{g('rate').focus();g('rate').select()}mortCalc(box)})});
  mortCalc(box);
}

/* ---------------- формы и заявки ---------------- */
function phoneMask(el){el.addEventListener('input',function(){var d=digits(el.value);if(d[0]==='8')d='7'+d.slice(1);if(d&&d[0]!=='7')d='7'+d;d=d.slice(0,11);var s='+7';if(d.length>1)s+=' ('+d.slice(1,4);if(d.length>=4)s+=') '+d.slice(4,7);if(d.length>=7)s+='-'+d.slice(7,9);if(d.length>=9)s+='-'+d.slice(9,11);el.value=d?s:''});el.addEventListener('focus',function(){if(!el.value)el.value='+7 '})}
function sendLead(kind,data,o){
  var lines=[t('lead_t')+' — '+t('l_'+kind)];
  if(o)lines.push(t('l_obj')+': '+title(o)+', '+priceTxt(o)+' (№'+o.id+') '+objUrl(o));
  Object.keys(data).forEach(function(k){if(data[k])lines.push(k+': '+data[k])});
  var to=o?digits(agentOf(o).p):CFG.wa;
  var url='https://wa.me/'+to+'?text='+encodeURIComponent(lines.join('\n'));
  if(CFG.api){try{fetch(CFG.api+'/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:kind,obj:o?o.id:null,data:data,page:location.hash})}).catch(function(){})}catch(e){}}
  window.open(url,'_blank','noopener');
}
function leadForm(kind,o){
  var extra='';
  if(kind==='sell'||kind==='buyout')extra='<select class="sel" name="'+t('f_type')+'"><option>'+t('flat')+'</option><option>'+t('house')+'</option><option>'+t('com')+'</option></select><input class="inp" name="'+t('f_addr')+'" placeholder="'+t('f_addr')+'">';
  if(kind==='pick'||kind==='general')extra='<input class="inp" name="'+t('l_msg')+'" placeholder="'+t('req')+'">';
  return '<h3>'+t('l_'+kind)+'</h3><p class="sub" style="margin:4px 0 0">'+(o?esc(title(o))+' · '+priceTxt(o):t('l_general_s'))+'</p>'+
  '<form class="form" data-form="'+kind+'"'+(o?' data-obj="'+o.id+'"':'')+'><input class="inp" name="'+t('l_name')+'" placeholder="'+t('name')+'" autocomplete="name"><input class="inp" name="'+t('l_phone')+'" placeholder="+7 (___) ___-__-__" inputmode="tel" autocomplete="tel" data-ph required>'+extra+'<button class="btn b-gold full" type="submit">'+t('send')+'</button></form>'+
  '<div class="ok-msg">'+ico('ok')+'<h3 style="padding:0">'+t('ok_h')+'</h3><p class="sub" style="margin-top:6px">'+t('ok_p')+'</p></div>';
}
function openLead(kind,oid){var o=oid?byId[oid]:null;$('#leadBody').innerHTML=leadForm(kind,o);openModal('leadM');bindForms($('#leadBody'))}
function bindForms(root){
  $$('[data-ph]',root).forEach(phoneMask);
  $$('form[data-form]',root).forEach(function(f){if(f._b)return;f._b=1;f.addEventListener('submit',function(e){e.preventDefault();
    var data={},ok=true;$$('input,select,textarea',f).forEach(function(el){if(!el.name)return;var v=el.value.trim();if(el.hasAttribute('data-ph')){if(digits(v).length!==11){ok=false;el.focus();el.style.borderColor='#e5484d';toast(t('bad_ph'))}else el.style.borderColor=''}if(v&&v!=='+7')data[el.name]=v});
    if(!ok)return;var o=f.dataset.obj?byId[f.dataset.obj]:null;if(f.dataset.extra)data[t('l_when')]=f.dataset.extra;
    sendLead(f.dataset.form,data,o);var okm=f.parentNode.querySelector('.ok-msg');if(okm){f.style.display='none';okm.style.display='block'}else{toast(t('ok_h'));f.reset()}})});
}
function openModal(id){$('#'+id).classList.add('on');document.body.style.overflow='hidden'}
function closeModals(){$$('.modal.on').forEach(function(m){m.classList.remove('on')});document.body.style.overflow=''}

/* ---------------- карта (Leaflet) ---------------- */
var LF=null;
function leaflet(){if(LF)return LF;LF=new Promise(function(res,rej){var c=document.createElement('link');c.rel='stylesheet';c.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';document.head.appendChild(c);var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';s.onload=function(){res(window.L)};s.onerror=rej;document.head.appendChild(s)});return LF}
function baseMap(el,center,zoom){var Lf=window.L;var m=Lf.map(el,{zoomControl:true,attributionControl:true,scrollWheelZoom:true}).setView(center||[51.13,71.43],zoom||11);
  Lf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(m);return m}
var MAP=null;
function catalogMap(list){
  var el=$('#map');if(!el)return;
  leaflet().then(function(Lf){
    if(MAP){MAP.remove();MAP=null}
    MAP=baseMap(el);var pts=[];
    list.forEach(function(o){if(!o.lat)return;var ic=Lf.divIcon({className:'',html:'<span class="mpin'+(o.cat==='new'?' g':'')+'">'+(o.price?(o.pfrom?t('from')+' ':'')+mln(o.price):'?')+'</span>',iconSize:[0,0]});
      var ps=photos(o);var mk=Lf.marker([o.lat,o.lng],{icon:ic}).addTo(MAP);
      mk.bindPopup('<a class="mpop" href="#/obj/'+o.id+'">'+(ps[0]?'<img src="'+ps[0].s+'" alt="">':'')+'<div><b>'+priceTxt(o)+'</b>'+esc(params(o).join(' · '))+'<br><span style="color:#6b7280">'+esc(o.complex||addrTxt(o))+'</span></div></a>',{closeButton:false});
      pts.push([o.lat,o.lng])});
    if(pts.length>1)MAP.fitBounds(pts,{padding:[40,40],maxZoom:14});else if(pts.length)MAP.setView(pts[0],14);
    setTimeout(function(){MAP&&MAP.invalidateSize()},200);
  }).catch(function(){el.innerHTML='<div class="empty">Карта недоступна</div>'});
}

/* ---------------- представления ---------------- */
function heroCount(f){return filt(f).length}
function homeV(){
  var top=OBJ.filter(function(o){return o.hot});var heroO=byId[112]||top[0];var hp=photos(heroO)[0];
  var cnt=function(c){return OBJ.filter(function(o){return o.cat===c}).length};
  var tiles=[['key',t('s1'),t('s1s'),'#/catalog?cat=new'],['flat',t('s2'),t('s2s'),'#/sell'],['bolt',t('s3'),t('s3s'),'#/sell#buyout'],['calc',t('s4'),t('s4s'),'#/mortgage']];
  var parts=D.reviews.map(function(r){return '<div class="rev"><div class="st">★★★★★</div><p>'+esc(r.t)+'</p><small>'+esc(r.n)+'</small></div>'}).join('');
  return '<section class="hero"><div class="w hgrid"><div class="hbox">'+
   '<h1>'+t('h1')+'</h1><p class="lead">'+t('h1_lead')+'</p>'+
   '<div class="tabs" id="htabs"><button type="button" class="on" data-ht="buy">'+t('t_buy')+'</button><button type="button" data-ht="sell">'+t('t_sell')+'</button><button type="button" data-ht="mort">'+t('t_mort')+'</button></div>'+
   '<div data-hp="buy"><div class="fgrid">'+
     '<div class="fld"><select class="sel" id="hCat"><option value="">'+t('any_type')+'</option><option value="flat">'+t('cat_flat')+'</option><option value="new">'+t('cat_new')+'</option><option value="house">'+t('cat_house')+'</option><option value="commercial">'+t('cat_com')+'</option></select></div>'+
     '<div class="fld"><div class="two"><input id="hPmin" inputmode="decimal" placeholder="'+(L==='kz'?'Бағасы, млн бастап':'Цена от, млн')+'"><span></span><input id="hPmax" inputmode="decimal" placeholder="'+t('to')+', млн ₸"></div></div>'+
     '<div class="fld" style="grid-column:1/-1"><div class="chips" id="hRooms">'+[1,2,3,4].map(function(n){return '<button type="button" class="chip" data-r="'+n+'">'+(n===4?'4+':n)+'</button>'}).join('')+'<span style="align-self:center;color:#6b7280;font-size:13px;margin-left:4px">'+t('rooms')+'</span></div></div>'+
     '<div class="fld srch" style="grid-column:1/-1">'+ico('search')+'<input class="inp" id="hQ" placeholder="'+t('q_ph')+'"></div>'+
   '</div><button class="btn b-gold full hcount" type="button" id="hGo">'+t('show_n',{n:'<b id="hN">'+OBJ.length+'</b>'})+' <span id="hW">'+offersW(OBJ.length)+'</span></button></div>'+
   '<div data-hp="sell" hidden><form class="form" data-form="sell" style="margin-top:0"><div class="fgrid"><select class="sel" name="'+t('f_type')+'"><option>'+t('flat')+'</option><option>'+t('house')+'</option><option>'+t('com')+'</option></select><input class="inp" name="'+t('f_rooms')+'" placeholder="'+t('f_rooms')+'" inputmode="numeric"></div><input class="inp" name="'+t('f_addr')+'" placeholder="'+t('f_addr')+'"><input class="inp" name="'+t('l_phone')+'" placeholder="+7 (___) ___-__-__" inputmode="tel" data-ph><button class="btn b-gold full" type="submit">'+t('sell_f')+'</button></form></div>'+
   '<div data-hp="mort" hidden><div class="fgrid"><div class="fld"><label>'+t('m_price')+'</label><input class="inp" id="qmP" inputmode="numeric" value="30 000 000"></div><div class="fld"><label>'+t('m_down')+'</label><input class="inp" id="qmD" inputmode="numeric" value="6 000 000"></div></div><div style="display:flex;justify-content:space-between;align-items:center;margin:14px 2px"><span style="color:#6b7280">7-20-25 · 25 '+(L==='kz'?'жыл':'лет')+'</span><b style="font-size:22px" id="qmR">—</b></div><a class="btn b-gold full" href="#/mortgage">'+t('d_mort')+'</a></div>'+
  '</div><a class="hside" href="#/obj/'+heroO.id+'">'+(hp?'<img src="'+hp.f+'" alt="'+esc(title(heroO))+'">':'')+
   '<div class="hstats"><div><b>10+</b>'+t('st_years')+'</div><div><b>4,7 ★</b>'+t('st_rate')+'</div><div><b>109</b>'+t('st_rev')+'</div><div><b>'+OBJ.length+'</b>'+t('st_obj')+'</div></div>'+
   '<div class="cap"><b>'+esc(title(heroO))+'</b><span>'+esc(heroO.address||'')+'</span></div></a></div></section>'+
  '<section class="sec"><div class="w"><div class="cats">'+
   [['flat','flat',t('cat_flat'),t('c_flat')],['new','new',t('cat_new'),t('c_new')],['house','house',t('cat_house'),t('c_house')],['commercial','shop',t('n_com'),t('c_com')]].map(function(c){return '<a class="cat" href="#/catalog?cat='+c[0]+'"><b>'+c[2]+'</b><span>'+c[3]+'</span><span style="margin-top:auto;font-weight:700;color:#14171f">'+(cnt(c[0])?cnt(c[0])+' '+offersW(cnt(c[0])):(L==='kz'?'Сұрау бойынша таңдаймыз':'Подберём под запрос'))+'</span><span class="ci">'+ico(c[1])+'</span></a>'}).join('')+
  '</div></div></section>'+
  '<section class="sec" style="padding-top:8px"><div class="w"><div class="panel"><div class="sh"><div><h2 class="h2">'+t('spec_h')+'</h2><p class="sub" style="margin:0">'+t('spec_s')+'</p></div><a class="btn b-line sm" href="#/catalog">'+t('all_obj')+' →</a></div>'+
   '<div class="pills" id="spP" style="margin-bottom:14px"><button type="button" class="pill on" data-sp="hot">★ Топ</button><button type="button" class="pill" data-sp="flat">'+t('cat_flat')+'</button><button type="button" class="pill" data-sp="new">'+t('cat_new')+'</button>'+(cnt('house')?'<button type="button" class="pill" data-sp="house">'+t('cat_house')+'</button>':'')+(cnt('commercial')?'<button type="button" class="pill" data-sp="commercial">'+t('n_com')+'</button>':'')+'</div>'+
   '<div class="row" id="spR">'+top.map(card).join('')+'</div></div></div></section>'+
  '<section class="sec"><div class="w"><h2 class="h2">'+t('srv_h')+'</h2><p class="sub"></p><div class="tiles">'+tiles.map(function(x){return '<a class="tile" href="'+x[3]+'">'+ico(x[0])+'<b>'+x[1]+'</b><span>'+x[2]+'</span></a>'}).join('')+'</div></div></section>'+
  '<section class="sec"><div class="w"><div class="sh"><div><h2 class="h2">'+t('new_h')+'</h2><p class="sub" style="margin:0">'+t('new_s')+'</p></div><a class="btn b-line sm" href="#/catalog?cat=new">'+t('cat_new')+' →</a></div><div class="row">'+OBJ.filter(function(o){return o.cat==='new'}).map(card).join('')+'</div></div></section>'+
  '<section class="sec"><div class="w"><h2 class="h2">'+t('why_h')+'</h2><p class="sub"></p><div class="stats">'+[['10+',t('w1'),t('w1s')],['PANA',t('w2'),t('w2s')],['100%',t('w3'),t('w3s')],['🔑',t('w4'),t('w4s')]].map(function(x){return '<div class="stat"><b>'+x[0]+'</b><div style="font-weight:700;margin-top:6px">'+x[1]+'</div><span>'+x[2]+'</span></div>'}).join('')+'</div></div></section>'+
  '<section class="sec"><div class="w"><div class="sh"><div><h2 class="h2">'+t('rev_h')+'</h2><p class="sub" style="margin:0">'+t('rev_s')+'</p></div><a class="btn b-line sm" href="https://2gis.kz/astana/search/Atlant%20Estate" target="_blank" rel="noopener">'+t('rev_all')+' →</a></div><div class="revs">'+parts+'</div></div></section>'+
  pickBand()+
  '<section class="sec"><div class="w"><h2 class="h2">'+t('partners_h')+'</h2><p class="sub"></p><div class="partners">'+['BI Group','BAZIS-A','Sensata Group','Beles Holding','SAT-NS','Orda Invest','Ulytau Group','Sardar Group'].map(function(p){return '<span>'+p+'</span>'}).join('')+'</div></div></section>';
}
function pickBand(){return '<section class="sec"><div class="w"><div class="cta-band"><div><h2>'+t('pick_h')+'</h2><p>'+t('pick_p')+'</p></div><form data-form="pick"><input class="inp" name="'+t('l_name')+'" placeholder="'+t('name')+'"><input class="inp" name="'+t('l_phone')+'" placeholder="+7 (___) ___-__-__" inputmode="tel" data-ph><input class="inp" name="'+t('l_msg')+'" placeholder="'+t('req')+'"><button class="btn b-gold full" type="submit">'+t('send')+'</button></form></div></div></section>'}
function homeBind(){
  var rooms=[];
  function cur(){return {cat:$('#hCat').value,rooms:rooms.join(','),pmin:$('#hPmin').value,pmax:$('#hPmax').value,q:$('#hQ').value}}
  function upd(){var n=heroCount(cur());$('#hN').textContent=n;$('#hW').textContent=offersW(n)}
  $$('#hRooms .chip').forEach(function(b){b.addEventListener('click',function(){var r=+b.dataset.r;var i=rooms.indexOf(r);if(i>-1)rooms.splice(i,1);else rooms.push(r);b.classList.toggle('on');upd()})});
  ['hCat','hPmin','hPmax','hQ'].forEach(function(id){$('#'+id).addEventListener('input',upd)});
  $('#hQ').addEventListener('keydown',function(e){if(e.key==='Enter')$('#hGo').click()});
  $('#hGo').addEventListener('click',function(){location.hash='#/catalog?'+buildQ(cur())});
  $$('#htabs button').forEach(function(b){b.addEventListener('click',function(){$$('#htabs button').forEach(function(x){x.classList.toggle('on',x===b)});$$('[data-hp]').forEach(function(p){p.hidden=p.dataset.hp!==b.dataset.ht})})});
  function qm(){var p=+digits($('#qmP').value)||0,d=+digits($('#qmD').value)||0,loan=Math.max(0,p-d),r=7/1200,n=300;$('#qmR').textContent=money(loan?loan*r/(1-Math.pow(1+r,-n)):0)+(L==='kz'?'/ай':'/мес')}
  ['qmP','qmD'].forEach(function(id){$('#'+id).addEventListener('input',function(e){var v=digits(e.target.value);e.target.value=v?fmt(+v):'';qm()})});qm();
  $$('#spP .pill').forEach(function(b){b.addEventListener('click',function(){$$('#spP .pill').forEach(function(x){x.classList.toggle('on',x===b)});var k=b.dataset.sp;var l=OBJ.filter(function(o){return k==='hot'?o.hot:o.cat===k});$('#spR').innerHTML=l.length?l.map(card).join(''):'<div class="empty" style="min-width:280px"><b>'+t('empty_h')+'</b>'+t('empty_p')+'<div style="margin-top:14px"><button class="btn b-gold" type="button" data-lead="pick">'+t('empty_btn')+'</button></div></div>';sliders($('#spR'))})});
}
var CF={},MAPON=true;try{MAPON=localStorage.getItem('at-map')!=='0'}catch(e){}
function catalogV(q){
  CF=q;var list=filt(q),cat=q.cat||'',rooms=(q.rooms||'').split(',').filter(Boolean),opts=(q.opts||'').split(',').filter(Boolean);
  var hc=t('h_cat')[cat]||t('h_cat')[''];
  return '<div class="cbar"><div class="w"><div class="fbar">'+
   '<select class="sel" data-f="cat"><option value="">'+t('cat_all')+'</option><option value="flat"'+(cat==='flat'?' selected':'')+'>'+t('cat_flat')+'</option><option value="new"'+(cat==='new'?' selected':'')+'>'+t('cat_new')+'</option><option value="house"'+(cat==='house'?' selected':'')+'>'+t('cat_house')+'</option><option value="commercial"'+(cat==='commercial'?' selected':'')+'>'+t('n_com')+'</option></select>'+
   '<div class="chips" style="flex-wrap:nowrap">'+[1,2,3,4].map(function(n){return '<button type="button" class="chip'+(rooms.indexOf(String(n))>-1?' on':'')+'" data-fr="'+n+'">'+(n===4?'4+':n)+(n===1?(L==='kz'?' бөл.':' к.'):'')+'</button>'}).join('')+'</div>'+
   '<div class="two" title="'+t('price')+'"><input data-f="pmin" inputmode="decimal" placeholder="'+t('from')+', млн ₸" value="'+esc(q.pmin||'')+'"><span></span><input data-f="pmax" inputmode="decimal" placeholder="'+t('to')+', млн ₸" value="'+esc(q.pmax||'')+'"></div>'+
   '<div class="two" title="'+t('area')+'" style="min-width:170px"><input data-f="amin" inputmode="numeric" placeholder="'+t('from')+', м²" value="'+esc(q.amin||'')+'"><span></span><input data-f="amax" inputmode="numeric" placeholder="'+t('to')+', м²" value="'+esc(q.amax||'')+'"></div>'+
   '<select class="sel" data-f="dist"><option value="">'+t('dist_all')+'</option>'+districts().map(function(d){return '<option'+(q.dist===d?' selected':'')+'>'+esc(d)+'</option>'}).join('')+'</select>'+
   '<div class="srch">'+ico('search')+'<input class="inp" data-f="q" placeholder="'+t('q_ph')+'" value="'+esc(q.q||'')+'"></div>'+
   [['bargain',t('o_bargain')],['furn',t('o_furn')],['mort',t('o_mort')]].map(function(x){return '<button type="button" class="chip'+(opts.indexOf(x[0])>-1?' on':'')+'" data-fo="'+x[0]+'" style="white-space:nowrap">'+x[1]+'</button>'}).join('')+
   '<button type="button" class="btn b-line sm" data-freset style="height:42px">'+t('reset')+'</button>'+
  '</div></div></div>'+
  '<div class="w"><div class="crumbs"><a href="#/">'+t('home')+'</a><i>›</i><a href="#/catalog">'+t('buy')+'</a>'+(cat?'<i>›</i><span>'+esc(t({flat:'cat_flat',new:'cat_new',house:'cat_house',commercial:'n_com'}[cat]))+'</span>':'')+'</div>'+
  '<div class="clay'+(MAPON?'':' nomap')+'" id="clay"><div><div class="ctop"><div><h1>'+esc(hc)+'</h1><div class="n">'+list.length+' '+offersW(list.length)+'</div></div><div style="display:flex;gap:8px"><select class="sel" data-f="sort" style="width:auto;height:42px">'+[['new',t('sort_new')],['cheap',t('sort_cheap')],['exp',t('sort_exp')],['area',t('sort_area')]].map(function(s){return '<option value="'+s[0]+'"'+((q.sort||'new')===s[0]?' selected':'')+'>'+s[1]+'</option>'}).join('')+'</select><button class="btn b-line sm" type="button" id="mapT" style="height:42px">'+ico('map')+'<span>'+(MAPON?t('hide_map'):t('show_map'))+'</span></button></div></div>'+
  (list.length?'<div class="cgrid">'+list.map(card).join('')+'</div>':'<div class="empty"><b>'+t('empty_h')+'</b>'+t('empty_p')+'<div style="margin-top:16px"><button class="btn b-gold" type="button" data-lead="pick">'+t('empty_btn')+'</button></div></div>')+
  '</div><div class="mapw" id="mapw"><div id="map"></div></div></div></div>'+
  '<button class="btn b-dark mapbtn" type="button" id="mapM">'+ico('map')+'<span>'+t('map')+'</span></button>';
}
function catalogBind(){
  var q=Object.assign({},CF),tm;
  function go(){location.replace('#/catalog?'+buildQ(q))}
  $$('[data-f]').forEach(function(el){var ev=el.tagName==='SELECT'?'change':'input';el.addEventListener(ev,function(){q[el.dataset.f]=el.value;clearTimeout(tm);tm=setTimeout(go,el.tagName==='SELECT'?0:600)})});
  $$('[data-fr]').forEach(function(b){b.addEventListener('click',function(){var r=(q.rooms||'').split(',').filter(Boolean);var i=r.indexOf(b.dataset.fr);if(i>-1)r.splice(i,1);else r.push(b.dataset.fr);q.rooms=r.join(',');go()})});
  $$('[data-fo]').forEach(function(b){b.addEventListener('click',function(){var r=(q.opts||'').split(',').filter(Boolean);var i=r.indexOf(b.dataset.fo);if(i>-1)r.splice(i,1);else r.push(b.dataset.fo);q.opts=r.join(',');go()})});
  $('[data-freset]').addEventListener('click',function(){q={cat:q.cat||''};go()});
  $('#mapT').addEventListener('click',function(){MAPON=!MAPON;try{localStorage.setItem('at-map',MAPON?'1':'0')}catch(e){}$('#clay').classList.toggle('nomap',!MAPON);$('#mapT span').textContent=MAPON?t('hide_map'):t('show_map');if(MAPON)catalogMap(filt(CF))});
  $('#mapM').addEventListener('click',function(){var w=$('#mapw');var on=!w.classList.contains('full');w.classList.toggle('full',on);$('#mapM span').textContent=on?t('list'):t('map');if(on)catalogMap(filt(CF))});
  if(MAPON&&window.innerWidth>1000)catalogMap(filt(CF));
}
function objV(id){
  var o=byId[id];if(!o)return '<div class="w sec"><div class="empty"><b>Объект не найден</b><a class="btn b-gold" href="#/catalog" style="margin-top:14px">'+t('all_obj')+'</a></div></div>';
  var ps=photos(o),ag=agentOf(o),pm=perM2(o),catN={flat:'cat_flat',new:'cat_new',house:'cat_house',commercial:'n_com'}[o.cat];
  var g='';
  if(ps.length>=3)g='<div class="gal">'+ps.slice(0,3).map(function(p,i){return '<img class="'+(i?'s':'m')+'" src="'+(i?p.s:p.f)+'" alt="'+esc(title(o))+'" data-gal="'+i+'">'}).join('')+'<button class="btn b-line sm all" type="button" data-gal="0">'+ico('cam')+' '+ps.length+' '+t('photos')+'</button></div>';
  else if(ps.length)g='<div class="gal one"><img class="m" src="'+ps[0].f+'" alt="'+esc(title(o))+'" data-gal="0">'+(ps.length>1?'<button class="btn b-line sm all" type="button" data-gal="0">'+ico('cam')+' '+ps.length+' '+t('photos')+'</button>':'')+'</div>';
  else g='<div class="gal one"><div class="nophoto">'+ico(o.cat==='new'?'new':o.cat==='house'?'house':o.cat==='commercial'?'shop':'flat')+'<span>'+t('nophoto')+'</span></div></div>';
  var ch=[['hash',t('c_code'),'№ '+o.id]];
  if(o.complex&&o.cat==='flat')ch.push(['new',t('c_cx'),o.complex]);
  if(o.area)ch.push(['area',t('c_area'),areaTxt(o)]);
  if(o.rooms)ch.push(['flat',t('c_rooms'),roomsTxt(o)]);
  if(o.floor)ch.push(['stairs',t('c_floor'),o.floors?o.floor+' / '+o.floors:String(o.floor)]);
  if(o.levels)ch.push(['stairs',t('c_levels'),String(o.levels)]);
  if(o.land)ch.push(['area',t('c_land'),o.land+' '+t('sot')]);
  if(o.year)ch.push(['cal',t('c_year'),String(o.year)]);
  if(o.ready)ch.push(['cal',t('c_ready'),o.ready]);
  if(o.repair)ch.push(['brush',t('c_repair'),o.repair]);
  if(o.walls)ch.push(['wall',t('c_walls'),o.walls]);
  if(o.ceil)ch.push(['stairs',t('c_ceil'),String(o.ceil).replace('.',',')+' м']);
  if(o.cls)ch.push(['shield',t('c_cls'),o.cls]);
  if(o.dev)ch.push(['key',t('c_dev'),o.dev]);
  if(o.district)ch.push(['pin',t('c_dist'),o.district]);
  var days=[],dn=L==='kz'?['Жс','Дс','Сс','Ср','Бс','Жм','Сб']:['Вс','Пн','Вт','Ср','Чт','Пт','Сб'],mn=L==='kz'?['қаң','ақп','нау','сәу','мам','мау','шіл','там','қыр','қаз','қар','жел']:['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
  for(var i=0;i<10;i++){var d=new Date();d.setDate(d.getDate()+i);if(d.getDay()===0)continue;days.push('<button type="button" class="day'+(days.length?'':' on')+'" data-day="'+d.getDate()+' '+mn[d.getMonth()]+'">'+(i===0?(L==='kz'?'Бүгін':'Сегодня'):i===1?(L==='kz'?'Ертең':'Завтра'):dn[d.getDay()])+'<b>'+d.getDate()+'</b>'+mn[d.getMonth()]+'</button>')}
  var units='';
  if(o.units)units='<div class="oblock"><h2>'+t('d_units')+'</h2><div class="list">'+o.units.map(function(u){return '<div class="li" style="justify-content:space-between;align-items:center;border-bottom:1px solid #f1f2f4;padding-bottom:10px"><div style="display:flex;gap:12px;align-items:center"><span class="n">'+u[0]+'</span><div><b>'+t('units_r',{n:u[0]})+'</b>'+(u[1]?'<span>'+String(u[1]).replace('.',',')+' '+t('m2')+'</span>':'')+'</div></div><b style="white-space:nowrap">'+(u[3]?mln(u[2])+' – '+mln(u[3])+' ₸':t('from')+' '+money(u[2]))+'</b></div>'}).join('')+'</div><button class="btn b-soft full" type="button" data-lead="view" data-oid="'+o.id+'" style="margin-top:14px">'+(L==='kz'?'Прайс пен жоспарларды алу':'Получить прайс и планировки')+'</button></div>';
  var sim=OBJ.filter(function(x){return x.cat===o.cat&&x.id!==o.id}).slice(0,8);
  return '<div class="w"><div class="crumbs"><a href="#/">'+t('home')+'</a><i>›</i><a href="#/catalog">'+t('buy')+'</a><i>›</i><a href="#/catalog?cat='+o.cat+'">'+esc(t(catN))+'</a><i>›</i><span>'+esc(title(o))+'</span></div>'+
  '<div class="ogrid"><div>'+g+
  '<div class="oblock"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div><div class="oprice">'+priceTxt(o)+'</div>'+(pm?'<div class="pm" style="font-size:14px">'+pm+'</div>':'')+'</div><button class="fav'+(isFav(o.id)?' on':'')+'" style="position:static" type="button" data-fav="'+o.id+'" aria-label="'+t('fav')+'">'+ico('heart')+'</button></div>'+
   '<div class="otitle">'+esc(title(o))+'</div><div class="oaddr">'+esc(addrTxt(o))+'</div>'+(distTxt(o)?'<div class="dist" style="margin-top:6px">'+ico('pin')+esc(distTxt(o))+(o.lat?' · <a href="#omap" data-scroll="omap" style="color:#c79b3b;font-weight:700">'+t('d_map')+'</a>':'')+'</div>':'')+
   '<div class="feat">'+tagsOf(o).map(function(x){return '<span>'+esc(x[1])+'</span>'}).join('')+'</div></div>'+
  units+
  '<div class="oblock"><h2>'+t('d_desc')+'</h2><div class="desc">'+esc(o.desc||'')+'</div>'+(o.feat&&o.feat.length?'<div class="feat">'+o.feat.map(function(f){return '<span>✓ '+esc(f)+'</span>'}).join('')+'</div>':'')+'</div>'+
  '<div class="oblock"><h2>'+t('d_chars')+'</h2><div class="chars">'+ch.map(function(c){return '<div><span class="ico">'+ico(c[0])+'</span><span><small>'+c[1]+'</small><b>'+esc(c[2])+'</b></span></div>'}).join('')+'</div></div>'+
  '<div class="oblock" id="oview"><h2>'+t('d_view')+'</h2><p class="sub" style="margin-top:-8px">'+t('d_view_s')+'</p><div class="days" id="days">'+days.join('')+'</div>'+
   '<form class="form" data-form="view" data-obj="'+o.id+'"><select class="sel" name="'+t('time')+'"><option>'+t('asap')+'</option><option>'+t('morning')+'</option><option>'+t('day')+'</option><option>'+t('evening')+'</option></select><div class="fgrid"><input class="inp" name="'+t('l_name')+'" placeholder="'+t('name')+'"><input class="inp" name="'+t('l_phone')+'" placeholder="+7 (___) ___-__-__" inputmode="tel" data-ph></div><button class="btn b-dark full" type="submit">'+t('book')+'</button></form></div>'+
  (o.price&&o.cat!=='commercial'?'<div class="oblock" id="omort"><h2>'+t('d_mort')+'</h2>'+mortHTML('o',o.price)+'</div>':'')+
  (o.lat?'<div class="oblock" id="omap"><h2>'+t('d_map')+'</h2>'+(o.approx?'<p class="sub" style="margin-top:-8px">'+t('d_approx')+'</p>':'')+'<div id="omapc" style="height:340px;border-radius:14px;overflow:hidden;background:#e5e7eb"></div></div>':'')+
  '</div><aside class="side"><div class="agent"><div class="ag"><span class="av">'+(ag.def?'A':esc(ag.n.charAt(0)))+'</span><div><b>'+esc(ag.n)+'</b><small>'+esc(ag.r||'')+'</small></div></div>'+
   '<button class="btn b-line full" type="button" data-showph="'+o.id+'">'+ico('phone')+'<span>'+t('show_ph')+'</span></button>'+
   '<a class="btn b-wa full" href="'+waObj(o)+'" target="_blank" rel="noopener">'+ico('wa')+t('wa')+'</a>'+
   '<button class="btn b-gold full" type="button" data-scroll="oview">'+t('book')+'</button></div>'+
   '<div class="oacts"><button type="button" data-fav="'+o.id+'" class="'+(isFav(o.id)?'on':'')+'">'+ico('heart')+'<span>'+(isFav(o.id)?t('faved'):t('fav'))+'</span></button><button type="button" data-share="'+o.id+'">'+ico('share')+'<span>'+t('share')+'</span></button><button type="button" data-scroll="'+(o.price&&o.cat!=='commercial'?'omort':'oview')+'">'+ico('calc')+'<span>'+t('mort_s')+'</span></button></div></aside></div>'+
  (sim.length?'<section style="padding-bottom:30px"><h2 class="h2" style="margin-bottom:14px">'+t('d_sim')+'</h2><div class="row">'+sim.map(card).join('')+'</div></section>':'')+'</div>'+
  '<div class="sticky-cta"><a class="btn b-dark" href="tel:+'+digits(ag.p)+'">'+ico('phone')+t('call')+'</a><a class="btn b-wa" href="'+waObj(o)+'" target="_blank" rel="noopener">'+ico('wa')+t('wa')+'</a></div>';
}
function objBind(id){
  var o=byId[id];if(!o)return;document.body.classList.add('has-cta');
  var day=$('.day.on');var f=$('form[data-form="view"]');if(day&&f)f.dataset.extra=day.dataset.day;
  $$('.day').forEach(function(b){b.addEventListener('click',function(){$$('.day').forEach(function(x){x.classList.toggle('on',x===b)});f.dataset.extra=b.dataset.day})});
  var mb=$('[data-mort="o"]');if(mb)mortBind(mb);
  if(o.lat)leaflet().then(function(Lf){var m=baseMap($('#omapc'),[o.lat,o.lng],15);Lf.marker([o.lat,o.lng],{icon:Lf.divIcon({className:'',html:'<span class="mpin g">'+(o.price?mln(o.price):'★')+'</span>',iconSize:[0,0]})}).addTo(m);m.scrollWheelZoom.disable()}).catch(function(){});
  document.title=title(o)+' — '+priceTxt(o)+' | Atlant Estate';
}
function sellV(){
  var st=[[t('sl1'),t('sl1s')],[t('sl2'),t('sl2s')],[t('sl3'),t('sl3s')],[t('sl4'),t('sl4s')]];
  var steps=L==='kz'?['Өтінім және тегін бағалау','Кәсіби фото, видео және жарнама','Көрсетулер мен келіссөздер','Заңдық тексеру және мәміле']:['Заявка и бесплатная оценка','Профессиональные фото, видео и реклама','Показы и переговоры с покупателями','Юридическая проверка и безопасная сделка'];
  return '<div class="w"><div class="crumbs"><a href="#/">'+t('home')+'</a><i>›</i><span>'+t('n_sell')+'</span></div>'+
  '<section class="sec" style="padding-top:8px"><div class="split"><div class="panel"><h1 class="h2" style="font-size:30px">'+t('sell_h')+'</h1><p class="sub">'+t('sell_p')+'</p><div class="list">'+st.map(function(x,i){return '<div class="li"><span class="n">'+(i+1)+'</span><div><b>'+x[0]+'</b><span>'+x[1]+'</span></div></div>'}).join('')+'</div></div>'+
  '<div class="panel"><h2 class="h2">'+t('sell_f')+'</h2><p class="sub">'+t('l_general_s')+'</p><form class="form" data-form="sell" style="margin-top:0"><div class="fgrid"><select class="sel" name="'+t('f_type')+'"><option>'+t('flat')+'</option><option>'+t('house')+'</option><option>'+t('com')+'</option></select><input class="inp" name="'+t('f_rooms')+'" placeholder="'+t('f_rooms')+'" inputmode="numeric"><input class="inp" name="'+t('f_area')+'" placeholder="'+t('f_area')+'" inputmode="decimal"><input class="inp" name="'+t('f_price')+'" placeholder="'+t('f_price')+'" inputmode="numeric"></div><input class="inp" name="'+t('f_addr')+'" placeholder="'+t('f_addr')+'"><div class="fgrid"><input class="inp" name="'+t('l_name')+'" placeholder="'+t('name')+'"><input class="inp" name="'+t('l_phone')+'" placeholder="+7 (___) ___-__-__" inputmode="tel" data-ph></div><button class="btn b-gold full" type="submit">'+t('send')+'</button></form></div></div></section>'+
  '<section class="sec"><h2 class="h2">'+t('steps_h')+'</h2><p class="sub"></p><div class="stats">'+steps.map(function(s,i){return '<div class="stat"><b style="color:#c79b3b">0'+(i+1)+'</b><div style="font-weight:700;margin-top:6px">'+s+'</div></div>'}).join('')+'</div></section>'+
  '<section class="sec" id="buyout"><div class="cta-band"><div><h2>'+t('buyout_h')+'</h2><p>'+t('buyout_p')+'</p></div><div><button class="btn b-gold full" type="button" data-lead="buyout">'+t('buyout_b')+'</button></div></div></section></div>';
}
function mortV(){
  var it=[[t('mi1'),t('mi1s')],[t('mi2'),t('mi2s')],[t('mi3'),t('mi3s')],[t('mi4'),t('mi4s')]];
  var docs=L==='kz'?['Жеке куәлік','Табысты растайтын анықтама (немесе жанама табыс бағдарламасы)','Неке туралы куәлік (бар болса)','Таңдалған пәтер бойынша құжаттарды өзіміз жинаймыз']:['Удостоверение личности','Справка о доходах (или программа с косвенным доходом)','Свидетельство о браке (если есть)','Документы по выбранной квартире соберём сами'];
  var faq=L==='kz'?[['Бастапқы жарнасыз ипотека бола ма?','Иә, кейбір серіктес бағдарламаларда мүмкін. Маман сіздің жағдайыңызға қарай нұсқаны таңдайды.'],['7-20-25 бағдарламасы деген не?','Құрылыс салушылардан жаңа үйге 7% мөлшерлемемен, 20%-дан бастапқы жарнамен, 25 жылға дейін мемлекеттік ипотека.'],['Кеңес ақылы ма?','Жоқ, есептеу мен кеңес тегін.']]:[['Можно ли без первоначального взноса?','Да, по некоторым партнёрским программам это возможно. Специалист подберёт вариант под вашу ситуацию.'],['Что такое программа 7-20-25?','Государственная ипотека на новостройки от застройщиков: ставка 7%, первоначальный взнос от 20%, срок до 25 лет.'],['Консультация платная?','Нет, расчёт и консультация бесплатны.'],['Помогаете при отказе банка?','Да. Разберём причины отказа и подберём банк и программу, где одобрение вероятнее.']];
  return '<div class="w"><div class="crumbs"><a href="#/">'+t('home')+'</a><i>›</i><span>'+t('n_mort')+'</span></div>'+
  '<section class="sec" style="padding-top:8px"><div class="panel"><h1 class="h2" style="font-size:30px">'+t('mort_h')+'</h1><p class="sub">'+t('mort_p')+'</p>'+mortHTML('m',30000000)+'</div></section>'+
  '<section class="sec"><div class="stats">'+it.map(function(x){return '<div class="stat"><div style="font-weight:700">'+x[0]+'</div><span>'+x[1]+'</span></div>'}).join('')+'</div></section>'+
  '<section class="sec"><div class="split"><div class="panel"><h2 class="h2">'+t('docs_h')+'</h2><div class="list" style="margin-top:14px">'+docs.map(function(d,i){return '<div class="li"><span class="n">'+(i+1)+'</span><div><b style="font-weight:500">'+d+'</b></div></div>'}).join('')+'</div></div><div class="panel faq"><h2 class="h2">'+t('faq_h')+'</h2>'+faq.map(function(f){return '<details><summary>'+f[0]+'</summary><p>'+f[1]+'</p></details>'}).join('')+'</div></div></section></div>'+pickBand();
}
function teamHTML(){return '<div class="team">'+D.team.map(function(m){return '<div class="mem"><span class="av">'+esc(m.n.charAt(0))+'</span><div><b>'+esc(m.n)+'</b><small>'+esc(m.r)+'</small>'+(m.p?'<a href="https://wa.me/'+m.p+'" target="_blank" rel="noopener">'+phoneFmt(m.p)+'</a>':'<a href="https://wa.me/'+CFG.wa+'" target="_blank" rel="noopener">'+t('write_sp')+'</a>')+'</div></div>'}).join('')+'</div>'}
function aboutV(){
  return '<div class="w"><div class="crumbs"><a href="#/">'+t('home')+'</a><i>›</i><span>'+t('n_about')+'</span></div>'+
  '<section class="sec" style="padding-top:8px"><div class="panel"><h1 class="h2" style="font-size:30px">'+t('about_h')+'</h1><p class="sub" style="max-width:820px">'+t('about_p')+'</p><div class="stats">'+[['10+',t('st_years')],['4,7 ★',t('st_rate')],['109',t('st_rev')],['PANA',t('w2')]].map(function(x){return '<div class="stat" style="box-shadow:none;background:#f3f4f6"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>'}).join('')+'</div></div></section>'+
  '<section class="sec"><h2 class="h2">'+t('why_h')+'</h2><p class="sub"></p><div class="stats">'+[[t('w1'),t('w1s')],[t('w2'),t('w2s')],[t('w3'),t('w3s')],[t('w4'),t('w4s')]].map(function(x){return '<div class="stat"><div style="font-weight:700">'+x[0]+'</div><span>'+x[1]+'</span></div>'}).join('')+'</div></section>'+
  '<section class="sec"><h2 class="h2">'+t('team_h')+'</h2><p class="sub"></p>'+teamHTML()+'</section>'+
  '<section class="sec"><h2 class="h2">'+t('partners_h')+'</h2><p class="sub"></p><div class="partners">'+['BI Group','BAZIS-A','Sensata Group','Beles Holding','SAT-NS','Orda Invest','Ulytau Group','Sardar Group'].map(function(p){return '<span>'+p+'</span>'}).join('')+'</div></section>'+
  '<section class="sec"><h2 class="h2">'+t('rev_h')+'</h2><p class="sub">'+t('rev_s')+'</p><div class="revs">'+D.reviews.map(function(r){return '<div class="rev"><div class="st">★★★★★</div><p>'+esc(r.t)+'</p><small>'+esc(r.n)+'</small></div>'}).join('')+'</div></section></div>';
}
function careerV(){
  var it=[[t('cr1'),t('cr1s')],[t('cr2'),t('cr2s')],[t('cr3'),t('cr3s')],[t('cr4'),t('cr4s')]];
  return '<div class="w"><div class="crumbs"><a href="#/">'+t('home')+'</a><i>›</i><span>'+t('n_career')+'</span></div>'+
  '<section class="sec" style="padding-top:8px"><div class="split"><div class="panel"><h1 class="h2" style="font-size:30px">'+t('career_h')+'</h1><p class="sub">'+t('career_p')+'</p><div class="list">'+it.map(function(x,i){return '<div class="li"><span class="n">'+(i+1)+'</span><div><b>'+x[0]+'</b><span>'+x[1]+'</span></div></div>'}).join('')+'</div></div>'+
  '<div class="panel"><h2 class="h2">'+t('cr_f')+'</h2><p class="sub">'+t('cont_addr')+'</p><form class="form" data-form="career" style="margin-top:0"><input class="inp" name="'+t('l_name')+'" placeholder="'+t('name')+'"><input class="inp" name="'+t('l_phone')+'" placeholder="+7 (___) ___-__-__" inputmode="tel" data-ph><select class="sel" name="'+(L==='kz'?'Бағыт':'Направление')+'"><option>'+(L==='kz'?'Жаңа үйлер':'Первичный рынок (новостройки)')+'</option><option>'+(L==='kz'?'Қайталама нарық':'Вторичный рынок')+'</option><option>'+(L==='kz'?'Әлі шешпедім':'Пока не решил(а)')+'</option></select><textarea class="inp" name="'+t('l_msg')+'" placeholder="'+(L==='kz'?'Өзіңіз туралы бірнеше сөз':'Пару слов о себе и опыте')+'"></textarea><button class="btn b-gold full" type="submit">'+t('send')+'</button></form></div></div></section></div>';
}
function contactsV(){
  return '<div class="w"><div class="crumbs"><a href="#/">'+t('home')+'</a><i>›</i><span>'+t('n_cont')+'</span></div>'+
  '<section class="sec" style="padding-top:8px"><div class="split"><div class="panel"><h1 class="h2" style="font-size:30px">'+t('cont_h')+'</h1><div class="list" style="margin-top:18px">'+
   '<div class="li"><span class="n">'+ico('pin')+'</span><div><b>'+t('office_h')+'</b><span>'+t('cont_addr')+'</span></div></div>'+
   '<div class="li"><span class="n">'+ico('phone')+'</span><div><b><a href="tel:+77027537510">+7 702 753 75 10</a></b><span>Call-центр</span></div></div>'+
   '<div class="li"><span class="n">'+ico('wa')+'</span><div><b><a href="https://wa.me/77027537510" target="_blank" rel="noopener">WhatsApp</a></b><span>'+t('agent_def_r')+'</span></div></div>'+
   '<div class="li"><span class="n">'+ico('ig')+'</span><div><b><a href="https://instagram.com/atlant_estate.kz" target="_blank" rel="noopener">@atlant_estate.kz</a></b><span>Instagram</span></div></div>'+
   '<div class="li"><span class="n">'+ico('clock')+'</span><div><b>'+t('hours')+'</b><span>'+(L==='kz'?'Жс — демалыс':'Вс — выходной')+'</span></div></div>'+
  '</div><div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap"><a class="btn b-dark" href="tel:+77027537510">'+ico('phone')+t('call')+'</a><a class="btn b-wa" href="https://wa.me/77027537510" target="_blank" rel="noopener">'+ico('wa')+'WhatsApp</a><a class="btn b-line" href="https://2gis.kz/astana/search/%D0%90%D1%81%D0%BA%D0%B0%D1%80%D0%B0%20%D0%A2%D0%BE%D0%BA%D0%BF%D0%B0%D0%BD%D0%BE%D0%B2%D0%B0%2033" target="_blank" rel="noopener">'+ico('map')+t('route')+'</a></div></div>'+
  '<div class="panel" style="padding:0;overflow:hidden;min-height:380px"><div id="cmap" style="height:100%;min-height:380px"></div></div></div></section>'+
  '<section class="sec"><h2 class="h2">'+t('team_h')+'</h2><p class="sub"></p>'+teamHTML()+'</section></div>';
}
function contactsBind(){leaflet().then(function(Lf){var m=baseMap($('#cmap'),[51.14163,71.45559],16);Lf.marker([51.14163,71.45559],{icon:Lf.divIcon({className:'',html:'<span class="mpin g">Atlant Estate</span>',iconSize:[0,0]})}).addTo(m);m.scrollWheelZoom.disable()}).catch(function(){})}
function favV(){
  var l=FAV.map(function(id){return byId[id]}).filter(Boolean);
  return '<div class="w"><div class="crumbs"><a href="#/">'+t('home')+'</a><i>›</i><span>'+t('n_fav')+'</span></div><section class="sec" style="padding-top:8px"><h1 class="h2" style="margin-bottom:16px">'+t('fav_h')+'</h1>'+(l.length?'<div class="cgrid">'+l.map(card).join('')+'</div>':'<div class="empty"><b>'+t('fav_e')+'</b><a class="btn b-gold" href="#/catalog" style="margin-top:14px">'+t('fav_eb')+'</a></div>')+'</section></div>';
}

/* ---------------- слайдеры, галерея ---------------- */
function sliders(root){$$('.ph .sl',root||document).forEach(function(s){if(s._b)return;s._b=1;var c=s.parentNode.querySelector('.cnt');if(!c)return;var n=s.children.length;s.addEventListener('scroll',function(){var i=Math.round(s.scrollLeft/s.clientWidth)+1;c.textContent=i+'/'+n},{passive:true})})}
var LB=[];
function openLB(o,i){LB=photos(o);$('#lbS').innerHTML=LB.map(function(p){return '<div><img src="'+p.f+'" alt="" loading="lazy"></div>'}).join('');$('#lb').classList.add('on');document.body.style.overflow='hidden';var s=$('#lbS');requestAnimationFrame(function(){s.scrollLeft=s.clientWidth*i;lbN()})}
function lbN(){var s=$('#lbS');$('#lbN').textContent=(Math.round(s.scrollLeft/s.clientWidth)+1)+' / '+LB.length}
function closeLB(){$('#lb').classList.remove('on');document.body.style.overflow=''}

/* ---------------- роутер ---------------- */
var CUR=null;
function route(){
  var h=location.hash.replace(/^#/,'')||'/';
  if(h.charAt(0)!=='/'){var el=document.getElementById(h);if(el){el.scrollIntoView({behavior:'smooth'});return}h='/'}
  var parts=h.split('?'),path=parts[0].split('#')[0],q=parseQ(parts[1]),sub=parts[0].split('#')[1];
  var seg=path.split('/').filter(Boolean),v=seg[0]||'',html='',bind=null,nav='';
  document.body.classList.remove('has-cta');if(MAP){MAP.remove();MAP=null}
  if(v==='catalog'){html=catalogV(q);bind=catalogBind;nav=q.cat||''}
  else if(v==='obj'){html=objV(+seg[1]);bind=function(){objBind(+seg[1])};var o=byId[+seg[1]];nav=o?o.cat:''}
  else if(v==='sell'){html=sellV();nav='sell'}
  else if(v==='mortgage'){html=mortV();bind=function(){mortBind($('[data-mort="m"]'))};nav='mortgage'}
  else if(v==='about'){html=aboutV();nav='about'}
  else if(v==='career'){html=careerV();nav='career'}
  else if(v==='contacts'){html=contactsV();bind=contactsBind;nav='contacts'}
  else if(v==='fav'){html=favV()}
  else{html=homeV();bind=homeBind}
  var view=$('#view');var same=CUR===v&&v==='catalog';CUR=v;
  var sy=window.scrollY;view.innerHTML=html;
  if(!same)window.scrollTo(0,0);else window.scrollTo(0,sy);
  $$('#navLinks a').forEach(function(a){a.classList.toggle('on',a.dataset.n===nav)});
  if(v!=='obj')document.title=({catalog:(t('h_cat')[q.cat||'']||'')+' — Atlant Estate',sell:t('n_sell')+' — Atlant Estate',mortgage:t('n_mort')+' — Atlant Estate',about:t('n_about')+' — Atlant Estate',career:t('n_career')+' — Atlant Estate',contacts:t('n_cont')+' — Atlant Estate',fav:t('n_fav')+' — Atlant Estate'})[v]||'Atlant Estate — агентство недвижимости в Астане: купить, продать квартиру, ипотека';
  sliders(view);bindForms(view);if(bind)bind();
  if(sub){var se=document.getElementById(sub);if(se)setTimeout(function(){se.scrollIntoView({behavior:'smooth'})},80)}
  closeDrawer();
}
function applyI18n(){document.documentElement.lang=L==='kz'?'kk':'ru';$$('[data-i]').forEach(function(el){var k=el.dataset.i;var v=t(k);if(typeof v==='string')el.textContent=v});$('#langBtn').textContent=L==='kz'?'РУС':'ҚАЗ';$$('#langSeg button').forEach(function(b){b.classList.toggle('on',b.dataset.l===L)})}
function setLang(l){L=l;try{localStorage.setItem('at-lang',l)}catch(e){}applyI18n();route()}
function openDrawer(){$('#drawer').classList.add('on');$('#ov').classList.add('on')}
function closeDrawer(){$('#drawer').classList.remove('on');$('#ov').classList.remove('on')}

/* ---------------- события ---------------- */
document.addEventListener('click',function(e){
  var b;
  if((b=e.target.closest('[data-fav]'))){e.preventDefault();toggleFav(+b.dataset.fav);return}
  if((b=e.target.closest('[data-sl]'))){e.preventDefault();var s=b.parentNode.querySelector('.sl');s.scrollBy({left:s.clientWidth*(+b.dataset.sl),behavior:'smooth'});return}
  if((b=e.target.closest('[data-showph]'))){var o=byId[b.dataset.showph];var p=agentOf(o).p;if(b.dataset.shown){location.href='tel:+'+digits(p);return}b.dataset.shown=1;b.querySelector('span').textContent=phoneFmt(p);return}
  if((b=e.target.closest('[data-lead]'))){e.preventDefault();openLead(b.dataset.lead,b.dataset.oid||null);return}
  if((b=e.target.closest('[data-gal]'))){var id=+location.hash.split('/obj/')[1];if(byId[id])openLB(byId[id],+b.dataset.gal);return}
  if((b=e.target.closest('[data-share]'))){var ob=byId[b.dataset.share];var u=objUrl(ob);if(navigator.share){navigator.share({title:title(ob),text:priceTxt(ob),url:u}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){toast(t('copied'))})}return}
  if((b=e.target.closest('[data-scroll]'))){e.preventDefault();var el=document.getElementById(b.dataset.scroll);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(e.target.closest('[data-close]')){closeModals();return}
  if(e.target.closest('[data-close-drawer]')||e.target.id==='ov'){closeDrawer();return}
});
$('#burger').addEventListener('click',openDrawer);
$('#gear').addEventListener('click',function(){openModal('setM')});
$('#langBtn').addEventListener('click',function(){setLang(L==='kz'?'ru':'kz')});
$$('#langSeg button').forEach(function(b){b.addEventListener('click',function(){setLang(b.dataset.l);closeModals()})});
$('#lbX').addEventListener('click',closeLB);
$('#lbS').addEventListener('scroll',lbN,{passive:true});
$('#lbL').addEventListener('click',function(){var s=$('#lbS');s.scrollBy({left:-s.clientWidth,behavior:'smooth'})});
$('#lbR').addEventListener('click',function(){var s=$('#lbS');s.scrollBy({left:s.clientWidth,behavior:'smooth'})});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeModals();closeLB();closeDrawer()}if($('#lb').classList.contains('on')){if(e.key==='ArrowRight')$('#lbR').click();if(e.key==='ArrowLeft')$('#lbL').click()}});
window.addEventListener('hashchange',route);
$('#yr').textContent=new Date().getFullYear();

/* загрузка объектов из CRM (если подключена) */
function boot(){applyI18n();favBadge();route()}
if(CFG.api){fetch(CFG.api+'/objects',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&Array.isArray(j.objects)&&j.objects.length){OBJ=j.objects;byId={};OBJ.forEach(function(o){byId[o.id]=o})}}).catch(function(){}).then(boot)}else boot();
})();
