# Полный проход: клиент на сайте, руководитель и сотрудник в CRM. Настоящий серверный код на местной базе.
# Сначала ./srv.sh, потом python3 e2e.py. Нужны Playwright, Pillow и Chrome.
import json, os, re, time
from playwright.sync_api import sync_playwright
def pic(n, w=3000, h=4000): # проверочное фото: полосы и круг, чтобы сжатие и поворот было видно
    from PIL import Image, ImageDraw; im=Image.new('RGB',(w,h),(210-n*30,190,150+n*20)); d=ImageDraw.Draw(im); [d.rectangle((0,y,w,y+60),fill=(90+n*30,120,160)) for y in range(0,h,240)]; d.ellipse((w//4,h//3,w*3//4,h//3+w//2),fill=(250,205,90)); im.save(f'/tmp/up{n}.jpg',quality=88)
def new(b, vw=390, vh=844, m=True, dark=False, st=None):
    c = b.new_context(service_workers='block', viewport={'width':vw,'height':vh}, device_scale_factor=2 if m else 1, is_mobile=m, has_touch=m, locale='ru-RU', timezone_id='Asia/Almaty', storage_state=st)
    pg = c.new_page(); pg.on('pageerror', lambda e: print('ОШИБКА СТРАНИЦЫ', str(e)[:700])); pg.on('console', lambda m: print('консоль', m.text[:300]) if m.type=='error' else None)
    if dark: pg.add_init_script("localStorage.setItem('ur_th','\"dark\"')")
    return c, pg
S='http://127.0.0.1:8096/'; B=S+'crm/'; ok=bad=0
def t(name, v, x=''):
    global ok,bad
    if v: ok+=1; print('  +', name)
    else: bad+=1; print('  НЕ ТАК:', name, x)
def wt(pg, f, ms=6000):
    e=time.time()+ms/1000
    while time.time()<e:
        try:
            if f(): return True
        except Exception as x: pass
        pg.wait_for_timeout(100)
    return False
def txt(pg, s='#v'): return pg.inner_text(s).replace('\u00a0',' ')
def go(pg, h): pg.evaluate(f"location.hash='#/{h}'"); pg.wait_for_timeout(350)
def lead(vis, kind, **k): 
    r=vis.request.post('http://127.0.0.1:8787/lead', data=json.dumps({'k':kind,**k}), headers={'Content-Type':'application/json'}); return r.json()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--disable-background-networking'])
    v, vp = new(b); o, op = new(b); s, sp = new(b)
    for c in (o,s): c.route('https://wa.me/**', lambda r: r.abort()); 
    for c in (o,s): c.route('https://tile.openstreetmap.org/**', lambda r: r.abort())
    print('Вход руководителя'); op.goto(B+'#setup=proba-code'); op.wait_for_selector('[name=pw]'); op.fill('[name=n]','Асель'); op.fill('[name=pw]','123'); op.click('[type=submit]'); wt(op, lambda: op.is_visible('.er')); t('короткий пароль не проходит', 'не короче 8' in txt(op,'.er'), txt(op,'.er')); op.fill('[name=pw]','asel-2026-uyut'); op.click('.pwf .ib'); t('глазок показывает пароль', op.get_attribute('[name=pw]','type')=='text'); op.click('[type=submit]'); op.wait_for_selector('.hi'); t('вошла', 'Асель' in txt(op)); t('код из адреса убран', 'setup' not in op.url)
    t('ссылка первого входа одноразовая', vp.request.post('http://127.0.0.1:8787/setup', data=json.dumps({'code':'proba-code','check':1}), headers={'Content-Type':'application/json'}).status==403)

    print('Сотрудники'); go(op,'team'); op.click('.tpa [data-a=stnew]'); op.fill('dialog [name=n]','Айгерим'); op.fill('dialog [name=ph]','87010000001'); op.click('dialog .go'); wt(op, lambda: op.locator('dialog .pw').count()); pw=op.inner_text('dialog .pw'); t('пароль выдан сразу', len(pw)==9, pw); href=op.get_attribute('dialog a.wa','href'); t('в сообщении ссылка и пароль', pw in href and 'uyut-uralsk' in href); op.click('dialog [data-x]'); op.wait_for_timeout(500); t('сотрудник в списке','Айгерим' in txt(op))
    op.click('.tpa [data-a=stnew]'); op.fill('dialog [name=n]','Нурлан'); op.fill('dialog [name=ph]','+7 701 000 00 02'); op.locator('dialog .sw', has_text='Проверять объекты').click(); op.click('dialog .go'); wt(op, lambda: op.locator('dialog .pw').count()); pw2=op.inner_text('dialog .pw'); op.click('dialog [data-x]'); op.wait_for_timeout(400)
    op.click('.tpa [data-a=stnew]'); op.fill('dialog [name=n]','Дубль'); op.fill('dialog [name=ph]','87010000002'); op.click('dialog .go'); wt(op, lambda: op.is_visible('dialog .er')); t('занятый номер не проходит','уже занят' in txt(op,'dialog .er')); op.go_back(); op.wait_for_timeout(400); t('«назад» закрывает окно, а не страницу', op.locator('dialog').count()==0 and op.url.endswith('#/team'), op.url)

    print('Вход сотрудника'); sp.goto(B); sp.wait_for_selector('[name=ph]'); sp.click('[name=ph]'); sp.keyboard.type('87010000001'); t('маска номера', sp.input_value('[name=ph]')=='+7 701 000 00 01', sp.input_value('[name=ph]')); sp.fill('[name=pw]','nepravilno'); sp.click('[type=submit]'); wt(sp, lambda: sp.is_visible('.er')); t('чужой пароль не проходит','Неверный' in txt(sp,'.er')); sp.fill('[name=pw]',pw); sp.click('[type=submit]'); sp.wait_for_selector('.hi'); go(sp,'more'); x=txt(sp); t('у сотрудника нет отчёта, сайта и журнала', 'Отчёт' not in x and 'Журнал' not in x and 'Контакты, часы' not in x)

    print('Заявка с сайта'); vp.goto(S); vp.evaluate("document.querySelector('#pick').scrollIntoView()"); f='#pick [data-form=pick] '; vp.click(f+'input[name=rooms][value="2"]'); vp.click(f+'input[name=fl][value=nn]'); vp.fill(f+'[name=n]','Гульнар'); vp.fill(f+'[name=ph]','87770001122'); vp.click(f+'.go'); vp.wait_for_selector('#pick .dn'); no=re.search(r'№ (\d+)', txt(vp,'#pick .dn')).group(1); t('сайт показал номер заявки', no=='101', no)
    op.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); sp.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); go(op,'today'); go(sp,'today')
    t('заявка у руководителя', wt(op, lambda: 'Гульнар' in txt(op))); t('и у сотрудника', wt(sp, lambda: 'Гульнар' in txt(sp))); t('счётчик на вкладке', op.inner_text('.tb [data-n=leads] i')=='1')
    sp.click('.lr [data-a=take]'); wt(sp, lambda: '#/lead/' in sp.url); t('«Беру» открывает карточку', '#/lead/' in sp.url and 'Айгерим' in txt(sp)); lid=sp.url.split('/lead/')[1]
    op.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); go(op,'lead/'+lid); t('руководитель видит, кто взял', wt(op, lambda: 'Взяли заявку' in txt(op) and 'Айгерим' in txt(op)))
    t('подходящие квартиры найдены', 'Гагарина, 41' in txt(sp) and 'Подходят из базы' in txt(sp)); t('первый и последний этаж не предложены', 'мкр Астана, 9' not in txt(sp) and 'Кердери' not in txt(sp))
    t('ссылка WhatsApp с подборкой', '%D0%9B%D0%B0%D1%80%D0%B8%D0%BD%D0%B0' in (sp.get_attribute('[data-send] [data-go]','href') or ''))
    with s.expect_page() as np: sp.click('[data-send] [data-go]')
    u=np.value.url; np.value.close(); wt(sp, lambda: 'Отправили объект' in txt(sp)); t('объект отправлен и записан в историю','Отправили объект' in txt(sp))
    sp.fill('.nt textarea','Смотрит две квартиры, решает муж'); sp.click('.nt [type=submit]'); t('заметка в истории', wt(sp, lambda: 'решает муж' in txt(sp,'.hs')))
    print('Показ'); sp.click('.eq3 [data-t=show]'); sp.wait_for_selector('dialog'); sp.click('dialog [name=dq] >> nth=1'); sp.click('dialog .go'); wt(sp, lambda: sp.is_visible('dialog .er')); t('без времени не сохраняет','время' in txt(sp,'dialog .er')); sp.fill('dialog [name=tm]','15:30'); sp.select_option('dialog [name=ob]','8'); sp.click('dialog .go'); wt(sp, lambda: sp.locator('dialog .cp').count()); m=sp.input_value('dialog .cp'); t('готов текст клиенту','15:30' in m and 'Гагарина, 41' in m and 'Айгерим' in m, m); sp.click('dialog [data-x] >> nth=0'); sp.wait_for_timeout(500); t('этап стал «Показ»', sp.inner_text('.riv [aria-pressed=true]')=='Показ')
    op.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); go(op,'calendar'); op.click('.wkd [aria-pressed=true] + button') if op.locator('.wkd [aria-pressed=true] + button').count() else None; op.wait_for_timeout(300); t('показ в календаре руководителя', wt(op, lambda: '15:30' in txt(op,'.dayl')), txt(op,'.dayl')[:200])
    sp.click('.tr .ck'); sp.wait_for_selector('dialog'); sp.click('dialog input[value="Думает"]'); sp.fill('dialog [name=x]','хочет торг'); sp.click('dialog .go'); t('итог показа в истории', wt(sp, lambda: 'Думает. хочет торг' in txt(sp,'.hs'))); t('поставлен звонок на завтра','Позвонить после показа' in txt(sp))

    print('Объект из текста'); go(sp,'edit/new'); ad='''🔑 ПРОДАЁТСЯ 3-КОМНАТНАЯ КВАРТИРА

📍 Район: ТЭЦ, 22-я школа
Адрес: ул. Гагарина, 5
Материал стен: кирпич
Год постройки: 2008
Этаж: 4/9
Общая площадь: 72,5 м²
Кухня: 11 м²
Санузел: раздельный
Ремонт: хороший

Светлая квартира на две стороны, окна во двор.

💰 Цена: 24 500 000 ₸
Рассмотрим ипотеку, торг
📲 +7 778 105 69 69
Агентство недвижимости «Уют»'''
    sp.fill('#ad',ad); sp.click('[data-a=parse]'); sp.wait_for_timeout(500); g=lambda n: sp.input_value(f'#ed [name={n}]'); t('поля заполнились', [g('area'),g('kit'),g('floor'),g('floors'),g('year'),g('addr'),g('lm'),g('dist')]==['72,5','11','4','9','2008','ул. Гагарина, 5','ТЭЦ, 22-я школа','tec'], [g('area'),g('kit'),g('floor'),g('floors'),g('year'),g('addr'),g('lm'),g('dist')]); t('цена и торг', g('price').replace(' ','').replace('\u00a0','')=='24500000' and sp.is_checked('#ed [name=barg]') and sp.is_checked('#ed [name=mort]'), g('price')); t('комнаты', sp.is_checked('#ed [name=rooms][value="3"]')); t('описание','Светлая' in g('tx'), g('tx'))
    [pic(n) for n in (2,3,4)]
    sp.set_input_files('#fi',[f'/tmp/up{n}.jpg' for n in (2,3,4)]); t('три фото загрузились', wt(sp, lambda: sp.locator('#ph button').count()==3 and sp.locator('#ph .wt').count()==0, 40000));
    sp.click('#ph button >> nth=2'); sp.wait_for_selector('dialog'); sp.click('dialog input[value=bed]'); sp.click('dialog [data-v=first]'); sp.wait_for_timeout(500); t('обложка и подпись', 'спальня' in sp.inner_text('#ph button >> nth=0').lower(), sp.inner_text('#ph button >> nth=0'))
    sp.fill('#ed [name=on]','Хозяин Болат'); sp.fill('#ed [name=op]','87020000003'); sp.fill('#ed [name=com]','2%')
    sp.click('[data-a=point]'); sp.wait_for_selector('.pmw'); sp.wait_for_timeout(500); w=txt(sp,'[data-w]'); t('карта говорит, где метка','Рядом: ТЭЦ' in w, w); sp.click('dialog [data-v=ok]'); sp.wait_for_timeout(500); t('точка стоит','стоит' in txt(sp,'[data-pt]'))
    go(sp,'leads'); go(sp,'edit/new'); t('черновик не потерялся','Продолжаем' in txt(sp) and g('addr')=='ул. Гагарина, 5' and sp.locator('#ph button').count()==3)
    sp.click('.sv [value=on]'); t('объект на сайте', wt(sp, lambda: '#/object/38' in sp.url), sp.url); sp.wait_for_timeout(900); t('подсказка, что дальше', sp.locator('dialog').count()==1 and 'Объект на сайте' in txt(sp,'dialog')); sp.click('dialog [data-a=adtext]'); sp.wait_for_timeout(300); m=sp.input_value('dialog .cp'); t('текст объявления собран в стиле агентства',m.startswith('🔑 Продаётся 3-комнатная квартира') and '24 500 000' in m and '?id=38' in m and 'Район: ТЭЦ, 22-я школа' in m, m[:400]); sp.click('dialog [data-v=kk]'); m=sp.input_value('dialog .cp'); t('и на казахском','сатылады' in m and 'Мекенжайы' in m, m[:300]); sp.go_back(); sp.wait_for_timeout(300); sp.go_back(); sp.wait_for_timeout(400); t('два окна закрылись по одному', sp.locator('dialog').count()==0 and '#/object/38' in sp.url, sp.url)
    t('хозяин виден тому, кто ведёт','Болат' in txt(sp))
    vp.goto(S+'kupit/'); t('клиент видит новую квартиру', wt(vp, lambda: 'ул. Гагарина, 5' in txt(vp,'main'))); vp.goto(S+'o/?id=38'); t('страница квартиры открылась', wt(vp, lambda: '24 500 000' in txt(vp,'main') and 'ТЭЦ' in txt(vp,'main'))); t('телефона хозяина на сайте нет','Болат' not in vp.content() and '0000003' not in vp.content()); vp.wait_for_timeout(600); t('фото грузятся', vp.evaluate("[...document.querySelectorAll('.gl img')].every(i=>i.naturalWidth>0)"))
    data=vp.request.get('http://127.0.0.1:8787/data').text(); t('и в данных сайта нет', 'Болат' not in data and '"pv"' not in data)

    print('Второй сотрудник с проверкой'); s2, s2p = new(b); s2p.goto(B); s2p.wait_for_selector('[name=ph]'); s2p.fill('[name=ph]','87010000002'); s2p.fill('[name=pw]',pw2); s2p.click('[type=submit]'); s2p.wait_for_selector('.hi'); go(s2p,'leads'); t('чужих заявок не видит','Гульнар' not in txt(s2p)); go(s2p,'object/38'); t('объект видит, хозяина нет','Гагарина, 5' in txt(s2p) and 'Болат' not in txt(s2p)); go(s2p,'edit/38'); t('чужой объект не правит','другого сотрудника' in txt(s2p))
    go(s2p,'edit/new'); s2p.click('#ed input[name=kind][value=house]'); s2p.click('#ed input[name=rooms][value="4"]'); s2p.fill('#ed [name=area]','140'); s2p.fill('#ed [name=land]','8'); s2p.fill('#ed [name=price]','55'); s2p.select_option('#ed [name=dist]','zach'); s2p.set_input_files('#fi','/tmp/up2.jpg'); wt(s2p, lambda: s2p.locator('#ph .wt').count()==0 and s2p.locator('#ph button').count()==1, 20000); s2p.click('.sv [value=on]'); t('уходит на проверку', wt(s2p, lambda: '#/object/39' in s2p.url and 'На проверке' in txt(s2p)), s2p.url)
    d=json.loads(vp.request.get('http://127.0.0.1:8787/data').text()); t('на сайте его ещё нет', all(x['id']!=39 for x in d['objs'])); op.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); go(op,'today'); t('руководитель видит «Ждут проверки»', wt(op, lambda: 'Ждут вашей проверки' in txt(op))); go(op,'object/39'); op.click('.ak [data-st=on]'); wt(op, lambda: op.inner_text('.riv [aria-pressed=true]')=='На сайте'); d=json.loads(vp.request.get('http://127.0.0.1:8787/data').text()); x=[x for x in d['objs'] if x['id']==39]; t('после проверки на сайте, цена 55 млн', x and x[0]['price']==55000000, x and x[0].get('price'))
    print('Цена, сделка, отчёт'); go(op,'object/39'); op.click('[data-a=price]'); op.fill('dialog [name=price]','52,5'); t('подсказка под полем','52 500 000' in txt(op,'dialog .ch1')); op.click('dialog .go'); wt(op, lambda: op.locator('dialog').count()==0); vp.goto(S+'o/?id=39'); t('на сайте «Цена снижена»', wt(vp, lambda: 'Цена снижена' in txt(vp,'main') and '55 000 000' in txt(vp,'main')))
    go(sp,'lead/'+lid); sp.click('.riv [data-st=dep]'); sp.wait_for_timeout(500);
    if sp.locator('dialog').count(): sp.fill('dialog [name=x]','200 000'); sp.click('dialog .go')
    wt(sp, lambda: sp.inner_text('.riv [aria-pressed=true]')=='Задаток'); sp.click('.riv [data-st=won]'); sp.wait_for_selector('dialog'); sp.fill('dialog [name=sum]','28,5'); sp.fill('dialog [name=com]','570 000'); sp.click('dialog .go'); t('сделка записана', wt(sp, lambda: 'Сделка на 28 500 000' in txt(sp) and '570 000' in txt(sp)), txt(sp)[:300])
    op.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); go(op,'report'); t('в отчёте комиссия', wt(op, lambda: '570 000' in txt(op)), txt(op)[:300]); t('посетители посчитаны', wt(op, lambda: re.search(r'[1-9]\d* зашли на сайт', txt(op))), txt(op,'#hits')[:100])
    with op.expect_download() as dl: op.click('[data-a=csv][data-k=ld]')
    c=open(dl.value.path(),encoding='utf-8-sig').read(); t('таблица заявок скачалась','Гульнар' in c and '28500000' in c, c[:200])
    print('Контакты сайта'); go(op,'site'); op.fill('#cf [name=insta]','https://www.instagram.com/uyut_uralsk_new/?hl=ru'); op.fill('#cf [name=b6]','15:00'); op.click('#cf .sv .bt'); wt(op, lambda: 'Сохранили' in op.inner_text('body')); vp.goto(S+'kontakty/'); t('сайт показал субботу и Instagram', wt(vp, lambda: 'Сб 10:00–15:00' in txt(vp,'body') and vp.locator('a[href*="instagram.com/uyut_uralsk_new"]').count()>0), txt(vp,'main')[:300])
    op.wait_for_timeout(300); op.click('[data-opt] input[value=turn]'); op.wait_for_timeout(700); r=lead(vp,'call',ph='87770005555',n='Очередь'); op.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); go(op,'leads'); t('заявка по очереди сразу с ответственным', wt(op, lambda: 'Очередь' in txt(op)) and re.search(r'№ 102, Сайт, (Айгерим|Нурлан)', txt(op)), txt(op)[:400])
    print('Отключение'); go(op,'team'); op.locator('.tmc', has_text='Нурлан').locator('[data-a=stedit]').click(); op.click('dialog [data-v=off]'); op.wait_for_timeout(500); op.click('dialog >> nth=-1 >> [data-v="1"]'); wt(op, lambda: 'Вход отключён' in txt(op)); s2p.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); t('отключённого выкинуло', wt(s2p, lambda: s2p.locator('.gt').count()==1)); s2p.fill('[name=ph]','87010000002'); s2p.fill('[name=pw]',pw2); s2p.click('[type=submit]'); wt(s2p, lambda: s2p.is_visible('.er')); t('и обратно не пустило','отключён' in txt(s2p,'.er'), txt(s2p,'.er'))
    print('Пароль и поиск'); go(sp,'me'); sp.click('[data-a=ppass]'); sp.fill('dialog [name=old]',pw); sp.fill('dialog [name=pw]','aigerim-novyi'); sp.click('dialog .go'); t('пароль поменялся, вход остался', wt(sp, lambda: sp.locator('dialog').count()==0) and sp.locator('.prf').count()==1); go(op,'today'); op.click('[data-a=find]'); op.fill('dialog input','0001122'); t('поиск по кусочку номера', wt(op, lambda: 'Гульнар' in txt(op,'dialog'))); op.click('dialog a.lrm'); t('из поиска в карточку', wt(op, lambda: '#/lead/' in op.url and op.locator('dialog').count()==0), op.url)
    print('Отказ и удаление'); r=lead(vp,'ask',ph='87770006666',n='Спам',x='просто так'); op.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); go(op,'leads'); wt(op, lambda: 'Спам' in txt(op)); op.locator('.lrm', has_text='Спам').click(); op.wait_for_timeout(400); op.click('.rgt [data-st=lost]'); op.click('dialog input[value="Просто спрашивал"]'); op.click('dialog .go'); t('отказ с причиной', wt(op, lambda: 'Отказ: Просто спрашивал' in txt(op))); op.click('[data-a=ledit]'); op.click('dialog [data-v=del]'); op.wait_for_timeout(500); op.click('dialog >> nth=-1 >> [data-v="1"]'); t('заявка удалена', wt(op, lambda: op.url.endswith('#/leads') and 'Спам' not in txt(op)), op.url)
    go(op,'log'); t('журнал ведётся', wt(op, lambda: 'удалил(а) заявку' in txt(op) and 'отключил(а) сотрудника Нурлан' in txt(op)))
    b.close()
print('верно', ok, 'ошибок', bad)
