# Список фирм из поиска 2ГИС (обычные страницы сайта, без API-ключей).
# Вход: _tools/gis_fetch.json = {"queries": [["astana", "агентство недвижимости"], ...], "pages": 5, "debug": false}
# Выход: _tools/gis_out.json = [{city, q, id, name, rubrics, address, phones, insta, sites, rating, reviews, hours}]
import json, os, re, time, urllib.parse
import requests
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = json.load(open(os.path.join(ROOT, '_tools/gis_fetch.json'), encoding='utf-8'))
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
      'Accept-Language': 'ru-RU,ru;q=0.9'}
S = requests.Session(); S.headers.update(UA)
T0 = time.time()


def get(u):
    for t in range(3):
        try:
            r = S.get(u, timeout=40)
            if r.ok:
                return r.text
            print('HTTP', r.status_code, u)
            time.sleep(30 if r.status_code == 429 else 3)
        except Exception as e:
            print('ERR', u, e); time.sleep(3)
    return ''


ESC = {'n': '\n', 't': '\t', 'r': '\r', 'b': '\b', 'f': '\f', 'v': '\v', '0': '\0'}


def jsunesc(s):
    def rep(m):
        e = m.group(1)
        if e[0] == 'u':
            return chr(int(e[1:5], 16))
        if e[0] == 'x':
            return chr(int(e[1:3], 16))
        return ESC.get(e, e)
    return re.sub(r'\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)', rep, s, flags=re.S)


def state(html):
    m = re.search(r"initialState\s*=\s*JSON\.parse\('(.*?)'\)\s*;?\s*</script>", html, re.S)
    if not m:
        m = re.search(r"initialState\s*=\s*JSON\.parse\('(.*?)'\)", html, re.S)
    if not m:
        return None
    s = jsunesc(m.group(1))
    try:
        return json.loads(s)
    except Exception as e:
        print('json err', e, s[:200])
        return None


def walk(o, out):
    if isinstance(o, dict):
        if o.get('type') == 'branch' and o.get('name') and o.get('id'):
            out.append(o)
        for v in o.values():
            walk(v, out)
    elif isinstance(o, list):
        for v in o:
            walk(v, out)


def firm(o):
    ph, ig, sites = [], [], []
    for g in o.get('contact_groups') or []:
        for c in g.get('contacts') or []:
            t, v = c.get('type'), c.get('value') or c.get('text') or ''
            u = c.get('url') or ''
            if t == 'phone':
                ph.append(re.sub(r'\D', '', v))
            elif t == 'instagram' or 'instagram.com' in u:
                ig.append(u or v)
            elif t == 'website':
                sites.append(c.get('text') or u)
            elif t == 'whatsapp':
                ph.append(re.sub(r'\D', '', u.split('wa.me/')[-1].split('?')[0]))
    rv = o.get('reviews') or {}
    return dict(id=str(o.get('id', '')).split('_')[0], name=o.get('name'), rubrics=[r.get('name') for r in o.get('rubrics') or []],
                address=o.get('address_name') or (o.get('address') or {}).get('name', ''), phones=sorted(set(p for p in ph if p)),
                insta=sorted(set(ig)), sites=sorted(set(sites)), rating=rv.get('general_rating') or rv.get('rating'),
                reviews=rv.get('general_review_count') or rv.get('review_count') or rv.get('org_review_count'),
                hours=(o.get('schedule') or {}).get('comment') or '')


res, seen = [], set()
dbg = CFG.get('debug')
for city, q in CFG['queries']:
    for p in range(1, CFG.get('pages', 5) + 1):
        if time.time() - T0 > 38 * 60:
            break
        u = f'https://2gis.kz/{city}/search/{urllib.parse.quote(q)}' + (f'/page/{p}' if p > 1 else '')
        html = get(u)
        st = state(html) if html else None
        if dbg and p == 1:
            open(os.path.join(ROOT, f'_tools/gis_dbg_{city}.txt'), 'w', encoding='utf-8').write((html or '')[:4000] + '\n\n' + json.dumps(st, ensure_ascii=False)[:60000] if st else (html or '')[:20000])
        items = []
        if st:
            walk(st, items)
        n = 0
        for o in items:
            f = firm(o)
            k = f['id']
            if not k or k in seen:
                continue
            seen.add(k); n += 1
            f.update(city=city, q=q)
            res.append(f)
        print(city, q, p, 'html', len(html), 'state', bool(st), 'new', n)
        if n == 0:
            break
        time.sleep(1.5)
json.dump(res, open(os.path.join(ROOT, '_tools/gis_out.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('total', len(res))
