# значки сайта и картинки для ссылок. Нужны Playwright и собранный сайт на 127.0.0.1:8096
# здесь: python3 mkimg.py; в репозитории: python3 mkimg.py ../../uyut-uralsk
import sys, json, os
from playwright.sync_api import sync_playwright
from PIL import Image
B='http://127.0.0.1:8096/'; OUT=(sys.argv[1].rstrip('/')+'/') if len(sys.argv)>1 else 'static/'
ROOF='M184 134 251 200V141H314V263L366 316 301 381 184 265 67 381 1 316Z'; PIN='M282 119c-13-25-38-50-38-79a38 38 0 1 1 76 0c0 29-25 54-38 79Zm0-61a17 17 0 1 0 0-35 17 17 0 0 0 0 35Z'
def mark(roof,pin): return f'<path fill="{roof}" d="{ROOF}"/><path fill="{pin}" fill-rule="evenodd" d="{PIN}"/>'
def icon(r,w):  # r скругление угла, w доля знака в значке
    k=512*w/384; x=(512-368*k)/2; y=(512-384*k)/2-6
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="{r}" fill="#10263C"/><g transform="translate({x:.1f} {y:.1f}) scale({k:.4f})">{mark("#fff","#8FBCE0")}</g></svg>'
open(OUT+'favicon.svg','w').write(icon(96,.68))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=b.new_context(viewport={'width':1200,'height':630}); c.route('**/*',lambda r: r.continue_() if '127.0.0.1' in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort()); pg=c.new_page()
    for n,s,r,w in (('icon-192.png',192,96,.66),('icon-512.png',512,96,.66),('apple-touch-icon.png',180,0,.62),('icon-mask.png',512,0,.5)):
        pg.set_viewport_size({'width':s,'height':s}); pg.set_content(f'<style>*{{margin:0}}svg{{display:block;width:{s}px;height:{s}px}}</style>'+icon(r,w)); pg.screenshot(path=OUT+n,omit_background=True)
    pg.set_viewport_size({'width':96,'height':96}); pg.set_content(f'<style>*{{margin:0}}svg{{display:block;width:96px;height:96px}}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -12 408 408">{mark("#fff","#fff")}</svg>'); pg.screenshot(path=OUT+'badge.png',omit_background=True)
    pg.set_viewport_size({'width':1200,'height':630}); pg.goto(B); pg.wait_for_timeout(400); css=pg.evaluate("document.querySelector('link[rel=stylesheet]').getAttribute('href')"); O=json.load(open('server/uyut-uralsk-seed.json' if os.path.exists('server/uyut-uralsk-seed.json') else '../../server/uyut-uralsk-seed.json'))['ob']; os.makedirs(OUT+'og',exist_ok=True)
    L='<svg viewBox="0 0 368 384">'+mark('#2F6FAE','#5DAFD6')+'</svg>'; base=f'<base href="{B}"><link rel="stylesheet" href="{css}">'
    def shoot(html,out): pg.set_content(html); pg.wait_for_timeout(450); pg.screenshot(path='/tmp/o.png'); Image.open('/tmp/o.png').convert('RGB').save(OUT+out,quality=84,optimize=True)
    T=[o for o in O if o.get('top') and o['ph']][:3]
    shoot(base+f'''<style>body{{display:block;min-height:0;width:1200px;height:630px;overflow:hidden;background:#fff}}.p{{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;height:404px}}.p img{{width:100%;height:404px;object-fit:cover;object-position:50% 72%}}.t{{display:flex;align-items:center;justify-content:space-between;height:226px;padding:0 54px}}h1{{font-size:56px}}p{{font:400 27px/1.4 Go;color:#53616E;margin-top:10px}}.g{{display:flex;gap:16px;align-items:center;font:600 40px/1 Se;letter-spacing:.05em}}.g svg{{width:70px;height:73px}}.g small{{display:block;font:400 19px/1.1 Go;margin-top:6px;color:#53616E;letter-spacing:0}}</style><div class="p">{"".join(f'<img src="{o["ph"][0]["b"]}">' for o in T)}</div><div class="t"><div><h1>Квартиры и дома в Уральске</h1><p>Продажа, аренда, юридическое сопровождение</p></div><div class="g">{L}<span>УЮТ<small>агентство недвижимости</small></span></div></div>''','og.jpg')
    for o in O:
        pg.goto(f'{B}o/{o["id"]}/'); pg.wait_for_timeout(200); t=pg.inner_text('.obm h1'); pr=pg.inner_text('.obp .pr').strip(); pl=pg.inner_text('.obm>.pc'); ph=[x['b'] for x in o['ph'][:3]]; k=len(ph)
        f=[f'{str(o["area"]).replace(".",",")} м²'] if o.get('area') else []
        if o.get('floor'): f.append(f'{o["floor"]}/{o["floors"]} этаж')
        rest=''.join(f'<img src="{x}">' for x in ph[1:])
        shoot(base+f'''<style>body{{display:grid;min-height:0;width:1200px;height:630px;grid-template-columns:{"440px 218px 1fr" if k>1 else "480px 1fr" if k else "1fr"};gap:4px;background:#fff;overflow:hidden;font-size:17px}}img{{width:100%;height:100%;object-fit:cover}}.k{{display:grid;grid-template-rows:{"313px 313px" if k>2 else "630px"};gap:4px}}.i{{padding:50px 34px 0 34px;position:relative}}h1{{font-size:43px;line-height:1.12;text-wrap:balance}}p{{font:400 27px/1.42 Go;margin-top:16px;color:#53616E}}.q{{font:600 46px/1.1 Se;margin-top:24px}}.g{{position:absolute;left:34px;bottom:44px;display:flex;gap:14px;align-items:center;font:600 34px/1 Se;letter-spacing:.05em}}.g svg{{width:56px;height:58px}}.g small{{display:block;font:400 18px/1.1 Go;margin-top:5px;color:#53616E;letter-spacing:0}}</style>{f'<img src="{ph[0]}">' if k else ''}{f'<div class="k">{rest}</div>' if k>1 else ''}<div class="i"><h1>{t}</h1><p>{", ".join(f)}<br>{pl}</p><div class="q">{pr}</div><span class="g">{L}<span>УЮТ<small>агентство недвижимости</small></span></span></div>''',f'og/{o["id"]}.jpg')
    b.close()
for f in ('icon-192.png','icon-512.png','icon-mask.png','apple-touch-icon.png','badge.png'):
    Image.open(OUT+f).save(OUT+f,optimize=True); print(f,os.path.getsize(OUT+f))
