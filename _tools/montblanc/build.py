# -*- coding: utf-8 -*-
# Сайт MontBlanc (косметология, Атырау). Сборка: python3 _tools/montblanc/build.py  ->  /montblanc/
# Цены и тексты взяты из «Актуальный прайс.pdf» клиента (1.01.2027).
import html, json, os, re, glob, hashlib, shutil, urllib.parse as U
from kk import KK
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'montblanc')
BASE = 'https://sitemakerkz.com/montblanc/'
INDEX = False     # True после оплаты: откроет сайт для поиска
PHONE, PHONE_T = '77753359925', '+7 775 335 99 25'
GIS = 'https://2gis.kz/atyrau/firm/70000001087761686'
ALTEGIO = ''      # ссылка на онлайн-запись Altegio: все кнопки «Записаться» поведут туда
DEVICES = []      # (название, описание, 'i/фото.webp', 'i/сертификат.webp')
BEFORE_AFTER = [] # (процедура, 'i/фото.webp')   только с письменного согласия клиента клиники
VIDEOS = []       # (процедура, 'i/видео.mp4', 'i/обложка.webp')
e = html.escape

REMOVAL = [
 ('Папилломы', [('На лице и в интимной зоне','3 000 – 10 000 ₸'),('На теле','2 000 – 6 000 ₸')]),
 ('Множественный рост папиллом', [('Вокруг глаз','40 000 ₸'),('Лицо','80 000 ₸'),('Подмышечные впадины','40 000 ₸'),('Шея','70 000 ₸'),('Интимная зона','70 000 – 100 000 ₸'),('Тело','60 000 ₸')]),
 ('Бородавки', [('Малая','20 000 ₸'),('Средняя','25 000 – 30 000 ₸'),('Большая','35 000 – 40 000 ₸')]),
 ('Множественный рост бородавок', [('Руки','110 000 ₸'),('Ноги','110 000 ₸')]),
 ('Другие образования', [('Невус (родинка)','от 20 000 ₸'),('Кератоз','17 000 – 30 000 ₸'),('Жировики, контагиозный моллюск','1 500 ₸ за 1 шт.'),('Ксантелазма, одна сторона','40 000 ₸'),('Ксантелазма, две стороны','80 000 ₸')]),
]
# k, адрес, название, цена, коротко, подробнее, заголовок списка, список, этапы, цены по зонам
PROC = [
 ('laser','lazernaya-shlifovka','Лазерная шлифовка','60 000 ₸','Лазер выравнивает рельеф кожи и запускает её обновление. Подходит, когда нужно работать не только с тоном, но и с текстурой.',
  'Лазерное излучение контролируемо воздействует на поверхностные или микрофракционные участки кожи. Так запускается обновление эпидермиса, перестройка дермы и выравнивание рельефа.',
  'Когда назначают',['рубцы постакне и локальные рубцы','неровный рельеф, расширенные поры','мелкие и средние морщины','признаки фотостарения, тусклый цвет лица','пигментация после воспалений'],[],[]),
 ('laser','rf-lifting','Микроигольчатый RF-лифтинг','80 000 ₸','Микроиглы с радиочастотной энергией. Процедура длится от 30 до 90 минут, зависит от зоны, проводится с местной анестезией.',
  'Помогает при первых возрастных изменениях, снижении тонуса, птозе и сетке морщин. Курс врач планирует по показаниям.',
  'Когда назначают',['потеря чёткости овала, второй подбородок, брыли','морщины, заломы, неровная текстура','расширенные поры, постакне, рубцы и растяжки','дряблость на лице, шее, декольте, теле'],
  ['Очищение кожи','Местная анестезия','Настройка аппарата под зону и задачу','Воздействие микроиглами с радиочастотной энергией','Завершающий уход и рекомендации по восстановлению'],[]),
 ('laser','intimnoe-omolozhenie','Лазерное интимное омоложение','70 000 ₸','Занимает около 10 минут, без анестезии. Обычно нужно 3–4 сеанса с интервалом 30–45 дней, количество врач определяет индивидуально.',
  'После процедуры можно сразу вернуться к обычным делам. Врач учитывает состояние пациентки и подбирает курс под неё.',
  'С чем обращаются',['сухость и жжение','дискомфорт при близости','снижение тонуса и эластичности','стрессовое недержание'],[],[]),
 ('inj','biorevitalizaciya','Биоревитализация','по препарату','Инъекции для увлажнения и здорового вида кожи. Препарат врач подбирает индивидуально, от него зависит стоимость.',
  'Подходит и как подготовка к жаркому климату, и как восстановление после солнца, мороза и ветра.',
  'Когда назначают',['сухость и шелушение','первые возрастные изменения, мимические морщинки','гиперпигментация, постакне','подготовка к солнцу и восстановление после него','восстановление после шлифовки и пилингов'],[],[]),
 ('inj','mezoterapiya','Мезотерапия','по препарату','Инъекции для увлажнения и упругости кожи. Препарат врач подбирает индивидуально, от него зависит стоимость.',
  'Делают для лица и для кожи головы, когда беспокоит выпадение волос.',
  'Когда назначают',['пигментация','нечёткий контур лица, морщины','потеря эластичности','тёмные круги под глазами','активное выпадение волос'],[],[]),
 ('inj','plazmoterapiya','Плазмотерапия','от 15 000 ₸','Введение собственной плазмы пациента, подготовленной на специальном оборудовании.',
  'Плазма на 90% состоит из воды, остальные 10% занимают белки, аминокислоты, ферменты, гормоны, липиды, минералы и витамины.',
  'Когда назначают',['тусклый цвет, неровный тон, сухость','расширенные поры, постакне','тёмные круги, припухлости под глазами','купероз, пигментные пятна, растяжки'],[],
  [('Лицо','20 000 ₸'),('Лицо и шея','35 000 ₸'),('Лицо, шея и декольте','45 000 ₸'),('Волосистая часть головы','15 000 ₸'),('Кисти рук','20 000 ₸')]),
 ('inj','botulinoterapiya','Ботулинотерапия','1 200 ₸ за единицу','Временно расслабляет мимические мышцы. Эффект развивается постепенно и держится ограниченное время, частоту определяет врач.',
  'Частота инъекций зависит от показаний и инструкции препарата, а не от желания пациента. Нижняя треть лица и зона вокруг глаз требуют большей осторожности.',
  'Важно знать',['лучше всего работает с мимическими морщинами','классическая зона: верхняя треть лица','для комфорта возможна местная анестезия'],[],
  [('1 единица','1 200 ₸'),('Лечение гипергидроза, 200 ед.','90 000 ₸')]),
]
COMPLEX = [
 ('Фарфоровая кукла','25 000 ₸',['Очищение','Лёгкий пилинг','Чистка','Сыворотка','Фонофорез','Альгинатная маска','Крем по типу кожи']),
 ('Комплексный уход 1','20 000 ₸',['Очищение','Пилинг','RF-лифтинг','Альгинатная маска','Крем по типу кожи']),
 ('Комплексный уход 2','20 000 ₸',['Очищение','Лёгкий пилинг','Комбинированная чистка','Аквапилинг','Альгинатная маска','Крем по типу кожи']),
]
FAQ = [
 ('Сколько стоит биоревитализация и мезотерапия?','Цена зависит от препарата. Врач подбирает его на осмотре и сразу называет стоимость.'),
 ('Сколько длится RF-лифтинг?','От 30 до 90 минут, зависит от зоны. Перед процедурой наносят местную анестезию.'),
 ('Не знаю, какая процедура мне нужна','Выберите в записи «Консультация». Врач осмотрит кожу и предложит варианты.'),
]
REV = [
 ('Кира Антипова','ru','Мне очень понравилась доктор Шаттык Досжановна. Пришла целенаправленно из-за неё, увидела её видео — такое добродушное и тёплое лицо, и в реальности так и оказалось.'),
 ('Арман Кулмагамбетов','ru','В восторге от атмосферы и подхода к каждому клиенту. Специалисты — квалифицированные профессионалы своего дела. Особая благодарность врачу Гулимай. Всем рекомендую!'),
 ('aiaru','kk','Шаттыққа үлкен рақмет! Өте ұқыпты, мұқият әрі өз ісінің маманы. Барлығын түсінікті етіп түсіндіріп, процедураны өте жайлы өткізді. Сенімді түрде ұсынамын!'),
]
WA = 'https://wa.me/' + PHONE
ME = 'https://wa.me/77476128411?text=' + U.quote('Здравствуйте! Хочу похожий сайт')
RM = 'lazernoe-udalenie'

JS = r'''(function(){var C=JSON.parse(document.getElementById("cfg").textContent),$=function(i){return document.getElementById(i)},s=$("sv"),H=document.documentElement;
document.addEventListener("click",function(v){var b=v.target.closest("[data-s]"),l=v.target.closest("[href='#book']");
if(C.altegio&&(b||l)){v.preventDefault();window.open(C.altegio,"_blank");return}if(b){s.value=b.dataset.s;$("book").scrollIntoView()}});
var n=new Date(Date.now()+18e6).toISOString().slice(0,10);$("dt").min=n;$("dt").value=n;if(C.s)s.value=C.s;
$("f").onsubmit=function(v){v.preventDefault();var m=$("nm").value.trim(),e=$("er");
if(!m){e.textContent=C.e1;$("nm").focus();return}if(!$("ok").checked){e.textContent=C.e2;$("ok").focus();return}e.textContent="";
var u="https://wa.me/"+C.wa+"?text="+encodeURIComponent(C.hi+"\n\n"+C.l[0]+": "+s.value+"\n"+C.l[1]+": "+$("dt").value.split("-").reverse().join(".")+"\n"+C.l[2]+": "+$("tm").value+"\n"+C.l[3]+": "+m);
if(!window.open(u,"_blank"))location.href=u};
[["gear","set"],["burg","menu"]].forEach(function(p){var d=$(p[1]);$(p[0]).onclick=function(){d.showModal()};d.onclick=function(v){if(v.target===d||v.target.closest("[data-x],nav a"))d.close()}});
var o=false;function big(){H.classList.toggle("big",o);$("bg").textContent=o?C.b[1]:C.b[0]}try{o=localStorage.getItem("mb-big")==="1"}catch(e){}big();
$("bg").onclick=function(){o=!o;big();try{localStorage.setItem("mb-big",o?"1":"0")}catch(e){}}})();'''

def wr(p, s):
    p = os.path.join(OUT, p); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8').write(s)
for d in ('a', 'kz'): shutil.rmtree(os.path.join(OUT, d), ignore_errors=True)
css = open(os.path.join(HERE, 'style.css'), encoding='utf-8').read()
hs = lambda s: hashlib.sha1(s.encode()).hexdigest()[:8]
CSSF, JSF = f'a/s-{hs(css)}.css', f'a/j-{hs(JS)}.js'; wr(CSSF, css); wr(JSF, JS)
wr('favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#464a30"/><path d="M15 47V18l17 20 17-20v29" fill="none" stroke="#f0d9a4" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>')

used = set()
def site(lang):
    kk = lang == 'kk'; pre = 'kz/' if kk else ''
    def t(s):
        if not kk or re.fullmatch(r'[\d\s–₸]+', s): return s
        used.add(s); return KK[s]
    T = lambda s: e(t(s))
    def row(n, p, full): return f'<li><button type="button" data-s="{e(full)}"><span>{T(n)}</span><u></u><b>{T(p)}</b></button></li>'
    def nm(g, a): return t(g) + ': ' + t(a)
    removal = ''.join(f'<div class="g"><h3>{T(g)}</h3><ul class="pl">' + ''.join(row(a, b, nm(g, a)) for a, b in r) + '</ul></div>' for g, r in REMOVAL)
    dl = lambda l: '<ul class="dl">' + ''.join(f'<li>{T(a)}</li>' for a in l) + '</ul>'
    def opt(s): return f'<option>{e(s)}</option>'
    opts = f'<option value="{T("Консультация")}">{T("Консультация, пока не знаю что нужно")}</option><optgroup label="{T("Лазерное удаление CO₂")}">' + opt(t('Лазерное удаление CO₂')) + ''.join(opt(nm(g, a)) for g, r in REMOVAL for a, _ in r) + '</optgroup>'
    for k, h in (('laser', 'Лазер и RF'), ('inj', 'Инъекции')):
        opts += f'<optgroup label="{T(h)}">' + ''.join(opt(t(x[2])) + ''.join(opt(nm(x[2], a)) for a, _ in x[9]) for x in PROC if x[0] == k) + '</optgroup>'
    opts += f'<optgroup label="{T("Комплексы")}">' + ''.join(opt(t(c[0])) for c in COMPLEX) + '</optgroup>'
    times = ''.join(f'<option>{h:02d}:00</option>' for h in range(10, 20))

    def page(path, title, desc, main, svc=''):
        up = '../' * ((1 if path else 0) + (1 if kk else 0)); home = '../' if path else ''
        other = (up + path) if kk else (up + 'kz/' + path)
        h = home or './'
        links = [('#removal' if not path else h + '#removal', 'Удаление'), ('#proc' if not path else h + '#proc', 'Процедуры'), ('#care' if not path else h + '#care', 'Комплексы')]
        if DEVICES: links.append((h + '#dev', 'Аппараты'))
        if BEFORE_AFTER or VIDEOS: links.append((h + '#ba', 'До и после'))
        links += [('#rev' if not path else h + '#rev', 'Отзывы'), ('#contact', 'Контакты')]
        nav = '<nav>' + ''.join(f'<a href="{a}">{T(b)}</a>' for a, b in links) + '</nav>'
        cfg = json.dumps({'altegio': ALTEGIO, 'wa': PHONE, 's': svc, 'hi': t('Здравствуйте! Хочу записаться в MontBlanc'), 'l': [t(x) for x in ('Услуга', 'Дата', 'Время', 'Имя')], 'e1': t('Напишите, как к вам обращаться'), 'e2': t('Отметьте согласие, чтобы отправить запись'), 'b': [t('Крупнее'), t('Обычный')]}, ensure_ascii=False).replace('<', '\\u003c')
        ld = json.dumps({'@context': 'https://schema.org', '@type': 'MedicalBusiness', 'name': 'MontBlanc', 'url': BASE, 'image': BASE + 'i/p0.webp', 'telephone': '+' + PHONE, 'openingHours': 'Mo-Su 10:00-20:00', 'address': {'@type': 'PostalAddress', 'streetAddress': 'пр. Азаттык, 26а', 'addressLocality': 'Атырау', 'addressCountry': 'KZ'}}, ensure_ascii=False)
        book = f'''<section class="alt" id="book"><div class="w bk"><div><h2>{T('Запись')}</h2><p class="sub">{T('Выберите услугу и время, заявка откроется в WhatsApp. Администратор подтвердит запись.')}</p>
<form id="f" novalidate><label>{T('Услуга')}<select id="sv">{opts}</select></label><div class="r2"><label>{T('Дата')}<input id="dt" type="date"></label><label>{T('Время')}<select id="tm">{times}</select></label></div><label>{T('Ваше имя')}<input id="nm" autocomplete="name"></label><label class="ck"><input id="ok" type="checkbox"><span>{T('Согласен на обработку данных для записи на приём')}</span></label><button class="btn" type="submit">{T('Отправить в WhatsApp')}</button><p class="er" id="er" role="alert"></p></form></div>
<div class="ct" id="contact"><h2>{T('Контакты')}</h2><p class="sub">{T('Ждём вас по записи.')}</p><dl><dt>{T('Телефон')}</dt><dd><a href="tel:+{PHONE}">{PHONE_T}</a></dd><dt>WhatsApp</dt><dd><a href="{WA}" target="_blank" rel="noopener">{PHONE_T}</a></dd><dt>{T('Адрес')}</dt><dd><a href="{GIS}" target="_blank" rel="noopener">{T('Атырау, пр. Азаттык, 26а')}</a></dd><dt>{T('Время работы')}</dt><dd>{T('10:00 – 20:00, по записи')}</dd></dl></div></div></section>'''
        H = f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(title)}</title><meta name="description" content="{e(desc)}"><meta name="robots" content="{'index,follow' if INDEX else 'noindex'}"><meta name="theme-color" content="#f7f0e2">
<link rel="canonical" href="{BASE}{pre}{path}"><link rel="alternate" hreflang="ru" href="{BASE}{path}"><link rel="alternate" hreflang="kk" href="{BASE}kz/{path}">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{BASE}i/p0.webp"><meta property="og:type" content="website">
<link rel="icon" href="{up}favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="{up}{CSSF}"><script type="application/ld+json">{ld}</script></head><body>
<header><div class="w"><a class="lg" href="{home or '#top'}"><img src="{up}i/logo.webp" alt="MontBlanc cosmetology"></a>{nav}<a class="lang" href="{other or './'}" lang="{'ru' if kk else 'kk'}" hreflang="{'ru' if kk else 'kk'}">{'Рус' if kk else 'Қаз'}</a><a class="btn" href="#book">{T('Записаться')}</a>
<button class="gear" id="gear" type="button" aria-label="{T('Настройки')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg></button>
<button class="gear burg" id="burg" type="button" aria-label="{T('Меню')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 7h18M3 12h18M3 17h18"/></svg></button></div></header>
<main id="top">{main.replace('{UP}', up).replace('{HOME}', home or './')}{book}</main>
<footer><div class="w"><span>© 2027 MontBlanc cosmetology, {T('Атырау')}</span><span>{T('Сайт сделан в')} <a href="https://sitemakerkz.com" target="_blank" rel="noopener">SiteMaker</a></span></div></footer>
<div class="mb"><a class="btn o" href="tel:+{PHONE}">{T('Позвонить')}</a><a class="btn o" href="{WA}" target="_blank" rel="noopener">WhatsApp</a><a class="btn" href="#book">{T('Записаться')}</a></div>
<dialog id="menu" aria-label="{T('Меню')}"><h2>{T('Меню')}</h2>{nav}<div class="sr"><span></span><button class="btn o" type="button" data-x>{T('Закрыть')}</button></div></dialog>
<dialog id="set" aria-label="{T('Настройки')}"><h2>{T('Настройки')}</h2><div class="sr">{T('Размер текста')}<button class="btn o" id="bg" type="button">{T('Крупнее')}</button></div><div class="pr"><b>{T('Хотите похожий сайт для бизнеса?')}</b><a class="btn" href="{ME}" target="_blank" rel="noopener">8 747 612 84 11</a></div><button class="btn o" type="button" data-x>{T('Закрыть')}</button></dialog>
<script type="application/json" id="cfg">{cfg}</script><script src="{up}{JSF}"></script></body></html>'''
        wr(pre + path + 'index.html', H)

    def acc(x):
        _, slug, n, p, s, _, h, l, _, rows = x
        tb = '<ul class="pl">' + ''.join(row(a, b, nm(n, a)) for a, b in rows) + '</ul>' if rows else ''
        return f'''<details class="pc"><summary><span><h3>{T(n)}</h3><b>{T(p)}</b></span><i></i></summary><div class="pb"><p>{T(s)}</p><h4>{T(h)}</h4>{dl(l)}{tb}<div class="ro"><button class="btn" type="button" data-s="{T(n)}">{T('Записаться')}</button><a class="more" href="{slug}/">{T('Подробнее')}</a></div></div></details>'''
    cx = ''.join(f'<article class="cx"><h3>{T(n)}</h3><ol>{"".join(f"<li>{T(s)}</li>" for s in st)}</ol><div><b>{p}</b><button class="btn" type="button" data-s="{T(n)}">{T("Записаться")}</button></div></article>' for n, p, st in COMPLEX)
    extra = ''
    if DEVICES: extra += f'<section id="dev"><div class="w"><h2>{T("Аппараты и сертификаты")}</h2><div class="dv">' + ''.join(f'<figure><img src="{{UP}}{f}" alt="{e(n)}" loading="lazy"><figcaption><b>{e(n)}</b>{e(d)} <a href="{{UP}}{c}" target="_blank">{T("Сертификат")}</a></figcaption></figure>' for n, d, f, c in DEVICES) + '</div></div></section>'
    if BEFORE_AFTER or VIDEOS: extra += f'<section id="ba"><div class="w"><h2>{T("До и после")}</h2><div class="dv">' + ''.join(f'<figure><img src="{{UP}}{f}" alt="{T(n)}" loading="lazy"><figcaption><b>{T(n)}</b></figcaption></figure>' for n, f in BEFORE_AFTER) + ''.join(f'<figure><video src="{{UP}}{v}" poster="{{UP}}{c}" controls playsinline preload="none"></video><figcaption><b>{T(n)}</b></figcaption></figure>' for n, v, c in VIDEOS) + '</div></div></section>'
    revs = ''.join(f'<blockquote lang="{lg}"><p>{e(x)}</p><footer>{e(n)}<span lang="{lang}">{T("отзыв в 2ГИС")}</span></footer></blockquote>' for n, lg, x in REV)
    warn = f'<p class="warn">{T("Имеются противопоказания, необходима консультация специалиста.")}</p>'
    img = lambda f, a: f'<img src="{{UP}}i/{f}.webp" alt="{T(a)}" loading="lazy" width="1200" height="1599">'
    page('', t('MontBlanc, косметология в Атырау: цены и запись'), t('MontBlanc, косметологическая клиника в Атырау, пр. Азаттык, 26а. Лазерное удаление CO₂, шлифовка, RF-лифтинг, инъекции и уход. Цены и запись.'), f'''<section class="hero"><div class="w"><div><h1>{T('Лазерная и инъекционная косметология в Атырау')}</h1><p>{T('Клиника MontBlanc на проспекте Азаттык. Процедуру подбирает врач после осмотра, а цены вы видите заранее.')}</p>
<div class="ac"><a class="btn" href="#book">{T('Записаться')}</a><a class="btn o" href="#removal">{T('Смотреть цены')}</a></div>
<div class="fx"><span><b>5,0</b>{T('в 2ГИС, 156 отзывов')}</span><span><b>10:00 – 20:00</b>{T('по записи')}</span><span><b>{T('Азаттык, 26а')}</b>{T('Атырау')}</span></div></div>
<figure><img src="{{UP}}i/p0.webp" alt="{T('Зона ожидания клиники MontBlanc')}" width="1200" height="1599" fetchpriority="high"></figure></div></section>
<section id="removal"><div class="w"><h2>{T('Лазерное удаление CO₂')}</h2><p class="sub">{T('Нажмите на строку, и услуга сразу подставится в запись. Точную цену врач назовёт на осмотре.')}</p><div class="g3">{removal}</div></div></section>
<section class="alt" id="proc"><div class="w"><h2>{T('Процедуры')}</h2><p class="sub">{T('Откройте процедуру, чтобы узнать, когда она нужна и сколько стоит.')}</p><div class="two"><div><h3>{T('Лазер и RF')}</h3>{''.join(acc(x) for x in PROC if x[0]=='laser')}</div><div><h3>{T('Инъекции')}</h3>{''.join(acc(x) for x in PROC if x[0]=='inj')}</div></div>{warn}</div></section>
<section id="care"><div class="w"><h2>{T('Комплексы по уходу')}</h2><p class="sub">{T('Все этапы за одно посещение, цена за весь комплекс.')}</p><div class="cxs">{cx}</div></div></section>
{extra}<section class="alt"><div class="w"><h2>{T('Наша клиника')}</h2><p class="sub">{T('Проспект Азаттык, 26а.')}</p><div class="gal">{img('p1','Кресло и витрина с сертификатами')}{img('p2','Вход с цветочной аркой')}{img('p3','Холл клиники')}</div></div></section>
<section id="rev"><div class="w"><h2>{T('Отзывы из 2ГИС')}</h2><p class="sub">{T('Оценка 5,0 по 156 отзывам.')} <a href="{GIS}/tab/reviews" target="_blank" rel="noopener">{T('Читать все')}</a></p><div class="rv">{revs}</div></div></section>
<section id="faq" style="padding-top:0"><div class="w"><h2>{T('Частые вопросы')}</h2>{''.join(f'<details class="pc"><summary><span><h3>{T(q)}</h3></span><i></i></summary><div class="pb"><p>{T(a)}</p></div></details>' for q,a in FAQ)}</div></section>''')

    def others(slug):
        al = [(RM, 'Лазерное удаление CO₂', 'от 1 500 ₸')] + [(x[1], x[2], x[3]) for x in PROC]
        return f'<section><div class="w"><h2>{T("Другие процедуры")}</h2><div class="ot">' + ''.join(f'<a href="../{s}/">{T(n)}<span>{T(p)}</span></a>' for s, n, p in al if s != slug) + '</div></div></section>'
    bc = f'<p class="bc"><a href="{{HOME}}">{T("Главная")}</a> / '
    ttl = lambda n: f'{t(n)} {t("в Атырау")}: {t("цена и запись")} | MontBlanc' if not kk else f'{t("в Атырау")} {t(n)}: {t("цена и запись")} | MontBlanc'
    page(RM + '/', ttl('Лазерное удаление CO₂'), t('Папилломы, бородавки, родинки, кератоз и ксантелазмы. Точную цену врач назовёт на осмотре.'),
      f'<section class="ph"><div class="w">{bc}{T("Лазерное удаление CO₂")}</p><div class="gr one"><div><h1>{T("Лазерное удаление CO₂")}</h1><p>{T("Папилломы, бородавки, родинки, кератоз и ксантелазмы. Точную цену врач назовёт на осмотре.")}</p></div></div></div></section><section style="padding-top:0"><div class="w"><div class="g3">{removal}</div>{warn}</div></section>' + others(RM), t('Лазерное удаление CO₂'))
    for x in PROC:
        _, slug, n, p, s, more, h, l, steps, rows = x
        pb = ('<ul class="pl">' + ''.join(row(a, b, nm(n, a)) for a, b in rows) + '</ul>') if rows else f'<p class="big">{T(p)}</p>'
        st = f'<div><h2>{T("Как проходит")}</h2><ol class="st">' + ''.join(f'<li>{T(a)}</li>' for a in steps) + '</ol></div>' if steps else ''
        page(slug + '/', ttl(n), t(s), f'''<section class="ph"><div class="w">{bc}{T(n)}</p><div class="gr"><div><h1>{T(n)}</h1><p>{T(s)}</p><p>{T(more)}</p></div><aside class="box"><h2>{T('Цены' if rows else 'Цена')}</h2>{pb}<button class="btn" type="button" data-s="{T(n)}">{T('Записаться')}</button></aside></div></div></section>
<section class="alt"><div class="w"><div class="tw"><div><h2>{T(h)}</h2>{dl(l)}</div>{st}</div>{warn}</div></section>''' + others(slug), t(n))
site('ru'); site('kk')
print('страниц:', len(glob.glob(OUT + '/**/index.html', recursive=True)), '| лишние переводы:', sorted(set(KK) - used)[:12])
