import * as T from 'three';
/* one skeleton for baking (node) and for playing (browser). 14 joints */
export const BODY={
 sable:{thigh:.48,shin:.47,foot:.09,torso:.50,sw:.200,up:.30,fo:.275,head:.113,neck:.10,leg:.072,arm:.05,hand:.8,boot:1,face:1,cloak:1},
 astro:{thigh:.33,shin:.31,foot:.12,torso:.50,sw:.235,up:.25,fo:.23,head:.185,neck:.05,leg:.105,arm:.078,hand:1.5,boot:1.5,face:2,cloak:.82}};
export const NB=14,SLOT=['skin','boot','belt','metal','hair','hairB','shirt','pants','trim','vest','tunic','cloak','scarf','kippah','turban2','bracer','bag','white','dark','sole','paper'];
const D=Math.PI/180,e=new T.Euler(),v=new T.Vector3(),lean=new T.Quaternion(),q=new T.Quaternion(),q2=new T.Quaternion(),one=new T.Vector3(1,1,1),P=new T.Vector3(),K=new T.Vector3(),A=new T.Vector3();
const eu=(o,x,y,z)=>o.setFromEuler(e.set(x,y,z));
export const REST={l:[0,3,0],r:[0,3,0],la:[0,14,6,0],ra:[0,14,6,0],lean:0,twist:0,side:0,hx:0,hy:0,dy:0};
/* out: array of 14 Matrix4 */
export function fk(B,p,out){const hy=B.thigh+B.shin+B.foot+(p.dy||0);eu(lean,p.lean*D,p.twist*D,p.side*D);const W=(o,x,y,z)=>{o.set(x,y,z).applyQuaternion(lean);o.y+=hy;return o};
 W(P,0,0,0);out[0].compose(P,lean,one);
 W(P,0,B.torso*.92,0);eu(q,p.hx*D,p.hy*D,0);q2.copy(lean).multiply(q);out[1].compose(P,q2,one);
 for(let i=0;i<2;i++){const s=i?1:-1,L=i?p.r:p.l;W(P,s*.095*(B.leg/.072)**.7,.02,0);
  eu(q,-L[0]*D,0,s*L[1]*D);out[2+i].compose(P,q,one);
  /* skirt half follows its leg */eu(q2,-L[0]*(L[0]>0?.80:.62)*D,0,s*L[1]*.8*D);q2.slerp(lean,.12);out[12+i].compose(P,q2,one);
  K.set(0,-B.thigh,0).applyQuaternion(q).add(P);eu(q,(-L[0]+L[2])*D,0,s*L[1]*.6*D);out[4+i].compose(K,q,one);A.set(0,-B.shin,0).applyQuaternion(q).add(K);const fa=(-L[0]+L[2])*.55+(L[3]||0);eu(q,fa*D,s*8*D,0);out[6+i].compose(A,q,one);
  const R=i?p.ra:p.la;W(P,s*B.sw,B.torso*.88,0);eu(q,-R[0]*D,0,s*R[1]*D);q2.copy(lean).multiply(q);out[8+i].compose(P,q2,one);K.set(0,-B.up,0).applyQuaternion(q2).add(P);eu(q,-R[2]*D,0,-s*(R[3]||0)*D);q2.multiply(q);out[10+i].compose(K,q2,one)}
 return out}
