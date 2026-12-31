# Картинки для ссылок (WhatsApp) и значок: python3 og.py ПАПКА. Нужен Playwright.
import sys, base64, os
from data import *
from playwright.sync_api import sync_playwright
O = sys.argv[1]; b = lambda p, m: f'data:{m};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
FF = ''.join(f'@font-face{{font-family:{f[0].upper()};src:url({b(f"{O}/a/{f}.woff2", "font/woff2")});font-weight:100 900;unicode-range:{u}}}' for f, u in [('n-cy','U+400-45F,U+4B0-4B1'),('n-la','U+20-FF,U+2010-203A'),('g-cy','U+400-45F,U+4B0-4B1'),('g-la','U+20-FF,U+2010-203A'),('g-tg','U+20B8')])
num = lambda x: str(x).replace('.', ',')
def pg(img, big, a, c, no=''):
    im = f'<img src="{b(img, "image/webp")}">' if img else f'<div class="no">{no}</div>'
    return f'<style>{FF}*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;background:#0E1824;color:#F4F1EC;font:500 32px/1.35 G;display:grid;grid-template-columns:600px 600px;overflow:hidden}}.l{{padding:56px 40px 52px 60px;display:flex;flex-direction:column}}h1{{font:500 {92 if len(big) < 12 else 74}px/1.04 N;letter-spacing:-.01em}}h1 small{{font:600 .6em G}}h1 em{{font-style:normal;color:#F0B66A;display:block}}p{{margin-top:22px}}.b{{margin-top:auto;font-size:28px;color:#AEBACA}}.b b{{color:#F0B66A;display:block;font-weight:600}}img{{width:600px;height:630px;object-fit:cover}}.no{{background:#142335;display:grid;place-items:center;font:500 130px N;color:#F0B66A}}</style><div class="l"><h1>{big}</h1><p>{a}</p><div class="b"><b>Ансаган Исмагулов</b>{c}</div></div>{im}'
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); g = br.new_page(viewport={'width': 1200, 'height': 630})
    def shot(h, f): g.set_content(h); g.evaluate('document.fonts.ready'); g.wait_for_timeout(120); g.screenshot(path=f, type='jpeg', quality=86)
    shot(pg(f'{O}/i/hero.webp', 'К какому риелтору <em>вы вернётесь?</em>', 'Квартиры, дома и помещения в Атырау', 'Риелтор в Атырау'), f'{O}/og.jpg')
    for o in OBJS:
        n = f"{o['rooms']}-комнатная{' евро' if o.get('euro') else ''}, ЖК «{o['zhk']}»" if o['kind'] == 'flat' else o['name'][0]
        s = ', '.join([x for x in [num(o['area']) + ' м²' if o.get('area') else '', f"{o['floor']} этаж" if o.get('floor') else '', f"{o['land']} {'сотка' if o['land'] == 51 else 'соток'}" if o.get('land') else ''] if x])
        shot(pg(f"{O}/i/{o['id']}.webp" if o['id'] in PH else None, f"{num(o['price'])} <small>млн ₸</small>", n + (f'<br><span style="color:#AEBACA">{s}</span>' if s else ''), 'Риелтор в Атырау', num(o['area']) + ' м²' if o.get('area') else f"{o.get('land')} сот."), f"{O}/og/{o['id']}.jpg")
    g.set_viewport_size({'width': 180, 'height': 180}); g.set_content('<body style="margin:0">' + open(f'{O}/favicon.svg').read().replace('<svg', '<svg width="180" height="180"').replace('rx="12"', '')); g.screenshot(path=f'{O}/icon-180.png'); br.close()
