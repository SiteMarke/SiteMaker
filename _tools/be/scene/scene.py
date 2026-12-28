# Квартира-макет для Baspana Estate: геометрия, развёртка под запечённый свет, линии чертежа.
import math, json, struct, sys
import numpy as np
H = 1.35
HALL, LIV, KIT, BATH, KIDS, BED, BALC, BASE = range(8)
ROOMS = {HALL:(5.04,3.74,9.3,5.04), LIV:(0.3,3.74,4.9,8.3), KIT:(5.04,5.18,9.3,8.3), BATH:(7.04,0.3,9.3,3.6), KIDS:(4.14,0.3,6.9,3.6), BED:(0.3,0.3,4.0,3.6), BALC:(0.3,8.6,4.9,9.9)}
C = dict(wall='#F3F1EE', navy='#1C1564', sky='#92D1EB', sky2='#BFE3F3', wine='#7E2336', wine2='#94304a', oak='#CDA06C', oak2='#B98A56', white='#F6F5F2', grey='#C4C9D2', dgrey='#8C93A1', black='#23232C',
         green='#5C8F57', green2='#3F7147', red='#A92B32', yellow='#F0BC45', linen='#EFEDEA', steel='#AEB6C2', deck='#A9AFBB', tile='#DCE8EF', cream='#EADFCB')
def hexlin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)
quads=[]   # dict(p=[4x3], col, mat, g1, g2, light, top, dens)
lines=[]   # (p,q,g1,g2,kind) kind 0 контур, 1 только на плане, 2 стена
def room_at(x,y):
    for r,(a,b,c,d) in ROOMS.items():
        if a-.16<=x<=c+.16 and b-.16<=y<=d+.16: return r
    return -1
def inside(x,y): return 0.02<x<9.58 and 0.02<y<8.58
def q(p,col,g,mat=0,light=None,top=0,dens=30,emit=0):
    g=g if isinstance(g,tuple) else (g,g)
    p=[tuple(map(float,a)) for a in p]
    def nrm(p):
        n=np.cross(np.subtract(p[3],p[0]),np.subtract(p[1],p[0])); L=np.linalg.norm(n)
        if L<1e-10: n=np.cross(np.subtract(p[2],p[1]),np.subtract(p[0],p[1])); n=-n; L=np.linalg.norm(n)
        return n/L if L>1e-12 else np.array([0,0,1.])
    n=nrm(p)
    if top and n[2]<0: p=[p[1],p[0],p[3],p[2]]; n=nrm(p)
    c=np.mean(p,0)
    if light is None: light=room_at(c[0]+n[0]*.09,c[1]+n[1]*.09)
    quads.append(dict(p=p,col=col,mat=mat,g=g,light=light,top=top,dens=dens,n=n,emit=emit))
def ln(p,qq,g,kind=0):
    g=g if isinstance(g,tuple) else (g,g); lines.append((tuple(p),tuple(qq),g,kind))
def outline(pts,g,kind=0):
    for i in range(len(pts)): ln(pts[i],pts[(i+1)%len(pts)],g,kind)
def box(x0,y0,z0,x1,y1,z1,col,g,mat=0,yaw=0,piv=None,L=1,faces='tnsew',topc=None,sidec=None,dens=30,light=None,ch=0,topmat=None):
    cx,cy=piv if piv else ((x0+x1)/2,(y0+y1)/2); ca,sa=math.cos(yaw),math.sin(yaw)
    def R(x,y,z): dx,dy=x-cx,y-cy; return (cx+dx*ca-dy*sa, cy+dx*sa+dy*ca, z)
    tc=topc or col; sc=sidec or (lambda f:col)
    if ch<=0:
        if 't' in faces: q([R(x0,y1,z1),R(x1,y1,z1),R(x1,y0,z1),R(x0,y0,z1)],tc,g,topmat if topmat is not None else mat,light,1,dens)
        if 's' in faces: q([R(x0,y1,z0),R(x1,y1,z0),R(x1,y1,z1),R(x0,y1,z1)],sc('s'),g,mat,light,0,dens)
        if 'n' in faces: q([R(x1,y0,z0),R(x0,y0,z0),R(x0,y0,z1),R(x1,y0,z1)],sc('n'),g,mat,light,0,dens)
        if 'e' in faces: q([R(x1,y1,z0),R(x1,y0,z0),R(x1,y0,z1),R(x1,y1,z1)],sc('e'),g,mat,light,0,dens)
        if 'w' in faces: q([R(x0,y0,z0),R(x0,y1,z0),R(x0,y1,z1),R(x0,y0,z1)],sc('w'),g,mat,light,0,dens)
    else:
        c=ch; z=z1-c
        a0,b0,a1,b1=x0+c,y0+c,x1-c,y1-c
        q([R(a0,b1,z1),R(a1,b1,z1),R(a1,b0,z1),R(a0,b0,z1)],tc,g,mat,light,1,dens)
        # фаски сверху
        q([R(a0,y1,z),R(a1,y1,z),R(a1,b1,z1),R(a0,b1,z1)],col,g,mat,light,1,dens)
        q([R(a1,y0,z),R(a0,y0,z),R(a0,b0,z1),R(a1,b0,z1)],col,g,mat,light,1,dens)
        q([R(x1,b1,z),R(x1,b0,z),R(a1,b0,z1),R(a1,b1,z1)],col,g,mat,light,1,dens)
        q([R(x0,b0,z),R(x0,b1,z),R(a0,b1,z1),R(a0,b0,z1)],col,g,mat,light,1,dens)
        for (px,py,qx,qy,tx,ty) in ((a1,y1,x1,b1,a1,b1),(x1,b0,a1,y0,a1,b0),(a0,y0,x0,b0,a0,b0),(x0,b1,a0,y1,a0,b1)):
            q([R(px,py,z),R(qx,qy,z),R(tx,ty,z1),R(tx,ty,z1)],col,g,mat,light,1,dens)
            q([R(px,py,z0),R(qx,qy,z0),R(qx,qy,z),R(px,py,z)],col,g,mat,light,0,dens)
        q([R(a0,y1,z0),R(a1,y1,z0),R(a1,y1,z),R(a0,y1,z)],col,g,mat,light,0,dens)
        q([R(a1,y0,z0),R(a0,y0,z0),R(a0,y0,z),R(a1,y0,z)],col,g,mat,light,0,dens)
        q([R(x1,b1,z0),R(x1,b0,z0),R(x1,b0,z),R(x1,b1,z)],col,g,mat,light,0,dens)
        q([R(x0,b0,z0),R(x0,b1,z0),R(x0,b1,z),R(x0,b0,z)],col,g,mat,light,0,dens)
    if L: outline([R(x0,y1,z1),R(x1,y1,z1),R(x1,y0,z1),R(x0,y0,z1)],g)
def cyl(x,y,z0,z1,r,col,g,n=14,r2=None,L=1,cap=1,capc=None,dens=30,light=None,rx=1,ry=1):
    r2=r if r2 is None else r2; A=[2*math.pi*i/n for i in range(n)]
    lo=[(x+r*rx*math.cos(a),y+r*ry*math.sin(a),z0) for a in A]; hi=[(x+r2*rx*math.cos(a),y+r2*ry*math.sin(a),z1) for a in A]
    for i in range(n):
        j=(i+1)%n; q([lo[j],lo[i],hi[i],hi[j]],col,g,0,light,0,dens)
    if cap:
        for i in range(0,n//2-1):   # крышка веером из четырёхугольников
            a,b,c_,d=hi[i],hi[i+1],hi[n-2-i],hi[n-1-i]; q([a,b,c_,d],capc or col,g,0,light,1,dens)
    if L: outline(hi,g)
def blob(x,y,z,rx,ry,rz,col,g,n=7,m=4,light=None,L=0):
    P=[[(x+rx*math.sin(math.pi*(j+.0)/m)*math.cos(2*math.pi*(i+(j%2)*.5)/n), y+ry*math.sin(math.pi*j/m)*math.sin(2*math.pi*(i+(j%2)*.5)/n), z+rz*math.cos(math.pi*j/m)) for i in range(n)] for j in range(m+1)]
    for j in range(m):
        for i in range(n):
            k=(i+1)%n; q([P[j+1][k],P[j+1][i],P[j][i],P[j][k]],col,g,0,light,1 if j<m//2 else 0,14)
    if L: outline([(x+rx*math.cos(2*math.pi*i/14),y+ry*math.sin(2*math.pi*i/14),z+rz) for i in range(14)],g)
def leaf(x,y,z,a,l,w,rise,col,g,light=None):
    dx,dy=math.cos(a),math.sin(a); nx,ny=-dy,dx
    m=(x+dx*l*.5,y+dy*l*.5,z+rise); e=(x+dx*l,y+dy*l,z+rise*.55)
    q([(x,y,z),(m[0]+nx*w,m[1]+ny*w,m[2]),e,(m[0]-nx*w,m[1]-ny*w,m[2])],col,g,0,light,1,14)
# ---------- перекрытие и полы
def sideN(f): return C['navy']
box(0,0,-.3,9.6,8.6,0,C['navy'],BASE,faces='nsew',L=0,dens=14,light=-1)
box(.22,8.6,-.3,4.98,9.96,0,C['navy'],BASE,faces='sew',L=0,dens=14,light=-1)
def floor(r,x0,y0,x1,y1,col,mat): q([(x0,y1,0),(x1,y1,0),(x1,y0,0),(x0,y0,0)],col,r,mat,r,1,34)
floor(BED,.3,.3,4.07,3.67,C['oak'],1); floor(KIDS,4.07,.3,6.97,3.67,C['oak'],1); floor(BATH,6.97,.3,9.3,3.67,C['tile'],2)
floor(LIV,.3,3.67,4.97,8.6,C['oak'],1); floor(HALL,4.97,3.67,9.6,5.11,C['oak'],1); floor(KIT,4.97,5.11,9.3,8.3,C['oak'],1); floor(BALC,.22,8.6,4.98,9.96,C['deck'],3)
# ---------- стены
WALLS=[]
def wall(x0,y0,x1,y1,g,z0=0,z1=H,faces='tnsew',L=2):
    WALLS.append((x0,y0,x1,y1)); n0=len(quads)
    def sc(f):
        d=dict(n=(0,-1),s=(0,1),e=(1,0),w=(-1,0))[f]; px=(x0+x1)/2+d[0]*((x1-x0)/2+.05); py=(y0+y1)/2+d[1]*((y1-y0)/2+.05)
        return C['wall'] if inside(px,py) else C['navy']
    box(x0,y0,z0,x1,y1,z1,C['wall'],g,topc=C['navy'],sidec=sc,faces=faces,L=0,dens=26,topmat=5)
    for k in quads[n0:]: k['wall']=1
    if L: outline([(x0,y1,z1),(x1,y1,z1),(x1,y0,z1),(x0,y0,z1)],g,2)
def window(x0,y0,x1,y1,g,sill=.78,door=0):
    horiz=(x1-x0)>(y1-y0)
    if not door:
        def sc(f):
            d=dict(n=(0,-1),s=(0,1),e=(1,0),w=(-1,0))[f]; px=(x0+x1)/2+d[0]*((x1-x0)/2+.05); py=(y0+y1)/2+d[1]*((y1-y0)/2+.05)
            return C['wall'] if inside(px,py) else C['navy']
        box(x0,y0,0,x1,y1,sill,C['wall'],g,topc=C['white'],sidec=sc,L=0,dens=26,topmat=7)
    else: sill=.02
    t=.05
    if horiz:
        m=(y0+y1)/2
        box(x0+.03,m-t/2,sill,x1-.03,m+t/2,H-.03,C['sky'],g,mat=4,L=0,dens=16)
        k=max(1,round((x1-x0)/.95))
        for i in range(k+1):
            xx=x0+.03+(x1-x0-.06)*i/k; box(xx-.03,m-.045,sill,xx+.03,m+.045,H,C['white'],g,L=0,dens=20)
        box(x0,m-.045,H-.05,x1,m+.045,H,C['white'],g,mat=7,L=0,faces='tns',dens=20)
        for yy in (y0,m-.03,m+.03,y1): ln((x0,yy,H),(x1,yy,H),g,1)
    else:
        m=(x0+x1)/2
        box(m-t/2,y0+.03,sill,m+t/2,y1-.03,H-.03,C['sky'],g,mat=4,L=0,dens=16)
        k=max(1,round((y1-y0)/.95))
        for i in range(k+1):
            yy=y0+.03+(y1-y0-.06)*i/k; box(m-.045,yy-.03,sill,m+.045,yy+.03,H,C['white'],g,L=0,dens=20)
        box(m-.045,y0,H-.05,m+.045,y1,H,C['white'],g,mat=7,L=0,faces='tew',dens=20)
        for xx in (x0,m-.03,m+.03,x1): ln((xx,y0,H),(xx,y1,H),g,1)
def arc(cx,cy,r,a0,a1,g,n=14):
    P=[(cx+r*math.cos(a0+(a1-a0)*i/n),cy+r*math.sin(a0+(a1-a0)*i/n),.01) for i in range(n+1)]
    for i in range(n): ln(P[i],P[i+1],g,1)
# север
wall(0,0,1.15,.3,BED); window(1.15,0,3.15,.3,BED); wall(3.15,0,4.07,.3,BED)
wall(4.07,0,4.75,.3,KIDS); window(4.75,0,6.35,.3,KIDS); wall(6.35,0,6.97,.3,KIDS); wall(6.97,0,9.6,.3,BATH)
# запад
wall(0,.3,.3,3.67,BED); wall(0,3.67,.3,8.6,LIV)
# восток + вход
wall(9.3,.3,9.6,3.67,BATH); wall(9.3,3.67,9.6,3.95,HALL); wall(9.3,4.85,9.6,5.11,HALL); wall(9.3,5.11,9.6,8.6,KIT)
# юг
wall(.3,8.3,1.05,8.6,LIV); window(1.05,8.3,1.95,8.6,LIV,door=1); window(1.95,8.3,4.15,8.6,LIV); wall(4.15,8.3,4.97,8.6,LIV)
wall(4.97,8.3,6.1,8.6,KIT); window(6.1,8.3,8.3,8.6,KIT); wall(8.3,8.3,9.3,8.6,KIT)
# внутренние
wall(.3,3.6,2.9,3.74,(BED,LIV)); wall(3.7,3.6,4.07,3.74,(BED,LIV)); wall(4.07,3.6,4.97,3.74,(KIDS,LIV)); wall(4.97,3.6,5.35,3.74,(KIDS,HALL)); wall(6.15,3.6,6.97,3.74,(KIDS,HALL)); wall(6.97,3.6,7.5,3.74,(BATH,HALL)); wall(8.2,3.6,9.3,3.74,(BATH,HALL))
wall(4.0,.3,4.14,3.6,(BED,KIDS)); wall(6.9,.3,7.04,3.6,(KIDS,BATH))
wall(4.9,3.74,5.04,3.95,(LIV,HALL)); wall(4.9,4.85,5.04,5.11,(LIV,HALL)); wall(4.9,5.11,5.04,8.3,(LIV,KIT))
wall(5.04,5.04,5.25,5.18,(HALL,KIT)); wall(6.05,5.04,9.3,5.18,(HALL,KIT))
# двери
def door(hx,hy,w,ang,col,g,a0,a1,h=H-.06):
    box(hx,hy-.022,0,hx+w,hy+.022,h,col,g,yaw=ang,piv=(hx,hy),L=0,dens=24)
    ln((hx,hy,h),(hx+w*math.cos(ang),hy+w*math.sin(ang),h),g,1); arc(hx,hy,w,a0,a1,g)
door(2.9,3.6,.8,-math.pi*.44,C['white'],BED,-math.pi*.44,0); door(5.35,3.6,.8,-math.pi*.54,C['white'],KIDS,-math.pi*.54,0); door(7.5,3.6,.7,-math.pi*.45,C['white'],BATH,-math.pi*.45,0)
door(9.36,3.97,.88,math.pi*1.045,C['wine'],HALL,math.pi*1.045,math.pi*.5)
door(5.25,5.18,.8,math.pi*.47,C['white'],KIT,math.pi*.47,0)
# ---------- прихожая
box(8.42,4.06,0,9.16,4.76,.025,C['navy'],HALL,dens=20); box(5.55,4.06,0,8.0,4.52,.018,C['sky2'],HALL,mat=0,dens=20)
box(6.3,4.62,0,7.72,5.04,H-.04,C['white'],HALL,topc=C['cream'],dens=30)
for i in range(1,3): box(6.3+1.42*i/3-.008,4.606,.05,6.3+1.42*i/3+.008,4.62,H-.1,C['dgrey'],HALL,L=0,faces='nte',dens=10)
box(7.95,4.70,0,8.95,5.04,.40,C['oak2'],HALL,dens=30); box(7.95,4.70,.40,8.95,5.04,.49,C['wine'],HALL,ch=.03,L=0)
for i,c in enumerate(('navy','wine')):
    box(8.12+i*.3,4.52,0,8.20+i*.3,4.68,.09,C[c],HALL,L=0,ch=.02); box(8.23+i*.3,4.52,0,8.31+i*.3,4.68,.09,C[c],HALL,L=0,ch=.02)
# ---------- гостиная
box(1.35,4.95,0,3.45,7.55,.02,C['sky2'],LIV,dens=26); box(1.47,5.07,.02,3.33,7.43,.026,C['white'],LIV,dens=26,L=1); box(1.60,5.20,.026,3.20,7.30,.03,C['sky2'],LIV,dens=26,L=0)
def sofa(x,y,l,g):      # спинкой к западу, бордовый, как в офисе
    for k in range(3):
        a=y+l*k/3; b=y+l*(k+1)/3
        box(x+.16,a+.008,.20,x+.86,b-.008,.44,C['wine'],g,ch=.05,L=1,dens=36); box(x,a+.008,.30,x+.24,b-.008,.86,C['wine'],g,ch=.06,L=1,dens=36)
    box(x+.04,y,.14,x+.84,y+l,.20,C['black'],g,L=0,faces='sen',dens=16)
    for yy in (y-.05,y+l+.01):
        box(x+.10,yy,.56,x+.80,yy+.04,.60,C['black'],g,L=1,dens=16)
        for xx in (x+.12,x+.74): box(xx,yy,0,xx+.04,yy+.04,.56,C['black'],g,L=0,dens=10)
sofa(.40,5.10,2.15,LIV)
box(.66,5.3,.44,.84,5.62,.70,C['sky'],LIV,ch=.05,L=0,yaw=.1); box(.66,6.72,.44,.84,7.04,.70,C['white'],LIV,ch=.05,L=0,yaw=-.12)
def table4(x0,y0,x1,y1,h,top,leg,g,t=.035,i=.07,w=.035):
    box(x0,y0,h-t,x1,y1,h,top,g,dens=34)
    for xx in (x0+i,x1-i-w):
        for yy in (y0+i,y1-i-w): box(xx,yy,0,xx+w,yy+w,h-t,leg,g,L=0,dens=10)
table4(1.92,5.72,2.52,6.78,.42,C['white'],C['oak2'],LIV)
box(2.02,6.38,.42,2.24,6.62,.435,C['navy'],LIV,L=0,yaw=.2); box(2.04,6.40,.435,2.22,6.60,.45,C['white'],LIV,L=0,yaw=.45)
cyl(2.24,6.0,.42,.54,.055,C['black'],LIV,10,.07,L=0)
import random; random.seed(4)
for i in range(9): a=i*2.4; blob(2.24+.075*math.cos(a)*(i/9+.3),6.0+.075*math.sin(a)*(i/9+.3),.60+.03*math.sin(i*1.7),.042,.042,.04,(C['yellow'],C['green'],C['white'],C['red'])[i%4],LIV,5,3)
# кресло
def armchair(x,y,g,col,yaw=0):
    pv=(x+.38,y+.38)
    box(x+.10,y+.14,.18,x+.66,y+.76,.42,col,g,ch=.05,yaw=yaw,piv=pv,dens=34); box(x+.06,y,.18,x+.70,y+.20,.82,col,g,ch=.06,yaw=yaw,piv=pv,dens=34)
    for xx in (x,x+.62): box(xx,y+.06,.18,xx+.14,y+.76,.58,col,g,ch=.04,yaw=yaw,piv=pv,dens=30)
    for xx in (x+.06,x+.66):
        for yy in (y+.08,y+.68): box(xx,yy,0,xx+.03,yy+.03,.18,C['oak2'],g,L=0,yaw=yaw,piv=pv,dens=8)
armchair(2.55,4.28,LIV,C['sky'],.25)
# тумба и телевизор
box(4.46,5.45,.08,4.88,7.15,.46,C['white'],LIV,dens=32); box(4.50,5.5,0,4.86,7.1,.08,C['black'],LIV,L=0,dens=10)
for yy in (6.02,6.58): box(4.452,yy-.005,.12,4.46,yy+.005,.42,C['dgrey'],LIV,L=0,faces='wt',dens=8)
box(4.70,5.62,.50,4.745,6.98,1.27,C['black'],LIV,dens=20); box(4.66,6.15,.46,4.80,6.45,.50,C['black'],LIV,L=0,dens=10)
# стеллаж с книгами
box(.42,3.74,0,2.45,3.80,H-.08,C['oak2'],LIV,L=0); 
for z in (0,.42,.84): box(.42,3.80,z,2.45,4.06,z+.03,C['oak'],LIV,L=0,dens=24)
box(.42,3.74,H-.11,2.45,4.06,H-.08,C['oak'],LIV,dens=30)
for x in (.42,1.09,1.76,2.42): box(x,3.80,.03,x+.03,4.06,H-.11,C['oak'],LIV,L=0,faces='sew',dens=16)
bc=['navy','sky','wine','white','yellow','sky2','cream','navy','red','grey']
for z in (.45,.87,.03):
    for s,(a,b) in enumerate(((.47,1.07),(1.14,1.74),(1.81,2.40))):
        x=a; i=0
        while x<b-.06 and random.random()<.95:
            w=random.uniform(.03,.06); h=random.uniform(.2,.32)
            box(x,3.84,z,x+w,4.02,z+h,C[random.choice(bc)],LIV,L=0,faces='tsew',dens=12); x+=w+.004
            if random.random()<.06: x+=.12
# торшер, цветы
cyl(.66,4.62,0,.03,.14,C['black'],LIV,12); cyl(.66,4.62,.03,1.22,.012,C['black'],LIV,6,L=0,cap=0,dens=8); cyl(.66,4.62,1.16,1.44,.19,C['cream'],LIV,16,.13,L=1)
def plant(x,y,g,s=1,pot='white',n=16,cols=('green','green2')):
    cyl(x,y,0,.30*s,.13*s,C[pot],g,12,.17*s,capc=C['oak2'])
    for i in range(n):
        a=i*2.399; t=i/n; leaf(x,y,.30*s,a,(.30+.26*t)*s,.075*s,(.62-.40*t)*s,C[cols[i%2]],g)
plant(.92,7.74,LIV,1.12)
cyl(4.55,7.86,0,.52,.09,C['white'],LIV,12,.12); 
for i in range(13): a=i*2.4; blob(4.55+.17*math.cos(a)*(.35+i/16),7.86+.17*math.sin(a)*(.35+i/16),.70+.30*(1-i/13)+.06*math.sin(i),.06,.06,.075,C[('red','wine','red')[i%3]],LIV,5,3)
# ---------- кухня
box(6.25,5.18,.08,8.62,5.76,.86,C['navy'],KIT,L=0,dens=30); box(6.25,5.18,0,8.62,5.70,.08,C['black'],KIT,L=0,dens=8); box(6.23,5.18,.86,8.64,5.80,.90,C['white'],KIT,dens=36)
for i in range(1,4): box(6.25+2.37*i/4-.006,5.76,.12,6.25+2.37*i/4+.006,5.766,.84,C['sky'],KIT,L=0,faces='st',dens=8)
for i in range(4): box(6.25+2.37*(i+.5)/4-.09,5.76,.76,6.25+2.37*(i+.5)/4+.09,5.785,.785,C['steel'],KIT,L=0,dens=8)
box(8.66,5.18,0,9.3,5.86,H-.03,C['grey'],KIT,dens=30); box(8.70,5.86,.62,8.74,5.89,1.15,C['dgrey'],KIT,L=0,dens=8)
box(6.42,5.27,.90,6.98,5.72,.908,C['black'],KIT,dens=20)
for (a,b) in ((6.56,5.39),(6.84,5.39),(6.56,5.60),(6.84,5.60)): cyl(a,b,.908,.912,.075,C['dgrey'],KIT,12,L=1)
box(7.52,5.30,.90,8.06,5.68,.904,C['steel'],KIT); box(7.56,5.34,.904,8.02,5.64,.906,C['dgrey'],KIT,L=0); box(7.78,5.24,.90,7.80,5.26,1.14,C['steel'],KIT,L=0,dens=8); box(7.78,5.24,1.12,7.80,5.44,1.14,C['steel'],KIT,L=0,dens=8)
cyl(6.56,5.39,.912,1.02,.085,C['wine'],KIT,14); cyl(6.56,5.39,1.02,1.04,.012,C['black'],KIT,6,L=0)
box(7.14,5.34,.90,7.40,5.68,.915,C['oak2'],KIT,yaw=.1); blob(7.24,5.46,.94,.035,.035,.032,C['red'],KIT,6,4); blob(7.31,5.52,.94,.035,.035,.032,C['yellow'],KIT,6,4)
plant(8.38,5.38,KIT,.34) if False else None
# обеденный стол, стулья, семейный бюджет
def chair(x,y,yaw,g,col=C['oak2'],seat=C['sky']):
    pv=(x,y); w=.2
    box(x-w,y-w,.42,x+w,y+w,.47,seat,g,yaw=yaw,piv=pv,ch=.015,dens=28)
    for xx in (x-w,x+w-.03):
        for yy in (y-w,y+w-.03): box(xx,yy,0,xx+.03,yy+.03,.42,col,g,L=0,yaw=yaw,piv=pv,dens=8)
    for xx in (x-w,x+w-.03): box(xx,y-w,.47,xx+.03,y-w+.03,.86,col,g,L=0,yaw=yaw,piv=pv,dens=8)
    box(x-w,y-w,.64,x+w,y-w+.035,.86,col,g,yaw=yaw,piv=pv,dens=24)
TX,TY=7.12,7.12
cyl(TX,TY,.70,.74,.60,C['white'],KIT,30,dens=36); cyl(TX,TY,.03,.70,.045,C['navy'],KIT,10,L=0,cap=0); cyl(TX,TY,0,.03,.30,C['navy'],KIT,18,L=0)
for a in (20,112,200,290):
    r=math.radians(a); chair(TX+.80*math.cos(r),TY+.80*math.sin(r),r+math.pi/2,KIT)
box(TX-.30,TY-.02,.74,TX+.06,TY+.23,.752,C['steel'],KIT,yaw=.25); box(TX-.30,TY-.045,.75,TX+.06,TY-.03,.98,C['black'],KIT,yaw=.25,piv=(TX-.12,TY+.105),L=0)
box(TX+.12,TY-.26,.74,TX+.33,TY+.04,.744,C['white'],KIT,yaw=-.3); box(TX+.02,TY-.36,.74,TX+.23,TY-.10,.743,C['sky2'],KIT,yaw=.15,L=0); cyl(TX+.30,TY+.22,.74,.83,.04,C['wine'],KIT,10,L=0)
box(6.4,8.18,.78,8.0,8.30,.80,C['white'],KIT,L=0,dens=16)
for i,x in enumerate((6.62,7.02,7.78)): cyl(x,8.24,.80,.92,.05,(C['wine'],C['white'],C['navy'])[i],KIT,9,.065,L=0); [leaf(x,8.24,.92,k*1.05+i,.13,.03,.10,C[('green','green2')[k%2]],KIT) for k in range(7)]
# ---------- ванная
bx0,by0,bx1,by1=7.12,.36,8.86,1.10
box(bx0,by0,0,bx1,by1,.40,C['white'],BATH,L=0,faces='nsew'); 
for a in ((bx0,by0,bx1,by0+.07),(bx0,by1-.07,bx1,by1),(bx0,by0+.07,bx0+.07,by1-.07),(bx1-.07,by0+.07,bx1,by1-.07)): box(a[0],a[1],.38,a[2],a[3],.56,C['white'],BATH,L=0)
q([(bx0+.07,by1-.07,.40),(bx1-.07,by1-.07,.40),(bx1-.07,by0+.07,.40),(bx0+.07,by0+.07,.40)],C['sky'],BATH,0,BATH,1,26)
outline([(bx0,by1,.56),(bx1,by1,.56),(bx1,by0,.56),(bx0,by0,.56)],BATH); outline([(bx0+.09,by1-.09,.56),(bx1-.09,by1-.09,.56),(bx1-.09,by0+.09,.56),(bx0+.09,by0+.09,.56)],BATH)
box(8.60,.70,.56,8.80,.73,.70,C['steel'],BATH,L=0,dens=8)
box(8.0,1.095,.18,8.36,1.115,.575,C['wine'],BATH,L=0,dens=20); box(8.0,1.02,.56,8.36,1.115,.575,C['wine'],BATH,L=0,dens=20)
box(7.04,1.62,.18,7.52,2.42,.80,C['navy'],BATH,L=0); box(7.04,1.60,.80,7.54,2.44,.84,C['white'],BATH); cyl(7.29,2.02,.84,.93,.13,C['white'],BATH,16,.19,capc=C['sky2'])
box(7.07,2.01,.84,7.09,2.03,1.08,C['steel'],BATH,L=0,dens=8); box(7.07,2.01,1.06,7.20,2.03,1.08,C['steel'],BATH,L=0,dens=8); box(7.042,1.68,1.02,7.056,2.36,H-.02,C['sky2'],BATH,L=0,dens=14)
box(9.10,1.62,.0,9.3,2.06,.80,C['white'],BATH,ch=.02); cyl(8.90,1.84,.02,.40,.13,C['white'],BATH,16,.19,rx=1.25,capc=C['white']); cyl(8.90,1.84,.40,.43,.195,C['white'],BATH,16,.19,rx=1.25)
box(8.68,2.72,0,9.28,3.34,.85,C['white'],BATH,ch=.02); 
for i in range(1): 
    n=16; P=[(8.676,3.03+.19*math.cos(2*math.pi*k/n),.42+.19*math.sin(2*math.pi*k/n)) for k in range(n)]
    for k in range(n//2-1): q([P[k],P[n-1-k],P[n-2-k],P[k+1]],C['black'],BATH,0,BATH,0,20)
box(7.72,1.30,0,8.42,1.72,.02,C['sky'],BATH)
# ---------- детская
box(4.20,1.30,.10,5.12,3.26,.30,C['white'],KIDS,L=0); box(4.22,1.34,.30,5.10,3.22,.45,C['linen'],KIDS,ch=.04); box(4.19,1.95,.30,5.13,3.24,.475,C['sky'],KIDS,ch=.04); box(4.36,1.40,.45,4.96,1.78,.55,C['white'],KIDS,ch=.05); box(4.18,1.24,0,5.14,1.30,.78,C['white'],KIDS)
blob(4.58,2.28,.56,.085,.085,.09,C['oak'],KIDS,7,5); blob(4.58,2.17,.68,.06,.06,.06,C['oak'],KIDS,7,4); blob(4.53,2.16,.74,.022,.022,.022,C['oak2'],KIDS,5,3); blob(4.63,2.16,.74,.022,.022,.022,C['oak2'],KIDS,5,3)
table4(5.18,.36,6.62,.94,.72,C['oak'],C['white'],KIDS,i=.03)
box(5.80,.44,.72,6.20,.47,1.02,C['black'],KIDS,L=1); box(5.96,.42,.72,6.04,.5,.74,C['black'],KIDS,L=0); box(5.80,.62,.72,6.18,.76,.735,C['white'],KIDS)
cyl(5.36,.52,.72,.74,.07,C['yellow'],KIDS,10); cyl(5.36,.52,.74,1.02,.01,C['yellow'],KIDS,5,L=0,cap=0,dens=8); cyl(5.40,.56,1.0,1.10,.085,C['yellow'],KIDS,12,.03,L=0)
for i,c in enumerate(('wine','sky','navy','yellow')): box(6.30,.44+.07*i,.72,6.52,.50+.07*i,.74+.028*(4-i),C[c],KIDS,L=0,dens=12)
chair(5.98,1.22,math.pi,KIDS,C['white'],C['yellow'])
cyl(5.92,2.42,0,.02,.72,C['yellow'],KIDS,28); cyl(5.92,2.42,.02,.024,.56,C['cream'],KIDS,28)
box(6.54,1.55,0,6.90,2.95,.56,C['white'],KIDS); 
for i,c in enumerate(('sky','yellow','wine')): box(6.525,1.62+i*.45,.06,6.545,1.97+i*.45,.50,C[c],KIDS,L=0,faces='w',dens=14)
# игрушечный дом «баспана»
hx,hy=6.02,2.40; box(hx-.15,hy-.12,.024,hx+.15,hy+.12,.24,C['white'],KIDS,L=1)
q([(hx-.18,hy+.15,.23),(hx+.18,hy+.15,.23),(hx+.18,hy,.40),(hx-.18,hy,.40)],C['navy'],KIDS,0,KIDS,1); q([(hx+.18,hy-.15,.23),(hx-.18,hy-.15,.23),(hx-.18,hy,.40),(hx+.18,hy,.40)],C['navy'],KIDS,0,KIDS,1)
q([(hx+.15,hy+.12,.24),(hx+.15,hy-.12,.24),(hx+.15,hy,.38),(hx+.15,hy,.38)],C['white'],KIDS,0,KIDS,0); q([(hx-.15,hy-.12,.24),(hx-.15,hy+.12,.24),(hx-.15,hy,.38),(hx-.15,hy,.38)],C['white'],KIDS,0,KIDS,0); box(hx-.03,hy+.12,.024,hx+.04,hy+.126,.15,C['wine'],KIDS,L=0,faces='s',dens=14); ln((hx-.18,hy,.40),(hx+.18,hy,.40),KIDS)
for i,(x,y,z,c) in enumerate(((5.52,2.62,.024,'wine'),(5.64,2.70,.024,'sky'),(5.56,2.65,.124,'navy'),(5.60,2.12,.024,'white'),(6.30,2.80,.024,'sky'))): box(x,y,z,x+.10,y+.10,z+.10,C[c],KIDS,yaw=i*.5,L=1,dens=22)
box(6.62,1.7,.56,6.82,1.9,.76,C['navy'],KIDS,L=1); cyl(6.72,2.3,.56,.72,.09,C['sky'],KIDS,12); box(6.62,2.55,.56,6.84,2.8,.62,C['wine'],KIDS,L=0)
# ---------- спальня
box(1.25,.72,0,3.12,2.98,.02,C['cream'],BED,dens=26)
box(.32,.92,0,.42,2.72,1.02,C['navy'],BED,ch=.03); box(.42,.98,.08,2.46,2.66,.26,C['oak2'],BED,L=0); box(.42,1.0,.26,2.44,2.64,.48,C['white'],BED,ch=.05); box(1.08,.96,.26,2.49,2.68,.515,C['sky'],BED,ch=.05); box(.98,.96,.40,1.22,2.68,.535,C['white'],BED,ch=.03,L=1)
for y in (1.10,1.88): box(.50,y,.48,.92,y+.68,.62,C['white'],BED,ch=.06)
box(.88,1.62,.52,1.06,2.02,.68,C['wine'],BED,ch=.05,L=0,yaw=.05)
for y in (.40,2.80): 
    box(.36,y,0,.80,y+.44,.46,C['oak'],BED); cyl(.58,y+.22,.46,.48,.06,C['black'],BED,10,L=0); cyl(.58,y+.22,.48,.66,.012,C['black'],BED,5,L=0,cap=0,dens=8); cyl(.58,y+.22,.64,.84,.12,C['cream'],BED,14,.08)
box(3.42,.36,0,4.0,2.36,H-.04,C['white'],BED,topc=C['cream'])
for i in range(1,4): box(3.404,.36+2.0*i/4-.006,.05,3.42,.36+2.0*i/4+.006,H-.1,C['dgrey'],BED,L=0,faces='wt',dens=8)
for x in (1.02,3.14): box(x,.31,.02,x+.16,.40,H-.02,C['sky2'],BED,L=0,dens=18)
for x in (4.62,6.33): box(x,.31,.72 if x>6 else .02,x+.14,.38,H-.02,C['white'],KIDS,L=0,dens=18)
# ---------- балкон
def rail(x0,y0,x1,y1):
    hz=x1-x0>y1-y0; n=max(1,round((x1-x0 if hz else y1-y0)/1.0))
    box(x0,y0,.96,x1,y1,1.01,C['navy'],BALC,dens=20)
    if hz: box(x0,(y0+y1)/2-.012,.06,x1,(y0+y1)/2+.012,.96,C['sky'],BALC,mat=8,L=0,faces='nst',dens=14)
    else: box((x0+x1)/2-.012,y0,.06,(x0+x1)/2+.012,y1,.96,C['sky'],BALC,mat=8,L=0,faces='ewt',dens=14)
    for i in range(n+1):
        if hz: xx=x0+(x1-x0-.05)*i/n; box(xx,y0,0,xx+.05,y1,.96,C['navy'],BALC,L=0,dens=12)
        else: yy=y0+(y1-y0-.05)*i/n; box(x0,yy,0,x1,yy+.05,.96,C['navy'],BALC,L=0,dens=12)
rail(.22,9.90,4.98,9.96); rail(.22,8.62,.28,9.90); rail(4.92,8.62,4.98,9.90)
cyl(2.55,9.28,.52,.55,.27,C['white'],BALC,20); cyl(2.55,9.28,0,.52,.02,C['navy'],BALC,6,L=0,cap=0,dens=8); cyl(2.55,9.28,0,.02,.16,C['navy'],BALC,12,L=0)
chair(1.95,9.28,math.pi*1.5+math.pi,BALC,C['navy'],C['wine']); chair(3.15,9.28,math.pi*1.5,BALC,C['navy'],C['wine'])
cyl(2.50,9.24,.55,.62,.032,C['wine'],BALC,8,L=0); cyl(2.64,9.33,.55,.62,.032,C['sky'],BALC,8,L=0)
plant(4.32,9.32,BALC,.86,'wine'); plant(.74,9.02,BALC,.72,'white',14); plant(.68,9.55,BALC,.52,'navy',12)
q([(-3.3,13.1,-.301),(12.9,13.1,-.301),(12.9,-3.1,-.301),(-3.3,-3.1,-.301)],'#FFFFFF',BASE,6,-1,1,10)
LAMPS={HALL:(7.1,4.35,2.1),LIV:(2.5,6.1,2.1),KIT:(7.15,6.8,2.1),BATH:(8.15,1.95,2.1),KIDS:(5.55,1.95,2.1),BED:(2.1,1.9,2.1),BALC:(2.6,9.25,1.9)}
if __name__=='__main__':
    print('quads',len(quads),'lines',len(lines))
