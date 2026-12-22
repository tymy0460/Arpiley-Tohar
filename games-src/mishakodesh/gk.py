import re,sys
D={}
def rd(g): return open(f'gsrc/{g}.html').read()
def ins(g,old,new,n=1):
    s=D.setdefault(g,rd(g)); c=s.count(old)
    assert c>=1 and (n==0 or c==n),(g,old[:60],c); D[g]=s.replace(old,new)
ALL='battle boost box champions nehardea ninja run slam sling sniper space trail trickshot'.split()
for g in ALL:
    s=rd(g)
    s,c=re.subn(r'<script>\s*/\* חיבור לעולם משחקודש.*?</script>','',s,flags=re.S); assert c==1,(g,c)
    s=s.replace('<head>','<head><script src="k.js"></script>',1) if '<head>' in s else re.sub(r'(<!doctype[^>]*>(\s*<html[^>]*>)?)',r'\1<script src="k.js"></script>',s,count=1,flags=re.I); assert 'src="k.js"' in s,g
    s=re.sub(r'<script>\s*/\* חיצים ואנטר בתפריטים \*/.*?</script>','',s,flags=re.S)
    D[g]=s
KP='(window.__K=window.__K||{})'
# --- battle: arrows walk and turn, Z fires at whoever is ahead, Enter opens/takes, X wall, C weapon
ins('battle','const playing=()=>G.mode===\'play\';','''const playing=()=>G.mode==='play';
const KK=%s;KK.play=()=>G.mode==='play'&&!(Q&&!Q.done);KK.root=()=>G.mode==='play'&&Q&&!Q.done&&$('qcard')||null;KK.tip='חיצים: הליכה וסיבוב · Z: ירי · רווח: קפיצה · Enter: תיבות · X: חומה · C: נשק';
const kFoe=()=>{const me=G.me;let b=null,bs=.62;for(const o of G.F){if(o===me||!o.alive||o.drop||(me.team!=null&&o.team===me.team&&G.net))continue;const dx=o.x-me.x,dz=o.z-me.z,l=Math.hypot(dx,dz);if(l>60)continue;const a=Math.abs(angD(Math.atan2(dx,dz),PI-yaw));if(a<bs&&los(eyeG,[o.x,o.y+1.15,o.z],me)){bs=a;b=o}}return b};'''%KP)
ins('battle',"if(e.code==='KeyE')interact();","if((e.code==='KeyE'||e.code==='Enter')&&!e.repeat)interact();else if(e.code==='KeyC'&&!e.repeat){me.cur=(me.cur+1)%3;me.rl=0}else if(e.code==='KeyX'&&!e.repeat)tryBuild();")
ins('battle',"if(MOVE.includes(e.code)){e.preventDefault();keys[e.code]=true}","if(MOVE.includes(e.code)||e.code==='KeyZ'){e.preventDefault();keys[e.code]=true}")
ins('battle',"let ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x","const kt=keys.KeyZ&&!me.drop?kFoe():null;{const tr=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0);yaw+=tr*dt*(me.drop?1.5:2.3);if(kt){const a=PI-Math.atan2(kt.x-me.x,kt.z-me.z);yaw+=angD(a,yaw)*(1-Math.exp(-dt*7))}if(tr||kt)pitch+=(.16-pitch)*(1-Math.exp(-dt*3))}\n  let ix=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x")
ins('battle',"firing=(mDown&&document","firing=!!keys.KeyZ||(mDown&&document")
ins('battle',"tryFire(me,aimPoint(eyeG))","tryFire(me,kt?[kt.x+(Math.random()-.5)*.5,kt.y+1.1+(Math.random()-.5)*.4,kt.z+(Math.random()-.5)*.5]:aimPoint(eyeG))")
# --- boost
ins('boost',"const boost=!!(k.ShiftLeft||","const boost=!!(k.KeyZ||k.ShiftLeft||")
ins('boost',"let state='menu',cd=0","%s.play=()=>state!=='menu'&&state!=='end'&&!paused;%s.tip='חיצים: נהיגה · Z: בוסט · רווח: קפיצה · X: דריפט';let state='menu',cd=0"%(KP,KP))
# --- champions: arrows walk, Z / Enter hits the one you face, Space super
ins('champions',"let state='menu',mode='aram'","%s.play=()=>state==='play';%s.tip='חיצים: תנועה וכיוון · Z או Enter: התקפה · רווח: מכת־על';const kHit=()=>{let b=null,bs=1e9;for(const e of E){if(e.dead)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d>P.h.range*1.15)continue;let a=Math.atan2(e.y-P.y,e.x-P.x)-P.ang;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(a>.75)continue;const s=d*(1+a*1.6);if(s<bs){bs=s;b=e}}fire(b?Math.atan2(b.y-P.y,b.x-P.x):P.ang)};\nlet state='menu',mode='aram'"%(KP,KP))
ins('champions',"if(state==='play'){if(e.code==='Space')","if(/^Arrow|^KeyZ$|^Enter$/.test(e.code)){mouse.on=false;if(state==='play')e.preventDefault()}if(state==='play'){if((e.code==='KeyZ'||e.code==='Enter')&&!e.repeat)kHit();if(e.code==='Space')")
# --- nehardea
ins('nehardea',"let firing = false, wantJump","%s.play=()=>mode==='play';%s.root=()=>mode==='quiz'?document.getElementById('quiz'):null;%s.tip='חיצים: הליכה וסיבוב · Z: ירי · רווח: קפיצה · Enter: תיבות · X: טעינה · C: נשק';let firing = false, wantJump"%(KP,KP,KP))
ins('nehardea',"if(e.code === 'KeyE') wantUse = true;","if(e.code === 'KeyE' || e.code === 'Enter') wantUse = true; if(/^Arrow/.test(e.code)) e.preventDefault(); if(e.code === 'KeyZ') firing = true; if(e.code === 'KeyX') startReload(); if(e.code === 'KeyC' && !e.repeat) cycleSlot(1);")
ins('nehardea',"if(e.code === 'KeyF') firing = false; });","if(e.code === 'KeyF' || e.code === 'KeyZ') firing = false; });")
ins('nehardea',"if(keys.KeyD || keys.ArrowRight) si += 1; if(keys.KeyA || keys.ArrowLeft) si -= 1;","if(keys.KeyD) si += 1; if(keys.KeyA) si -= 1;\n  const kTurn = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0); yaw += kTurn*dt*2.3; let kT = null; if(keys.KeyZ){ let bs = .5; for(const e of ENEMIES){ if(!e.alive) continue; const ex = e.pos.x-P.pos.x, ez = e.pos.z-P.pos.z, l = Math.hypot(ex,ez); if(l > 60) continue; let a = Math.atan2(-ex,-ez)-yaw; a = Math.atan2(Math.sin(a),Math.cos(a)); if(Math.abs(a) < bs){ bs = Math.abs(a); kT = e; kT.__a = a; } } if(kT) yaw += kT.__a*(1-Math.exp(-dt*7)); }\n  if(kTurn || kT) pitch += (-.06-pitch)*(1-Math.exp(-dt*3));")
ins('nehardea',"if(solidAt(_v1.x,_v1.z,_v1.y)){ aimPt.copy(_v1); break; } }\n  heroPose();\n  if(firing) fire();","if(solidAt(_v1.x,_v1.z,_v1.y)){ aimPt.copy(_v1); break; } }\n  if(kT) aimPt.set(kT.pos.x, kT.pos.y+1.35, kT.pos.z);\n  heroPose();\n  if(firing) fire();")
# --- ninja: arrows choose a fruit, Enter or Z cuts it
ins('ninja',"const swipe={correct:0};","""const swipe={correct:0};
{const KK=%s;KK.play=()=>G.state==='play';KK.tip='חיצים: בוחרים פרי · Enter או Z: חותכים';let sel=null,kon=0;
const LS=()=>G.orbs.filter(o=>o.alive&&!o.fade&&(o.boss||o.g.position.y>-halfH*.98)).map(o=>{const c=toScreen(o.g.position);return{x:c.x,y:c.y,o}});
addEventListener('keydown',e=>{if(G.state!=='play')return;const L=LS();if(/^Arrow/.test(e.key)){kon=1;e.preventDefault();const n=KK.near(L,sel,e.key);if(n)sel=n}else if((e.key==='Enter'||e.code==='KeyZ')&&(!e.repeat)){kon=1;e.preventDefault();audio();if(!L.some(q=>q.o===sel))sel=KK.near(L,null);const q=L.find(q=>q.o===sel);if(!q)return;swipe.correct=0;const a=Math.random()*.8-.4+(Math.random()<.5?0:Math.PI),d=170,dx=Math.cos(a)*d,dy=Math.sin(a)*d,t=performance.now();trail.length=0;for(let i=0;i<=8;i++)trail.push({x:q.x-dx+dx*2*i/8,y:q.y-dy+dy*2*i/8,t:t+i*6});
 /* only the chosen fruit is cut, never a neighbour */const all=G.orbs;const keep=all.filter(o=>o!==sel);keep.forEach(o=>{o.__k=o.fade;o.fade=true});window.onSlash(q.x-10,q.y-10,q.x+10,q.y+10);keep.forEach(o=>{if(G.orbs.includes(o)&&o.__k===false)o.fade=false;o.__k=undefined});if(window.onSwipeEnd)window.onSwipeEnd()}});
addEventListener('pointerdown',()=>{kon=0});(function t(){requestAnimationFrame(t);if(!kon||G.state!=='play'){KK.ring();return}const L=LS();let q=L.find(q=>q.o===sel);if(!q){sel=KK.near(L,null);q=L.find(q=>q.o===sel)}if(!q){KK.ring();return}const r=toScreen(q.o.g.position.clone().add(new THREE.Vector3(q.o.r,0,0))).x-q.x;KK.ring(q.x,q.y,Math.max(34,r*1.12))})()}"""%KP)
# --- run
ins('box','</style>','#bStart{position:sticky;bottom:6px;z-index:3}</style>',0)
ins('run','.screen.on{display:block}','.screen.on{display:block}\n#goMap,#lGo,#eNext{position:sticky;bottom:8px;z-index:3}@media(max-height:480px){#art{max-height:84px;width:auto}}')
ins('run',"function pause(){if(mode!=='run')return;","%s.play=()=>mode==='run';%s.tip='ימין ושמאל: מסלול · למעלה: קפיצה · למטה: החלקה';function pause(){if(mode!=='run')return;"%(KP,KP))
# --- slam: arrows choose a ball, Enter dunks it, hold Up while pressing for a high throw
ins('slam',"const up=e=>{const o=ptrs.get(e.pointerId);if(o)release(o);};","""const up=e=>{const o=ptrs.get(e.pointerId);if(o)release(o);};
{const KK=%s;KK.play=()=>G.state==='play'&&!G.paused;KK.tip='חיצים: בוחרים כדור · Enter או Z: מטביעים · רווח: זריקה מרחוק';let sel=null,kon=0,job=null;
const LS=()=>G.balls.filter(b=>b.state==='live'&&(b.held===null||b.held==='kb')&&b.x>0&&b.x<W&&b.y>0&&b.y<H).map(b=>({x:b.x*K,y:b.y*K,o:b}));
addEventListener('keydown',e=>{if(!KK.play())return;const L=LS();if(/^Arrow/.test(e.key)){kon=1;e.preventDefault();if(job)return;const n=KK.near(L,sel,e.key);if(n)sel=n}else if(/^(Enter|KeyZ|Space|NumpadEnter)$/.test(e.code)&&!e.repeat){kon=1;e.preventDefault();Snd.init();if(job)return;if(!L.some(q=>q.o===sel))sel=KK.near(L,null);if(!sel)return;const b=sel,n=performance.now(),o={id:'kb',x:b.x,y:b.y,t0:n,hist:[[b.x,b.y,n]],ball:null,dist:0,turn:0,lastDir:null,hang:false,hangT:0,hangPts:0};ptrs.set('kb',o);grab(b,o);if(e.code==='Space'){b.held=null;o.ball=null;ptrs.delete('kb');const g=b.g||1800,top=Math.min(b.y,hy)-190,vy=-Math.sqrt(2*g*Math.max(60,b.y-top)),T=-vy/g+Math.sqrt(2*Math.max(20,hy-top)/g);b.vy=vy;b.vx=(rimCX()-b.x)/T;b.relFresh=true;b.minY=b.y}else job={o,b,t:0,x:b.x,y:b.y}}});
addEventListener('pointerdown',()=>{kon=0});let l=performance.now();(function t(n){requestAnimationFrame(t);const dt=Math.min(.05,((n||l)-l)/1000);l=n||l;
 if(job){job.t+=dt/.55;const{o,b}=job;if(b.state!=='live'||b.held!=='kb'||job.t>1.7||!KK.play()){if(ptrs.has('kb'))release(o);job=null}else{const u=Math.min(1,job.t),q=u*u*(3-2*u),tx=rimCX(),ty=hy-b.r-70;o.x=job.x+(tx-job.x)*q;o.y=job.t<1?job.y+(ty-job.y)*q-Math.sin(q*Math.PI)*90:ty+(job.t-1)/.35*(b.r+190);o.hist.push([o.x,o.y,performance.now()])}}
 if(!kon||!KK.play()){KK.ring();return}const L=LS();let q=L.find(q=>q.o===sel);if(!q){sel=KK.near(L,null);q=L.find(q=>q.o===sel)}q?KK.ring(q.x,q.y,q.o.r*K*1.18):KK.ring()})()}"""%KP)
# --- sling: arrows pull, Enter lets go, Enter again in the air = the shot's power
ins('sling',"addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();ability()}});","""{const KK=%s;KK.play=()=>(state==='aim'||state==='flying')&&!tutOpen&&![...document.querySelectorAll('.ov')].some(o=>o.classList.contains('show')&&o.offsetWidth);KK.esc=()=>tutOpen;KK.tip='למעלה ולמטה: כיוון · ימין ושמאל: כוח · Enter: שיגור, ושוב Enter באוויר: כוח מיוחד';let A=.62,F=.72,on=0,l=performance.now();
const put=()=>{moveDrag({x:ANCH.x-Math.cos(A)*MAXPULL*F,y:ANCH.y+Math.sin(A)*MAXPULL*F})};
addEventListener('keydown',e=>{if(!KK.play()||state!=='aim'){if((e.code==='Space'||e.code==='Enter'||e.code==='KeyZ')&&KK.play()&&!e.repeat){e.preventDefault();ability()}return}
 if(/^Arrow/.test(e.code)){e.preventDefault();ac();on=1;if(!drag){drag={x:ANCH.x,y:ANCH.y};put();snd('stretch')}}else if(/^(Enter|Space|KeyZ)$/.test(e.code)&&!e.repeat){e.preventDefault();ac();if(!drag){on=1;drag={x:ANCH.x,y:ANCH.y};put();snd('stretch');return}const p=drag;drag=null;on=0;launch(p.x,p.y)}});
cv.addEventListener('pointerdown',()=>{on=0});(function t(n){requestAnimationFrame(t);const dt=Math.min(.05,((n||l)-l)/1000);l=n||l;if(!on||!drag||state!=='aim')return;const h=KK.held;A=Math.max(-.25,Math.min(1.45,A+((h.ArrowUp?1:0)-(h.ArrowDown?1:0))*dt*.75));F=Math.max(.25,Math.min(1,F+((h.ArrowRight?1:0)-(h.ArrowLeft?1:0))*dt*.6));put()})()}"""%KP)
# --- sniper
ins('sniper',"let state='menu',idx=0","%s.play=()=>true;let state='menu',idx=0"%KP)
# --- space
ins('space',"function getAim(){\n  if(forcedAim)return forcedAim;","""{const KK=%s;KK.play=()=>state==='play'&&!paused}
function getAim(){
  if(forcedAim)return forcedAim;
  if(keys.KeyZ&&G){let b=null,bd=780;for(const e of G.enemies){const d=Math.hypot(e.x-G.p.x,e.y-G.p.y);if(d<bd){bd=d;b=e}}return{fire:true,ang:b?Math.atan2(b.y-G.p.y,b.x-G.p.x):G.p.ang}}
  if(keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight)mouse.seen=false;"""%KP)
ins('space',"'חיצים: תנועה · עכבר: כיוון וירי · רווח: האצה'","'חיצים: טיסה · Z: ירי · רווח: האצה'")
# --- trail: its own handler already covers the word box
ins('trail',"document.addEventListener('keydown',e=>{if(!G.modal)return;","%s.play=()=>!G.paused&&!$('fin').classList.contains('on')&&!$('fb').classList.contains('on');%s.tip='חיצים: רכיבה · Shift: דהירה · רווח: קפיצה · Enter או Z: פעולה';document.addEventListener('keydown',e=>{if(!G.modal)return;"%(KP,KP))
# --- trickshot
ins('trickshot',"cv.addEventListener('pointerup',release);","""{const KK=%s;KK.play=()=>(state==='aim'||state==='fly')&&!ov.classList.contains('show');KK.tip='למעלה ולמטה: כיוון · ימין ושמאל: כוח · Enter: זריקה';let A=1,F=.55,on=0,l=performance.now();
const put=()=>{const m=Math.min(W,H)*.36*F;drag.cx=drag.x-Math.cos(A)*m;drag.cy=drag.y+Math.sin(A)*m};
addEventListener('keydown',e=>{if(!KK.play()||state!=='aim')return;const a=/^Arrow/.test(e.code),g=/^(Enter|Space|KeyZ)$/.test(e.code)&&!e.repeat;if(!a&&!g)return;e.preventDefault();audio();if(!drag){on=1;drag={x:innerWidth/2,y:innerHeight/2,cx:0,cy:0};put();$('#hint').classList.add('hide');hintShown=true;guy.pose='aim'}else if(g){on=0;release()}});
cv.addEventListener('pointerdown',()=>{on=0},true);(function t(n){requestAnimationFrame(t);const dt=Math.min(.05,((n||l)-l)/1000);l=n||l;if(!on||!drag||state!=='aim')return;const h=KK.held;A=Math.max(.1,Math.min(3.0,A+((h.ArrowUp?1:0)-(h.ArrowDown?1:0))*dt*.7));F=Math.max(.12,Math.min(1,F+((h.ArrowRight?1:0)-(h.ArrowLeft?1:0))*dt*.5));put()})()}
cv.addEventListener('pointerup',release);"""%KP)
# --- box: arrows jump between the things that can be touched, Enter touches; dials turn with up/down
ins('box',"function U_(i){if(!i)return;","""{const KK=%s;KK.play=()=>B.running&&!Dt("#modal").className&&!Dt("#end").classList.contains("on");KK.tip='חיצים: בוחרים חלק בתיבה · Enter: נוגעים · Backspace או X: אחורה · H: רמז';KK.esc=()=>!!Dt("#modal").className;let sel=null,kon=0,lt=0,LL=[];
const hot=()=>{const out=[],R=Ei.getBoundingClientRect(),v=new Je,seen=new Set;for(const g of fc){const st=[g];while(st.length){const n=st.pop();if(!n.visible)continue;if(n.userData.click&&!seen.has(n)){seen.add(n);n.getWorldPosition(v);const pts=[v.clone()];n.traverse(m=>{if(m.geometry&&pts.length<6){m.geometry.boundingSphere||m.geometry.computeBoundingSphere();pts.push(m.localToWorld(m.geometry.boundingSphere.center.clone()))}});for(const p of pts){const q=p.project(xn);if(q.z>1||Math.abs(q.x)>.97||Math.abs(q.y)>.95)continue;const x=R.left+(q.x+1)/2*R.width,y=R.top+(1-q.y)/2*R.height;if(zu({clientX:x,clientY:y})===n){out.push({x,y,o:n});break}}}for(const c of n.children)st.push(c)}}return out};
const bar=()=>[...document.querySelectorAll('.slot')].filter(b=>b.offsetWidth);
addEventListener('keydown',e=>{if(!KK.play())return;const k=e.key;if(k==='Backspace'||e.code==='KeyX'){e.preventDefault();sel=null;Dt("#bBack").click();return}if(e.code==='KeyH'){Dt("#bHint").click();return}if(/^[1-9]$/.test(k)){const b=bar()[+k-1];b&&b.click();return}
 if(/^Arrow/.test(k)){e.preventDefault();kon=1;LL=hot();const c=sel&&sel.userData.click;if(c&&c.dial&&LL.some(q=>q.o===sel)&&/Up|Down/.test(k)&&!B.busy&&[].concat(c.focus).includes(B.focus)){m_(c.dial,k==='ArrowUp'?1:-1);return}const n=KK.near(LL,sel,k);if(n)sel=n;else if(B.focus==="ov"){B.az+=k==='ArrowLeft'?-.6:k==='ArrowRight'?.6:0;B.pol=Math.max(.55,Math.min(1.42,B.pol+(k==='ArrowUp'?-.2:k==='ArrowDown'?.2:0)))}}
 else if((k==='Enter'||e.code==='KeyZ')&&!e.repeat){e.preventDefault();kon=1;if(B.busy)return;LL=hot();if(!LL.some(q=>q.o===sel))sel=KK.near(LL,null);if(sel){const s=sel,f=B.focus;U_(s);setTimeout(()=>{if(B.focus!==f)sel=null},50)}}});
addEventListener('pointerdown',()=>{kon=0});setInterval(()=>{if(!kon||!KK.play()){KK.ring();return}LL=hot();let q=LL.find(q=>q.o===sel);if(!q){sel=KK.near(LL,null);q=LL.find(q=>q.o===sel)}q?KK.ring(q.x,q.y,30):KK.ring()},160)}
function U_(i){if(!i)return;"""%KP)
ins('box','גררו כדי להסתובב סביב התיבה. געו בצד כדי להתקרב.','גררו או לחצו חיצים כדי להסתובב סביב התיבה. געו בצד, או Enter, כדי להתקרב.')
for g,s in D.items(): open(f'out/games/{g}.html','w').write(s)
import shutil;shutil.copy('k.js','out/games/k.js');print('ok')
