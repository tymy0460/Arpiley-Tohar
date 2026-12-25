import json
def json_pass(k):return json.load(open('pass.json'))[k]
_b=E0//4
for b in range(_b,min(_b+5,len(bars))):
    f_=b==_b
    chord(b,cho,112 if f_ else 84);chord(b,horn,112 if f_ else 78,-12);chord(b,trem,80 if f_ else 58,12)
    r=CH[bars[b]][0];n(cel,r+12,b*4,3.9,90);n(tuba,r+12,b*4,3.9,100 if f_ else 60);n(tim,r if r>=36 else r+12,b*4,2,122 if f_ else 80)
    for k in range(16):n(harp,CH[bars[b]][1][k%3]+12*(k//6),b*4+k*.25,.5,62)
    if not f_:
        for k in(0,1.5,2.5,3):n(tk,45,b*4+k,.4,70)
        for k in range(8):n(perc,54,b*4+k*.5,.1,34)
        for k in(1,3):n(perc,39,b*4+k,.2,58)
for t,d,p in[(0,2,78),(2,1,81),(3,1,86),(4,1.5,86),(5.5,.5,84),(6,2,82),(8,1.5,79),(9.5,.5,81),(10,2,84),(12,4,86)]:n(tpt if t<4 else horn,p-12,E0+t,d*.95,100 if t<4 else 82)
n(perc,49,E0,2,120);n(perc,57,E0,2,120);n(perc,49,E0+12,2,80)
