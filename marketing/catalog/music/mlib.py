import os,numpy as np, pretty_midi as pm, subprocess, soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,sosfiltfilt
SR=44100;B=.5;LEN=float(os.environ['LEN']);N=int(SR*LEN);rng=np.random.default_rng(3)
stems={}
def P(name,prog,drum=False):
    m=pm.PrettyMIDI(initial_tempo=120);i=pm.Instrument(prog,is_drum=drum);m.instruments.append(i);stems[name]=(m,i);return i
def n(i,p,t,d,v):  # t,d in beats
    i.notes.append(pm.Note(int(np.clip(v,1,127)),p,max(0,t*B+rng.normal(0,.003)),(t+d)*B))
spic=P('spic',48);cel=P('cel',48);horn=P('horn',60);tpt=P('tpt',61);cho=P('cho',52);tim=P('tim',47);tk=P('taiko',116);oud=P('oud',24);ney=P('ney',77);trem=P('trem',44);perc=P('perc',0,True);bell=P('bell',14);harp=P('harp',46);tuba=P('tuba',58)
CH={'Dm':[38,[62,65,69]],'Bb':[34,[62,65,70]],'Gm':[31,[62,67,70]],'A':[33,[61,64,69]],'D':[38,[62,66,69]],'C':[36,[60,64,67]]}
bars=os.environ['BARS'].split()
def osti(b,v,ins=spic,o=0):
    r,c=CH[bars[b]];pat=[0,2,1,2,0,2,1,2,0,2,1,2,1,2,0,1]
    for k in range(16):n(ins,c[pat[k]]+o,b*4+k*.25,.2,v+(16 if k%4==0 else 0)-(6 if k%2 else 0))
def low(b,v):
    r,_=CH[bars[b]]
    for k in range(8):n(cel,r+12,b*4+k*.5,.4,v+(12 if k%4==0 else 0));
def drums(b,v,full=True):
    for k,a in [(0,1),(.75,.6),(1.5,.8),(2,.95),(2.75,.6),(3,.75),(3.5,.85)]:n(tk,45 if k in(0,2) else 52,b*4+k,.5,v*a)
    if full:
        n(perc,36,b*4,.3,v);n(perc,36,b*4+1.5,.3,v*.8);n(perc,36,b*4+2.5,.3,v*.8)
        for k in(1,3):n(perc,38,b*4+k,.3,v*.85);n(perc,39,b*4+k,.3,v*.7)
        # darbuka feel: high/low bongo + tambourine
        for k,p,a in [(0,64,.9),(.5,62,.6),(.75,62,.5),(1,63,.8),(1.5,64,.8),(1.75,62,.5),(2,63,.7),(2.25,62,.5),(2.5,64,.8),(3,63,.9),(3.25,62,.5),(3.5,62,.6),(3.75,63,.7)]:n(perc,p,b*4+k,.2,v*a)
        for k in range(8):n(perc,54,b*4+k*.5,.1,v*(.55 if k%2 else .35))
MEL=[[(74,1.5),(69,.5),(74,1),(76,.5),(77,.5)],[(77,1.5),(76,.5),(74,1),(70,1)],[(79,1.5),(77,.5),(76,.5),(74,.5),(70,1)],[(73,1.5),(74,.5),(76,1),(81,1)]]
def mel(b,k,v,ins=(horn,),o=-12):
    t=b*4
    for p,d in MEL[k]:
        for i in ins:n(i,p+o,t,d*.96,v)
        t+=d
def chord(b,ins,v,o=0,d=4):
    for p in CH[bars[b]][1]:n(ins,p+o,b*4,d*.98,v)
