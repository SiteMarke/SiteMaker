import asyncio,urllib.parse as U
from playwright.async_api import async_playwright
B='http://127.0.0.1:8097/tez-satu/'
ok=0
def T(n,c,x=''):
    global ok
    print(('ok  ' if c else 'FAIL'),n,x if not c else '')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        err=[]
        async def pg(w=1440,h=900,**k):
            c=await b.new_context(viewport={'width':w,'height':h},**k);g=await c.new_page();g.on('pageerror',lambda e:err.append(str(e)));g.on('requestfailed',lambda r:err.append('F '+r.url) if 'instagram' not in r.url else None);g.on('response',lambda r:err.append(f'{r.status} {r.url}') if r.status>=400 and 'instagram' not in r.url else None);return c,g
        # ширина
        bad=[]
        for w in (320,360,390,430,768,960,1024,1100,1280,1920):
            c,g=await pg(w,800)
            for x in ('','ru/','katalog/','ru/katalog/','katalog/?v=list','satu/','ru/satu/','tusirilim/','ipoteka/','ru/baylanys/','tandauly/','n/107/','n/145/','ru/n/126/','ru/n/103/','n/129/'):
                await g.goto(B+x);await g.wait_for_timeout(120)
                o=await g.evaluate("document.documentElement.scrollWidth-innerWidth");
                cut=await g.evaluate("[...document.querySelectorAll('.btn,.seg span,.chk span,h1,h2,.rp,.pr,.go,.obar b')].filter(e=>e.offsetParent&&(e.scrollWidth>e.clientWidth+2)&&getComputedStyle(e).display!='inline').map(e=>e.className+':'+e.textContent.slice(0,30)).slice(0,3)")
                if o>0 or cut: bad.append((w,x,o,cut))
            await c.close()
        T('ничего не вылезает',not bad,bad[:12])
        c,g=await pg(locale='ru-RU')
        await g.goto(B);await g.wait_for_timeout(900)
        await g.click('.hp .seg label:nth-child(2)');await g.select_option('[name=to]','30');n=await g.inner_text('[data-n]');T('поиск на главной: дома до 30',n.startswith('8 '),n)
        await g.wait_for_timeout(800);await g.click('.hp button[type=submit]');await g.wait_for_url('**/katalog/?k=house&to=30');T('каталог принял фильтр',await g.inner_text('#cnt')=='8 нысан' and await g.locator('#list .card').count()==8)
        await g.click('.hdr a[data-lang=ru]');await g.wait_for_url('**/ru/katalog/?k=house&to=30');T('язык сменился, фильтр остался',(await g.inner_text('#cnt')).replace('\xa0',' ')=='8 объектов',await g.inner_text('#cnt'))
        await g.click('#act button');T('снял фильтр',(await g.inner_text('#cnt')).startswith('20'))
        await g.fill('#q','казак ордасы');await g.wait_for_timeout(300);T('поиск по улице без казахских букв',await g.locator('#list .card').count()==1,await g.locator('#list .card').count())
        await g.fill('#q','zzz');await g.wait_for_timeout(300);T('пусто',await g.is_visible('#none'))
        await g.goto(B+'ru/katalog/?t=swap');T('обмен',(await g.inner_text('#cnt')).startswith('7'),await g.inner_text('#cnt'))
        await g.select_option('#sort','low');f=await g.inner_text('#list .card .pr');T('сначала дешевле',f.replace('\xa0',' ').startswith('28'),f)
        await g.click('[data-v=map]');await g.wait_for_timeout(900);T('карта в каталоге',await g.is_visible('#cmap') and not await g.is_visible('#list'));await g.screenshot(path='/tmp/t_cmap.png')
        await g.goto(B+'ru/katalog/');await g.click('.card [data-fav]');await g.click('.card:nth-child(4) [data-fav]');T('избранное 2',await g.inner_text('.hdr [data-favn]')=='2')
        await g.goto(B+'ru/tandauly/');T('страница избранного',await g.locator('#flist .card:visible').count()==2);h=U.unquote(await g.get_attribute('#favsend','href'));T('текст избранного',h.count('sitemakerkz.com/tez-satu/ru/n/')==2,h)
        await g.goto(B+'n/107/');h=U.unquote(await g.get_attribute('.rc a.gr','href'));T('WhatsApp объекта','77058209040' in h and 'n/107/' in h and 'Самал-3' in h,h);print('   ',h[:230].replace('\n',' / '))
        await g.click('.vr [data-video]');T('видео',await g.locator('#vid iframe').get_attribute('src')=='https://www.instagram.com/reel/DgXUDS3xxiC/embed/');await g.keyboard.press('Escape');await g.wait_for_timeout(100);T('видео остановлено',await g.locator('#vid iframe').count()==0)
        m1=await g.inner_text('[data-m]');await g.fill('[name=dp]','50');m2=await g.inner_text('[data-m]');T('ипотека считает',m1!=m2 and m2.replace('\xa0',' ').startswith('403'),m1+' '+m2)
        await g.evaluate("localStorage.setItem('ts_lang','kk')");await g.goto(B+'satu/');await g.fill('[name=d]','Достық, Ақбура көшесі');await g.fill('[name=a]','140');await g.fill('[name=l]','8');await g.fill('[name=r]','4');await g.fill('[name=p]','35,5');await g.click('[name=s][value="1"]');t=await g.inner_text('#pv');T('сообщение продажи',t=='Сәлеметсіз бе, Әмірбек! Сатқым келеді: үй, Достық, Ақбура көшесі, 140 м², 8 сотық, 4 бөлме. Бағасы 35,5 млн ₸. Саудасы бар. Айырбас қараймын.',t)
        async with c.expect_page() as np: await g.click('#sform button[type=submit]')
        q=await np.value;T('открывает WhatsApp','wa.me/77058209040' in q.url or 'whatsapp' in q.url or 'chrome-error' in q.url,q.url);await q.close()
        await g.goto(B+'ru/satu/');await g.click('[name=k][value=flat]');T('лишние поля скрыты',not await g.is_visible('[data-f=l]') and await g.is_visible('[data-f=r]'))
        await g.goto(B+'tusirilim/');await g.click('[data-ph="samal-3-1"]');await g.wait_for_timeout(300);T('фото открылось',await g.evaluate("document.querySelector('#lb img').naturalWidth")>500);await g.keyboard.press('ArrowRight');T('листается','samal-3-2' in await g.get_attribute('#lb img','src'));await g.keyboard.press('Escape')
        await g.goto(B+'ipoteka/');n0=await g.inner_text('#mfit');await g.fill('[name=pay]','900');T('подбор по платежу',n0!=await g.inner_text('#mfit'),n0);print('   ',await g.inner_text('[data-max]'))
        await g.click('.hdr [data-open=set]');h=U.unquote(await g.get_attribute('.dev','href'));T('блок про похожий сайт','77476128411' in h and await g.is_visible('.dev'));await g.click('[data-set=theme] [data-v=dark]');T('тёмная тема',await g.evaluate("document.documentElement.dataset.theme")=='dark');await g.screenshot(path='/tmp/t_set.png')
        await g.goto(B);await g.wait_for_timeout(1200);await g.screenshot(path='/tmp/t_dark.png');await g.evaluate("document.querySelector('.sellb').scrollIntoView({behavior:'instant'})");await g.wait_for_timeout(900);await g.screenshot(path='/tmp/t_dark2.png');await c.close()
        # клик по ценнику
        c,g=await pg();await g.goto(B);await g.wait_for_timeout(1000);bx=await g.locator('#hmap canvas').bounding_box();await g.mouse.click(849,396);await g.wait_for_timeout(300);T('ценник открывает объект',await g.is_visible('#pop') and '50' in await g.inner_text('#pop .pr'));await g.screenshot(path='/tmp/t_pop.png')
        await g.evaluate("document.querySelector('.sellb').scrollIntoView({behavior:'instant'})");await g.wait_for_timeout(900);await g.screenshot(path='/tmp/t_sell.png');await g.evaluate("document.querySelector('.cnt').scrollIntoView({behavior:'instant'})");await g.wait_for_timeout(1200);await g.screenshot(path='/tmp/t_cnt.png');await c.close()
        c,g=await pg(390,844,device_scale_factor=2,is_mobile=True,has_touch=True);await g.goto(B+'katalog/');await g.tap('#fopen');await g.wait_for_timeout(400);await g.screenshot(path='/tmp/t_mf.png');await g.tap('.chk [value=dos]');await g.wait_for_timeout(100);s=await g.inner_text('#fshow');T('фильтр на телефоне',s.startswith('4'),s);await g.tap('#fshow');await g.wait_for_timeout(500);await g.screenshot(path='/tmp/t_mc.png');await g.goto(B+'tusirilim/');await g.wait_for_timeout(500);await g.screenshot(path='/tmp/t_mw.png');await g.goto(B+'n/107/');await g.wait_for_timeout(400);await g.screenshot(path='/tmp/t_mo.png');await c.close()
        # ссылки
        import os,re,glob
        miss=set()
        for f in glob.glob('../../tez-satu/**/index.html',recursive=True):
            for h in re.findall(r'(?:href|src)="([^"#?]+)',open(f).read()):
                if h.startswith(('http','tel','mailto','/')):continue
                q=os.path.normpath(os.path.join(os.path.dirname(f),h));
                if not(os.path.isfile(q) or os.path.isfile(q+'/index.html')):miss.add(h+' in '+f)
        T('все ссылки живые',not miss,list(miss)[:5]);T('нет ошибок в консоли',not err,err[:6]);await b.close()
asyncio.run(main())
