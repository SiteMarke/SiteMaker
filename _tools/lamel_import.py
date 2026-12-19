# Импорт каталога и фото с lamel-mebel.kz для сайта sitemakerkz.com/lamel-petropavl/
# Запускается GitHub Action (lamel-import.yml). Выход: lamel-petropavl/data/import.json и lamel-petropavl/i/*.webp
import io, json, os, re, time
import requests
from PIL import Image

BASE = 'https://lamel-mebel.kz'
OUT = 'lamel-petropavl'
IMG = os.path.join(OUT, 'i')
os.makedirs(IMG, exist_ok=True)
os.makedirs(os.path.join(OUT, 'data'), exist_ok=True)
S = requests.Session()
S.headers['User-Agent'] = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36'


def get(url, tries=4):
    for a in range(tries):
        try:
            r = S.get(url, timeout=40)
            if r.status_code == 200 and r.content:
                return r
            print('HTTP', r.status_code, url, flush=True)
        except Exception as e:
            print('ERR', url, e, flush=True)
        time.sleep(2 + a * 3)
    return None


def flight(html):
    parts = re.findall(r'self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)', html)
    return ''.join(json.loads(p) for p in parts)


def arr(s, start):
    d, ins, esc = 0, False, False
    for i in range(start, len(s)):
        c = s[i]
        if ins:
            if esc:
                esc = False
            elif c == '\\':
                esc = True
            elif c == '"':
                ins = False
            continue
        if c == '"':
            ins = True
        elif c in '[{':
            d += 1
        elif c in ']}':
            d -= 1
            if d == 0:
                return s[start:i + 1]


def save(content, name, alpha=False, big=1200, small=600):
    im = Image.open(io.BytesIO(content))
    if alpha:
        im = im.convert('RGBA')
    else:
        if im.mode in ('RGBA', 'LA', 'P'):
            im = im.convert('RGBA')
            bg = Image.new('RGBA', im.size, (255, 255, 255, 255))
            bg.alpha_composite(im)
            im = bg
        im = im.convert('RGB')
    if im.width > big:
        im = im.resize((big, round(im.height * big / im.width)), Image.LANCZOS)
    im.save(os.path.join(IMG, name + '.webp'), 'WEBP', quality=82, method=6)
    if small:
        w = min(small, im.width)
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(os.path.join(IMG, name + '-s.webp'), 'WEBP', quality=78, method=6)
    return im.size


html = get(BASE + '/').text
F = flight(html)
cats = []
for m in re.finditer(r'"category":"([^"]+)","items":\[', F):
    a = arr(F, m.end() - 1)
    try:
        items = json.loads(a)
    except Exception as e:
        print('parse fail', m.group(1), e)
        continue
    prods = []
    for it in items:
        at = it.get('attributes', {})
        imgs = []
        for im in (at.get('Image') or {}).get('data') or []:
            ia = im.get('attributes', {})
            imgs.append({'url': ia.get('url'), 'alt': ia.get('alternativeText'), 'w': ia.get('width'), 'h': ia.get('height')})
        prods.append({'id': it.get('id'), 'title': at.get('Title'), 'desc': at.get('Description'), 'price': at.get('Price'),
                      'sale': at.get('salePrice'), 'new': at.get('New'), 'materials': at.get('Materials'),
                      'features': at.get('features'), 'sizes': at.get('sizes'), 'weight': at.get('Weight'), 'imgs': imgs})
    cats.append({'name': m.group(1), 'items': prods})
print('categories', [(c['name'], len(c['items'])) for c in cats], flush=True)

ok = 0
for c in cats:
    for p in c['items']:
        files = []
        for k, im in enumerate(p['imgs']):
            name = f"p{p['id']}-{k}"
            if os.path.exists(os.path.join(IMG, name + '.webp')):
                files.append(name)
                continue
            r = get(BASE + '/crm' + im['url'])
            if not r:
                continue
            try:
                save(r.content, name)
                files.append(name)
                ok += 1
            except Exception as e:
                print('bad image', name, e, flush=True)
            time.sleep(0.6)
        p['files'] = files
print('product images saved', ok, flush=True)

extra = {'logo': ('/images/logo.png', True), 'banner': ('/about/banner.png', False), 'adv': ('/about/advantage.png', False)}
for i in range(1, 6):
    extra[f'w{i}'] = (f'/about/{i}.png', False)
for i in range(1, 14):
    extra[f'c{i}'] = (f'/about/logos/{i}.png', True)
done = {}
for name, (path, alpha) in extra.items():
    r = get(BASE + path)
    if r:
        try:
            done[name] = save(r.content, name, alpha=alpha, small=0 if name.startswith('c') or name == 'logo' else 600)
        except Exception as e:
            print('bad', name, e)
    time.sleep(0.6)
print('extra saved', len(done), flush=True)

json.dump({'source': BASE, 'categories': cats, 'extra': {k: list(v) for k, v in done.items()}},
          open(os.path.join(OUT, 'data', 'import.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('done', flush=True)
