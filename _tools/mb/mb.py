# -*- coding: utf-8 -*-
"""Демо-сайты для мебели на заказ: одна страница, крупные настоящие фото, русский и казахский.
Запуск: python3 _tools/mb/mb.py <папка с spec_mb.py и g/<slug>/<КОД>/<n>.webp> [slug…]
Проверка: python3 _tools/mb/check_mb.py --out /tmp/mb slug…"""
import html, json, os, re, shutil, sys, time
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); SITE = 'https://sitemakerkz.com'
E = lambda s: html.escape(str(s), quote=True)
def t(ru, kz): return dict(ru=ru, kz=kz)
def L(x, lang, tag='span', cls=''):
    """текст на двух языках: виден тот, что выбран"""
    c = f' class="{cls}"' if cls else ''
    f = lambda s: re.sub(r'\n', '<br>', E(s)).replace('&lt;em&gt;', '<em>').replace('&lt;/em&gt;', '</em>')
    return f'<{tag}{c}><span data-l="ru">{f(x["ru"])}</span><span data-l="kz">{f(x["kz"])}</span></{tag}>'
def ftel(d): return f"+7 {d[1:4]} {d[4:7]} {d[7:9]} {d[9:11]}"
def fonts(names):
    css = ''.join(open(f'{ROOT}/assets/r2/{f}.css', encoding='utf-8').read() for f in 'yx'); out = []
    for n in names: out += [m for m in re.findall(r'@font-face\{[^}]*\}', css) if f"'{n}'" in m]
    return ''.join(out)
WAI = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.9 5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.300-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.700-6.100c-.3-.1-1.500-.8-1.800-.9-.2-.1-.4-.1-.6.100l-.8 1c-.1.200-.3.200-.5.100a6.800 6.800 0 0 1-3.400-3c-.2-.3 0-.4.100-.6l.400-.5.300-.4v-.5l-.8-1.900c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.100-.7.300-.9.900-1 2.200-.3 3.500a11 11 0 0 0 5.300 4.700c1.800.7 2.500.700 3.400.600.600-.1 1.500-.6 1.800-1.200.200-.6.200-1.100.1-1.200l-.4-.2Z"/></svg>'

CSS = '''*{box-sizing:border-box;margin:0}html{scroll-behavior:smooth;scroll-padding-top:84px;-webkit-text-size-adjust:100%}html,body{overflow-x:clip}
body{font:400 17px/1.6 var(--bf),system-ui,sans-serif;color:var(--ink);background:var(--bg)}img{display:block;max-width:100%}a{color:inherit;text-decoration:none}button{font:inherit;cursor:pointer;color:inherit}
html[lang=ru] [data-l=kz],html[lang=kk] [data-l=ru]{display:none}
h1,h2,h3{font-family:var(--hf),serif;font-weight:var(--hw);line-height:1.12;letter-spacing:var(--hs);text-wrap:balance}h1{font-size:clamp(34px,5.2vw,64px)}h2{font-size:clamp(28px,3.6vw,44px)}h1 em,h2 em{font-style:normal;color:var(--em)}
.w{max-width:1240px;margin:0 auto;padding:0 clamp(20px,4vw,40px)}section{padding:clamp(56px,8vw,104px) 0}.sub{color:var(--mut);max-width:60ch;margin-top:14px}
.db{background:#111;color:#cfcfcf;font-size:13px;text-align:center;padding:7px 16px;line-height:1.4}.db b{color:#fff;font-weight:600}
.hd{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--bg) 94%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--ln)}.hd .w{display:flex;align-items:center;gap:22px;height:72px}
.lg{font-family:var(--hf);font-weight:var(--hw);font-size:22px;letter-spacing:var(--ls,0);line-height:1.1;margin-right:auto;white-space:nowrap}.lg small{display:block;font:500 12px/1.3 var(--bf);color:var(--mut);letter-spacing:0;margin-top:2px}
.nv{display:flex;gap:24px;font-size:15px}.nv a:hover{color:var(--pr)}.lng{display:flex;border:1px solid var(--ln);border-radius:var(--r);overflow:hidden}.lng button{border:0;background:none;padding:7px 11px;font-size:13px;font-weight:600;color:var(--mut)}html[lang=ru] .lng [data-s=ru],html[lang=kk] .lng [data-s=kz]{background:var(--ink);color:var(--bg)}
.bt{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:12px 26px;border-radius:var(--r);background:var(--pr);color:var(--prt);font-weight:600;border:1px solid var(--pr);line-height:1.25;text-align:center}.bt:hover{filter:brightness(1.08)}.bt.o{background:transparent;color:inherit;border-color:currentColor}.bt.s{min-height:42px;padding:8px 18px;font-size:15px}.bts{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
.h-full{position:relative;padding:0;min-height:min(820px,calc(100svh - 72px));display:flex;align-items:flex-end;color:#fff}.h-full>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.h-full:after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(10,9,8,.86) 0%,rgba(10,9,8,.55) 42%,rgba(10,9,8,.12) 78%)}.h-full .w{position:relative;z-index:1;width:100%;padding-top:120px;padding-bottom:64px}.h-full h1{max-width:17ch}.h-full p{max-width:54ch;margin-top:18px;color:#ece8e3;font-size:18px}.h-full h1 em{color:var(--emd,var(--em))}
.h-split{padding:0}.h-split .g{display:grid;grid-template-columns:1.05fr 1fr;min-height:min(760px,calc(100svh - 72px))}.h-split .tx{padding:clamp(48px,7vw,96px) clamp(20px,4vw,64px) clamp(48px,7vw,96px) max(clamp(20px,4vw,40px),calc((100vw - 1240px)/2 + 40px));display:flex;flex-direction:column;justify-content:center}.h-split .ph{position:relative;min-height:420px}.h-split .ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.h-split p{margin-top:20px;color:var(--mut);font-size:18px;max-width:50ch}
.h-tri{padding-bottom:0}.h-tri .tp{display:grid;grid-template-columns:1.35fr 1fr;gap:32px;align-items:end}.h-tri p{color:var(--mut);font-size:18px}.h-tri .bts{margin-top:22px}.h-tri .im{display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:12px;margin-top:44px;height:clamp(300px,44vw,560px)}.h-tri .im img{width:100%;height:100%;object-fit:cover;min-height:0;border-radius:var(--r)}
.fc{padding:0;border-block:1px solid var(--ln)}.fc .w{display:grid;grid-template-columns:repeat(var(--n),1fr)}.fc div div{padding:30px 24px 30px 0}.fc b{display:block;font-family:var(--hf);font-weight:var(--hw);font-size:clamp(26px,3vw,38px);line-height:1.1;color:var(--pr)}.fc span{color:var(--mut);font-size:15px}.fc b span{color:inherit;font-size:inherit}
.tb{display:flex;gap:8px;flex-wrap:wrap;margin:28px 0 24px}.tb button{border:1px solid var(--ln);background:none;border-radius:var(--r);padding:10px 18px;font-size:15px;min-height:44px}.tb button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.gl{display:grid;grid-template-columns:repeat(12,1fr);gap:14px}.gl figure{grid-column:span 4;cursor:zoom-in;position:relative}.gl figure.b{grid-column:span 6}.gl.v2 figure{grid-column:span 3}.gl.v2 figure.b{grid-column:span 6}.gl .i{overflow:hidden;border-radius:var(--r);aspect-ratio:4/5;background:var(--sf)}.gl figure.b .i{aspect-ratio:6/5}.gl.v2 figure.b .i{aspect-ratio:8/5.1}.gl img{width:100%;height:100%;object-fit:cover;transition:transform .5s}.gl figure:hover img{transform:scale(1.03)}.gl figcaption{padding:12px 2px 10px;font-size:15px;line-height:1.4}.gl figcaption i{display:block;font-style:normal;color:var(--mut);font-size:14px}.gl [hidden]{display:none}
.dk{background:var(--dk);color:#f3efe9;--mut:#b9b1a7;--ln:rgba(255,255,255,.16);--em:var(--emd,#d9b98a)}.sf{background:var(--sf)}
.ab{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5vw,72px);align-items:center}.ab>img{width:100%;height:100%;max-height:620px;object-fit:cover;border-radius:var(--r)}.ab ul{list-style:none;padding:0;margin-top:26px}.ab li{padding:14px 0;border-top:1px solid var(--ln)}.ab li b{display:block;font-weight:600}.ab li span{color:var(--mut)}.ab li b span{color:inherit}
.st{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:28px;margin-top:40px;counter-reset:s}.st div{border-top:2px solid var(--pr);padding-top:18px}.st b{display:block;font-weight:600;font-size:19px;margin-bottom:6px}.st p{color:var(--mut);font-size:16px}
.fr{display:grid;grid-template-columns:1fr 1.05fr;gap:clamp(28px,5vw,72px)}form{display:grid;gap:18px}fieldset{border:0;padding:0;min-width:0}legend,label{font-weight:600;font-size:15px;margin-bottom:10px;display:block}.ch{display:flex;flex-wrap:wrap;gap:8px}.ch label{margin:0;font-weight:400}.ch input{position:absolute;opacity:0;width:1px;height:1px}.ch span.c{display:inline-flex;align-items:center;min-height:44px;border:1px solid var(--ln);border-radius:var(--r);padding:8px 16px;font-size:15px;cursor:pointer}.ch input:checked+span.c{background:var(--pr);color:var(--prt);border-color:var(--pr)}.ch input:focus-visible+span.c{outline:2px solid var(--em);outline-offset:2px}input[type=text]{width:100%;min-height:50px;border:1px solid var(--ln);background:transparent;color:inherit;border-radius:var(--r);padding:10px 14px;font:inherit}
.ct{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:28px;margin-top:34px}.ct div{border-top:1px solid var(--ln);padding-top:16px}.ct small{display:block;color:var(--mut);font-size:14px;margin-bottom:4px}.ct a,.ct b{font-weight:600;font-size:18px;overflow-wrap:anywhere}
.ft{padding:26px 0 96px;border-top:1px solid var(--ln);color:var(--mut);font-size:14px}.ft .w{display:flex;flex-wrap:wrap;gap:10px 28px;justify-content:space-between}
.lb{position:fixed;inset:0;z-index:50;background:rgba(10,9,8,.94);display:none;align-items:center;justify-content:center;flex-direction:column;gap:16px;padding:20px;color:#fff}.lb.on{display:flex}.lb img{max-height:76vh;max-width:min(1100px,94vw);object-fit:contain}.lb p{text-align:center;max-width:60ch}.lb .x{position:absolute;top:14px;right:14px;width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:none;color:#fff;font-size:24px;line-height:1}
.fl{display:none}:focus-visible{outline:2px solid var(--em);outline-offset:3px}
@media(max-width:960px){.nv{display:none}.gl.v2 figure{grid-column:span 6}.gl figure,.gl figure.b,.gl.v2 figure.b{grid-column:span 6}.gl figure.b .i,.gl.v2 figure.b .i{aspect-ratio:4/5}.st{grid-template-columns:1fr 1fr}.ab,.fr{grid-template-columns:1fr}.h-tri .tp{grid-template-columns:1fr;gap:16px}}
@media(max-width:680px){body{font-size:16px}.hd .w{gap:12px;height:64px}.hd .bt{display:none}.lg{font-size:19px;white-space:normal}.h-split .g{grid-template-columns:1fr}.h-split .ph{order:-1;min-height:min(92vw,430px)}.h-split .tx{padding-top:34px;padding-bottom:44px}.h-full{min-height:calc(100svh - 96px)}.h-full .w{padding-bottom:44px}.h-tri{padding-top:40px}.h-tri .im{grid-template-columns:1fr 1fr;grid-template-rows:1.3fr 1fr;height:118vw;margin-top:30px}.h-tri .im img:first-child{grid-column:1/-1}.fc .w{grid-template-columns:1fr 1fr}.fc div div{padding:20px 12px 20px 0}.gl{gap:10px}.st{grid-template-columns:1fr;gap:20px}.bts .bt{flex:1 1 100%}.gl figure:nth-child(n+9):not(.sh){display:none}.gl.all figure:nth-child(n+9){display:block}.gl.all [hidden]{display:none!important}.mr{display:flex!important}.ab>img{max-height:110vw}
.fl.on{display:flex;position:fixed;left:16px;right:16px;bottom:14px;z-index:15;box-shadow:0 8px 28px rgba(0,0,0,.28)}}
.mr{display:none;width:100%;margin-top:18px}@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}'''

JS = '''(function(){var H=document.documentElement,D=window.MB,g=function(k){try{return localStorage.getItem(k)}catch(e){return null}},s=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
function lang(l){H.lang=l=='kz'?'kk':'ru'}var q=/[?&]lang=(ru|kz)/.exec(location.search);lang(q?q[1]:g('mb_'+location.pathname)||D.l);function cur(){return H.lang=='kk'?'kz':'ru'}
document.querySelectorAll('.lng button').forEach(function(b){b.onclick=function(){lang(b.dataset.s);s('mb_'+location.pathname,b.dataset.s)}});
var fl=document.querySelector('.fl'),he=document.querySelector('main section');addEventListener('scroll',function(){var b=document.querySelector('#order').getBoundingClientRect();fl.classList.toggle('on',he.getBoundingClientRect().bottom<80&&!(b.top<innerHeight*.7&&b.bottom>innerHeight*.5))},{passive:true});
function wa(x){window.open('https://wa.me/'+D.wa+'?text='+encodeURIComponent(x),'_blank','noopener')}
document.querySelectorAll('[data-wa]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();wa(JSON.parse(b.dataset.wa)[cur()])})});
var gl=document.querySelector('.gl'),tb=document.querySelectorAll('.tb button');tb.forEach(function(b){b.onclick=function(){tb.forEach(function(o){o.setAttribute('aria-pressed',o==b)});gl.classList.add('all');var m=document.querySelector('.mr');if(m)m.remove();gl.querySelectorAll('figure').forEach(function(f){f.hidden=b.dataset.c!='*'&&f.dataset.c!=b.dataset.c})}});
var mr=document.querySelector('.mr');if(mr)mr.onclick=function(){gl.classList.add('all');mr.remove()};
var lb=document.querySelector('.lb'),li=lb.querySelector('img'),lp=lb.querySelector('p'),now='',last;function close(){lb.classList.remove('on');if(last)last.focus()}
gl.querySelectorAll('figure').forEach(function(f){f.tabIndex=0;f.setAttribute('role','button');function op(){last=f;var c=f.querySelector('figcaption [data-l='+cur()+']');now=c.textContent;li.src=f.querySelector('img').getAttribute('src');lp.textContent=now;lb.classList.add('on');lb.querySelector('.x').focus()}f.onclick=op;f.onkeydown=function(e){if(e.key=='Enter'||e.key==' '){e.preventDefault();op()}}});
lb.querySelector('.x').onclick=close;lb.onclick=function(e){if(e.target==lb)close()};addEventListener('keydown',function(e){if(e.key=='Escape')close()});lb.querySelector('.bt').onclick=function(){wa((cur()=='kz'?'Сәлеметсіз бе! Сайттан осындай жиһаз ұнады: ':'Здравствуйте! Понравилась работа с сайта: ')+now+(cur()=='kz'?'. Бағасын есептеп беріңізші.':'. Посчитайте, пожалуйста, такую же под мой размер.'))};
document.querySelector('form').onsubmit=function(e){e.preventDefault();var k=cur()=='kz',o=[k?'Сәлеметсіз бе! Сайттан өтінім.':'Здравствуйте! Заявка с сайта.'];this.querySelectorAll('fieldset').forEach(function(f){var c=f.querySelector('input:checked');if(c)o.push(f.querySelector('legend [data-l='+cur()+']').textContent+': '+c.parentNode.querySelector('[data-l='+cur()+']').textContent)});this.querySelectorAll('input[type=text]').forEach(function(i){if(i.value.trim())o.push(i.parentNode.querySelector('label [data-l='+cur()+']').textContent+': '+i.value.trim())});wa(o.join('\\n'))};
})();'''

def save(src, dst, big, box=None, q=80):
    im = Image.open(src).convert('RGB')
    if box: w, h = im.size; im = im.crop((round(box[0]*w), round(box[1]*h), round(box[2]*w), round(box[3]*h)))
    im.thumbnail((big, big), Image.LANCZOS); im.save(dst, 'WEBP', quality=q, method=6); return im.size

def build(slug, v, work):
    dst = f'{ROOT}/demo/{slug}'; shutil.rmtree(dst, ignore_errors=True); os.makedirs(dst + '/i')
    crop = v.get('crop', {}); done = {}
    def ph(k, big=860, q=75):
        code, n = k.rsplit('/', 1); nm = f"{code.replace('_','u')}-{n}{'b' if big > 850 else ''}".lower() + '.webp'
        if nm not in done: done[nm] = save(f'{work}/g/{slug}/{code}/{n}.webp', f'{dst}/i/{nm}', big, crop.get(k), q)
        return 'i/' + nm, done[nm]
    def img(k, alt, big=860, eager=0):
        p, (w, h) = ph(k, big); return f'<img src="{p}" width="{w}" height="{h}" alt="{E(alt)}"' + (' fetchpriority="high">' if eager else ' loading="lazy">')
    J = lambda ru, kz: E(json.dumps(t(ru, kz), ensure_ascii=False))
    def wab(x, m, c=''): return f'<a class="bt {c}" href="https://wa.me/{v["wa"]}" data-wa="{J(m["ru"], m["kz"])}">{WAI}{L(x, 0)}</a>'
    N = v['name']; c = v['c']; ask = t('Здравствуйте! Хочу рассчитать мебель на заказ.', 'Сәлеметсіз бе! Тапсырыспен жиһаз есептегім келеді.')
    cta = v.get('cta', t('Рассчитать стоимость', 'Бағасын есептеу'))
    b = f'<div class="bts">{wab(cta, ask)}<a class="bt o" href="#works">{L(t("Смотреть работы", "Жұмыстарды көру"), 0)}</a></div>'
    hk = v['hero']['type']; hi = v['hero']['img']
    if hk == 'full': hero = f'<section class="h-full">{img(hi, N, 1600, 1)}<div class="w">{L(v["h1"], 0, "h1")}{L(v["p"], 0, "p")}{b}</div></section>'
    elif hk == 'split': hero = f'<section class="h-split"><div class="g"><div class="tx">{L(v["h1"], 0, "h1")}{L(v["p"], 0, "p")}{b}</div><div class="ph">{img(hi, N, 1200, 1)}</div></div></section>'
    else: hero = f'<section class="h-tri"><div class="w"><div class="tp">{L(v["h1"], 0, "h1")}<div>{L(v["p"], 0, "p")}{b}</div></div><div class="im">{img(hi[0], N, 1100, 1)}{img(hi[1], N, 800, 1)}{img(hi[2], N, 800, 1)}</div></div></section>'
    facts = f'<section class="fc"><div class="w" style="--n:{len(v["facts"])}">' + ''.join(f'<div>{L(a, 0, "b")}{L(x, 0)}</div>' for a, x in v['facts']) + '</div></section>'
    facts = facts.replace('<div class="w"', '<div class="w"', 1)
    cats = v['cats']; used = [k for k in cats if any(w[0] == k for w in v['works'])]
    tabs = f'<div class="tb"><button data-c="*" aria-pressed="true">{L(t("Все работы", "Барлығы"), 0)}</button>' + ''.join(f'<button data-c="{k}" aria-pressed="false">{L(cats[k], 0)}</button>' for k in used) + '</div>'
    big = set(v.get('big', ())); figs = ''
    for i, (k, p, x) in enumerate(v['works']):
        figs += f'<figure data-c="{k}"{" class=b" if i in big else ""}><div class="i">{img(p, x["ru"], 900 if i in big else 720)}</div><figcaption>{L(x, 0)}</figcaption></figure>'
    more = f'<button class="bt o mr" type="button">{L(t("Показать ещё работы", "Тағы жұмыстарды көрсету"), 0)}</button>' if len(v['works']) > 8 else ''
    works = f'<section id="works"><div class="w">{L(v["works_t"], 0, "h2")}{L(v["works_p"], 0, "p", "sub")}{tabs}<div class="gl {v.get("grid", "")}">{figs}</div>{more}</div></section>'
    about = ''
    if v.get('about'):
        a = v['about']; about = f'<section id="about" class="{a.get("cls", "sf")}"><div class="w ab">' + (img(a['img'], N, 1000) if not a.get('flip') else '') + f'<div>{L(a["t"], 0, "h2")}{L(a["p"], 0, "p", "sub")}<ul>' + ''.join(f'<li>{L(x, 0, "b")}{L(y, 0)}</li>' for x, y in a['li']) + '</ul></div>' + (img(a['img'], N, 1000) if a.get('flip') else '') + '</div></section>'
    s = v['steps']; steps = f'<section id="how"><div class="w">{L(v["steps_t"], 0, "h2")}<div class="st" style="--n:{len(s)}">' + ''.join(f'<div>{L(x, 0, "b")}{L(y, 0, "p")}</div>' for x, y in s) + '</div></div></section>'
    def chips(nm, lg, opts): return f'<fieldset><legend>{L(lg, 0)}</legend><div class="ch">' + ''.join(f'<label><input type="radio" name="{nm}"{" checked" if i == 0 else ""}><span class="c">{L(o, 0)}</span></label>' for i, o in enumerate(opts)) + '</div></fieldset>'
    fm = ''.join(chips(f'f{i}', lg, o) for i, (lg, o) in enumerate(v['form']))
    form = f'<section id="order" class="{v.get("form_cls", "dk")}"><div class="w fr"><div>{L(v["form_t"], 0, "h2")}{L(v["form_p"], 0, "p", "sub")}</div><form>{fm}<div><label for="sz">{L(t("Размеры, если знаете", "Өлшемдері, білсеңіз"), 0)}</label><input id="sz" type="text" autocomplete="off"></div><div><label for="nm">{L(t("Ваше имя", "Атыңыз"), 0)}</label><input id="nm" type="text" autocomplete="name"></div><button class="bt" type="submit">{WAI}{L(t("Отправить в WhatsApp", "WhatsApp-қа жіберу"), 0)}</button></form></div></section>'
    ct = [(t('WhatsApp и телефон', 'WhatsApp және телефон'), f'<a href="tel:+{v["wa"]}">{ftel(v["wa"])}</a>')]
    if v.get('addr'): ct.append((t('Адрес', 'Мекенжай'), L(v['addr'], 0, 'b')))
    ct += [(t('Город', 'Қала'), L(v['city'], 0, 'b'))] if not v.get('addr') else []
    ct.append((t('Instagram', 'Instagram'), f'<a href="https://instagram.com/{v["insta"]}" target="_blank" rel="noopener">@{v["insta"]}</a>'))
    cont = f'<section id="contacts"><div class="w">{L(t("Контакты", "Байланыс"), 0, "h2")}<div class="ct">' + ''.join(f'<div><small>{L(x, 0)}</small>{y}</div>' for x, y in ct) + f'</div><div class="bts">{wab(t("Написать в WhatsApp", "WhatsApp-қа жазу"), t("Здравствуйте! Пишу с сайта.", "Сәлеметсіз бе! Сайттан жазып отырмын."))}</div></div></section>'
    P = dict(facts=facts, works=works, about=about, steps=steps, form=form, cont=cont)
    body = ''.join(P[k] for k in v['order'])
    nav = ''.join(f'<a href="#{i}">{L(x, 0)}</a>' for i, x in (('works', t('Работы', 'Жұмыстар')), ('about', t('О нас', 'Біз туралы')), ('how', t('Как заказать', 'Тапсырыс беру')), ('contacts', t('Контакты', 'Байланыс'))) if i != 'about' or v.get('about'))
    dl = v.get('deflang', 'ru'); ttl = v['title'][dl]; md = v['p'][dl]; ver = int(time.time()); ltr = E(v.get('mono', N[0]))
    ico = f"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='8' fill='%23{c['pr'][1:]}'/%3E%3Ctext x='32' y='43' text-anchor='middle' font-family='Georgia,serif' font-size='32' font-weight='700' fill='%23{c['prt'][1:]}'%3E{ltr}%3C/text%3E%3C/svg%3E"
    css = ':root{' + ''.join(f'--{k}:{x};' for k, x in dict(dict(em=c['pr'], r='4px', hw=600, hs='-.01em'), **c).items()) + f"--hf:'{v['hf']}';--bf:'{v['bf']}'" + '}'
    h = f'''<!DOCTYPE html>
<html lang="{'kk' if dl == 'kz' else 'ru'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(ttl)}</title><meta name="description" content="{E(md)}"><meta name="robots" content="noindex, nofollow"><meta name="google" content="notranslate"><meta name="theme-color" content="{c['bg']}">
<meta property="og:url" content="{SITE}/demo/{slug}/"><meta property="og:image" content="{SITE}/demo/{slug}/og.jpg?v={ver}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:title" content="{E(ttl)}"><meta property="og:description" content="{E(md)}"><link rel="icon" href="{ico}">
<style>{fonts(dict.fromkeys([v['hf'], v['bf']]))}{css}{CSS}{v.get('css', '')}</style></head><body>
<div class="db">{L(t(f'Демо-сайт для «{N}». Фото из вашего Instagram, всё можно поменять', f'«{N}» үшін демо-сайт. Фото Instagram парақшаңыздан, бәрін өзгертуге болады'), 0)}</div>
<header class="hd"><div class="w"><a class="lg" href="#">{E(N)}{L(v['tag'], 0, 'small')}</a><nav class="nv">{nav}</nav><div class="lng"><button data-s="ru" type="button">RU</button><button data-s="kz" type="button">KZ</button></div>{wab(t('Написать', 'Жазу'), ask, 's')}</div></header>
<main>{hero}{body}</main><footer class="ft"><div class="w"><span>{E(N)}, {L(v['city'], 0)}</span><span>{L(t('Сайт сделан в SiteMaker', 'Сайтты SiteMaker жасады'), 0)}</span></div></footer>
{wab(cta, ask, 'fl')}<div class="lb" role="dialog" aria-modal="true"><button class="x" type="button" aria-label="×">×</button><img alt=""><p></p><button class="bt" type="button">{WAI}{L(t('Хочу такую же', 'Маған да осындай керек'), 0)}</button></div>
<script>window.MB={{wa:"{v['wa']}",l:"{dl}"}};{JS}</script><script src="/assets/ping.js" defer></script></body></html>'''
    open(dst + '/index.html', 'w', encoding='utf-8').write(h)
    sz = sum(os.path.getsize(f'{dst}/i/{f}') for f in os.listdir(dst + '/i')) + len(h); print(slug, f'{sz/1024:.0f} КБ', len(v['works']), 'работ')

if __name__ == '__main__':
    work = sys.argv[1]; sys.path.insert(0, work); sys.path.insert(0, HERE); from spec_mb import V
    for s in sys.argv[2:] or V: build(s, V[s], work)
