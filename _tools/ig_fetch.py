# Скачивает фото по прямым ссылкам CDN Instagram (собраны в браузере) в галереи демо-сайтов.
# Вход: _tools/ig_urls.json = {"slug": {"CODE": ["url1", "url2", ...]}}
# Выход: demo/<slug>/g/<CODE>/<n>.webp (до 1080px), <n>-s.webp (560px), <n>-t.webp (160px)
import io, json, os, sys, time
import requests
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = json.load(open(os.path.join(ROOT, '_tools/ig_urls.json'), encoding='utf-8'))
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
      'Referer': 'https://www.instagram.com/'}
T0 = time.time()
ok = bad = 0
for slug, posts in DATA.items():
    for code, urls in posts.items():
        dst = os.path.join(ROOT, 'demo', slug, 'g', code)
        if os.path.isdir(dst) and any(f.endswith('.webp') for f in os.listdir(dst)):
            continue
        os.makedirs(dst, exist_ok=True)
        n = 0
        for u in urls[:10]:
            if time.time() - T0 > 25 * 60:
                break
            try:
                r = requests.get(u, headers=UA, timeout=30)
                if not (r.ok and r.headers.get('content-type', '').startswith('image')):
                    print('BAD', slug, code, r.status_code, r.headers.get('content-type'), flush=True); bad += 1; continue
                im = Image.open(io.BytesIO(r.content)).convert('RGB')
            except Exception as e:
                print('ERR', slug, code, e, flush=True); bad += 1; continue
            n += 1; ok += 1
            if im.width > 1080:
                im = im.resize((1080, round(im.height * 1080 / im.width)), Image.LANCZOS)
            im.save(f'{dst}/{n}.webp', 'WEBP', quality=78, method=5)
            for sfx, w in (('-s', 560), ('-t', 160)):
                im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(f'{dst}/{n}{sfx}.webp', 'WEBP', quality=74, method=5)
        if not n:
            os.rmdir(dst)
        print(slug, code, n, flush=True)
print('OK', ok, 'BAD', bad, flush=True)
