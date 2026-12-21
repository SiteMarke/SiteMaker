# Как ig_embed.py, но параллельно (4 страницы) и с объединением отчёта.
# Фото поста Instagram (все слайды карусели) + подпись через официальную страницу embed — без аккаунта.
# Вход: _tools/ig_embed2.json = {"<папка сайта>": ["CODE", ...]}
# Выход: <папка>/g/<CODE>/<n>.webp (до 1440px), <n>-s.webp (560px), <n>-t.webp (160px)
#        _tools/probe/ig_embed2.json — {"posts": {CODE: {folder, caption, saved, sizes}}} (дописывается)
import asyncio, io, json, os, re, time
from PIL import Image
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = json.load(open(os.path.join(ROOT, '_tools/ig_embed2.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, '_tools/probe'); os.makedirs(OUT, exist_ok=True)
REP = os.path.join(OUT, 'ig_embed2.json')
CDN = re.compile(r'https://[^/]*(cdninstagram\.com|fbcdn\.net)/')
T0 = time.time()


async def post(ctx, folder, code, rep):
    if code in rep and rep[code].get('saved'):
        return
    pg = await ctx.new_page()
    got = {}

    async def on_resp(r):
        try:
            if not CDN.match(r.url) or not r.headers.get('content-type', '').startswith('image'):
                return
            b = await r.body()
            im = Image.open(io.BytesIO(b))
            key = r.url.split('?')[0].rsplit('/', 1)[-1]
            if im.width >= 480 and (key not in got or im.width > got[key][1]):
                got[key] = (b, im.width, im.height, got[key][3] if key in got else len(got))
        except Exception:
            pass
    pg.on('response', lambda r: asyncio.ensure_future(on_resp(r)))
    rec = {'folder': folder}
    try:
        await pg.goto(f'https://www.instagram.com/p/{code}/embed/captioned/', wait_until='load', timeout=60000)
        try:
            await pg.wait_for_load_state('networkidle', timeout=12000)
        except Exception:
            pass
        await pg.wait_for_timeout(2000)
        for _ in range(12):
            nx = pg.locator('button[aria-label="Next"], button[aria-label="Далее"], .coreSpriteRightChevron').first
            if not await nx.count() or not await nx.is_visible():
                break
            await nx.click()
            await pg.wait_for_timeout(1200)
        await pg.wait_for_timeout(1500)
        try:
            rec['caption'] = (await pg.locator('.Caption').first.inner_text(timeout=3000))[:2000]
        except Exception:
            rec['caption'] = ''
        rec['videos'] = await pg.locator('video').count()
    except Exception as e:
        rec['err'] = str(e)[:200]
    await pg.wait_for_timeout(800)
    await pg.close()
    dst = os.path.join(ROOT, folder, 'g', code)
    items = sorted(got.values(), key=lambda x: x[3])[:10]
    if items:
        os.makedirs(dst, exist_ok=True)
    for n, (b, w, h, _) in enumerate(items, 1):
        im = Image.open(io.BytesIO(b)).convert('RGB')
        if im.width > 1440:
            im = im.resize((1440, round(im.height * 1440 / im.width)), Image.LANCZOS)
        im.save(f'{dst}/{n}.webp', 'WEBP', quality=82, method=4)
        for sfx, ww in (('-s', 560), ('-t', 160)):
            im.resize((ww, round(im.height * ww / im.width)), Image.LANCZOS).save(f'{dst}/{n}{sfx}.webp', 'WEBP', quality=76, method=4)
    rec['saved'] = len(items)
    rec['sizes'] = [f'{w}x{h}' for _, w, h, _ in items]
    rep[code] = rec
    print(code, rec.get('saved'), rec.get('err', ''), flush=True)


async def main():
    rep = {}
    if os.path.exists(REP):
        try:
            rep = json.load(open(REP, encoding='utf-8')).get('posts', {})
        except Exception:
            rep = {}
    jobs = [(f, c) for f, codes in DATA.items() if not f.startswith('_') for c in codes]
    sem = asyncio.Semaphore(4)
    async with async_playwright() as p:
        br = await p.chromium.launch()
        ctx = await br.new_context(viewport={'width': 1000, 'height': 1250}, device_scale_factor=2, locale='ru-RU',
                                   user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36')

        async def run(f, c):
            async with sem:
                if time.time() - T0 > 38 * 60:
                    return
                try:
                    await post(ctx, f, c, rep)
                except Exception as e:
                    rep[c] = {'folder': f, 'err': str(e)[:200]}
        await asyncio.gather(*(run(f, c) for f, c in jobs))
        await br.close()
    json.dump({'posts': rep}, open(REP, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)

asyncio.run(main())
