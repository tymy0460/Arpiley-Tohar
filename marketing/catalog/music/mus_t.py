import os
os.environ['LEN']='51';os.environ['BARS']='Dm Dm x x A Dm Bb Gm A Dm Bb Gm A Dm C Bb A Dm A Gm A D Bb C D D'
exec(open('mlib.py').read())
def groove(b,v,m,full=True,hi=False,ch=88):
    osti(b,84 if not hi else 96);low(b,100);drums(b,v,full)
    if m is not None:mel(b,m,110,(horn,tpt,tuba) if hi else (horn,tuba))
    chord(b,cho,ch);n(tim,CH[bars[b]][0]+(12 if CH[bars[b]][0]<36 else 0),b*4,1,118)
    if hi:chord(b,trem,78,12)
def fill(b):
    for k in range(8):n(perc,[50,50,48,48,45,45,43,43][k],b*4+2+k*.25,.2,96)
for b in(0,1):osti(b,70+b*12);low(b,75+b*10);drums(b,96,b==1);chord(b,horn,70+b*15,-12)
n(tim,38,0,2,120);chord(1,cho,85)
for p in(38,45):n(trem,p+12,8,8,46)
for t,d,p in[(8.5,1.5,74),(10,.5,75),(10.5,1.5,74),(12.5,.5,72),(13,.5,70),(13.5,2.2,69)]:n(ney,p,t,d,82)
for t,p in[(8,50),(9.5,57),(10,62),(11,58),(12,50),(13.5,57),(14,63),(15,62)]:n(oud,p,t,1.5,70)
for k in range(16):n(perc,38,16+k*.235,.1,28+k*5.4);n(tk,48+k//4,16+k*.235,.2,40+k*5)
for p in(57,61,64,69):n(trem,p,16,3.55,70)
for k in range(8):n(spic,[57,58,61,62,64,65,67,69][k]+12,16+k*.45,.4,60+k*7)
for j,b in enumerate(range(5,13)):
    groove(b,112,j%4,hi=j>=4);n(perc,49 if j%2==0 else 57,b*4,1,100)
    if j%4==3:fill(b)
for b in(11,12):
    for k in range(4):
        for p in CH[bars[b]][1]:n(tpt,p,b*4+k,.35,104)
# three games: driving, oud lead on top
OUDL=[74,77,81,82,81,77,76,74,77,76,74,73,74,76,77,81]
for j,b in enumerate(range(13,19)):
    groove(b,116,None if j<4 else j%4,hi=j>=4,ch=80)
    c=CH[bars[b]][1]
    for k in range(16):n(oud,(c[(k*2)%3]+12*(k%4==3)) if j%2 else OUDL[k]-(12 if k%2 else 0),b*4+k*.25,.3,96)
    if j in(3,5):fill(b)
for t in(52,58,64,70):n(perc,49,t,1,110)
for b in(19,20):
    osti(b,96);osti(b,70,spic,12);low(b,108);drums(b,120);mel(b,2 if b==19 else 3,120,(horn,tpt,tuba));chord(b,cho,112);chord(b,trem,86,12);n(perc,49,b*4,1,110);n(tim,43 if b==19 else 45,b*4,1,120)
for k in range(10):n(perc,38,81+k*.25,.1,50+k*7)
E0=84
exec(open('mlogo.py').read())
exec(open('mmix.py').read())
G=[780,870,960];PASS=json_pass('t')
HITS=[0,60,300]+[300+60*i for i in range(1,6)]+[660]+G+[1050,1140]
for f in HITS:add(boom(),F(f),.62 if f in(0,300,1140) else .4,.12)
for f in(0,300,780,1140,1260):add(braam(3 if f==1260 else 2.2,36.7),F(f),.8,.3)
add(boom(3.2,110,30),F(1260),.95,.3);add(boom(2.6,70,28),F(120),.5,.3)
for f in[60]+[300+60*i for i in range(1,6)]+[660]+G+[1050,1140,1230,1260]:add(whoosh(.55),F(f)-.385,.55,.2)
for i in range(1,8):add(whoosh(.28,.7,800,8000),F(660+15*i)-.196,.3,.1)
for f in PASS:add(whoosh(.5,.6,900,9000),F(f)-.3,.6,.2);add(ding(1175),F(f),.55,.4);add(ding(1760),F(f)+.09,.55,.4);add(boom(1.2,120,45),F(f),.35)
add(riser(1.88),8.0,.9,.2);add(riser(2.6),39.35,1.0,.2)
add(filt(rng.normal(size=(int(SR*4),2)),'low',420)*np.sin(np.pi*T(4)/4)[:,None]*.35,4,.5,.3)
for i,f in enumerate((150,174,198,222)):add(whoosh(.7,.25,1500,9000),F(f),.22,.5)
for i,q in enumerate((1175,1480,1760,2349)):add(ding(q),F(1320)+i*.07,.35,.5)
DUCK=HITS+[1260];SIL=[300,1260-240+0*0+240];END=50;OUT='rem/public/music_t.wav'
exec(open('mend.py').read())
