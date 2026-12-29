# складывает карту Уральска в один файл: src/geo-data.mjs. raw/osm.txt и raw/poi.txt взяты из OpenStreetMap 29.12.2026
import re
S=open('raw/osm.txt',encoding='utf-8').read().replace('\n',''); P={}
for m in re.finditer(r'@@([A-Z0-9]+) (.*?)(?=@@)',S): P[m.group(1)]=m.group(2)
q=lambda s:"'"+s.replace("'","\\'")+"'"; items=lambda k:[x for x in P[k].split('!') if x]
js="// Данные карты: © участники OpenStreetMap, лицензия ODbL. Собрано 29.12.2026.\n// Точки сжаты: сдвиги по 5 метров, начало в точке 51.285 с. ш., 51.29 в. д.\n"
js+="export const WATER = ["+', '.join(q(x.split(':',1)[1]) for x in items('WATER'))+"];\n"
js+="export const RIV = ["+', '.join('['+q(a)+', '+q(b)+']' for a,b in (x.split('=',1) for x in items('RV')))+"]; // середины рек, для подписей\n"
js+="export const WOOD = ["+', '.join(q(x.split('=',1)[1]) for x in items('PK') if x[0]=='w')+"];\nexport const PARK = ["+', '.join(q(x.split('=',1)[1]) for x in items('PK') if x[0]=='p')+"];\n"
for n in ('R1','R2','R3','R4','RL'): js+=f"export const {n} = {q(P[n])};\n"
poi=';'.join(x.strip() for x in open('raw/poi.txt',encoding='utf-8').read().replace('\n',';').split(';') if x.strip())
js+="export const POI = "+q(poi)+";\n"
open('src/geo-data.mjs','w',encoding='utf-8').write(js); print(len(js),{k:len(v) for k,v in P.items()},poi.count(';')+1)
