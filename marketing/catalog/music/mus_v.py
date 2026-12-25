import os
os.environ['LEN']='65';os.environ['BARS']='D D Dm Dm Dm A A Dm Bb Gm A Dm Bb Gm A Dm A Dm A A D Bb C D Gm A D Bb C D D D'
exec(open('mlib.py').read())
src=open('mus_t.py').read();exec(src[src.index('def groove'):src.index('for b in(0,1)')])
# 0-1.5 peace: harp, oud, soft choir in D
for k in range(12):n(harp,[62,66,69,74,78,81][k%6]-(0 if k<6 else 0),k*.5,1.6,58)
for t,d,p in[(0,1,74),(1,.5,76),(1.5,1.5,78),(3,.5,76),(3.5,1,74),(4.5,1.4,81)]:n(ney,p,t,d,84)
for p in(50,57,62,66):n(cho,p,0,5.9,58)
n(cel,38,0,5.9,60)
# fog arrives: low cluster, taiko heartbeat
for p in(38,39,45):n(trem,p+12,6,12,62);n(cel,p,6,11.8,70)
for p in(50,53,57):n(cho,p,8,9.6,70)
for k in range(12):n(tk,43,6+k,.5,70+k*4);n(tk,43,6+k+.33,.5,50+k*3)
for t,d,p in[(12,1,74),(13,.5,75),(13.5,1,74),(14.5,.5,72),(15,2.6,69)]:n(ney,p,t,d,92)
for k in range(24):n(spic,[50,51,53,51][k%4]+12,12+k*.25,.2,48+k*2)
# five slots: five hits then climb
for k in range(5):n(tim,38+k,18.4+k*.45,.4,80+k*8);n(bell,74+[0,3,7,8,12][k],18.4+k*.45,.9,72)
osti(5,66,spic);
for k in range(24):n(perc,38,22+k*.235,.1,24+k*4);n(tk,48,22+k*.235,.2,36+k*3)
for p in(57,61,64,69):n(trem,p,22,5.6,78);n(horn,p-12,22,5.6,70)
for k in range(8):n(spic,[57,58,61,62,64,65,67,69][k]+12,24+k*.45,.4,64+k*7)
OUDL=[74,77,81,82,81,77,76,74,77,76,74,73,74,76,77,81]
for j,b in enumerate(range(7,13)):
    groove(b,116,j%4,hi=j>=4,ch=92);c=CH[bars[b]][1]
    n(perc,49 if j%2==0 else 57,b*4,1,108)
    for k in range(16):n(oud,OUDL[k]-(12 if k%2 else 0) if j%2==0 else c[(k*2)%3]+12*(k%4==3),b*4+k*.25,.3,84)
    if j in(1,3,5):fill(b)
for b in(13,14): # heroes: brass stabs
    groove(b,120,None,hi=True,ch=100)
    for k in(0,1.333,2.667):
        for p in CH[bars[b]][1]:n(tpt,p,b*4+k,.5,112);n(horn,p-12,b*4+k,.5,112)
        n(perc,49,b*4+k,1,100)
fill(14)
for b in(15,16): # golem: heavy halftime
    r=CH[bars[b]][0];low(b,112);osti(b,90)
    for k in(0,.75,2,2.75,3.5):n(tk,41,b*4+k,.6,124);n(perc,36,b*4+k,.4,120);n(tuba,r+12,b*4+k,.4,120)
    for k in(1,3):n(perc,38,b*4+k,.4,116)
    chord(b,cho,118,-12);chord(b,horn,112,-12)
# frog: silence, tuba joke, pizz
for t,p in[(69,41),(70,38),(71,44),(71.5,43)]:n(tuba,p,t,.4,112)
for t in(69.5,70.5):n(perc,62,t,.1,70)
groove(18,118,3,hi=True,ch=104);n(perc,49,72+1,1,110)
# five letters slam
for k in range(5):
    n(tim,45,76+k*.5,.5,112+k*3);n(perc,49,76+k*.5,.5,86+k*7)
    for p in CH['A'][1]:n(tpt,p+k%2*12,76+k*.5,.3,100);n(horn,p-12,76+k*.5,.4,106)
for p in(57,61,64,69,73):n(trem,p,78,1.9,96);n(cho,p,78,1.9,100)
# light: D major hymn
for j,b in enumerate(range(20,24)):
    groove(b,104 if j<2 else 114,None,hi=True,ch=118)
    for k in range(16):n(harp,CH[bars[b]][1][k%3]+12*(k//6),b*4+k*.25,.5,70)
    n(tuba,CH[bars[b]][0]+12,b*4,3.8,104)
for t,d,p in[(80,2,78),(82,1,81),(83,1,86),(84,1.5,86),(85.5,.5,84),(86,2,82),(88,1.5,79),(89.5,.5,81),(90,1,84),(91,1,88),(92,3,90),(95,1,86)]:
    n(tpt,p-12,t,d*.96,118);n(horn,p-12,t,d*.96,112)
n(perc,49,80,2,124);n(perc,57,80,2,124);n(perc,49,88,1,110)
for b in(24,25):
    osti(b,96);osti(b,70,spic,12);low(b,108);drums(b,120);mel(b,2 if b==24 else 3,120,(horn,tpt,tuba));chord(b,cho,112);chord(b,trem,86,12);n(perc,49,b*4,1,110)
for k in range(10):n(perc,38,101+k*.25,.1,50+k*7)
E0=104
exec(open('mlogo.py').read())
exec(open('mmix.py').read())
PASS=json_pass('v')
CUT=[495,615,735,960,1095]
HITS=[420,540,660,780,820,860,900,1056,1140,1155,1170,1185,1200,1320,1440]
for f in HITS:add(boom(),F(f),.62 if f in(420,900,1200,1440) else .36,.12)
add(boom(3.4,80,26),F(90),.7,.4)
for f in(90,420,900,1200,1560):add(braam(3.2,36.7 if f!=900 else 32.7),F(f),.85,.3)
add(boom(3.2,110,30),F(1560),.95,.3)
for f in[90,180,270,330,420,540,660,780,800,820,840,860,880,900,1056,1200,1320,1380,1440,1530,1560]+CUT:add(whoosh(.5),F(f)-.35,.5,.2)
for i in range(8):add(whoosh(.2,.7,900,8000),F(1320+i*7.5)-.14,.26,.1)
for f in PASS:add(whoosh(.5,.6,900,9000),F(f)-.3,.6,.2);add(ding(1175),F(f),.55,.4);add(ding(1760),F(f)+.09,.55,.4);add(boom(1.2,120,45),F(f),.4)
add(riser(2.9),11.0,1.0,.2);add(riser(1.1),38.9,1.0,.2);add(riser(2.3),49.65,1.0,.2)
add(filt(rng.normal(size=(int(SR*8),2)),'low',420)*np.sin(np.pi*T(8)/8)[:,None]*.5,3,.6,.3)
for f in(192,204,216,228,240):add(whoosh(.7,.25,1500,9000),F(f),.3,.5)
for i,q in enumerate((1175,1480,1760,2349)):add(ding(q),F(1620)+i*.07,.35,.5)
DUCK=HITS+[1560];SIL=[420,1200,1560];END=63;OUT='rem/public/music_v.wav'
exec(open('mend.py').read())
