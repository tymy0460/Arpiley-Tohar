st.textContent+='#arq,#arx,#arbar,#aim,#nwb,#news,#lvb,#mpb,#upd,#act,#ptr,#zone,.how,#game{display:none!important;visibility:hidden!important}';
G.S.all=1;
const T3=G.TERMS.map(x=>({a:x[0]||x.a,h:x[1]||x.h,...(Array.isArray(x)?{}:x)}));
window.QL=null;window.__q=n=>{const L=QL||[];return Array.from({length:n},(_,i)=>{const [a,h,o1,o2]=L[i%L.length];const pos=(L[i%L.length][4]??(i%3));const o=[o1,o2];o.splice(pos,0,h);return{w:{a,h,e:'',r:'',l:1,g:'n'},opts:o}})};
const Vv=new V3();
window.proj=(x,y,z)=>{Vv.set(x,y,z).project(cam);return[+((Vv.x+1)/2).toFixed(4),+((1-Vv.y)/2).toFixed(4),Vv.z<1&&Vv.z>-1?1:0]};
// visible ring gates: [colour, sx, sy, size, dist]
const wp=new V3();
window.rings=()=>{const A=__ar.A;if(!A)return 0;const out=[];A.g.traverse(m=>{if(m.isMesh&&m.geometry.type==='TorusGeometry'){let v=true;m.traverseAncestors(a=>{if(!a.visible)v=false});if(!v)return;m.getWorldPosition(wp);const d=wp.distanceTo(cam.position);const top=m.geometry.parameters.arc<6;const R=m.geometry.parameters.radius;const p=proj(wp.x,wp.y+(top?R*.5:0),wp.z);if(!p[2])return;const q=proj(wp.x,wp.y+R,wp.z),q0=proj(wp.x,wp.y,wp.z);out.push({x:p[0],y:p[1],r:+Math.abs(q[1]-q0[1]).toFixed(4),d:+d.toFixed(1),c:m.material.color?m.material.color.getHexString():(m.material.uniforms?.c?.value?.getHexString?.()||'')})}});
 const b=[...document.querySelectorAll('#arq [data-l]')].map(e=>e.textContent);return{rings:out,opts:b,q:document.querySelector('#arq b')?.textContent}};
const ar=(id,w)=>{QL=w;if(__ar.A)__ar.stop(false);__ar.go(__ar.L.find(a=>a.id===id))};
window.lane=ok=>{const o=[...document.querySelectorAll('#arq [data-l]')];const i=o.findIndex(e=>e.textContent===ok);if(i>=0)__ar.A.pick(i)};
window.arrow={};
const SKYW=[['נהורא','אור','נהר','נר',1],['פשיטא','זה פשוט!','קשה מאוד','אולי',2],['ימא','ים','יום','אם',0]];
Object.assign(SHOTS,{
 sky:{len:150,warm:1,pre(){hero(0);ar('sky',SKYW)},init(){for(let i=0;i<150;i++)G.frame(1/30,false)},act(t){if(!this.q){}const q=document.querySelector('#arq b')?.textContent||'';const w=SKYW.find(x=>q.includes(x[0]));if(w)lane(w[1])},cam(t){const p=P(),f=G.st.f;const a=f+PI+.25*Math.sin(t*.8);look([p.x+Math.sin(a)*9,p.y+3.2,p.z+Math.cos(a)*9],[p.x+Math.sin(f)*20,p.y+2.5,p.z+Math.cos(f)*20],78,.05*Math.sin(t))},ov:()=>rings()},
 boat:{len:150,warm:1,pre(){hero(5);ar('boat',[['ימא','ים','יום','אם',0],['ורמינהו','ויש סתירה','ומותר','ונגמר',2],['ארעא','קרקע','ארבע','רעב',1]])},init(){for(let i=0;i<150;i++)G.frame(1/30,false)},act(t){},cam(t){const p=P(),f=G.st.f;const a=f+PI+.3;look([p.x+Math.sin(a)*10,p.y+3.4,p.z+Math.cos(a)*10],[p.x+Math.sin(f)*14,p.y+2,p.z+Math.cos(f)*14],74,0)},ov:()=>rings()},
 race:{len:150,warm:1,pre(){hero(5);ar('race',[['אורחא','דרך','אור','',0],['תרעא','שער','תרנגול','',1]])},init(){for(let i=0;i<150;i++)G.frame(1/30,false)},act(t){},cam(t){const p=P(),f=G.st.f;const a=f+PI+.3;look([p.x+Math.sin(a)*10,p.y+3.4,p.z+Math.cos(a)*10],[p.x+Math.sin(f)*14,p.y+2,p.z+Math.cos(f)*14],74,0)},ov:()=>rings()},
 golem:{len:150,warm:1,pre(){hero(0);ar('golem',[['נהורא','אור','נהר','נר',1]])},init(){for(let i=0;i<60;i++)G.frame(1/30,false)},cam(t){},ov:()=>rings()},
 boost:{len:120,warm:1,pre(){hero(5);ar('boost',[['נהורא','אור','נהר','נר',1]])},init(){for(let i=0;i<60;i++)G.frame(1/30,false)},cam(t){}},
 frog:{len:90,warm:1,pre(){hero(0);if(__ar.A)__ar.stop(false);G.oa('frog')},init(){for(let i=0;i<60;i++)G.frame(1/30,false)},cam(t){}},
 skyis:{len:90,warm:1,pre(){hero(0);if(__ar.A)__ar.stop(false);G.oa('sky')},init(){for(let i=0;i<90;i++)G.frame(1/30,false)},cam(t){}},
 def:{len:90,warm:1,pre(){hero(0);G.oa('def')},init(){for(let i=0;i<90;i++)G.frame(1/30,false)},cam(t){}},
});
// native camera when a shot leaves look() unset
{const o=window.__cam;window.__cam=()=>{if(window.SH&&SH.native)return;o()}}
for(const k of ['golem','boost','frog','skyis','def'])SHOTS[k].native=true;
st.textContent+='body>*:not(#cv):not(script):not(style){visibility:hidden!important}body>*:not(#cv) *{visibility:hidden!important}';
G.S.flt=new Proxy({},{get:()=>1});
const farFolk=()=>G.folk.forEach(n=>{for(const k of ['x','z','hx','hz','tx','tz'])if(typeof n[k]=='number')n[k]+=6000;n.on=false});
const F1=(n=1,s=1/30)=>{for(let i=0;i<n;i++)G.frame(s,false)};
const opts=()=>[...document.querySelectorAll('#arq [data-l]')].map(e=>e.textContent);
let AN={};const curW=()=>{const q=document.querySelector('#arq b')?.textContent||'';return QL.find(x=>q==='«'+x[0]+'»')};
const right=()=>{const w=curW();if(w)lane(w[1])},wrong=()=>{const w=curW();if(w){const i=opts().findIndex(o=>o!==w[1]);__ar.A.pick(i<0?0:i)}};
// current gate ring for the right answer, in world space
window.gate=()=>{const w=curW(),o=opts(),i=o.indexOf(w[1]);const G3=__ar.A.g.children.filter(g=>g.isGroup&&g.visible&&g.children.some(m=>m.geometry&&m.geometry.type==='TorusGeometry'))[0];const m=G3.children.filter(m=>m.geometry.type==='TorusGeometry')[i];m.getWorldPosition(wp);return{x:wp.x,y:wp.y,z:wp.z,ry:m.rotation.y,f:G.st.f}};
const until=d=>{let n=0;for(;n<900;n++){right();G.frame(1/30,false);const g=gate();if(n>110&&Math.hypot(g.x-P().x,g.z-P().z)<d)break}return gate()};
const rail=(id,L,d,o)=>Object.assign({warm:1,pre(){hero(id==='sky'?0:5);ar(id,L)},init(){const S=this;for(let k=0;k<(o.skip||0);k++){let g0=curW();let n=0;while(curW()===g0&&n++<900){right();F1(1)}}S.g=until(d);S.f0=G.st.f;if(o.wr)wrong();F1(12);if(o.wr)F1(4)},act(t){if(t>(o.wr||0))right();},ov:()=>rings()},o);
const B=(a,r,h)=>{const p=P();return[p.x+Math.sin(a)*r,p.y+h,p.z+Math.cos(a)*r]};
const Fw=(f,r,h)=>{const p=P();return[p.x+Math.sin(f)*r,p.y+h,p.z+Math.cos(f)*r]};
const SW=[['נהורא','אור','נהר','נר',1],['פשיטא','זה פשוט!','סתירה','דרך',2],['ארעא','קרקע','ארבע','ארון',0]];
const BW=[['ימא','ים','יום','אם',1],['ורמינהו','יש סתירה!','ירד גשם','נגמר',0],['תרעא','שער','תשע','שור',2]];
const RW=[['מלכא','מלך','מלח','מלח',0],['אריא','אריה','ארוך','ארוך',1],['ארעא','קרקע','ארבע','ארבע',0]];
Object.assign(SHOTS,{
 sky_a:rail('sky',SW,58,{len:84,wr:.55,speed:()=>1.7,cam(t){const f=G.st.f;look(B(f+PI+lerp(.45,-.1,eio(t/1.6)),lerp(7.5,9.5,t/2.5),lerp(1.0,2.6,t/2.2)),Fw(f,22,lerp(2.5,1.2,t/2.5)),lerp(76,90,t/2.5),lerp(-.16,.1,t/2.5))}}),
 sky_b:rail('sky',SW,26,{len:54,skip:1,speed:t=>t>.45&&t<1.0?.7:1.5,cam(t){const g=this.g,f=this.f0;const p=P();look([g.x+Math.sin(f)*9+Math.cos(f)*3.4,g.y-1.6,g.z+Math.cos(f)*9-Math.sin(f)*3.4],[lerp(g.x,p.x,.75),p.y+.8,lerp(g.z,p.z,.75)],78,.12)}}),
 boat_a:rail('boat',BW,40,{len:84,wr:.5,speed:()=>2.1,cam(t){const f=G.st.f;look(B(f+PI+lerp(-.5,.12,eio(t/1.6)),lerp(8.5,10.5,t/2.5),lerp(1.5,3.6,t/2.2)),Fw(f,16,2.2),lerp(76,88,t/2.5),lerp(.13,-.08,t/2.5))}}),
 boat_b:rail('boat',BW,24,{len:54,skip:1,speed:()=>1.7,cam(t){const g=this.g,f=this.f0;const p=P();look([g.x+Math.sin(f)*7+Math.cos(f)*4.4,.9+t*.3,g.z+Math.cos(f)*7-Math.sin(f)*4.4],[p.x,p.y+1.1,p.z],80,-.1)}}),
 race_a:rail('race',RW,60,{len:84,wr:.5,speed:()=>2,cam(t){const f=G.st.f;look(B(f+PI+lerp(.55,-.1,eio(t/1.6)),lerp(7,9.5,t/2.5),lerp(1.1,3.0,t/2.2)),Fw(f,16,2),lerp(78,92,t/2.5),lerp(-.14,.08,t/2.5))}}),
 race_b:rail('race',RW,28,{len:54,skip:1,speed:()=>1.8,cam(t){const g=this.g,f=this.f0;const p=P();look([g.x+Math.sin(f)*8+Math.cos(f)*3.6,g.y-.2,g.z+Math.cos(f)*8-Math.sin(f)*3.6],[p.x,p.y+1,p.z],78,.1)}}),
 race_s:rail('race',RW,60,{len:45,speed:()=>1.9,cam(t){const f=G.st.f;look(B(f+lerp(1.5,.5,eio(t/1.5)),lerp(5.4,6.6,t),lerp(.7,1.2,t)),Fw(f,0,1),80,.14)}}),
 golem_a:{len:60,warm:1,pre(){hero(0);ar('golem',[['נהורא','אור','נהר','נר',1]])},init(){farFolk();F1(8);AN=P().clone()},act(t){head(PI);},cam(t){const p=AN;look([p.x+2.2-t*.5,p.y+.5+t*.2,p.z+5-t*.8],[p.x-.5,p.y+6.5+t*1.2,p.z-20],76,.08-.05*t)}},
 golem_b:{len:75,warm:1,pre(){hero(0);ar('golem',[['נהורא','אור','נהר','נר',1]])},init(){farFolk();F1(8);AN=P().clone();this.T=__ar.A.sol()},act(t){const [x,,z]=this.T;const k=eo(t/.75);if(t<1){G.p.x=lerp(AN.x,x,k);G.p.z=lerp(AN.z,z,k)}head(PI)},cam(t){const p=AN;look([p.x-5+t*1.4,p.y+2.2+t*.6,p.z+8-t],[p.x+t*.6,p.y+5.5+t*1.2,p.z-18],78,-.08+.04*t)}},
 frog_a:{len:90,warm:1,pre(){hero(0);if(__ar.A)__ar.stop(false);tp(0,null,34,PI)},init(){__T5.frog(()=>{});F1(20)},cam(t){const k=eio(t/3);look([lerp(6,1,k),lerp(1.6,9,k)+G.H(0,30),lerp(52,34,k)],[0,lerp(16,62,k)+G.H(0,0),-300],lerp(70,58,k),lerp(.05,0,k))}},
 frog_b:{len:60,warm:1,pre(){hero(0);if(__ar.A)__ar.stop(false);tp(0,null,34,PI)},init(){__T5.frog(()=>{});F1(20)},cam(t){const k=eo(t/2);look([lerp(-70,-30,k),lerp(58,46,k),lerp(-120,-140,k)],[0,66,-300],64,-.05)}},
 fogw_a:{len:90,warm:1,pre(){hero(0);tp(0,null,118,PI)},init(){farFolk();__T5.open(()=>{});F1(20)},cam(t){const y=G.H(0,118);look([3.6-t*.9,y+.9+t*.3,124-t*1.3],[0,y+7+t*2.4,70],72,.06-.04*t)}},
 fogw_b:{len:90,warm:1,pre(){hero(0);tp(0,null,118,PI)},init(){farFolk();__T5.open(()=>{});F1(20)},cam(t){look([lerp(150,60,t/3),lerp(120,70,t/3),lerp(280,200,t/3)],[0,24,0],60,.04)}},
 peace:{len:90,warm:40,pre(){hero(0);tp(0,null,34,PI)},init(){},act(t){head(PI);K('ArrowUp',0)},cam(t){const p=P();look([p.x+1.6-t*.35,p.y+1.0+t*.18,p.z+6.2-t*.7],[p.x,p.y+3.2+t*.3,p.z-20],62,0)},ov(){return{w:proj(0,G.H(0,0)+15,-30)}}},
 skyis_a:{len:75,warm:1,pre(){hero(0);if(__ar.A)__ar.stop(false);G.oa('sky')},init(){F1(40);AN=P().clone()},cam(t){const p=AN;const a=lerp(.5,-.3,t/2.5);look([p.x+Math.sin(a)*lerp(60,44,t/2.5),p.y+lerp(34,20,t/2.5),p.z+Math.cos(a)*lerp(60,44,t/2.5)],[p.x,p.y+6,p.z-40],72,.1-.06*t)}},
});
const oaW=[['h_tzur',6],['h_gal',7],['h_or',8],['h_hed',9],['h_sofer',10]];
oaW.forEach(([k,i])=>{SHOTS[k]={len:45,pre(){if(__ar.A)__ar.stop(false);hero(i);if(k==='h_gal')tp(380,.2,262,-PI/2);else tp(0,null,26,PI)},init(){farFolk();if(k==='h_gal')G.p.y=.2},act(t){head(k==='h_gal'?-PI/2:PI);K('ArrowUp',k==='h_gal'||k==='h_sofer');K('KeyZ',t>.1&&t<1.2)},cam(t){const p=P();const f=k==='h_gal'?-PI/2:PI;const a=f+lerp(.9,-.6,eio(t/1.5));look([p.x+Math.sin(a)*5.2,p.y+lerp(.6,1.9,t/1.5),p.z+Math.cos(a)*5.2],[p.x,p.y+1.2,p.z],72,lerp(-.1,.08,t/1.5))}}});
st.textContent+='body::before,body::after{display:none!important;content:none!important}';
{const om=window.__men;window.__men=()=>{om();for(const L of [G.ports,G.towers&&[]])(L||[]).forEach(p=>{for(const k in p){const o=p[k];if(o&&o.isObject3D)o.visible=false}})}}
{const o=window.__cam;window.__cam=()=>{if(!window.SH)return;if(!SH.rdy&&!SH.native){return}o()}}
{const o=window.setShot;window.setShot=id=>{SHOTS[id].rdy=0;const S=SHOTS[id],i0=S.init;S.init=function(){i0&&i0.call(S);S.rdy=1};o(id);S.init=i0}}
Object.assign(SHOTS.race_a,{init:rail('race',RW,36,{wr:.4}).init,cam(t){const f=G.st.f;look(B(f+PI+lerp(.35,-.1,eio(t/1.6)),lerp(7,9.5,t/2.5),lerp(1.2,3.0,t/2.2)),Fw(f,16,2),lerp(78,92,t/2.5),lerp(-.14,.08,t/2.5))}});
SHOTS.boat_a.cam=t=>{const f=G.st.f;look(B(f+PI+lerp(-.3,.12,eio(t/1.6)),lerp(8.5,10.5,t/2.5),lerp(1.5,3.6,t/2.2)),Fw(f,16,2.2),lerp(76,88,t/2.5),lerp(.13,-.08,t/2.5))};
SHOTS.golem_b.cam=t=>{const p=AN;look([p.x-3+t*1.2,p.y+1.2+t*.5,p.z+4.5-t*.8],[p.x+t*.3,p.y+6+t*1.1,p.z-18],80,-.1+.05*t)};
SHOTS.frog_a.cam=t=>{const k=eio(t/3);look([lerp(1.5,0,k),lerp(1.6,7,k)+G.H(0,30),lerp(46,22,k)],[0,lerp(18,66,k)+G.H(0,0),-300],lerp(74,60,k),lerp(.06,0,k))};
SHOTS.frog_b.cam=t=>{const k=eo(t/2);look([lerp(-95,-60,k),lerp(72,58,k),lerp(-40,-70,k)],[0,62,-300],66,-.07)};
Object.assign(SHOTS.sky_b,{init:rail('sky',SW,30,{skip:1}).init,speed:()=>1.5,cam(t){const f=G.st.f;look(B(f+lerp(.55,-.35,eio(t/1.7)),lerp(4.6,6,t/1.8),lerp(-.3,1.4,t/1.8)),B(f+PI,2,.7),82,lerp(.2,-.12,t/1.8))}});
Object.assign(SHOTS.boat_b,{init:rail('boat',BW,26,{skip:1}).init,speed:()=>2,cam(t){const f=G.st.f;look(B(f+lerp(.6,-.4,eio(t/1.7)),lerp(7.5,9,t/1.8),lerp(1.1,2.4,t/1.8)),B(f+PI,3,1.3),80,lerp(-.12,.1,t/1.8))}});
SHOTS.golem_b.len=54;SHOTS.golem_b.cam=t=>{const p=P();AN.s=AN.s||p.clone();AN.s.lerp(p,.25);const q=AN.s;look([q.x+2.0-t*.3,q.y+1.5+t*.5,q.z+6],[q.x*.4+AN.x*.6,q.y+5.2+t,AN.z-20],76,.06)};
{const g=SHOTS.golem_b,a=g.act;g.act=function(t){a.call(this,t);if(t>.42)__ar.A.g.traverse(o=>{if(o.isSprite||(o.isMesh&&o.geometry.type==='SphereGeometry'))o.scale.setScalar(.0001)})}}
SHOTS.isle2={len:120,pre(){hero(0);tp(0,null,118,PI)},cam(t){const k=eo(t/5);const a=.35+t*.08,r=lerp(420,1250,k),h=lerp(120,560,k);look([Math.sin(a)*r,h,Math.cos(a)*r],[0,lerp(20,-40,k),0],56,.03-.01*t)}};
{const BW2=[['תרעא','שער','תשע','שור',2],['ארעא','קרקע','ארבע','ארון',0],['ימא','ים','יום','אם',1]];
const bst=S=>{const a=S.act;S.act=function(t){K('ArrowUp',1);K('Shift',1);a.call(this,t)}};
const A=SHOTS.boat_a,Bb=SHOTS.boat_b;
Object.assign(A,rail('boat',BW2,46,{skip:1,wr:.6,len:84,speed:()=>1.55,cam:t=>{const f=G.st.f;look(B(f+PI+lerp(-.35,.12,eio(t/1.8)),lerp(7,9.5,t/2.6),lerp(1.1,2.9,t/2.4)),Fw(f,16,2.4),lerp(80,96,t/2.6),lerp(.16,-.1,t/2.6))}}));bst(A);
Object.assign(Bb,rail('boat',BW2,20,{skip:2,len:54,speed:()=>2.5,cam:Bb.cam}));bst(Bb);}
if(innerWidth>innerHeight){const o=window.__cam;window.__cam=()=>{o();if(window.SH&&SH.rdy&&!SH.native){cam.fov*=.7;cam.updateProjectionMatrix()}}}
