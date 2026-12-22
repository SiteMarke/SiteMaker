# -*- coding: utf-8 -*-
"""Собрать партию демо.
  python3 _tools/an/build.py <рабочая папка> [slug ...] [--force]
В рабочей папке лежат spec.py (словарь V), orig/<slug>/ (исходные фото) и g/<slug>/<КОД>/<n>.webp (слайды каруселей).
Чужую папку demo/<slug>, которая уже есть в репозитории, не трогает; пересобрать свою — с ключом --force."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); a = sys.argv[1:]; force = '--force' in a; a = [x for x in a if x != '--force']
if not a: sys.exit(__doc__)
work = os.path.abspath(a[0]); sys.path[:0] = [work, HERE]
import anlib, spec                                                                   # noqa: E402
total = 0; stop = []
for s in a[1:] or list(spec.V):
    if not force and subprocess.run(['git', '-C', anlib.ROOT, 'ls-files', f'demo/{s}'], capture_output=True, text=True).stdout.strip(): stop.append(s); continue
    r = anlib.build(s, spec.V[s], work); total += r['kb']
    print(f"{s}: объектов {r['items']}, с фото {r['with_photo']}, фото {r['kb']} КБ" + ('  ← тяжело, уменьшите число фото' if r['kb'] > 1500 else ''))
print(f'всего фото {total / 1024:.1f} МБ')
if stop: print('ПРОПУЩЕНЫ, такие папки уже есть:', ', '.join(stop))
