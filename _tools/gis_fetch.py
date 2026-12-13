# Скачивает карточки 2ГИС (контакты, график, отзывы) для лидов: _tools/gis_ids.json = [["city","firm_id"], ...]
import json, os, re, time, requests
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDS = json.load(open(os.path.join(ROOT, '_tools/gis_ids.json')))
OUT = os.path.join(ROOT, '_tools/gis_out'); os.makedirs(OUT, exist_ok=True)
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'Accept-Language': 'ru-RU,ru;q=0.9'}
def arr(h, i):
    j = h.index('[', i); d = 0; ins = False; k = j
    while k < len(h):
        ch = h[k]
        if ins:
            if ch == '\\': k += 1
            elif ch == '"': ins = False
        elif ch == '"': ins = True
        elif ch in '[{': d += 1
        elif ch in ']}':
            d -= 1
            if not d: break
        k += 1
    return h[j:k + 1], k
for city, fid in IDS:
    fn = os.path.join(OUT, fid + '.json')
    if os.path.exists(fn): continue
    o = {'city': city, 'id': fid}
    try:
        h = requests.get(f'https://2gis.kz/{city}/firm/{fid}', headers=UA, timeout=40).text
        o['title'] = (re.search(r'<title>([^<]*)', h) or [None, ''])[1]
        i = h.find('"contact_groups"')
        if i > 0:
            s, _ = arr(h, i); o['contact_groups'] = json.loads(s)
        for k in ('address_name', 'address_comment', 'general_rating', 'general_review_count', 'name'):
            m = re.search(r'"%s":("(?:[^"\\]|\\.)*"|[\d.]+)' % k, h)
            if m: o[k] = json.loads(m.group(1))
        m = re.search(r'"rubrics":(\[[^\]]*\])', h)
        if m:
            try: o['rubrics'] = [r.get('name') for r in json.loads(m.group(1))]
            except Exception: pass
        time.sleep(1)
        h = requests.get(f'https://2gis.kz/{city}/firm/{fid}/tab/reviews', headers=UA, timeout=40).text
        h = h.replace('\\\\"', '\\"').replace("\\'", "'")
        revs = []; p = 0
        while True:
            i = h.find('"items":[{"additional_data"', p)
            if i < 0: break
            s, p = arr(h, i)
            try:
                for x in json.loads(s):
                    revs.append({'t': x.get('text'), 'r': x.get('rating'), 'n': (x.get('user') or {}).get('name', ''), 'd': (x.get('date_created') or '')[:10],
                                 'ans': ((x.get('official_answer') or {}).get('text') or '')[:400]})
            except Exception as e:
                print('parse', fid, e)
        o['reviews'] = revs
        print(fid, o.get('title', '')[:60], len(revs), flush=True)
    except Exception as e:
        print('ERR', fid, e, flush=True); o['err'] = str(e)
    json.dump(o, open(fn, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    time.sleep(1.5)
