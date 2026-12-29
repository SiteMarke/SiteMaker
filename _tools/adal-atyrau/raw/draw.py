import sys
from PIL import Image, ImageDraw
A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'; IX={c:i for i,c in enumerate(A)}
def dec(s):
    out=[];n=0;sh=0
    for c in s:
        d=IX[c]; n|=(d&31)<<sh; sh+=5
        if not d&32:
            out.append(-(n+1)//2 if n&1 else n//2); n=0; sh=0
    # our zigzag: n<0 -> -n*2-1 ; so odd -> -(n+1)/2
    p=[];x=y=0
    for i in range(0,len(out)-1,2):
        x+=out[i]; y+=out[i+1]; p.append((x,y))
    return p
if __name__=='__main__':
    S=.45; W,H=int(3334*S),int(3002*S)
    im=Image.new('RGB',(W,H),(244,239,226)); d=ImageDraw.Draw(im)
    sc=lambda p:[(x*S,y*S) for x,y in p]
    for l in open('water.txt'):
        i,s=l.strip().split(':'); p=dec(s); d.polygon(sc(p),fill=(12,124,140))
    for f,c,w in (('r4.txt',(210,200,180),1),('r3.txt',(190,175,150),2),('r2.txt',(150,130,100),3),('r1.txt',(150,110,60),3),('rl.txt',(90,90,90),1),('rw.txt',(120,120,160),4)):
        for s in open(f).read().strip().split('.'): d.line(sc(dec(s)),fill=c,width=w)
    for l in open('line.txt'):
        i,s=l.strip().split(':'); d.line(sc(dec(s)),fill=(220,40,40),width=1)
    KX=75783.0
    import math
    KX=111320*math.cos(47.1125*math.pi/180); KY=111180
    pr=lambda la,lo:((lo-51.78)*KX/5*S,(47.18-la)*KY/5*S)
    for n,la,lo in (('CP',47.107242,51.848312),('OFFICE',47.1068,51.9034),('Zhilg',47.0966,51.9015),('Privokz5',47.1276,51.9432),('Nursaya',47.1122,51.8561),('SaryArka',47.1072,51.907),('Balykshi',47.079,51.8804),('AkShagala',47.0917,51.8885),('Avangard3',47.0935,51.8813),('Sarykamys',47.0925,51.8597)):
        x,y=pr(la,lo); d.ellipse((x-4,y-4,x+4,y+4),fill=(230,60,40)); d.text((x+6,y-6),n,fill=(0,0,0))
    im.save('/home/claude/w/map.png'); print(im.size)
