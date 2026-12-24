/* ============= trial: arenas. word games played inside the 3D world ============= */
let AR=null;const ARL=[];
const arFwd=a=>[-Math.sin(a),-Math.cos(a)],arRt=a=>[Math.cos(a),-Math.sin(a)];
const arAt=(x,z,a,d,o=0)=>[x+arFwd(a)[0]*d+arRt(a)[0]*o,z+arFwd(a)[1]*d+arRt(a)[1]*o];
/* ---- the language of the Gemara: short meaning for the signs, and what it does in a sugya ---- */
const TERMS=[
 ['פשיטא','זה פשוט!','מקשים: הדבר ברור מאליו, ולשם מה נאמר?'],
 ['מהו דתימא','שמא תאמר','מסבירים למה בכל זאת צריך: היה אפשר לטעות ולחשוב אחרת'],
 ['קא משמע לן','משמיע לנו','עונים: בא ללמד אותנו את החידוש'],
 ['ורמינהו','ויש סתירה','מעמידים מקור מול מקור שסותר אותו'],
 ['מיתיבי','מקשים ממקור','מקשים על דברי אמורא ממשנה או מברייתא'],
 ['תא שמע','בוא ושמע','מביאים ראיה לפשוט את השאלה'],
 ['איבעיא להו','שאלה נשאלה','בני בית המדרש הסתפקו בדין'],
 ['תיקו','לא הוכרעה','השאלה נשארת בלי תשובה'],
 ['תנן','שנינו במשנה','פותחים ציטוט מן המשנה'],
 ['תניא','שנינו בברייתא','פותחים ציטוט מברייתא'],
 ['איתמר','נאמר','פותחים מחלוקת או דין של אמוראים'],
 ['מאי טעמא','מה הטעם?','שואלים למה הדין כך'],
 ['לא קשיא','אין זו קושיה','מתרצים: כל מקור מדבר במקרה אחר'],
 ['גופא','לגוף העניין','חוזרים לדון בדבר שהוזכר דרך אגב'],
 ['אמר מר','אמר החכם','חוזרים לצטט משפט שנאמר קודם, כדי לדון בו'],
 ['בשלמא','מובן הדבר','מודים שלדעה אחת הדבר מובן, ומקשים על האחרת'],
 ['צריכא','שניהם נצרכים','מסבירים למה לא די במקרה אחד בלבד'],
 ['שמע מינה','למד מכאן','מסיקים מסקנה מן הראיה']].map(([a,h,d])=>({a,h,d,term:1}));
/* a question or a sentence with a gap stands without quote marks; a word keeps them */const qt=s=>/[?…:]/.test(s)?s:`״${s}״`;
const arExp=w=>w.ev||w.q?`${qt(w.a)} <b>${w.h}</b>${w.p?'<br>'+w.p:''}`:w.term?`${qt(w.a)} = ${w.h}. ${w.d}.`:exp(w);
const tOpts=w=>sh(TERMS.filter(t=>t!==w&&t.h!==w.h)).slice(0,2);
/* n questions: ordinary words, and every third one a Gemara term */
const arQ=(n)=>{if(AR&&AR.def.src)return AR.def.src(n);const ws=words(lvl()>2?2:1,n),ts=sh(TERMS);return ws.map((w,k)=>{if(k%3===1){const t=ts[k%ts.length];return{w:t,opts:sh([t.h,...tOpts(t).map(x=>x.h)])}}return{w,opts:sh([w.h,...dis(w,2)])}})};
const arDis=w=>AR&&AR.def.dis?AR.def.dis(w)[0]:w.term?tOpts(w)[0].h:dis(w,1)[0];
const arAsk=(q,i,n,hint)=>obj(`<em>${qt(q.w.a)}</em><br>${hint} <b>${i+1}/${n}</b>`,AR.def.n);
const arGood=(q,x,y,z)=>{AR.def.got?AR.def.got(q.w):learn(q.w);snd.pick(AR.hits++);emit(x,y,z,'#6affb0',40,6,2,.55,.8);shock(x,y-1,z,'#6affb0',6,.4)};
const arBad=(q,x,y,z)=>{AR.miss++;snd.no();emit(x,y,z,'#ff6a5a',30,5,1,.5,.6);toast(arExp(q.w),'',4600)};
const arMesh=(geo,col,k=1)=>{const m=new T.Mesh(geo,mb(col,k));AR.g.add(m);return m};
const arToon=(f)=>{const m=solidMesh(f);AR.g.add(m);return m};
const arLab=(t,o)=>{const l=lab(t,o);AR.g.add(l);return l};
/* ---- the screen during a run: the question and one big sign per lane, nothing else ---- */
const LANE=['#ff7d95','#62dcff','#ffcb45'];
const arBan=(word,opts,note)=>{const e=$('arq');e.hidden=false;e.innerHTML=`<b class="${word.length>22?'lng':''}">${qt(word)}</b><div class="ln">${opts.map((t,i)=>`<button style="--c:${LANE[i]}" data-l="${i}">${t}</button>`).join('')}</div><i>${note}</i><p></p>`;e.querySelectorAll('[data-l]').forEach(b=>b.onpointerdown=ev=>{ev.preventDefault();AR&&AR.pick&&AR.pick(+b.dataset.l)})};
const arSel=i=>{$('arq').querySelectorAll('[data-l]').forEach((b,k)=>b.classList.toggle('on',k===i))};
let msgT=0;const arMsg=(t,ok)=>{const m=$('arq').querySelector('p');if(!m)return;m.textContent=t;m.className=ok?'ok':'no';clearTimeout(msgT);msgT=setTimeout(()=>{m.textContent='';m.className=''},2600)};
/* a run that steers itself: the player only picks left or right, the camera always looks ahead */
const arRail=({at,speed,sp,dist,up:upH,back,fly})=>{const R_={s:0,n:3,lane:1,off:0,fast:1,was:0,row:0,gold:0};
 /* three right in a row: a tail wind, gold behind and double pay, until the first miss */
 const tempo=k=>{window.mkMusic&&(window.mkMusic.el.playbackRate=k)};tempo(1);
 R_.mark=ok=>{R_.row=ok?R_.row+1:0;if(ok&&R_.row>3)R_.gold++;if(R_.row===3){snd.power();tempo(1.09);return true}if(!ok)tempo(1);return false};
 const move_=d=>{R_.lane=clamp(R_.lane+d,0,R_.n-1);snd.ui()};
 R_.lanes=n=>{R_.n=n;R_.lane=clamp(R_.lane,0,n-1)};R_.x=i=>(i-(R_.n-1)/2)*sp;
 R_.input=()=>{const h=(K('ArrowRight')||ax>.45?1:0)-(K('ArrowLeft')||ax<-.45?1:0);if(h&&h!==R_.was)move_(h);R_.was=h;R_.fast=jh||pwH||K('ArrowUp')||ay>.6?1.6:1};
 R_.tap=n=>{if(n.x<-.2)move_(-1);else if(n.x>.2)move_(1)};
 R_.step=(dt,go=true)=>{if(go)R_.s+=speed*R_.fast*dt;const t=R_.x(R_.lane);R_.off+=(t-R_.off)*Math.min(1,dt*7);const q=at(R_.s),rx=-q.dz,rz=q.dx;p.set(q.x+rx*R_.off,q.y,q.z+rz*R_.off);v.set(q.dx*speed*(go?R_.fast:0),0,q.dz*speed*(go?R_.fast:0));st.f=Math.atan2(q.dx,q.dz);cam.yaw=st.f+Math.PI;cam.pitch=-.1;if(fly){st.fly=true;st.m='fly';st.lean=.8;st.gr=false}vs.vf=speed*R_.fast;vs.st=clamp((t-R_.off)*.12,-.5,.5);arSel(R_.lane);if(go&&R_.row>=3)emit(p.x-q.dx*1.5,p.y+.8,p.z-q.dz*1.5,Math.random()<.5?'#ffd23f':'#fff6c4',4,3,1.5,.45,.6)};
 R_.view=()=>{const q=at(R_.s),rx=-q.dz,rz=q.dx,c=R.cam,W_=c.aspect<1?1.85:1,B_=back*W_,x=q.x+rx*R_.off*.55-q.dx*B_,z=q.z+rz*R_.off*.55-q.dz*B_;c.position.set(x,Math.max(q.y+upH*(1+(W_-1)*.7),H(x,z)+2),z);c.lookAt(q.x+rx*R_.off*.35+q.dx*dist,q.y+1.5,q.z+rz*R_.off*.35+q.dz*dist)};
 return R_};
/* ---- finding room in the world ---- */
const flatAt=(x,z,r)=>{const h=H(x,z);if(h<1.2)return false;for(let dx=-r;dx<=r;dx+=3)for(let dz=-r;dz<=r;dz+=3){if(dx*dx+dz*dz>r*r)continue;const X=x+dx,Z=z+dz,hh=H(X,Z);if(Math.abs(hh-h)>2.2||blocked(X,hh+1.2,Z,1.7)||floorAt(X,Z,hh+1).h>hh+.6)return false}return !ports.some(q=>Math.hypot(q.x-x,q.z-z)<r+4)};
let flatMemo={};const findFlat=(r,nearX,nearZ)=>{const key=r+':'+nearX+':'+nearZ;if(flatMemo[key])return flatMemo[key];for(let d=0;d<900;d+=14)for(let k=0;k<Math.max(1,d/10|0);k++){const a=k/Math.max(1,d/10|0)*6.283,x=nearX+Math.sin(a)*d,z=nearZ+Math.cos(a)*d;if(Math.hypot(x,z)<1100&&flatAt(x,z,r))return flatMemo[key]=[x,z]}return r>16?findFlat(r-6,nearX,nearZ):[nearX,nearZ]};
let lakeMemo;const findLake=()=>{if(lakeMemo)return lakeMemo;let best=[0,0,0],bs=-1e9;for(let x=-620;x<=620;x+=20)for(let z=-520;z<=620;z+=20){if(H(x,z)>-1.2)continue;let r=0;for(let q=8;q<=90;q+=6){let ok=true;for(let a=0;a<20&&ok;a++)if(H(x+Math.sin(a*.314)*q,z+Math.cos(a*.314)*q)>-.8)ok=false;if(!ok)break;r=q}const score=Math.min(r,70)*8-Math.hypot(x,z);if(r>=26&&score>bs){bs=score;best=[x,z,r]}}return lakeMemo=best};
/* the longest stretch of open road, for the car race */
let trackMemo;const findTrack=()=>{if(trackMemo)return trackMemo;let best=[];for(const road of L.rd){let cur=[];const end=()=>{if(cur.length>best.length)best=cur;cur=[]};for(let i=0;i<road.length-1;i++){const[a,b]=road[i],[c,d]=road[i+1],l=Math.hypot(c-a,d-b),n=Math.ceil(l/4);for(let j=0;j<n;j++){const x=a+(c-a)*j/n,z=b+(d-b)*j/n,y=gy(x,z);if(H(x,z)<-.5&&floorAt(x,z,6).h<.2){end();continue}if(blocked(x,y+1.3,z,1.2)){end();continue}cur.push([x,z])}}end()}return trackMemo=best};
/* ---- start and finish ---- */
const arTeleport=(x,z,y)=>{p.set(x,y??gy(x,z)+.2,z);v.set(0,0,0);st.fly=false;st.rope=null;st.drop=0;for(let i=0;i<6;i++)te.update(p.x,p.z,Q0());cam.cd=4;st.eg=0;folk.forEach(f=>{f.on=false;f.was=false})};
const arStart=def=>{if(mode==='menu')close();if(AR)arStop(false);const keep={c:S.cur,s:S.step};if(def.boss==='x'){startX(def.x);return}if(run)stop();dismount();rail=null;S.cur=keep.c;S.step=keep.s;
 AR={def,g:new T.Group(),hits:0,miss:0,t:0,keep,hero:S.hero,back:[def.x,def.z],fov:R.cam.fov};sc.add(AR.g);if(def.hero!=null)setHero(def.hero);else vehOff();Object.assign(AR,ARGAME[def.id]());document.body.classList.toggle('arlock',!!AR.lock&&!AR.rail&&!AR.boost);document.body.classList.toggle('arrun',!!(AR.rail||AR.boost));if(!AR.lock)$('tj').textContent='קפיצה';$('arx').hidden=false;document.body.classList.add('ar');document.body.classList.toggle('arw',!!AR.world);$('toasts').replaceChildren();toast(`<b>${def.n}</b> · ${def.how}`,'gold',3200);snd.fan()};
const arStop=(back=true)=>{const a=AR;if(!a)return;AR=null;ride=null;rail=null;window.mkMusic&&(window.mkMusic.el.playbackRate=1);a.end&&a.end();a.g.traverse(o=>{if(o.isMesh&&o.geometry!==SP)o.geometry.dispose();if(o.isSprite&&o.material.map){o.material.map.dispose();o.material.dispose()}});sc.remove(a.g);boss(null);obj('');timer(null);setGoal(null);$('arx').hidden=true;document.body.classList.remove('ar','arlock','arrun','arw');$('arq').hidden=true;$('tj').textContent='קפיצה';$('aim').hidden=true;$('arbar').hidden=true;R.cam.fov=a.fov;R.cam.updateProjectionMatrix();setHero(a.hero);
 if(back){arTeleport(a.back[0]+2,a.back[1]+2);const k=a.keep;if(k.c&&MI[k.c])begin(MI[k.c],k.s);save()}};
const arCard=(win,text,pts)=>{const def=AR.def;busy=true;v.set(0,0,0);$('arq').hidden=true;def.fin&&def.fin(win,AR.hits);const nx=win&&def.next?def.next():null;window.mkMusic&&(window.mkMusic.el.playbackRate=1);if(win){gain(pts);snd.fan();S.ar=S.ar||[];if(!S.ar.includes(def.id))S.ar.push(def.id);save()}else snd.no();
 $('card').innerHTML=`<div class="scroll"><small>${def.n}</small><h2>${win?'ניצחתם!':'כמעט!'}</h2><p>${text}</p>${win?`<p class="hl">+${pts} זוזים</p>`:''}${nx?`<button data-f class="b go on" id="arn">${nx[0]}</button> `:''}<button data-f class="b ${nx?'':'go'}" id="ara">עוד סיבוב</button> <button data-f class="b" id="arb">חזרה לעולם</button></div>`;$('card').classList.add('on');
 const off=()=>{$('card').classList.remove('on');nav.set(null);busy=false};nx&&($('arn').onclick=()=>{off();arStop();nx[1]()});$('ara').onclick=()=>{off();def.go?def.go():def.id==='battle'?arGo(def):arStart(def)};$('arb').onclick=()=>{off();arStop()};nav.set($('card'))};
/* ---- aiming games: the hero stands, the screen is the sight ---- */
/* a throwing range in an open field near the city: the hero at one end, the targets at the other */
const aimSetup=(k,len,label)=>{const d=L.D[k],[x,z]=findFlat(len*.55,d[0]+(d[2]||100)*1.25,d[1]),r={x,z:z+len*.42,y:0,a:0};r.y=gy(r.x,r.z);arTeleport(r.x,r.z,r.y+.05);cam.yaw=r.a;cam.pitch=-.08;st.f=r.a+Math.PI;$('tp').textContent=label;$('tj').textContent=label;return r};
const aimInput=(r,dt,maxY=.75)=>{cam.yaw-=((K('ArrowRight')?1:0)-(K('ArrowLeft')?1:0)+ax)*dt*1.1;cam.pitch+=((K('ArrowUp')?1:0)-(K('ArrowDown')?1:0)+ay)*dt*.7;cam.yaw=r.a+clamp(angd(r.a,cam.yaw),-maxY,maxY);cam.pitch=clamp(cam.pitch,-.45,.55);st.f=cam.yaw+Math.PI};
const aimView=(r,back=7,up=4.2,side=0)=>()=>{const f=arFwd(cam.yaw),s=arRt(cam.yaw),c=R.cam;c.position.set(p.x-f[0]*back+s[0]*side,p.y+up,p.z-f[1]*back+s[1]*side);c.lookAt(p.x+f[0]*14+s[0]*side,p.y+3.4+cam.pitch*16,p.z+f[1]*14+s[1]*side)};
/* throwing: hold to gather strength, let go to throw. dots show the way */
const thrower=(r,color,size,onShot)=>{const ball=arMesh(new T.SphereGeometry(size,14,10),color,1.1),dots=[...Array(14)].map(()=>arMesh(new T.SphereGeometry(.13,6,6),'#fff6c4',1.3));let ch=0,fly=null,up=true;
 const vel=k=>{const f=arFwd(cam.yaw),sp=12+k*16,el=.55+cam.pitch*.9;return V(f[0]*sp*Math.cos(el),sp*Math.sin(el),f[1]*sp*Math.cos(el))},from=()=>{const f=arFwd(cam.yaw),s=arRt(cam.yaw);return V(p.x+f[0]*.8+s[0]*.5,p.y+1.7,p.z+f[1]*.8+s[1]*.5)};
 return{get busy(){return!!fly},input(dt){if(fly)return;if(jh||pwH||K('Enter')){ch+=dt*(up?.8:-.8);if(ch>=1){ch=1;up=false}if(ch<=0){ch=0;up=true}ch=Math.max(ch,.02)}else if(ch>0){fly={q:from(),v:vel(ch),t:0,o:{}};ch=0;up=true;snd.jump()}},
  up(dt){$('arbar').hidden=ch<=0;$('arbar').firstElementChild.style.width=ch*100+'%';if(fly){const o=fly.q.clone();for(let i=0;i<3;i++){fly.v.y-=18*dt/3;fly.q.addScaledVector(fly.v,dt/3)}fly.t+=dt;ball.visible=true;ball.position.copy(fly.q);const res=onShot(fly.q,o,fly.v,fly);if(fly&&(res||fly.t>4||fly.q.y<floorAt(fly.q.x,fly.q.z,fly.q.y+1).h)){fly=null}dots.forEach(d=>d.visible=false)}else{ball.visible=true;ball.position.copy(from());const q=from(),w=vel(ch||.5);dots.forEach(d=>{for(let i=0;i<2;i++){w.y-=18*.045;q.addScaledVector(w,.045)}d.visible=true;d.position.copy(q)})}}}};
const ARGAME={};
/* 1. rings in the sky */
ARGAME.sky=()=>{const[cx,cz,cr]=L.D.neh,R0=cr*.95,N=AR.def.N||8,Y=Math.max(H(cx,cz),0)+58,qs=arQ(N),W=12,A=.7;let i=0;
 const at=d=>{const a=d/R0;return{x:cx+Math.sin(a)*R0,z:cz+Math.cos(a)*R0,y:Y+Math.sin(a/A*1.7)*5,dx:Math.cos(a),dz:-Math.sin(a)}},speed=R0*A/7*(AR.def.fast||1),r=arRail({at,speed,sp:W,dist:30,up:4.5,back:13,fly:true});
 const sets=qs.map((q,k)=>{const d=(k+1)*R0*A,c=at(d),rx=-c.dz,rz=c.dx,h=new T.Group();q.opts.forEach((t,j)=>{const o=(j-1)*W,m=new T.Mesh(new T.TorusGeometry(5.2,.6,10,40),mb(LANE[j],1.4));m.position.set(c.x+rx*o,c.y+1,c.z+rz*o);m.rotation.y=Math.atan2(c.dx,c.dz);h.add(m)});h.visible=false;AR.g.add(h);return{h,d,q}});
 const show=()=>{sets.forEach((t,k)=>t.h.visible=k===i||k===i+1);const t=sets[i];arBan(t.q.w.a,t.q.opts,`${i+1}/${N}`)};
 const s0=at(0);arTeleport(s0.x,s0.z,s0.y);show();r.step(0,false);$('tj').textContent='בוסט';let go_=2;
 return{sol:()=>{const t=sets[i];r.lane=t.q.opts.indexOf(t.q.w.h);r.off=r.x(r.lane);r.s=t.d+.1;return null},rail:true,lock:true,input:()=>r.input(),tap:n=>r.tap(n),pick:k=>{r.lane=k;snd.ui()},view:r.view,up(dt){if(go_>0){go_-=dt;r.step(dt,false);return}r.step(dt);const t=sets[i];if(r.s>=t.d){const right=t.q.opts[r.lane]===t.q.w.h;if(right)arGood(t.q,p.x,p.y+1,p.z);else arBad(t.q,p.x,p.y+1,p.z);const note=r.mark(right)?'רוח גבית! זוזים כפולים':right?'✓ נכון':`${qt(t.q.w.a)} = ${t.q.w.h}`;i++;if(i===N){st.fly=false;return arCard(AR.hits>=(AR.def.win||5),`עניתם נכון על ${AR.hits} מתוך ${N}.`,10+AR.hits*5+r.gold*5)}show();arMsg(note,right)}}}};
/* 2 + 7. through the answers: the purple hero as a boat or as a car */
const gateRun=(pts,N,boat,horse)=>{const qs=arQ(N),cum=[0];for(let k=1;k<pts.length;k++)cum.push(cum[k-1]+Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]));const L_=cum[cum.length-1];
 const at=d=>{let k=0;while(k<pts.length-2&&cum[k+1]<d)k++;const u=(d-cum[k])/(cum[k+1]-cum[k]||1),[a,b]=pts[k],[e,g]=pts[k+1],x=a+(e-a)*u,z=b+(g-b)*u,l=Math.hypot(e-a,g-b)||1;return{x,z,y:boat?.2:gy(x,z),dx:(e-a)/l,dz:(g-b)/l}};
 const speed=boat?Math.max(6,L_/N/7):Math.min(17,Math.max(9,L_/N/7)),W=boat?9:6,r=arRail({at,speed,sp:W,dist:13,up:boat?6:5,back:boat?11:9});let i=0;
 const gates=qs.map((q,k)=>{const d=L_*(k+1)/N-2,c=at(d),rx=-c.dz,rz=c.dx,h=new T.Group(),opts=boat?q.opts:sh([q.w.h,arDis(q.w)]),n=opts.length;
  opts.forEach((t,m)=>{const o=(m-(n-1)/2)*W,X=c.x+rx*o,Z=c.z+rz*o,Y=c.y-(boat?.2:0),R0=W*.46,arc=new T.Mesh(new T.TorusGeometry(R0,.34,8,28,Math.PI),mb(LANE[m],1.3));arc.position.set(X,Y+1.6,Z);arc.rotation.y=Math.atan2(c.dx,c.dz);h.add(arc);for(const e of[-R0,R0]){const post=new T.Mesh(new T.CylinderGeometry(.22,.3,2,8),mb(LANE[m]));post.position.set(X+rx*e,Y+.8,Z+rz*e);h.add(post)}});h.visible=false;AR.g.add(h);return{h,d,opts,q}});
 const show=()=>{gates.forEach((g,k)=>g.h.visible=k===i||k===i+1);const g=gates[i];r.lanes(g.opts.length);arBan(g.q.w.a,g.opts,`${i+1}/${N}`)};
 const rv=boat?[]:[0,1].map(n=>{const c=horse?null:vehGhost();if(c){c.set(1,9);c.g.visible=true;AR.g.add(c.g)}return{c,d:25+n*7,sp:speed*(1.02+n*.14),off:n?7:-7}});
 /* a dry race starts past the city gate, so nothing hides the view */r.s=boat?0:14;const s0=at(r.s);arTeleport(s0.x,s0.z,s0.y+.2);st.f=Math.atan2(s0.dx,s0.dz);if(horse)ride={k:RK.horse,o:{t:'horse'},ph:0,sp:0,g:1};else form(boat?3:1);show();r.step(0,false);$('tj').textContent='בוסט';let go_=3.2,clock=0;
 return{end(){if(horse)ride=null},sol:()=>{const g=gates[i];r.lane=g.opts.indexOf(g.q.w.h);r.off=r.x(r.lane);r.s=g.d+.1;return null},rail:true,lock:true,input:()=>r.input(),tap:n=>r.tap(n),pick:k=>{r.lane=k;snd.ui()},view:r.view,up(dt){if(horse){st.m='sit';if(!ride)ride={k:RK.horse,o:{t:'horse'},ph:0,sp:0,g:1};ride.ph+=dt*(go_>0?1:15*r.fast);ride.g=go_>0?0:1;rideBob=Math.abs(Math.sin(ride.ph))*ride.g*.12;if(go_<=0&&fr%16===0)snd.step()}if(go_>0){go_-=dt;timer(go_>0?go_:null);r.step(dt,false);return}clock+=dt;if(!horse&&vs.k!==(boat?3:1)&&!busy)form(boat?3:1);r.step(dt);
   for(const o of rv){o.d=Math.min(L_-1,o.d+o.sp*dt*(.85+.3*Math.sin(clock*.7+o.sp)));const c=at(o.d),x=c.x-c.dz*o.off,z=c.z+c.dx*o.off;const y=gy(x,z),f=Math.atan2(c.dx,c.dz);if(horse){const h=clock*14+o.off;drawRide(o.off>0?'camel':'donkey',x,y,z,f,h,1);crowd.raw('hero',V(x,y+RK[o.off>0?'camel':'donkey'].y+Math.abs(Math.sin(h))*.12,z),f,{sit:1},{ph:h,ph0:0,amp:.5,sp:18,vy:0,t:U.uT.value,ch:0},HL[o.off>0?'barak':'zinuk'],1.04)}else{o.c.g.position.set(x,y+.8,z);o.c.g.rotation.set(0,f,0)}}
   const g=gates[i];if(r.s>=g.d){const right=g.opts[r.lane]===g.q.w.h;if(right){arGood(g.q,p.x,p.y+3,p.z)}else arBad(g.q,p.x,p.y+3,p.z);const note=r.mark(right)?'רוח גבית! זוזים כפולים':right?'✓ נכון':`${qt(g.q.w.a)} = ${g.q.w.h}`;i++;if(i===N){const place=1+rv.filter(o=>o.d>r.s).length;return arCard(AR.hits>=Math.ceil(N*.6),`עניתם נכון על ${AR.hits} מתוך ${N}.${boat?'':` סיימתם במקום ${place} מתוך 3.`}`,10+AR.hits*5+r.gold*5+(boat||place>1?0:30))}show();arMsg(note,right)}}}};
ARGAME.boat=()=>{const[x,z,rad]=findLake(),rr=rad*.66,pts=[...Array(91)].map((_,k)=>[x+Math.sin(k/90*5.9)*rr,z+Math.cos(k/90*5.9)*rr]);return gateRun(pts,6,true)};
ARGAME.race=()=>{const t=findTrack(),N=Math.min(8,Math.max(4,Math.floor(t.length/14)));return gateRun(t.slice(0,Math.min(t.length,N*30)),N,false)};
/* 8. boost league: push the great ball into the goal with the right word. the camera always faces the goals */
ARGAME.boost=()=>{const[cx,cz]=findFlat(34,L.D.mah[0],L.D.mah[1]+260),Y=gy(cx,cz),W=30,D=34,N=5,qs=arQ(N);let i=0,tm=150,b={x:cx,z:cz,vx:0,vz:0},cool=0,fast=false,camx=cx;const cv_=V(),want_=V();
 arToon(A=>{for(const s of[-1,1]){A(bx(1,1.6,D*2,.2),M(cx+s*(W+.5),Y+.8,cz),s>0?'#ff8a2a':'#2fb0b8')}A(bx(W*2,1.6,1,.2),M(cx,Y+.8,cz+D+.5),'#e8c67a');for(const x of[-W,-W/3,W/3,W])A(bx(1,9,1,.2),M(cx+x,Y+4.5,cz-D),'#fff6de')});
 [-1,0,1].forEach((k,n)=>{const g=arMesh(new T.BoxGeometry(W*2/3-1.4,1.1,.6),LANE[n],1.2);g.position.set(cx+k*W*2/3,Y+9,cz-D);const fl=arMesh(new T.PlaneGeometry(W*2/3-2,7),LANE[n],.9);fl.rotation.x=-Math.PI/2;fl.position.set(cx+k*W*2/3,Y+.12,cz-D+4)});
 const ring=arMesh(new T.RingGeometry(8,8.7,40),'#fff6c4');ring.rotation.x=-Math.PI/2;ring.position.set(cx,Y+.15,cz);
 const goals=[-1,0,1].map(k=>({x:cx+k*W*2/3}));
 const ball=new T.Group(),core_=new T.Mesh(new T.IcosahedronGeometry(2.4,1),mb('#fff6de')),wire=new T.LineSegments(new T.EdgesGeometry(core_.geometry),new T.LineBasicMaterial({color:'#7d4bd0'}));core_.add(wire);ball.add(core_);AR.g.add(ball);
 const goalie=arMesh(new T.SphereGeometry(2.2,14,10),'#5a3aa0');
 const show=()=>{const q=qs[i];goals.forEach((g,k)=>g.t=q.opts[k]);arBan(q.w.a,q.opts,`${i+1}/${N}`);b={x:cx,z:cz,vx:0,vz:0}};
 arTeleport(cx,cz+D-12,Y+.4);st.f=Math.PI;cam.yaw=0;form(1);show();$('tj').textContent='בוסט';
 return{sol:()=>{const g=goals.find(g=>g.t===qs[i].w.h);b={x:g.x,z:cz-D+.5,vx:0,vz:-1};return null},boost:true,lock:true,pick:()=>{},input(){const ix=(K('ArrowRight')?1:0)-(K('ArrowLeft')?1:0)+ax,iz=(K('ArrowUp')?1:0)-(K('ArrowDown')?1:0)+ay,l=Math.hypot(ix,iz);fast=jh||pwH||K('Shift');const top=fast?32:20;want_.set(l>.15?ix/Math.max(1,l)*top:0,0,l>.15?-iz/Math.max(1,l)*top:0)},
  view(){const c=R.cam,z=Math.max(p.z,b.z);camx+=(((p.x+b.x)/2-cx)*.8+cx-camx)*.08;const W_=c.aspect<1?1.6:1;c.position.set(camx,Y+11*W_,z+17*W_);c.lookAt(camx,Y+1,z-14)},
  up(dt){tm-=dt;timer(tm);if(tm<0)return arCard(AR.hits>=3,`הבקעתם ${AR.hits} שערים נכונים.`,10+AR.hits*8);if(vs.k!==1&&!busy)form(1);
   cv_.lerp(want_,Math.min(1,dt*5));p.x+=cv_.x*dt;p.z+=cv_.z*dt;p.y=Y+.1;v.copy(cv_);if(cv_.lengthSq()>4){const f=Math.atan2(cv_.x,cv_.z);st.f+=angd(st.f,f)*Math.min(1,dt*9)}vs.vf=cv_.length();vs.st=0;
   const px=clamp(p.x,cx-W+1.6,cx+W-1.6),pz=clamp(p.z,cz-D+1.6,cz+D-1.6);if(px!==p.x){p.x=px;cv_.x=0}if(pz!==p.z){p.z=pz;cv_.z=0}
   const dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz)||1;cool-=dt;if(d<4){const nx=dx/d,nz=dz/d,rel=Math.max(0,(cv_.x-b.vx)*nx+(cv_.z-b.vz)*nz);b.x=p.x+nx*4;b.z=p.z+nz*4;b.vx+=nx*(rel*1.15+3);b.vz+=nz*(rel*1.15+3);if(cool<0&&rel>6){cool=.3;snd.ball();emit(b.x-nx*2.4,Y+2,b.z-nz*2.4,'#fff6c4',20,5,2,.4,.4)}}
   const drag=Math.exp(-dt*.8);b.vx*=drag;b.vz*=drag;b.x+=b.vx*dt;b.z+=b.vz*dt;if(Math.abs(b.x-cx)>W-2.4){b.x=cx+Math.sign(b.x-cx)*(W-2.4);b.vx*=-.75}if(b.z>cz+D-2.4){b.z=cz+D-2.4;b.vz*=-.75}
   const gx=cx+Math.sin(U.uT.value*.7)*(W-6),gz=cz-D+6;goalie.position.set(gx,Y+2.2,gz);const ex=b.x-gx,ez=b.z-gz,e=Math.hypot(ex,ez);if(e<4.6&&e>0){b.x=gx+ex/e*4.6;b.z=gz+ez/e*4.6;b.vx=ex/e*14;b.vz=Math.abs(ez/e*14)}
   ball.position.set(b.x,Y+2.4,b.z);core_.rotation.x+=b.vz*dt/2.4;core_.rotation.z-=b.vx*dt/2.4;const near_=goals.reduce((a,g)=>Math.abs(g.x-b.x)<Math.abs(a.x-b.x)?g:a);arSel(goals.indexOf(near_));
   if(b.z<cz-D+1){const q=qs[i];if(near_.t===q.w.h){arGood(q,b.x,Y+3,b.z);tm+=15;cam.sh=.4;i++;if(i===N)return arCard(true,`הבקעתם ${N} שערים נכונים.`,20+N*8-Math.min(20,AR.miss*4));show();arMsg('שער!',true)}else{arBad(q,b.x,Y+3,b.z);arMsg(`${qt(q.w.a)} = ${q.w.h}`,false);b={x:cx,z:cz,vx:0,vz:0}}}}}};
/* 3. trick shot */
ARGAME.hoops=()=>{const r=aimSetup('tib',24,'זריקה'),N=6,qs=arQ(N);let i=0,balls=12,wait=0;
 const hs=[-1,0,1].map(k=>{const h=new T.Group(),m=(g,c,y,rx)=>{const o=new T.Mesh(g,mb(c));o.position.y=y;if(rx)o.rotation.x=rx;h.add(o);return o};m(new T.CylinderGeometry(.18,.24,3.6,8),'#8a5a33',1.8);m(new T.CylinderGeometry(1.7,1.15,1.6,18,1,true),'#e8913f',4.3).material.side=T.DoubleSide;m(new T.TorusGeometry(1.7,.18,8,30),'#c8322c',5.1,Math.PI/2);AR.g.add(h);return{h,k,l:null}});
 const place=()=>hs.forEach(o=>{const sway=i>2?Math.sin(AR.t*1.1+o.k*2)*1.3:0,[x,z]=arAt(r.x,r.z,r.a,15,o.k*5.4+sway);o.h.position.set(x,gy(x,z),z);if(o.l)o.l.position.set(x,gy(x,z)+7.6,z)});
 const show=()=>{const q=qs[i];hs.forEach((o,k)=>{if(o.l){AR.g.remove(o.l);o.l.material.map.dispose()}o.t=q.opts[k];o.l=arLab(o.t,{s:1.7})});arAsk(q,i,N,`קלעו לסל הנכון · כדורים: ${balls}`)};show();
 const th=thrower(r,'#ff8a2a',.5,(q,o,vv,f)=>{for(const h of hs){const y=h.h.position.y+5.1;if(o.y>y&&q.y<=y&&Math.hypot(q.x-h.h.position.x,q.z-h.h.position.z)<1.75){const Q=qs[i];if(h.t===Q.w.h){arGood(Q,q.x,y,q.z);i++;wait=.6}else arBad(Q,q.x,y,q.z);return true}}});
 return{sol:()=>{const h=hs.find(h=>h.t===qs[i].w.h);return[h.h.position.x,h.h.position.y+5.1,h.h.position.z]},lock:true,view:aimView(r),input(dt){aimInput(r,dt);if(!th.busy&&balls>0&&i<N&&wait<=0){th.input(dt)}},up(dt){place();const was=th.busy;th.up(dt);if(was&&!th.busy){balls--;if(i>=N)return arCard(true,`קלעתם ${N} סלים נכונים.`,15+balls*3+N*4);if(balls<=0)return arCard(false,`נגמרו הכדורים. קלעתם ${i} מתוך ${N}.`,0);show()}if(wait>0){wait-=dt;if(wait<=0&&i<N)show()}}}};
/* 4. sniper */
ARGAME.sniper=()=>{const r=aimSetup('tzi',34,'ירי'),N=8,qs=arQ(N);let i=0,tm=70,cool=0,was=false,tap=null;$('aim').hidden=false;R.cam.fov=46;R.cam.updateProjectionMatrix();
 const ts=[-1,0,1].map(k=>{const h=new T.Group();[[2,'#fff6dc'],[1.45,'#e0483a'],[.95,'#fff6dc'],[.45,'#e0483a']].forEach(([rr,c],n)=>{const m=new T.Mesh(new T.CircleGeometry(rr,32),mb(c));m.position.z=n*.03;m.material.side=T.DoubleSide;h.add(m)});AR.g.add(h);const post=arMesh(new T.CylinderGeometry(.14,.14,1,8),'#8a5a33');return{h,post,k,l:null}});
 const place=()=>ts.forEach(o=>{const d=20+(o.k?0:5)+Math.min(8,i*1.2),sway=i>1?Math.sin(AR.t*(.7+i*.08)+o.k*2.1)*Math.min(3.4,i*.6):0,[x,z]=arAt(r.x,r.z,r.a,d,o.k*7+sway),y=r.y+6+(o.k?0:3);o.h.position.set(x,y,z);o.h.rotation.y=r.a;o.post.position.set(x,(r.y+y)/2,z);o.post.scale.y=y-r.y;if(o.l)o.l.position.set(x,y+3.4,z)});
 const show=()=>{const q=qs[i];ts.forEach((o,k)=>{if(o.l){AR.g.remove(o.l);o.l.material.map.dispose()}o.t=q.opts[k];o.l=arLab(o.t,{s:2.2})});arAsk(q,i,N,'כוונו את הכוונת אל המטרה הנכונה')};show();
 const beam=arMesh(new T.CylinderGeometry(.09,.09,1,6),'#ffe27a',2.4);beam.visible=false;let bt=0;const RC=new T.Raycaster();
 const shoot=ndc=>{if(cool>0||i>=N)return;cool=.55;RC.setFromCamera(ndc||{x:0,y:0},R.cam);const hit=ts.map(o=>({o,d:RC.ray.distanceToPoint(o.h.position)})).sort((a,b)=>a.d-b.d)[0],end=hit.d<2.3?hit.o.h.position.clone():RC.ray.at(45,V());const a=V(p.x,p.y+1.8,p.z);beam.position.copy(a).add(end).multiplyScalar(.5);beam.scale.set(1,a.distanceTo(end),1);beam.quaternion.setFromUnitVectors(V(0,1,0),end.clone().sub(a).normalize());beam.visible=true;bt=.14;snd.n(900,.14,'square',.08,0,200);
  if(hit.d<2.3){const q=qs[i];if(hit.o.t===q.w.h){arGood(q,end.x,end.y,end.z);tm+=4;i++;if(i<N)show()}else{arBad(q,end.x,end.y,end.z);tm-=6}}};
 return{sol:()=>ts.find(o=>o.t===qs[i].w.h).h.position.toArray(),lock:true,view:aimView(r,6,3.4,1.6),tap:n=>{tap=n},input(dt){aimInput(r,dt);const h=jh||pwH||jp||pwP||K('Enter');if(h&&!was)shoot();was=jh||pwH||K('Enter')},up(dt){place();if(tap){shoot(tap);tap=null}cool-=dt;bt-=dt;if(bt<=0)beam.visible=false;tm-=dt;timer(tm);if(i>=N)return arCard(true,`פגעתם ב־${N} מטרות נכונות, עם ${AR.miss} החטאות.`,20+N*4-Math.min(20,AR.miss*4));if(tm<0)return arCard(false,`הזמן נגמר. פגעתם ב־${i} מתוך ${N}.`,0)}}};
/* 5. the sling: knock down the right tower */
ARGAME.sling=()=>{const r=aimSetup('pum',28,'קלע'),N=5,qs=arQ(N);let i=0,stones=10,wait=0,boxes=[],labs=[];
 const clearT=()=>{boxes.forEach(b=>{AR.g.remove(b.m);b.m.geometry.dispose()});labs.forEach(l=>{AR.g.remove(l);l.material.map.dispose()});boxes=[];labs=[]};
 const show=()=>{clearT();const q=qs[i];q.opts.forEach((t,n)=>{const d=17+Math.min(7,i*1.5),o=(n-1)*7.5;for(let row=0;row<4;row++)for(let c=0;c<(row<3?2:1);c++){const[x,z]=arAt(r.x,r.z,r.a,d,o+(row<3?(c-.5)*2.05:0)),m=solidMesh(A=>{A(bx(1.9,1.55,1.9,.12),M(),row%2?'#d9a35c':'#c98a45');A(bx(1.96,.22,1.96,.05),M(0,0,0),'#7a4a28')});m.position.set(x,r.y+.8+row*1.58,z);m.rotation.y=r.a;AR.g.add(m);boxes.push({m,t,v:null,w:0})}const[x,z]=arAt(r.x,r.z,r.a,d,o),l=arLab(t,{s:2});l.position.set(x,r.y+8.4,z);labs.push(l)});arAsk(q,i,N,`הפילו את המגדל הנכון · אבנים: ${stones}`)};show();
 const th=thrower(r,'#8d8598',.55,(q)=>{if(wait>0)return true;const hit=boxes.find(b=>!b.v&&b.m.position.distanceTo(q)<1.7);if(!hit)return false;const f=arFwd(cam.yaw);boxes.filter(b=>b.t===hit.t).forEach(b=>{b.v=V(f[0]*rnd(5,13)+rnd(-3,3),rnd(3,11),f[1]*rnd(5,13)+rnd(-3,3));b.w=rnd(-6,6)});cam.sh=.35;snd.n(90,.4,'sawtooth',.14,0,60);const Q=qs[i];if(hit.t===Q.w.h){arGood(Q,q.x,q.y,q.z);i++;wait=1.3}else{arBad(Q,q.x,q.y,q.z);wait=-1}return true});
 return{sol:()=>{const b=boxes.filter(b=>b.t===qs[i].w.h),m=b[2].m.position;return[m.x,m.y,m.z]},lock:true,view:aimView(r),input(dt){aimInput(r,dt);if(!th.busy&&stones>0&&i<N&&wait<=0)th.input(dt)},up(dt){for(const b of boxes)if(b.v){b.v.y-=22*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=b.w*dt;b.m.rotation.z+=b.w*.6*dt;const g=r.y+.8;if(b.m.position.y<g){b.m.position.y=g;b.v.y*=-.3;b.v.x*=.7;b.v.z*=.7;b.w*=.6}}
   const was=th.busy;th.up(dt);if(was&&!th.busy){stones--;if(i<N&&stones<=0)return arCard(false,`נגמרו האבנים. הפלתם ${i} מתוך ${N}.`,0);if(wait<=0&&i<N)arAsk(qs[i],i,N,`הפילו את המגדל הנכון · אבנים: ${stones}`)}if(wait>0){wait-=dt;if(wait<=0){if(i>=N)return arCard(true,`הפלתם ${N} מגדלים נכונים.`,15+stones*3+N*5);show()}}}}};
/* 6. champions: climb the right pillar */
ARGAME.pillars=()=>{const[cx,cz]=findFlat(17,L.D.neh[0],L.D.neh[1]+200),Y=gy(cx,cz),N=8,qs=arQ(N);let i=0,tm=14,life=3,wait=0;
 const ps=[-1,0,1].map(k=>{const x=cx+k*8.4,z=cz-4,m=solidMesh(A=>{A(new T.CylinderGeometry(2.4,2.8,3,8),M(0,1.5,0),['#b58cff','#ffcb45','#4dffa6'][k+1]);A(new T.CylinderGeometry(2.6,2.6,.45,8),M(0,3.1,0),'#fff6dc')});m.position.set(x,Y,z);AR.g.add(m);return{x,z,m,b:solid(x,z,3.8,3.8,0,Y,Y+3.3),down:0,l:null}});
 const show=()=>{const q=qs[i];tm=Math.max(8,15-i);ps.forEach((o,k)=>{if(o.l){AR.g.remove(o.l);o.l.material.map.dispose()}o.t=q.opts[k];o.l=arLab(o.t,{s:2.2});o.l.position.set(o.x,Y+5.1,o.z);o.down=0;o.b.y1=Y+3.3;o.m.position.y=Y});arAsk(q,i,N,`עלו על העמוד הנכון · לבבות: ${'♥'.repeat(life)}`)};
 arTeleport(cx,cz+13,Y+.3);st.f=Math.PI;cam.yaw=0;cam.pitch=-.25;show();
 return{sol:()=>{const o=ps.find(o=>o.t===qs[i].w.h);return[o.x,Y+3.4,o.z]},end(){ps.forEach(o=>unsolid(o.b))},up(dt){if(wait>0){wait-=dt;for(const o of ps)if(o.t!==qs[i].w.h){o.down=Math.min(1,o.down+dt*2.4);o.m.position.y=Y-o.down*3.4;o.b.y1=Y+3.3-o.down*3.4;o.l.visible=o.down<.3}if(wait<=0){i++;if(i>=N)return arCard(true,`עמדתם ב־${N} שאלות.`,20+life*8+N*3);arTeleport(cx,cz+13,Y+.3);show()}return}
   tm-=dt;timer(tm);const on=st.gr&&p.y>Y+2.6&&ps.find(o=>Math.hypot(p.x-o.x,p.z-o.z)<2.6);if(on||tm<0){const q=qs[i];if(on&&on.t===q.w.h){arGood(q,on.x,Y+5,on.z);wait=1.1}else{arBad(q,p.x,p.y+2,p.z);life--;if(life<=0)return arCard(false,`נגמרו הלבבות. עניתם על ${i} מתוך ${N}.`,0);arTeleport(cx,cz+13,Y+.3);show()}}}}};
/* 9. letters: collect the Aramaic word, letter by letter, in order */
ARGAME.letters=()=>{const[cx,cz]=findFlat(24,L.D.sur[0],L.D.sur[1]+170),N=4,pool=words(lvl()>2?2:1,40).filter(w=>w.a.replace(/[^א-ת]/g,'').length>=3).slice(0,N);let i=0,k=0,tm=110,os=[];
 const clearO=()=>{os.forEach(o=>{AR.g.remove(o.h);o.l.material.map.dispose()});os=[]};
 const head=()=>{const w=pool[i],a=w.a.replace(/[^א-ת]/g,'');obj(`<em>${w.h}</em><br>אספו את האותיות של המילה בארמית לפי הסדר<br><b class="big">${a.split('').map((c,n)=>n<k?c:'＿').join(' ')}</b> · ${i+1}/${N}`,AR.def.n)};
 const show=()=>{clearO();k=0;const a=pool[i].a.replace(/[^א-ת]/g,''),all=[...a,...sh([...'אבגדהוזחטיכלמנסעפצקרשת']).slice(0,3)];all.forEach((c,n)=>{let x,z,t=0;do{const an=rnd(0,6.28),d=rnd(5,22);x=cx+Math.sin(an)*d;z=cz+Math.cos(an)*d}while(os.some(o=>Math.hypot(x-o.x,z-o.z)<6)&&t++<30);const y=gy(x,z)+1.7+(n%3===2?2.6:0),h=new T.Group(),m=new T.Mesh(new T.OctahedronGeometry(.8),mb('#7d4bd0',1.2));m.material.transparent=true;m.material.opacity=.45;const l=lab(c,{s:2});l.position.y=2.1;h.add(m,l);h.position.set(x,y,z);AR.g.add(h);os.push({h,m,l,c,x,y,z})});head()};
 arTeleport(cx,cz,gy(cx,cz)+.3);show();let cool=0;
 return{sol:()=>{const a=pool[i].a.replace(/[^א-ת]/g,''),o=os.find(o=>o.h.visible&&o.c===a[k]);return[o.x,o.y-1,o.z]},up(dt){tm-=dt;timer(tm);cool-=dt;if(tm<0)return arCard(false,`הזמן נגמר. בניתם ${i} מילים מתוך ${N}.`,0);const a=pool[i].a.replace(/[^א-ת]/g,'');for(const o of os){o.m.rotation.y+=dt*1.6;if(!o.h.visible||Math.hypot(p.x-o.x,p.y+1-o.y,p.z-o.z)>2.1)continue;if(o.c===a[k]){o.h.visible=false;k++;snd.pick(k);emit(o.x,o.y,o.z,'#6affb0',22,4,1,.4,.5);head();if(k===a.length){learn(pool[i]);AR.hits++;tm+=12;toast(`<b>${pool[i].a}</b> = ${pool[i].h}`,'gold',2600);i++;if(i===N)return arCard(true,`בניתם ${N} מילים.`,25+N*6);show();return}}else if(cool<0){cool=1.2;snd.no();tm-=3;toast('זו לא האות הבאה','',1400)}}}}};
/* 10. pairs: turn two stones, find the Aramaic and its Hebrew */
ARGAME.memory=()=>{const[cx,cz]=findFlat(18,L.D.yav[0],L.D.yav[1]+190),Y=gy(cx,cz),N=6,ws=sh([...words(lvl()>2?2:1,N-2),...sh(TERMS).slice(0,2)]);let found=0,moves=0,tm=130,open_=[],wait=0;
 const cards=sh(ws.flatMap((w,n)=>[{n,t:w.a,am:1},{n,t:w.h}])).map((c,k)=>{const x=cx+(k%4-1.5)*7,z=cz+(Math.floor(k/4)-1)*7,y=gy(x,z),slab=arToon(A=>{A(bx(4,.5,4,.2),M(0,.25,0),'#7a54d8')});slab.position.set(x,y,z);const l=arLab(c.t,{s:1.7,bg:c.am?'#7c3b2c':'#2f6fd0'});l.position.set(x,y+3,z);l.visible=false;const q=arLab('?',{s:1.6});q.position.set(x,y+2,z);return{...c,x,z,y,slab,l,q,done:0,in:0}});
 arTeleport(cx,cz+14,gy(cx,cz+14)+.3);st.f=Math.PI;cam.yaw=0;cam.pitch=-.4;
 const head=()=>obj(`גלו זוגות: מילה בארמית והתרגום שלה<br><b>${found} / ${N}</b> · מהלכים: ${moves}`,AR.def.n);head();
 return{sol:()=>{const a=open_[0]||cards.find(c=>!c.done),b=open_.length?cards.find(c=>!c.done&&c!==a&&c.n===a.n):a;return[b.x,b.y,b.z]},up(dt){tm-=dt;timer(tm);if(tm<0)return arCard(false,`הזמן נגמר. מצאתם ${found} זוגות מתוך ${N}.`,0);if(wait>0){wait-=dt;if(wait<=0){open_.forEach(c=>{c.l.visible=false;c.q.visible=true});open_=[]}return}
   for(const c of cards){const on=Math.abs(p.x-c.x)<2&&Math.abs(p.z-c.z)<2&&p.y<c.y+2;if(on&&!c.in&&!c.done&&!open_.includes(c)){c.l.visible=true;c.q.visible=false;open_.push(c);snd.ui();if(open_.length===2){moves++;const[a,b]=open_;if(a.n===b.n&&!!a.am!==!!b.am){a.done=b.done=1;found++;learn(ws[a.n]);snd.pick(found);tm+=8;[a,b].forEach(o=>emit(o.x,o.y+2,o.z,'#6affb0',30,5,2,.5,.7));open_=[];if(found===N){head();c.in=on;return arCard(true,`מצאתם את כל הזוגות ב־${moves} מהלכים.`,30+Math.max(0,14-moves)*3)}}else{wait=1.5;snd.no()}head()}}c.in=on}}}};
/* 11. the new boss: the giant of forgetting */
ARGAME.golem=()=>{const[cx,cz]=findFlat(28,L.D.pum[0]+230,L.D.pum[1]),Y=gy(cx,cz),N=8;let qs=arQ(N+6),i=0,hp=N,life=5,qi=0,next_=3,orbs=[],rocks=[],hurt=0,anim=0;
 const g=new T.Group();g.position.set(cx,Y,cz-14);g.scale.setScalar(.78);AR.g.add(g);const part=(geo,c,x,y,z,sx=1,sy=1,sz=1)=>{const m=solidMesh(A=>A(geo,M(x,y,z,sx,sy,sz),c));g.add(m);return m};const D0=new T.DodecahedronGeometry(1,0);
 part(D0,'#4a2f8a',0,8,0,5,5.4,4);part(D0,'#5a3ab8',0,15,0,3,2.8,2.8);for(const s of[-1,1]){part(D0,'#3a2478',s*2.4,2.2,0,2.2,3,2.2);part(D0,'#6a48c8',s*6.4,10,0,2.4,2.4,2.4)}const arms=[-1,1].map(s=>part(D0,'#3a2478',s*7.4,5.6,0,2,3.4,2));
 const eyes=[-1,1].map(s=>{const m=new T.Mesh(new T.SphereGeometry(.55,10,8),mb('#8ff4ff',2.6));m.position.set(s*1.1,15.4,2.6);g.add(m);return m});
 const head=()=>{const q=qs[qi];obj(`<em>${qt(q.w.a)}</em><br>גשו אל אור התרגום הנכון · לבבות: <b>${'♥'.repeat(life)}</b>`,AR.def.n)};
 const spawn=()=>{orbs.forEach(o=>{AR.g.remove(o.h);o.l.material.map.dispose()});const q=qs[qi];orbs=q.opts.map((t,n)=>{const x=cx+(n-1)*12+rnd(-2,2),z=cz+rnd(-2,9),y=gy(x,z)+1.8,h=new T.Group(),b=new T.Mesh(new T.SphereGeometry(1.1,14,10),mb('#ffc24a',1.6)),l=lab(t,{s:1.8});l.position.y=2.6;h.add(b,l);h.position.set(x,y,z);AR.g.add(h);return{h,l,x,y,z,ok:t===q.w.h}});head()};
 arTeleport(cx,cz+16,gy(cx,cz+16)+.3);st.f=Math.PI;cam.yaw=0;cam.pitch=-.05;boss('גולם השכחה',1);spawn();
 const beam=arMesh(new T.CylinderGeometry(.6,.6,1,10),'#ffe27a',2.2);beam.visible=false;
 return{sol:()=>{const o=orbs.find(o=>o.ok);return[o.x,o.y-1,o.z]},up(dt){anim+=dt;hurt-=dt;g.position.y=Y+Math.sin(anim*1.6)*.3;g.rotation.y=Math.atan2(p.x-g.position.x,p.z-g.position.z);g.scale.setScalar(.78*(hurt>0?1-.08*Math.sin(hurt*40):1));arms.forEach((a,k)=>a.position.y=Math.sin(anim*2+k*3)*.7);if(hurt<=.6)beam.visible=false;
   next_-=dt;if(next_<0){next_=Math.max(1.1,2.8-(N-hp)*.22);const x=clamp(p.x+v.x*.6+rnd(-2,2),cx-24,cx+24),z=clamp(p.z+v.z*.6+rnd(-2,2),cz-10,cz+22),ring=arMesh(new T.RingGeometry(2.4,3.1,30),'#ff3d5a',1.6);ring.rotation.x=-Math.PI/2;ring.position.set(x,gy(x,z)+.2,z);const rock=arToon(A=>A(D0,M(0,0,0,1.8,1.8,1.8),'#5a3ab8'));rocks.push({x,z,y:gy(x,z),t:0,ring,rock,a:V(g.position.x,Y+17,g.position.z)});snd.n(70,.3,'sawtooth',.08,0,120)}
   for(const r of rocks){r.t+=dt/1.35;const u=Math.min(1,r.t);r.rock.position.set(mix(r.a.x,r.x,u),mix(r.a.y,r.y+1.4,u)+Math.sin(u*Math.PI)*9,mix(r.a.z,r.z,u));r.rock.rotation.x+=dt*5;if(r.t>=1){r.dead=1;cam.sh=.3;snd.land();emit(r.x,r.y+.5,r.z,'#c9a87a',26,6,3,.6,.6);shock(r.x,r.y,r.z,'#ff6a5a',7,.4);AR.g.remove(r.ring,r.rock);if(Math.hypot(p.x-r.x,p.z-r.z)<3.2&&p.y<r.y+3){life--;v.y=12;snd.no();head();if(life<=0)return arCard(false,'הגולם ניצח הפעם. זוזו מהעיגולים האדומים.',0)}}}rocks=rocks.filter(r=>!r.dead);
   for(const o of orbs){o.h.position.y=o.y+Math.sin(anim*3+o.x)*.3;if(Math.hypot(p.x-o.x,p.z-o.z)<2.2&&Math.abs(p.y+1-o.y)<3){const q=qs[qi];if(o.ok){arGood(q,o.x,o.y,o.z);hp--;hurt=1;const a=V(o.x,o.y,o.z),b=V(g.position.x,Y+10,g.position.z);beam.position.copy(a).add(b).multiplyScalar(.5);beam.scale.set(1,a.distanceTo(b),1);beam.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize());beam.visible=true;boss('גולם השכחה',hp/N);cam.sh=.4}else{arBad(q,o.x,o.y,o.z);next_=.1}qi=(qi+1)%qs.length;if(hp<=0){boss(null);emit(cx,Y+10,cz-14,'#ffe9b8',140,12,4,.8,1.4);return arCard(true,'גולם השכחה התפזר, והמילים חזרו.',60+life*8)}spawn();return}}}}};
/* 12. the study hall: read the move in the sugya, stand on the term that names it */
ARGAME.terms=()=>{const[cx,cz]=findFlat(17,L.D.tib[0]-190,L.D.tib[1]+60),Y=gy(cx,cz),N=8,qs=sh(TERMS).slice(0,N);let i=0,life=3,cool=0,show_=0;
 const st_=[-1,0,1].map(k=>{const x=cx+k*9,z=cz-5,y=gy(x,z),m=arToon(A=>{A(new T.CylinderGeometry(2.6,2.9,.5,10),M(0,.25,0),'#7a54d8');A(bx(.7,2.2,.7,.1),M(0,1.5,0),'#8a5a33');A(bx(3,.3,2,.08),M(0,2.75,0,1,1,1,.35),'#fff1cc');A(bx(.12,.34,2,.03),M(0,2.77,0,1,1,1,.35),'#c9502a')});m.position.set(x,y,z);return{x,y,z,l:null}});
 let opts=[];const show=()=>{const t=qs[i];opts=sh([t,...tOpts(t)]);st_.forEach((o,k)=>{if(o.l){AR.g.remove(o.l);o.l.material.map.dispose()}o.l=arLab(opts[k].a,{s:2.2});o.l.position.set(o.x,o.y+5.6,o.z)});obj(`${t.d}<br>גשו אל המושג המתאים <b>${i+1}/${N}</b> · ${'♥'.repeat(life)}`,AR.def.n)};
 arTeleport(cx,cz+11,gy(cx,cz+11)+.3);st.f=Math.PI;cam.yaw=0;cam.pitch=-.2;show();
 return{sol:()=>{const o=st_[opts.indexOf(qs[i])];return[o.x,o.y,o.z]},up(dt){cool-=dt;if(cool>0)return;for(let k=0;k<3;k++){const o=st_[k];if(Math.hypot(p.x-o.x,p.z-o.z)<3.3&&p.y<o.y+4){const t=qs[i];cool=1;if(opts[k]===t){arGood({w:t},o.x,o.y+4,o.z);toast(`<b>${t.a}</b> = ${t.h}`,'gold',2600);i++;if(i>=N)return arCard(true,`זיהיתם ${N} מושגים של הגמרא.`,30+life*10);arTeleport(cx,cz+11,gy(cx,cz+11)+.3);show()}else{arBad({w:t},o.x,o.y+4,o.z);life--;if(life<=0)return arCard(false,`נגמרו הלבבות. זיהיתם ${i} מתוך ${N}.`,0);arTeleport(cx,cz+11,gy(cx,cz+11)+.3);show()}return}}}}};
/* ---- the list, the stations in the world, the menu page ---- */
const ARD=[
 {id:'sky',ic:'🪽',n:'טבעות בשמיים',how:'הטיסה מובילה את עצמה, בוחרים ימינה או שמאלה',k:'neh',a:.3,c:'#4fd8ff',hero:0},
 {id:'boat',ic:'⛵',n:'שערים על המים',how:'הסירה שטה לבד, בוחרים את השער הנכון',k:'sur',a:.6,c:'#2fb0b8',hero:5},
 {id:'race',ic:'🏎️',n:'מרוץ המילים',how:'מרוץ מול שני יריבים, בוחרים ימין או שמאל',k:'neh',a:1.6,c:'#7d4bd0',hero:5},
 {id:'boost',ic:'🚀',n:'ליגת הבוסט',how:'דוחפים עם המכונית כדור ענק אל השער הנכון',k:'mah',a:.6,c:'#ff8a2a',hero:5},
 {id:'hoops',ic:'🧺',n:'טריק שוט',how:'מחזיקים "זריקה" ומשחררים לסל הנכון',k:'tib',a:1.2,c:'#e8913f'},
 {id:'sniper',ic:'🎯',n:'צלף הארמית',how:'מזיזים את הכוונת ויורים במטרה הנכונה',k:'tzi',a:1.2,c:'#e0483a'},
 {id:'sling',ic:'🏹',n:'הקלע',how:'מפילים את המגדל הנכון',k:'pum',a:1.2,c:'#ff7ac0'},
 {id:'pillars',ic:'🏆',n:'זירת האלופים',how:'קופצים על העמוד הנכון לפני שהשאר צוללים',k:'neh',a:-1.6,c:'#b58cff'},
 {id:'letters',ic:'🔤',n:'בונים מילה',how:'אוספים את אותיות המילה בארמית לפי הסדר',k:'sur',a:-1,c:'#9cbb3e'},
 {id:'memory',ic:'🧠',n:'אבני הזוגות',how:'דורכים על שתי אבנים ומוצאים זוג',k:'yav',a:.5,c:'#b867a0'},
 {id:'terms',ic:'📜',n:'היכל הסוגיה',how:'איזה מושג מתאים? פשיטא, ורמינהו, תא שמע ועוד',k:'tib',a:-1.8,c:'#c98a3a'},
 {id:'golem',ic:'👹',n:'בוס: גולם השכחה',how:'מתחמקים מהסלעים ופוגעים בו בתרגום הנכון',k:'pum',a:-1,c:'#ff3d5a',boss:1},
 {id:'frog',x:'frog',ic:'🐸',n:'בוס: אקרוקתא',how:'הצפרדע הענקית',k:'neh',a:3.6,c:'#38c25a',boss:'x'},
 {id:'def',x:'def',ic:'🛡️',n:'בוס: הגנה על העיר',how:'גלים של יצורי ערפל',k:'neh',a:-2.6,c:'#d9a13a',boss:'x'}];
function arInit(){window.__ar={L:ARL,go:arGo,stop:arStop,get A(){return AR}};ARD.forEach((d,n)=>{const[x,z]=spot(d.k);const y=gy(x,z),def={...d,xid:d.x,x,z,y};if(d.boss==='x')def.run=d.x;const g=new T.Group(),col=new T.Mesh(new T.CylinderGeometry(1.5,1.5,26,18,1,true),beamMat(d.c,.5));col.position.y=13;const ring=new T.Mesh(new T.TorusGeometry(1.9,.16,8,32),mb(d.c,1.6));ring.rotation.x=Math.PI/2;ring.position.y=.25;const ic=lab(d.ic,{s:2.4,bg:d.c,br:'#fff6dc'}),l=lab(d.n,{s:1.1});ic.position.y=5.4;l.position.y=3.5;g.add(col,ring,ic,l);g.position.set(x,y,z);sc.add(g);def.g=g;def.lb=l;ARL.push(def)});
 document.body.append(el('<div id="aim" hidden><i></i></div>'),el('<div id="arbar" hidden><i></i></div>'),el('<div id="arq" hidden></div>'));const b=el('<button id="arx" data-f hidden>יציאה מהמשחק</button>');b.onclick=()=>{if(!busy)arStop()};document.body.append(b);
 const cv=$('cv');let dn=null;cv.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY,performance.now()]});cv.addEventListener('pointerup',e=>{if(!AR||!AR.tap||!dn||mode!=='play')return;if(Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<9&&performance.now()-dn[2]<320){const r=cv.getBoundingClientRect();AR.tap({x:(e.clientX-r.left)/r.width*2-1,y:-((e.clientY-r.top)/r.height)*2+1})}dn=null})}
const arGo=(d,crew)=>{if(!crew&&!(AR&&mode==='play'&&AR.def.id===d.id)&&held())return;if(mode==='menu')close();if(AR)arStop(d.id==='battle'&&crewE().length>0);if(run&&run.m.id===d.run)return;if(d.id==='battle'&&brAsk(d))return;if(d.boss==='x'){startX(d.run);return}arStart(d)};
function arUp(dt){if(AR){AR.t+=dt;AR.up&&AR.up(dt);return}for(const d of ARL){const q=Math.hypot(p.x-d.x,p.z-d.z);d.g.visible=!(run&&run.s&&run.s.nolab);d.lb.visible=q<60;if(q<3.6&&Math.abs(p.y-d.y)<4&&!run?.s?.nolab)offer(q-1,'להתחיל: '+d.n,()=>arGo(d))}}
/* on the map: a tidy row of station icons above each city */
function arMap(pos,I){return ARL.map(s=>I(s.boss||s.big?'event':'arn',s.ic,s.x,s.z,s.n)).join('')}
function arenaTab(c){const row=(d,n)=>`<button data-f data-i="${n}" class="${(S.ar||[]).includes(d.id)?'ok':''}"><i style="background:${d.c}">${d.ic}</i><b>${d.n}</b><small>${d.how} · ${CITY[d.k].n}</small></button>`;
 c.innerHTML=`${AR?'<p><b>אתם באמצע משחק.</b> כדי לבחור משחק אחר: הגדרות, ואז סיים משימה.</p>':''}<div class="ls big">${ARL.map((d,n)=>d.big?row(d,n):'').join('')}</div><h3>משחקים בתוך העולם</h3><div class="ls">${ARL.map((d,n)=>d.boss||d.big?'':row(d,n)).join('')}</div><h3>קרבות בוס</h3><div class="ls">${ARL.map((d,n)=>d.boss?row(d,n):'').join('')}</div>`;c.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>arGo(ARL[+b.dataset.i]))}
