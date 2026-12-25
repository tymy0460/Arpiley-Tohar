import json,os
def gen(FR):
  o={};P={}
  for s in['sky_a','sky_b','boat_a','boat_b','race_a','race_b','peace']:
      p=f'{FR}/{s}/ov.json'
      if not os.path.exists(p):print('missing',s);continue
      d=json.load(open(p))
      if s=='peace':o[s]=[x['w'] for x in d];continue
      q0=d[0]['q'];k=next((i for i,x in enumerate(d) if x['q']!=q0),None);P[s]=k
      r=[]
      for x in d[:(k or len(d))]:
          L=[]
          for ci,cs in enumerate((('ffafd1','ffa3c2'),('89ffff','7fffff'),('ffff61','ffff5a'))):
              c=[g for g in x['rings'] if g['c'] in cs]
              L.append(min(c,key=lambda g:g['d']) if c else None)
          r.append([g and [g['x'],g['y'],g['r'],g['d']] for g in L])
      o[s]={'q':q0,'opts':d[0]['opts'],'pass':k,'r':r}
      print(s,q0,d[0]['opts'],'pass',k,'of',len(d))
  return o
A=gen('frames');B=gen('framesw')
B.setdefault('peace',[[.5,.4,1]]*90)
j=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
open('rem/src/ov.ts','w').write('export const OV:any='+j(A)+';export const OVW:any='+j(B)+';')
P=lambda D:[D[k]['pass'] for k in('sky_a','boat_a','race_a')]
print(P(A),P(B));json.dump({'v':P(A),'w':P(B)},open('rp.json','w'))
