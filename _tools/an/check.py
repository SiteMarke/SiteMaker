# -*- coding: utf-8 -*-
"""Проверка и превью собранных демо.
  python3 _tools/an/check.py --out /tmp/an slug1 slug2 ...
1) делает og.jpg (картинка ссылки в WhatsApp), 2) открывает кабинет, 3) проходит страницы на ширине телефона на русском и казахском,
4) складывает в --out листы: m*.png первые экраны на телефоне, d*.png на компьютере, og*.png превью, full_<slug>.png вся страница (с ключом --full)."""
import functools, http.server, io, os, sys, threading
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
a = sys.argv[1:]; out = '/tmp/an'
if '--out' in a: i = a.index('--out'); out = a[i + 1]; del a[i:i + 2]
full = '--full' in a; a = [x for x in a if x != '--full']; os.makedirs(out, exist_ok=True)


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://localhost:{port}/demo/'
PROBE = """()=>{const vw=innerWidth;let o=[];document.querySelectorAll('#app *').forEach(e=>{const c=e.getBoundingClientRect();if(c.width&&c.right>vw+2&&!e.closest('.hscroll,.xcats,.xgal,.gthumbs,.xsky,.xw,.xnp,iframe,.vtog,.ytk,.ybl,.yrt svg,.yart,.yiso,.ycs,.yrl'))o.push(e.tagName+'.'+String(e.className).slice(0,30)+':'+Math.round(c.right))});
const broken=[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.src&&!/^data/.test(i.src)).map(i=>i.src.slice(-40));
const cut=[...document.querySelectorAll('.btn span')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.slice(0,40));
return {o:o.slice(0,3),broken,tx:document.body.innerText,sw:document.documentElement.scrollWidth,cut:[...new Set(cut)].slice(0,4)}}"""
LOAD = "async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,50))}scrollTo(0,0);for(let k=0;k<60;k++){if([...document.images].every(i=>i.complete))break;await new Promise(r=>setTimeout(r,100))}}"
shots = {'og': [], 'm': [], 'd': []}; bad_all = 0


def shot(g): return Image.open(io.BytesIO(g.screenshot())).convert('RGB')


with sync_playwright() as p:
    opt = dict(args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'])
    if os.path.exists('/usr/bin/google-chrome'): opt['executable_path'] = '/usr/bin/google-chrome'
    b = p.chromium.launch(**opt)
    for s in a:
        res = []
        # превью ссылки
        g = b.new_page(viewport={'width': 1200, 'height': 630}); g.goto(U + s + '/', wait_until='load')
        g.add_style_tag(content='#demobar{display:none!important}.x-photo .xh-w,.x-panel .xh-w,.x-calc .xh-w,.x-edit .xh-w{min-height:566px!important}.xs-w{display:none!important}.hdr .hdr-r .ib,.city{display:none!important}'); g.wait_for_timeout(450)
        im = shot(g); im.save(f'{ROOT}/demo/{s}/og.jpg', quality=80, optimize=True, progressive=True); g.close(); shots['og'].append((s, im.resize((480, 252))))
        # кабинет
        e = []; g = b.new_page(viewport={'width': 390, 'height': 844}); g.on('pageerror', lambda x: e.append(str(x)[:120])); g.goto(U + s + '/admin.html', wait_until='load'); g.wait_for_timeout(350)
        if e or g.evaluate('document.body.innerText.length') < 300: res.append(f'кабинет {e[:1]}')
        g.close()
        # первые экраны
        for k, w, h in (('m', 390, 844), ('d', 1366, 768)):
            g = b.new_page(viewport={'width': w, 'height': h}); g.goto(U + s + '/', wait_until='load'); g.wait_for_timeout(400); im = shot(g)
            if full and k == 'm': g.evaluate(LOAD); g.wait_for_timeout(300); g.screenshot(path=f'{out}/full_{s}.png', full_page=True)
            g.close(); shots[k].append((s, im.resize((300, 649) if k == 'm' else (560, 315))))
        # все страницы на телефоне
        cx = b.new_context(viewport={'width': 390, 'height': 844}); g = cx.new_page(); errs, miss = [], []
        g.on('pageerror', lambda x: errs.append(str(x)[:160])); g.on('response', lambda r: miss.append(r.url[-60:]) if r.status >= 400 else None)
        g.goto(U + s + '/', wait_until='load'); g.wait_for_timeout(300); n = g.evaluate('window.R2.items.length')
        for h in ['#/', '#/search', '#/search?deal=rent', '#/ipoteka', '#/sell', '#/agency'] + (['#/a/1', '#/a/2'] if n > 1 else ['#/a/1'] if n else []):
            for lang in ('ru', 'kz'):
                g.evaluate(f"localStorage.setItem('r2_lang','\"{lang}\"')"); g.goto('about:blank'); g.goto(U + s + '/' + h, wait_until='load'); g.wait_for_timeout(160); r = g.evaluate(PROBE)
                if r['sw'] > 391 or r['o']: res.append(f"{h}/{lang} шире экрана {r['sw']} {r['o']}")
                if r['broken']: res.append(f"{h}/{lang} картинки {r['broken'][:2]}")
                if r['cut']: res.append(f"{h}/{lang} обрезаны кнопки {r['cut']}")
                res += [f'{h}/{lang} мусор: {w}' for w in ('undefined', 'NaN', 'null', '[object', 'Кереге', 'Baspana') if w in r['tx'] and w.lower() not in s.replace('kerege', 'кереге')]
        cx.close(); res += [f'ошибка {x}' for x in errs[:2]] + [f'нет файла {x}' for x in miss[:3]]; bad_all += bool(res)
        print(s, 'ok' if not res else 'ИСПРАВИТЬ', *res[:8], sep=' | ', flush=True)
    b.close()
for k, cols, per in (('m', 5, 10), ('d', 3, 12), ('og', 5, 25)):
    L = shots[k]
    for q in range(0, len(L), per):
        part = L[q:q + per]; w, h = part[0][1].size; S = Image.new('RGB', (cols * (w + 6), ((len(part) + cols - 1) // cols) * (h + 6)), '#777')
        for i, (s, im) in enumerate(part):
            if k != 'og': d = ImageDraw.Draw(im); d.rectangle((0, 0, 7 * len(s), 12), fill='#000'); d.text((2, 0), s, fill='#fff')
            S.paste(im, ((i % cols) * (w + 6), (i // cols) * (h + 6)))
        S.save(f'{out}/{k}{q // per}.png')
print('с ошибками:', bad_all, '| листы для просмотра:', out)
