// Запекание света: небо+солнце (карта day) и лампа своей комнаты (карта lamp). gcc -O3 -march=native -fopenmp
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <float.h>
typedef struct {float x,y,z;} V;
static inline V v(float a,float b,float c){V r={a,b,c};return r;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);} static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);} static inline V norm(V a){float l=sqrtf(dot(a,a));return mul(a,1/(l>1e-12f?l:1));}
typedef struct {V a,e1,e2,n,c;} T; typedef struct {float lo[3],hi[3];int l,r,s,n;} N;
static T*t;static N*nd;static int nn=0,nt;static int*idx;
static void bnd(int i,float*lo,float*hi){V p[3]={t[i].a,add(t[i].a,t[i].e1),add(t[i].a,t[i].e2)};for(int k=0;k<3;k++){float q[3]={p[k].x,p[k].y,p[k].z};for(int d=0;d<3;d++){if(q[d]<lo[d])lo[d]=q[d];if(q[d]>hi[d])hi[d]=q[d];}}}
static float cen(int i,int d){V c=add(t[i].a,mul(add(t[i].e1,t[i].e2),1/3.f));return d==0?c.x:d==1?c.y:c.z;}
static int bld(int s,int n){int me=nn++;N*k=&nd[me];for(int d=0;d<3;d++){k->lo[d]=FLT_MAX;k->hi[d]=-FLT_MAX;}for(int i=s;i<s+n;i++)bnd(idx[i],k->lo,k->hi);k->s=s;k->n=n;k->l=k->r=-1;if(n<=3)return me;
 int bd=-1,bi=0;float best=FLT_MAX;const int B=12;
 for(int d=0;d<3;d++){float a=FLT_MAX,b=-FLT_MAX;for(int i=s;i<s+n;i++){float c=cen(idx[i],d);if(c<a)a=c;if(c>b)b=c;}if(b-a<1e-6f)continue;
  int cnt[12]={0};float L[12][3],H[12][3];for(int i=0;i<B;i++)for(int q=0;q<3;q++){L[i][q]=FLT_MAX;H[i][q]=-FLT_MAX;}
  for(int i=s;i<s+n;i++){int q=(int)((cen(idx[i],d)-a)/(b-a)*B);if(q>=B)q=B-1;cnt[q]++;bnd(idx[i],L[q],H[q]);}
  for(int c=1;c<B;c++){float l0[3]={FLT_MAX,FLT_MAX,FLT_MAX},h0[3]={-FLT_MAX,-FLT_MAX,-FLT_MAX},l1[3]={FLT_MAX,FLT_MAX,FLT_MAX},h1[3]={-FLT_MAX,-FLT_MAX,-FLT_MAX};int n0=0,n1=0;
   for(int q=0;q<B;q++){float*l=q<c?l0:l1,*h=q<c?h0:h1;if(!cnt[q])continue;if(q<c)n0+=cnt[q];else n1+=cnt[q];for(int z=0;z<3;z++){if(L[q][z]<l[z])l[z]=L[q][z];if(H[q][z]>h[z])h[z]=H[q][z];}}
   if(!n0||!n1)continue;float A0=(h0[0]-l0[0])*(h0[1]-l0[1])+(h0[1]-l0[1])*(h0[2]-l0[2])+(h0[0]-l0[0])*(h0[2]-l0[2]),A1=(h1[0]-l1[0])*(h1[1]-l1[1])+(h1[1]-l1[1])*(h1[2]-l1[2])+(h1[0]-l1[0])*(h1[2]-l1[2]);
   float cst=A0*n0+A1*n1;if(cst<best){best=cst;bd=d;bi=c;}}}
 if(bd<0)return me;float a=FLT_MAX,b=-FLT_MAX;for(int i=s;i<s+n;i++){float c=cen(idx[i],bd);if(c<a)a=c;if(c>b)b=c;}
 int i=s,j=s+n-1;while(i<=j){int q=(int)((cen(idx[i],bd)-a)/(b-a)*B);if(q>=B)q=B-1;if(q<bi)i++;else{int x=idx[i];idx[i]=idx[j];idx[j]=x;j--;}}
 int m=i-s;if(m==0||m==n)return me;int l=bld(s,m);int r=bld(s+m,n-m);nd[me].l=l;nd[me].r=r;nd[me].n=0;return me;}
static int hit(V o,V d,float tm,int any,float*th){float id[3]={1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z)},oo[3]={o.x,o.y,o.z};int st[64],sp=0,b=-1;st[sp++]=0;
 while(sp){N*k=&nd[st[--sp]];float a=1e-4f,c=tm;for(int q=0;q<3;q++){float t0=(k->lo[q]-oo[q])*id[q],t1=(k->hi[q]-oo[q])*id[q];if(t0>t1){float z=t0;t0=t1;t1=z;}if(t0>a)a=t0;if(t1<c)c=t1;}if(a>c*1.0001f+1e-5f)continue;
  if(k->n){for(int i=k->s;i<k->s+k->n;i++){T*q=&t[idx[i]];V p=cross(d,q->e2);float e=dot(q->e1,p);if(fabsf(e)<1e-12f)continue;float f=1/e;V s=sub(o,q->a);float u=f*dot(s,p);if(u<-1e-5f||u>1.00001f)continue;V r=cross(s,q->e1);float w=f*dot(d,r);if(w<-1e-5f||u+w>1.00001f)continue;float h=f*dot(q->e2,r);if(h>1e-4f&&h<tm){tm=h;b=idx[i];if(any)return b;}}}
  else{st[sp++]=k->l;st[sp++]=k->r;}}
 *th=tm;return b;}
typedef unsigned long long U;static inline float rnd(U*s){*s^=*s<<13;*s^=*s>>7;*s^=*s<<17;return (float)((*s>>40)*(1.0/16777216.0));}
static void basis(V n,V*a,V*b){V h=fabsf(n.x)>.7f?v(0,1,0):v(1,0,0);*a=norm(cross(h,n));*b=cross(n,*a);}
static V cosd(V n,float u1,float u2){V a,b;basis(n,&a,&b);float r=sqrtf(u1),p=6.2831853f*u2;return norm(add(add(mul(a,r*cosf(p)),mul(b,r*sinf(p))),mul(n,sqrtf(1-u1))));}
static V SUN;static const float SR=.085f; static V sunc={2.35f,2.22f,2.02f};
static V sky(V d){float z=d.z;if(z<=0)return v(.35f,.36f,.38f);float k=.62f+.55f*z;return v(k*.93f,k*.985f,k*1.06f);}
static V lamp[16];
int main(int c,char**ar){int spp=atoi(ar[1]);FILE*f=fopen("bake.in","rb");int W,H,nl;fread(&nt,4,1,f);fread(&W,4,1,f);fread(&H,4,1,f);fread(&nl,4,1,f);t=malloc(sizeof(T)*nt);idx=malloc(4*nt);nd=malloc(sizeof(N)*nt*2);
 for(int i=0;i<nt;i++){float q[12];fread(q,4,12,f);t[i].a=v(q[0],q[1],q[2]);t[i].e1=sub(v(q[3],q[4],q[5]),t[i].a);t[i].e2=sub(v(q[6],q[7],q[8]),t[i].a);t[i].n=norm(cross(t[i].e1,t[i].e2));t[i].c=v(q[9],q[10],q[11]);idx[i]=i;}
 for(int i=0;i<nl;i++)fread(&lamp[i],12,1,f);bld(0,nt);SUN=norm(v(-.62f,.50f,1.02f));
 int nq;fread(&nq,4,1,f);float*D=calloc(W*H*3,4),*Lm=calloc(W*H*3,4);unsigned char*M=calloc(W*H,1);
 typedef struct{int x,y,w,h,r;V n,p[4];}Q;Q*q=malloc(sizeof(Q)*nq);for(int i=0;i<nq;i++){fread(&q[i].x,4,5,f);fread(&q[i].n,12,1,f);fread(q[i].p,12,4,f);}
 #pragma omp parallel for schedule(dynamic,4)
 for(int i=0;i<nq;i++){Q*k=&q[i];U s=88172645463325252ULL^((U)(i+1)*0x9E3779B97F4A7C15ULL);for(int z=0;z<8;z++)rnd(&s);
  for(int y=0;y<k->h;y++)for(int x=0;x<k->w;x++){V sd=v(0,0,0),sl=v(0,0,0);int g=(int)sqrtf((float)spp);int tot=g*g;
   for(int m=0;m<tot;m++){float jx=(rnd(&s)-.5f)*.9f,jy=(rnd(&s)-.5f)*.9f;float a=(x+jx)/(k->w-1),b=(y+jy)/(k->h-1);a=a<.012f?.012f:a>.988f?.988f:a;b=b<.012f?.012f:b>.988f?.988f:b;
    V o=add(add(mul(k->p[0],(1-a)*(1-b)),mul(k->p[1],a*(1-b))),add(mul(k->p[2],a*b),mul(k->p[3],(1-a)*b)));V n=k->n;V th=v(1,1,1);
    for(int bo=0;bo<4;bo++){o=add(o,mul(n,.0015f));
     // солнце
     {float u=rnd(&s),w=rnd(&s);V a1,b1;basis(SUN,&a1,&b1);float r=SR*sqrtf(u),p=6.2831853f*w;V d=norm(add(SUN,add(mul(a1,r*cosf(p)),mul(b1,r*sinf(p)))));float cs=dot(n,d);float hh;if(cs>0&&hit(o,d,1e9f,1,&hh)<0){sd.x+=th.x*sunc.x*cs;sd.y+=th.y*sunc.y*cs;sd.z+=th.z*sunc.z*cs;}}
     // лампа своей комнаты
     if(k->r>=0){float zc=1-2*rnd(&s),p=6.2831853f*rnd(&s),rr=sqrtf(1-zc*zc);V lp=add(lamp[k->r],mul(v(rr*cosf(p),rr*sinf(p),zc),.16f));V d=sub(lp,o);float l2=dot(d,d),l=sqrtf(l2);d=mul(d,1/l);float cs=dot(n,d);float hh;if(cs>0&&hit(o,d,l-.01f,1,&hh)<0){float e=3.6f*cs/(l2+.25f);sl.x+=th.x*e;sl.y+=th.y*e;sl.z+=th.z*e;}}
     float u1,u2;if(bo==0){u1=((m/g)+rnd(&s))/g;u2=((m%g)+rnd(&s))/g;}else{u1=rnd(&s);u2=rnd(&s);}V d=cosd(n,u1,u2);float hh;int j=hit(o,d,1e9f,0,&hh);
     if(j<0){V e=sky(d);sd.x+=th.x*e.x;sd.y+=th.y*e.y;sd.z+=th.z*e.z;break;}
     th.x*=t[j].c.x;th.y*=t[j].c.y;th.z*=t[j].c.z;o=add(o,mul(d,hh));n=t[j].n;if(dot(n,d)>0)n=mul(n,-1);}
   }
   int at=((k->y+y)*W+k->x+x);float w=1.f/tot;D[at*3]=sd.x*w;D[at*3+1]=sd.y*w;D[at*3+2]=sd.z*w;Lm[at*3]=sl.x*w;Lm[at*3+1]=sl.y*w;Lm[at*3+2]=sl.z*w;M[at]=1;}}
 FILE*g=fopen("day.f32","wb");fwrite(D,4,W*H*3,g);fclose(g);g=fopen("lamp.f32","wb");fwrite(Lm,4,W*H*3,g);fclose(g);g=fopen("mask.u8","wb");fwrite(M,1,W*H,g);fclose(g);printf("ok %d tris %d nodes\n",nt,nn);return 0;}
