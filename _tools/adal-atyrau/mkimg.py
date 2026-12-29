# значки сайта и картинки для ссылок. Нужны Playwright и собранный сайт в out/ на 127.0.0.1:8096
import sys, json, os, io
from playwright.sync_api import sync_playwright
from PIL import Image
B='http://127.0.0.1:8096/'; OUT=(sys.argv[1].rstrip('/')+'/') if len(sys.argv)>1 else 'static/'  # в репозитории: python3 mkimg.py ../../adal-atyrau
M='<path d="M7.500 41.500 24 6.500l16.500 35" fill="none" stroke="%s" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><path d="M13.500 31.500c3.700-4.700 6.800-4.700 10.500 0s6.800 4.700 10.500 0" fill="none" stroke="#FFCB47" stroke-width="6" stroke-linecap="round"/>'
def icon(r,pad): 
    k=(64-2*pad)/48; return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="{r}" fill="#0C7C8C"/><g transform="translate({pad} {pad-0.5}) scale({k})">{M%"#fff"}</g></svg>'
open(OUT+'favicon.svg','w').write(icon(15,9))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=b.new_context(viewport={'width':1200,'height':630}); pg=c.new_page()
    for n,s,r,pad in (('icon-192.png',192,15,9),('icon-512.png',512,15,9),('apple-touch-icon.png',180,0,10),('icon-mask.png',512,0,15)):
        pg.set_viewport_size({'width':s,'height':s}); pg.set_content(f'<style>*{{margin:0}}svg{{display:block;width:{s}px;height:{s}px}}</style>'+icon(r,pad)); pg.screenshot(path=OUT+n,omit_background=True)
    pg.set_viewport_size({'width':96,'height':96}); pg.set_content(f'<style>*{{margin:0}}svg{{display:block;width:96px;height:96px}}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">{(M%"#fff").replace("#FFCB47","#fff")}</svg>'); pg.screenshot(path=OUT+'badge.png',omit_background=True)
    pg.set_viewport_size({'width':1200,'height':630}); pg.goto(B); pg.wait_for_timeout(500)
    pg.add_style_tag(content='.hd,.tb,.ct small,.het p,.het .ftb,body>footer,main>section:not(.he){display:none!important}.he{height:630px!important;min-height:0!important}.het{padding:60px 0 0!important;max-width:none!important}.het h1{font-size:104px!important}.w{padding:0 56px!important}.ct{font-size:44px!important;bottom:34px!important}.ct.eu{left:56px!important}.ct.as{right:56px!important}.ogx{position:absolute;left:56px;top:298px;font:500 31px/1.35 Rubik;color:#0E2A30}.ogx b{display:block;font-weight:700}')
    pg.evaluate("document.querySelector('.he').insertAdjacentHTML('beforeend','<div class=ogx><b>Центр недвижимости, Атырау</b>пр. Сатпаева, 32</div>')"); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/og.png'); Image.open('/tmp/og.png').convert('RGB').save(OUT+'og.jpg',quality=86,optimize=True)
    os.makedirs(OUT+'og',exist_ok=True)
    for o in json.load(open('server/adal-seed.json' if os.path.exists('server/adal-seed.json') else '../../server/adal-seed.json'))['ob']:
        pg.goto(f'{B}o/{o["id"]}/'); pg.wait_for_timeout(500); t=pg.inner_text('.obm h1'); pr=pg.inner_text('.obp .pr'); pl=pg.inner_text('.obm>.pc').split(',')[0:3]; ph=[x['b'] for x in o['ph'][:4]]
        f=f'{o["area"]} м², {o["floor"]}/{o["floors"]} этаж'
        pg.set_content(f'''<base href="{B}"><link rel="stylesheet" href="{pg.evaluate("document.querySelector('link[rel=stylesheet]').getAttribute('href')").replace('../../','')}"><style>body{{width:1200px;height:630px;display:grid;grid-template-columns:352px 218px 1fr;gap:10px;background:#DCEEEE;overflow:hidden}}img{{width:100%;height:100%;object-fit:cover}}.k{{display:grid;grid-template-rows:310px 310px;gap:10px}}.i{{padding:52px 40px 0 34px;position:relative}}h1{{font-size:52px;line-height:1.04}}p{{font:500 31px/1.4 Rubik;margin-top:18px}}.pr{{font:800 46px/1.1 Rubik;margin-top:26px;letter-spacing:-.02em}}.lg{{position:absolute;left:34px;bottom:44px}}</style><img src="{ph[0]}"><div class="k"><img src="{ph[1]}"><img src="{ph[2]}"></div><div class="i"><h1>{t}</h1><p>{f}<br>{", ".join(x.strip() for x in pl)}</p><div class="pr">{"" if "запрос" in pr else pr}</div><span class="lg"><svg class="mk" viewBox="0 0 48 48">{M%"#0C7C8C"}</svg><b>Адал<small>центр недвижимости</small></b></span></div>'''); pg.wait_for_timeout(900); pg.screenshot(path='/tmp/o.png'); Image.open('/tmp/o.png').convert('RGB').save(f'{OUT}og/{o["id"]}.jpg',quality=84,optimize=True)
    b.close()
for f in ('icon-192.png','icon-512.png','icon-mask.png','apple-touch-icon.png','badge.png'):
    im=Image.open(OUT+f); (im if f=='badge.png' else im.convert('RGBA').quantize(64)).save(OUT+f,optimize=True); print(f,os.path.getsize(OUT+f))
