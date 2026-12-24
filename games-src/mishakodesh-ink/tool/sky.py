# paints the sky of the drawn edition: only the clouds, with alpha. u = azimuth, v = elevation (sqrt spaced)
import numpy as np, sys, os
from numba import njit, prange
from PIL import Image
W,Hh=6144,1536
rng=np.random.default_rng(11)
SA=np.arctan2(.36,-.55)            # azimuth of the sun, atan2(z,x)
def noise(w,h,cx,cy,sd):
    r=np.random.default_rng(sd);g=r.random((cy+2,cx));y=np.linspace(0,cy,h,endpoint=False);x=np.linspace(0,cx,w,endpoint=False)
    yi=y.astype(int);xi=x.astype(int);fy=(y-yi)[:,None];fx=(x-xi)[None];fy=fy*fy*(3-2*fy);fx=fx*fx*(3-2*fx);x2=(xi+1)%cx
    return ((g[yi][:,xi]*(1-fx)+g[yi][:,x2]*fx)*(1-fy)+(g[yi+1][:,xi]*(1-fx)+g[yi+1][:,x2]*fx)*fy).astype(np.float32)
n1=noise(W,Hh,96,24,1);n2=noise(W,Hh,320,80,2);n3=noise(W,Hh,1100,275,3)
fb=n1*.5+n2*.3+n3*.2-.5
rgb=np.zeros((Hh,W,3),np.float32);al=np.zeros((Hh,W),np.float32)
el=(np.arange(Hh)[::-1]/(Hh-1))**2      # y = sin(elevation), row 0 = top
# long blades of high cloud that run to one point on the horizon
az=(np.arange(W)+.5)/W*2*np.pi-np.pi
@njit(parallel=True,fastmath=True)
def blades(rgb,al,el,az,B,fb,n3,SA):
    H,W=al.shape
    for j in prange(H):
        y=el[j]
        if y<.05: continue
        for i in range(W):
            c=np.cos(az[i]-SA-.55);s=np.sin(az[i]-SA-.55);k=1./y;a=c*k;b=s*k
            for q in range(B.shape[0]):
                a0,b0,l,w,t=B[q]
                u=(a-a0)/l
                if u<0 or u>1: continue
                ww=w*(1-u)**.8*min(1.,u*6.)*(1.+fb[j,i]*1.6)
                d=abs(b-b0-(n3[j,i]-.5)*w*.35)
                if d<ww:
                    core=1. if d<ww*(.55+fb[j,i]) else 0.
                    warm=max(0.,np.cos(az[i]-SA))*(1.-y)
                    al[j,i]=max(al[j,i],t*(.62+.38*core))
                    rgb[j,i,0]=.72+.28*warm;rgb[j,i,1]=.86-.02*warm;rgb[j,i,2]=1.-.12*warm
B=[]
for q in range(120):
    B.append([rng.uniform(-9,7),rng.uniform(-7,7),rng.uniform(1.2,5.5),rng.uniform(.025,.16),rng.uniform(.45,.9)])
blades(rgb,al,el.astype(np.float64),az,np.array(B),fb,n3,SA)
# heaped clouds: a relief is raised from round heads, then lit as one body in a few flat tones
import cv2
@njit(fastmath=True)
def head(z,cx,cy,r,dep):
    H,W=z.shape;R=int(r)+1
    for j in range(max(0,int(cy)-R),min(H,int(cy)+R)):
        for ii in range(int(cx)-R,int(cx)+R):
            dx=(ii-cx)/r;dy=(j-cy)/r;q=1.-dx*dx-dy*dy
            if q>0:
                h=np.sqrt(q)*r+dep;i=ii%W
                if h>z[j,i]: z[j,i]=h
def row(e): return (1-np.sqrt(max(0,e)))*(Hh-1)
def bank(a,e,s,layer):
    pad=int(700*s);cx=(a+np.pi)/(2*np.pi)*W;base=row(e);top=int(max(0,base-520*s));h0=int(base+60)-top
    z=np.zeros((h0,pad*2),np.float32);df=np.angle(np.exp(1j*(SA-a)));tow=[]
    for k in range(int(rng.integers(2,5))): tow.append((rng.uniform(-.55,.55),rng.uniform(.45,1.),rng.uniform(.16,.30)))
    for i in range(int(70*s**.5)):
        u=rng.uniform(-1,1);env=max([h*np.exp(-((u-c)/w)**2) for c,h,w in tow]+[.22*(1-u*u)]);h=rng.uniform(.1,1)*env*400*s;r=rng.uniform(34,92)*s**.7*(1.15-.5*h/(400*s))*(1-.45*abs(u))
        head(z,pad+u*430*s,base-top-h,r,60*(1-h/(400*s))*rng.uniform(.4,1))
    z0=z.copy();m0=z>0
    ys,xs=np.nonzero(m0&~cv2.erode(m0.astype(np.uint8),np.ones((9,9))).astype(bool))
    for k in range(min(len(ys),int(150*s))):
        q=rng.integers(len(ys));head(z,xs[q],ys[q],rng.uniform(7,26)*s**.6,rng.uniform(4,20))
    ys,xs=np.nonzero(z0>0)
    for k in range(int(90*s)):
        q=rng.integers(len(ys));head(z,xs[q],ys[q],rng.uniform(12,40)*s**.6,z0[ys[q],xs[q]]-rng.uniform(2,16))
    # ragged by warping
    J,I=np.mgrid[0:h0,0:pad*2].astype(np.float32);ix=((I+int(cx)-pad)%W).astype(int);jy=np.clip(J+top,0,Hh-1).astype(int)
    wx=(n2[jy,ix]-.5)*26+(n3[jy,ix]-.5)*9;wy=(n2[jy,(ix+900)%W]-.5)*22+(n3[jy,(ix+500)%W]-.5)*8
    z=cv2.remap(z,I+wx,J+wy,cv2.INTER_LINEAR)
    lx=np.sign(df)*min(1.,abs(df)*1.5)*.85;ly=-.62
    def lit(sg):
        b=cv2.GaussianBlur(z,(0,0),sg);gx=cv2.Sobel(b,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(b,cv2.CV_32F,0,1,ksize=3)/8;return -(gx*lx+gy*ly)/np.sqrt(1+gx*gx+gy*gy)
    q=lit(3)*.42+lit(11)*.62+lit(34*s**.5)*1.1;hh=(base-(J+top))/(400*s);q+=(hh-.34)*.62+(n3[jy,ix]-.5)*.16
    tone=max(0,np.cos(df));cs=np.array([[.66,.58,.84],[.86,.70,.84],[.99,.80,.74],[1.,.92,.80],[1.,.985,.93]],np.float32);warm=np.array([[.80,.60,.74],[.97,.70,.70],[1.,.80,.62],[1.,.91,.68],[1.,.97,.82]],np.float32)
    P=cs*(1-tone)+warm*tone;t=(q>-.42).astype(int)+(q>-.10)+(q>.16)+(q>.46);c=P[t]
    # pen: only short pieces where one head stands before another
    ed=cv2.Laplacian(cv2.GaussianBlur(z,(0,0),1.6),cv2.CV_32F);ln=(ed>1.05)&(n2[jy,ix]>.5)&(z>8);c[ln]=c[ln]*.45+np.array([.42,.30,.58])*.55
    foot=np.clip((.16+fb[jy,ix]*.5-hh)/.16,0,1);cut=(hh>-.02+fb[jy,ix]*.24);m=(z>3)&cut;hz=np.array([.93,.80,.86])*(1-tone)+np.array([1.,.82,.68])*tone;c=c*(1-foot[...,None]*.55)+hz*foot[...,None]*.55
    if layer==0: c=c*.72+hz*.28
    rgb[jy[m],ix[m]]=c[m];al[jy[m],ix[m]]=1.
for q in range(13):
    bank(-np.pi+(q+rng.uniform(.1,.9))/13*2*np.pi,rng.uniform(.030,.05),rng.uniform(.28,.5),0)
for a,e,s in [(SA+.95,.03,.95),(SA-.85,.035,.8),(SA+2.5,.035,1.0),(-1.05,.05,1.05),(-2.15,.03,.75),(.35,.03,.6),(1.2,.03,.9)]: bank(a,e,s,1)
# ragged thin strips by the horizon
for q in range(70):
    a=rng.uniform(0,W);y=row(rng.uniform(.004,.16));l=rng.uniform(60,420);w=rng.uniform(2,11)
    j0=int(max(0,y-w*2));j1=int(min(Hh,y+w*2));ii=(np.arange(int(a-l),int(a+l)));u=(ii-a)/l;ii=ii%W
    for j in range(j0,j1):
        m=np.abs(j-y+fb[j,ii]*26)<w*np.maximum(0,1-np.abs(u))**.7*(.5+n2[j,ii])
        k=ii[m];rgb[j,k]=(1.,.88,.80);al[j,k]=np.maximum(al[j,k],.85)
# spread colour under the clear part so that no dark rim shows
import cv2
m=al>0;k=cv2.GaussianBlur(m.astype(np.float32),(0,0),9);c=cv2.GaussianBlur(rgb*m[...,None],(0,0),9)/np.maximum(k,1e-4)[...,None];rgb=np.where(m[...,None],rgb,np.where(k[...,None]>1e-3,c,(.95,.85,.85)))
im=np.dstack([rgb,al]);im=(np.clip(im,0,1)*255+.5).astype(np.uint8)
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../out/w/')
I=Image.fromarray(im,'RGBA');I.save(out+'sky.webp',quality=82,alpha_quality=90,exact=True,method=4);I.resize((4096,1024),Image.LANCZOS).save(out+'sky2.webp',quality=80,alpha_quality=88,exact=True,method=4)
bg=np.zeros((Hh,W,3));bg[:]=(.2,.5,.9);v=(bg*(1-al[...,None])+rgb*al[...,None])[...,::-1];cv2.imwrite(out+'../../tool/sky.png',cv2.resize((v*255).astype(np.uint8),(2048,512),interpolation=cv2.INTER_AREA));print(os.path.getsize(out+'sky.webp'),os.path.getsize(out+'sky2.webp'))
