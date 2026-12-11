# Скачивает фото из постов-каруселей Instagram (до 20 на пост) в папку сайта.
# Запускается в GitHub Actions (workflow ig-gallery). Вход: _tools/ig_gallery.json =
#   [{"slug": "demo/pyatyi-ugol-uralsk", "codes": ["ABC123", ...]}, ...]
# Выход: <slug>/g/<код>/<n>.webp (1080px) и <n>-s.webp (520px), <slug>/g/manifest.json = {код: кол-во}
import io, json, os, re, time, html as H
import requests
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JOBS = json.load(open(os.path.join(ROOT, '_tools/ig_gallery.json'), encoding='utf-8'))
LIMIT = 20
APP = '936619743392459'
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
S = requests.Session()
S.headers.update({'User-Agent': UA, 'Accept-Language': 'ru-RU,ru;q=0.9,en;q=0.8'})


def best(cands):
    if not cands:
        return None
    return max(cands, key=lambda c: c.get('width', 0) * c.get('height', 0))['url']


def from_items(items):
    urls = []
    for it in items:
        if it.get('video_versions'):
            continue
        u = best((it.get('image_versions2') or {}).get('candidates'))
        if u:
            urls.append(u)
    return urls


def via_graphql(code):
    r = S.post('https://www.instagram.com/graphql/query', timeout=30, headers={
        'X-IG-App-ID': APP, 'X-FB-Friendly-Name': 'PolarisPostActionLoadPostQueryQuery',
        'Content-Type': 'application/x-www-form-urlencoded', 'Referer': f'https://www.instagram.com/p/{code}/'},
        data={'variables': json.dumps({'shortcode': code, 'fetch_tagged_user_count': None, 'hoisted_comment_id': None, 'hoisted_reply_id': None}),
              'doc_id': '8845758582119845'})
    j = r.json()
    m = (j.get('data') or {}).get('xdt_shortcode_media')
    if not m:
        raise ValueError('no media ' + str(r.status_code) + ' ' + r.text[:120])
    edges = ((m.get('edge_sidecar_to_children') or {}).get('edges')) or [{'node': m}]
    return [e['node']['display_url'] for e in edges if not e['node'].get('is_video')]


def via_a1(code):
    r = S.get(f'https://www.instagram.com/p/{code}/?__a=1&__d=dis', timeout=30, headers={'X-IG-App-ID': APP})
    j = r.json()
    it = j['items'][0]
    return from_items(it.get('carousel_media') or [it])


def via_embed(code):
    r = S.get(f'https://www.instagram.com/p/{code}/embed/captioned/', timeout=30)
    t = r.text
    urls = []
    m = re.search(r'"contextJSON":"((?:\\.|[^"\\])*)"', t)
    if m:
        ctx = json.loads(json.loads('"' + m.group(1) + '"'))
        media = (ctx.get('context') or {}).get('media') or ctx.get('gql_data', {}).get('shortcode_media') or {}
        edges = ((media.get('edge_sidecar_to_children') or {}).get('edges')) or []
        urls = [e['node']['display_url'] for e in edges if not e['node'].get('is_video')]
        if not urls and media.get('display_url'):
            urls = [media['display_url']]
    if not urls:
        urls = [H.unescape(u) for u in re.findall(r'class="EmbeddedMediaImage"[^>]*src="([^"]+)"', t)]
    if not urls:
        raise ValueError('embed: nothing, len ' + str(len(t)))
    return urls


def get_urls(code):
    errs = []
    for attempt in range(4):
        for fn in (via_graphql, via_a1, via_embed):
            try:
                u = fn(code)
                if u:
                    print(f'  {code}: {fn.__name__} -> {len(u)} фото')
                    return u
            except Exception as e:
                errs.append(f'{fn.__name__}: {str(e)[:90]}')
        time.sleep(5 + attempt * 8)
    print('  FAIL urls', code, ' | '.join(errs[-3:]))
    return []


def save(url, path_big, path_small):
    for attempt in range(3):
        try:
            r = S.get(url, timeout=40)
            if r.ok and r.headers.get('content-type', '').startswith('image'):
                im = Image.open(io.BytesIO(r.content)).convert('RGB')
                if im.width > 1080:
                    im = im.resize((1080, round(im.height * 1080 / im.width)), Image.LANCZOS)
                im.save(path_big, 'WEBP', quality=78, method=6)
                sm = im.resize((520, round(im.height * 520 / im.width)), Image.LANCZOS)
                sm.save(path_small, 'WEBP', quality=74, method=6)
                return True
        except Exception as e:
            print('   img err', e)
        time.sleep(3)
    return False


for job in JOBS:
    base = os.path.join(ROOT, job['slug'], 'g')
    os.makedirs(base, exist_ok=True)
    mpath = os.path.join(base, 'manifest.json')
    man = json.load(open(mpath)) if os.path.exists(mpath) else {}
    for code in job['codes']:
        if man.get(code, 0) > 1:
            continue
        urls = get_urls(code)[:LIMIT]
        if not urls:
            continue
        d = os.path.join(base, code)
        os.makedirs(d, exist_ok=True)
        n = 0
        for u in urls:
            if save(u, os.path.join(d, f'{n + 1}.webp'), os.path.join(d, f'{n + 1}-s.webp')):
                n += 1
            time.sleep(0.8)
        if n:
            man[code] = n
        json.dump(man, open(mpath, 'w'), indent=0)
        time.sleep(2.5)
    print(job['slug'], 'готово:', len(man), 'постов,', sum(man.values()), 'фото')
