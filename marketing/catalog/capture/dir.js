// runs in page
(()=>{let s=12345;Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};})();
const G=__G,cam=G.R.cam,V3=cam.position.constructor;
const st=document.createElement('style');st.textContent='#hud,#toasts,#title,#load,#rc,#lv,#dlg,#card,#lvm{display:none!important;visibility:hidden!important}';document.head.append(st);
G.S.nofs=true;G.S.mute=true;G.S.seen=true;G.S.done=['neh'];G.S.cur=null;G.start();G.R.auto=false;
const dn={};window.K=(c,on)=>{if(!!dn[c]===!!on)return;dn[c]=on;dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:c,key:c}))};
window.lerp=(a,b,t)=>a+(b-a)*t;window.cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));window.ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};window.eo=x=>1-Math.pow(1-cl(x),3);window.eio=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
let C={p:[0,0,0],l:[0,0,0],fov:60,roll:0};
window.look=(p,l,fov=60,roll=0)=>{C={p,l,fov,roll}};
window.__cam=()=>{if(!window.SH)return;SH.cam&&SH.cam(SHT);cam.position.set(...C.p);cam.up.set(0,1,0);cam.fov=C.fov;cam.updateProjectionMatrix();cam.lookAt(...C.l);cam.rotateZ(C.roll);cam.updateMatrixWorld()};
window.__men=()=>{G.givers.forEach(g=>{for(const k in g)if(g[k]&&g[k].isObject3D)g[k].visible=false});if(window.SH&&SH.men)SH.men(SHT)};
window.head=(h)=>{G.cam.yaw=h+Math.PI;G.cam.drag=3};
window.tp=(x,y,z,f)=>{G.go(x,z);G.p.set(x,y==null?G.H(x,z)+.05:y,z);G.st.f=f;G.v.set(0,0,0)};
window.hero=i=>{if(G.form)0;G.setHero(i,true)};
window.draw6=(i,x,y,z,f,w,o={})=>{G.men.raw('hero',new V3(x,y,z),f,w,Object.assign({ph:0,ph0:0,amp:1,sp:9,vy:0,t:SHT,ch:0},o),G.cols[G.HEROES[i].id],o.s||1.04,o.lean||0,o.roll||0,o.air||0)};
window.PART=(...a)=>{};
window.SH=null;window.SHT=0;
window.setShot=(id)=>{SH=SHOTS[id];SHT=0;SH.pre&&SH.pre();for(let i=0;i<(SH.warm||45);i++)G.frame(1/20,false);SH.init&&SH.init();};
window.step=(n,draw)=>{ // n frames of 1/30, two substeps
  for(let i=0;i<n;i++){const sp=SH.speed?SH.speed(SHT):1;for(let k=0;k<2;k++){SH.act&&SH.act(SHT);const last=draw&&i==n-1&&k==1;G.frame(sp/60,last);SHT+=1/60;}}
};
