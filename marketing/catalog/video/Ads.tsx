import React from 'react';
import {AbsoluteFill,Img,staticFile,random} from 'remotion';
import {CREAM,GOLD,INK,Qr,Sign,pad} from './Teaser';
import {OV,OVW} from './ov';
export const SIZES:Record<string,[number,number]>={story:[1080,1920],post:[1080,1350],square:[1080,1080],wide:[1920,1080],link:[1200,628],print:[2480,3508]};
type A={id:string;l1:string;l2:string;sub?:string;cta:string;v:[string,number];w:[string,number];pos?:string;bot?:boolean;signs?:boolean;tint?:string};
export const ADS:A[]=[
 {id:'lesson',l1:'זה שיעור גמרא.',l2:'כן. באמת.',cta:'משחקים בדפדפן',v:['dive',16],w:['dive',16]},
 {id:'frog',l1:'הצפרדע הזאת',l2:'כתובה בגמרא.',sub:'אקרוקתא · בבא בתרא עג ע״ב',cta:'באים לראות?',v:['frog_b',20],w:['frog_b',20],bot:true},
 {id:'rings',l1:'״נהורא״ זה…',l2:'לאיזה עיגול טסים?',cta:'בחרתם? טוסו',v:['sky_a',30],w:['sky_a',30],signs:true},
 {id:'boss',l1:'הוא לא נופל מחרב.',l2:'הוא נופל ממילה.',cta:'מי מפיל אותו?',v:['golem_a',40],w:['golem_a',40],tint:'rgba(60,0,40,.35)'},
 {id:'duel',l1:'הידע שלכם',l2:'הוא הנשק.',cta:'לקרב!',v:['DUEL',208],w:['DUEL',208]},
 {id:'heroes',l1:'6 גיבורים.',l2:'איזה מהם אתם?',cta:'בחרו גיבור',v:['six',34],w:['six',34]}];
const inkE=(z:number)=>{const w=z*.042,d=Math.round(z*.075);const a:string[]=[];for(let i=0;i<20;i++){const t=i/20*6.283;a.push(`${(Math.cos(t)*w).toFixed(1)}px ${(Math.sin(t)*w).toFixed(1)}px 0 ${INK}`)}for(let i=1;i<=d;i++)a.push(`0 ${i+w}px 0 #4a2870`);a.push(`0 ${d+w+z*.08}px ${z*.2}px rgba(10,2,20,.65)`);return a.join(',');};
const T=({t,z,c}:{t:string;z:number;c:string})=> <div style={{fontFamily:'Suez',fontSize:z,lineHeight:1.12,color:c,textShadow:inkE(z),whiteSpace:'nowrap'}}>{t}</div>;
export const Ad:React.FC<{i:number;k:string}>=({i,k})=>{const a=ADS[i];const [W,H]=SIZES[k];const wide=W>H*1.2,pr=k==='print';const U=wide?H/1080*1.0:W/1080;const f=wide?a.w:a.v;const duel=f[0]==='DUEL';
 const art=pr&&!duel?`prt/${a.id}.jpg`:duel?`${wide?'duelw':'duel'}/${pad(f[1])}.jpg`:`${wide?'framesw':'frames'}/${f[0]}/${pad(f[1])}.jpg`;
 // fit: cover, with the picture's own aspect so that signs stay on their rings
 const aw=wide?1920:1080,ah=wide?1080:pr&&!duel?1080*H/W:1920;const sg=wide&&(a.signs||a.id==='heroes'||a.id==='lesson');const sc=Math.max(W/aw,H/ah)*(sg?1.17:duel?1.27:1),dw=aw*sc,dh=ah*sc;const py=duel?.18:k==='square'&&(a.signs||a.id==='lesson')?.27:k==='square'?(a.id==='frog'?.3:a.id==='heroes'?.34:.5):.5;const ox=(W-dw)/2,oy=sg?0:(H-dh)*py;
 const topText0=!a.bot;const L=Math.max(a.l1.length,a.l2.length);const avail=wide?W*.56:W*.92;const z=Math.min((wide?(a.signs?98:topText0?122:150):k==='square'?142:186)*U,avail/(L*.5));
 const R=a.signs?(pr?{r:[[[.0968,.5359,.1142],[.4694,.5208,.1086],[.8073,.5072,.1036]]]}:(wide?OVW:OV).sky_a):null;const qr=k==='wide'||pr||k==='story';const Q=(pr?250:wide?190:210)*U;const lw=(wide?430:k==='square'?330:pr?470:460)*U;
 const m=(wide?64:52)*U;const topText=!a.bot;
 return <AbsoluteFill style={{background:INK,overflow:'hidden',direction:'rtl'}}>
 <Img src={staticFile(art)} style={{position:'absolute',left:ox,top:oy,width:dw,height:dh,objectFit:'cover',filter:'contrast(1.1) saturate(1.2)'}}/>
 {a.tint&&<AbsoluteFill style={{background:`radial-gradient(circle at 50% 50%,rgba(0,0,0,0) 30%,${a.tint} 90%)`}}/>}
 <AbsoluteFill style={{background:`linear-gradient(180deg,rgba(28,10,48,${topText?.82:.3}) 0%,rgba(28,10,48,${topText?.42:0}) 26%,rgba(28,10,48,0) 44%,rgba(28,10,48,0) 56%,rgba(24,8,42,.9) 100%)`}}/>
 {R&&(R.r[Math.min(f[1],R.r.length-1)]||[]).map((r:any,j:number)=>r&&<Sign key={j} t={['נהר','אור','נר'][j]} c={['#ff7d95','#62dcff','#ffcb45'][j]} s={(wide?70:92)*U} x={ox+r[0]*dw} y={oy+(r[1]-r[2]*1.25)*dh}/>)}
 <div style={{position:'absolute',top:topText?m*(k==='story'?3.6:1.1):undefined,bottom:topText?undefined:(wide?m*1.1:Math.max(m*(k==='story'?2.6:.7)+lw*.78+18*U,m*(k==='story'?2.6:.8)+(qr?Q+122*U:0))),left:wide?W*(qr?.15:.02):0,right:wide?undefined:0,width:wide&&!topText?W*.6:undefined,...(wide&&topText?{left:0,right:0}:{}),textAlign:'center'}}><T t={a.l1} z={z*(a.l1.length<a.l2.length-2?1.05:.94)} c={CREAM}/><T t={a.l2} z={z} c={GOLD}/>{a.sub&&<div style={{fontFamily:'Suez',fontSize:z*.36,color:CREAM,textShadow:inkE(z*.3),marginTop:z*.14}}>{a.sub}</div>}</div>
 {/* foot: logo, call to action, code */}
 <Img src={staticFile('logo.webp')} style={{position:'absolute',right:m*.8,bottom:m*(k==='story'?2.6:.7),width:lw,filter:'drop-shadow(0 10px 26px rgba(8,0,20,.7))'}}/>
 {!(wide&&!topText&&!qr)&&<div style={{position:'absolute',left:m*.9+(qr?Q+m*1.0:0),right:qr?undefined:undefined,bottom:m*(k==='story'?2.6:.7)+(qr?Q*.32:36*U),display:wide&&!topText?'none':'block',maxWidth:W-lw-m*3-(qr?Q+m:0),textAlign:'center'}}>{!qr&&<div style={{background:GOLD,border:`${8*U}px solid ${INK}`,borderRadius:28*U,padding:`${4*U}px ${34*U}px ${14*U}px`,fontFamily:'Suez',fontSize:Math.min(74*U,(W-lw-m*5)/(a.cta.length*.5)),color:INK,boxShadow:`0 ${10*U}px 0 ${INK}`,whiteSpace:'nowrap'}}>{a.cta}</div>}</div>}
 {qr&&<div style={{position:'absolute',left:m,bottom:m*(k==='story'?2.6:.8),textAlign:'center'}}><div style={{background:'#fffaf0',border:`${8*U}px solid ${GOLD}`,borderRadius:26*U,padding:`${26*U}px ${22*U}px ${22*U}px`,boxShadow:`0 0 0 ${5*U}px ${INK}`}}><Qr Q={Q}/></div><div style={{position:'absolute',left:'50%',top:-52*U,transform:'translateX(-50%) rotate(-3deg)',background:GOLD,border:`${6*U}px solid ${INK}`,borderRadius:18*U,padding:`0 ${18*U}px ${6*U}px`,fontFamily:'Suez',fontSize:40*U,color:INK,whiteSpace:'nowrap'}}>{pr?'סורקים ומשחקים':a.cta}</div></div>}
 </AbsoluteFill>;};
const Burst=({W,H}:{W:number;H:number})=> <svg viewBox={`${-W/2} ${-H/2} ${W} ${H}`} style={{position:'absolute',inset:0,width:W,height:H}}>{Array.from({length:18},(_,i)=>{const a=i/18*6.283,l=W;return <path key={i} fill="#ffd98a" opacity={.2} d={`M0 0L${Math.cos(a-.09)*l} ${Math.sin(a-.09)*l}L${Math.cos(a+.09)*l} ${Math.sin(a+.09)*l}Z`}/>})}</svg>;
export const Avatar=()=> <AbsoluteFill style={{background:'radial-gradient(circle,#7a3fb0,#24103c 75%)'}}><Burst W={1000} H={1000}/><Img src={staticFile('logo.webp')} style={{position:'absolute',left:95,top:195,width:810,filter:'drop-shadow(0 18px 30px rgba(8,0,20,.6))'}}/></AbsoluteFill>;
export const Banner=()=> <AbsoluteFill style={{background:INK,direction:'rtl'}}><Img src={staticFile('framesw/isle2/0060.jpg')} style={{width:2560,height:1440,filter:'contrast(1.12) saturate(1.25)'}}/><AbsoluteFill style={{background:'radial-gradient(ellipse 60% 34% at 50% 50%,rgba(36,14,60,.82),rgba(36,14,60,.1) 100%)'}}/><Img src={staticFile('logo.webp')} style={{position:'absolute',left:1500,top:530,width:500}}/><div style={{position:'absolute',left:560,width:900,top:560,textAlign:'center'}}><T t="הארמית של הגמרא" z={108} c={CREAM}/><T t="היא עולם שלם." z={128} c={GOLD}/></div></AbsoluteFill>;
