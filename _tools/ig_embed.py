# Скачивает ВСЕ фото поста Instagram (включая карусель) через официальную страницу embed — без аккаунта.
# Видео-слайды пропускаются (кадры из видео на сайты не ставим).
# Вход: _tools/ig_embed.json = {"<папка сайта>": ["CODE", ...], "_handles": ["profile", ...]}
# Выход: <папка>/g/<CODE>/<n>.webp (до 1440px), <n>-s.webp (560px), <n>-t.webp (160px)
#        _tools/probe/ig_embed.json — отчёт: сколько фото, подпись поста, ошибки; био профилей.
import io, json, os, re, time
import requests
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = json.load(open(os.path.join(ROOT, '_tools/ig_embed.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, '_tools/probe'); os.makedirs(OUT, exist_ok=True)
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
      'Accept-Language': 'ru,en;q=0.8'}
IMG_H = dict(UA, Referer='https://www.instagram.com/')


def get(u, h=UA):
    for a in range(4):
        try:
            r = requests.get(u, headers=h, timeout=40)
            if r.status_code == 200:
                return r
            print('  ', r.status_code, u[:90], flush=True)
        except Exception as e:
            print('  err', u[:70], e, flush=True)
        time.sleep(3 + a * 4)
    return None


def norm(s):
    # снимаем экранирование вложенного JSON (contextJSON внутри JSON)
    for _ in range(4):
        s = s.replace('\\\\', '\\').replace('\\/', '/').replace('\\"', '"')
    return re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)), s)


def best(node):
    rs = node.get('display_resources') or []
    if rs:
        return max(rs, key=lambda x: x.get('config_width', 0)).get('src')
    return node.get('display_url')


def parse(html):
    s = norm(html)
    dec = json.JSONDecoder()
    urls, cap, kinds = [], '', []
    i = s.find('"shortcode_media":')
    if i >= 0:
        try:
            m, _ = dec.raw_decode(s, i + len('"shortcode_media":'))
            try:
                cap = m['edge_media_to_caption']['edges'][0]['node']['text']
            except Exception:
                pass
            kids = (m.get('edge_sidecar_to_children') or {}).get('edges') or []
            if kids:
                for e in kids:
                    n = e.get('node', {})
                    kinds.append('v' if n.get('is_video') else 'p')
                    if not n.get('is_video'):
                        urls.append(best(n))
            else:
                kinds.append('v' if m.get('is_video') else 'p')
                if not m.get('is_video'):
                    urls.append(best(m))
        except Exception as e:
            print('  json fail', e, flush=True)
    if not urls and not kinds:
        # запасной путь: srcset первой картинки
        m = re.search(r'class="EmbeddedMediaImage"[^>]*srcset="([^"]+)"', html)
        if m:
            parts = [p.strip().split(' ') for p in m.group(1).replace('&amp;', '&').split(',')]
            parts = [(p[0], int(p[1].rstrip('w')) if len(p) > 1 and p[1].rstrip('w').isdigit() else 0) for p in parts if p and p[0]]
            if parts:
                urls.append(max(parts, key=lambda x: x[1])[0]); kinds.append('p?')
    seen, out = set(), []
    for u in urls:
        if u and u.split('?')[0] not in seen:
            seen.add(u.split('?')[0]); out.append(u)
    return out, cap, kinds, ('shortcode_media' in s)


report = {}
for folder, codes in DATA.items():
    if folder.startswith('_'):
        continue
    for code in codes:
        rec = {'folder': folder}
        report[code] = rec
        r = get(f'https://www.instagram.com/p/{code}/embed/captioned/')
        if not r:
            rec['err'] = 'embed not loaded'; continue
        urls, cap, kinds, has = parse(r.text)
        rec.update(caption=cap[:1500], kinds=''.join(k[0] for k in kinds), found=len(urls), gql=has, html=len(r.text))
        dst = os.path.join(ROOT, folder, 'g', code); os.makedirs(dst, exist_ok=True)
        n = 0
        for u in urls:
            x = get(u, IMG_H)
            if not x or not x.headers.get('content-type', '').startswith('image'):
                continue
            try:
                im = Image.open(io.BytesIO(x.content)).convert('RGB')
            except Exception:
                continue
            n += 1
            rec.setdefault('sizes', []).append(f'{im.width}x{im.height}')
            if im.width > 1440:
                im = im.resize((1440, round(im.height * 1440 / im.width)), Image.LANCZOS)
            im.save(f'{dst}/{n}.webp', 'WEBP', quality=80, method=5)
            for sfx, w in (('-s', 560), ('-t', 160)):
                im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f'{dst}/{n}{sfx}.webp', 'WEBP', quality=76, method=5)
        rec['saved'] = n
        if not n:
            try: os.rmdir(dst)
            except OSError: pass
        print(code, rec.get('kinds'), 'saved', n, flush=True)
        time.sleep(2)

bios = {}
for h in DATA.get('_handles', []):
    r = get(f'https://www.instagram.com/{h}/embed/')
    if not r:
        continue
    s = norm(r.text)
    m = re.search(r'"biography":"(.*?)","', s)
    codes = list(dict.fromkeys(re.findall(r'/(?:p|reel)/([A-Za-z0-9_-]{8,14})/', s)))
    bios[h] = {'bio': m.group(1) if m else '', 'codes': codes[:30]}

json.dump({'posts': report, 'profiles': bios}, open(os.path.join(OUT, 'ig_embed.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('done')
