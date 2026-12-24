import './guard.js';
import * as T from 'three';
T.ColorManagement.enabled=false;
export {T};export const S8=!!window.__S8;/* false: pen line, true: soft faceted */
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let sd=7;export const seed=n=>{sd=n};export const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};export const rr=(a,b)=>a+R()*(b-a),pick=a=>a[R()*a.length|0];
export const rnd=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.random()*a.length|0];
export const angd=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
/* ---------- device ---------- */
const UA=navigator.userAgent||'';export const COARSE=matchMedia('(pointer:coarse)').matches;export const MOBILE=COARSE&&Math.min(screen.width,screen.height)<900;
export const QP=new URLSearchParams(location.search);
/* ---------- shared uniforms ---------- */
export const SUN=new T.Vector3(-.55,.44,.36).normalize();
export const U={uT:{value:0},uP:{value:new T.Vector3()},uB:{value:null},uG:{value:null},uL:{value:null},uM:{value:null},uK:{value:null},uTr:{value:null},uTn:{value:null},uV:{value:1},uSh:{value:62},uHt:{value:null},uS:{value:null},uD:{value:new T.Vector4()},uC:{value:Array.from({length:8},()=>new T.Vector3(1e5,1e5,1))}};
import {ISL} from './isl.js';
export const WS=2400,N=1024,ISLP={x:-320,z:-1000,r:92};let HG=null;
T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );directLight.color*=bakeS;');
/* ---------- painterly brush texture ---------- */
export const brush=()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,512,512);seed(5);for(let i=0;i<2200;i++){const v=rr(58,202)|0,x=R()*512,y=R()*512,l=rr(14,70),w=rr(3,15),a=rr(-.5,.5)+(R()<.25?1.4:0);g.globalAlpha=rr(.12,.4);g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=w;g.lineCap='round';for(const ox of[-512,0,512])for(const oy of[-512,0,512]){if(x+ox<-90||x+ox>602||y+oy<-90||y+oy>602)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+Math.cos(a)*l*.5+4,y+oy+Math.sin(a)*l*.5-5,x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke()}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
/* every solid surface goes through here: it writes colour+glow / normal+distance / light,id,role into three buffers */
export const ROLE={none:0,water:.2,cloud:.4,ground:.6,grass:.8};
export const P=(m,o={})=>{m.customProgramCacheKey=()=>'P'+(o.key||'');m.shadowSide=T.DoubleSide;m.userData.g=1;m.onBeforeCompile=s=>{for(const k in U)s.uniforms[k]=U[k];if(o.u)Object.assign(s.uniforms,o.u);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;uniform vec3 uP;'+(o.bare?'':'attribute vec4 aid;')+'varying vec4 vI;varying vec3 vWN,vWP;'+(o.vp||'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.vs||'')).replace('#include <fog_vertex>',`{vec4 wq=vec4(transformed,1.);vec3 wn=objectNormal;float ih=0.;
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;ih=instanceMatrix[3].x*.371+instanceMatrix[3].z*.173;
#endif
vWN=normalize(mat3(modelMatrix)*wn);vWP=(modelMatrix*wq).xyz;${o.bare?'vI=vec4(.5,0.,0.,0.);':'vI=vec4(fract(aid.x+ih),aid.y,aid.zw);'}${o.ve||''}}`);
 if(o.vb)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',o.vb);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nlayout(location=1) out highp vec4 gN;layout(location=2) out highp vec4 gL;varying vec4 vI;varying vec3 vWN,vWP;uniform sampler2D uB,uG,uL,uM;uniform highp sampler2DArray uK;uniform float uT,uSh,uV;uniform vec3 uP;float bakeS=1.;\n'+(o.fp||'')).replace('#include <alphatest_fragment>',`vec3 alb=diffuseColor.rgb;float gE=0.,gI=vI.x;vec3 n2=normalize(vWN)*(gl_FrontFacing?1.:-1.);${o.bare?'':'{float kk=floor(vI.y+.02),e=fract(vI.y+.02)-.02;gE=e*1.1;if(kk>.5){vec4 t=texture(uK,vec3(vI.zw,kk-1.));alb=mix(alb,t.rgb,t.a);}}'}
 ${S8&&!o.smooth?'n2=normalize(cross(dFdx(vWP),dFdy(vWP)));n2*=sign(dot(n2,cameraPosition-vWP)+1e-5);':''}${o.fs||''}diffuseColor.rgb=vec3(1.);`).replace('#include <opaque_fragment>',`gl_FragColor=vec4(alb,clamp(gE,0.,1.));gN=vec4(n2,length(vViewPosition));gL=vec4(clamp(reflectedLight.directDiffuse.g*PI,0.,1.),${o.id||'gI+(gl_FrontFacing?0.:.37)'},${(o.role||0).toFixed(2)},1.);`)};return m};
export const WIND=`{vec3 wo=vec3(0.);
#ifdef USE_INSTANCING
wo=instanceMatrix[3].xyz;
#endif
float wh=max(position.y-1.,0.);float wt=uT*1.3+wo.x*.11+wo.z*.13;transformed.x+=(sin(wt)+sin(wt*2.3+position.z*.9)*.4)*wh*.013;transformed.z+=(cos(wt*.9)+sin(wt*2.7+position.x*1.1)*.4)*wh*.010;}`;
/* ---------- height ---------- */
const img=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(new Error('load '+u));i.src=u});
export const loadWorld=async(base,onp=()=>{})=>{let n=0;const st=p=>p.then(r=>{onp(++n/7);return r});
 const[lay,hi,gr,li,mp,mk,sk]=await Promise.all([st(fetch(base+'layout.json').then(r=>{if(!r.ok)throw new Error('layout');return r.json()})),st(img(base+'height.png')),st(img(base+(MOBILE?'ground2.webp':'ground.webp'))),st(img(base+'light.webp')),st(img(base+'map.webp')),st(img(base+'mask.webp')),st(img(base+(MOBILE?'sky2.webp':'sky.webp')))]);
 const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});g.drawImage(hi,0,0);const d=g.getImageData(0,0,N,N).data;HG=new Float32Array(N*N);for(let i=0;i<N*N;i++)HG[i]=(d[i*4]*256+d[i*4+1])/65535*360-40;
 /* the islands rise out of the open sea */for(const I of[ISLP,...(window.__pub?[]:ISL)]){const c0=WS/N;for(let j=0;j<N;j++){const z=(j+.5)*c0-WS/2-I.z;if(Math.abs(z)>I.r*1.6)continue;for(let i=0;i<N;i++){const x=(i+.5)*c0-WS/2-I.x;if(Math.abs(x)>I.r*1.6)continue;const a=Math.atan2(z,x),q=Math.hypot(x,z)/(I.r*(1+.05*Math.sin(a*3+1)+.035*Math.sin(a*7)));if(q>1.6)continue;const y=q<.8?2.6+1.0*ss(.8,.3,q):q<1?mix(-.35,2.6,1-(q-.8)/.2):-.35-(q-1)*22;const k=j*N+i;HG[k]=Math.max(HG[k],y)}}}
 const tx=(im,srgb)=>{const t=new T.Texture(im);t.flipY=false;t.colorSpace=T.NoColorSpace;t.anisotropy=MOBILE?2:8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t};
 U.uG.value=tx(gr,true);U.uL.value=tx(li,false);U.uM.value=tx(mk,false);U.uB.value=brush();{const t=tx(sk);t.wrapS=T.RepeatWrapping;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.premultiplyAlpha=false;U.uS.value=t}
 const c2=document.createElement('canvas');c2.width=c2.height=512;const g2=c2.getContext('2d',{willReadFrequently:true});g2.drawImage(li,0,0,512,512);const l2=g2.getImageData(0,0,512,512).data;
 /* half-float height + grass mask for the vertex shader */const hd=new Float32Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,q=((j>>1)*512+(i>>1))*4;hd[k*4]=HG[k];hd[k*4+1]=l2[q+1]/255;hd[k*4+2]=l2[q+2]/255;hd[k*4+3]=l2[q]/255}
 const ht=new T.DataTexture(hd,N,N,T.RGBAFormat,T.FloatType);ht.magFilter=ht.minFilter=T.NearestFilter;ht.needsUpdate=true;U.uHt.value=ht;
 return{lay,map:mp,ground:gr}};
export const hgrid=()=>HG;
export const H=(x,z)=>{const u=(x+WS/2)/WS*N-.5,v=(z+WS/2)/WS*N-.5;let i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>N-2||j>N-2)return-16;const f=u-i,g=v-j,k=j*N+i,a=HG[k],b=HG[k+1],c=HG[k+N],d=HG[k+N+1];return(a+(b-a)*f)*(1-g)+(c+(d-c)*f)*g};
/* ---------- solids ---------- */
const CS=20,HG2=new Map(),key=(i,j)=>i*4096+j;export const SOL=[];
export const solid=(x,z,w,d,ry,y0,y1,o)=>{const c=Math.cos(ry),s=Math.sin(ry),b={x,z,w:w/2,d:d/2,c,s,y0,y1,...o},r=Math.hypot(w,d)/2+1.5;SOL.push(b);for(let i=Math.floor((x-r)/CS);i<=Math.floor((x+r)/CS);i++)for(let j=Math.floor((z-r)/CS);j<=Math.floor((z+r)/CS);j++){const k=key(i+2048,j+2048);(HG2.get(k)||HG2.set(k,[]).get(k)).push(b)}return b};
export const unsolid=b=>{for(const a of HG2.values()){const i=a.indexOf(b);if(i>=0)a.splice(i,1)}const j=SOL.indexOf(b);if(j>=0)SOL.splice(j,1)};
const NO=[];export const near=(x,z)=>HG2.get(key(Math.floor(x/CS)+2048,Math.floor(z/CS)+2048))||NO;
const loc=(b,x,z)=>{const dx=x-b.x,dz=z-b.z;return[dx*b.c-dz*b.s,dx*b.s+dz*b.c]};
export const top=(b,x,z)=>{if(!b.slope)return b.y1;const[,v]=loc(b,x,z);return mix(b.y0b,b.y1b,clamp((v+b.d)/(2*b.d)))};
export const inside=(b,x,z,r)=>{const dx=x-b.x,dz=z-b.z,u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c;return Math.abs(u)<b.w+r&&Math.abs(v)<b.d+r};
export const floorAt=(x,z,y,step=1.15)=>{let h=H(x,z),on=null;for(const b of near(x,z))if(inside(b,x,z,.25)){const t=top(b,x,z);if(t<=y+step&&t>h){h=t;on=b}}return{h,on}};
export const push=(p,r,step=1.15)=>{let hit=null;for(const b of near(p.x,p.z)){if(p.y+1.7<b.y0||p.y+step>=top(b,p.x,p.z)||b.soft)continue;const dx=p.x-b.x,dz=p.z-b.z,u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c,ou=b.w+r-Math.abs(u),ov=b.d+r-Math.abs(v);if(ou<=0||ov<=0)continue;if(b.round){const l=Math.hypot(dx,dz)||.01,m=b.w+r-l;if(m<=0)continue;p.x+=dx/l*m;p.z+=dz/l*m;hit={nx:dx/l,nz:dz/l,b};continue}let nu=0,nv=0;if(ou<ov)nu=Math.sign(u)||1;else nv=Math.sign(v)||1;const m=Math.min(ou,ov),nx=nu*b.c+nv*b.s,nz=-nu*b.s+nv*b.c;p.x+=nx*m;p.z+=nz*m;hit={nx,nz,b}}return hit};
export const blocked=(x,y,z,r=.3)=>{if(y<H(x,z)+.25)return true;for(const b of near(x,z))if(y>b.y0-.2&&y<top(b,x,z)+.2&&inside(b,x,z,r))return true;return false};
/* ---------- instanced LOD ---------- */
const _s=new T.Sphere(),_m=new T.Matrix4(),_c=new T.Color();
export class Lod{constructor(sc,items,levels,o={}){(Lod.all=Lod.all||[]).push(this);/* items:{x,y,z,ry,s,r?,tint?} levels:[{g,m,d,sh}] */
  this.n=items.length;this.pos=new Float32Array(this.n*4);this.mat=new Float32Array(this.n*16);this.tn=new Float32Array(this.n*3);this.r=o.r||6;this.cy=o.cy||4;this.lv=levels;this.o=o;const q=new T.Object3D();
  items.forEach((a,i)=>{q.position.set(a.x,a.y,a.z);q.rotation.set(a.rx||0,a.ry||0,a.rz||0,'YXZ');q.scale.setScalar(a.s||1);if(a.sy)q.scale.y*=a.sy;q.updateMatrix();q.matrix.toArray(this.mat,i*16);this.pos.set([a.x,a.y,a.z,a.s||1],i*4);const t=a.t||[1,1,1];this.tn.set(t,i*3)});
  this.im=levels.map(l=>{const m=new T.InstancedMesh(l.g,l.m,Math.max(1,Math.min(this.n,l.max||this.n)));m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3),3);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=!!l.sh;m.receiveShadow=true;m.count=0;m.visible=false;sc.add(m);return m})}
 update(px,py,pz,fr,k){const c=this.im.map(()=>0),L=this.lv,P=this.pos;for(let i=0;i<this.n;i++){const x=P[i*4],y=P[i*4+1],z=P[i*4+2],s=P[i*4+3],dx=x-px,dz=z-pz,d=Math.sqrt(dx*dx+dz*dz);let l=0;while(l<L.length&&d>L[l].d*k)l++;if(l>=L.length)continue;_s.center.set(x,y+this.cy*s,z);_s.radius=this.r*s+(l===0?18:2);if(!fr.intersectsSphere(_s))continue;const m=this.im[l];if(c[l]>=m.instanceMatrix.count)continue;const j=c[l]++;m.instanceMatrix.array.set(this.mat.subarray(i*16,i*16+16),j*16);m.instanceColor.array.set(this.tn.subarray(i*3,i*3+3),j*3)}
  this.im.forEach((m,l)=>{m.count=c[l];m.visible=c[l]>0;if(c[l]){m.instanceMatrix.clearUpdateRanges?.();m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}})}}
/* ---------- geometry batches ---------- */
const _v=new T.Vector3(),_n3=new T.Matrix3();let gid=1;
/* aid = (part id, kind + glow, u, v). kind picks a layer of drawn marks (see marks.js) */
export const KS={wall:5,plank:.9,roof:2.6,reed:2.4,tile:2.2,strat:16,stone:3.2,scale:2.4};export const KN=['wall','plank','roof','reed','tile','banner','strat','stone','scale','emblem'];
export class Bt{constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.a=[]}
 add(g,m,col,o={}){const p=g.attributes.position,n=g.attributes.normal,b=this.p.length/3;_n3.getNormalMatrix(m);const c=new T.Color(col),gl=o.glow?Math.min(.95,o.glow/3.4):0,k=o.k===0?0:(o.k||g.k||0),kn=k?KN.indexOf(k)+1:0,sc=KS[k]||1,uv=g.attributes.uv,id=o.id??(gid++*.61803399)%1,useUv=(k==='banner'||k==='emblem')&&uv;
  for(let q=0;q<p.count;q++){_v.fromBufferAttribute(p,q);const lx=_v.x,ly=_v.y,lz=_v.z;_v.applyMatrix4(m);this.p.push(_v.x,_v.y,_v.z);const x=_v.x,y=_v.y,z=_v.z;_v.fromBufferAttribute(n,q);const ax=Math.abs(_v.x),ay=Math.abs(_v.y),az=Math.abs(_v.z);let u=0,v=0;if(useUv){u=uv.getX(q);v=uv.getY(q)}else if(kn){/* box projection in the part's own frame, metres */const e=m.elements,sx=Math.hypot(e[0],e[1],e[2]),sy=Math.hypot(e[4],e[5],e[6]),sz=Math.hypot(e[8],e[9],e[10]);if(ay>ax&&ay>az){u=lx*sx;v=lz*sz}else if(ax>az){u=lz*sz;v=ly*sy}else{u=lx*sx;v=ly*sy}u=u/sc+id*7;v=v/sc+id*3}
   _v.applyMatrix3(_n3).normalize();this.n.push(_v.x,_v.y,_v.z);this.c.push(c.r,c.g,c.b);this.a.push(id,kn+gl,u,v)}
  const ix=g.index;if(ix)for(let k=0;k<ix.count;k++)this.i.push(b+ix.getX(k));else for(let k=0;k<p.count;k++)this.i.push(b+k)}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('aid',new T.Float32BufferAttribute(this.a,4));g.setIndex(this.i);g.computeBoundingSphere();return g}}
const _o=new T.Object3D();export const M=(x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{_o.position.set(x,y,z);_o.scale.set(sx,sy,sz);_o.rotation.set(rx,ry,rz,'YXZ');_o.updateMatrix();return _o.matrix.clone()};
export const mul=(a,b)=>new T.Matrix4().multiplyMatrices(a,b);
