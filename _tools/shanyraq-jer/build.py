#!/usr/bin/env python3
"""Сборка сайта Shanyraq.jer: python3 _tools/shanyraq-jer/build.py -> shanyraq-jer/ (рус) и shanyraq-jer/kz/ (каз). Участки в data.py, фото photos.py, карта map.py."""
import os, json, html, hashlib, shutil, urllib.parse as U, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from data import ORG, V, F, INST, ITEMS, M
from map import xy, VW, VH
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.normpath(H + '/../../shanyraq-jer'); BASE = 'https://sitemakerkz.com/shanyraq-jer/'
L = 'ru'
def t(a, b): return b if L == 'kk' else a
e = lambda s: html.escape(s, quote=True)
num = lambda x: f'{x:g}'.replace('.', ',')
nf = lambda n: f'{round(n):,}'.replace(',', '\u00a0')
mln = lambda p: num(round(p / M, 2)) + t('\u00a0млн\u00a0₸', '\u00a0млн\u00a0₸')
wa = lambda s: 'https://wa.me/' + ORG['tel'] + '?text=' + U.quote(s)
I = dict(wa='<path d="M12 3a9 9 0 0 0-7.8 13.4L3 21l4.7-1.2A9 9 0 1 0 12 3Z"/><path d="M8.6 8.2c.3 3.6 3.2 6.6 7 7.2l1-1.9-2.300-1.1-1 .9c-1-.5-1.900-1.300-2.300-2.300l.9-1-1-2.300Z"/>', heart='<path d="M12 20S4 15.200 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15.200 12 20 12 20Z"/>', ok='<path d="m5 12.500 4.500 4.500L19 7.500"/>', tel='<path d="M6 3h3l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z"/>', menu='<path d="M4 7h16M4 12h16M4 17h16"/>', play='<path d="M8 5.500v13l11-6.500Z"/>', pin='<path d="M12 21s7-6.300 7-11.500a7 7 0 0 0-14 0C5 14.700 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>')
def ic(n): return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{I[n]}</svg>'
LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="none" stroke="#c99a26" stroke-width="4.500"/><clipPath id="c%s"><circle cx="32" cy="32" r="27"/></clipPath><g clip-path="url(#c%s)" fill="none" stroke="#c99a26" stroke-width="3.200"><path d="M-4 24C18 14 46 28 68 52M-6 33C16 23 40 36 58 62M4 14C28 6 54 20 72 42"/><path d="M68 24C46 14 18 28-4 52M70 33C48 23 24 36 6 62M60 14C36 6 10 20-8 42"/></g></svg>'
_n = [0]
def logo(): _n[0] += 1; return LOGO.replace('%s', str(_n[0]))

# ---------- участки ----------
CAT = {'lot': ('Участки под дом', 'Үй салатын жер'), 'farm': ('Крестьянское хозяйство', 'Шаруа қожалығы'), 'biz': ('Под бизнес', 'Бизнеске'), 'house': ('Готовые дома', 'Дайын үйлер')}
COL = dict(lot='#0e6b48', farm='#8a6400', biz='#24559b', house='#a93a1e')
USE = {'izh': ('ИЖС', 'ЖТҚ'), 'lph': ('ЛПХ', 'ЖҚШ'), 'kh': ('Крестьянское хозяйство', 'Шаруа қожалығы'), 'biz': ('Под бизнес', 'Бизнеске'), 'house': ('Дом', 'Үй')}
def sot(n):
    if n >= 100: return num(n / 100) + ' га'
    if L == 'kk': return num(n) + ' сотық'
    return num(n) + (' соток' if n == int(n) and (n % 10 in (0, 5, 6, 7, 8, 9) or 10 < n % 100 < 20) else ' сотки' if n != 1 else ' сотка')
def area(o):
    a = o['a']
    if not isinstance(a, tuple): return sot(a)
    if a[1] is None: return t('от ' + num(a[0]) + ' соток', num(a[0]) + ' сотықтан')
    return f'{num(a[0])}–{num(a[1])} ' + t('соток', 'сотық')
def a0(o): return o['a'][0] if isinstance(o['a'], tuple) else o['a']
def cat(o): return {'izh': 'lot', 'lph': 'lot', 'kh': 'farm'}.get(o['use'], o['use'])
def use(o):
    if o.get('use_unknown'): return ''
    if o.get('base'): return t('Промбаза', 'Өндірістік база')
    if o.get('kh'): return t('Под бизнес, назначение КХ', 'Бизнеске, мақсаты ШҚ')
    return t(*USE[o['use']])
def title(o):
    v = V[o['v']]
    if cat(o) == 'house': return t(f"Дом {o['m2']} м² {v[1]}", f"{v[3]} {o['m2']} м² үй")
    by = o.get('many') and not isinstance(o['a'], tuple)
    return t(('По ' if by else '') + area(o) + ' ' + v[1], v[3] + ' ' + area(o) + ('тан' if by and a0(o) < 100 else '-дан' if by else ''))[0].upper() + t(('По ' if by else '') + area(o) + ' ' + v[1], v[3] + ' ' + area(o) + ('тан' if by and a0(o) < 100 else '-дан' if by else ''))[1:]
def price(o):
    if o.get('per'): return mln(o['per']) + t(' за сотку', ' / сотық')
    return mln(o['price']) if o['price'] else t('Цена по запросу', 'Бағасын сұраңыз')
def per(o):
    if o['price'] and cat(o) != 'house' and a0(o) > 1: return nf(round(o['price'] / a0(o), -3)) + t('\u00a0₸ за сотку', '\u00a0₸ бір сотық')
    return ''
seen = {}
for o in ITEMS:
    s = f"{o['v']}-{num(a0(o)).replace(',', '-')}" + ('-dom' if o['use'] == 'house' else ''); seen[s] = seen.get(s, 0) + 1; o['id'] = s + (f'-{seen[s]}' if seen[s] > 1 else '')
    o['n'] = ITEMS.index(o)
def feats(o): return [t(*F[k]) for k in o['f']]
def ask(o): return wa(t(f"Здравствуйте! Интересует участок: {title(o)}, {price(o)}.", f"Сәлеметсіз бе! Мына телім қызықтырады: {title(o)}, {price(o)}.") + '\n' + url('u/' + o['id'] + '/', abs_=1)) if cat(o) != 'house' else wa(t(f"Здравствуйте! Интересует {title(o).lower()}, {price(o)}.", f"Сәлеметсіз бе! Мына үй қызықтырады: {title(o)}, {price(o)}.") + '\n' + url('u/' + o['id'] + '/', abs_=1))
DEP = 0
def url(p='', lang=None, abs_=0):
    q = ('kz/' if (lang or L) == 'kk' else '') + p
    return BASE + q if abs_ else ('../' * DEP + q or './')
def asset(p): return '../' * DEP + p
VER = ''
def noph(o): return f'<div class="np"><svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="2.500"><path d="m14 30 62-18 30 44-64 22Z"/><g fill="currentColor" stroke="none"><circle cx="14" cy="30" r="4"/><circle cx="76" cy="12" r="4"/><circle cx="106" cy="56" r="4"/><circle cx="42" cy="78" r="4"/></g></svg></div>'
def favb(o): return f'<button class="fav" data-id="{o["id"]}" aria-pressed="false" aria-label="{t("В избранное", "Таңдаулыға қосу")}">{ic("heart")}</button>'
def card(o, lazy=1):
    f = feats(o); im = f'<img src="{asset("img/" + o["code"] + "-s.webp")}" alt="{e(title(o))}"{" loading=lazy" if lazy else ""}>' if o['code'] else noph(o)
    u = use(o); bd = (f'<span class="hot">{t("Срочно", "Шұғыл")}</span>' if o.get('hot') and 'last' not in o['f'] else '') + (f'<span class="{cat(o)}">{u}</span>' if u else '')
    return f'''<article class="card" data-id="{o['id']}" data-c="{cat(o)}" data-v="{o['v']}" data-p="{o['price'] or (o.get('per') and round(o['per'] * a0(o))) or ''}" data-a="{a0(o)}" data-i="{1 if o['inst'] else ''}" data-n="{o['n']}" data-t="{e(title(o) + ', ' + price(o))}"><div class="ph">{im}<div class="bd">{bd}</div></div>{favb(o)}<div class="pr">{price(o)}{f"<s>{mln(o['old'])}</s>" if o.get('old') else ''}</div><h3><a href="{url('u/' + o['id'] + '/')}">{title(o)}</a></h3>{f'<div class="per">{per(o)}</div>' if per(o) else ''}{f'<p>{e(". ".join(f[:3]))}</p>' if f else ''}{f'<div class="ins">{t(*INST[o["inst"]])}</div>' if o['inst'] else ''}</article>'''

# ---------- каркас ----------
NAV = [('uchastki/', 'Участки', 'Жер телімдері'), ('kak-kupit/', 'Как купить', 'Қалай алады'), ('rassrochka/', 'Рассрочка', 'Бөліп төлеу'), ('prodat/', 'Продать участок', 'Жер сату'), ('kontakty/', 'Контакты', 'Байланыс')]
def page(path, ttl, desc, body, foot=1):
    global DEP; DEP = path.count('/') + (1 if L == 'kk' else 0)
    b = body() if callable(body) else body
    nav = ''.join(f'<a href="{url(p)}"{" aria-current=page" if p == path else ""}>{t(r, k)}</a>' for p, r, k in NAV)
    lg = f'<a class="logo" href="{url()}" aria-label="Shanyraq, {t("на главную", "басты бетке")}">%s<span><b>SHANYRAQ</b><i>{t("Земельные участки, Каскелен", "Жер телімдері, Қаскелең")}</i></span></a>'
    hi = wa(t('Здравствуйте! Подберите мне участок.', 'Сәлеметсіз бе! Маған жер таңдап беріңізші.'))
    s = f'''<!DOCTYPE html><html lang="{L}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(ttl)}</title><meta name="description" content="{e(desc)}"><meta name="robots" content="noindex"><link rel="canonical" href="{url(path, abs_=1)}"><link rel="alternate" hreflang="ru" href="{url(path, 'ru', 1)}"><link rel="alternate" hreflang="kk" href="{url(path, 'kk', 1)}"><meta property="og:type" content="website"><meta property="og:title" content="{e(ttl)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url(path, abs_=1)}"><meta property="og:image" content="{BASE}og{'-kz' if L == 'kk' else ''}.jpg"><meta name="theme-color" content="#0e3b2c"><link rel="icon" href="{asset('favicon.svg')}"><link rel="preload" as="font" type="font/woff2" href="{asset('a/fx-cy-700.woff2')}" crossorigin><link rel="stylesheet" href="{asset('a/style.css')}?{VER}"></head><body>
<header class="top"><div class="w">{lg % logo()}<nav class="nav" id="nav">{nav}</nav><a class="tel" href="tel:+{ORG['tel']}">{ORG['phone']}</a><a class="lang" href="{asset('') + ('' if L == 'kk' else 'kz/') + path or './'}" lang="{'ru' if L == 'kk' else 'kk'}">{t('Қаз', 'Рус')}</a><a class="fvb" href="{url('uchastki/')}#fav" aria-label="{t('Избранное', 'Таңдаулы')}">{ic('heart')}<b></b></a><button class="mb" aria-expanded="false" aria-controls="nav" aria-label="{t('Меню', 'Мәзір')}">{ic('menu')}</button></div></header>
<main>{b}</main>
<footer><div class="w"><div>{lg % logo()}<p>{t('Продаём землю в Карасайском районе без посредников. Документы проверяем до сделки.', 'Қарасай ауданында жерді делдалсыз сатамыз. Құжатты мәміледен бұрын тексереміз.')}</p></div><div>{''.join(f'<a href="{url(p)}">{t(r, k)}</a>' for p, r, k in NAV)}</div><div><b>{t('Каскелен, ул. Жангозина, 6Б', 'Қаскелең, Жанғозин көш., 6Б')}</b><a href="tel:+{ORG['tel']}">{ORG['phone']}</a><a href="tel:+{ORG['tel2']}">{ORG['phone2']}</a><a href="https://www.instagram.com/{ORG['insta']}/" rel="noopener">Instagram @{ORG['insta']}</a><a href="{ORG['gis']}" rel="noopener">2ГИС</a></div><small>{t('Цены и условия взяты из объявлений Shanyraq и не являются публичной офертой. Наличие уточняйте по телефону. Карта: © участники OpenStreetMap.', 'Бағалар мен шарттар Shanyraq хабарландыруларынан алынған, жария оферта емес. Бар-жоғын телефонмен нақтылаңыз. Карта: © OpenStreetMap қатысушылары.')}</small></div></footer>
<div class="bar"><a class="b o" href="tel:+{ORG['tel']}">{ic('tel')}{t('Позвонить', 'Қоңырау шалу')}</a><a class="b" href="{hi}">{ic('wa')}WhatsApp</a></div><script src="{asset('a/app.js')}?{VER}" defer></script></body></html>'''
    d = os.path.join(OUT, 'kz' if L == 'kk' else '', path); os.makedirs(d, exist_ok=True); open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(s)

# ---------- блоки ----------
def themap():
    pts, pins = {}, ''
    for k, v in V.items():
        its = [o for o in ITEMS if o['v'] == k]
        if not its or v[4] is None: continue
        x, y = xy(v[5], v[4]); pr = [o['price'] for o in its if o['price'] and cat(o) != 'house']
        sm = f'<small>{t("от ", "")}{mln(min(pr))}{t("", "-ден")}</small>' if pr else ''
        pins += f'<button class="pin" data-v="{k}" style="left:{x / VW * 100:.2f}%;top:{y / VH * 100:.2f}%" aria-label="{t(v[0], v[2])}: {len(its)}">{len(its)}<span class="{"b_" if v[6] == "b" else v[6]}">{t(v[0], v[2])}{sm}</span></button>'
        pts[k] = dict(n=t(v[0], v[2]), i=[dict(u=url('u/' + o['id'] + '/'), p=asset('img/' + o['code'] + '-s.webp') if o['code'] else '', r=price(o), t=title(o)) for o in its])
    ax, ay = xy(76.905, 43.252)
    return f'<div class="map"><div class="pan"><div class="mapin"><img src="{asset("a/map.svg")}" alt="{t("Карта Карасайского района", "Қарасай ауданының картасы")}"><span class="city" style="left:{ax / VW * 100:.1f}%;top:{ay / VH * 100:.1f}%">{t("АЛМАТЫ", "АЛМАТЫ")}</span><span class="rd" style="left:9%;top:76.800%">{t("трасса Алматы – Бишкек", "Алматы – Бішкек трассасы")}</span><span class="rd" style="left:58%;top:42%">{t("БАКАД", "БАҚАД")}</span>{pins}</div></div><span class="hint">{t("Карту можно двигать", "Картаны жылжытуға болады")}</span><div class="pop" hidden></div><span class="osm">© OpenStreetMap</span><script type="application/json" id="pts">{json.dumps(pts, ensure_ascii=False)}</script></div>'
def mini(x, y, name, col, h=0):
    X, Y = x / VW * 100, y / VH * 100
    return f'<div class="mini"{f" style=height:{h}px" if h else ""}><div class="in" style="left:min(0px,max(100% - 1500px,50% - {x * 1.5:.0f}px));top:min(0px,max(100% - 1198px,50% - {y * 1.5:.0f}px))"><img src="{asset("a/map.svg")}" alt=""><svg class="dot" style="left:{X:.2f}%;top:{Y:.2f}%" viewBox="0 0 24 24" fill="{col}" stroke="#fff" stroke-width="1.5"><path d="M12 22s7.5-6.5 7.5-12.5a7.5 7.5 0 0 0-15 0C4.5 15.5 12 22 12 22Z"/><circle cx="12" cy="9.5" r="2.6" fill="#fff"/></svg><span class="nm" style="left:{X:.2f}%;top:{Y:.2f}%">{name}</span></div><span class="osm">© OpenStreetMap</span></div>'
def scale(h='h2'):
    return f'''<section class="sec tint"><div class="w scale" id="scale"><div><{h}>{t('Сколько это, шесть соток?', 'Алты сотық деген қанша?')}</{h}><p class="lead">{t('Выберите площадь. Дом, баня и машина нарисованы в том же масштабе, что и участок.', 'Ауданын таңдаңыз. Үй, монша және көлік теліммен бір масштабта салынған.')}</p><div class="stp">{''.join(f'<button class="ch" data-n="{n}" aria-pressed="false">{n}</button>' for n in (4, 5, 6, 8, 10, 12, 50, 100))}</div><div class="big">6 {t('соток', 'сотық')}</div><p class="dim"></p><ul class="fit"></ul></div><div class="plan"></div></div></section>'''
def calc():
    return f'''<section class="sec dark"><div class="w calc" id="calc"><div><h2>{t('Рассрочка: прикиньте платёж', 'Бөліп төлеу: төлемді есептеңіз')}</h2><p class="lead">{t('На часть участков есть рассрочка с первым взносом. Подвигайте цену и срок, а точный график составим в офисе.', 'Кейбір телімдерді алғашқы жарнамен бөліп төлеуге болады. Бағасы мен мерзімін жылжытыңыз, нақты кестені кеңседе жасаймыз.')}</p>
<label class="rg"><span>{t('Цена участка', 'Жер бағасы')}<output data-o="p"></output></span><input type="range" name="p" min="15" max="300" value="55" step="5"></label><label class="rg"><span>{t('Первый взнос', 'Алғашқы жарна')}<output data-o="d"></output></span><input type="range" name="d" min="10" max="80" value="40" step="5"></label><label class="rg"><span>{t('Срок', 'Мерзімі')}<output data-o="m"></output></span><input type="range" name="m" min="3" max="12" value="6"></label></div>
<div class="res"><p>{t('Примерно в месяц', 'Айына шамамен')}</p><div class="big"></div><p>{t('Расчёт без процентов. На участках в Исаево рассрочка с процентом, поэтому платёж будет выше.', 'Есеп пайызсыз. Исаеводағы телімдерде пайызбен бөліп төлеу, сондықтан төлемі жоғары болады.')}</p><a class="b" href="#">{ic('wa')}{t('Спросить про рассрочку', 'Бөліп төлеу туралы сұрау')}</a></div></div></section>'''
def steps():
    S = [('Выбираете', 'Таңдайсыз', 'Смотрите участки на карте и пишете нам, какие понравились.', 'Картадан жерді қарап, ұнағанын бізге жазасыз.'), ('Едем смотреть', 'Көруге барамыз', 'Встречаемся на месте: видно дорогу, соседей и границы.', 'Жердің басында кездесеміз: жолы, көршісі, шекарасы көрінеді.'), ('Проверяем документы', 'Құжатты тексереміз', 'Сверяем собственника, назначение и нет ли арестов.', 'Иесін, мақсатын және тыйым жоғын тексереміз.'), ('Оформляем', 'Рәсімдейміз', 'Готовим бумаги в офисе в Каскелене и сопровождаем до конца сделки.', 'Құжатты Қаскелеңдегі кеңседе дайындап, мәміле біткенше бірге боламыз.')]
    return f'<ol class="steps">{"".join(f"<li><h3>{t(a, b)}</h3><p>{t(c, d)}</p></li>" for a, b, c, d in S)}</ol>'
def review():
    return f'''<section class="sec"><div class="w rev"><div><div class="num">{t('5,0', '5,0')}</div><p>{t('37 оценок в 2ГИС', '2ГИС-те 37 баға')}</p></div><blockquote>«Сегодня были очень вежливая менеджер всё отлично сделала. Кабинет чистый очень прятно, Встретила и все документы сделали на отлично»<cite>Умсинай Жиенбаева, {t('подтверждённый отзыв в 2ГИС, 19 мая 2025', '2ГИС-тегі расталған пікір, 2025 жылғы 19 мамыр')}</cite></blockquote></div></section>'''
def sellform():
    vs = ''.join(f'<option>{t(v[0], v[2])}</option>' for v in V.values()); us = ''.join(f'<option>{x}</option>' for x in t(['ИЖС', 'ЛПХ', 'Крестьянское хозяйство', 'Промбаза, коммерция', 'Не знаю'], ['ЖТҚ', 'ЖҚШ', 'Шаруа қожалығы', 'Өндірістік база, коммерция', 'Білмеймін']))
    return f'''<form class="form" id="sell"><label>{t('Где участок', 'Жер қайда')}<select name="v">{vs}<option>{t('Другое место', 'Басқа жер')}</option></select></label><label>{t('Площадь, соток', 'Ауданы, сотық')}<input name="a" type="text" inputmode="decimal" required placeholder="6"></label><label>{t('Назначение', 'Мақсаты')}<select name="u">{us}</select></label><label>{t('Желаемая цена', 'Қалаған бағаңыз')}<input name="p" type="text" placeholder="{t('5 000 000 ₸', '5 000 000 ₸')}"></label><label class="full">{t('Как вас зовут', 'Атыңыз кім')}<input name="n" type="text" autocomplete="given-name"></label><button class="b" type="submit">{ic('wa')}{t('Отправить в WhatsApp', 'WhatsApp-қа жіберу')}</button></form>'''
def small(p, q): return f'<div class="act">{p}{q}</div>'
def wab(a, b, c, d, cls=''): return f'<a class="b {cls}" href="{wa(t(c, d))}">{ic("wa")}{t(a, b)}</a>'

# ---------- страницы ----------
def home():
    lo = min(o['price'] for o in ITEMS if o['price']); cs = ''
    for k, (r, q) in CAT.items():
        it = [o for o in ITEMS if cat(o) == k]; pr = [o['price'] for o in it if o['price']]
        cs += f'<li><a href="{url("uchastki/")}?c={k}"><i style="background:{COL[k]}"></i>{t(r, q)}<span>{len(it)}{t(" · от ", " · ") if pr else ""}{mln(min(pr)) if pr else ""}{t("", "-ден") if pr else ""}</span></a></li>'
    new = ''.join(card(o) for o in [o for o in ITEMS if o['id'] != 'isaevo-5'][:9])
    return f'''<section class="hero"><div class="hl"><h1>{t(f'Земля под Каскеленом от {mln(lo)}', f'Қаскелең маңындағы жер {mln(lo)}-ден')}</h1><p>{t('Продаём участки в Карасайском районе без посредников. Нажмите на село, и увидите, что там есть.', 'Қарасай ауданындағы жерді делдалсыз сатамыз. Ауылды бассаңыз, ондағы телімдер шығады.')}</p><ul class="cats">{cs}</ul>{small(f'<a class="b y" href="{url("uchastki/")}">{t(f"Все {len(ITEMS)} объектов", f"Барлық {len(ITEMS)} нысан")}</a>', wab('Подобрать участок', 'Жер таңдап беру', 'Здравствуйте! Подберите мне участок.', 'Сәлеметсіз бе! Маған жер таңдап беріңізші.', 'o'))}</div>{themap()}</section>
<section class="sec"><div class="w"><div class="hd"><h2>{t('Новые в продаже', 'Жаңа телімдер')}</h2><a class="lk" href="{url('uchastki/')}">{t('Смотреть все', 'Барлығын көру')}</a></div><div class="grid few">{new}</div></div></section>
{scale()}
<section class="sec"><div class="w"><div class="hd"><h2>{t('Что можно на этой земле', 'Бұл жерде не істеуге болады')}</h2></div><div class="use"><div><h3>{t('ИЖС и ЛПХ', 'ЖТҚ және ЖҚШ')}</h3><p>{t('ИЖС дают под жилой дом. На ЛПХ внутри села обычно строят дом и держат хозяйство, а на полевом наделе строить нельзя. Какой надел у участка, проверим по документам.', 'ЖТҚ тұрғын үй салуға беріледі. Ауыл ішіндегі ЖҚШ жерінде әдетте үй салып, шаруашылық ұстайды, ал далалық телімде құрылыс салуға болмайды. Телімнің түрін құжаттан тексереміз.')}</p><a class="lk" href="{url('uchastki/')}?c=lot">{t('Участки под дом', 'Үй салатын жер')}</a></div><div><h3>{t('Крестьянское хозяйство', 'Шаруа қожалығы')}</h3><p>{t('Теплицы, сад, скот, корма. Чтобы построить жилой дом, назначение придётся менять, и согласуют это не всегда.', 'Жылыжай, бау, мал, жемшөп. Тұрғын үй салу үшін мақсатын өзгерту керек, оған рұқсат әрдайым берілмейді.')}</p><a class="lk" href="{url('uchastki/')}?c=farm">{t('Земля под хозяйство', 'Шаруашылыққа жер')}</a></div><div><h3>{t('Промбаза и коммерция', 'База және коммерция')}</h3><p>{t('Склад, производство, СТО, магазин у дороги. Есть готовые базы со светом и скважиной.', 'Қойма, өндіріс, СТО, жол бойындағы дүкен. Жарығы мен ұңғымасы бар дайын базалар бар.')}</p><a class="lk" href="{url('uchastki/')}?c=biz">{t('Участки под бизнес', 'Бизнеске арналған жер')}</a></div></div></div></section>
{calc()}
<section class="sec"><div class="w"><div class="hd"><h2>{t('От карты до документов', 'Картадан құжатқа дейін')}</h2><a class="lk" href="{url('kak-kupit/')}">{t('Что проверить перед покупкой', 'Алар алдында нені тексеру керек')}</a></div>{steps()}</div></section>
<div class="tint">{review()}</div>
<section class="sec dark"><div class="w two"><div><h2>{t('Есть своя земля? Продадим', 'Жеріңіз бар ма? Сатып береміз')}</h2><p class="lead">{t('Оценим бесплатно, снимем видео, покажем покупателям и проведём сделку. Берём участки любой площади и назначения.', 'Тегін бағалаймыз, видео түсіреміз, сатып алушыларға көрсетіп, мәмілені жүргіземіз. Кез келген аудан мен мақсаттағы жерді аламыз.')}</p></div>{sellform()}</div></section>'''
def catalog():
    vs = [k for k in V if any(o['v'] == k for o in ITEMS)]
    return f'''<section class="w" style="padding-top:44px;padding-bottom:26px"><h1>{t('Участки и дома', 'Жер телімдері мен үйлер')}</h1><p class="lead">{t('Каскелен и сёла Карасайского района. Фото сняты на месте.', 'Қаскелең және Қарасай ауданының ауылдары. Фотолар орнында түсірілген.')}</p></section>
<div class="flt"><div class="w"><div class="seg" role="group" aria-label="{t('Тип', 'Түрі')}"><button class="ch" data-k="c" data-val="" aria-pressed="true">{t('Все', 'Барлығы')}</button>{''.join(f'<button class="ch" data-k="c" data-val="{k}" aria-pressed="false">{t(*v)}</button>' for k, v in CAT.items())}<button class="ch" data-k="i" data-val="1" aria-pressed="false">{t('Рассрочка', 'Бөліп төлеу')}</button></div><select data-k="v" aria-label="{t('Село', 'Ауыл')}"><option value="">{t('Все сёла', 'Барлық ауыл')}</option>{''.join(f'<option value="{k}">{t(V[k][0], V[k][2])}</option>' for k in vs)}</select><select data-k="p" aria-label="{t('Цена', 'Баға')}"><option value="">{t('Любая цена', 'Кез келген баға')}</option>{''.join(f'<option value="{p * M}">{t(f"до {p} млн ₸", f"{p} млн ₸ дейін")}</option>' for p in (5, 10, 30))}</select><select data-k="s" aria-label="{t('Порядок', 'Реті')}"><option value="new">{t('Сначала новые', 'Алдымен жаңасы')}</option><option value="price">{t('Сначала дешевле', 'Алдымен арзаны')}</option><option value="area">{t('Сначала меньше', 'Алдымен кішісі')}</option></select><span class="cnt" aria-live="polite">{t('Найдено: ', 'Табылды: ')}{len(ITEMS)}</span></div></div>
<section class="w" style="padding-top:34px;padding-bottom:88px"><a class="b" id="sendfav" href="#" hidden style="margin-bottom:26px">{ic('wa')}{t('Отправить подборку в WhatsApp', 'Таңдағанымды WhatsApp-қа жіберу')}</a><div class="grid" id="cat">{''.join(card(o, i > 3) for i, o in enumerate(ITEMS))}</div><div class="empty" hidden><h3>{t('Ничего не нашлось', 'Ештеңе табылмады')}</h3><p>{t('Измените фильтр или напишите нам, что ищете.', 'Сүзгіні өзгертіңіз немесе не іздейтініңізді жазыңыз.')}</p><button class="b" id="reset">{t('Показать всё', 'Барлығын көрсету')}</button></div></section>'''
def one(o):
    v = V[o['v']]; inst = o.get('post') or o['code']; f = feats(o); x, y = xy(v[5], v[4]) if v[4] else (0, 0)
    ph = f'<img src="{asset("img/" + o["code"] + ".webp")}" alt="{e(title(o))}">' if o['code'] else noph(o)
    sim = [q for q in ITEMS if q is not o and cat(q) == cat(o)]; sim.sort(key=lambda q: (q['v'] != o['v'], abs(a0(q) - a0(o)))); sim = sim[:3] or ITEMS[:3]
    n = min(a0(o), 100); pl = '' if cat(o) == 'house' or a0(o) > 600 else f'<section class="sec tint"><div class="w scale"><div><h2>{t("Участок в масштабе", "Телім масштабпен")}</h2><p class="lead">{t("Дом и машина нарисованы в том же масштабе. Форма условная, точные границы покажем на месте и в документах.", "Үй мен көлік сол масштабта салынған. Пішіні шартты, нақты шекарасын орнында және құжаттан көрсетеміз.")}</p></div><div data-plan="{num(a0(o)).replace(",", ".")}"></div></div></section>'
    mp = mini(x, y, t(v[0], v[2]), COL[cat(o)]) if v[4] else ''
    u = use(o)
    return f'''<div class="w"><div class="crumb"><a href="{url('uchastki/')}">{t('Участки', 'Жер телімдері')}</a> / <a href="{url('uchastki/')}?v={o['v']}">{t(v[0], v[2])}</a></div><div class="lotg"><div><div class="bigph">{ph}{favb(o)}</div></div><div class="side">{f'<span class="tg {cat(o)}">{u}</span>' if u else ''}<h1>{title(o)}</h1><div class="pr">{price(o)}{f"<s>{mln(o['old'])}</s>" if o.get('old') else ''}</div>{f'<div class="per">{per(o)}</div>' if per(o) else ''}<ul class="fl">{f'<li>{ic("ok")}<b>{t(*INST[o["inst"]])}</b></li>' if o['inst'] else ''}{''.join(f'<li>{ic("ok")}{x_}</li>' for x_ in f)}<li>{ic('ok')}{t('Документы проверяем до сделки', 'Құжатты мәміледен бұрын тексереміз')}</li></ul><div class="act"><a class="b" href="{ask(o)}">{ic('wa')}{t('Спросить в WhatsApp', 'WhatsApp-та сұрау')}</a><a class="b o" href="https://www.instagram.com/p/{inst}/" rel="noopener">{ic('play')}{t('Смотреть в Instagram', 'Instagram-нан көру')}</a></div><p class="note">{t(f'Объявление от {o["d"][8:]}.{o["d"][5:7]}.{o["d"][:4]}. Наличие и точное место подскажем по телефону ', f'Хабарландыру {o["d"][8:]}.{o["d"][5:7]}.{o["d"][:4]}. Бар-жоғын және нақты орнын мына телефоннан біліңіз: ')}<a href="tel:+{ORG['tel']}">{ORG['phone']}</a>.</p></div></div>{f'<h2 style="margin-bottom:22px">{t("Где это", "Қайда орналасқан")}</h2>{mp}<p class="note" style="margin-bottom:80px">{t("Метка стоит на селе, а не на самом участке.", "Белгі телімде емес, ауылда тұр.")}</p>' if mp else ''}</div>{pl}<section class="sec"><div class="w"><div class="hd"><h2>{t('Похожие', 'Ұқсас нұсқалар')}</h2><a class="lk" href="{url('uchastki/')}?c={cat(o)}">{t('Смотреть все', 'Барлығын көру')}</a></div><div class="grid">{''.join(card(q) for q in sim)}</div></div></section>'''
def docs():
    D = [('Кто собственник', 'Иесі кім', 'Имя в документе на землю должно совпадать с удостоверением продавца. Если он в браке, нужно согласие супруга у нотариуса.', 'Жер құжатындағы есім сатушының жеке куәлігімен сәйкес болуы керек. Некеде болса, жұбайының нотариустағы келісімі қажет.'), ('Целевое назначение', 'Нысаналы мақсаты', 'ИЖС, ЛПХ или крестьянское хозяйство. От этого зависит, можно ли строить дом.', 'ЖТҚ, ЖҚШ немесе шаруа қожалығы. Үй салуға болатыны осыған байланысты.'), ('Аресты и залог', 'Тыйым мен кепіл', 'Справку об обременениях продавец получает на eGov за несколько минут.', 'Ауыртпалық туралы анықтаманы сатушы eGov-тан бірнеше минутта алады.'), ('Границы', 'Шекарасы', 'По кадастровому номеру участок видно на публичной кадастровой карте. Сверьте его с тем, что показывают на месте.', 'Кадастрлық нөмір бойынша телім жария кадастрлық картада көрінеді. Орнында көрсетілгенмен салыстырыңыз.'), ('Свет, вода, газ', 'Жарық, су, газ', '«Коммуникации рядом» значит, что их ещё надо подвести. Узнайте техусловия и цену подключения заранее.', '«Коммуникация жанында» дегені әлі тарту керек деген сөз. Техникалық шарт пен қосылу бағасын алдын ала біліңіз.')]
    return f'<ul class="docs">{"".join(f"<li>{ic(chr(111) + chr(107))}<div><b>{t(a, b)}</b><p>{t(c, d)}</p></div></li>" for a, b, c, d in D)}</ul>'
def how(): return f'''<section class="sec"><div class="w"><h1>{t('Как купить участок', 'Жерді қалай сатып алады')}</h1><p class="lead" style="margin-bottom:48px">{t('Четыре шага. На каждом рядом человек из Shanyraq.', 'Төрт қадам. Әрқайсысында Shanyraq маманы жаныңызда.')}</p>{steps()}</div></section><section class="sec tint"><div class="w two"><div><h2>{t('Что проверить до оплаты', 'Төлемге дейін нені тексеру керек')}</h2><p class="lead">{t('Мы проверяем это сами, но вам полезно знать, на что смотреть.', 'Мұны өзіміз тексереміз, бірақ неге қарау керегін білген жөн.')}</p><div style="margin-top:26px">{wab('Задать вопрос', 'Сұрақ қою', 'Здравствуйте! Есть вопрос по документам на участок.', 'Сәлеметсіз бе! Жер құжаты бойынша сұрағым бар.')}</div></div>{docs()}</div></section>{review()}'''
def inst():
    it = [o for o in ITEMS if o['inst']]
    return f'''<section class="w" style="padding-top:44px;padding-bottom:44px"><h1>{t('Участки в рассрочку', 'Бөліп төлеуге жер')}</h1><p class="lead">{t('Сейчас рассрочка есть на этих участках. Срок и первый взнос у каждого свои.', 'Қазір мына телімдерді бөліп төлеуге болады. Мерзімі мен алғашқы жарнасы әрқайсысында бөлек.')}</p></section><section class="w" style="padding-bottom:80px"><div class="grid">{''.join(card(o) for o in it)}</div></section>{calc()}'''
def sell():
    P = [('Оцениваем бесплатно', 'Тегін бағалаймыз', 'Называем цену по рынку, без обещаний на пустом месте.', 'Нарыққа сай нақты бағасын айтамыз.'), ('Снимаем и показываем', 'Түсіреміз, көрсетеміз', 'Делаем видео с места и размещаем объявление.', 'Орнынан видео түсіріп, хабарландыру береміз.'), ('Ищем покупателя', 'Сатып алушы іздейміз', 'Предлагаем тем, кто уже ищет землю у нас.', 'Бізден жер іздеп жүргендерге ұсынамыз.'), ('Проводим сделку', 'Мәміле жасаймыз', 'Готовим документы и сопровождаем до конца.', 'Құжат дайындап, соңына дейін бірге боламыз.')]
    return f'''<section class="sec dark"><div class="w two"><div><h1>{t('Продадим ваш участок', 'Жеріңізді сатып береміз')}</h1><p class="lead">{t('Работаем по всему Карасайскому району: Каскелен, Райымбек, Ушконыр, Жандосово, Шамалган, Долан, Кыргауылды и другие сёла.', 'Бүкіл Қарасай ауданында жұмыс істейміз: Қаскелең, Райымбек, Үшқоңыр, Жандосов, Шамалған, Долан, Қырғауылды және басқа ауылдар.')}</p></div>{sellform()}</div></section><section class="sec"><div class="w"><h2 style="margin-bottom:34px">{t('Что мы берём на себя', 'Біз не істейміз')}</h2><ol class="steps">{''.join(f'<li><h3>{t(a, b)}</h3><p>{t(c, d)}</p></li>' for a, b, c, d in P)}</ol></div></section>'''
def cont():
    x, y = xy(76.6209, 43.2079)
    return f'''<section class="sec"><div class="w two"><div><h1>{t('Приезжайте в офис', 'Кеңсеге келіңіз')}</h1><p class="lead">{t('Каскелен, улица Жангозина, 6Б. Пн–Сб с 10:00 до 18:00. Перед приездом позвоните, чтобы вас ждали.', 'Қаскелең, Жанғозин көшесі, 6Б. Дс–Сб 10:00–18:00. Келер алдында қоңырау шалыңыз, күтіп отырамыз.')}</p><ul class="fl"><li>{ic('tel')}<a href="tel:+{ORG['tel']}">{ORG['phone']}</a></li><li>{ic('tel')}<a href="tel:+{ORG['tel2']}">{ORG['phone2']}</a></li><li>{ic('play')}<a href="https://www.instagram.com/{ORG['insta']}/" rel="noopener">Instagram @{ORG['insta']}</a></li></ul>{small(wab('Написать в WhatsApp', 'WhatsApp-қа жазу', 'Здравствуйте! Хочу приехать в офис.', 'Сәлеметсіз бе! Кеңсеге келгім келеді.'), f'<a class="b o" href="{ORG["gis"]}" rel="noopener">{ic("pin")}{t("Открыть в 2ГИС", "2ГИС-те ашу")}</a>')}</div>{mini(x, y, t('Каскелен', 'Қаскелең'), '#0e3b2c', 480)}</div></section>'''

if __name__ == '__main__':
    for d in ('u', 'kz', 'uchastki', 'kak-kupit', 'rassrochka', 'prodat', 'kontakty'): shutil.rmtree(f'{OUT}/{d}', ignore_errors=True)
    for f in ('style.css', 'app.js'): shutil.copy(f'{H}/{f}', f'{OUT}/a/{f}')
    VER = hashlib.md5(open(f'{H}/style.css', 'rb').read() + open(f'{H}/app.js', 'rb').read()).hexdigest()[:8]
    open(f'{OUT}/favicon.svg', 'w').write((LOGO.replace('%s', '0')).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('<circle cx="32" cy="32" r="29"', '<rect width="64" height="64" rx="12" fill="#0e3b2c"/><circle cx="32" cy="32" r="25"', 1).replace('r="27"', 'r="23"'))
    for L in ('ru', 'kk'):
        page('', t('Shanyraq: земельные участки в Каскелене и Карасайском районе', 'Shanyraq: Қаскелең мен Қарасай ауданындағы жер телімдері'), t('Участки на карте: цена, площадь и фото с места. Без посредников, с проверкой документов.', 'Картадағы телімдер: бағасы, ауданы, орнында түсірілген фото. Делдалсыз, құжаты тексерілген.'), home)
        page('uchastki/', t('Участки и дома в Карасайском районе | Shanyraq', 'Қарасай ауданындағы жер мен үйлер | Shanyraq'), t(f'{len(ITEMS)} объектов с фото и ценами: под дом, хозяйство и бизнес.', f'Фотосы мен бағасы бар {len(ITEMS)} нысан: үйге, шаруашылыққа, бизнеске.'), catalog)
        page('kak-kupit/', t('Как купить участок и что проверить | Shanyraq', 'Жерді қалай алады, нені тексереді | Shanyraq'), t('Шаги покупки и список документов.', 'Сатып алу қадамдары мен құжаттар тізімі.'), how)
        page('rassrochka/', t('Участки в рассрочку | Shanyraq', 'Бөліп төлеуге жер | Shanyraq'), t('Участки с рассрочкой и расчёт платежа.', 'Бөліп төлеуге болатын телімдер және төлем есебі.'), inst)
        page('prodat/', t('Продать участок в Карасайском районе | Shanyraq', 'Қарасай ауданында жер сату | Shanyraq'), t('Бесплатная оценка, видео, поиск покупателя и сделка.', 'Тегін бағалау, видео, сатып алушы табу және мәміле.'), sell)
        page('kontakty/', t('Контакты | Shanyraq', 'Байланыс | Shanyraq'), t('Каскелен, улица Жангозина, 6Б.', 'Қаскелең, Жанғозин көшесі, 6Б.'), cont)
        for o in ITEMS: page(f"u/{o['id']}/", f"{title(o)}, {price(o)} | Shanyraq", '. '.join(feats(o)[:3]) or t('Участок в Карасайском районе.', 'Қарасай ауданындағы жер телімі.'), lambda o=o: one(o))
    print('участков', len(ITEMS), 'страниц', sum(len(f) for _, _, f in os.walk(OUT) if 'index.html' in f), [o['id'] for o in ITEMS])
