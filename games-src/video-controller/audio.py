# every sound here is synthesised: no samples, no licences
import numpy as np, wave
R=44100;D=87.5;N=int(D*R);mix=np.zeros((N,2));rng=np.random.default_rng(3)
def add(at,sig,pan=0,g=1):
    i=int(at*R)
    if i>=N: return
    sig=sig[:N-i];mix[i:i+len(sig),0]+=sig*g*(1-max(pan,0));mix[i:i+len(sig),1]+=sig*g*(1+min(pan,0))
def t(d): return np.arange(int(d*R))/R
def hz(m): return 440*2**((m-69)/12)
def env(x,a,r):
    d=len(x)/R;tt=t(d)[:len(x)]
    return x*np.minimum(1,tt/a)*np.minimum(1,(d-tt)/r)
starts=[0,6.5,12,20,27,31.5,39.5,46.5,53.5,61.5,67.5,78.5]
BPM=100;beat=60/BPM;bar=beat*4
chords=[(50,57,62,65,69),(46,53,58,62,65),(41,48,57,60,65),(48,55,60,64,67)]
n=0
while n*bar<D:
    c=chords[n%4];at=n*bar
    for j,m in enumerate(c[1:]):
        x=t(bar+.6);f=hz(m)
        s=sum(np.sin(2*np.pi*f*d*x)+.3*np.sin(4*np.pi*f*d*x) for d in (.997,1,1.004))
        add(at,env(s,.7,.8),(-1)**j*.45,.018)
    if at>5:
        for k in range(8):
            x=t(beat/2*.9);f=hz(c[0]-12)
            add(at+k*beat/2,env((np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x))*np.exp(-x*7),.005,.05),0,.11)
            y=t(.35);m=c[1+(k*3)%4]+12
            add(at+k*beat/2,env(np.sin(2*np.pi*hz(m)*y)*np.exp(-y*11),.004,.05),(-1)**k*.6,.04)
    if at>11:
        for k in range(4):
            x=t(.25);add(at+k*beat,env(np.sin(2*np.pi*(48*x+55*(1-np.exp(-x*30))/30))*np.exp(-x*14),.002,.03),0,.2)
            h=t(.05);z=rng.standard_normal(len(h));z=np.diff(z,prepend=0);add(at+k*beat+beat/2,z*np.exp(-h*90),.2,.03)
    n+=1
for i,s in enumerate(starts):
    x=t(1.6);add(s,env(np.sin(2*np.pi*(34*x+40*(1-np.exp(-x*8))/8))*np.exp(-x*2.6),.004,.2),0,.42 if i else .6)
    if i:
        w=t(.7);z=rng.standard_normal(len(w));k=np.ones(12)/12;z=np.convolve(z,k,'same')
        add(s-.62,z*(w/.7)**3*np.minimum(1,(.7-w)/.04),0,.3)
def click(at,f=1800):
    x=t(.07);add(at,np.sin(2*np.pi*f*x)*np.exp(-x*70),0,.25)
def chime(at,ms=(74,81,86)):
    for j,m in enumerate(ms):
        x=t(.9);add(at+j*.09,env(np.sin(2*np.pi*hz(m)*x)*np.exp(-x*4),.004,.1),0,.16)
for j in range(5): click(3.2+j*.22,900+j*180)
click(12.8,900);chime(16.6);click(21.0);click(21.3);click(23.4);click(28.9)
for u in (1.6,3.4,5.4): click(31.5+u,1400)
for u in (1.7,3.2,3.45,3.7,3.95,4.2,4.45): click(39.5+u,1100)
chime(46.5+4.8,(76,83,88))
for k in range(20): click(53.5+.5+k*.16,2600+rng.integers(-300,300))
click(53.5+5.5);click(61.5+1.1);chime(61.5+1.35)
for j in range(8): click(67.5+1.2+j*.9,700+j*110)
click(81.5);click(84.7);chime(84.1,(69,76,81,86))
tt=t(D);fade=np.minimum(1,tt/1)*np.minimum(1,(D-tt)/1.8);mix*=fade[:,None]
mix=np.tanh(mix*1.2);mix*=.89/np.abs(mix).max()
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((mix*32767).astype(np.int16).tobytes());w.close()
