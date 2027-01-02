# -*- coding: utf-8 -*-
"""Проверка мебельных демо: og.jpg, телефон и компьютер, оба языка, заявка, листы для глаз.  python3 _tools/mb/check_mb.py --out /tmp/mb slug…"""
import functools, http.server, io, os, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); a = sys.argv[1:]; out = '/tmp/mb'
if '--out' in a: i = a.index('--out'); out = a[i + 1]; del a[i:i + 2]
os.makedirs(out, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://localhost:{srv.server_address[1]}/demo/'
LOAD = "async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');for(let k=0;k<80;k++){if([...document.images].every(i=>i.complete||!i.getAttribute('src')))break;await new Promise(r=>setTimeout(r,80))}}"
PROBE = """()=>({sw:document.documentElement.scrollWidth,vw:innerWidth,wide:[...document.querySelectorAll('main *,header *,footer *')].filter(e=>{const c=e.getBoundingClientRect();return c.width&&c.right>innerWidth+2&&getComputedStyle(e).position!='absolute'}).slice(0,3).map(e=>e.tagName+'.'+e.className+':'+e.textContent.slice(0,30)),broken:[...document.images].filter(i=>i.getAttribute('src')&&i.complete&&!i.naturalWidth).map(i=>i.src.slice(-40)),tx:document.body.innerText})"""
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'])
    for s in a:
        res = []; g = b.new_page(viewport={'width': 1200, 'height': 630}); g.goto(U + s + '/'); g.add_style_tag(content='.db,.nv,.lng,.hd .bt{display:none!important}.h-full,.h-split .g{min-height:558px!important}.h-full .w{padding-bottom:40px!important}.h-split .ph{min-height:0!important}.h-tri{padding-top:34px!important}.h-tri .im{height:330px!important;margin-top:26px!important}'); g.evaluate(LOAD); g.wait_for_timeout(300)
        Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(f'{ROOT}/demo/{s}/og.jpg', quality=80, optimize=True, progressive=True); g.close()
        for k, w, h in (('m', 390, 844), ('d', 1366, 800)):
            for lang in ('ru', 'kz'):
                g = b.new_page(viewport={'width': w, 'height': h}); er = []; g.on('pageerror', lambda x: er.append(str(x)[:120])); miss = []; g.on('response', lambda r: miss.append(r.url[-50:]) if r.status >= 400 else None)
                g.goto(f'{U}{s}/?lang={lang}'); g.evaluate(LOAD); g.wait_for_timeout(250); r = g.evaluate(PROBE)
                if r['sw'] > w + 1 or r['wide']: res.append(f"{k}/{lang} шире экрана {r['sw']} {r['wide']}")
                if r['broken'] or miss or er: res.append(f"{k}/{lang} {r['broken'][:2]} {miss[:2]} {er[:2]}")
                res += [f'{k}/{lang} мусор {x}' for x in ('undefined', 'NaN', 'None', '[object') if x in r['tx']]
                if lang == ('kz' if '/kk' in '' else 'ru'): g.screenshot(path=f'{out}/{k}_{s}.png', full_page=True); g.screenshot(path=f'{out}/{k}1_{s}.png')
                if k == 'm' and lang == 'ru':
                    g.evaluate("window.open=u=>{window.__u=u}"); g.locator('form button[type=submit]').click(); u = g.evaluate('window.__u')
                    if not u or 'wa.me/7' not in u: res.append('заявка не уходит')
                    g.evaluate("document.querySelector('.gl figure').click()"); g.wait_for_timeout(200)
                    if not g.evaluate("document.querySelector('.lb').classList.contains('on')"): res.append('фото не открывается')
                g.close()
        kb = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(f'{ROOT}/demo/{s}') for f in fs) // 1024
        bad += bool(res); print(s, f'{kb} КБ', 'ok' if not res else 'ИСПРАВИТЬ', *res, sep=' | ')
    b.close()
print('с ошибками:', bad)
