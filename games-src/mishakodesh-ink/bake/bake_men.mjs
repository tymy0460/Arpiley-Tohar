import * as T from 'three';import{man,bn}from'./src/body.js';import{BODY,REST,SLOT,fk,NB}from'./src/rig.js';import{MeshoptSimplifier as S}from'meshoptimizer';import fs from'fs';
await S.ready;const kind=process.argv[2]||'sable',B=BODY[kind],only=process.argv[3];
const bs=Object.fromEntries(SLOT.map(k=>[k,k]));delete bs.turban2;const cast={
 hero:{...bs,beard:.16,strap:1},
 a:{...bs,long:1,pants:'tunic',kippah:0,turban:'kippah',turban2:'turban2',cloak:0,bag:0,beard:.42,bracer:0},
 b:{...bs,cloak:0,scarf:0,beard:.25,strap:1},
 c:{...bs,long:1,pants:'tunic',beard:.38,bag:0,strap:0,bracer:0},
 sage:{...bs,long:1,pants:'tunic',kippah:0,turban:'kippah',turban2:'turban2',beard:.95,strap:0,bag:0,bracer:0}};
const jobs=[['hero',1.25,.0008,64,30,0],['a',.8,.0022,0,0,0],['b',.8,.0022,0,0,0],['c',.8,.0022,30,14,0],['sage',.9,.0018,34,18,0],['a',.5,.009,0,0,1],['b',.5,.009,0,0,1],['c',.5,.009,12,6,1],['sage',.5,.009,12,6,1]];
const sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const hip=B.thigh+B.shin+B.foot,rest=fk(B,REST,Array.from({length:NB},()=>new T.Matrix4())),pt=i=>new T.Vector3().setFromMatrixPosition(rest[i]);
const wt=(b,x,y,z)=>{const s=+b.slice(-1);if(b==='body')return[0,0,1];if(b==='head')return[1,1,1];if(b==='cloak')return[0,0,1];if(b==='skirt')return[12,13,1-sst(-.09,.09,x)];
 if(b.startsWith('leg')){const k=pt(4+s);return[2+s,4+s,sst(k.y-.06,k.y+.06,y)]}if(b.startsWith('boot')){const k=pt(6+s);return[4+s,6+s,sst(k.y-.035,k.y+.045,y)]}if(b.startsWith('shin'))return[4+s,4+s,1];if(b.startsWith('foot'))return[6+s,6+s,1];
 if(b.startsWith('arm')){const e=pt(10+s),h=pt(8+s),d=e.clone().sub(h).normalize(),t=new T.Vector3(x,y,z).sub(e).dot(d);return[8+s,10+s,1-sst(-.045,.045,t)]}if(b.startsWith('fa'))return[10+s,10+s,1];throw b};
const metas=[],bufs=[];let off=0;
for(const[n,q,err,nu,nv,lo]of jobs){if(only&&only!==n)continue;const o={...cast[n],nu,nv,solid:lo},pos=[],nor=[],bw=[],ex=[],idx=[];let part=0,lastId=0;
 man(B,o,{...REST,la:[...REST.la,n==='hero'?1:0],ra:[...REST.ra,n==='hero'?1:0]},(g,c,k={})=>{const slot=SLOT.indexOf(c);if(slot<0)throw new Error('slot '+c+' '+bn.v);const p=g.attributes.position.array,nn=g.attributes.normal.array,cl=bn.v==='cloak',uv=cl&&g.attributes.uv.array;let ix=new Uint32Array(g.index.array);
  if(!cl&&!(n!=='hero'&&lo&&(c==='metal'||c==='sole')))ix=S.simplify(ix,new Float32Array(p),3,0,err*(bn.v==='head'?.55:1),['ErrorAbsolute'])[0];else if(!cl)return;if(!ix.length)return;
  if(!k.noid)part++;let id=k.noid?lastId:(part*.61803)%1;lastId=id;if(c==='hair'||c==='hairB')id=.777;const map=new Map();for(const i of ix){let j=map.get(i);if(j===undefined){j=pos.length/4;map.set(i,j);const x=p[i*3],y=p[i*3+1],z=p[i*3+2],[a,b,w]=wt(bn.v,x,y,z);pos.push(x/2.4*32767,y/2.4*32767,z/2.4*32767,cl?uv[i*2+1]*32767:0);nor.push(nn[i*3]*127,nn[i*3+1]*127,nn[i*3+2]*127,0);bw.push(a,b,slot,cl?1:0);ex.push(w*255,cl?uv[i*2]*255:0,cl?(1-uv[i*2+1])*255:0,id*255)}idx.push(j)}},q);
 const V=pos.length/4,big=V>65535;const parts=[Buffer.from(Int16Array.from(pos.map(Math.round)).buffer),Buffer.from(Int8Array.from(nor.map(Math.round)).buffer),Buffer.from(Uint8Array.from(bw).buffer),Buffer.from(Uint8Array.from(ex.map(Math.round)).buffer),Buffer.from(Uint16Array.from(idx).buffer)];let l=0;for(const p of parts)l+=p.length;const pad=(4-l%4)%4;bufs.push(...parts,Buffer.alloc(pad));metas.push({n,lo,v:V,i:idx.length,o:off});off+=l+pad;console.log(n,lo,'verts',V,'tris',idx.length/3,big?'TOO BIG':'')}
fs.writeFileSync(`out/w/men${kind==='astro'?'8':''}.json`,JSON.stringify(metas));fs.writeFileSync(`out/w/men${kind==='astro'?'8':''}.bin`,Buffer.concat(bufs));console.log('bytes',off);
