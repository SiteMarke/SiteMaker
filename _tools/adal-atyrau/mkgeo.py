# складывает карту города в один файл: src/geo-data.mjs
import re
R=lambda n:open('raw/'+n+'.txt',encoding='utf-8').read().strip()
water=dict(l.split(':') for l in R('water').split('\n')); line=dict(l.split(':') for l in R('line').split('\n'))
W=[water[k] for k in ('22492195','22492291','336062108','22492021','130428501','22492180')]
canal=[water['129776313'],water['1240343427']]
lake=water['422619508']
poi=[]
bad=('Global Lux','У Романа')
for x in R('poi').split(';'):
    m=re.match(r'^([a-z])(\d+),(\d+)(.*)$',x.strip())
    if not m: continue
    k,a,b,r=m.groups(); n=[y for y in r.split('|') if y]
    if any(z in r for z in bad): continue
    n=[re.sub(r'"([^"]+)"',r'«\1»',y) for y in n]
    poi.append(k+a+','+b+''.join('|'+y for y in n))
js="// Данные карты: © участники OpenStreetMap, лицензия ODbL. Собрано 29.12.2026.\n// Точки сжаты: сдвиги по 5 метров, начало в точке 47.18 с. ш., 51.78 в. д.\n"
q=lambda s:"'"+s.replace("'","\\'")+"'"
js+="export const WATER = ["+', '.join(map(q,W))+"];\nexport const CANAL = ["+', '.join(map(q,canal))+"];\nexport const LAKE = "+q(lake)+";\n"
js+="export const MID = ["+q(line['236060626'])+", "+q(line['22492011'])+"]; // середина Жайыка с севера на юг\n"
for n in ('r1','r2','r3','r4','rl','rw','pk'): js+=f"export const {n.upper()} = {q(R(n))};\n"
js+="export const POI = "+q(';'.join(poi))+";\n"
open('src/geo-data.mjs','w',encoding='utf-8').write(js); print(len(js),len(poi))
