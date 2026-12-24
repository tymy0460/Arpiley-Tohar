import * as T from 'three';import{V,smin,sph,ell,cap,box,uni,mesh}from'./sdf.js';import{BODY}from'./rig.js';export{BODY};
export const bn={v:'body'};const N=x=>{bn.v=x};
const E=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
export function man(B,o,p,add0,q=1){
 const add=(g,c,k)=>add0(g,c,k),D=Math.PI/180,rs=n=>Math.round(n*q);
 const hipY=B.thigh+B.shin+B.foot+(p.dy||0),lean=E((p.lean||0)*D,(p.twist||0)*D,(p.side||0)*D),W=(x,y,z)=>V(x,y,z).applyQuaternion(lean).add(V(0,hipY,0));
 const M=(f,a,r,n,c,k)=>{const mn=V(1e9,1e9,1e9),mx=V(-1e9,-1e9,-1e9);for(const v of a){mn.min(v);mx.max(v)}mn.subScalar(r);mx.addScalar(r);add(mesh(f,mn,mx,rs(n)),c,k)};
 const seg=(a,ax,az,l)=>a.clone().add(V(0,-l,0).applyQuaternion(E(ax*D,0,az*D)));
 /* legs: [forward swing, side, knee bend] */
 for(const s of[-1,1]){const L=s<0?p.l:p.r,h=W(s*.095*(B.leg/.072)**.7,.02,0),k=seg(h,-L[0],s*(L[1]||3),B.thigh),a=seg(k,-L[0]+L[2],s*(L[1]||3)*.6,B.shin),fa=(-L[0]+L[2])*.55+(L[3]||0),fq=E(fa*D,s*8*D,0),b=B.boot;
  N('leg'+(s>0?1:0));M(uni(.03,cap(h,k,B.leg*1.12,B.leg*.86),cap(k,a,B.leg*.86,B.leg*.66)),[h,k,a],B.leg*1.4,34,o.pants);
  const top=k.clone().lerp(a,.38),toe=a.clone().add(V(0,-.045*b,.15*b**.8).applyQuaternion(fq)),heel=a.clone().add(V(0,-.045*b,-.025).applyQuaternion(fq));
  const bs=uni(.05,cap(top,a,B.leg*1.02,B.leg*.86),cap(heel,toe,.052*b,.044*b));N('boot'+(s>0?1:0));M(bs,[top,a,toe,heel],.13*b,46,o.boot);
  N('shin'+(s>0?1:0));const cu=k.clone().lerp(a,.40);M(ringd(cu,a.clone().sub(k).normalize(),B.leg*1.16,.022*b),[cu],B.leg*1.5,30,o.trim);
  N('foot'+(s>0?1:0));const so=heel.clone().add(V(0,-.045*b,0).applyQuaternion(fq)),st=toe.clone().add(V(0,-.036*b,.01).applyQuaternion(fq));M(cap(so,st,.017*b,.017*b),[so,st],.05*b,26,'sole')}
 /* torso + tunic skirt */
 const tw=B.sw/.205,c0=W(0,.03,0),c1=W(0,B.torso*.55,.01),c2=W(0,B.torso*.86,0),q1=lean;
 N('body');M(uni(.09,ell(c0,V(.135*tw,.13,.105*tw),q1),ell(c1,V(.165*tw,.17,.118*tw),q1),cap(W(-B.sw*.72,B.torso*.88,0),W(B.sw*.72,B.torso*.88,0),.068*tw)),[c0,c2,W(-B.sw,B.torso*.9,0),W(B.sw,B.torso*.9,0)],.17*tw,52,o.vest);
 const hem=o.long?B.thigh+B.shin*.75:B.thigh*.78,inv=lean.clone().invert(),tv=V(),sway=p.sway||0;
 const skirt=(x,y,z)=>{tv.set(x,y-hipY,z).applyQuaternion(inv);const t=(.10-tv.y)/(hem+.1),tt=Math.max(0,Math.min(1,t)),a=Math.atan2(tv.z,tv.x),zz=tv.z+sway*tt*tt,r=(.150+tt*(o.long?.12:.10))*tw*(1+.05*tt*Math.sin(a*7+1)),rz=r*(o.long?.9:.95),d=(Math.hypot(tv.x/r,zz/rz)-1)*r*.8,dy=Math.max(-t,t-1)*(hem+.1);const dd=Math.max(d,dy);return Math.max(dd,-(Math.max((Math.hypot(tv.x/(r-.022),zz/(rz-.022))-1)*r*.8,(o.solid||o.long?.985:.55)-t)))};
 const hs=[W(-.3*tw,.1,-.3),W(.3*tw,.1,.3),W(-.3*tw,-hem,-.32),W(.3*tw,-hem,.32)];N('skirt');M(skirt,hs,.03,o.long?66:58,o.tunic);
 const trim=(x,y,z)=>{tv.set(x,y-hipY,z).applyQuaternion(inv);const t=-tv.y;return Math.max(skirt(x,y,z)-.013,hem-.055-t)};M(trim,[W(-.34*tw,-hem+.1,-.34),W(.34*tw,-hem-.02,.34)],.03,62,o.trim);
 N('body');M(ell(W(0,.085,0),V(.172*tw,.036,.146*tw),q1),[W(-.18*tw,.08,-.15),W(.18*tw,.09,.15)],.03,34,o.belt);M(box(W(0,.085,.143*tw),V(.034,.03,.014),.008,q1),[W(0,.085,.143*tw)],.05,16,o.metal);
 /* strap */
 if(o.strap){const pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push([W((-.15+.29*t)*tw,.10+(B.torso*.80)*t,(.121+.012*Math.sin(t*3.14))*tw-.035*t*t*tw)])}M(uni(.01,...pts.slice(1).map((b,i)=>cap(pts[i][0],b[0],.019))),[pts[0][0],pts[10][0]],.05,40,o.belt)}
 /* arms: [swing fwd, out, elbow bend, elbow side] */
 const hands=[];for(const s of[-1,1]){const A=s<0?p.la:p.ra,h=W(s*B.sw,B.torso*.88,0),dq=lean.clone().multiply(E(-A[0]*D,0,s*A[1]*D)),e=h.clone().add(V(0,-B.up,0).applyQuaternion(dq)),fq=dq.clone().multiply(E(-A[2]*D,0,-s*(A[3]||0)*D)),w=e.clone().add(V(0,-B.fo,0).applyQuaternion(fq));
  N('arm'+(s>0?1:0));M(uni(.04,sph(h,B.arm*1.3),cap(h,e,B.arm*1.18,B.arm*1.14),cap(e,e.clone().lerp(w,.22),B.arm*1.32,B.arm*1.25)),[h,e,e.clone().lerp(w,.22)],B.arm*2,38,o.shirt);
  N('fa'+(s>0?1:0));M(cap(e.clone().lerp(w,.26),e.clone().lerp(w,.92),B.arm*.98,B.arm*.80),[e,w],B.arm*1.4,28,o.bracer||o.skin);if(o.bracer)for(const t of[.3,.88])M(ringd(e.clone().lerp(w,t),w.clone().sub(e).normalize(),B.arm*(1.16-t*.2),.016*B.hand),[e.clone().lerp(w,t)],B.arm*1.6,26,o.metal);
  const hh=B.hand,loc=(x,y,z)=>V(x*hh,y*hh,z*hh).applyQuaternion(fq).add(w),grip=A[4],fs=[box(loc(0,-.05,0),V(.02,.042,.036).multiplyScalar(hh),.018*hh,fq)];
  for(let i=0;i<4;i++){const z=(i-1.5)*.021,l=[.062,.075,.07,.055][i],a=loc(0,-.088,z);if(grip){const m=loc(-s*.034,-.105,z),n=loc(-s*.05,-.07,z);fs.push(cap(a,m,.0115*hh),cap(m,n,.0105*hh))}else{const m=loc(-s*.008,-.088-l*.55,z*1.05),n=loc(-s*.026,-.088-l,z*1.02);fs.push(cap(a,m,.0115*hh),cap(m,n,.0098*hh))}}
  fs.push(cap(loc(-s*.004,-.028,.032),loc(-s*.018,-.072,.058),.0135*hh,.011*hh));M(uni(.012*hh,...fs),[loc(0,0,0),loc(-s*.05,-.17,.05),loc(.02,-.17,-.05)],.03*hh,40,o.skin);hands.push(loc(-s*.03,-.085,0))}
 /* head */
 const hr=B.head,nb=W(0,B.torso*.92,0),hq=lean.clone().multiply(E((p.hx||0)*D,(p.hy||0)*D,0)),hc=nb.clone().add(V(0,B.neck+hr*1.02,.012).applyQuaternion(lean)),H=(x,y,z)=>V(x*hr,y*hr,z*hr).applyQuaternion(hq).add(hc);
 N('head');M(cap(nb,H(0,-.7,-.1),hr*.52,hr*.47),[nb,H(0,-.7,-.1)],hr*.8,18,o.skin);
 const F=B.face===1,sk=F?uni(hr*.35,ell(H(0,.18,-.08),V(.86,.98,.98).multiplyScalar(hr),hq),ell(H(0,-.45,.18),V(.60,.72,.62).multiplyScalar(hr),hq)):ell(H(0,0,0),V(1,1.02,.98).multiplyScalar(hr),hq);
 const nose=F?uni(hr*.10,cap(H(0,.18,.90),H(0,-.22,1.10),hr*.085,hr*.135),ell(H(0,-.27,.98),V(.20,.10,.15).multiplyScalar(hr),hq)):ell(H(0,-.12,1.0),V(.17,.15,.15).multiplyScalar(hr),hq);
 const ear=[-1,1].map(s=>ell(H(s*.90,-.08,-.08),V(.10,.24,.16).multiplyScalar(hr),hq));
 const browR=F?cap(H(-.42,.24,.80),H(.42,.24,.80),hr*.12):null;
 M(uni(hr*.13,sk,nose,...ear,...(browR?[browR]:[])),[H(-1,-1.2,-1),H(1,1.2,1.2)],hr*.2,84,o.skin);
 /* hair + beard sit outside the skull as own colours */
 const hair=(x,y,z)=>{tv.set(x,y,z).sub(hc).applyQuaternion(hq.clone().invert()).divideScalar(hr);const n=.035*Math.sin(tv.x*13+tv.y*7)+.03*Math.sin(tv.y*15-tv.z*9),d=sk(x,y,z)/hr-(.13+n);const cut=Math.max(d,(tv.z-(.36+Math.max(0,tv.y-.35)*.75)),-.62-tv.y,(o.kippah||o.turban)?tv.y+(tv.z*.30)-.52:-9);return cut*hr*.8};
 M(hair,[H(-1.2,-.8,-1.3),H(1.2,1.4,1)],hr*.1,60,o.hair);
 const beard=(x,y,z)=>{tv.set(x,y,z).sub(hc).applyQuaternion(hq.clone().invert()).divideScalar(hr);const n=.022*Math.sin(tv.x*15)+.010*Math.sin(tv.y*17+tv.x*5),L=o.beard||.3,front=Math.max(0,tv.z-.1);let d=sk(x,y,z)/hr-(.145+n+Math.min(.45,Math.max(0,-.45-tv.y))*L*.45);const chin=ell(V(0,-.96-L*.55,.46-L*.02),V(.44+L*.20,.35+L*.80,.36+L*.06))(tv.x,tv.y,tv.z);d=smin(d,chin-.05*L*Math.sin(tv.x*11)*(tv.y<-1?1:0),.3);const line=-.34+Math.abs(tv.x)*.62-(front<.5?0:0);const mouth=.075-Math.hypot(tv.x*.30,(tv.y+.60+tv.x*tv.x*.5)*1.5);const mu=-.40+.80*tv.x*tv.x+(F?0:.02);return Math.max(d,(tv.y-mu)*.8,-(tv.z+.02),mouth*(tv.z>.4?1:-1))*hr*.8};
 if(o.beard!==0)M(beard,[H(-1.1,-1.6-(o.beard||.3)*1.2,-.2),H(1.1,.3,1.4)],hr*.1,76,o.hairB||o.hair);
 /* eyes: few shapes only */
 for(const s of[-1,1]){if(F){const ec=H(s*.36,.03,.835);if(!o.solid){add(blob(ec,V(.165,.085,.05).multiplyScalar(hr),hq),'white',{noid:1});add(blob(H(s*.35,.035,.875),V(.078,.088,.035).multiplyScalar(hr),hq),'dark');add(blob(H(s*.36,.115,.86),V(.19,.028,.05).multiplyScalar(hr),hq.clone().multiply(E(0,0,-s*.10))),'dark')}else add(blob(ec,V(.085,.085,.06).multiplyScalar(hr),hq),'dark');
   add(blob(H(s*.38,.30,.90),V(.25,.055,.07).multiplyScalar(hr),hq.clone().multiply(E(0,s*.25,s*.14))),o.hairB||o.hair)}
  else{add(blob(H(s*.36,.08,.90),V(.10,.155,.06).multiplyScalar(hr),hq.clone().multiply(E(0,s*.3,0))),'dark');add(blob(H(s*.36+.03,.145,.955),V(.03,.04,.02).multiplyScalar(hr),hq),'white',{noid:1});add(blob(H(s*.38,.40,.88),V(.22,.065,.08).multiplyScalar(hr),hq.clone().multiply(E(0,s*.3,s*.16))),o.hairB||o.hair)}}
 /* kippah or wrapped turban */
 if(o.turban){const T0=[];for(let i=0;i<4;i++)T0.push(new Tor(H(0,.42+i*.17,-.10-i*.03),(.88-i*.15)*hr,(.21-.01*i)*hr,hq.clone().multiply(E(-.16+(i%2)*.18,0,(i%2?1:-1)*.12))));T0.forEach((t,i)=>M(t.f,[H(-1.25,.1,-1.35),H(1.25,1.4,1.2)],hr*.1,46,i%2?o.turban:o.turban2||o.turban));M(ell(H(0,.85,-.15),V(.5,.45,.5).multiplyScalar(hr),hq),[H(-.6,.4,-.8),H(.6,1.35,.5)],.01,16,o.turban)}
 else if(o.kippah){const KX=F?1.17:1.20,KY=F?1.30:1.28,KZ=F?1.33:1.24,kq=hq.clone().multiply(E(-.34,0,0)),kd=(x,y,z)=>{tv.set(x,y,z).sub(hc).applyQuaternion(kq.clone().invert()).divideScalar(hr);const d=Math.hypot(tv.x/KX,(tv.y-.10)/KY,(tv.z)/KZ)-1;return Math.max(d*.9,(F?.66:.62)-tv.y)*hr};M(kd,[H(-1.1,.1,-1.35),H(1.1,1.5,1)],hr*.06,44,o.kippah);const band=(x,y,z)=>{tv.set(x,y,z).sub(hc).applyQuaternion(kq.clone().invert()).divideScalar(hr);return Math.max((Math.hypot(tv.x/(KX+.025),(tv.y-.10)/(KY+.025),tv.z/(KZ+.025))-1)*.9,Math.abs(tv.y-.71)-.055)*hr};M(band,[H(-1.1,.1,-1.35),H(1.1,1.5,1)],hr*.06,60,o.trim)}
 /* cloak: a real cloth sheet with folds, wind from p.wind */
 if(o.cloak){N('cloak');const w=p.wind||[0,0,0],nu=o.nu,nv=o.nv,P=[],Q=[],I=[],Lc=(hipY+B.torso*.9-.22)*B.cloak,th=(F?98:104)*D;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const v=j/nv,u=i/nu*2-1,a=u*th*(1-.18*v),sh=Math.min(1,v/.13),dn=Math.max(0,(v-.10)/.90),rx=T.MathUtils.lerp(hr*.62,B.sw*1.42,sh**.8)+dn*(F?.17:.15)+(F?.03:0)*Math.min(1,dn*3),rz=T.MathUtils.lerp(hr*.62,.165*tw+.03,sh**.8)+dn*.16+(F?.055:0)*Math.min(1,dn*3);const f=(Math.sin(u*9.5+.6+dn*1.1)*(F?.066:.045)*(.6+.4*dn)+Math.sin(u*21+2+dn*2)*.024)*Math.min(1,dn*2.2);let x=Math.sin(a)*(rx+f),z=-Math.cos(a)*(rz+f),y=B.torso*.985-(1-Math.cos(sh*1.45))*.085-dn*Lc;const g=dn**1.5,wv=Math.sin(dn*7-u*2.2+(p.ph||0))*.055*dn;const pv=W(x,B.torso*.985-(1-Math.cos(sh*1.45))*.085-Math.min(dn,.2)*Lc,z);pv.y-=Math.max(0,dn-.2)*Lc*(1-.42*Math.min(1,Math.hypot(...w)*g*.9));pv.x+=w[0]*g+wv*.4;pv.z+=w[2]*g+wv;pv.y+=w[1]*g+wv*.5;pv.y=Math.max(pv.y,p.ground===0?-9:.05);P.push(pv.x,pv.y,pv.z);Q.push(i/nu,dn)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;I.push(a,b,c,b,d,c)}
  const cut=Math.round(nv*.93)*nu*6;for(const[ii,c]of[[I.slice(0,cut),o.cloak],[I.slice(cut),o.trim]]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));g.setIndex(ii);const full=new T.BufferGeometry();full.setAttribute('position',g.attributes.position);full.setIndex(I);full.computeVertexNormals();g.setAttribute('normal',full.attributes.normal);add(g,c,{dbl:1})}
  if(F&&!o.solid){N('body');M(uni(.05,ell(W(0,B.torso*.97,-.115),V(.118,.062,.060),lean.clone().multiply(E(.5,0,0))),ell(W(0,B.torso*.86,-.155),V(.082,.095,.040),lean.clone().multiply(E(.25,0,0)))),[W(-.15,B.torso*.70,-.24),W(.15,B.torso*1.08,0)],.03,40,o.cloak)}
  N('body');M(new Tor(W(0,B.torso*.985+.005,.0),hr*.84,hr*.33,lean.clone().multiply(E(.30,0,0))).f,[W(-.2,B.torso*.98-.07,-.2),W(.2,B.torso*.98+.09,.22)],.03,44,o.scarf||o.cloak)}
 /* satchel with scrolls */
 if(o.bag){N('body');const bc=W(-.20*tw,-.05,.03),bq=lean.clone().multiply(E(0,.1,.06)),b=B.hand;M(box(bc,V(.05,.085,.10).multiplyScalar(.9+.2*b),.03,bq),[bc],.14*b,26,o.bag);M(box(bc.clone().add(V(-.01,.045,0)),V(.055,.045,.105).multiplyScalar(.9+.2*b),.025,bq),[bc],.16*b,26,o.belt);
  for(const[z,y,c]of[[-.05,.17,'paper'],[.01,.21,'paper'],[.06,.16,'paper']]){const a=bc.clone().add(V(0,.03,z)),e=bc.clone().add(V(-.015,y,z*1.35));M(cap(a,e,.024*(.7+.3*b)),[a,e],.05,20,c);M(cap(e.clone().lerp(a,.1),e.clone().lerp(a,.16),.030*(.7+.3*b)),[e],.06,14,'scarf')}}
 return{hands,head:hc,W}}
const blob=(c,r,q)=>{const g=new T.SphereGeometry(1,20,14);g.scale(r.x,r.y,r.z);g.applyQuaternion(q);g.translate(c.x,c.y,c.z);return g};
class Tor{constructor(c,R,r,q){const i=q.clone().invert(),v=V();this.f=(x,y,z)=>{v.set(x,y,z).sub(c).applyQuaternion(i);return Math.hypot(Math.hypot(v.x,v.z)-R,v.y)-r}}}

const ringd=(c,d,R,h)=>(x,y,z)=>{const a=x-c.x,b=y-c.y,e=z-c.z,t=a*d.x+b*d.y+e*d.z,r=Math.sqrt(Math.max(0,a*a+b*b+e*e-t*t));return Math.max(r-R,Math.abs(t)-h)};
