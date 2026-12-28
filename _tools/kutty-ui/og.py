import asyncio,io,sys
from playwright.async_api import async_playwright
from PIL import Image
import glob,os
async def main():
    os.makedirs('../../kutty-ui/og',exist_ok=True); tot=0
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':1200,'height':630})
        for f in sorted(glob.glob('ogh/*.html')):
            await pg.goto('file://'+os.path.abspath(f)); await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(60)
            im=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); o='../../kutty-ui/og/'+os.path.basename(f)[:-5]+'.jpg'; im.save(o,quality=76,optimize=True,progressive=True); tot+=os.path.getsize(o)
        # общая картинка: первый экран сайта
        for l,u in (('og',''),('og-ru','ru/')):
            c=await b.new_context(viewport={'width':1200,'height':630}); q=await c.new_page(); await q.goto('http://127.0.0.1:8096/'+u); await q.add_style_tag(content='.hdr .wrap{height:110px!important}.hdr .mark{width:96px!important;height:54.6px!important}.hdr .word{width:176px!important;height:39.3px!important}.hdr .logo{gap:16px!important}.hdr .logo i{font-size:15px!important;margin-top:7px!important}.hdr .nav,.hdr .ha,.sl,.sr2,.find,.picks{display:none!important}.hero{min-height:630px!important;height:630px}.ht{padding-top:128px!important}.ht h1{font-size:72px!important}.ht p{display:none}:root{--u:.88px!important}.row{padding-top:4px!important;padding-bottom:72px!important}.row::after{height:72px!important}.beam{animation:none!important;transform:scaleX(-1)}'); await q.wait_for_timeout(3200)
            im=Image.open(io.BytesIO(await q.screenshot())).convert('RGB'); im.save(f'../../kutty-ui/og/{l}.jpg',quality=80,optimize=True,progressive=True); await c.close()
        await b.close(); print(tot//1024,'KB')
asyncio.run(main())
