# Скриншоты работ для портфолио (запускается в GitHub Actions: там есть доступ к фото 2ГИС).
# Вход: _tools/shots.json = [{"slug": "...", "url": "..."}]; выход: img/w/<slug>-m.webp (390×844) и <slug>-d.webp (960×600).
import asyncio, json, os, io
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JOBS = json.load(open(os.path.join(ROOT, '_tools/shots.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, 'img/w')
HIDE = '.fab,.mbar,.wa-fab,.cookie,[class*="toast"]{visibility:hidden!important}'

async def shot(ctx, url, w, h, out, size):
    pg = await ctx.new_page()
    try:
        await pg.goto(url, wait_until='load', timeout=45000)
        try: await pg.wait_for_load_state('networkidle', timeout=12000)
        except Exception: pass
        await pg.add_style_tag(content=HIDE)
        await pg.evaluate("document.querySelectorAll('.rv,.reveal,[data-rv]').forEach(e=>e.classList.add('in','on','vis','show','done'))")
        await pg.wait_for_timeout(2200)
        png = await pg.screenshot(type='png')
        im = Image.open(io.BytesIO(png)).convert('RGB')
        if im.size != size: im = im.resize(size, Image.LANCZOS)
        im.save(out, 'WEBP', quality=72, method=6)
        return True
    except Exception as e:
        print('FAIL', url, e); return False
    finally:
        await pg.close()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        mob = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True, reduced_motion='reduce', locale='ru-RU',
                                  user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
        dsk = await b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=1, reduced_motion='reduce', locale='ru-RU')
        sem = asyncio.Semaphore(6); ok = 0
        async def one(j):
            nonlocal ok
            async with sem:
                a = await shot(mob, j['url'], 390, 844, os.path.join(OUT, j['slug'] + '-m.webp'), (390, 844))
                d = await shot(dsk, j['url'], 1440, 900, os.path.join(OUT, j['slug'] + '-d.webp'), (960, 600))
                ok += a and d; print('ok' if a and d else 'part', j['slug'], flush=True)
        await asyncio.gather(*[one(j) for j in JOBS])
        print('done', ok, '/', len(JOBS))
        await b.close()

asyncio.run(main())
