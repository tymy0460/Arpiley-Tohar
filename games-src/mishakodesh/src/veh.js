/* the purple hero: man -> car (a boat on water) -> plane. the same parts slide between the shapes */
import {T,Bt,M,clamp,mix,rnd,floorAt} from './core.js';import {CY,CN,SP,UB} from './geo.js';import {mats} from './city.js';
const PI=Math.PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const DK='#4a2590',PU='#8a4be8',LI='#c49bff',CC='#5ff2ff',BK='#2a2244',WT='#fff8ea',GO='#ffc531',MD='#2a62d8';
export const vs={k:0,f:0,t:1,tap:-1,w:0,sa:0,dr:0,spd:0,to:0,br:0,ra:0,rw:0,bd:1,ld:1,yl:0,yaw:0,rx:0,rz:0,vf:0,st:0,sh:0,hit:0};
export const VG=new T.Group();const VB=new T.Group();VG.rotation.order='YXZ';VB.position.y=-.8;VG.add(VB);VG.visible=false;
const parts=[],FL=[],WH=[];
/* list of [geometry, colour, matrix, options] -> one mesh */
const me=(...l)=>{const B=new Bt();for(const[g,c,m,o]of l)B.add(g,m||M(),c,o||{});const x=new T.Mesh(B.geo(),mats.w);x.castShadow=true;return x};
const E=(pts,w,bv=.09)=>{const s=new T.Shape();pts.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));const g=new T.ExtrudeGeometry(s,{depth:w-bv*2,bevelEnabled:true,bevelSize:bv,bevelThickness:bv,bevelSegments:2,curveSegments:4});g.translate(0,0,-(w-bv*2)/2);g.rotateY(-PI/2);return g};
const flat=(a,s,d=.1)=>{const q=new T.Shape();a.forEach((k,i)=>i?q.lineTo(k[0]*s,k[1]):q.moveTo(k[0]*s,k[1]));const g=new T.ExtrudeGeometry(q,{depth:d,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:1});g.translate(0,0,-d/2);g.rotateX(PI/2);return g};
/* Magen David on a round shield, lying flat, facing up */
const star=(x,y,z,s,rx=0)=>{const R=M(x,y,z,s,s,s,rx),m=a=>R.clone().multiply(a),L=[[CY,GO,m(M(0,0,0,.5,.03,.5)),{id:.47}],[CY,WT,m(M(0,.006,0,.43,.03,.43)),{id:.47}]];for(const d of[0,PI])for(let i=0;i<3;i++){const w=d+i*2.0944,r=.17;L.push([UB,MD,m(M(Math.sin(w)*r,.022+(d?.003:0),Math.cos(w)*r,.60,.02,.085,0,w)),{id:.47}])}return L};
const G=(...m)=>{const g=new T.Group();g.add(...m);return g};
const part=(o,car,plane,boat)=>{VB.add(o);const f=a=>({p:V(...a[0]),s:V(...(a[1]?(a[1].length?a[1]:[a[1],a[1],a[1]]):[1,1,1])),q:new T.Quaternion().setFromEuler(new T.Euler(...(a[2]||[0,0,0])))}),c=f(car);
 parts.push({o,f:[{p:c.p.clone().multiplyScalar(.16).add(V(0,1.15,0)),s:c.s.clone().multiplyScalar(.03),q:new T.Quaternion().setFromEuler(new T.Euler(rnd(-2,2),rnd(-2,2),rnd(-2,2))).multiply(c.q)},c,f(plane),f(boat||[car[0],.02])]});return o};
/* pointed hull, narrow at the keel */
const hull=(d,w,l,tp)=>{const a=[[0,2.95],[.42,2.35],[.82,1.35],[1.02,.1],[1,-1.2],[.9,-2.35],[-.9,-2.35],[-1,-1.2],[-1.02,.1],[-.82,1.35],[-.42,2.35]].map(q=>[q[0]*w,q[1]*l]),g=flat(a,1,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=clamp(.5-p.getY(i)/d),k=1-t*tp;p.setX(i,p.getX(i)*k);if(p.getZ(i)>0)p.setZ(i,p.getZ(i)*(1-t*tp*.42))}g.computeVertexNormals();return g};
let glow,brake;const fl=(c,o,r,l)=>{const g=new T.ConeGeometry(r,l,10,1,true);g.rotateX(-PI/2);g.translate(0,0,-l/2);return new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}))};
export function buildVeh(sc){
 part(me([E([[-2.05,.34],[-2.12,.86],[-1.55,1.02],[.95,.96],[2.05,.66],[2.2,.44],[1.95,.3],[-1.9,.28]],1.86),PU,null,{id:.11}],[E([[-1.9,.2],[-1.9,.36],[2.05,.36],[2.05,.2]],1.98,.05),BK]),[[0,0,0]],[[0,.08,0],[.6,1,1.12]],[[0,.62,-.55],[.6,.55,.52]]);
 part(me([E([[-1.5,1.06],[-1.5,1.13],[.95,1.07],[2.04,.77],[2.04,.7],[.95,1]],.34,.01),WT]),[[0,0,0]],[[0,.08,0],[.8,1,1.12]],[[0,.62,-.55],[.6,.55,.52]]);
 part(me([E([[-1.45,.95],[-.95,1.46],[.05,1.5],[.98,.93]],1.36,.12),'#9fefff',null,{glow:.35}],[E([[-1.02,1.46],[-.9,1.6],[-.02,1.62],[.16,1.5]],1.3,.06),PU],...star(0,1.70,-.44,.86)),[[0,0,0]],[[0,.02,.5],[.66,.95,1]],[[0,.42,-.45],[.78,.72,.72]]);
 part(me(...star(0,0,0,.9)),[[0,.93,1.42],.86,[.27,0,0]],[[0,1.17,-1.35],.8,[0,0,0]],[[0,.87,1.3],.8,[0,0,0]]);
 for(const[sx,sz]of[[1,1],[-1,1],[1,-1],[-1,-1]]){const w=new T.CylinderGeometry(1,1,1,20),L=[[w,BK,M(0,0,0,.47,.36,.47,0,0,PI/2)],[CY,'#e8e8ff',M(0,0,0,.29,.40,.29,0,0,PI/2)]];for(let i=0;i<3;i++)L.push([UB,DK,M(0,0,0,.42,.1,.5,i*PI/3)]);const sp=me(...L),sg=G(sp);WH.push({sp,sg,front:sz>0});part(sg,[[sx*.93,.47,sz*1.36]],[[sx*.26,.62,sz*.95],.36],[[sx*.45,.42,sz*.8],.3]);
  const fd=new T.CylinderGeometry(.58,.58,.3,18,1,false,PI*.02,PI*.96),m=me([fd,PU]);m.rotation.set(-PI/2,0,PI/2,'ZYX');part(G(m),[[sx*.88,.46,sz*1.36]],[[sx*.24,.62,sz*.95],.4],[[sx*.4,.4,sz*.8],.3])}
 for(const s of[1,-1]){part(me([flat([[0,1.15],[2.5,-.35],[3,-.95],[2.4,-1.05],[0,-.95]],s),PU],[flat([[2.45,-.3],[3.05,-1],[3.15,-1.5],[2.75,-1.1],[2.3,-1.02]],s),CC,null,{glow:1.2}],[flat([[.3,.55],[2.3,-.55],[2.3,-.72],[.3,.25]],s),WT,M(0,.05,0)]),[[s*.8,.36,-.1],[.1,.8,.62],[0,s*.5,0]],[[s*.4,.78,-.15],[1,1,1],[0,0,s*.07]],[[s*.5,.4,-.1],[.1,.5,.5],[0,s*.3,0]]);
  part(me([UB,PU,M(0,0,0,.09,.52,.46)]),[[s*.72,1.24,-1.86],[1,1,.8],[.25,0,0]],[[s*.62,1.5,-2.45],[1.1,2,1.6],[-.45,0,-s*.38]],[[s*.68,1.28,-1.75],[1,1.9,.7],[.3,0,0]]);
  const f=G(fl('#5ff2ff',.75,.2,1.5),fl('#ffffff',.9,.1,.9));f.position.z=-.45;FL.push(f);part(G(me([CY,'#d6d3f2',M(0,0,0,.23,.9,.23,PI/2)],[CY,CC,M(0,0,-.45,.18,.06,.18,PI/2),{glow:2.4}]),f),[[s*.45,.42,-2.0],.62],[[s*.52,.72,-2.2],1.35],[[s*.45,.42,-2.5],.85]);
  part(me([SP,'#fffbe6',M(0,0,0,.17,.17,.17),{glow:1.6}]),[[s*.62,.68,2.02],[1.35,.75,.7],[.2,0,0]],[[s*.42,.66,1.95],[.7,.6,.9]],[[s*.4,.72,2.2],[.7,.6,.7]])}
 part(me([UB,DK,M(0,0,0,2,.09,.52)]),[[0,1.52,-1.92],1,[-.12,0,0]],[[0,.98,-2.5],[1.25,1,1.35]],[[0,1.75,-1.9],[.8,1,.9],[-.12,0,0]]);
 part(me([new T.ConeGeometry(.56,1.5,18),LI,M(0,0,0,1,1,1,PI/2)]),[[0,.55,1.7],.02],[[0,.66,2.75],[1,.68,1]]);
 brake=new T.Mesh(new T.BoxGeometry(1.5,.12,.06),new T.MeshBasicMaterial({color:'#ff3355'}));brake.position.set(0,.06,-.09);part(G(me([UB,BK,M(0,0,0,1.66,.4,.1)]),brake),[[0,.68,-2.2],1,[.12,0,0]],[[0,.8,-2.35],.3],[[0,.6,-2.38],[.8,.7,1]]);
 part(me([hull(1,1.12,1,.5),DK,M(0,.22,0),{id:.11}],[hull(.12,1.16,1.02,0),WT,M(0,.56,0),{id:.47}],[hull(.2,1.14,1.01,0),PU,M(0,.7,0),{id:.21}],[hull(.06,.9,.9,0),LI,M(0,.83,0),{id:.83}]),[[0,.5,0],.02],[[0,.6,0],.02],[[0,-.05,0]]);
 part(me([CY,GO,M(0,.5,0,.035,1.1,.035)],[E([[0,.5],[0,0],[-1.1,.25]],.06,.012),PU,M(0,.55,0),{id:.35}]),[[0,.7,-1],.02],[[0,.8,-1.5],.02],[[0,1.8,-1.9]]);
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'rgba(190,130,255,1)');g.addColorStop(.6,'rgba(95,242,255,.45)');g.addColorStop(1,'rgba(95,242,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);glow=new T.Mesh(new T.PlaneGeometry(4.4,6.6).rotateX(-PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,opacity:0}));glow.visible=false;
 for(const p of parts){pose(p,p.f[0],p.f[0],1,0)}sc.add(VG,glow,skid.m,trail.m,wake.m)}
const pose=(q,a,b,e,sp)=>{q.o.position.lerpVectors(a.p,b.p,e);q.o.scale.lerpVectors(a.s,b.s,Math.max(0,e));q.o.quaternion.slerpQuaternions(a.q,b.q,clamp(e));if(sp)q.o.rotateZ(sp)};
/* flat strips left behind: tyre marks and wing-tip trails */
class Rib{constructor(n,c,life,op){this.n=n;this.life=life;this.op=op;const g=this.g=new T.BufferGeometry(),k=new T.Color(c),I=[];this.V=new Float32Array(n*12);this.C=new Float32Array(n*16);this.A=new Float32Array(n);this.h=0;this.last={};for(let i=0;i<n;i++){I.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3);for(let j=0;j<4;j++)this.C.set([k.r,k.g,k.b,0],i*16+j*4)}g.setIndex(I);g.setAttribute('position',new T.BufferAttribute(this.V,3));g.setAttribute('color',new T.BufferAttribute(this.C,4));this.m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));this.m.frustumCulled=false;this.m.visible=false}
 add(id,...q){const o=this.last[id];this.last[id]=q;if(!o)return;const j=this.h*12;for(let i=0;i<6;i++){this.V[j+i]=o[i];this.V[j+6+i]=q[i]}this.A[this.h]=1;this.h=(this.h+1)%this.n;this.live=true;this.g.attributes.position.needsUpdate=true}
 cut(){this.last[0]=this.last[1]=null}
 tick(dt){if(!this.live){this.m.visible=false;return}this.m.visible=true;this.live=false;for(let i=0;i<this.n;i++){if(this.A[i]<=0&&!this.C[i*16+3])continue;this.A[i]-=dt/this.life;this.live=true;const a=clamp(this.A[i]*2)*this.op;for(let j=0;j<4;j++)this.C[i*16+j*4+3]=a}this.g.attributes.color.needsUpdate=true}}
const skid=new Rib(300,'#3a2450',5,.6),trail=new Rib(220,'#e6fbff',1.1,.75),wake=new Rib(260,'#ffffff',2.6,.8);
const calm=()=>{skid.cut();trail.cut();wake.cut()};
export const vehOff=()=>{Object.assign(vs,{k:0,f:0,t:1,tap:-1,dr:0,br:0,ra:0,rw:0,w:0,rx:0,rz:0,yaw:0,hit:0});VG.visible=false;if(glow)glow.visible=false;calm()};
/* short press changes shape, holding drifts or rolls */
const press=(dt,i)=>{if(i.pp)vs.tap=0;let h=false;if(vs.tap>=0){if(i.pH){vs.tap+=dt;h=vs.tap>.22}if(i.pr||!i.pH){const s=vs.tap<.34;vs.tap=-1;if(s)return 2}}return h?1:0};
const steer=(ix,iz)=>{const l=Math.hypot(ix,iz),s=clamp(ix*1.15,-1,1);let g=clamp(iz*1.4,-1,1);if(Math.abs(iz)<.35&&l>.3)g=Math.max(g,Math.abs(ix)*.75);return[Math.abs(s)<.12?0:s,Math.abs(g)<.12?0:g]};
export const TOP=48;
/* i: {ix,iz,jp,jh,c,pp,pr,pH,on,wet}; returns the shape to change into, or -1 */
export function car(dt,i,p,v,st,fx){const th=press(dt,i),bo=vs.k===3;if(th===2)return 2;if(i.on&&bo!==!!i.wet)return i.wet?3:1;const[s,g]=steer(i.ix,i.iz),top=bo?42:TOP;let h=st.f,vf=v.x*Math.sin(h)+v.z*Math.cos(h);
 if(i.on){if(g>0)vf+=(vf<0?60:(bo?28:36)*Math.max(0,1-vf/(top*Math.max(.5,g))))*g*dt;else if(g<0)vf=vf>1?Math.max(0,vf+(bo?34:58)*g*dt):Math.max(-15,vf+26*g*dt);else vf*=Math.exp(-dt*.8);if(bo&&vf>top)vf*=Math.exp(-dt*1.5);
  vs.sa=!bo&&Math.abs(s)>.8&&vf>31?vs.sa+dt:0;const want=(th===1||vs.sa>.5)&&vf>8&&(Math.abs(s)>.15||vs.dr>.3);vs.dr+=((want?1:0)-vs.dr)*Math.min(1,dt*(want?9:4.5));
  const d=vs.dr,w=s*((bo?1.45:1.75)+d*.75)*Math.min(1,Math.abs(vf)/9)*(vf<-.5?-1:1);vs.w+=(w-vs.w)*Math.min(1,dt*9);const ol=v.x*Math.cos(h)-v.z*Math.sin(h),h0=h;h-=vs.w*dt;const X=Math.sin(h),Z=Math.cos(h),wx=Math.sin(h0)*vf+Math.cos(h0)*ol,wz=Math.cos(h0)*vf-Math.sin(h0)*ol;let nf=wx*X+wz*Z,nl=wx*Z-wz*X;const k=Math.exp(-dt*(bo?3.4-1.6*d:10-7.5*d)),lo=Math.abs(nl)*(1-k);nl*=k;nf+=lo*.82*d*(g>0?1:.3);nf*=1-dt*.12*d;v.x=X*nf+Z*nl;v.z=Z*nf-X*nl;vs.vf=nf;
  if(i.jp){v.y=10.5;fx.jump()}
  if(!bo&&d>.35&&Math.hypot(nf,nl)>7){for(const e of[-1,1]){const x=p.x-X*1.36+Z*e*.93,z=p.z-Z*1.36-X*e*.93,y=p.y+.07;skid.add(e<0?0:1,x-Z*.17,y,z+X*.17,x+Z*.17,y,z-X*.17);if(Math.random()<dt*30)fx.puff(x-X*.5,p.y+.35,z-Z*.5,.85+d*.4);if(Math.random()<dt*24)fx.spark(x,p.y+.2,z)}}else skid.cut();
  if(bo){const q=Math.abs(nf);if(q>4){const o=.5+q*.012;for(const e of[-1,1]){const x=p.x-X*2.3+Z*e*o,z=p.z-Z*2.3-X*e*o,w=.12+q*.006;wake.add(e<0?0:1,x-Z*w-X*.1,.1,z+X*w-Z*.1,x+Z*w,.1,z-X*w);if(Math.random()<dt*q*.9)fx.splash(p.x+X*1.4+Z*e*.9,p.y+.15,p.z+Z*1.4-X*e*.9)}if(d>.4&&Math.random()<dt*60)fx.splash(p.x-X*2+Z*Math.sign(s)*-1.1,p.y+.2,p.z-Z*2-X*Math.sign(s)*-1.1)}else wake.cut()}
  if(!bo)if(vf>4&&g<-.5&&Math.random()<dt*18)fx.puff(p.x-X*1.6,p.y+.3,p.z-Z*1.6,.6)}
 else{skid.cut();wake.cut();vs.w*=Math.exp(-dt*2);h-=vs.w*dt*.5+s*.6*dt;vs.dr*=Math.exp(-dt*3)}
 st.f=h;vs.st+=(s*.5-vs.st)*Math.min(1,dt*10);const b=g<0&&vf>1||vs.dr>.4;brake.material.color.set(b?'#ff6a7e':'#c41f40');v.y-=27*dt;return -1}
export function plane(dt,i,p,v,st,fx,E){const th=press(dt,i);if(th===2)return 0;let[s,g]=steer(i.ix,i.iz);if(s)vs.ld=Math.sign(s);/* a long press rolls the plane round and round, to the side it is steered to; letting go brings it level */if(th===1){vs.bd=vs.ld;vs.rw+=(vs.bd*7.6-vs.rw)*Math.min(1,dt*7);vs.ra+=vs.rw*dt;vs.br=1}else if(vs.br){const T=PI*2,q=vs.rw<0?-1:1,e=q>0?Math.ceil(vs.ra/T-.02)*T:Math.floor(vs.ra/T+.02)*T,d=Math.abs(e-vs.ra);vs.rw=q*Math.min(Math.max(Math.abs(vs.rw),4),d*5+.6);if(d<=Math.abs(vs.rw)*dt+.02){vs.ra=vs.rw=vs.br=0}else vs.ra+=vs.rw*dt}if(Math.abs(vs.ra)>62.8)vs.ra%=PI*2;if(Math.abs(i.iz)<.35)g=0;vs.to-=dt;let up=(i.jh?1:0)-(i.c?1:0);if(vs.to>0)up=1;if(p.y>330&&up>0)up=0;
 let h=st.f;const r=Math.hypot(p.x,p.z);if(r>E-60&&(p.x*Math.sin(h)+p.z*Math.cos(h))/r>-.1)s=-(Math.sign(Math.sin(Math.atan2(-p.x,-p.z)-h))||1);
 vs.spd+=((vs.to>.5?16:g>.2?64:g<-.2?24:42)-vs.spd)*Math.min(1,dt*1.5);vs.w+=(s*1.5-vs.w)*Math.min(1,dt*4.5);h-=vs.w*dt;st.f=h;const X=Math.sin(h),Z=Math.cos(h);
 /* the nose lifts by itself before a hillside */
 const F=d=>floorAt(p.x+X*d,p.z+Z*d,p.y+60).h,here=floorAt(p.x,p.z,p.y).h,a=Math.max(F(6),F(14),F(24),F(36),F(60)-8);let vy=up*(up>0?19:23);if(a>here+3&&a+7>p.y)vy=Math.max(vy,clamp((a+8-p.y)*2.2,8,46));
 v.x=X*vs.spd;v.z=Z*vs.spd;v.y+=(vy-v.y)*Math.min(1,dt*(vy>20?7:3.4));
 if(vs.spd>28&&vs.t>=1){const c=Math.cos(vs.rz),q=Math.sin(vs.rz);for(const e of[-1,1]){const l=e*3.4,x=p.x+Z*l*c-X*1.4,z=p.z-X*l*c-Z*1.4,y=p.y+.8+l*q;trail.add(e<0?0:1,x,y-.07,z,x,y+.07,z)}}else trail.cut();
 if(Math.random()<dt*26)fx.jet(p.x-X*3.6,p.y+.7,p.z-Z*3.6);vs.vf=vs.spd;if(i.on&&vs.to<=0&&v.y<1){v.y=0;return i.wet?3:1}return -1}
/* after the move: was the way blocked? lose the speed that did not turn into motion */
export function vehHit(x0,z0,dt,p,v,st,fx){if(!vs.k||dt<=0)return;const want=Math.hypot(v.x,v.z),ax=(p.x-x0)/dt,az=(p.z-z0)/dt,got=Math.hypot(ax,az);vs.hit-=dt;if(want<6||got>want*.86)return;v.x=ax;v.z=az;if(vs.k===2){vs.spd=Math.max(18,vs.spd*.9);vs.to=Math.max(vs.to,.45);v.y=Math.max(v.y,14)}if(want-got>16&&vs.hit<=0){vs.hit=.6;fx.bump(p.x+Math.sin(st.f)*2,p.y+.8,p.z+Math.cos(st.f)*2)}}
export function toForm(k,p,v,st){vs.f=vs.k;vs.k=k;vs.t=0;vs.tap=-1;vs.dr=0;vs.br=vs.ra=vs.rw=0;VG.visible=true;vs.yl=p.y;calm();const h=st.f;if(k%2){vs.w=0;if(vs.f===0){vs.yaw=vs.rx=vs.rz=0;const f=Math.max(12,Math.hypot(v.x,v.z));v.x=Math.sin(h)*f;v.z=Math.cos(h)*f;if(st.gr)v.y=5}}if(k===2){vs.spd=Math.max(14,Math.hypot(v.x,v.z)*.6);vs.to=1.25;v.y=15}if(k===0){v.x*=.5;v.z*=.5;v.y=Math.max(v.y,st.gr?6:3)}}
/* how much of the man is visible, 0..1 */
export const manScale=()=>vs.k===0?(vs.f?clamp(vs.t*2.2-1.1):1):vs.f===0?Math.max(0,1-vs.t*2.6):0;
export function vehDraw(dt,t,p,v,st,floor){skid.tick(dt);trail.tick(dt);wake.tick(dt);if(!vs.k&&vs.t>=1){if(VG.visible){VG.visible=false;glow.visible=false;calm()}return}
 const h=st.f,N=parts.length;if(vs.t<1||VG.userData.f!==vs.k){vs.t=Math.min(1,vs.t+dt/.62);VG.userData.f=vs.t>=1?vs.k:-1;for(let i=0;i<N;i++){const u=clamp((vs.t-i/N*.42)/.58),c=1.35,e=1+(c+1)*(u-1)**3+c*(u-1)**2;pose(parts[i],parts[i].f[vs.f],parts[i].f[vs.k],e,vs.f&&vs.k||u>=1?0:(1-u)*(i%2?5:-5))}}
 let rx=0,rz=0,yw=0;const fy=floor(p.x,p.z,p.y+.5);if(vs.k===3){const q=Math.min(1,Math.abs(vs.vf)/30);rx=(p.y-fy>.4?-v.y*.02:-.02-q*.1+Math.sin(t*(2+q*7))*(.025+q*.012));rz=vs.w*.14*q+Math.sin(t*1.7)*.03*(1-q);yw=-vs.w*.12*vs.dr}else if(vs.k===1){const X=Math.sin(h),Z=Math.cos(h);if(p.y-fy<.4){const a=floor(p.x+X*1.5,p.z+Z*1.5,p.y+.5),b=floor(p.x-X*1.5,p.z-Z*1.5,p.y+.5),l=floor(p.x+Z,p.z-X,p.y+.5),q=floor(p.x-Z,p.z+X,p.y+.5);rx=-clamp(Math.atan2(a-b,3),-.7,.7);rz=clamp(Math.atan2(l-q,2),-.6,.6)}else rx=clamp(-v.y*.018,-.35,.4);rz+=-vs.w*.05*Math.min(1,Math.abs(vs.vf)/20);yw=-vs.w*.1*vs.dr}else if(vs.k===2){rx=-v.y*.021;rz=vs.w*.62}
 const k=Math.min(1,dt*(vs.k===1?14:vs.k===3?6:7));vs.rx+=(rx-vs.rx)*k;vs.rz+=(rz-vs.rz)*k;vs.yaw+=(yw-vs.yaw)*k;const ro=vs.k===2?vs.ra:0;vs.yl+=(p.y-vs.yl)*Math.min(1,dt*20);if(Math.abs(p.y-vs.yl)>1.2)vs.yl=p.y-Math.sign(p.y-vs.yl)*1.2;
 VG.position.set(p.x,(vs.k===2?p.y:vs.yl)+.8+(vs.k===2?Math.sin(t*2.6)*.08:vs.k===3?Math.sin(t*1.9)*.07-.36:0),p.z);VG.rotation.set(vs.rx,h+vs.yaw,vs.rz+ro);
 for(const w of WH){w.sp.rotation.x+=(vs.k===1?vs.vf/.47:3)*dt;w.sg.rotation.y=w.front&&vs.k===1&&vs.t>=1?-vs.st:0}
 const thr=vs.k===2?.75+vs.spd/70:vs.k===1?.12+vs.dr*.5+Math.max(0,vs.vf-34)/40:vs.k===3?.1+Math.max(0,vs.vf)/45:0;for(const f of FL){f.scale.set(1,1,thr*rnd(.8,1.25)+.001);f.visible=thr>.2}
 glow.visible=vs.k===1;if(glow.visible){glow.position.set(p.x,fy+.09,p.z);glow.rotation.y=h;glow.material.opacity=Math.max(0,.7-(p.y-fy)*.5)*vs.t}}

/* a second copy of the parts for a friend's vehicle; geometry and materials are shared */
export function vehGhost(){const g=VG.clone(true),o=g.children[0].children;g.visible=false;let f=-1;return{g,set(k,t){if(k!==f){f=k;parts.forEach((q,i)=>{const a=q.f[k];o[i].position.copy(a.p);o[i].scale.copy(a.s);o[i].quaternion.copy(a.q);o[i].visible=a.s.x>.03})}}}}
