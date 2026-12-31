# -*- coding: utf-8 -*-
"""Сборка демо-сайтов для агентств недвижимости (движок assets/r2 + блоки assets/r2/x.js).
Спецификация одного демо — словарь, см. README.md и example/spec.py."""
import json, os, re, shutil, time
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SITE = 'https://sitemakerkz.com'
VER = int(time.time())
NOW = int(time.time() * 1000)
M = 1000000

# город: рус, каз, «в …», «…да», координаты, адрес в 2ГИС, районы, цена м² (тыс. ₸, для примеров карточек)
CITY = dict(
    astana=("Астана", "Астана", "Астане", "Астанада", [51.1282, 71.4306], "astana", ["Есильский", "Алматинский", "Сарыаркинский", "Нура"], 520),
    almaty=("Алматы", "Алматы", "Алматы", "Алматыда", [43.2389, 76.8897], "almaty", ["Бостандыкский", "Ауэзовский", "Алмалинский", "Медеуский"], 620),
    shymkent=("Шымкент", "Шымкент", "Шымкенте", "Шымкентте", [42.3417, 69.5901], "shymkent", ["Абайский", "Аль-Фарабийский", "Каратауский"], 380),
    aktobe=("Актобе", "Ақтөбе", "Актобе", "Ақтөбеде", [50.2839, 57.167], "aktobe", ["Центр", "Батыс-2", "11-й микрорайон"], 340),
    petropavlovsk=("Петропавловск", "Петропавл", "Петропавловске", "Петропавлда", [54.8667, 69.15], "petropavlovsk", ["Центр", "19-й микрорайон", "Береке"], 330),
    karaganda=("Караганда", "Қарағанды", "Караганде", "Қарағандыда", [49.8047, 73.1094], "karaganda", ["Казыбек би", "Юго-Восток", "Майкудук"], 350),
    pavlodar=("Павлодар", "Павлодар", "Павлодаре", "Павлодарда", [52.2871, 76.9674], "pavlodar", ["Центр", "Усольский", "Химгородки"], 340),
    ekibastuz=("Экибастуз", "Екібастұз", "Экибастузе", "Екібастұзда", [51.7237, 75.3229], "ekibastuz", ["Центр"], 260),
    kokshetau=("Кокшетау", "Көкшетау", "Кокшетау", "Көкшетауда", [53.2836, 69.3783], "kokshetau", ["Центр", "Юбилейный", "Васильковский"], 340),
    oskemen=("Усть-Каменогорск", "Өскемен", "Усть-Каменогорске", "Өскеменде", [49.9483, 82.6275], "ust-kamenogorsk", ["Центр", "Ульбинский"], 400),
    semey=("Семей", "Семей", "Семее", "Семейде", [50.4111, 80.2275], "semey", ["Центр", "Левый берег"], 330),
    kostanay=("Костанай", "Қостанай", "Костанае", "Қостанайда", [53.2144, 63.6246], "kostanay", ["Центр", "Аэропорт", "КСК"], 380),
    uralsk=("Уральск", "Орал", "Уральске", "Оралда", [51.2333, 51.3667], "uralsk", ["Центр", "Зачаганск"], 330),
    rudny=("Рудный", "Рудный", "Рудном", "Рудныйда", [52.9729, 63.1168], "kostanay", ["Центр"], 260),
    atyrau=("Атырау", "Атырау", "Атырау", "Атырауда", [47.1068, 51.9034], "atyrau", ["Центр"], 430),
    aktau=("Актау", "Ақтау", "Актау", "Ақтауда", [43.6481, 51.1722], "aktau", ["Центр"], 420),
    taraz=("Тараз", "Тараз", "Таразе", "Таразда", [42.9, 71.3667], "taraz", ["Центр", "Астана"], 300),
    turkestan=("Туркестан", "Түркістан", "Туркестане", "Түркістанда", [43.2973, 68.2518], "turkestan", ["Центр"], 330),
    taldykorgan=("Талдыкорган", "Талдықорған", "Талдыкоргане", "Талдықорғанда", [45.0178, 78.3804], "almaty", ["Центр", "Каратал", "Болашак"], 380),
    konaev=("Конаев", "Қонаев", "Конаеве", "Қонаевта", [43.8686, 77.0622], "almaty", ["3-й микрорайон", "Центр"], 420),
    kaskelen=("Каскелен", "Қаскелең", "Каскелене", "Қаскелеңде", [43.199, 76.624], "almaty", ["Центр"], 330),
    kyzylorda=("Кызылорда", "Қызылорда", "Кызылорде", "Қызылордада", [44.8488, 65.4823], "kyzylorda", ["Центр"], 310),
)
SERIF = {'Playfair Display': 600, 'Prata': 400, 'Cormorant Garamond': 600, 'Noto Serif Display': 500}
DARK = ('#18191C', '#1D1D20', '#1E1F22')      # почти чёрные основные цвета: в тёмной теме осветляются иначе


# ---------- мелочи ----------
def t(ru, kz): return dict(ru=ru, kz=kz)
def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, k): return '#%02X%02X%02X' % tuple(max(0, min(255, round(x + (y - x) * k))) for x, y in zip(rgb(a), rgb(b)))
def ftel(d): d = re.sub(r'\D', '', d); return f"+7 {d[1:4]} {d[4:7]} {d[7:9]} {d[9:11]}"
def kz_hours(h): return h.replace("Пн–Пт", "Дс–Жм").replace("Пн–Сб", "Дс–Сб").replace('Ежедневно', 'Күн сайын').replace('Круглосуточно', 'Тәулік бойы').replace('с 10:00', '10:00-ден').replace('по записи', 'жазылу бойынша')


def ig_ts(code):
    """Дата публикации по коду поста Instagram (мс)."""
    a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'; n = 0
    for ch in code: n = n * 64 + a.index(ch)
    return (n >> 23) + 1314220021721


# ---------- объекты ----------
def flat(r, a, f, fs, **k): return dict(kind='flat', rooms=r, area=a, floor=f, floors=fs, **k)
def F(code, r, a, f, fs, price=None, ph=None, **k):
    """Квартира из Instagram: код поста, комнаты, площадь, этаж, этажность, цена, фото."""
    return dict(flat(r, a, f, fs, **({'price': price} if price else {}), **k), code=code, ph=ph)
def HS(code, r, a, land, price=None, ph=None, **k):
    """Дом из Instagram."""
    return dict(kind='house', rooms=r, area=a, land=land, **({'price': price} if price else {}), **k, code=code, ph=ph)


STD = [flat(2, 58, 4, 9), flat(1, 41, 6, 12), flat(3, 84, 3, 9), flat(3, 92, 11, 16, year=2026),
       dict(kind='house', rooms=5, area=150, land=8), dict(kind='commercial', area=110)]


def sample(city, i, o, kz):
    c = CITY[city]; it = dict(sample=1, district=c[6][i % len(c[6])], **o)
    if 'price' not in it: it['price'] = round(it['area'] * c[7] * 1000 * (.75 if it['kind'] == 'house' else 1) / 5e5) * 500000
    ru = {'flat': f"{it.get('rooms')}-комнатная квартира", 'house': 'дом', 'commercial': 'помещение', 'land': 'участок'}[it['kind']]
    k = {'flat': f"{it.get('rooms')} бөлмелі пәтер", 'house': 'үй', 'commercial': 'орын', 'land': 'жер телімі'}[it['kind']]
    it['title'] = ('Үлгі: ' + k) if kz else ('Пример: ' + ru)
    it['descr'] = 'Бұл карточка үлгісі. Фото, баға, қабат пен сипаттаманы кабинетте өзіңіз қосасыз.' if kz else 'Это пример карточки: так будет выглядеть ваш объект. Фото, цену, этаж и описание вы добавите сами в кабинете.'
    return it


# ---------- кнопки и готовые блоки главной ----------
def B(ru, kz, h=None, i=None, **k):
    d = dict(t=t(ru, kz))
    if h: d['h'] = h
    if i: d['i'] = i
    d.update(k); return d
def WA(ru, kz, txt='Здравствуйте! Пишу с сайта.', tk='Сәлеметсіз бе! Сайттан жазып отырмын.'): return B(ru, kz, i='wa', wa=t(txt, tk))
def wl(ru, kz): return dict(wa=t(ru, kz))


SEE = B('Смотреть квартиры', 'Пәтерлерді көру', '#/search', 'search')
SELL = B('Продать квартиру', 'Пәтер сату', '#/sell', 'tag')
SELLS = B('Продать', 'Сату', '#/sell', 'tag')
CALC = B('Рассчитать платёж', 'Төлемді есептеу', '#/ipoteka', 'pct')
CALCS = B('Расчёт', 'Есептеу', '#/ipoteka', 'pct')
APPLY = B('Оставить заявку', 'Өтінім қалдыру', '#/', 'doc', go='xapply')
LEAD = B('Оставить заявку', 'Өтінім қалдыру', '#/', 'doc', go='xlead')
IG = t('Объекты из вашего Instagram', 'Instagram-дағы нысандарыңыз')
NOWT = t('Сейчас в продаже', 'Қазір сатылымда')
NOTE = ('note', dict(p=t('Ниже примеры карточек. Здесь будут ваши объекты: фото, цена, этаж и кнопка WhatsApp.', 'Төменде карточка үлгілері. Мұнда сіздің нысандарыңыз тұрады: фото, баға, қабат және WhatsApp батырмасы.')))
SAMPLE = ('feed', dict(t=t('Каталог объектов', 'Нысандар каталогы'), p=t('Так будут выглядеть ваши квартиры и дома', 'Пәтерлеріңіз бен үйлеріңіз осылай көрінеді'), s='duo', n=4))
END = [('faq', {}), ('cont', {})]


def steps(tt, p, *s): return ('steps', dict(t=tt, p=p, s=[[t(a, b), t(c, d)] for a, b, c, d in s]))
def svc(tt, p, *s, **k): return ('svc', dict(t=tt, p=p, s=[[i, t(a, b), t(c, d), h] for i, a, b, c, d, h in s], **k))
def split(tt, p, img=None, **k): return ('split', dict(t=tt, p=p, **({'img': img} if img else {}), **k))
def rate(ru, kz): return ('rate', dict(p=t(ru, kz)))
def lead(tt, p, tabs=('buy', 'sell'), li=None):
    d = dict(t=tt, p=p, tabs=list(tabs))
    if li: d['li'] = [t(a, b) for a, b in li]
    return ('lead', d)


SELLSTEPS = steps(t('Как проходит продажа', 'Сату қалай өтеді'), t('Вы знаете, на каком этапе сделка', 'Мәміле қай кезеңде екенін білесіз'),
    ('Оценка', 'Бағалау', 'Смотрим квартиру и называем реальную цену', 'Пәтерді көріп, нақты бағасын айтамыз'),
    ('Съёмка и реклама', 'Түсіру және жарнама', 'Фото, видео и объявление на площадках', 'Фото, видео және хабарландыру'),
    ('Показы', 'Көрсету', 'Договариваемся с покупателями и показываем', 'Сатып алушылармен келісіп, көрсетеміз'),
    ('Сделка', 'Мәміле', 'Проверяем документы и сопровождаем до расчёта', 'Құжаттарды тексеріп, есеп айырысқанша бірге жүреміз'))
FIRST = steps(t('Первая покупка по шагам', 'Алғашқы сатып алу қадамдары'), t('Что будет на каждом этапе, простыми словами', 'Әр кезеңде не болады, қарапайым тілмен'),
    ('Бюджет', 'Бюджет', 'Считаем, какая квартира вам по силам и какой будет платёж', 'Қандай пәтерге шамаңыз жететінін және төлемді есептейміз'),
    ('Просмотры', 'Көру', 'Выбираем 3–4 варианта и смотрим вместе', '3–4 нұсқаны таңдап, бірге көреміз'),
    ('Проверка', 'Тексеру', 'Собственники, обременения, документы', 'Иелері, ауыртпалықтар, құжаттар'),
    ('Ключи', 'Кілт', 'Договор, расчёт, регистрация и передача', 'Шарт, есеп айырысу, тіркеу және тапсыру'))
MORTFAQ = dict(q2=t('Одобрят ли ипотеку, если банк уже отказал?', 'Банк бас тартқан болса, ипотека мақұлдана ма?'), a2=t('Зависит от причины отказа. Разберём доход и кредитную историю и скажем, что можно сделать.', 'Бас тарту себебіне байланысты. Табысыңыз бен несие тарихыңызды қарап, не істеуге болатынын айтамыз.'),
    q3=t('Какие документы нужны?', 'Қандай құжаттар керек?'), a3=t('Удостоверение, подтверждение дохода, выписка по пенсионным отчислениям и документы на жильё. Точный список зависит от банка, пришлём его в WhatsApp.', 'Жеке куәлік, табысты растайтын құжат, зейнетақы аударымдары үзіндісі және тұрғын үй құжаттары. Нақты тізім банкке байланысты, WhatsApp-қа жібереміз.'),
    q4=t('Сколько времени занимает оформление?', 'Рәсімдеу қанша уақыт алады?'), a4=t('Зависит от банка и готовности документов. После консультации назовём срок по вашему случаю.', 'Банкке және құжаттардың дайындығына байланысты. Кеңестен кейін сіздің жағдайыңыз бойынша мерзімін айтамыз.'))
REFAQ = dict(q2=t('Можно купить квартиру в ипотеку?', 'Пәтерді ипотекаға алуға бола ма?'), a2=t('Да. Посчитайте платёж в калькуляторе и оставьте заявку: подскажем, с чего начать и какие документы нужны.', 'Иә. Калькулятормен төлемді есептеп, өтінім қалдырыңыз: неден бастау керегін және қандай құжаттар қажет екенін айтамыз.'),
    q3=t('Как посмотреть квартиру?', 'Пәтерді қалай көруге болады?'), a3=t('Откройте объект и нажмите «Записаться на показ» или напишите в WhatsApp. Согласуем время с собственником.', 'Нысанды ашып, «Көруге жазылу» батырмасын басыңыз немесе WhatsApp-қа жазыңыз. Уақытын иесімен келісеміз.'),
    q4=t('Проверяете ли вы документы?', 'Құжаттарды тексересіздер ме?'), a4=t('Да. Перед сделкой смотрим собственников, обременения и историю квартиры.', 'Иә. Мәміле алдында иелерін, ауыртпалықтарды және пәтер тарихын қараймыз.'))
COST = dict(q1=t('Сколько стоят ваши услуги?', 'Қызметтеріңіз қанша тұрады?'), a1=t('Зависит от задачи. Условия называем заранее, до начала работы.', 'Міндетке байланысты. Шарттарды жұмыс басталғанға дейін алдын ала айтамыз.'))
ROLE_KZ = {'Риелтор': 'Риелтор', 'Специалист': 'Маман', 'Менеджер': 'Менеджер', 'Брокер': 'Брокер', 'Руководитель': 'Басшы', 'Специалист по ипотеке': 'Ипотека маманы', 'Специалист по недвижимости': 'Жылжымайтын мүлік маманы'}


# ---------- фото ----------
def _save(im, dst, name, big, q):
    if im.width > big: im = im.resize((big, round(im.height * big / im.width)), Image.LANCZOS)
    im.save(f'{dst}/{name}.webp', 'WEBP', quality=q, method=6)
    s = im.resize((560, round(im.height * 560 / im.width)), Image.LANCZOS) if im.width > 560 else im
    s.save(f'{dst}/{name}-s.webp', 'WEBP', quality=72, method=6)
def _open(p): return Image.open(p).convert('RGB')
def _cut(im, b): w, h = im.size; return im.crop((round(b[0] * w), round(b[1] * h), round(b[2] * w), round(b[3] * h)))


def photos(work, slug, v, dst):
    """work/orig/<slug>/<имя>.webp|jpg — исходники; crop — какие кадры взять и как обрезать; work/g/<slug>/<CODE>/<n>.webp — слайды каруселей."""
    def src(n):
        for e in ('webp', 'jpg', 'jpeg', 'png'):
            p = f'{work}/orig/{slug}/{n}.{e}'
            if os.path.exists(p): return p
    for n, b in (v.get('crop') or {}).items():
        p = src(n)
        if not p: print('  нет исходника', slug, n); continue
        _save(_cut(_open(p), b), dst, n, 1080, 76)
    if v.get('hero_crop'):
        n, b = v['hero_crop']; im = _cut(_open(src(n)), b)
        if im.width > 1400: im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
        im.save(f'{dst}/hero.webp', 'WEBP', quality=78, method=6)
    for o in v.get('items') or []:
        for n in o.get('ph') or []:
            m = re.match(r'^(.+)-(\d+)$', n)
            if m and not os.path.exists(f'{dst}/{n}.webp'):
                p = f'{work}/g/{slug}/{m[1]}/{m[2]}.webp'
                if os.path.exists(p): _save(_open(p), dst, n, 1080, 74)
                else: print('  нет слайда', slug, n)


# ---------- сборка ----------
def build(slug, v, work, root=ROOT):
    c = CITY[v['city']]; ru, kz, inru, inkz = c[:4]; d = f'{root}/demo/{slug}'
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d + '/i'); photos(work, slug, v, d + '/i')
    team = [dict(id=f't{i}', name=n, role=r, role_kz=ROLE_KZ.get(r, r), phone=ftel(v['tel']), wa=v['wa']) for i, (n, r) in enumerate(v.get('team') or [])]
    hide = not team
    if hide: team = [dict(id='office', name=v['name'], role='Отдел продаж', role_kz='Сату бөлімі', phone=ftel(v['tel']), wa=v['wa'])]
    by = {m['name']: m['id'] for m in team}; dl = v.get('deflang')
    src = v['items'] if 'items' in v else [sample(v['city'], i, o, dl == 'kz') for i, o in enumerate(STD)]
    items = []
    for i, o in enumerate(src):
        o = dict(o); code = o.pop('code', None); ph = o.pop('ph', None); ag = o.pop('ag', None); cty = o.pop('cty', v['city'])
        it = dict(id=i + 1, status='active', deal=o.pop('deal', 'sale'), city=cty, **{k: x for k, x in o.items() if x is not None})
        if code:
            it['created'] = ig_ts(code)
            if not (ph and ph[0] != code and ph[0].startswith(code + '-')): it['video'] = f'https://www.instagram.com/reel/{code}/'   # у каруселей видео нет
        else: it['created'] = NOW - i * 5 * 3600 * 1000
        if it['deal'] == 'rent': it['rent_period'] = 'month'
        pics = [dict(b=f'i/{n}.webp', t=f'i/{n}-s.webp') for n in ph or [] if os.path.exists(f'{d}/i/{n}.webp') or print('  нет фото', slug, n)]
        it.update(agent=by.get(ag) or team[i % len(team)]['id'], views=0, photos=pics, bargain=it.get('bargain', False), mortgage=it.get('mortgage', False)); items.append(it)
    cs = v.get('cities') or [v['city']]; T = dict(ru={}, kz={}); adk = v.get('addr_kz', v['addr'])
    base = dict(zero=t('1 минута', '1 минут'), zero_s=t('чтобы оставить заявку', 'өтінім қалдыруға'), district=t('Район', 'Аудан'), c_district=t('Район', 'Аудан'), f_addr=t('Район, дом', 'Аудан, үй'),
        dist_t=t('Районы города', 'Қала аудандары'), dist_p=t('Выберите район', 'Ауданды таңдаңыз'), new_t=t('Объекты агентства', 'Агенттік нысандары'), new_p=t('Каталог', 'Каталог'), price_req=t('Цена по запросу', 'Бағасы сұраныс бойынша'),
        agency=t(ru if len(ru) > 10 else 'недвижимость · ' + ru, 'жылжымайтын мүлік' if len(kz) > 8 else 'жылжымайтын мүлік · ' + kz),
        cities=t(ru if len(cs) == 1 else f'{len(cs)} ' + ('города' if len(cs) < 5 else 'городов'), kz if len(cs) == 1 else f'{len(cs)} қала'), st3=t('оценок в 2ГИС', '2ГИС-тегі баға'), st3_b=t(str(v['n']), str(v['n'])),
        why_t=t(v['name'], v['name']), why_p=v['T']['hero_p'], f_about=v['T']['hero_p'], sell_l1=t('Объявление на сайте и в Instagram', 'Сайттағы және Instagram-дағы хабарландыру'),
        s_mort_p=t('Подберём банк и программу, соберём документы', 'Банк пен бағдарламаны таңдап, құжаттарды жинаймыз'), q5=t('Как с вами связаться?', 'Сізбен қалай байланысуға болады?'),
        a5=t(f"Напишите в WhatsApp или позвоните: {ftel(v['tel'])}. Адрес: {v['addr']}.", f"WhatsApp-қа жазыңыз немесе қоңырау шалыңыз: {ftel(v['tel'])}. Мекенжайы: {adk}."))
    base.update(COST); base.update(MORTFAQ if v.get('broker') else REFAQ); base.update(v['T'])
    for k, x in base.items(): T['ru'][k] = x['ru']; T['kz'][k] = x['kz']
    off = [dict(city=ru, city_kz=kz, address=v['addr'], address_kz=adk, map_q=f"{ru}, {v['addr']}", g=c[5])]
    off += [dict(city=CITY[x][0], city_kz=CITY[x][1], address=a, address_kz=a, map_q=f'{CITY[x][0]}, {a}', g=CITY[x][5]) for x, a in v.get('offices') or []]
    what = v.get('what') or ('ипотека и недвижимость' if v.get('broker') else 'недвижимость')
    mt = f"{v['name']}: {what} в {inru}"; md = v['T']['hero_p']['ru']
    if dl == 'kz': mt = f"{v['name']}: {T['kz']['agency'].replace(' · ', ', ')}"; md = v['T']['hero_p']['kz']   # превью ссылки на языке сайта
    x = dict(hero=v['hero'], home=[[k, o] for k, o in v['home']])
    if v.get('skin'): x['y'] = 1                                       # новые экраны и блоки: assets/r2/y.js, y.css
    for k in ('broker', 'rent'):
        if v.get(k): x[k] = 1
    cfg = dict(slug=slug, name=v['name'], mono=v['mono'], demo=1, city=v.get('main_city', v['city']), cities={k: dict(ru=CITY[k][0], kz=CITY[k][1], in_ru='в ' + CITY[k][2], in_kz=CITY[k][3], c=CITY[k][4], g=CITY[k][5]) for k in cs},
        phone=ftel(v['tel']), wa=v['wa'], hours=v['hours'], hours_kz=kz_hours(v['hours']), insta=v.get('insta', ''), insta2='', gis=v['gis'], rating=v['rating'], reviews_n=v['n'], offices=off, team=team, reviews=[],
        meta_t=mt, meta_d=md, t=T, hide_pledge=1, x=x)
    if hide: cfg['hide_team'] = 1
    if not v.get('broker') and not v.get('mband'): cfg['hide_mband'] = 1

    # ---- страница
    pr = v['pr']; pt = v.get('pt', pr); hf = v['font']; uno = hf == 'Unbounded'; tt = open(HERE + '/tpl/index.html', encoding='utf-8').read(); url = f'{SITE}/demo/{slug}/'
    tt = re.sub(r'<title>.*?</title>', f'<title>{mt}</title>', tt)
    for k in ('name="description"', 'property="og:description"'): tt = re.sub(r'(<meta %s content=")[^"]*' % k, lambda z: z[1] + md.replace('"', '&quot;'), tt)
    tt = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda z: z[1] + mt, tt).replace('content="noindex"', 'content="noindex, nofollow"')
    tt = re.sub(r'<meta property="og:(image|url)[^>]*>\n?', '', tt)
    tt = tt.replace('<meta property="og:title"', f'<meta property="og:url" content="{url}">\n<meta property="og:image" content="{url}og.jpg?v={VER}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:title"', 1)
    mono = v['mono']; tt = tt.replace('content="#5B2333"', f'content="{pr}"').replace('%235B2333', '%23' + pr[1:]).replace("fill='white'%3EК%3C", f"fill='white'%3E{mono[0]}%3C")
    hw = SERIF.get(hf, v.get('hw') or (700 if uno else 800)); hs = '-.01em' if hf in SERIF else '-.035em' if uno else '-.02em'; back = 'Georgia,serif' if hf in SERIF else 'Inter,system-ui,sans-serif'
    own_kz = hf in ('Onest', 'Noto Serif Display', 'Geologica', 'Oswald')
    css = (f":root{{--pr:{pr};--pr-d:{mix(pr, '#000000', .28)};--pr-l:{v.get('prl') or mix(pr, '#FFFFFF', .9)};--pr-t:{pt};--acc:{v['acc']};--acct:{v.get('acct', '#14171B')};--em:{v.get('em', v['acc'])};--hf:'{hf}',{back};--hw:{hw};--hs:{hs}}}"
        + f"[data-theme=dark]{{--pr:{'#4A4D55' if pr in DARK else mix(pr, '#FFFFFF', .5)};--pr-d:{mix(pr, '#000000', .45)};--pr-l:#1B1F25;--pr-t:{mix(pt, '#FFFFFF', .5)}}}"
        + (f"html:lang(kk){{--hf:'{hf}',{back};--hw:{hw};--hs:{hs}}}" if own_kz else '')
        + ("html:lang(kk){--hfk:'Unbounded',Manrope,sans-serif}.xh h1{font-size:46px}@media (max-width:860px){.xh h1{font-size:27px!important;line-height:1.14}.xsh h2,.xsplit h2{font-size:20px!important}}" if uno else '')
        + (".xh h1,.x-edit h1{letter-spacing:-.01em}@media (max-width:860px){.xh h1{font-size:40px!important;line-height:1}}.x-edit h1{font-size:68px}.xsh h2,.xsplit h2,.xlt h2{font-size:38px!important}@media (max-width:860px){.xsh h2,.xsplit h2,.xlt h2{font-size:30px!important}}" if hf == 'Cormorant Garamond' else '')
        + ".ci:has(a[href=\"https://instagram.com/\"]),.ftr a[href=\"https://instagram.com/\"]{display:none}.mb-g>*,.why>*,.sell>*{min-width:0}.mband .btn,.sell .btn{white-space:normal}" + v.get('css', ''))
    tt = re.sub(r'<style>:root\{.*?</style>', lambda z: f'<link rel="stylesheet" href="/assets/r2/x.css?v={VER}">\n<style>{css}</style>', tt, flags=re.S)
    tt = re.sub(r'<script src="/assets/r2/app\.js\?v=\d+"></script>', f'<script src="/assets/r2/x.js?v={VER}"></script>\n<script src="/assets/r2/app.js?v={VER}"></script>', tt)
    if v.get('skin'):
        tt = tt.replace(f'<script src="/assets/r2/x.js?v={VER}"></script>', f'<script src="/assets/r2/y.js?v={VER}"></script>\n<script src="/assets/r2/x.js?v={VER}"></script>').replace(f'x.css?v={VER}">', f'x.css?v={VER}">\n<link rel="stylesheet" href="/assets/r2/y.css?v={VER}">', 1)
        tt = tt.replace('<html lang="ru"', f'<html class="y y-{v["skin"]}" lang="ru"', 1)
    if dl: tt = tt.replace('<script>try{document', "<script>(()=>{const g=Storage.prototype.getItem;Storage.prototype.getItem=function(k){const v=g.call(this,k);return k==='r2_lang'&&v==null?'\"kz\"':v}})()</script>\n<script>try{document", 1).replace('lang="ru">', 'lang="kk">', 1)
    data = json.dumps(dict(cfg=cfg, items=items, sold=[]), ensure_ascii=False).replace('</', '<\\/')
    tt = re.sub(r'window\.R2=\{.*?\}\s*;?\s*</script>', lambda z: 'window.R2=' + data + ';</script>', tt, flags=re.S)
    own = 'kerege' in (slug + v['name']).lower()      # у самой компании Kerege это не след шаблона
    assert f'x.js?v={VER}' in tt and (own or 'Кереге' not in tt and 'kerege' not in tt) and '5B2333' not in tt, 'остались следы шаблона: ' + slug
    for i in set(re.findall(r'"(i/[^"]+\.webp)"', data)):
        if not os.path.exists(f'{d}/{i}'): print('  НЕТ КАРТИНКИ', slug, i)
    used = set(re.findall(r'i/([^"]+\.webp)', data))
    for f in os.listdir(d + '/i'):
        if f not in used: os.remove(f'{d}/i/{f}')
    open(d + '/index.html', 'w', encoding='utf-8').write(tt); shutil.copy(HERE + '/tpl/admin.html', d + '/admin.html')
    kb = sum(os.path.getsize(f'{d}/i/{f}') for f in os.listdir(d + '/i')) // 1024
    return dict(slug=slug, items=len(items), with_photo=sum(1 for i in items if i['photos']), kb=kb)
