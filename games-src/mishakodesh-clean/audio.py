"""מוזיקה ואפקטים של משחקודש, מסונתזים כולם בקוד הזה (ללא דגימות או שירות חיצוני).
   python3 audio.py OUT  ->  OUT/m/*.mp3, OUT/s/*.mp3"""
import numpy as np, subprocess, sys, pathlib
SR=44100
hz=lambda n:440*2**((n-69)/12)
def t(d): return np.arange(int(d*SR))/SR
def env(n,a,r):
    e=np.ones(n); A=min(n,int(a*SR)); R=min(n,int(r*SR))
    e[:A]*=np.linspace(0,1,A); e[n-R:]*=np.linspace(1,0,R); return e
def pluck(n,d,rng):
    N=int(SR/hz(n)); buf=rng.uniform(-1,1,N); buf=(buf+np.roll(buf,1))/2; out=[]; L=int(d*SR)
    while sum(map(len,out))<L: out.append(buf); buf=.996*(buf+np.roll(buf,-1))/2
    y=np.concatenate(out)[:L]; return y*env(L,.003,.08)
def flute(n,d,rng):
    x=t(d); f=hz(n)*(1+.006*np.sin(2*np.pi*5.2*x)*np.minimum(1,x*3)); p=2*np.pi*np.cumsum(f)/SR
    return (np.sin(p)+.25*np.sin(2*p)+.08*np.sin(3*p)+.02*rng.standard_normal(len(x)))*env(len(x),.07,.12)
def pad(n,d):
    x=t(d); y=sum(np.sin(2*np.pi*hz(n)*k*x*(1+s))/k for k in(1,2,3) for s in(-.003,.003))
    return y*env(len(x),.5,.6)/3
def bass(n,d):
    x=t(d); return (np.sin(2*np.pi*hz(n)*x)+.3*np.sin(4*np.pi*hz(n)*x))*np.exp(-x*2.2)*env(len(x),.005,.05)
def drum(kind,rng):
    x=t(.35)
    if kind=='dum': return np.sin(2*np.pi*np.cumsum(110*np.exp(-x*14)+55)/SR)*np.exp(-x*11)
    if kind=='tek': n=rng.standard_normal(len(x)); return np.diff(n,prepend=0)*np.exp(-x*45)*.5
    n=rng.standard_normal(len(x)); return np.diff(n,prepend=0)*np.exp(-x*90)*.18
def put(mix,sig,at,g,pan=0):
    i=int(at*SR)%mix.shape[0]; idx=(np.arange(len(sig))+i)%mix.shape[0]  # גלישה לתחילת הקטע: לולאה חלקה
    mix[idx,0]+=sig*g*(1-max(0,pan)); mix[idx,1]+=sig*g*(1+min(0,pan))
def save(path,mix,peak=.85,br='128k'):
    mix=mix/np.abs(mix).max()*peak; path.parent.mkdir(parents=True,exist_ok=True)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a',br,str(path)],input=mix.astype('<f4').tobytes(),check=True)
SCALES={'major':[0,2,4,5,7,9,11],'dorian':[0,2,3,5,7,9,10],'minor':[0,2,3,5,7,8,10],'freygish':[0,1,4,5,7,8,10],'mixo':[0,2,4,5,7,9,10]}
def song(path,seed,bpm,root,scale,prog,bars,lead,drums):
    rng=np.random.default_rng(seed); S=SCALES[scale]; beat=60/bpm; bar=4*beat
    deg=lambda d:root+12*(d//7)+S[d%7]
    mix=np.zeros((int(bars*bar*SR),2))
    def motif():
        rh=[[1,.5,.5,1,1],[1.5,.5,1,1],[.5,.5,1,.5,.5,1],[2,1,1],[1,1,2]]
        out=[];step=int(rng.integers(0,3))*2
        for d in rh[rng.integers(len(rh))]:
            step=int(np.clip(step+rng.choice([-2,-1,-1,1,1,2]),-2,9)); out.append((d,step))
        return out
    A=[motif() for _ in range(2)]; B=[motif() for _ in range(2)]
    for b in range(bars):
        ch=prog[b%len(prog)]; at=b*bar; sec=(b//8)%4
        for k in(0,2,4): put(mix,pad(deg(ch+k),bar*1.15),at,.09,(k-2)/6)
        for j,(o,dv) in enumerate([(0,1),(4,.7),(0,.8),(4,.6)]):
            if b>=2: put(mix,bass(deg(ch+o)-24,beat),at+j*beat,.22*dv)
        for j in range(8):
            n=deg(ch+[0,2,4,7,4,2,4,2][j]); put(mix,pluck(n,beat*.9,rng),at+j*beat/2,.16 if j%2==0 else .11,-.35)
        if b>=4 and not (sec==2 and b%8<4):
            m=(B if sec==2 else A)[b%2]; pos=0
            for i,(d,st) in enumerate(m):
                if i==0 or (b%4==3 and i==len(m)-1): st=ch+(7 if ch<3 else 0)  # נחיתה על צליל האקורד
                n=deg(st)+12; sig=flute(n,d*beat*.95,rng) if lead=='flute' else pluck(n,d*beat*1.6,rng)
                put(mix,sig,at+pos*beat,.17 if lead=='flute' else .3,.2); pos+=d
        if drums and b>=4:
            for j,k in enumerate(['dum','hat','tek','hat','dum','dum','tek','hat']): put(mix,drum(k,rng),at+j*beat/2,.3*drums)
    wet=mix.copy()
    for d,g in((.19,.18),(.31,.12),(.47,.08)): wet+=np.roll(mix[:,::-1],int(d*SR),axis=0)*g
    save(path,wet)
def noise(d,rng,k):
    n=rng.standard_normal(int(d*SR)+k); c=np.cumsum(n); return ((c[k:]-c[:-k])/np.sqrt(k))[:int(d*SR)]
def stereo(y): return np.stack([y,y],1)
def loop(y):
    n=int(.25*SR); f=np.linspace(0,1,n); h=y[:-n].copy(); h[:n]=h[:n]*f+y[-n:]*(1-f); return h
def sfx(out):
    rng=np.random.default_rng(7); s=lambda name,y,p=.8: save(out/'s'/(name+'.mp3'),stereo(y),p,'96k')
    x=t(.35); s('jump',np.sin(2*np.pi*np.cumsum(260+620*x/.35)/SR)*env(len(x),.01,.2))
    x=t(.4); s('land',(np.sin(2*np.pi*70*x)+.5*noise(.4,rng,60))*np.exp(-x*14))
    y=np.zeros((int(1.0*SR),2))
    for i,n in enumerate([64,68,71,76,80]): put(y,flute(n,.3,rng),i*.09,.5)
    save(out/'s'/'power.mp3',y)
    x=t(1.2); s('splash',noise(1.2,rng,4)*np.exp(-x*4.5)*env(len(x),.02,.2)+.4*noise(1.2,rng,30)*np.exp(-x*2.5)*env(len(x),.05,.3))
    y=np.zeros((int(2.6*SR),2))
    for i,n in enumerate([60,64,67,72]): put(y,pluck(n+12,.6,rng),i*.14,.6); put(y,flute(n,.3,rng),i*.14,.3)
    for n in(60,64,67,72): put(y,flute(n,1.6,rng)*env(int(1.6*SR),.02,.9),.62,.25)
    save(out/'s'/'win.mp3',y)
    x=t(3.25)
    s('jet',loop(noise(3.25,rng,8)+.25*np.sin(2*np.pi*880*x)+.6*noise(3.25,rng,80)),.6)
    f=62; s('car',loop(sum(np.sin(2*np.pi*f*k*x)/k for k in range(1,9))*(1+.3*np.sin(2*np.pi*31*x))+.3*noise(3.25,rng,40)),.6)
    s('boat',loop((np.sin(2*np.pi*48*x)+.5*np.sin(2*np.pi*96*x))*(.6+.4*np.maximum(0,np.sin(2*np.pi*9*x)))+.5*noise(3.25,rng,25)*(1+.4*np.sin(2*np.pi*.8*x))),.6)
if __name__=='__main__':
    out=pathlib.Path(sys.argv[1]); m=out/'m'
    #      file   seed bpm root scale     chords (scale degrees)  bars lead    drums
    song(m/'theme.mp3',11,104,62,'major', [0,4,5,3],             24,'flute',.7)
    song(m/'1.mp3',    23, 92,62,'dorian',[0,3,0,6],             40,'flute',.5)
    song(m/'2.mp3',    31,100,60,'major', [0,5,3,4],             40,'pluck',.6)
    song(m/'3.mp3',    47, 84,57,'minor', [0,5,2,6],             36,'flute',0)
    song(m/'4.mp3',    59,116,64,'freygish',[0,0,1,0],           48,'pluck',1)
    song(m/'5.mp3',    67,124,55,'mixo',  [0,6,3,0],             48,'flute',.9)
    sfx(out)
