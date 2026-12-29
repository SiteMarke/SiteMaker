"""Обрезает надписи с кадров и складывает фото участков в shanyraq-jer/img. Исходники: папка с g/<код>/*.webp (аргументы)."""
import glob, os, sys
from PIL import Image
from data import ITEMS
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../shanyraq-jer/img'); os.makedirs(R, exist_ok=True)
for c, cr in {(i['code'], i['crop']) for i in ITEMS if i['code']}:
    fs = [f for d in sys.argv[1:] for f in glob.glob(f'{d}/{c}/?.webp')]; f = max(fs, key=os.path.getsize)
    im = Image.open(f).convert('RGB'); w, h = im.size; m = round(w * .012); im = im.crop((m, round(h * cr[0]), w - m, round(h * cr[1])))
    for sfx, ww in (('', 1200), ('-s', 620)):
        im.resize((ww, round(im.height * ww / im.width)), Image.LANCZOS).save(f'{R}/{c}{sfx}.webp', quality=78 if sfx else 80, method=6)
