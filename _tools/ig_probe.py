# Без аккаунта: лента профиля (embed) -> лист с обложками и кодами; подписи постов (embed/captioned).
# Вход: _tools/ig_probe.json = {"handles": [...], "codes": [...]}
# Выход: _tools/probe/<handle>.jpg, _tools/probe/<handle>.json, _tools/probe/caps.json
import io, json, os, re, time, html, urllib.parse
import requests
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(ROOT, '_tools/ig_probe.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, '_tools/probe'); os.makedirs(OUT, exist_ok=True)
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'Accept-Language': 'ru,en;q=0.8'}
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: F = ImageFont.load_default()

def get(u, **kw):
    for a in range(3):
        try:
            r = requests.get(u, headers=UA, timeout=30, **kw)
            if r.status_code == 200: return r
            print('  ', r.status_code, u[:80])
        except Exception as e: print('  err', u[:60], e)
        time.sleep(2 + a * 3)
    return None

def img(code):
    ig = f'https://www.instagram.com/p/{code}/media/?size=m'
    for u in (f'https://wsrv.nl/?url={urllib.parse.quote(ig, safe="")}&w=360&output=jpg&q=80', ig):
        r = get(u)
        if r and r.headers.get('content-type', '').startswith('image'):
            try: return Image.open(io.BytesIO(r.content)).convert('RGB')
            except Exception: pass
    return None

for h in D.get('handles', []):
    r = get(f'https://www.instagram.com/{h}/embed/')
    txt = r.text if r else ''
    codes = []
    for c in re.findall(r'/(?:p|reel)/([A-Za-z0-9_-]{8,14})/', txt):
        if c not in codes: codes.append(c)
    bio = ''
    m = re.search(r'"biography":"(.*?)","', txt)
    if m: bio = m.group(1)
    fol = re.findall(r'([\d.,]+[KMkм]?)\s*(?:followers|подписчик)', txt)
    json.dump({'codes': codes[:15], 'len': len(txt), 'fol': fol[:2], 'bio': bio[:300]}, open(f'{OUT}/{h}.json', 'w'), ensure_ascii=False)
    print(h, len(txt), codes[:15])
    tiles = []
    for c in codes[:12]:
        im = img(c)
        if im: tiles.append((c, im))
    if tiles:
        tw, th = 240, 320
        sh = Image.new('RGB', (4 * tw, ((len(tiles) + 3) // 4) * (th + 26)), 'white'); d = ImageDraw.Draw(sh)
        for i, (c, im) in enumerate(tiles):
            t = im.copy(); t.thumbnail((tw - 4, th)); x = (i % 4) * tw; y = (i // 4) * (th + 26)
            sh.paste(t, (x + 2, y + 24)); d.text((x + 3, y + 1), f'{i+1} {c}', fill='black', font=F)
        sh.save(f'{OUT}/{h}.jpg', quality=72)

caps = {}
cp = os.path.join(OUT, 'caps.json')
if os.path.exists(cp): caps = json.load(open(cp, encoding='utf-8'))
for c in D.get('codes', []):
    if c in caps: continue
    r = get(f'https://www.instagram.com/p/{c}/embed/captioned/')
    t = r.text if r else ''
    m = re.search(r'<div class="Caption">(.*?)<div class="CaptionComments">', t, re.S)
    cap = ''
    if m:
        cap = re.sub(r'<br\s*/?>', '\n', m.group(1)); cap = re.sub(r'<[^>]+>', ' ', cap); cap = html.unescape(re.sub(r'[ \t]+', ' ', cap)).strip()
        cap = re.sub(r'^\S+\s*', '', cap, count=1) if cap else cap  # убрать имя автора в начале
    caps[c] = cap
    print(c, len(t), cap[:80].replace('\n', ' '))
json.dump(caps, open(cp, 'w'), ensure_ascii=False, indent=0)
