#!/usr/bin/env python3
# Сборка сайта: python3 build.py [куда]. Объекты и тексты лежат в data.py, вид в style.css, поведение в app.js.
import sys, os, json, html, hashlib, shutil, subprocess
from urllib.parse import quote
from data import *
OUT = sys.argv[1] if len(sys.argv) > 1 else 'site'
E = lambda s: html.escape(str(s), quote=True)
NB = '\u00a0'
num = lambda x: str(x).replace('.', ',')
M = [('января февраля марта апреля мая июня июля августа сентября октября ноября декабря').split(), 'қаңтар ақпан наурыз сәуір мамыр маусым шілде тамыз қыркүйек қазан қараша желтоқсан'.split()]
IC = {'wa': '<path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.7L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.900Zm4.400-6c-.2-.1-1.400-.7-1.600-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1-1.400-.7-2.300-1.200-3.200-2.800-.2-.4.2-.4.7-1.200.1-.2 0-.3 0-.4l-.7-1.800c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.7.7-.9 1.500-.8 2.300.3 2 2 4 4.400 5.200 2 .9 2.600.9 3.400.7.6-.1 1.400-.6 1.600-1.200.2-.6.2-1 .1-1.100l-.5-.3Z"/>',
 'tel': '<path d="M21 16.500v3a2 2 0 0 1-2.200 2A18 18 0 0 1 2.500 5.200 2 2 0 0 1 4.500 3h3a1.500 1.500 0 0 1 1.500 1.300c.1 1 .4 1.900.7 2.700a1.500 1.500 0 0 1-.3 1.600L8.200 9.800a14 14 0 0 0 6 6l1.200-1.200a1.500 1.500 0 0 1 1.600-.3c.8.300 1.700.6 2.700.7a1.500 1.500 0 0 1 1.300 1.500Z"/>',
 'menu': '<path d="M4 8h16M4 16h16"/>', 'x': '<path d="m6 6 12 12M18 6 6 18"/>', 'plus': '<path d="M12 5v14M5 12h14"/>', 'play': '<path d="M8 5.500v13l11-6.500Z"/>', 'heart': '<path d="M12 20S3.500 15 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700C20.500 15 12 20 12 20Z"/>',
 'r': '<path d="M5 12h14m-6-6 6 6-6 6"/>', 'l': '<path d="M19 12H5m6 6-6-6 6-6"/>', 'grid': '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', 'pin': '<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>', 'share': '<path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v6h14v-6"/>'}
ic = lambda k: f'<svg class="ic{" f" if k == "wa" else ""}" viewBox="0 0 24 24" aria-hidden="true">{IC[k]}</svg>'
h8 = lambda b: hashlib.sha1(b).hexdigest()[:8]

class C:
    def __init__(s, kz, depth): s.kz, s.k = kz, int(kz); s.root = '../' * depth or './'; s.home = s.root + ('kz/' if kz else '')
    def t(s, a, b=None): return (a[s.k] if isinstance(a, (tuple, list)) else (b if s.kz else a))
def wa(x): return f'https://wa.me/{TEL}?text={quote(x)}'
def nm(c, o):  # название объекта
    if o['kind'] == 'flat':
        r = f"{o['rooms']}-комнатная{' евро' if o.get('euro') else ''}, ЖК{NB}«{o['zhk']}»" if not c.kz else f"{o['rooms']} бөлмелі{' евро' if o.get('euro') else ''}, «{o['zhk']}»{NB}ТК"
        return r
    return c.t(o['name'])
def sp(c, o):
    L = []
    if o.get('area'): L.append(num(o['area']) + NB + 'м²')
    if o.get('land'): L.append(c.t(f"{'участок ' if o['kind'] == 'house' else ''}{o['land']}{NB}{'сотка' if o['land'] % 10 == 1 and o['land'] != 11 else 'соток'}", f"{'жері ' if o['kind'] == 'house' else ''}{o['land']}{NB}сотық"))
    if o.get('floor'): L.append(c.t(f"{o['floor']}{NB}этаж" + (f" из{NB}{o['floors']}" if o.get('floors') else ''), (f"{o['floors']} қабаттың " if o.get('floors') else '') + (f"{o['floor']}-қабаты" if o.get('floors') else f"{o['floor']}-қабат")))
    if o.get('where') and o['kind'] != 'flat': L.append(c.t(o['where']))
    if o['kind'] == 'flat' and o.get('cond') and len(L) < 3: L.append(c.t(o['cond']) + (c.t(' отделка', '') if o['id'] == 'park-avenue' else ''))
    s = ', '.join(L); return s[:1].upper() + s[1:]
def tags(c, o): return [x for x in (c.t('Срочно', 'Шұғыл') if o.get('urg') else '', c.t('Торг', 'Саудаласуға болады') if o.get('barg') else '', c.t('Можно в ипотеку', 'Ипотекаға болады') if o.get('mort') else '', c.t('Можно разделить', 'Бөлуге болады') if o['id'] == 'zhk-gurev' else '') if x]
def price(o, cls='pr'): return f'<div class="{cls}">{num(o["price"])}{NB}<small>млн{NB}₸</small></div>'
def plate(c, o):
    v = f"{num(o['area'])}{NB}м²" if o.get('area') else f"{o['land']}"
    u = c.t({'flat': 'квартира', 'house': 'дом', 'com': 'помещение', 'land': 'сотка земли'}[o['kind']], {'flat': 'пәтер', 'house': 'үй', 'com': 'орын', 'land': 'сотық жер'}[o['kind']])
    return f'<b>{v}</b><span>{u}</span>'
def pic(c, o, big=0):
    v = f'<span class="vd">{ic("play")}{c.t("Видео", "Видео")}</span>' if o['code'].startswith('reel') else ''
    if o['id'] in PH:
        w, h = SZ[o['id']]; cls = ' ta' if big and h > w * 1.05 else ''
        im = f'<img src="{c.root}i/{o["id"]}{"" if big else "-s"}.webp" width="{w}" height="{h}" alt="{E(nm(c, o))}"{"" if big else " loading=lazy"} decoding="async">'
        return f'<div class="im{cls}">{im}{"" if big else v}</div>'
    return f'<div class="im no"><div>{plate(c, o)}</div>{"" if big else v}</div>'
def card(c, o):
    T = tags(c, o); s = sp(c, o)
    return f'<li class="cd" data-id="{o["id"]}" data-k="{o["kind"]}"><a href="{c.home}o/{o["id"]}/">{pic(c, o)}<div class="tx">{price(o)}<p class="nm">{E(nm(c, o))}</p><p class="sp">{E(s)}{(". " if s else "") + E(", ".join([T[0]] + [x.lower() for x in T[1:]])) if T else ""}</p></div></a><button class="fv" type="button" data-fav="{o["id"]}" aria-pressed="false" aria-label="{c.t("В избранное", "Таңдаулыға")}">{ic("heart")}</button></li>'
NAV = [('#objects', 'Объекты', 'Нысандар'), ('#deals', 'Сделки', 'Мәмілелер'), ('#sell', 'Продать', 'Сату'), ('#loan', 'Ипотека', 'Ипотека'), ('#faq', 'Вопросы', 'Сұрақтар'), ('#contacts', 'Контакты', 'Байланыс')]
HI = ('Здравствуйте, Ансаган! Пишу с вашего сайта.', 'Сәлеметсіз бе, Ансаған! Сайтыңыздан жазып отырмын.')
NAME = ('Ансаган Исмагулов', 'Ансаған Исмағұлов')
SM = lambda c: 'https://wa.me/77476128411?text=' + quote('Здравствуйте! Хочу похожий сайт для бизнеса. Увидел на сайте Ансагана Исмагулова')

def page(c, path, title, desc, body, og, ld=None, noix=False):
    alt = c.root + ('' if c.kz else 'kz/') + path; ru, kk = SITE + path, SITE + 'kz/' + path; t = c.t
    lng = lambda cl: f'<div class="{cl}" role="group" aria-label="{t("Язык", "Тіл")}">' + (f'<a href="{alt}" lang="ru" hreflang="ru">{"Рус" if cl == "lng" else "Русский"}</a><span aria-current="true">{"Қаз" if cl == "lng" else "Қазақша"}</span>' if c.kz else f'<span aria-current="true">{"Рус" if cl == "lng" else "Русский"}</span><a href="{alt}" lang="kk" hreflang="kk">{"Қаз" if cl == "lng" else "Қазақша"}</a>') + '</div>'
    nav = ''.join(f'<a href="{c.home}{h}">{t(a, b)}</a>' for h, a, b in NAV)
    return f'''<!DOCTYPE html>
<html lang="{'kk' if c.kz else 'ru'}" data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
{'' if INDEX and not noix else '<meta name="robots" content="noindex, nofollow">'}
<meta name="google" content="notranslate"><meta name="format-detection" content="telephone=no"><meta name="theme-color" content="#0E1824">
<link rel="canonical" href="{kk if c.kz else ru}"><link rel="alternate" hreflang="ru" href="{ru}"><link rel="alternate" hreflang="kk" href="{kk}">
<meta property="og:type" content="website"><meta property="og:site_name" content="{t(NAME)}"><meta property="og:locale" content="{'kk_KZ' if c.kz else 'ru_RU'}"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{kk if c.kz else ru}"><meta property="og:image" content="{SITE}{og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{c.root}favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="{c.root}icon-180.png">
<link rel="preload" href="{c.root}a/n-cy.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="{c.root}a/g-cy.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{c.root}a/{CSS}">
<script>try{{var g=function(k){{return JSON.parse(localStorage.getItem('an_'+k))}},h=document.documentElement,t=g('th')||'dark';h.dataset.theme=t=='auto'?(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark'):t;if(g('big'))h.dataset.big=''}}catch(e){{}}</script>{f"""
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace('<', chr(92) + 'u003c')}</script>""" if ld else ''}
</head>
<body>
<a class="sk" href="#m">{t("К содержанию", "Мазмұнына өту")}</a>
<header class="hd"><div class="w"><a class="lg" href="{c.home}"><b>{t(NAME)}</b><span>{t("Риелтор в Атырау", "Атыраудағы риелтор")}</span></a><nav class="nv" aria-label="{t("Разделы", "Бөлімдер")}">{nav}</nav><a class="tl" href="tel:+{TEL}">{PHONE}</a>{lng("lng")}<button class="ib" type="button" data-menu aria-label="{t("Меню и настройки", "Мәзір мен баптаулар")}">{ic("menu")}</button></div></header>
<main id="m">{body}</main>
<footer class="fo"><div class="w"><b>{t(NAME)}</b><button type="button" data-menu>{t("Настройки", "Баптаулар")}</button><a href="{SM(c)}" target="_blank" rel="noopener">{t("Хотите похожий сайт для бизнеса?", "Бизнесіңізге осындай сайт керек пе?")} <span class="nw">8 747 612 84 11</span></a><a href="https://sitemakerkz.com/" target="_blank" rel="noopener">{t("Сайт сделал SiteMaker", "Сайтты SiteMaker жасады")}</a></div></footer>
<nav class="bar" aria-label="{t("Быстрые кнопки", "Жылдам батырмалар")}"><a href="{c.home}#objects">{ic("grid")}{t("Объекты", "Нысандар")}</a><a href="{c.home}?fav#objects" data-gofav>{ic("heart")}{t("Избранное", "Таңдаулы")}<i data-fc></i></a><a href="tel:+{TEL}">{ic("tel")}{t("Позвонить", "Қоңырау")}</a><a class="g" href="{wa(t(HI))}" target="_blank" rel="noopener">{ic("wa")}WhatsApp</a></nav>
<dialog class="mn" id="menu" aria-label="{t("Меню", "Мәзір")}"><div class="tp">{t("Меню", "Мәзір")}<button class="ib" type="button" data-x aria-label="{t("Закрыть", "Жабу")}">{ic("x")}</button></div><nav>{nav}</nav><section class="st"><h2>{t("Настройки", "Баптаулар")}</h2><div class="sr"><span>{t("Язык", "Тіл")}</span>{lng("sg")}</div><div class="sr"><span>{t("Тема", "Тақырып")}</span><div class="sg"><button type="button" data-th="dark">{t("Тёмная", "Қараңғы")}</button><button type="button" data-th="light">{t("Светлая", "Ашық")}</button><button type="button" data-th="auto">{t("Как в телефоне", "Телефондағыдай")}</button></div></div><div class="sr"><span>{t("Размер текста", "Мәтін өлшемі")}</span><div class="sg"><button type="button" data-bg="0">{t("Обычный", "Қалыпты")}</button><button type="button" data-bg="1">{t("Крупный", "Ірі")}</button></div></div><a class="sm" href="{SM(c)}" target="_blank" rel="noopener"><b>{t("Хотите похожий сайт для бизнеса?", "Бизнесіңізге осындай сайт керек пе?")}</b><span>8 747 612 84 11</span></a></section></dialog>
<script src="{c.root}a/{JS}" defer></script>
</body>
</html>
'''
def dt(c, d): y, m, _ = d.split('-'); return c.t(f"{['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'][int(m)-1].capitalize()} {y}", f"{y} жыл, {M[1][int(m)-1]}")
def opts(name, L, ch=None): return '<div class="op">' + ''.join(f'<label><input type="radio" name="{name}" value="{E(x)}"{" checked" if x == ch else ""}><span>{E(x)}</span></label>' for x in L) + '</div>'
def reel(c, code, x): return f'<a class="lk" href="https://www.instagram.com/{code}/" target="_blank" rel="noopener">{ic("play")}{x}</a>'

def home(c):
    t = c.t; n = len(OBJS); ks = [k for k in KIND if any(o['kind'] == k for o in OBJS)]
    chips = f'<button type="button" data-kind="" aria-pressed="true">{t("Все", "Барлығы")} <i>{n}</i></button>' + ''.join(f'<button type="button" data-kind="{k}" aria-pressed="false">{t(KIND[k])} <i>{sum(o["kind"] == k for o in OBJS)}</i></button>' for k in ks) + f'<button type="button" data-kind="fav" aria-pressed="false" hidden>{t("Избранное", "Таңдаулы")} <i data-fc></i></button>'
    a, rest = CASES[0], CASES[1:]
    q = lambda L: ''.join(f'<details><summary>{t(x)}{ic("plus")}</summary><p>{t(y)}</p></details>' for x, y in L)
    B = [t('до 25 млн', '25 млн дейін'), t('25–40 млн', '25–40 млн'), t('40–60 млн', '40–60 млн'), t('больше 60 млн', '60 млн жоғары')]
    body = f'''<section class="he"><div class="ht"><h1>{t('К какому риелтору <em>вы вернётесь?</em>', 'Қай риелторға <em>қайта келесіз?</em>')}</h1><p>{t('Помогу купить или продать недвижимость в Атырау без головной боли: подберу вариант, проверю объект, проведу переговоры и доведу до ключей.', 'Атырауда жылжымайтын мүлік сатып алуға немесе сатуға көмектесемін: нұсқа таңдаймын, нысанды тексеремін, келіссөз жүргізіп, кілтке дейін жеткіземін.')}</p><div class="bs"><a class="b a" href="{wa(t(HI))}" target="_blank" rel="noopener">{ic('wa')}{t('Написать Ансагану', 'Ансағанға жазу')}</a><a class="b l" href="#objects">{t(f'Смотреть {n} объектов', f'{n} нысанды көру')}</a></div></div><div class="hp"><img src="{c.root}i/hero.webp" width="{SZ['hero'][0]}" height="{SZ['hero'][1]}" alt="{t('Вид из окна квартиры на реку Урал и Атырау', 'Пәтер терезесінен Жайық өзені мен Атырауға көрініс')}" fetchpriority="high"></div></section>
<section class="sc" id="objects"><div class="w"><div class="sh"><h2>{t('Объекты в Атырау', 'Атыраудағы нысандар')}</h2><div class="ch" role="group" aria-label="{t('Что показать', 'Нені көрсету')}">{chips}</div></div><ul class="gd" id="list">{''.join(card(c, o) for o in OBJS)}</ul><p class="em" id="none" hidden>{t('В избранном пока пусто. Нажмите на сердечко у объекта.', 'Таңдаулы әзірге бос. Нысандағы жүрекшені басыңыз.')}</p><button class="b l mo" type="button" id="more">{t(f'Показать все {n}', f'Барлық {n} нысанды көрсету')}</button></div></section>
<section class="sc alt" id="deals"><div class="w"><div class="c1"><div><h2>{t(a[2])}</h2><p>{t(a[3])}</p>{reel(c, 'reel/' + a[1], t('Рассказ об этой сделке', 'Осы мәміле туралы'))}</div><figure class="po"><img src="{c.root}i/ansagan.webp" width="{SZ['ansagan'][0]}" height="{SZ['ansagan'][1]}" loading="lazy" alt="{t(NAME)}"><figcaption><b>{t(NAME)}</b><span class="mu">{t('Риелтор, Атырау', 'Риелтор, Атырау')}</span></figcaption></figure></div><div class="c3">{''.join(f'<article><h3>{t(x[2])}</h3><p>{t(x[3])}</p>{reel(c, "reel/" + x[1], dt(c, x[0]))}</article>' for x in rest)}</div></div></section>
<section class="sc" id="sell"><div class="w rq" id="buy"><div><h2>{t('Хороший вариант может ждать один день', 'Жақсы нұсқа бір-ақ күн күтуі мүмкін')}</h2><p>{t('Напишите, что ищете или продаёте. Подходящий вариант предложу первым, а продавцу скажу цену и что поправить до показов.', 'Не іздейтініңізді немесе не сататыныңызды жазыңыз. Сай нұсқа шықса, бірінші сізге айтамын, ал сатушыға бағасын және көрсетілімге дейін нені түзеу керегін айтамын.')}</p><figure><img src="{c.root}i/komnata.webp" width="{SZ['komnata'][0]}" height="{SZ['komnata'][1]}" loading="lazy" alt="{t('Столовая с видом на город', 'Қалаға қараған ас бөлме')}"></figure></div>
<form class="fm" id="form" data-on="buy"><div class="tb" role="tablist"><button type="button" role="tab" data-tab="buy" aria-selected="true">{t('Ищу', 'Іздеймін')}</button><button type="button" role="tab" data-tab="sell" aria-selected="false">{t('Продаю', 'Сатамын')}</button></div>
<div data-pane="buy" data-hi="{t('Здравствуйте, Ансаган! Ищу недвижимость в Атырау.', 'Сәлеметсіз бе, Ансаған! Атыраудан жылжымайтын мүлік іздеймін.')}"><fieldset><legend>{t('Что ищете', 'Не іздейсіз')}</legend>{opts('b1', [t('Квартира', 'Пәтер'), t('Дом', 'Үй'), t('Помещение', 'Орын'), t('Участок', 'Жер')], t('Квартира', 'Пәтер'))}</fieldset><fieldset><legend>{t('Бюджет, ₸', 'Бюджет, ₸')}</legend>{opts('b2', B)}</fieldset><fieldset><legend>{t('Для чего', 'Не үшін')}</legend>{opts('b3', [t('Для жизни', 'Тұру үшін'), t('Сдавать', 'Жалға беруге'), t('Вложение', 'Салым')])}</fieldset><label class="fl"><span>{t('Район или ЖК', 'Аудан немесе ТК')}</span><input name="b4" maxlength="120" autocomplete="off"></label></div>
<div data-pane="sell" data-hi="{t('Здравствуйте, Ансаган! Хочу продать недвижимость в Атырау.', 'Сәлеметсіз бе, Ансаған! Атыраудағы жылжымайтын мүлкімді сатқым келеді.')}" hidden><fieldset><legend>{t('Что продаёте', 'Не сатасыз')}</legend>{opts('s1', [t('Квартира', 'Пәтер'), t('Дом', 'Үй'), t('Помещение', 'Орын'), t('Участок', 'Жер')], t('Квартира', 'Пәтер'))}</fieldset><fieldset><legend>{t('Когда нужно продать', 'Қашан сату керек')}</legend>{opts('s2', [t('Срочно', 'Шұғыл'), t('За 2–3 месяца', '2–3 айда'), t('Не спешу', 'Асықпаймын')])}</fieldset><label class="fl"><span>{t('Район, ЖК или улица', 'Аудан, ТК немесе көше')}</span><input name="s3" maxlength="120" autocomplete="off"></label><label class="fl"><span>{t('Площадь и желаемая цена', 'Ауданы мен қалаған бағасы')}</span><input name="s4" maxlength="120" autocomplete="off"></label></div>
<button class="b g" type="submit">{ic('wa')}{t('Отправить в WhatsApp', 'WhatsApp-қа жіберу')}</button><small>{t('Откроется WhatsApp с готовым текстом. Отправляете вы сами.', 'Дайын мәтінмен WhatsApp ашылады. Өзіңіз жібересіз.')}</small></form></div></section>
<section class="sc alt" id="faq"><div class="w"><h2>{t('Ошибки, которые стоят денег', 'Ақшаға түсетін қателер')}</h2><div class="q2"><div><h3>{t('Когда продаёте', 'Сатқан кезде')}</h3>{q(SELL_ERR)}</div><div><h3>{t('Когда покупаете', 'Сатып алған кезде')}</h3>{q(BUY_ERR)}</div></div></div></section>
<section class="sc" id="loan"><div class="w ln"><form id="calc" onsubmit="return false"><h2>{t('Платёж по ипотеке', 'Ипотека төлемі')}</h2>{''.join(f'<label class="rg"><span>{x}<b id="o_{k}"></b></span><input type="range" name="{k}" min="{lo}" max="{hi}" step="{st}" value="{v}"></label>' for k, x, lo, hi, st, v in [('p', t('Стоимость', 'Бағасы'), 10, 100, 1, 25), ('f', t('Первый взнос', 'Алғашқы жарна'), 10, 80, 5, 20), ('y', t('Срок', 'Мерзімі'), 1, 25, 1, 15), ('r', t('Ставка в год', 'Жылдық мөлшерлеме'), 2, 25, .1, 17.2)])}</form><div><p class="mu">{t('В месяц', 'Айына')}</p><p class="big"><span id="o_m"></span>{NB}<small>₸</small></p><dl class="kv"><div><dt>{t('Сумма кредита', 'Несие сомасы')}</dt><dd id="o_s"></dd></div><div><dt>{t('Переплата', 'Артық төлем')}</dt><dd id="o_o"></dd></div></dl><p class="mu" style="margin:14px 0 22px">{t('Расчёт примерный. 17,2% это ставка Forte для квартир BI Group на сентябрь 2026, при взносе 20% и сроке до 15 лет. Точные условия назовёт банк.', 'Есеп шамамен алынған. 17,2% бұл Forte банкінің BI Group пәтерлеріне 2026 жылғы қыркүйектегі мөлшерлемесі, жарнасы 20%, мерзімі 15 жылға дейін. Нақты шарттарын банк айтады.')}</p><a class="b a" id="calcwa" href="{wa(t(HI))}" target="_blank" rel="noopener">{t('Обсудить ипотеку', 'Ипотеканы талқылау')}</a></div></div></section>
<section class="sc alt" id="contacts"><div class="w ct"><div><h2>{t('Контакты', 'Байланыс')}</h2><a class="ph" href="tel:+{TEL}">{PHONE}</a><div class="bs"><a class="b g" href="{wa(t(HI))}" target="_blank" rel="noopener">{ic('wa')}WhatsApp</a><a class="b l" href="https://www.instagram.com/{INSTA}/" target="_blank" rel="noopener">Instagram</a></div></div><div><dl class="kv"><div><dt>{t('Офис', 'Кеңсе')}</dt><dd>{t('Атырау, ', 'Атырау, ')}{t(ADDR)}</dd></div>{''.join(f'<div><dt>{t(x[0], x[1])}</dt><dd>{x[2]}</dd></div>' for x in HOURS)}</dl><p style="margin-top:22px"><a class="b l" href="{GIS}" target="_blank" rel="noopener">{ic('pin')}{t('Маршрут в 2ГИС', '2ГИС-тегі бағыт')}</a></p></div></div></section>'''
    ld = {'@context': 'https://schema.org', '@graph': [{'@type': 'RealEstateAgent', 'name': t(NAME), 'url': SITE, 'telephone': '+' + TEL, 'image': SITE + 'og.jpg', 'address': {'@type': 'PostalAddress', 'streetAddress': t(ADDR), 'addressLocality': 'Атырау', 'addressCountry': 'KZ'}, 'openingHours': ['Mo-Fr 09:00-21:00', 'Sa-Su 10:00-18:00'], 'sameAs': [f'https://www.instagram.com/{INSTA}/', GIS]}, {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': t(x), 'acceptedAnswer': {'@type': 'Answer', 'text': t(y)}} for x, y in BUY_ERR]}]}
    return page(c, '', t('Ансаган Исмагулов, риелтор в Атырау: квартиры, дома, помещения', 'Ансаған Исмағұлов, Атыраудағы риелтор: пәтерлер, үйлер, коммерция'), t(f'Помогу купить или продать недвижимость в Атырау без головной боли. {n} объектов с ценами и видео, расчёт ипотеки, ответ в WhatsApp.', f'Атырауда жылжымайтын мүлік сатып алуға немесе сатуға көмектесемін. Бағасы мен видеосы бар {n} нысан, ипотека есебі, WhatsApp-та жауап.'), body, 'og.jpg', ld)

def obj(c, o):
    t = c.t; url = f'{SITE}{"kz/" if c.kz else ""}o/{o["id"]}/'; n = nm(c, o); R = []
    add = lambda a, b: b and R.append((a, b))
    if o.get('zhk'): add(t('Жилой комплекс', 'Тұрғын үй кешені'), o['zhk'])
    if o.get('where'): add(t('Где', 'Қайда'), t(o['where']))
    if o.get('rooms'): add(t('Комнат', 'Бөлме') if o['kind'] == 'flat' else t('Спален', 'Жатын бөлме'), o['rooms'])
    if o.get('area'): add(t('Площадь', 'Ауданы'), num(o['area']) + ' м²')
    if o.get('kit'): add(t('Кухня', 'Ас үй'), num(o['kit']) + ' м²')
    if o.get('land'): add(t('Участок', 'Жер телімі'), t(f"{o['land']} {'сотка' if o['land'] == 51 else 'соток'}", f"{o['land']} сотық"))
    if o.get('floor'): add(t('Этаж', 'Қабаты'), f"{o['floor']}" + (t(f" из {o['floors']}", f" / {o['floors']}") if o.get('floors') else ''))
    elif o.get('floors'): add(t('Этажей', 'Қабат саны'), o['floors'])
    if o.get('year'): add(t('Год постройки', 'Салынған жылы'), o['year'])
    if o.get('mat'): add(t('Дом', 'Үйі'), t(o['mat']))
    if o.get('ceil'): add(t('Потолки', 'Төбесі'), f"{o['ceil']} м")
    if o.get('cond'): add(t('Отделка', 'Жөндеуі'), t(o['cond']))
    if o.get('bath'): add(t('Санузел', 'Санторап'), t(o['bath']))
    if o.get('area') and o['kind'] in ('flat', 'com'): add(t('Цена за м²', '1 м² бағасы'), f"{round(o['price'] * 1000 / o['area'])} тыс. ₸" if not c.kz else f"{round(o['price'] * 1000 / o['area'])} мың ₸")
    msg = t(f'Здравствуйте, Ансаган! Интересует: {n}, {num(o["price"])} млн ₸.\n{url}', f'Сәлеметсіз бе, Ансаған! Қызықтырады: {n}, {num(o["price"])} млн ₸.\n{url}').replace(NB, ' ')
    T = tags(c, o); sim = ([x for x in OBJS if x['kind'] == o['kind'] and x is not o] + [x for x in OBJS if x['kind'] != o['kind']])[:3]
    vid = f'<a class="b l" href="https://www.instagram.com/{o["code"]}/" target="_blank" rel="noopener">{ic("play")}{t("Видео объекта", "Нысан видеосы") if o["code"].startswith("reel") else t("Пост в Instagram", "Instagram-дағы пост")}</a>'
    loan = ''
    if o['kind'] == 'flat' and o.get('mort'):
        s = o['price'] * 1e6 * .8; i = .172 / 12; m = s * i / (1 - (1 + i) ** -180); loan = f'<p class="mu" style="margin-top:8px">{t(f"В ипотеку примерно {round(m / 1000)} тысяч ₸ в месяц: взнос 20%, 15 лет, 17,2% годовых.", f"Ипотекаға шамамен айына {round(m / 1000)} мың ₸: жарнасы 20%, 15 жыл, жылдық 17,2%.")}</p>'
    body = f'''<div class="w bk"><a class="lk" href="{c.home}#objects">{ic("l")}{t("Все объекты", "Барлық нысандар")}</a></div><div class="w ob"><div class="pc">{pic(c, o, 1)}</div><p class="d">{t(o["d"])}</p><div class="sd"><h1>{E(n)}</h1>{f'<p class="mu">{E(", ".join([T[0]] + [x.lower() for x in T[1:]]))}</p>' if T else ''}{price(o, "big")}{loan}<div class="bs"><a class="b g" href="{E(wa(msg))}" target="_blank" rel="noopener">{ic("wa")}{t("Записаться на показ", "Көруге жазылу")}</a>{vid}</div><dl class="kv">{''.join(f"<div><dt>{a}</dt><dd>{E(b)}</dd></div>" for a, b in R)}</dl><p style="margin-top:18px;display:flex;gap:26px;flex-wrap:wrap"><button class="lk" type="button" style="background:none;border:0;padding:0;cursor:pointer" data-share>{ic("share")}{t("Поделиться", "Бөлісу")}</button><a class="lk" href="tel:+{TEL}">{ic("tel")}{PHONE}</a></p></div></div><section class="sc alt"><div class="w"><div class="sh"><h2>{t("Ещё объекты", "Тағы нысандар")}</h2></div><ul class="gd">{''.join(card(c, x) for x in sim)}</ul></div></section>'''
    ti = f'{n}, {num(o["price"])} млн ₸'.replace(NB, ' ')
    return page(c, f'o/{o["id"]}/', ti, (sp(c, o).replace(NB, ' ') + '. ' if sp(c, o) else '') + t(o['d'])[:150], body, f'og/{o["id"]}.jpg')

from PIL import Image
for d in ('a', 'i', 'og'): os.makedirs(f'{OUT}/{d}', exist_ok=True)
SZ = {}
for k, (src, box) in PH.items():
    if os.path.exists(src):
        im = Image.open(src).convert('RGB').crop(box); im.save(f'{OUT}/i/{k}.webp', quality=84, method=6)
        s = im.copy(); s.thumbnail((720, 900)); s.save(f'{OUT}/i/{k}-s.webp', quality=80, method=6)
    SZ[k] = Image.open(f'{OUT}/i/{k}.webp').size
for f in os.listdir(f'{OUT}/a'):
    if f.endswith(('.css', '.js')): os.remove(f'{OUT}/a/{f}')
def mini(src, ext):
    b = subprocess.run(['node_modules/.bin/esbuild', src, '--minify', '--charset=utf8'] + ([] if ext == 'css' else ['--target=es2020']), capture_output=True, check=True).stdout if os.path.exists('node_modules/.bin/esbuild') else open(src, 'rb').read()
    n = f'{"s" if ext == "css" else "j"}-{h8(b)}.{ext}'; open(f'{OUT}/a/{n}', 'wb').write(b); return n
CSS, JS = mini('style.css', 'css'), mini('app.js', 'js')
def put(p, s): os.makedirs(os.path.dirname(f'{OUT}/{p}') or OUT, exist_ok=True); open(f'{OUT}/{p}', 'w', encoding='utf8').write(s)
for kz in (False, True):
    pre = 'kz/' if kz else ''
    put(pre + 'index.html', home(C(kz, int(kz))))
    for o in OBJS: put(f'{pre}o/{o["id"]}/index.html', obj(C(kz, 2 + int(kz)), o))
put('favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0E1824"/><path d="M14 50 32 12l18 38M21.500 37h21" fill="none" stroke="#F0B66A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>')
print('страниц', 2 + 2 * len(OBJS), 'объектов', len(OBJS), CSS, JS)
