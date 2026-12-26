import React from 'react';
import {AbsoluteFill,Audio,Img,Sequence,interpolate as I,random,staticFile,useCurrentFrame} from 'remotion';
import {Box,CREAM,Clip,Embers,End,EndS,Flash,GOLD,HEROES,INK,Line,Qr,Rail,RailP,Rays,Shade,Speed,V,Vig,cl,ink,pad,railPass,sp,useU} from './Teaser';
import {CityQ,HeroQ} from './Trailer';
const S:React.FC<{a:number;b?:number;children:any}>=({a,b,children})=> <Sequence from={a} durationInFrames={b?b-a:undefined}>{children}</Sequence>;
const L:React.FC<{a:number;children:any}>=({a,children})=> <Sequence from={a} layout="none">{children}</Sequence>;
const Au=({n}:{n:string})=> <Audio src={staticFile(`m_${n}.wav`)}/>;
const BG=({c='#4a2378'})=> <AbsoluteFill style={{background:`radial-gradient(circle at 50% 42%,${c},#12051f 75%)`}}/>;

/* the duel: real capture */
export const DUEL=270;
const Duel=({off=0,rate=1,n}:{off?:number;rate?:number;n:number})=>{const f=useCurrentFrame();const u=useU();const i=Math.min(DUEL-1,Math.floor(off+f*rate));const s=1.0+.1*Math.exp(-f/3.5)+.02*f/n;return <AbsoluteFill style={{overflow:'hidden',background:INK}}><Img src={staticFile(`${u.w?'duelw':'duel'}/${pad(i)}.jpg`)} style={{width:u.W,height:u.H,objectFit:'cover',transform:`scale(${s})`}}/></AbsoluteFill>;};

/* boss with a health bar */
const Bar=({hp,t}:{hp:number;t:string})=> <V a="t"><div style={{position:'absolute',top:210,left:90,right:90}}><div style={{textAlign:'center',direction:'rtl',fontFamily:'Suez',fontSize:160,lineHeight:1.1,color:'#fff',textShadow:ink(12,8)}}>{t}</div><div style={{marginTop:24,height:58,border:`10px solid ${INK}`,borderRadius:30,background:'#1c0a2e',overflow:'hidden',boxShadow:`0 0 0 6px ${GOLD}`}}><div style={{width:`${hp*100}%`,height:'100%',background:'linear-gradient(#ff9a7a,#e0263f)',marginInlineStart:'auto'}}/></div></div></V>;
const Hit=()=>{const f=useCurrentFrame();const h=8;return <><Clip id="golem_b" max={54} rate={.9} punch={.2} grade="contrast(1.12) saturate(1.15)"/><Shade top={.5} bot={.4}/><Bar t="גולם השכחה" hp={I(f,[h,h+20],[1,0],cl)}/>{f>=h&&<L a={h}><Flash d={9} o={.9} c="#fffbe0"/></L>}</>;};

/* ---- 30s gameplay trailer: hook, genre, content ---- */
export const P_G:RailP[]=[{a:'sky_a',b:'sky_b',offb:14,ra:1.5,cut:44,word:'נהורא',mean:'אור',kick:'טסים',kick2:'אל המילה.'},{a:'boat_a',b:'boat_b',offb:16,ra:1.5,cut:42,word:'ימא',mean:'ים',kick:'שטים',kick2:'אל השער.'},{a:'race_a',b:'race_b',offb:26,ra:1.5,cut:42,word:'מלכא',mean:'מלך',kick:'דוהרים',kick2:'אל התשובה.'}];
export const Play=()=>{const u=useU();return <AbsoluteFill style={{background:'#000'}}>
 <S a={0} b={60}><Clip id="dive" max={60} punch={.12}/><Speed o={.45}/><Shade top={.5}/><Vig/><Box y={250}><Line t="זה שיעור גמרא." size={158} d={-14}/></Box></S>
 <S a={60} b={120}><Clip id="car" max={60} punch={.22}/><Speed o={.5}/><Shade top={.5}/><Vig o={.4}/><Box y={250}><Line t="כן. באמת." size={196} d={2} c={GOLD}/></Box><Flash/></S>
 {P_G.map((g,i)=> <S key={i} a={120+i*60} b={180+i*60}><Rail {...g}/></S>)}
 {HEROES.map((_,i)=> <S key={i} a={300+i*10} b={310+i*10}><HeroQ i={i}/></S>)}
 <S a={360} b={420}><Clip id="isle2" max={120} rate={1.8} punch={.2}/><Speed o={.35}/><Shade top={.5} bot={.3}/><Vig o={.4}/><Box y={250}><Line t="עולם פתוח." size={170} d={2}/><Line t="בארמית." size={170} d={16} c={GOLD}/></Box><Flash/></S>
 <S a={420} b={480}><Clip id="skyis_a" max={75} rate={1.2} punch={.2}/><Shade top={.6} bot={.3}/><Vig o={.4}/><Box y={250}><Line t="ואפילו איים" size={150} d={2}/><Line t="בלב השמיים." size={160} d={12} c={GOLD}/></Box><Flash/></S>
 <S a={480} b={540}><Hit/><Box y={1400}><Line t="בוסים שנופלים" size={138} d={6}/><Line t="ממילה אחת." size={150} d={14} c={GOLD}/></Box><Flash/></S>
 <S a={540} b={600}><Clip id="frog_b" max={60} punch={.34}/><Shade bot={.55}/><Speed o={.35}/><Box y={1330}><Line t="וצפרדע." size={190} d={3} c="#b8f28a"/><Line t="בגודל של עיר." size={150} d={18}/></Box><Flash/></S>
 <S a={600} b={660}><CityQ/><Flash/></S>
 <S a={660} b={720}><Clip id="six" max={90} rate={1.2} punch={.18}/><Speed o={.35}/><Shade top={.45}/><Vig o={.4}/><Box y={250}><Line t="לבד," size={150} d={2}/><Line t="או עם כל החבר׳ה." size={132} d={12} c={GOLD}/></Box><Flash/></S>
 <S a={720}><End/></S><Au n={'play'}/></AbsoluteFill>;};

/* ---- 6 seconds ---- */
export const Bumper=()=> <AbsoluteFill style={{background:'#000'}}>
 <S a={0} b={45}><Clip id="dive" off={8} max={60} punch={.12}/><Speed o={.45}/><Shade top={.5}/><Box y={250}><Line t="זה שיעור גמרא." size={158} d={-14}/></Box></S>
 <S a={45} b={90}><Clip id="frog_b" max={60} punch={.34}/><Speed o={.4}/><Shade top={.35}/><Box y={250}><Line t="כן. באמת." size={196} d={2} c={GOLD}/></Box><Flash/></S>
 <S a={90}><EndS/></S><Au n="bump"/></AbsoluteFill>;

/* ---- shorts ---- */
const Count=({a,b}:{a:number;b:number})=>{const f=useCurrentFrame();if(f<a||f>=b)return null;const seg=(b-a)/3,k=Math.floor((f-a)/seg),g=(f-a)-k*seg;return <div style={{position:'absolute',left:0,right:0,top:1130,textAlign:'center',fontFamily:'Suez',fontSize:300,lineHeight:1,color:GOLD,textShadow:ink(16,10),opacity:I(g,[seg-6,seg],[1,.15],cl),transform:`scale(${1+.9*Math.exp(-g/2.5)})`}}>{3-k}</div>;};
export const S_frog=()=> <AbsoluteFill style={{background:'#000'}}>
 <S a={0} b={60}><Clip id="frog_b" max={60} punch={.3}/><Shade bot={.6} top={.2}/><Box y={1330}><Line t="הצפרדע הזאת" size={146} d={-14}/><Line t="כתובה בגמרא." size={156} d={-4} c={GOLD}/></Box></S>
 <S a={60} b={150}><Clip id="frog_a" max={90} punch={.05}/><Shade top={.6}/><Vig/><Box y={230}><Line t="רבה בר בר חנה" size={132} d={4}/><Line t="ראה אותה." size={150} d={14}/></Box><Flash/></S>
 <S a={150} b={240}><Clip id="frog_b" max={60} rate={.6} punch={.2}/><Shade top={.3} bot={.6}/><Box y={250} out={42}><Line t="כמה היא גדולה?" size={138} d={2}/></Box><L a={46}><Box y={1300}><Line t="60 בתים." size={250} c={GOLD}/></Box><Flash/></L></S>
 <S a={240} b={330}><BG/><Embers n={30}/><Box y={560}><Line t="״ההיא אקרוקתא" size={122} d={4} c={GOLD}/><div style={{height:12}}/><Line t="דהויא כי אקרא" size={122} d={14} c={GOLD}/><div style={{height:12}}/><Line t="דהגרוניא״" size={122} d={24} c={GOLD}/><div style={{height:70}}/><Line t="בבא בתרא עג ע״ב" size={76} d={40}/></Box><Vig/><Flash c="#000" d={6}/></S>
 <S a={330} b={420}><Clip id="frog_a" off={40} rate={.55} max={90} punch={.2}/><Shade top={.6} bot={.3}/><Speed o={.3}/><Box y={230}><Line t="ובמשחקודש" size={150} d={3}/><Line t="היא מחכה לכם." size={142} d={12} c={GOLD}/></Box><Flash/></S>
 <S a={420}><EndS cta="באים לראות?"/></S><Au n="frog"/></AbsoluteFill>;
const C_G:RailP[]=[{a:'sky_a',b:'sky_b',offb:12,ra:.62,cut:92,word:'נהורא',mean:'אור',kick:'',kick2:''},{a:'boat_a',b:'boat_b',offb:12,ra:.58,cut:92,word:'ימא',mean:'ים',kick:'',kick2:''},{a:'race_a',b:'race_b',offb:22,ra:.6,cut:92,word:'מלכא',mean:'מלך',kick:'',kick2:''}];
export const S_choose=()=> <AbsoluteFill style={{background:'#000'}}>
 <S a={0} b={60}><Clip id="sky_a" max={30} rate={.4} punch={.1}/><Speed o={.4}/><Shade top={.5} bot={.5}/><Vig/><Box y={250}><Line t="יש לכם" size={150} d={-14}/><Line t="3 שניות." size={230} d={-6} c={GOLD}/></Box><Box y={1330}><Line t="לאיזה עיגול נכנסים?" size={112} d={14}/></Box></S>
 {C_G.map((g,i)=> <S key={i} a={60+i*120} b={180+i*120}><Rail {...g}/><Count a={8} b={railPass(g)-2}/><div style={{position:'absolute',top:1500,left:0,right:0}}><Line t={`סיבוב ${i+1} מתוך 3`} size={78} d={3}/></div></S>)}
 <S a={420} b={480}><Clip id="silon2" max={45} rate={.7} punch={.2}/><Shade top={.5} bot={.5}/><Vig/><Box y={300}><Line t="כמה צדקתם?" size={166} d={2} c={GOLD}/></Box><Box y={1330}><Line t="כתבו בתגובות" size={130} d={14}/></Box><Flash/></S>
 <S a={480}><EndS cta="עכשיו באמת!"/></S><Au n="choose"/></AbsoluteFill>;
const TYPE=['לא יורד לקרקע.','תמיד על חבל.','סיים לפני כולם.','מדלג על הכול.','רגוע. צופה מלמעלה.','רועש ולא עוצר.'];
export const S_hero=()=> <AbsoluteFill style={{background:'#000'}}>
 <S a={0} b={60}><Clip id="six" max={90} punch={.14}/><Speed o={.35}/><Shade top={.55}/><Vig o={.4}/><Box y={230}><Line t="איזה גיבור" size={170} d={-14}/><Line t="אתם?" size={230} d={-6} c={GOLD}/></Box></S>
 {HEROES.map(([id,n,p,c],i)=> <S key={id} a={60+i*45} b={105+i*45}><TypeCard i={i}/></S>)}
 <S a={330} b={360}><Clip id="silon2" max={45} punch={.2}/><Shade top={.55}/><Box y={250}><Line t="תייגו חבר" size={156} d={0}/><Line t="שהוא כזה." size={156} d={6} c={GOLD}/></Box><Flash/></S>
 <S a={360}><EndS cta="בחרו גיבור!"/></S><Au n="hero"/></AbsoluteFill>;
const TypeCard=({i}:{i:number})=>{const f=useCurrentFrame();const [id,n,p,c]=HEROES[i];const s=sp(f,0,{stiffness:330});const d=i%2?1:-1;return <AbsoluteFill><Clip id={id} off={8} max={60} punch={.26}/><Speed o={.4}/><Shade top={.35} bot={.75}/>
 <div style={{position:'absolute',left:-200,right:-200,top:1250,height:230,transform:`translateX(${(1-s)*900*d}px) rotate(-4deg)`,background:c,borderTop:`12px solid ${INK}`,borderBottom:`12px solid ${INK}`,backgroundImage:'repeating-linear-gradient(115deg,rgba(255,255,255,.13) 0 26px,rgba(255,255,255,0) 26px 62px)'}}/>
 <div style={{position:'absolute',left:0,right:0,top:1185,textAlign:'center',direction:'rtl',transform:`rotate(-4deg) scale(${I(s,[0,1],[1.7,1])})`,fontFamily:'Suez',fontSize:260,lineHeight:1.2,color:'#fff',textShadow:ink(16,10)}}>{n}</div>
 <Box y={1490}><Line t={TYPE[i]} size={104} d={7} c={GOLD}/></Box><Flash d={4} o={.8}/></AbsoluteFill>;};
const KN:[string,string,string,number][]=[['כלבא','כלב','zinuk',10],['ליליא','לילה','daon',6],['מלכא','מלך','race_b',4],['דהבא','זהב','nadned',12],['תמרי','תמרים','boat_b',14]];
const Known=({i}:{i:number})=>{const f=useCurrentFrame();const [a,h,id,o]=KN[i];const s=sp(f,0,{stiffness:300}),z=sp(f,17,{stiffness:320});return <AbsoluteFill><Clip id={id} off={o} max={id.length>5||id.includes('_')?54:60} punch={.2} grade="contrast(1.06) saturate(1.1) brightness(.72)"/><Vig o={.6}/><div style={{position:'absolute',top:520,left:0,right:0,textAlign:'center',direction:'rtl',fontFamily:'Suez',fontSize:330,lineHeight:1.1,color:GOLD,textShadow:ink(20,11),transform:`scale(${I(s,[0,1],[1.8,1])})`}}>{a}</div>{f>=17&&<div style={{position:'absolute',top:960,left:0,right:0,textAlign:'center',direction:'rtl',fontFamily:'Suez',fontSize:260,lineHeight:1.1,color:'#fff',textShadow:ink(16,10),transform:`scale(${I(z,[0,1],[2,1])})`}}>= {h}</div>}<div style={{position:'absolute',top:1440,left:0,right:0,display:'flex',justifyContent:'center',gap:22,direction:'rtl'}}>{KN.map((_,j)=> <div key={j} style={{width:78,height:78,borderRadius:22,border:`8px solid ${INK}`,background:j<i||(j===i&&f>=17)?'#7fdc6a':'rgba(255,241,205,.4)'}}/>)}</div><Flash d={4} o={.7}/></AbsoluteFill>;};
export const S_know=()=> <AbsoluteFill style={{background:'#000'}}>
 <S a={0} b={60}><Clip id="isle" max={60} rate={.8} grade="contrast(1.2) saturate(1.3) brightness(.9)"/><Shade top={.55} bot={.4}/><Vig/><Box y={250}><Line t="אתם כבר" size={150} d={-14}/><Line t="יודעים ארמית." size={156} d={-6} c={GOLD}/></Box><Box y={1330}><Line t="לא מאמינים?" size={136} d={22}/></Box></S>
 {KN.map((_,i)=> <S key={i} a={60+i*45} b={105+i*45}><Known i={i}/></S>)}
 <S a={285} b={360}><Clip id="silon2" max={45} rate={.6} punch={.2}/><Shade top={.5} bot={.5}/><Vig/><Box y={250}><Line t="5 מתוך 5!" size={220} d={2} c={GOLD}/></Box><Box y={1330}><Line t="ומה זה" size={130} d={24}/><Line t="״סלקא דעתך״?" size={140} d={32} c={GOLD}/></Box><Flash/></S>
 <S a={360}><EndS cta="באים לגלות?"/></S><Au n="know"/></AbsoluteFill>;
export const S_boss=()=> <AbsoluteFill style={{background:'#000'}}>
 <S a={0} b={60}><Clip id="golem_a" max={60} punch={.2} grade="contrast(1.14) saturate(1.1) brightness(.88)"/><Vig o={.6} c="60,0,30"/><Bar t="גולם השכחה" hp={1}/><Box y={1330}><Line t="הבוס הזה" size={160} d={-14}/><Line t="לא נופל מחרב." size={146} d={-4} c={GOLD}/></Box></S>
 <S a={60} b={120}><Clip id="golem_a" off={20} rate={.6} max={60} punch={.3} drift={.2} grade="contrast(1.14) saturate(1.1) brightness(.8)"/><Vig o={.7} c="60,0,30"/><Bar t="גולם השכחה" hp={1}/><Box y={1330}><Line t="הוא נופל" size={160} d={2}/><Line t="ממילה." size={210} d={12} c={GOLD}/></Box><Flash/></S>
 <S a={120} b={180}><Hit/><L a={14}><Box y={1330}><Line t="״נהורא״ = אור!" size={150} c="#b8f28a"/></Box></L></S>
 <S a={180} b={240}><Clip id="frog_b" max={60} punch={.34}/><Speed o={.4}/><Shade bot={.6} top={.3}/><Box y={1330}><Line t="והבא בתור…" size={156} d={4}/></Box><Flash/></S>
 <S a={240}><EndS cta="מי מפיל אותו?"/></S><Au n="boss"/></AbsoluteFill>;
const CHAT:[number,string][]=[[0,'סידרת את החדר?'],[1,'פשיטא!'],[0,'אז למה יש גרב על המנורה?'],[1,'לא קשיא.'],[0,'מאי טעמא?'],[1,'איבעית אימא: הרוח.'],[1,'ואיבעית אימא: אחי.'],[0,'תיובתא! לסדר. עכשיו.']];
const T0=[4,40,76,118,154,194,232,276];
export const S_chat=()=>{const f=useCurrentFrame();const shown=T0.filter(t=>f>=t).length;return <AbsoluteFill style={{background:'#000'}}>
 <S a={0} b={360}><Clip id="c_neh" max={16} rate={.04} punch={0} grade="blur(8px) brightness(.5) saturate(1.2)"/><Embers n={18}/><div style={{position:'absolute',top:190,left:0,right:0}}><Line t="כשלומדים יותר מדי גמרא" size={92} d={-14} c={GOLD}/></div>
 <div style={{position:'absolute',top:325,left:60,right:60,display:'flex',flexDirection:'column',gap:18,direction:'rtl'}}>{CHAT.slice(0,shown).map(([w,t],i)=>{const s=sp(f,T0[i],{stiffness:260,damping:15});return <div key={i} style={{alignSelf:w?'flex-start':'flex-end',transform:`scale(${s})`,transformOrigin:w?'100% 50%':'0% 50%',maxWidth:930,background:w?GOLD:'#fffaf0',color:INK,border:`8px solid ${INK}`,borderRadius:44,padding:'4px 36px 16px',fontFamily:'Suez',fontSize:62,lineHeight:1.2,boxShadow:`0 10px 0 rgba(20,6,34,.7)`}}><span style={{display:'block',fontFamily:'Heebo',fontWeight:700,fontSize:30,lineHeight:1.1,opacity:.65}}>{w?'אני':'אבא'}</span>{t}</div>})}</div></S>
 <S a={360} b={420}><Clip id="silon2" max={45} rate={.7} punch={.2}/><Speed o={.5}/><Shade top={.55} bot={.5}/><Box y={250}><Line t="גם אתם" size={156} d={2}/><Line t="תדברו ככה." size={160} d={10} c={GOLD}/></Box><Flash/></S>
 <S a={420}><EndS cta="״תא שמע״!"/></S><Au n="chat"/></AbsoluteFill>;};
const CF:[string,string,string,string][]=[['neh','נהרדעא','עירו של שמואל','#e0a23a'],['sur','סורא','הישיבה שייסד רב','#9cbb3e'],['pum','פומבדיתא','ישיבתם של רבה ואביי','#e0673a'],['mah','מחוזא','עירו של רבא','#2fb0b8'],['tib','טבריה','מקומו של רבי יוחנן','#5a97e0'],['tzi','ציפורי','מקומו של רבי יהודה הנשיא','#e8b23a'],['yav','כרם דיבנה','מקומו של רבן יוחנן בן זכאי','#c767a8']];
const CFact=({i}:{i:number})=>{const f=useCurrentFrame();const [id,n,t,c]=CF[i];const a=sp(f,0,{stiffness:320}),b=sp(f,8);return <AbsoluteFill><Clip id={'c_'+id} rate={.35} max={16} punch={.24} drift={.12}/><Shade top={.35} bot={.7}/><Vig o={.4}/><div style={{position:'absolute',top:1240,left:0,right:0,textAlign:'center',direction:'rtl',transform:`scale(${I(a,[0,1],[1.7,1])}) rotate(${i%2?2:-2}deg)`}}><div style={{fontFamily:'Suez',fontSize:n.length>7?186:230,lineHeight:1.15,color:'#fff',textShadow:ink(14,9)}}>{n}</div><div style={{display:'inline-block',transform:`scale(${b})`,background:c,border:`8px solid ${INK}`,borderRadius:18,padding:'0 34px 10px',fontFamily:'Suez',fontSize:t.length>22?58:70,color:INK,boxShadow:`0 9px 0 ${INK}`}}>{t}</div></div><Flash d={4} o={.6}/></AbsoluteFill>;};
export const S_city=()=> <AbsoluteFill style={{background:'#000'}}>
 <S a={0} b={60}><Clip id="dive" max={60} punch={.12}/><Speed o={.35}/><Shade top={.55}/><Vig/><Box y={250}><Line t="הערים האלה" size={150} d={-14}/><Line t="כתובות בגמרא." size={150} d={-5} c={GOLD}/></Box></S>
 {CF.map((_,i)=> <S key={i} a={60+i*45} b={105+i*45}><CFact i={i}/></S>)}
 <S a={375} b={420}><Clip id="silon2" max={45} punch={.2}/><Speed o={.6}/><Shade top={.55}/><Box y={250}><Line t="ועכשיו אפשר" size={140} d={0}/><Line t="לטוס מעליהן." size={150} d={7} c={GOLD}/></Box><Flash/></S>
 <S a={420}><EndS cta="לאן טסים?"/></S><Au n="city"/></AbsoluteFill>;
export const S_duel=()=> <AbsoluteFill style={{background:'#000'}}>
 <S a={0} b={270}><Duel n={270}/><Shade bot={.5}/><Box y={1470} out={70}><Line t="הידע שלכם" size={130} d={-14}/><Line t="הוא הנשק." size={150} d={-4} c={GOLD}/></Box><L a={90}><Box y={1470} out={75}><Line t="תשובה נכונה" size={130}/><Line t="= מכה!" size={150} d={8} c={GOLD}/></Box></L></S>
 <S a={270} b={330}><Duel n={60} off={150} rate={.5}/><Shade top={.4} bot={.7}/><Speed o={.4}/><Box y={1420}><Line t="שלחו לחבר" size={140} d={2}/><Line t="שצריך להפסיד." size={136} d={10} c={GOLD}/></Box><Flash/></S>
 <S a={330}><EndS cta="לקרב!"/></S><Au n="duel"/></AbsoluteFill>;
/* ---- weekly riddles ---- */
export const RID:[string,string,string[],string,number][]=[['שרגא','נר',['שולחן','נר','גשר'],'nadned',4],['תורא','שור',['שור','תורה','תור'],'race_b',0],['חלא','חומץ',['חלה','חול','חומץ'],'c_mah',0],['צפרא','בוקר',['ציפור','בוקר','צפרדע'],'daon',0],['שתא','שנה',['שתייה','שתיל','שנה'],'boat_b',10],['פלוגתא','מחלוקת',['מחלוקת','פלוגה','פלג'],'c_yav',0]];
export const Riddle=({i}:{i:number})=>{const f=useCurrentFrame();const [w,h,o,id,off]=RID[i];const rev=f>=120;const z=sp(f,120);const col=['#ff7d95','#62dcff','#ffcb45'];const t=I(f,[30,120],[1,0],cl);return <AbsoluteFill style={{background:'#000'}}>
 <S a={0} b={180}><Clip id={id} off={off} rate={id.startsWith('c_')?.09:.3} max={id.startsWith('c_')?16:id.includes('_')?54:60} punch={.08} grade="contrast(1.06) saturate(1.15) brightness(.66)"/><Speed o={.22}/><Vig o={.6}/>
 <Box y={230}><Line t={rev?'התשובה:':'מה זה אומר?'} size={104} d={-14}/></Box>
 <div style={{position:'absolute',top:380,left:0,right:0,textAlign:'center',direction:'rtl',fontFamily:'Suez',fontSize:w.length>5?240:300,lineHeight:1.15,color:GOLD,textShadow:ink(20,11),transform:`scale(${1+.03*Math.sin(f/9)})`}}>״{w}״</div>
 <div style={{position:'absolute',top:770,left:110,right:110,display:'flex',flexDirection:'column',gap:30}}>{o.map((x,j)=>{const s=sp(f,6+j*5);const ok=x===h;return <div key={x} style={{direction:'rtl',textAlign:'center',transform:`scale(${s*(rev&&ok?I(z,[0,1],[1.3,1.08]):1)}) translateX(${(1-s)*300*(j%2?1:-1)}px)`,opacity:rev&&!ok?.28:1,background:rev&&ok?'#2f8f3c':INK,border:`11px solid ${rev&&ok?'#d8ffc8':col[j]}`,borderRadius:44,padding:'8px 20px 26px',fontFamily:'Suez',fontSize:122,lineHeight:1.15,color:'#fff',boxShadow:'0 14px 0 rgba(20,6,34,.7)'}}>{x}</div>})}</div>
 {!rev&&<div style={{position:'absolute',top:1420,left:140,right:140,height:54,border:`9px solid ${INK}`,borderRadius:30,background:'rgba(30,12,48,.8)',overflow:'hidden',boxShadow:`0 0 0 5px ${GOLD}`}}><div style={{width:`${t*100}%`,height:'100%',background:t<.34?'#ff5a5a':GOLD,marginInlineStart:'auto'}}/></div>}
 {rev&&<L a={126}><Box y={1410}><Line t="צדקתם? ספרו בתגובות" size={84}/></Box></L>}{rev&&<L a={120}><Flash d={8}/></L>}</S>
 <S a={180}><EndS/></S><Au n="rid"/></AbsoluteFill>;};
/* ---- idea demo: a highlight reel card ---- */
export const Idea=()=>{const f=useCurrentFrame();const k=sp(f,100,{damping:15});return <AbsoluteFill style={{background:'#160824'}}>
 <AbsoluteFill style={{transform:`scale(${I(k,[0,1],[1,.62])}) translateY(${I(k,[0,1],[0,-190])}px)`,borderRadius:I(k,[0,1],[0,70]),overflow:'hidden',boxShadow:`0 0 0 ${16*k}px ${GOLD}`}}>
 {f<50?<Clip id="sky_a" off={26} rate={.75} max={84} punch={0}/>:<S a={50}><Clip id="sky_b" off={14} rate={.55} max={54} punch={.2}/><Flash/></S>}<Speed o={.4}/><Shade top={.4} bot={.5}/><div style={{position:'absolute',top:120,right:70,display:'flex',gap:20,alignItems:'center',direction:'rtl',fontFamily:'Suez',fontSize:72,color:'#fff',textShadow:ink(5,4)}}><div style={{width:46,height:46,borderRadius:40,background:'#ff4050',opacity:f%30<18?1:.25}}/>הרגע הגדול שלך</div>
 <Box y={1500}><Line t="12 מילים ברצף!" size={130} d={8} c={GOLD}/></Box></AbsoluteFill>
 {f>=108&&<><div style={{position:'absolute',top:1440,left:140,right:140,transform:`scale(${sp(f,112)})`,background:GOLD,border:`11px solid ${INK}`,borderRadius:60,boxShadow:`0 14px 0 #7a4a10`,textAlign:'center',direction:'rtl',fontFamily:'Suez',fontSize:110,color:INK,padding:'10px 0 30px'}}>שליחה לחברים</div><Img src={staticFile('logo.webp')} style={{position:'absolute',top:1650,left:390,width:300,opacity:sp(f,120)}}/></>}</AbsoluteFill>;};
