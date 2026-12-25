
rev=np.stack([fftconvolve(send[:,c],ir[:,c])[:N] for c in(0,1)],1)
duck=np.ones(N)
for f in DUCK:i=int(F(f)*SR);t=T(.45);m=min(len(t),N-i);duck[i:i+m]=np.minimum(duck[i:i+m],1-.45*np.exp(-t[:m]*7))
x=mix*duck[:,None]+rev*.55*duck[:,None]+fx
env=np.ones(N)
for f in SIL:
    i,j=int((F(f)-.14)*SR),int(F(f)*SR);env[i-900:i]=np.linspace(1,.03,900);env[i:j]=.03
x*=env[:,None];x=filt(x,'high',28)
# gentle section leveller: lifts the quiet parts without flattening hits
w=int(SR*1.5);p=np.sqrt(np.maximum(0,__import__('scipy.ndimage',fromlist=['x']).uniform_filter1d((x**2).mean(1),w)));ref=np.percentile(p,80);gn=np.clip((ref/np.maximum(p,ref*.05))**.45,.8,2.6);x*=gn[:,None]
x/=np.percentile(np.abs(x),99.7);x=np.tanh(x*1.15)*.9
fo=int(1.6*SR);e=int(END*SR);x=x[:e];x[-fo:]*=np.linspace(1,0,fo)[:,None]**1.5
sf.write(OUT,x*.93,SR,subtype='PCM_24')
