# картинки для ссылок в WhatsApp и соцсетях: python3 mkog.py (нужна собранная папка out и сервер на 8091)
import asyncio,json,os,io
from playwright.async_api import async_playwright
from PIL import Image
B='http://127.0.0.1:8091/out/'; ST='static' if os.path.isdir('static') else '../../uyut-taraz'; os.makedirs(ST+'/og',exist_ok=True); S=json.load(open('seed.json'))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=await b.new_context(viewport={'width':1200,'height':630},device_scale_factor=1); pg=await c.new_page()
        async def snap(path):
            im=Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); q=88
            while True:
                im.save(path,quality=q,optimize=True,progressive=True)
                if os.path.getsize(path)<230000 or q<60: break
                q-=5
            print(path,os.path.getsize(path)//1024,'КБ')
        await pg.goto(B); await pg.wait_for_timeout(900)
        await pg.add_style_tag(content=""".hd,.fw,.sec,.ft,.tb,.lift,.cap,.ttl p{display:none!important}.scene{--dh:372px!important;--fl:78px!important;height:630px}.sc-top{padding:44px 0 0!important;width:1090px!important;align-items:center!important}.ttl h1{font-size:86px!important}.tr{padding:0 55px!important;justify-content:space-between!important;gap:0!important;min-width:1200px!important}.track{margin-top:34px!important}.ogl{display:grid;justify-items:end;gap:6px;color:var(--enl);text-align:right}.ogl svg{width:118px;height:69px}.ogl b{font-size:22px;line-height:1.15;color:var(--ink);font-weight:700}""")
        await pg.evaluate("""()=>{const t=document.querySelector('.sc-top');const d=document.createElement('div');d.className='ogl';d.innerHTML='<svg><use href="#logo"/></svg><b>Квартиры и дома<br>в Таразе</b>';t.append(d);document.querySelectorAll('.dr')[2].classList.add('open')}"""); await pg.wait_for_timeout(1500); await snap(ST+'/og.jpg')
        await pg.goto(B+'izbrannoe/'); await pg.wait_for_timeout(500)
        for o in S['items']:
            await pg.evaluate("""(o)=>{const P=(n)=>n+(n%10==1&&n!=11?' комната':n%10>1&&n%10<5&&(n<10||n>20)?' комнаты':' комнат'),F=[o.area&&String(o.area).replace('.',',')+' м²',o.land&&(o.land>=100?String(o.land/100).replace('.',',')+' га':'участок '+o.land+' соток'),o.floor&&(o.floor+(o.floors?'/'+o.floors:'')+' этаж')].filter(Boolean).join(', '),m=/^(\\d+) мкр (.+)/.exec(o.district||''),T=o.title||(o.rooms?o.rooms+'-комнатная квартира':'Квартира'),A=m?'':[o.district,o.address].filter(Boolean).join(', ')||'Тараз';
              document.body.innerHTML=document.body.querySelector('svg').outerHTML+`<style>.og{position:fixed;inset:0;display:grid;grid-template-columns:560px 1fr;background:var(--wall);font-family:Com;color:var(--ink)}.og .f{position:relative;margin:34px 0 0 44px;padding:16px 16px 0;background:linear-gradient(90deg,#4f3625,#8a6546 4%,#6f4e34 50%,#7d5a3d 96%,#4a3222);box-shadow:0 18px 40px -14px #000a;z-index:1}.og .f img{width:100%;height:100%;object-fit:cover}.og .f::after{content:'';position:absolute;inset:16px 16px 0;box-shadow:inset 0 14px 22px -12px #000a,inset 12px 0 20px -12px #000b}.og .w0{position:absolute;left:0;right:0;bottom:0;height:62px;background:linear-gradient(var(--floor2) 3px,var(--floor) 0)}.og .p0{position:absolute;left:0;right:0;bottom:62px;height:182px;background:linear-gradient(var(--pline) 7px,var(--paint) 0)}.og .t{position:relative;padding:44px 40px 0 54px;display:grid;align-content:start;gap:16px}.og h1{font-size:${T.length>30?50:60}px;line-height:1.02}.og .s{font-size:33px;line-height:1.25;color:var(--mut)}.og .en i{font-size:48px}.og .r{display:flex;align-items:center;gap:20px;font-size:38px;font-weight:700;line-height:1.1}.og .en{padding:13px 20px 11px;border-radius:9px}.og .l{position:absolute;left:54px;bottom:122px;display:flex;align-items:center;gap:18px;color:#fff;font-size:36px;font-weight:700;letter-spacing:.28em}.og .l svg{width:104px;height:61px}</style><div class="og"><i class="p0"></i><i class="w0"></i><div class="f" style="height:534px"><img src="${document.documentElement.dataset.base+o.photos[0].b}"></div><div class="t"><h1>${T}</h1>${F?`<p class="s">${F}</p>`:''}<p class="r">${m?`<b class="en"><i>${m[1]}</i></b><span>мкр ${m[2]}</span>`:A}</p><p class="l"><svg><use href="#logo"/></svg>УЮТ</p></div></div>`}""",o)
            await pg.wait_for_function("document.querySelector('.og img').complete&&document.querySelector('.og img').naturalWidth>0"); await pg.wait_for_timeout(250); await snap(f"{ST}/og/{o['id']}.jpg")
        await b.close()
asyncio.run(main())
