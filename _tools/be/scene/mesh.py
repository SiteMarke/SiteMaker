# Сетка для браузера: палитра, четырёхугольники, линии → flat-data.js (base64), карты света → webp
import json, struct, base64, gzip, sys, os
import numpy as np
from PIL import Image
import scene as S
A=json.load(open('atlas.json')); W,H=A['W'],A['H']
pal=[]; 
def pi(c):
    if c not in pal: pal.append(c)
    return pal.index(c)
K=2000
P=[];U=[];B=[]
def inner(k):
    # торец стены, спрятанный в соседней стене: виден только пока сосед не вырос
    if not k.get('wall') or k['top']: return False
    c=np.mean(k['p'],0)+k['n']*.02
    return any(a+.001<c[0]<b2-.001 and y<c[1]<d2 or a<c[0]<b2 and y+.001<c[1]<d2-.001 for a,y,b2,d2 in S.WALLS)
for i,k in enumerate(S.quads):
    p=np.round(np.array(k['p'])*K).astype(int); P.append(p); U.append(A['pos'][i]); B.append((pi(k['col']),k['mat'],8 if inner(k) else k['light'] if k['light']>=0 else 7,k['g'][0],k['g'][1],k['top']))
print('торцов внутри стен',sum(b[2]==8 for b in B))
n=len(P); P=np.array(P); U=np.array(U); B=np.array(B)
# первая точка + дельты, по столбцам (так лучше жмётся)
d=np.concatenate([P[:,0],P[:,1]-P[:,0],P[:,3]-P[:,0],P[:,2]-P[:,1]-P[:,3]+P[:,0]],1)
raw=b''.join(d[:,c].astype('<i2').tobytes() for c in range(12))+b''.join(U[:,c].astype('<u2').tobytes() for c in range(4))+b''.join(B[:,c].astype('u1').tobytes() for c in range(6))
l=[]; lb=[]
for (a,b,g,kd) in S.lines: l.append([*a,*b]); lb.append((g[0],g[1],kd))
m=len(l); l=np.round(np.array(l)*K).astype(int); lb=np.array(lb)
raw2=b''.join(l[:,c].astype('<i2').tobytes() for c in range(6))+b''.join(lb[:,c].astype('u1').tobytes() for c in range(3))
js='window.BEF='+json.dumps(dict(n=n,m=m,W=W,H=H,pal=pal,q=base64.b64encode(raw).decode(),l=base64.b64encode(raw2).decode()),separators=(',',':'))+';'
open('out/flat-data.js','w').write(js); print('quads',n,'lines',m,'pal',len(pal),'js',len(js),'gz',len(gzip.compress(js.encode(),9)))
# свет
D=np.fromfile('day.f32','<f4').reshape(H,W,3); L=np.fromfile('lamp.f32','<f4').reshape(H,W,3); M=np.fromfile('mask.u8','u1').reshape(H,W)
def blur(X):
    Y=X.copy()
    for (x,y,w,h) in A['pos']:
        if w<4 or h<4: continue
        c=X[y:y+h,x:x+w]; p=np.pad(c,((1,1),(1,1),(0,0)),'edge')
        k=[.25,.5,.25]; t=sum(k[i]*p[i:i+h] for i in range(3)); Y[y:y+h,x:x+w]=sum(k[i]*t[:,i:i+w] for i in range(3))
    return Y
if len(sys.argv)>1: D=blur(D);L=blur(L)
def dil(X):
    X=X.copy()
    for (x,y,w,h) in A['pos']:
        X[y-1,x:x+w]=X[y,x:x+w]; X[y+h if y+h<H else H-1,x:x+w]=X[y+h-1,x:x+w]
        X[max(0,y-1):y+h+1,x-1]=X[max(0,y-1):y+h+1,x]; X[max(0,y-1):y+h+1,min(W-1,x+w)]=X[max(0,y-1):y+h+1,x+w-1]
    return X
D=dil(D);L=dil(L)
print('day max',D.max(),np.percentile(D[M>0],[50,95,99.5]),'lamp',L.max(),np.percentile(L[M>0],[50,95,99.5]))
DM,LM=4.0,4.0
def enc(X,m): return (np.sqrt(np.clip(X/m,0,1))*255+.5).astype('u1')
for nme,X,m in (('day',D,DM),('lamp',L,LM)):
    im=Image.fromarray(enc(X,m)); im.save(f'out/{nme}.webp','WEBP',quality=int(os.environ.get('Q','84')),method=6); print(nme,os.path.getsize(f'out/{nme}.webp'))
