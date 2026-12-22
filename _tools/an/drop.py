# -*- coding: utf-8 -*-
"""Убрать старые демо с сайта так, чтобы их можно было вернуть.
  python3 _tools/an/drop.py <slug> ...               показать, сколько места освободится и что мешает
  python3 _tools/an/drop.py --yes <slug> ...         вместо сайта и кабинета поставить страницу «Ведутся технические работы», фото убрать
  python3 _tools/an/drop.py --yes --gone <slug> ...  убрать папку целиком (для папок, где сайта нет)
  python3 _tools/an/drop.py --back <slug> ...        вернуть демо из истории git
Не трогает демо, на которые ссылаются страницы сайта (портфолио и другие). После команды нужен обычный commit и push.
archive.json помнит, из какого коммита возвращать, и отпечатки компаний: по ним seen.py узнаёт, с кем уже работали."""
import glob, hashlib, html, json, os, re, shutil, subprocess, sys, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); ARC = HERE + '/archive.json'
norm = lambda s: re.sub(r'[\W_]+', '', s.lower())
H = lambda kind, s: hashlib.sha256(f'an:{kind}:{s}'.encode()).hexdigest()[:20]
OWN = {'7476128411'}

def git(*a, ok=False):
    r = subprocess.run(['git', '-C', ROOT, *a], capture_output=True, text=True)
    if r.returncode and not ok: sys.exit('git ' + ' '.join(a) + '\n' + r.stderr)
    return r.returncode == 0 if ok else r.stdout.strip()

def load():
    a = json.load(open(ARC, encoding='utf-8')) if os.path.exists(ARC) else {}
    return {'about': 'Демо, убранные с сайта. from: из какого коммита вернуть. k: отпечатки компаний для seen.py.', 'from': a.get('from', {}), 'k': a.get('k', [])}

def save(a):
    a['k'] = sorted(set(a['k'])); a['from'] = dict(sorted(a['from'].items()))
    json.dump(a, open(ARC, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)

def brand(page):
    """Название компании из заголовка демо."""
    m = re.search(r'<title>(.*?)</title>', page, re.S); t = html.unescape(m[1].strip()) if m else ''
    t = re.split(r'\s[—–|]\s|:|,', t)[0].strip(); q = re.fullmatch(r'АН «(.+)»', t)
    return q[1] if q else t.strip('«»"')

def keys(page):
    """Отпечатки телефонов, Instagram и названия с главной страницы демо."""
    out = set()
    for x in re.findall(r'(?<!\d)(?:\+?7|8)[\s\-‒–()]*7\d{2}[\s\-‒–()]*\d{3}[\s\-‒–]*\d{2}[\s\-‒–]*\d{2}(?!\d)', page):
        t = re.sub(r'\D', '', x)[-10:]
        if t not in OWN: out.add(H('t', t))
    for x in re.findall(r'instagram\.com/([A-Za-z0-9_.]{3,30})', page) + re.findall(r'"insta2?":\s*"([A-Za-z0-9_.]{3,30})"', page):
        if x not in ('p', 'reel', 'reels', 'explore', 'stories'): out.add(H('i', x.lower().rstrip('.')))
    b = brand(page)
    for x in {b, re.sub(r'(?i)^(агентство недвижимости|адвокат|юрист)\s+', '', b)}:
        if len(norm(x)) > 3: out.add(H('n', norm(x)))
    return out

def users(slugs):
    """Какие страницы сайта ссылаются на эти демо."""
    hit = {s: [] for s in slugs}; rx = {s: re.compile(r'(?<![a-z0-9-])demo/' + re.escape(s) + r'(?![a-z0-9-])') for s in slugs}
    for d, ds, fs in os.walk(ROOT):
        ds[:] = [x for x in ds if x not in ('.git', '_tools', 'node_modules')]
        for f in fs:
            if not f.endswith(('.html', '.js', '.json', '.css', '.xml', '.txt')): continue
            p = os.path.join(d, f); rel = os.path.relpath(p, ROOT); t = open(p, encoding='utf-8', errors='ignore').read()
            if 'demo/' not in t: continue
            for s in slugs:
                if not rel.startswith(f'demo/{s}/') and rx[s].search(t): hit[s].append(rel)
    return hit

def works(slug, name):
    text = f'Здравствуйте! Хочу снова посмотреть пример сайта «{name}»: https://sitemakerkz.com/demo/{slug}/'
    t = open(HERE + '/tpl/works.html', encoding='utf-8').read()
    return t.replace('{{NAME}}', html.escape(name)).replace('{{WA}}', urllib.parse.quote(text, safe=''))

def back(slugs):
    a = load()
    for s in slugs:
        c = a['from'].get(s)
        if not c: print('не знаю, откуда вернуть:', s); continue
        if not git('cat-file', '-e', c + '^{commit}', ok=True): git('fetch', '-q', '--depth', '1', 'origin', c)
        shutil.rmtree(f'{ROOT}/demo/{s}', ignore_errors=True); git('checkout', c, '--', f'demo/{s}'); del a['from'][s]; print('возвращено:', s)
    save(a)

def drop(slugs, yes, gone):
    size = lambda p: sum(os.path.getsize(f) for f in glob.glob(p + '/**/*', recursive=True) if os.path.isfile(f))
    used = users(slugs); a = load(); tot = n = 0; base = git('merge-base', 'HEAD', 'origin/main')
    for s in slugs:
        p = f'{ROOT}/demo/{s}'; idx = p + '/index.html'
        if not os.path.isdir(p): print('нет папки:', s); continue
        if used[s]: print(f'ОСТАВЛЕНО {s}: на него ссылается', ', '.join(used[s][:3])); continue
        page = open(idx, encoding='utf-8', errors='ignore').read() if os.path.exists(idx) else ''
        if 'name="sitemaker" content="works"' in page: print('уже убрано:', s); continue
        if not page and not gone: print('ОСТАВЛЕНО', s + ': сайта в папке нет, для таких нужен ключ --gone'); continue
        if not git('diff', '--quiet', base, '--', f'demo/{s}', ok=True) or git('status', '--porcelain', '--', f'demo/{s}'): print('ОСТАВЛЕНО', s + ': есть неотправленные правки, сначала push'); continue
        tot += size(p); n += 1
        if not yes: continue
        cab = os.path.exists(p + '/admin.html'); a['k'] += keys(page); a['from'][s] = base; shutil.rmtree(p)
        if gone: continue
        os.makedirs(p); w = works(s, brand(page))
        for f in ['index.html'] + ['admin.html'] * cab: open(f'{p}/{f}', 'w', encoding='utf-8').write(w)
    if yes: save(a)
    print('Убрано' if yes else 'Можно убрать', n, 'папок,', round(tot / 1e6, 1), 'МБ')

if __name__ == '__main__':
    F = {x for x in sys.argv[1:] if x.startswith('--')}; S = [x.strip('/').split('/')[-1] for x in sys.argv[1:] if not x.startswith('--')]
    if not S or F - {'--yes', '--gone', '--back'}: sys.exit(__doc__)
    back(S) if '--back' in F else drop(S, '--yes' in F, '--gone' in F)
