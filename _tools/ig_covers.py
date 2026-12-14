# Скачивает обложки постов Instagram (первое фото) по коду поста — без подмены чужими фото.
# Вход: _tools/ig_covers.json = {"slug": ["CODE", ...]}
# Выход: demo/<slug>/i/<CODE>.webp (до 1200px) и <CODE>-s.webp (600px). Неудачные коды просто пропускаются.
import io, json, os, time, urllib.parse
import requests
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = json.load(open(os.path.join(ROOT, '_tools/ig_covers.json'), encoding='utf-8'))
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'}


def fetch(code):
    if '|' in code:
        url = code.split('|', 1)[1]
        for attempt in range(4):
            try:
                r = requests.get(url, headers=UA, timeout=40)
                if r.ok and r.headers.get('content-type', '').startswith('image'):
                    im = Image.open(io.BytesIO(r.content)).convert('RGB')
                    if im.width >= 200:
                        return im
            except Exception as e:
                print('  err', url[:60], e)
            time.sleep(3)
        return None
    ig = f'https://www.instagram.com/p/{code}/media/?size=l'
    srcs = [f'https://wsrv.nl/?url={urllib.parse.quote(ig, safe="")}&w=1200&output=jpg&q=88', ig,
            f'https://images.weserv.nl/?url={urllib.parse.quote(ig, safe="")}&w=1200&output=jpg&q=88']
    for attempt in range(5):
        for u in srcs:
            try:
                r = requests.get(u, headers=UA, timeout=40, allow_redirects=True)
                if r.ok and r.headers.get('content-type', '').startswith('image'):
                    im = Image.open(io.BytesIO(r.content)).convert('RGB')
                    if im.width >= 200:
                        return im
            except Exception as e:
                print('  err', code, u[:40], e)
        time.sleep(3 + attempt * 5)
    return None


for slug, codes in DATA.items():
    out = os.path.join(ROOT, 'demo', slug, 'i')
    os.makedirs(out, exist_ok=True)
    n = 0
    for c in codes:
        name = c.split('|', 1)[0]
        big = os.path.join(out, name + '.webp')
        if os.path.exists(big):
            continue
        im = fetch(c)
        if im is None:
            print('FAIL', slug, name, flush=True)
            continue
        if im.width > 1200:
            im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
        im.save(big, 'WEBP', quality=80, method=6)
        im.resize((600, round(im.height * 600 / im.width)), Image.LANCZOS).save(os.path.join(out, name + '-s.webp'), 'WEBP', quality=78, method=6)
        n += 1
        time.sleep(1.2)
    print(slug, 'saved', n, 'of', len(codes), flush=True)
