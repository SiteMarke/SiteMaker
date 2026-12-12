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


def video_frames(data, k=6):
    # Кадры из видео (Reels): k кадров равномерно, без первых/последних секунд
    import subprocess, tempfile, glob
    d = tempfile.mkdtemp(); p = os.path.join(d, 'v.mp4'); open(p, 'wb').write(data)
    try:
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip() or 0)
    except Exception:
        dur = 0
    out = []
    for i in range(k):
        t = dur * (0.08 + 0.84 * i / max(1, k - 1)) if dur else i
        f = os.path.join(d, f'{i}.jpg')
        subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', p, '-frames:v', '1', '-q:v', '3', f, '-y'])
        if os.path.exists(f):
            out.append(Image.open(f).convert('RGB'))
    return out
ok = bad = 0
for slug, posts in DATA.items():
    for code, urls in posts.items():
        dst = os.path.join(ROOT, 'demo', slug, 'g', code)
        if os.path.isdir(dst) and any(f.endswith('.webp') for f in os.listdir(dst)):
            continue
        os.makedirs(dst, exist_ok=True)
        n = 0
        for u in urls[:12]:
            if time.time() - T0 > 50 * 60:
                break
            try:
                r = requests.get(u, headers=UA, timeout=60)
                ct = r.headers.get('content-type', '')
                if r.ok and ct.startswith('video'):
                    ims = video_frames(r.content, 12 if slug.startswith('atlant') else 6)
                elif r.ok and ct.startswith('image'):
                    ims = [Image.open(io.BytesIO(r.content)).convert('RGB')]
                else:
                    print('BAD', slug, code, r.status_code, ct, flush=True); bad += 1; continue
            except Exception as e:
                print('ERR', slug, code, e, flush=True); bad += 1; continue
            for im in ims:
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
