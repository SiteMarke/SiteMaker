# Импорт старого сайта клиента (WordPress/Elementor): объекты, фото, логотип, фото команды.
# Вход: _tools/site_import.json = {"slug": "...", "base": "https://...", "list": "/nedvizhimost/", "raw": {"путь": "url"}, "team": {"имя-файла": "url"}}
import io, json, os, re, time, hashlib
import requests
from bs4 import BeautifulSoup
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(ROOT, '_tools/site_import.json'), encoding='utf-8'))
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'Accept-Language': 'ru-RU,ru;q=0.9'}
BASE = CFG['base'].rstrip('/'); SLUG = CFG['slug']
DEMO = os.path.join(ROOT, 'demo', SLUG); os.makedirs(DEMO + '/g', exist_ok=True); os.makedirs(DEMO + '/i', exist_ok=True)
T0 = time.time()
S = requests.Session(); S.headers.update(UA)
def get(u):
    for t in range(4):
        try:
            r = S.get(u, timeout=60)
            if r.ok: time.sleep(CFG.get('delay', 1.5)); return r
            print('HTTP', r.status_code, u)
            time.sleep(40 if r.status_code == 429 else 3)
        except Exception as e:
            print('ERR', u, e); time.sleep(3)
def save_img(data, dst, n):
    im = Image.open(io.BytesIO(data)).convert('RGB')
    if im.width > 1280: im = im.resize((1280, round(im.height * 1280 / im.width)), Image.LANCZOS)
    im.save(f'{dst}/{n}.webp', 'WEBP', quality=80, method=5)
    for sfx, w in (('-s', 600), ('-t', 160)):
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f'{dst}/{n}{sfx}.webp', 'WEBP', quality=76, method=5)
# raw files (logo etc.)
PREV = {}
try:
    for x in json.load(open(os.path.join(ROOT, '_tools/site_import_out.json'), encoding='utf-8')): PREV[x['url']] = x
except Exception: pass
for path, url in CFG.get('raw', {}).items():
    if os.path.exists(os.path.join(ROOT, path)): continue
    r = get(url)
    if r: open(os.path.join(ROOT, path), 'wb').write(r.content); print('raw', path, len(r.content))
for name, url in CFG.get('team', {}).items():
    if os.path.exists(f'{DEMO}/i/{name}.webp'): continue
    r = get(url)
    if r:
        im = Image.open(io.BytesIO(r.content)).convert('RGB'); w = 480
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save(f'{DEMO}/i/{name}.webp', 'WEBP', quality=80)
        print('team', name)
# listing URLs
urls = []
for p in range(1, 8):
    u = BASE + CFG['list'] + ('' if p == 1 else f'page/{p}/')
    r = get(u)
    if not r: break
    soup = BeautifulSoup(r.text, 'html.parser')
    new = []
    for a in soup.select('a[href]'):
        h = a['href'].split('?')[0].split('#')[0]
        if h.startswith(BASE + '/') and re.search(r'/(prodaetsya|sdaetsya|arenda)[^/]*/$', h) and h not in urls and h not in new:
            new.append(h)
    print('page', p, len(new))
    if not new: break
    urls += new
print('total listings', len(urls))
LABELS = ['Количество комнат', 'Общая площадь', 'Площадь', 'Этажность', 'Этаж', 'Всего этажей', 'Материал', 'Год постройки', 'Торг', 'Адрес', 'Район', 'Площадь участка', 'Участок', 'Стоимость', 'Цена', 'Состояние', 'Отопление']
out = []
urls = urls[:CFG.get('max', 40)]
for u in urls:
    if u in PREV and PREV[u].get('n'):
        out.append(PREV[u]); continue
    r = get(u)
    if not r: continue
    soup = BeautifulSoup(r.text, 'html.parser')
    for t in soup(['script', 'style', 'noscript']): t.decompose()
    h1 = soup.find('h1'); title = h1.get_text(' ', strip=True) if h1 else ''
    main = soup.select_one('main') or soup.select_one('.elementor-location-single') or soup.body
    lines = [l.strip() for l in main.get_text('\n').split('\n') if l.strip()]
    params = []
    try: i0 = lines.index(title.split('\n')[0]) if title in lines else 0
    except Exception: i0 = 0
    i = i0
    while i < len(lines) - 1 and i < i0 + 60:
        L = lines[i]
        if any(L.startswith(k) for k in LABELS) and len(L) < 40:
            params.append([L, lines[i + 1]]); i += 2; continue
        i += 1
    ps = [p.get_text('\n', strip=True) for p in main.select('p')]
    desc = max(ps, key=len) if ps else ''
    gal = []
    for a in main.select('a.e-gallery-item, .elementor-gallery__container a, a[href*="/wp-content/uploads/"]'):
        h = a.get('href', '').split('?')[0]
        if re.search(r'\.(jpe?g|png|webp)$', h, re.I) and h not in gal: gal.append(h)
    code = hashlib.md5(u.encode()).hexdigest()[:8]
    dst = f'{DEMO}/g/{code}'; os.makedirs(dst, exist_ok=True); n = 0
    for g in gal[:CFG.get('imgs', 10)]:
        rr = get(g)
        if not rr: continue
        try:
            n += 1; save_img(rr.content, dst, n)
        except Exception as e:
            n -= 1; print('IMG', g, e)
    out.append({'url': u, 'code': code, 'title': title, 'params': params, 'desc': desc[:1500], 'n': n})
    print(code, title[:60], len(params), n, flush=True)
    json.dump(out, open(os.path.join(ROOT, '_tools/site_import_out.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if time.time() - T0 > CFG.get('budget', 1500): print('time budget reached'); break
json.dump(out, open(os.path.join(ROOT, '_tools/site_import_out.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
