# Скачивает фото поста Instagram (включая все слайды карусели) через официальную страницу embed — без аккаунта.
# Страница embed рисуется скриптом, поэтому открываем её в Chromium (Playwright), листаем карусель
# и сохраняем картинки, которые страница сама загрузила с CDN Instagram.
# Вход: _tools/ig_embed.json = {"<папка сайта>": ["CODE", ...], "_handles": ["profile", ...]}
# Выход: <папка>/g/<CODE>/<n>.webp (до 1440px), <n>-s.webp (560px), <n>-t.webp (160px)
#        _tools/probe/ig_embed.json — отчёт (подписи, размеры), _tools/probe/<CODE>.jpg — как выглядела страница.
import asyncio, io, json, os, re
from PIL import Image
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = json.load(open(os.path.join(ROOT, '_tools/ig_embed.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, '_tools/probe'); os.makedirs(OUT, exist_ok=True)
CDN = re.compile(r'https://[^/]*(cdninstagram\.com|fbcdn\.net)/')


async def post(ctx, folder, code, rep):
    pg = await ctx.new_page()
    got = {}  # имя файла на CDN -> (байты, ширина, высота, порядок)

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
        try: await pg.wait_for_load_state('networkidle', timeout=15000)
        except Exception: pass
        await pg.wait_for_timeout(2500)
        await pg.screenshot(path=os.path.join(OUT, code + '.jpg'), type='jpeg', quality=60)
        for _ in range(20):
            nx = pg.locator('button[aria-label="Next"], button[aria-label="Далее"], .coreSpriteRightChevron').first
            if not await nx.count() or not await nx.is_visible():
                break
            await nx.click()
            await pg.wait_for_timeout(1400)
        await pg.wait_for_timeout(2000)
        try:
            rec['caption'] = (await pg.locator('.Caption').first.inner_text(timeout=3000))[:1500]
        except Exception:
            rec['caption'] = ''
        rec['videos'] = await pg.locator('video').count()
    except Exception as e:
        rec['err'] = str(e)[:200]
    await pg.wait_for_timeout(1500)
    await pg.close()
    dst = os.path.join(ROOT, folder, 'g', code)
    items = sorted(got.values(), key=lambda x: x[3])
    if items:
        os.makedirs(dst, exist_ok=True)
    for n, (b, w, h, _) in enumerate(items, 1):
        im = Image.open(io.BytesIO(b)).convert('RGB')
        if im.width > 1440:
            im = im.resize((1440, round(im.height * 1440 / im.width)), Image.LANCZOS)
        im.save(f'{dst}/{n}.webp', 'WEBP', quality=82, method=5)
        for sfx, ww in (('-s', 560), ('-t', 160)):
            im.resize((ww, round(im.height * ww / im.width)), Image.LANCZOS).save(f'{dst}/{n}{sfx}.webp', 'WEBP', quality=76, method=5)
    rec['saved'] = len(items)
    rec['sizes'] = [f'{w}x{h}' for _, w, h, _ in items]
    rep[code] = rec
    print(code, rec.get('saved'), rec.get('sizes'), rec.get('err', ''), flush=True)


async def main():
    rep, prof = {}, {}
    async with async_playwright() as p:
        br = await p.chromium.launch()
        ctx = await br.new_context(viewport={'width': 1100, 'height': 1300}, device_scale_factor=2, locale='ru-RU',
                                   user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36')
        for folder, codes in DATA.items():
            if folder.startswith('_'):
                continue
            for c in codes:
                await post(ctx, folder, c, rep)
        for h in DATA.get('_handles', []):
            pg = await ctx.new_page()
            try:
                await pg.goto(f'https://www.instagram.com/{h}/embed/', wait_until='load', timeout=60000)
                await pg.wait_for_timeout(3000)
                hrefs = await pg.eval_on_selector_all('a[href]', 'els => els.map(e => e.href)')
                prof[h] = {'codes': list(dict.fromkeys(m.group(1) for u in hrefs for m in [re.search(r'/(?:p|reel)/([A-Za-z0-9_-]{8,14})', u)] if m))}
                await pg.screenshot(path=os.path.join(OUT, h + '.jpg'), type='jpeg', quality=60)
            except Exception as e:
                prof[h] = {'err': str(e)[:200]}
            await pg.close()
        await br.close()
    json.dump({'posts': rep, 'profiles': prof}, open(os.path.join(OUT, 'ig_embed.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

asyncio.run(main())
