import os,sys,json
name=sys.argv[1];C=json.load(open('cues.json'))[name]
os.environ['LEN']=str(C['n']/30+1);os.environ['BARS']=' '.join(C['bars']);D=os.environ['LEN'];
exec(open('mlib.py').read().replace('default_rng(3)',f"default_rng({len(name)+3})"))
src=open('mus_t.py').read();exec(src[src.index('def groove'):src.index('for b in(0,1)')])
OUDL=[[74,77,81,82,81,77,76,74,77,76,74,73,74,76,77,81],[81,79,77,76,77,79,81,86,84,82,81,79,77,76,74,73]]
for b,st in enumerate(C['st']):
    ch=CH[bars[b]];r=ch[0]
    if st=='g':groove(b,114,b%4,hi=False,ch=84)
    if st=='G':groove(b,120,b%4,hi=True,ch=100)
    if st=='o': # oud led drive
        groove(b,114,None,ch=74)
        for k in range(16):n(oud,OUDL[b%2][k]-(12 if k%2 else 0),b*4+k*.25,.3,98)
    if st=='h': # heavy half time
        low(b,112);osti(b,88);chord(b,cho,116,-12);chord(b,horn,108,-12)
        for k in(0,.75,2,2.75,3.5):n(tk,41,b*4+k,.6,122);n(perc,36,b*4+k,.4,118);n(tuba,r+12,b*4+k,.4,116)
        for k in(1,3):n(perc,38,b*4+k,.4,112)
    if st=='t': # ticking tension
        for k in range(8):n(perc,76 if k%2==0 else 77,b*4+k*.5,.1,78+k*3)
        osti(b,58);n(cel,r+12,b*4,3.8,84);chord(b,trem,56+6*(b%3),0);n(tim,r+12 if r<36 else r,b*4,1,104)
        for k in(0,1.5,3):n(tk,43,b*4+k,.4,84)
    if st=='p': # playful pizz and tuba
        for k in range(8):n(harp,ch[1][[0,2,1,2,0,2,1,0][k]],b*4+k*.5,.25,86)
        for k in(0,2):n(tuba,r+12,b*4+k,.35,92)
        for k in(1,3):n(tuba,r+19,b*4+k,.35,78);n(perc,39,b*4+k,.1,66)
        for k in range(8):n(perc,54,b*4+k*.5,.1,40)
        for k,q in((0,64),(.75,62),(1.5,63),(2.5,64),(3.25,62)):n(perc,q,b*4+k,.2,84)
        for k in range(4):n(oud,[74,76,77,73][k]+(0 if b%2 else 5*(k==2)),b*4+k+.5*(k%2),.4,90)
    if st in'gGoh' and b%4==0:n(perc,49,b*4,1,104)
    if b+1<len(C['st']) and C['st'][b+1]=='E' and st in 'gGoh':fill(b)
E0=C['end']//15
if C['end']%60:  # odd bar: pad with a roll into the logo
    for k in range(6):n(perc,38,E0-1.5+k*.25,.1,60+k*9)
src2=open('mlogo.py').read().replace('_b=E0//4','_b=E0/4').replace('range(_b,min(_b+5,len(bars)))','[_b+i for i in range(int((LEN*2-E0)//4)+1)]').replace('bars[b]','EB[int(b-_b)%5]').replace('CH[EB','CH[EB').replace('b==_b','b==_b')
EB=['D','Bb','C','D','D']
def chord(b,ins,v,o=0,d=4):
    for p in CH[EB[int(b-E0/4)%5] if b>=E0/4 else bars[int(b)]][1]:n(ins,p+o,b*4,d*.98,v)
exec(src2);exec(open('mmix.py').read())
H=C['hit'];PASS=C.get('pass',[])
for f in H:add(boom(),F(f),.5,.12)
for f in H[1:]+[C['end']]:add(whoosh(.5),F(f)-.35,.5,.2)
for f in C.get('w',[]):add(whoosh(.26,.7,800,8000),F(f)-.17,.32,.1)
for f in C.get('pop',[]):add(ding(880)*.8,F(f),.3,.1)
for f in PASS:add(ding(1175),F(f),.55,.4);add(ding(1760),F(f)+.09,.5,.4);add(boom(1.2,120,45),F(f),.35)
for f in C.get('tick',[]):add(ding(1480),F(f),.34,.08)
for f in [C['end']]+C.get('br',[]):add(braam(2.4,36.7),F(f),.75,.3)
add(boom(3.2,110,30),F(C['end']),.9,.3);add(riser(1.4),F(C['end'])-1.42,.8,.2)
for i,q in enumerate((1175,1480,1760,2349)):add(ding(q),F(C['end']+22)+i*.07,.3,.5)
DUCK=H+[C['end']];SIL=[C['end']];END=C['n']/30;OUT=f'rem/public/m_{name}.wav'
exec(open('mend.py').read().replace('int(1.6*SR)','int(.5*SR)'))
