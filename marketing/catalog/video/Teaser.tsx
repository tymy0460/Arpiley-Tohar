import React from 'react';
import {AbsoluteFill,Audio,Img,Sequence,continueRender,delayRender,interpolate as I,random,spring,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {QR_N,QR_P} from './qr';
import {OV as OV0,OVW} from './ov';
export const useU=()=>{const {width:W,height:H}=useVideoConfig();const w=W>H;return {W,H,w,dir:w?'framesw':'frames',OV:w?OVW:OV0,vb:`${-W/2} ${-H/2} ${W} ${H}`};};
/* a 1080x1920 layout group, re-anchored for wide screens */
export const V:React.FC<{a:'t'|'b'|'c';k?:number;children:any}>=({a,k=.72,children})=>{const u=useU();if(!u.w)return <>{children}</>;const y=a==='t'?-40:a==='b'?1080-1920*k:540-960*k;return <div style={{position:'absolute',left:960-540*k,top:y,width:1080,height:1920,transform:`scale(${k})`,transformOrigin:'0 0'}}>{children}</div>;};
const h=delayRender('fonts');
Promise.all([['Suez','6.woff2','400','U+0000-00FF,U+2000-206F'],['Suez','5.woff2','400','U+0590-05FF'],['Heebo','3.woff2','700','U+0590-05FF']].map(async([f,u,w,r])=>{const x=new FontFace(f,`url(${staticFile(u)})`,{weight:w,unicodeRange:r} as any);await x.load();(document as any).fonts.add(x);})).then(()=>continueRender(h));
export const INK='#251534',GOLD='#ffd15c',CREAM='#fff1cd';
export const cl={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export const pad=(n:number)=>String(n).padStart(4,'0');
export const sp=(f:number,d=0,o:any={})=>spring({frame:f-d,fps:30,config:{damping:13,stiffness:210,mass:.7,...o}});

export const Clip:React.FC<{id:string;off?:number;rate?:number;max:number;grade?:string;punch?:number;drift?:number}>=({id,off=0,rate=1,max,grade='contrast(1.06) saturate(1.12)',punch=.14,drift=.04})=>{
 const f=useCurrentFrame();const u=useU();const i=Math.min(max-1,Math.floor(off+f*rate));
 const s=1.02+punch*Math.exp(-f/3.2)+drift*f/60;const k=16*Math.exp(-f/4);
 return <AbsoluteFill style={{overflow:'hidden',background:INK}}><Img src={staticFile(`${u.dir}/${id}/${pad(i)}.jpg`)} style={{width:u.W,height:u.H,objectFit:'cover',transform:`translate(${(random('x'+f+id)-.5)*k}px,${(random('y'+f+id)-.5)*k}px) scale(${s})`,filter:grade}}/></AbsoluteFill>;};
export const Vig=({o=.55,c='20,8,34'})=> <AbsoluteFill style={{background:`radial-gradient(ellipse 75% 62% at 50% 48%,rgba(${c},0) 45%,rgba(${c},${o}) 100%)`}}/>;
export const Shade=({top=.0,bot=.0})=> <AbsoluteFill style={{background:`linear-gradient(180deg,rgba(28,12,46,${top}) 0%,rgba(28,12,46,0) 34%,rgba(28,12,46,0) 58%,rgba(28,12,46,${bot}) 100%)`}}/>;
export const Flash=({c='#fff',d=6,o=.95})=>{const f=useCurrentFrame();return <AbsoluteFill style={{background:c,opacity:I(f,[0,d],[o,0],cl)}}/>;};
export const Speed=({c='#fff',o=.5,n=46})=>{const f=useCurrentFrame();const u=useU();const g=Math.floor(f/2);return <AbsoluteFill><svg viewBox={u.vb} width={u.W} height={u.H}>{Array.from({length:n},(_,i)=>{const a=random(`a${i}${g}`)*6.283,r=560+random(`r${i}${g}`)*330,l=1300,w=.006+random(`w${i}${g}`)*.016;return <path key={i} fill={c} opacity={o*(.35+random(`o${i}${g}`)*.65)} d={`M${Math.cos(a)*r} ${Math.sin(a)*r}L${Math.cos(a-w)*l} ${Math.sin(a-w)*l}L${Math.cos(a+w)*l} ${Math.sin(a+w)*l}Z`}/>})}</svg></AbsoluteFill>;};
export const Embers=({n=40,c=GOLD,s=1})=>{const f=useCurrentFrame();const u=useU();return <AbsoluteFill>{Array.from({length:n},(_,i)=>{const p=(random('p'+i)+f*(.0035+random('v'+i)*.006)*s)%1;const z=4+random('z'+i)*11;return <div key={i} style={{position:'absolute',left:random('l'+i)*u.W+Math.sin(f/18+i)*34,top:u.H+60-p*(u.H+180),width:z,height:z,borderRadius:z,background:c,opacity:Math.sin(p*3.14)*.85,boxShadow:`0 0 ${z*2}px ${c}`}}/>})}</AbsoluteFill>;};

/* comic-ink headline: heavy extrude in the game's own purple */
export const ink=(d:number,w=5)=>{const a:string[]=[];for(let i=0;i<16;i++){const t=i/16*6.283;a.push(`${(Math.cos(t)*w).toFixed(1)}px ${(Math.sin(t)*w).toFixed(1)}px 0 ${INK}`)}for(let i=1;i<=d;i++)a.push(`0 ${i+w}px 0 #4a2870`);a.push(`0 ${d+w+14}px 34px rgba(10,2,20,.6)`);return a.join(',');};
export const Line:React.FC<{t:string;d?:number;size?:number;c?:string;by?:'w'|'l'}>=({t,d=0,size=150,c=CREAM,by='w'})=>{const f=useCurrentFrame();
 const parts=by==='l'?t.split(''):t.split(' ');
 return <div style={{display:'flex',justifyContent:'center',gap:by==='w'?size*.24:0,direction:'rtl',lineHeight:1.08,whiteSpace:'pre'}}>{parts.map((w,i)=>{const s=sp(f,d+i*(by==='l'?1.3:3));return <span key={i} style={{display:'inline-block',fontFamily:'Suez',fontSize:size,color:c,textShadow:ink(Math.round(size*.06),Math.max(4,size*.035)),opacity:I(s,[0,.35],[0,1],cl),transform:`translateY(${(1-s)*70}px) scale(${I(s,[0,1],[1.9,1])}) rotate(${(1-s)*(i%2?7:-7)}deg)`}}>{w}</span>})}</div>;};
export const Box:React.FC<{y:number;children:any;out?:number;raw?:boolean}>=({y,children,out=9999,raw})=>{const f=useCurrentFrame();const u=useU();const o=I(f,[out,out+5],[1,0],cl);const m=u.w&&!raw;return <div style={{position:'absolute',left:0,right:0,top:m?(y<760?y*.72-60:1080-(1920-y)*.72):y,opacity:o,transform:`scale(${(1+(1-o)*.25)*(m?.72:1)})`,transformOrigin:'50% 0'}}>{children}</div>;};

export const HEROES=[['silon','סילון','תעופה','#2f62d8'],['nadned','נדנוד','חבל אור','#d8332c'],['barak','ברק','מהירות־על','#e79c12'],['zinuk','זינוק','קפיצת־על','#27a457'],['daon','דאון','דאייה','#1f9fb8'],['car','טורבו','מכונית ומטוס','#7d4bd0']];
const Hero:React.FC<{i:number}>=({i})=>{const f=useCurrentFrame();const [id,n,p,c]=HEROES[i];const s=sp(f,2),b=sp(f,5),o=I(f,[54,60],[0,1],cl);const dir=i%2?1:-1;
 return <AbsoluteFill><Clip id={id} max={60} punch={.2}/><Speed o={i===2||i===0?.6:.32}/><Shade top={.3} bot={.72}/><Vig o={.4}/>
 {/* slanted ink band */}
 <div style={{position:'absolute',left:-120,right:-120,top:1335,height:250,transform:`translateX(${(1-s)*1300*dir+o*o*-1300*dir}px) rotate(-5deg)`,background:c,borderTop:`12px solid ${INK}`,borderBottom:`12px solid ${INK}`,boxShadow:'0 24px 50px rgba(15,3,28,.55)',backgroundImage:'repeating-linear-gradient(115deg,rgba(255,255,255,.13) 0 26px,rgba(255,255,255,0) 26px 62px)'}}/>
 <div style={{position:'absolute',left:0,right:0,top:1262,textAlign:'center',direction:'rtl',transform:`rotate(-5deg) translateX(${o*o*-1300*dir}px) scale(${I(s,[0,1],[2.6,1])})`,opacity:I(s,[0,.3],[0,1],cl),fontFamily:'Suez',fontSize:290,lineHeight:1.2,color:'#fff',textShadow:ink(18,10)}}>{n}</div>
 <div style={{position:'absolute',left:0,right:0,top:1610,display:'flex',justifyContent:'center',transform:`rotate(-5deg) translateX(${(1-b)*-900*dir+o*o*1300*dir}px)`}}><div style={{direction:'rtl',background:GOLD,border:`9px solid ${INK}`,borderRadius:20,padding:'4px 44px 10px',fontFamily:'Suez',fontSize:78,color:INK,boxShadow:`0 12px 0 ${INK}`}}>{p}</div></div>
 <Flash c={i?'#fff':'#fff'} d={i?5:9}/></AbsoluteFill>;};
const HeroTop=()=>{const f=useCurrentFrame();const k=Math.floor(f/60);const s=sp(f,6);return <div style={{position:'absolute',top:178,left:0,right:0,transform:`translateY(${(1-s)*-260}px)`,opacity:I(f,[352,360],[1,0],cl)}}><div style={{textAlign:'center',direction:'rtl',fontFamily:'Suez',fontSize:92,color:CREAM,textShadow:ink(6,5)}}>6 גיבורים. 6 כוחות־על.</div><div style={{display:'flex',justifyContent:'center',gap:14,marginTop:26,direction:'rtl'}}>{HEROES.map((x,i)=> <div key={i} style={{width:i===k?120:62,height:20,borderRadius:10,border:`5px solid ${INK}`,background:i<=k?x[3]:'rgba(255,241,205,.55)'}}/>)}</div></div>;};

export const CITIES=[['neh','נהרדעא','עיר הנהרות','#e0a23a'],['pum','פומבדיתא','עיר הסלע האדום','#e0673a'],['sur','סורא','כפר הקנים','#9cbb3e'],['mah','מחוזא','כרך הסוחרים','#2fb0b8'],['tib','טבריה','עיר האגם','#5a97e0'],['tzi','ציפורי','העיר שעל ההר','#e8b23a'],['yav','כרם דיבנה','גבעות הגפנים','#c767a8'],['fog','ארץ השכחה','העיר שנמחקה','#8d63e0']];
export const City:React.FC<{i:number}>=({i})=>{const f=useCurrentFrame();const [id,n,s,c]=CITIES[i];const a=sp(f,0,{stiffness:320});return <AbsoluteFill><Clip id={'c_'+id} max={16} punch={.26} drift={.1}/><Shade top={.42} bot={.6}/><Vig o={.4}/>
 <div style={{position:'absolute',top:1330,left:0,right:0,textAlign:'center',direction:'rtl',transform:`scale(${I(a,[0,1],[1.7,1])}) rotate(${i%2?3:-3}deg)`}}><div style={{fontFamily:'Suez',fontSize:n.length>7?186:230,lineHeight:1.15,color:'#fff',textShadow:ink(14,9)}}>{n}</div><div style={{display:'inline-block',background:c,border:`8px solid ${INK}`,borderRadius:18,padding:'0 34px 8px',fontFamily:'Suez',fontSize:62,color:INK,boxShadow:`0 9px 0 ${INK}`}}>{s}</div></div>
 <Flash d={3} o={.42}/></AbsoluteFill>;};
const CityTop=()=>{const f=useCurrentFrame();const k=Math.min(8,Math.floor(f/15)+1);const b=1+.25*Math.exp(-(f%15)/3);return <div style={{position:'absolute',top:170,left:0,right:0,display:'flex',justifyContent:'center',alignItems:'center',gap:26,direction:'rtl'}}><div style={{fontFamily:'Suez',fontSize:250,lineHeight:1,color:GOLD,textShadow:ink(14,9),transform:`scale(${b})`,width:170,textAlign:'center'}}>{k}</div><div style={{fontFamily:'Suez',fontSize:130,color:CREAM,textShadow:ink(9,7)}}>{k===1?'עיר':'ערים'}</div></div>;};

const WORDS:[string,number,number,number,number][]=[['נהורא',150,470,170,2],['תרעא',610,640,140,8],['גמלא',90,860,120,14],['ביתא',640,960,150,20],['חטיא',330,1080,112,26],['בירא',420,330,128,11]];
const Fog=()=>{const f=useCurrentFrame();return <AbsoluteFill><Clip id="fog2" max={120} punch={.05} drift={.03} grade="brightness(.7) contrast(1.22) saturate(.95) hue-rotate(12deg)"/>
 <AbsoluteFill style={{background:'linear-gradient(180deg,#1a0838 0%,rgba(52,16,96,.72) 34%,rgba(76,30,130,.28) 60%,rgba(20,6,40,.72) 100%)'}}/>
 {Array.from({length:9},(_,i)=>{const z=620+random('fz'+i)*560;return <div key={i} style={{position:'absolute',left:-500+((random('fx'+i)*1700+f*(2.2+random('fv'+i)*4))%1900),top:760+random('fy'+i)*820,width:z,height:z*.5,borderRadius:'50%',background:`radial-gradient(closest-side,rgba(${i%2?'176,120,255':'110,60,190'},.36),rgba(120,70,200,0))`}}/>})}
 {WORDS.map(([w,x,y,s,d],k)=> <div key={k} style={{position:'absolute',left:x,top:y,direction:'rtl',display:'flex',fontFamily:'Suez',fontSize:s,color:GOLD}}>{w.split('').map((c,i)=>{const a=I(f,[d-6,d+6],[0,1],cl),q=I(f,[34+d+i*4,64+d+i*4],[0,1],cl);return <span key={i} style={{display:'inline-block',opacity:a*(1-q),filter:`blur(${q*16}px)`,textShadow:'0 0 34px rgba(255,190,70,.75)',transform:`translate(${q*q*(120+random('m'+k+i)*150)}px,${-q*(60+random('n'+k+i)*170)}px) rotate(${q*(random('t'+k+i)-.3)*110}deg) scale(${1+q*.5})`}}>{c}</span>})}</div>)}
 <Vig o={.85} c="8,2,18"/>
 <Box y={1370} out={112}><Line t="ערפל השכחה" size={158} d={8}/><div style={{height:14}}/><Line t="מוחק את המילים." size={128} d={30} c="#d9b8ff"/></Box>
 <AbsoluteFill style={{background:'#0c0318',opacity:I(f,[0,10],[1,0],cl)}}/></AbsoluteFill>;};

const MG:[string,number,number][]=[['ninja',14,.3],['c2',4,1],['t3',10,.4]];
const Minis=()=>{const f=useCurrentFrame();return <AbsoluteFill style={{background:INK}}>{MG.map(([g,o,r],i)=>{const s=sp(f,i*7,{damping:16});return <div key={g} style={{position:'absolute',left:-40,width:1160,top:[-30,520,1370][i],height:[560,560,590][i],overflow:'hidden',transform:`translateX(${(1-s)*(i%2?1200:-1200)}px) rotate(-2.4deg)`,border:`14px solid ${INK}`,boxSizing:'border-box'}}>{[0,1].map(j=>{const v=o+f*r,i0=Math.floor(v);return <Img key={j} src={staticFile(`mgf/${g}/${pad(Math.min(59,i0+j))}.jpg`)} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',opacity:j?v-i0:1,transform:`scale(${1.04+f*.001})`}}/>})}</div>})}
 <Box y={1040}><div style={{transform:'rotate(-2.4deg)'}}><Line t="ועוד המון" size={150} d={8}/><Line t="מיני־משחקים" size={176} d={12} c={GOLD}/></div></Box><Flash d={5}/></AbsoluteFill>;};


/* ---- word games: the answers ride on the gates themselves, tracked from the game camera ---- */
const RC=['#ff7d95','#62dcff','#ffcb45'],OKC='#8df07a';
export const Sign=({t,x,y,s,c,o=1,big=1}:{t:string;x:number;y:number;s:number;c:string;o?:number;big?:number})=> <div style={{position:'absolute',left:x,top:y,opacity:o,transform:`translate(-50%,-50%) scale(${big})`,direction:'rtl',whiteSpace:'nowrap',fontFamily:'Suez',fontSize:s,lineHeight:1.1,color:'#fff',background:INK,border:`${Math.max(4,s*.09)}px solid ${c}`,borderRadius:s*.32,padding:`${s*.06}px ${s*.36}px ${s*.16}px`,boxShadow:`0 ${s*.1}px 0 rgba(20,6,34,.75)`}}>{t}</div>;
export type RailP={a:string;b:string;ra?:number;rb?:number;cut:number;word:string;mean:string;kick:string;kick2:string;ky?:number;offb?:number};
export const railPass=(p:RailP,w=false)=>Math.round((w?OVW:OV0)[p.a].pass/(p.ra||1));
export const Rail:React.FC<RailP>=(p)=>{const f=useCurrentFrame();const uu=useU();const {W,H,w:wd}=uu;const {a,b,ra=1,rb=1,cut,word,mean,kick,kick2,ky=1390,offb=0}=p;const second=f>=cut;const g=second?f-cut:f;const D=uu.OV[a];const pass=railPass(p,wd);
 const i=Math.min(second?53:83,Math.floor((second?offb:0)+g*(second?rb:ra)));const id=second?b:a;const s=1.02+.14*Math.exp(-g/3.2)+.03*g/60,k=14*Math.exp(-g/4)+(f>=pass?16*Math.exp(-(f-pass)/4):0);
 const R=!second&&f<pass?D.r[Math.min(D.r.length-1,i)]:null;const u=f-pass;const q=sp(f,1),z=sp(f,pass);
 return <AbsoluteFill style={{overflow:'hidden',background:INK}}>
 <AbsoluteFill style={{transform:`translate(${(random('x'+f+id)-.5)*k}px,${(random('y'+f+id)-.5)*k}px) scale(${s})`}}><Img src={staticFile(`${uu.dir}/${id}/${pad(i)}.jpg`)} style={{width:W,height:H,filter:'contrast(1.06) saturate(1.12)'}}/>
 {R&&D.opts.map((t:string,j:number)=>{const r=R[j];if(!r)return null;const S=wd?Math.max(46,Math.min(92,r[2]*H*.6)):Math.max(50,Math.min(128,r[2]*1920*.62));return <Sign key={j} t={t} c={RC[j]} s={S} x={r[0]*W} y={Math.max(wd?265:610,(r[1]-r[2]*(a==='sky_a'?1.05:.55))*H-S*.35)} o={I(f,[2+j*3,7+j*3],[0,1],cl)*I(r[3],[7,11],[0,1],cl)}/>})}</AbsoluteFill>
 <Speed o={second?.5:I(f,[0,pass],[.22,.6],cl)}/><Shade top={.5} bot={.5}/><Vig o={.35}/>
 {u>=0&&u<16&&<svg viewBox={uu.vb} style={{position:'absolute',inset:0}}>{[0,3].map(d=>{const t=I(u,[d,d+13],[0,1],cl);return <circle key={d} r={120+t*900} fill="none" stroke={OKC} strokeWidth={60*(1-t)} opacity={1-t}/>})}</svg>}
 {/* the question, then the answer locks in */}
 <V a="t" k={.52}><div style={{position:'absolute',top:205,left:0,right:0,display:'flex',justifyContent:'center',transform:`translateY(${(1-q)*-420}px) scale(${u>=0?I(z,[0,1],[1.35,1]):1}) rotate(${u>=0?0:-1.5}deg)`}}><div style={{direction:'rtl',display:'flex',alignItems:'center',gap:30,background:u>=0?'#2f8f3c':'linear-gradient(#5b3488,#3a1d5c)',border:`11px solid ${u>=0?'#d8ffc8':GOLD}`,borderRadius:44,padding:'6px 58px 24px',boxShadow:`0 0 0 8px ${INK},0 26px 0 rgba(20,6,34,.55)`,fontFamily:'Suez',color:'#fff',whiteSpace:'nowrap'}}><span style={{fontSize:u>=0&&mean.length>6?120:150,color:u>=0?'#fff':GOLD}}>{word}</span><span style={{fontSize:u>=0&&mean.length>6?104:130}}>{u>=0?`= ${mean}`:'= ?'}</span></div></div></V>
 <Box y={ky}><Line t={kick} size={132} d={3}/><div style={{height:10}}/><Line t={kick2} size={kick2.length>15?126:146} d={9} c={GOLD}/></Box><Flash d={5}/></AbsoluteFill>;};
export const T_GAMES:RailP[]=[{a:'sky_a',b:'sky_b',offb:14,cut:62,word:'נהורא',mean:'אור',kick:'טסים בשמיים',kick2:'אל המילה הנכונה!'},{a:'boat_a',b:'boat_b',offb:14,cut:62,word:'ימא',mean:'ים',kick:'שטים במהירות',kick2:'אל השער הנכון!'},{a:'race_a',b:'race_b',offb:26,cut:62,word:'מלכא',mean:'מלך',kick:'מרוץ מכוניות',kick2:'אל התרגום הנכון!'}];
export const Rays=({o=1})=>{const f=useCurrentFrame();const u=useU();return <AbsoluteFill style={{opacity:o}}><svg viewBox={u.vb} width={u.W} height={u.H}><defs><radialGradient id="rg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1100"><stop offset="0" stopColor="#ffdf8a" stopOpacity=".75"/><stop offset="1" stopColor="#ffdf8a" stopOpacity="0"/></radialGradient></defs><g transform={`translate(0,${u.w?-60:-330}) rotate(${f*.35})`}>{Array.from({length:16},(_,i)=>{const a=i/16*6.283;return <path key={i} fill="url(#rg)" d={`M0 0L${Math.cos(a-.1)*1700} ${Math.sin(a-.1)*1700}L${Math.cos(a+.1)*1700} ${Math.sin(a+.1)*1700}Z`}/>})}</g></svg></AbsoluteFill>;};
export const End=()=>{const u=useU();return u.w?<EndW/>:<EndV/>;};
const Qr=({Q}:{Q:number})=> <svg viewBox={`0 0 ${QR_N} ${QR_N}`} style={{width:Q,height:Q,display:'block'}} shapeRendering="crispEdges"><path d={QR_P} fill="#1c0c2e"/></svg>;
export {Qr};
const EndW=()=>{const f=useCurrentFrame();const s=sp(f,0,{damping:11,stiffness:170});const m=I(f,[46,64],[0,1],{...cl,easing:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2});const q=sp(f,56,{damping:12,stiffness:140});const k=22*Math.exp(-f/6);const pulse=1+.03*Math.max(0,Math.sin((f-90)/15*3.1416))*(f>90?1:0);
 return <AbsoluteFill style={{background:'#1c0c2e',overflow:'hidden'}}><Img src={staticFile('framesw/isle2/0080.jpg')} style={{width:1920,height:1080,transform:`scale(${1.12+f*.0005}) translate(${(random('ex'+f)-.5)*k}px,${(random('ey'+f)-.5)*k}px)`,filter:'blur(7px) brightness(.6) saturate(1.25)'}}/><AbsoluteFill style={{background:'linear-gradient(180deg,rgba(60,24,96,.5),rgba(22,8,40,.85))'}}/><Rays o={.8}/><Embers n={56}/>
 <Img src={staticFile('logo.webp')} style={{position:'absolute',left:I(m,[0,1],[960-430,1010]),width:860,top:I(m,[0,1],[150,130]),transform:`scale(${I(s,[0,1],[3.2,1])*I(m,[0,1],[1,.92])})`,opacity:I(s,[0,.2],[0,1],cl),filter:'drop-shadow(0 24px 40px rgba(8,0,20,.65))'}}/>
 {f>=12&&f<56&&<div style={{position:'absolute',top:880,left:0,right:0,opacity:I(f,[46,54],[1,0],cl)}}><Sequence from={12} layout="none"><Line t="העולם שלכם מחכה." size={96}/></Sequence></div>}
 {f>=56&&<><div style={{position:'absolute',left:190,top:150,transform:`scale(${q*pulse}) rotate(${(1-q)*-14}deg)`,background:'#fffaf0',borderRadius:46,border:`12px solid ${GOLD}`,padding:34,boxShadow:`0 0 0 9px ${INK},0 30px 90px rgba(255,190,70,.5)`}}><Qr Q={600}/></div>
 <div style={{position:'absolute',left:1000,width:880,top:800}}><Sequence from={64} layout="none"><Line t="סרקו ושחקו עכשיו!" size={104} c={GOLD}/></Sequence></div><div style={{position:'absolute',left:1000,width:880,top:950,textAlign:'center',direction:'rtl',fontFamily:'Suez',fontSize:46,color:CREAM,opacity:I(f,[80,90],[0,1],cl)}}>בלי התקנה · בטלפון ובמחשב</div></>}<Flash d={14} o={1}/></AbsoluteFill>;};
export const EndS=({cta='שחקו עכשיו!'}:{cta?:string})=>{const f=useCurrentFrame();const u=useU();const s=sp(f,0,{damping:11,stiffness:190});const k=24*Math.exp(-f/5);const p=1+.03*Math.sin(f/15*3.1416);return <AbsoluteFill style={{background:'#1c0c2e',overflow:'hidden'}}><Img src={staticFile(u.w?'framesw/isle2/0080.jpg':'frames/isle/0050.jpg')} style={{width:u.W,height:u.H,transform:`scale(1.14) translate(${(random('ex'+f)-.5)*k}px,${(random('ey'+f)-.5)*k}px)`,filter:'blur(6px) brightness(.62) saturate(1.3)'}}/><AbsoluteFill style={{background:'linear-gradient(180deg,rgba(60,24,96,.45),rgba(22,8,40,.85))'}}/><Rays o={.85}/><Embers n={40}/><Img src={staticFile('logo.webp')} style={{position:'absolute',left:u.W/2-(u.w?410:490),width:u.w?820:980,top:u.w?90:380,transform:`scale(${I(s,[0,1],[3,1])*p})`,opacity:I(s,[0,.2],[0,1],cl),filter:'drop-shadow(0 24px 40px rgba(8,0,20,.65))'}}/><div style={{position:'absolute',top:u.w?760:1210,left:0,right:0}}><Line t={cta} size={u.w?120:150} d={9} c={GOLD}/><div style={{height:14}}/><Line t="בלי התקנה, ישר בדפדפן" size={u.w?62:74} d={18}/></div><Flash d={10} o={1}/></AbsoluteFill>;};
const EndV=()=>{const f=useCurrentFrame();const s=sp(f,0,{damping:11,stiffness:170});const m=I(f,[46,64],[0,1],{...cl,easing:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2});const q=sp(f,56,{damping:12,stiffness:140});const k=22*Math.exp(-f/6);const pulse=1+.035*Math.max(0,Math.sin((f-90)/15*3.1416))*(f>90?1:0);
 const scan=((f-75)%75)/75;const Q=560;
 return <AbsoluteFill style={{background:'#1c0c2e',overflow:'hidden'}}>
 <Img src={staticFile('frames/isle/0050.jpg')} style={{width:1080,height:1920,transform:`scale(${1.15+f*.0006}) translate(${(random('ex'+f)-.5)*k}px,${(random('ey'+f)-.5)*k}px)`,filter:'blur(7px) brightness(.62) saturate(1.25)'}}/>
 <AbsoluteFill style={{background:'linear-gradient(180deg,rgba(60,24,96,.55),rgba(38,14,64,.6) 45%,rgba(22,8,40,.93))'}}/><Rays o={.8}/><Embers n={56}/>
 <Img src={staticFile('logo.webp')} style={{position:'absolute',left:540-470,width:940,top:I(m,[0,1],[560,130]),transform:`scale(${I(s,[0,1],[3.4,1])*I(m,[0,1],[1,.86])})`,opacity:I(s,[0,.2],[0,1],cl),filter:'drop-shadow(0 24px 40px rgba(8,0,20,.65))'}}/>
 {f>=12&&f<56&&<div style={{position:'absolute',top:1330,left:0,right:0,opacity:I(f,[46,54],[1,0],cl)}}><Sequence from={12} layout="none"><Line t="העולם שלכם מחכה." size={116}/></Sequence></div>}
 {f>=56&&<>
 <div style={{position:'absolute',top:826,left:540-Q/2-44,width:Q+88,height:Q+88,transform:`scale(${q*pulse}) rotate(${(1-q)*-14}deg)`,background:'#fffaf0',borderRadius:46,border:`12px solid ${GOLD}`,boxShadow:`0 0 0 9px ${INK},0 30px 90px rgba(255,190,70,.5)`,boxSizing:'border-box'}}>
  <svg viewBox={`0 0 ${QR_N} ${QR_N}`} style={{position:'absolute',left:32,top:32,width:Q,height:Q}} shapeRendering="crispEdges"><path d={QR_P} fill="#1c0c2e"/></svg></div>
 {f>76&&<div style={{position:'absolute',left:540-Q/2-44,width:Q+88,top:826+scan*(Q+60),height:7,background:'#ffb52e',opacity:.0+.55*Math.sin(scan*3.14),boxShadow:'0 0 26px 7px #ffb52e'}}/>}
 <Sequence from={64} layout="none"><Box y={1512}><Line t="סרקו ושחקו עכשיו!" size={122} c={GOLD}/></Box></Sequence>
 <Sequence from={78} layout="none"><Rest/></Sequence></>}
 <Flash d={14} o={1}/></AbsoluteFill>;};
const Rest=()=>{const f=useCurrentFrame();const a=sp(f);return <><div style={{position:'absolute',top:1672,left:0,right:0,textAlign:'center',direction:'rtl',fontFamily:'Heebo',fontWeight:700,fontSize:50,color:CREAM,opacity:a,textShadow:'0 3px 12px #12041f'}}>או לחצו על הקישור שבהודעה</div>
 <div style={{position:'absolute',top:1764,left:0,right:0,display:'flex',justifyContent:'center',gap:20,direction:'rtl'}}>{['בלי התקנה','בטלפון ובמחשב'].map((t,i)=>{const s=sp(f,5+i*4);return <div key={t} style={{transform:`scale(${s})`,background:'rgba(80,42,120,.92)',border:`4px solid ${GOLD}`,borderRadius:40,padding:'6px 32px 9px',fontFamily:'Suez',fontSize:46,color:CREAM}}>{t}</div>})}</div></>;};

export const Teaser=()=> <AbsoluteFill style={{background:'#000'}}>
 <Sequence durationInFrames={60}><Clip id="dive" max={60} punch={.12}/><Speed o={.4}/><Shade top={.5}/><Vig/><Box y={230}><Line t="מה אם הארמית" size={150} d={-12}/><Line t="של הגמרא…" size={150} d={-6}/></Box></Sequence>
 <Sequence from={60} durationInFrames={60}><Clip id="isle" max={60} grade="contrast(1.2) saturate(1.3) brightness(.96)"/><Shade top={.55} bot={.3}/><Vig/><Box y={230}><Line t="הייתה" size={150} d={2}/><Line t="עולם שלם?" size={208} d={7} c={GOLD}/></Box><Flash/></Sequence>
 <Sequence from={120} durationInFrames={120}><Fog/></Sequence>
 <Sequence from={240} durationInFrames={60}><Clip id="up" max={60} punch={.1}/><Shade top={.55} bot={.35}/><Vig/><Embers n={26} s={1.6}/><Box y={230} out={54}><Line t="הגיע הזמן" size={150} d={3}/><Line t="להחזיר אותן." size={176} d={14} c={GOLD}/></Box><Flash c="#0c0318" d={8} o={1}/><Blk/></Sequence>
 {HEROES.map((_,i)=> <Sequence key={i} from={300+i*60} durationInFrames={60}><Hero i={i}/></Sequence>)}
 <Sequence from={300} durationInFrames={360}><HeroTop/></Sequence>
 {CITIES.map((_,i)=> <Sequence key={i} from={660+i*15} durationInFrames={15}><City i={i}/></Sequence>)}
 <Sequence from={660} durationInFrames={120}><CityTop/></Sequence>
 {T_GAMES.map((g,i)=> <Sequence key={g.a} from={780+i*90} durationInFrames={90}><Rail {...g}/></Sequence>)}
 <Sequence from={1050} durationInFrames={90}><Minis/></Sequence>
 <Sequence from={1140} durationInFrames={90}><Clip id="six" max={90} punch={.18}/><Speed o={.3}/><Shade top={.4}/><Vig o={.4}/><Box y={210}><Line t="לבד." size={170} d={3}/></Box><Sequence from={30} layout="none"><Box y={410}><Line t="או עם כל החברים!" size={136} c={GOLD}/></Box></Sequence><Flash d={8}/></Sequence>
 <Sequence from={1230} durationInFrames={30}><Clip id="silon2" max={45} rate={1.4} punch={.2}/><Speed o={.75} n={70}/><Vig/><Flash/><Blk w/></Sequence>
 <Sequence from={1260}><End/></Sequence>
 <Audio src={staticFile('music_t.wav')}/>
</AbsoluteFill>;
export const Blk=({w=false})=>{const f=useCurrentFrame();return <AbsoluteFill style={{background:w?'#fff':'#0c0318',opacity:w?I(f,[22,30],[0,1],cl):(f>=56?1:0)}}/>;};
