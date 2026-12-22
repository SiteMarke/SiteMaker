# -*- coding: utf-8 -*-
"""Есть ли уже такое агентство среди сделанных сайтов и демо. Сверяет телефон, Instagram и название.
  python3 _tools/an/seen.py 77774103326 @apart_expert_astana1 "Apart-Expert"
Можно передать много значений сразу; строки «нет» означают, что совпадений не найдено."""
import glob, os, re, sys
from drop import H, load            # отпечатки компаний, чьи демо уже убраны с сайта
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
tel, ig, nm = {}, {}, {}
norm = lambda s: re.sub(r'[\W_]+', '', s.lower())
for p in glob.glob(ROOT + '/demo/*/index.html') + glob.glob(ROOT + '/*/index.html'):
    d = os.path.relpath(os.path.dirname(p), ROOT); h = open(p, encoding='utf-8', errors='ignore').read()
    if d.split('/')[0] in ('kz', 'uslugi', 'blog', 'crm', 'data', 'goroda', 'portfolio'): continue
    for x in re.findall(r'(?<!\d)(?:\+?7|8)[\s\-‒–()]*7\d{2}[\s\-‒–()]*\d{3}[\s\-‒–]*\d{2}[\s\-‒–]*\d{2}(?!\d)', h): tel.setdefault(re.sub(r'\D', '', x)[-10:], set()).add(d)
    for x in re.findall(r'instagram\.com/([A-Za-z0-9_.]{3,30})', h) + re.findall(r'"insta2?":\s*"([A-Za-z0-9_.]{3,30})"', h):
        if x not in ('p', 'reel', 'reels', 'explore', 'stories'): ig.setdefault(x.lower().rstrip('.'), set()).add(d)
    m = re.search(r'<title>(.*?)</title>', h, re.S)
    if m: nm[d] = m[1].strip()
arc = set(load()['k'])
OWN = {'7476128411'}                      # номер владельца SiteMaker стоит на всех сайтах
for q in sys.argv[1:]:
    n = re.sub(r'\D', '', q); r = set()
    if len(n) >= 10 and not re.search(r'[A-Za-zА-Яа-я]', q): r = set() if n[-10:] in OWN else tel.get(n[-10:], set())
    elif q.startswith('@') or re.fullmatch(r'[a-z0-9_.]{4,30}', q): r = ig.get(q.lstrip('@').lower(), set())
    if not r and re.search(r'[A-Za-zА-Яа-яӘ-ӿ]{4,}', q) and not q.startswith('@'):
        k = norm(q); r = {d for d, x in nm.items() if len(k) > 4 and k in norm(x)}
    old = not r and ((len(n) >= 10 and n[-10:] not in OWN and H('t', n[-10:]) in arc) or H('i', q.lstrip('@').lower()) in arc or (len(norm(q)) > 3 and H('n', norm(q)) in arc))
    print(q, '→', ', '.join(sorted(r)[:6]) if r else 'уже работали, демо убрано' if old else 'нет')
if len(sys.argv) < 2: print(f'в базе: {len(nm)} сайтов, {len(tel)} телефонов, {len(ig)} аккаунтов Instagram')
