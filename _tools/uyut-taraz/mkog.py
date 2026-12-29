# картинки для ссылок в WhatsApp и соцсетях: python3 mkog.py (нужна собранная папка out и сервер на 8091)
import asyncio,json,os,io
from playwright.async_api import async_playwright
from PIL import Image
B='http://127.0.0.1:8091/out/'; ST='static' if os.path.isdir('static') else '../../uyut-taraz'; os.makedirs(ST+'/og',exist_ok=True); S=json.load(open('seed.json'))
CSS="""<style>.og{position:fixed;inset:0;display:grid;grid-template-columns:690px 1fr;background:#fff;color:#111C2E;font-family:Com}.og>img{width:100%;height:630px;object-fit:cover}.og .t{position:relative;padding:58px 44px 0 48px;display:grid;align-content:start;gap:16px}
.og b.p{font-size:60px;font-weight:700;letter-spacing:-.02em;line-height:1.05;white-space:nowrap}.og h1{font-size:36px;line-height:1.2;font-weight:600;letter-spacing:0}.og p{font-size:30px;line-height:1.3;color:#5C6879}.og .l{position:absolute;left:48px;bottom:46px;display:flex;align-items:center;gap:18px;color:#004AAD;font-size:34px;font-weight:700;letter-spacing:.22em}.og .l svg{width:98px;height:57px}.og .l small{display:block;font-size:18px;font-weight:400;letter-spacing:0;color:#5C6879;margin-top:4px}
.og.og0 h1{font-size:56px;font-weight:700;line-height:1.08;letter-spacing:-.02em}</style>"""
LOGO='<div class="l"><svg><use href="#logo"/></svg><span>УЮТ<small>агентство недвижимости</small></span></div>'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=await b.new_context(viewport={'width':1200,'height':630},device_scale_factor=1); pg=await c.new_page()
        async def snap(path):
            await pg.wait_for_function("document.querySelector('.og img').complete&&document.querySelector('.og img').naturalWidth>0"); await pg.wait_for_timeout(300); im=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); q=88
            while True:
                im.save(path,quality=q,optimize=True,progressive=True)
                if os.path.getsize(path)<230000 or q<60: break
                q-=5
            print(path,os.path.getsize(path)//1024,'КБ')
        await pg.goto(B+'izbrannoe/'); await pg.wait_for_timeout(600); await pg.evaluate("window.__s=document.body.querySelector('svg').outerHTML")
        L=[o for o in S['items'] if len(o.get('photos') or [])]; star=sorted([o for o in L if o['kind']=='flat'],key=lambda o:-(o.get('price') or 0))[0]
        put=lambda cls,o,t: pg.evaluate("([css,cls,src,t])=>{document.body.innerHTML=__s+css+`<div class=\"og ${cls}\"><img src=\"${document.documentElement.dataset.base+src}\"><div class=\"t\">${t}</div></div>`}",[CSS,cls,o['photos'][0]['b'],t])
        await put('og0',star,'<h1>Недвижимость в Таразе</h1><p>Квартиры, дома и участки с фото и ценой</p>'+LOGO); await snap(ST+'/og.jpg')
        for o in L: # цена, что это и где: так же, как на карточке сайта
            await pg.goto(B+f"o/{o['id']}/"); await pg.wait_for_timeout(300); h=await pg.evaluate("[document.querySelector('.op b').textContent,document.querySelector('.ol h1').textContent,document.querySelector('.oa').textContent,(window.__s=document.body.querySelector('svg').outerHTML)&&'']")
            await put('',o,f'<b class="p">{h[0]}</b><h1>{h[1]}</h1><p>{h[2]}</p>'+LOGO); await snap(f"{ST}/og/{o['id']}.jpg")
        await b.close()
asyncio.run(main())
