import numpy as np, struct, json, math
import scene as S
W=1024
Q=S.quads
def L(a,b): return float(np.linalg.norm(np.subtract(a,b)))
ch=[]
for i,k in enumerate(Q):
    p=k['p']; du=max(L(p[0],p[1]),L(p[3],p[2])); dv=max(L(p[0],p[3]),L(p[1],p[2]))
    w=max(2,int(math.ceil(du*k['dens']))+1); h=max(2,int(math.ceil(dv*k['dens']))+1)
    ch.append([i,w,h])
o=sorted(ch,key=lambda c:(-c[2],-c[1])); x=y=0; sh=0; pos={}
for i,w,h in o:
    if x+w+2>W: x=0; y+=sh; sh=0
    pos[i]=(x+1,y+1,w,h); x+=w+2; sh=max(sh,h+2)
Hh=y+sh; HT=1
HT=(Hh+7)//8*8
print('atlas used',W,Hh,'->',HT,'texels',sum((w)*(h) for _,w,h in ch))
json.dump(dict(W=W,H=HT,used=Hh,pos=[pos[i] for i in range(len(Q))]),open('atlas.json','w'))
# для трассировщика
with open('bake.in','wb') as f:
    tris=[]
    for k in Q:
        p=k['p']; c=S.hexlin(k['col'])
        if k['mat'] in (4,8): continue      # стекло свет не держит
        for (a,b,d) in ((0,1,2),(0,2,3)):
            if np.linalg.norm(np.cross(np.subtract(p[b],p[a]),np.subtract(p[d],p[a])))<1e-9: continue
            tris.append((*p[a],*p[b],*p[d],*c))
    f.write(struct.pack('<iiii',len(tris),W,HT,len(S.LAMPS)))
    for t in tris: f.write(struct.pack('<12f',*t))
    for r in range(len(S.LAMPS)): f.write(struct.pack('<3f',*S.LAMPS[r]))
    f.write(struct.pack('<i',len(Q)))
    for i,k in enumerate(Q):
        x,y,w,h=pos[i]; f.write(struct.pack('<5i',x,y,w,h,k['light'])); f.write(struct.pack('<3f',*k['n']))
        for a in k['p']: f.write(struct.pack('<3f',*a))
print('tris',len(tris))
