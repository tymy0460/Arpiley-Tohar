g={'spic':.55,'cel':.75,'horn':.9,'tpt':.5,'cho':.75,'tim':.9,'taiko':1.25,'oud':.95,'ney':.8,'trem':.45,'perc':.62,'bell':.4,'harp':.5,'tuba':.55}
pan={'spic':-.3,'cel':.25,'horn':-.15,'tpt':.2,'oud':.2,'ney':-.1,'harp':-.35,'bell':.35}
wet={'spic':.25,'horn':.4,'tpt':.35,'cho':.5,'tim':.35,'taiko':.3,'ney':.6,'oud':.3,'trem':.4,'bell':.5,'harp':.4,'perc':.14,'cel':.2,'tuba':.3}
from concurrent.futures import ThreadPoolExecutor
def ren(k):
    stems[k][0].write(f'{os.environ.get('MD',os.environ['LEN']+'m')}/{k}.mid');subprocess.run(['fluidsynth','-ni','-R','0','-C','0','-g','.7','-r',str(SR),'-F',f'{os.environ.get('MD',os.environ['LEN']+'m')}/{k}.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',f'{os.environ.get('MD',os.environ['LEN']+'m')}/{k}.mid'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    a,_=sf.read(f'{os.environ.get('MD',os.environ['LEN']+'m')}/{k}.wav');a=a[:N];o=np.zeros((N,2));o[:len(a)]=a;return k,o
with ThreadPoolExecutor(4) as ex:R=dict(ex.map(ren,stems))
def filt(x,t,f):return sosfilt(butter(2,f,t,fs=SR,output='sos'),x,axis=0)
ir=rng.normal(size=(int(SR*2.6),2))*np.exp(-np.arange(int(SR*2.6))/SR*2.7)[:,None];ir=filt(filt(ir,'low',5200),'high',180);ir/=np.sqrt((ir**2).sum(0)).mean()
mix=np.zeros((N,2));send=np.zeros((N,2))
for k,a in R.items():
    p=pan.get(k,0);a=a*g[k]*np.array([1-max(0,p),1+min(0,p)])
    if k in('spic','trem','cho','horn'):a=filt(a,'high',110)
    mix+=a;send+=a*wet[k]
fx=np.zeros((N,2))
def add(x,t,v=1,rv=0):
    i=int(t*SR);x=np.atleast_2d(x.T).T
    if x.shape[1]==1:x=np.repeat(x,2,1)
    m=min(len(x),N-i);
    if m>0:fx[i:i+m]+=x[:m]*v;send[i:i+m]+=x[:m]*v*rv
T=lambda d:np.arange(int(SR*d))/SR
def boom(d=2.2,f0=95,f1=34):t=T(d);f=f1+(f0-f1)*np.exp(-t*14);return np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.3))+.35*filt(rng.normal(size=len(t)),'low',900)*np.exp(-t*16)
def whoosh(d=.6,pk=.7,lo=300,hi=5000):
    t=T(d);x=rng.normal(size=(len(t),2));e=np.where(t<d*pk,(t/(d*pk))**2.4,np.exp(-(t-d*pk)*14));L=filt(x,'low',lo*3);H=filt(filt(x,'high',lo),'low',hi);k=(t/d)[:,None];return (L*(1-k)+H*k)*e[:,None]*.5
def riser(d):
    t=T(d);k=t/d;x=filt(rng.normal(size=(len(t),2)),'high',900)*(k**2)[:,None]*.22;f=180*2**(k*3);s=np.sin(2*np.pi*np.cumsum(f)/SR)+.5*np.sin(2*np.pi*np.cumsum(f*1.5)/SR);return x+(s*k**2*.13*(1+.5*np.sin(2*np.pi*(4+12*k)*t)))[:,None]
def braam(d=2.4,f=36.7):
    t=T(d);s=sum(np.tanh(3*np.sin(2*np.pi*f*m*(1+dt)*t))/m for m in(1,2,3) for dt in(-.004,0,.005));e=np.minimum(1,t/.02)*np.exp(-t*1.3);return filt(s*e,'low',1100)*.22
def ding(f=1318):t=T(1.8);return sum(np.sin(2*np.pi*f*m*t)*np.exp(-t*(3+m*2))/m for m in(1,2.01,3))*.3
F=lambda f:f/30
