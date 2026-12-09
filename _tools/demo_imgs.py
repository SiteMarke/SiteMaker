# Сохраняет фото из Instagram прямо в папку демо-сайта, чтобы они не пропадали
# (wsrv.nl/Instagram иногда не отдают картинки). Запускается в GitHub Actions.
# Вход: _tools/demo_imgs.json = ["slug", ...] — папка demo/<slug> или <slug> в корне (полные сайты)
# Для каждого demo/<slug>/index.html: находит ссылки wsrv.nl на фото Instagram, скачивает их
# в demo/<slug>/i/<код>.webp (1200px) и <код>-s.webp (600px) и меняет ссылки на свои файлы.
import io, json, os, re, time, urllib.parse
import requests
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SLUGS = json.load(open(os.path.join(ROOT, '_tools/demo_imgs.json'), encoding='utf-8'))
RX = re.compile(r'https://wsrv\.nl/\?url=https%3A%2F%2Fwww\.instagram\.com%2Fp%2F([A-Za-z0-9_-]+)%2Fmedia%2F%3Fsize%3Dl((?:&amp;|&)[^"\'()\s<>]*)?')
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'}


def fetch(code):
    ig = f'https://www.instagram.com/p/{code}/media/?size=l'
    srcs = [f'https://wsrv.nl/?url={urllib.parse.quote(ig, safe="")}&w=1200&output=jpg&q=88', ig,
            f'https://images.weserv.nl/?url={urllib.parse.quote(ig, safe="")}&w=1200&output=jpg&q=88']
    for attempt in range(7):
        for u in srcs:
            try:
                r = requests.get(u, headers=UA, timeout=40, allow_redirects=True)
                if r.ok and r.headers.get('content-type', '').startswith('image'):
                    im = Image.open(io.BytesIO(r.content)).convert('RGB')
                    if im.width >= 200:
                        return im
            except Exception as e:
                print('  err', code, u[:40], e)
        time.sleep(4 + attempt * 6)
    return None


def width_of(q):
    m = re.search(r'(?:^|&amp;|&)w=(\d+)', q or '')
    return int(m.group(1)) if m else 1200


for slug in SLUGS:
    base = os.path.join(ROOT, slug) if os.path.exists(os.path.join(ROOT, slug, 'index.html')) else os.path.join(ROOT, 'demo', slug)
    page = os.path.join(base, 'index.html')
    if not os.path.exists(page):
        print('NO PAGE', slug); continue
    html = open(page, encoding='utf-8').read()
    codes = list(dict.fromkeys(m.group(1) for m in RX.finditer(html)))
    out = os.path.join(base, 'i')
    os.makedirs(out, exist_ok=True)
    ok = []
    for c in codes:
        big = os.path.join(out, c + '.webp')
        if not os.path.exists(big):
            im = fetch(c)
            if im is None:
                print('FAIL', slug, c); continue
            if im.width > 1200:
                im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
            im.save(big, 'WEBP', quality=80, method=6)
            sm = im.resize((600, round(im.height * 600 / im.width)), Image.LANCZOS)
            sm.save(os.path.join(out, c + '-s.webp'), 'WEBP', quality=78, method=6)
            time.sleep(1.5)
        ok.append(c)
    if not ok:
        print('NOTHING SAVED', slug); continue
    alt = {c: (c if c in ok else ok[i % len(ok)]) for i, c in enumerate(codes)}

    def rep(m):
        c = alt[m.group(1)]
        before = html[max(0, m.start() - 40):m.start()]
        if 'og:image' in before:
            return 'https://sitemakerkz.com/' + os.path.relpath(base, ROOT).replace(os.sep, '/') + f'/i/{c}.webp'
        return f'i/{c}-s.webp' if width_of(m.group(2)) <= 640 else f'i/{c}.webp'

    html = RX.sub(rep, html)
    open(page, 'w', encoding='utf-8').write(html)
    print(slug, 'saved', len(ok), 'of', len(codes))
