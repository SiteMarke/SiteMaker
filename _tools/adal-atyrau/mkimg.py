# значки сайта и картинки для ссылок. Нужны Node, Playwright, Pillow и собранный сайт на 127.0.0.1:8096 (test/srv.sh)
import sys, json, os, subprocess
from playwright.sync_api import sync_playwright
from PIL import Image
B='http://127.0.0.1:8096/'; ONLY='--team' in sys.argv; AR=[a for a in sys.argv[1:] if a!='--team']; OUT=(AR[0].rstrip('/')+'/') if AR else 'static/'  # в репозитории: python3 mkimg.py ../../adal-atyrau, с --team только картинки сотрудников
os.chdir(os.path.dirname(os.path.abspath(__file__)))
G=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import * as L from './src/logo.mjs';import{OBJS,TEAM}from'./src/seed.mjs';console.log(JSON.stringify({fav:L.iconFile(15,6),tile:L.tileFile(15,6),flat:L.tileFile(0,8),mask:L.tileFile(0,13),badge:`<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"150 -115 410 410\">${L.ROOF1('#fff')}</svg>`,full:L.logoFile('#012350',true),roof:L.logoFile('#012350'),OBJS,TEAM}))"]))
if not ONLY: open(OUT+'favicon.svg','w').write(G['fav'])
CSS='''*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;font-family:Onest;color:#0A1E3A;background:#F2F6FB}img{display:block;width:100%;height:100%;object-fit:cover}
@font-face{font-family:Onest;src:url(a/f/on-cy.woff2);font-weight:400 800;unicode-range:U+400-45F,U+490-491,U+4B0-4B1,U+2116}@font-face{font-family:Onest;src:url(a/f/on-kk.woff2);font-weight:400 800;unicode-range:U+492-4AF,U+4B2-4FF}@font-face{font-family:Onest;src:url(a/f/on-la.woff2);font-weight:400 800;unicode-range:U+0-FF,U+2000-206F}@font-face{font-family:Onest;src:url(a/f/on-t.woff2);font-weight:400 800;unicode-range:U+20B8}'''
def shot(pg, html, out, q=86):
    pg.goto(B+'favicon.svg'); pg.goto(B+'kontakty/'); pg.set_content(f'<base href="{B}"><style>{CSS}</style>{html}'); pg.evaluate("Promise.all([...document.images].map(i=>i.decode().catch(()=>0)).concat(document.fonts.ready))"); pg.wait_for_timeout(500); pg.screenshot(path='/tmp/og.png'); Image.open('/tmp/og.png').convert('RGB').save(out,quality=q,optimize=True,progressive=True); print(out,os.path.getsize(out)//1024,'КБ')
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':1200,'height':630}); pg=c.new_page(); os.makedirs(OUT+'og',exist_ok=True); roof=G['roof'].replace('viewBox="52 20 648 275"','viewBox="160 20 390 141"')
    for x in G['TEAM']: # человек стоит под крышей с логотипа, как на своей странице
        shot(pg,f'''<style>.l{{position:absolute;left:64px;top:56px;width:690px}}.l>svg{{width:236px;display:block}}h1{{font-size:94px;line-height:1.02;letter-spacing:-.045em;font-weight:800;margin:50px 0 20px}}p{{font-size:35px;line-height:1.35;font-weight:500;color:#1E4E93}}p+p{{color:#0A1E3A;font-weight:400;margin-top:6px}}.h{{position:absolute;right:84px;bottom:0;width:316px}}.h>svg{{display:block;width:344px;margin:0 -14px 9px}}.h div{{height:352px;background:#0D356B;color:#F3C35A;display:grid;place-items:center;font-size:170px;font-weight:800;line-height:1}}</style><div class="l">{G['full']}<h1>{x['n']}<br>{x['f']}</h1><p>{x['t']}</p><p>Центр недвижимости «Адал», Атырау</p></div><div class="h">{roof}<div>{x['n'][0]}</div></div>''',f"{OUT}og/{x['id']}.jpg")
    if ONLY: b.close(); sys.exit()
    for n,s,k in (('icon-192.png',192,'tile'),('icon-512.png',512,'tile'),('apple-touch-icon.png',180,'flat'),('icon-mask.png',512,'mask'),('badge.png',96,'badge')):
        pg.set_viewport_size({'width':s,'height':s}); pg.set_content(f'<style>*{{margin:0}}svg{{display:block;width:{s}px;height:{s}px}}</style>'+G[k]); pg.screenshot(path=OUT+n,omit_background=True)
    pg.set_viewport_size({'width':1200,'height':630})
    ph=[G['OBJS'][i]['ph'][j]['b'] for i,j in ((0,0),(2,0),(1,0))]
    shot(pg,f'''<style>.l{{position:absolute;left:60px;top:54px;width:560px}}.l>svg{{width:270px;display:block}}h1{{font-size:72px;line-height:1.02;letter-spacing:-.035em;font-weight:800;margin:34px 0 20px}}h1 em{{font-style:normal;color:#3F6CAD}}p{{font-size:32px;line-height:1.35;font-weight:500}}.h{{position:absolute;right:64px;top:44px;width:452px}}.h>svg{{display:block;width:492px;margin:0 -20px 10px}}.h div{{height:364px;overflow:hidden}}</style>
<div class="l">{G['full']}<h1>Центр недвижимости <em>в&nbsp;Атырау</em></h1><p>Купить и продать квартиру<br>пр. Сатпаева, 32</p></div><div class="h">{G['roof'].replace('viewBox="52 20 648 275"','viewBox="160 20 390 141"')}<div><img src="{ph[0]}"></div></div>''',OUT+'og.jpg')
    os.makedirs(OUT+'og',exist_ok=True)
    for f in os.listdir(OUT+'og'):
        if f[:-4].isdigit(): os.remove(OUT+'og/'+f)
    for o in G['OBJS']:
        pg.goto(f'{B}o/{o["id"]}/'); pg.wait_for_timeout(400); t=pg.inner_text('.obm h1'); pr=pg.inner_text('.obp .pr'); pl=pg.inner_text('.obm>.pc').strip(); P=[x['b'] for x in o['ph'][:4]]; f=f'{str(o["area"]).replace(".",",")} м², {o["floor"]}/{o["floors"]} этаж'
        shot(pg,f'''<style>body{{display:grid;grid-template-columns:352px 214px 1fr;gap:10px}}.k{{display:grid;grid-template-rows:310px 310px;gap:10px}}.i{{padding:54px 40px 0 34px;position:relative}}h1{{font-size:{54 if len(t)<34 else 46}px;line-height:1.06;letter-spacing:-.03em;font-weight:800}}p{{font-size:30px;line-height:1.4;font-weight:500;margin-top:20px}}.pr{{font-size:46px;font-weight:800;letter-spacing:-.02em;margin-top:22px}}.g{{position:absolute;left:34px;bottom:42px;width:250px}}</style><img src="{P[0]}"><div class="k"><img src="{P[1]}"><img src="{P[2]}"></div><div class="i"><h1>{t}</h1><p>{f}<br>{pl}</p><div class="pr">{"" if "запрос" in pr else pr}</div><div class="g">{G['full']}</div></div>''',f'{OUT}og/{o["id"]}.jpg',84)
    b.close()
for f in ('icon-192.png','icon-512.png','icon-mask.png','apple-touch-icon.png','badge.png'):
    im=Image.open(OUT+f); (im if f=='badge.png' else im.convert('RGBA').quantize(200)).save(OUT+f,optimize=True); print(f,os.path.getsize(OUT+f))
