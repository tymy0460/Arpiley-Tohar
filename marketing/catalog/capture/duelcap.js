const {chromium}=require('playwright');const fs=require('fs');const [,,W0,H0,OUTD]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});
 const p=await b.newPage({viewport:{width:+W0,height:+H0},deviceScaleFactor:2});
 await p.addInitScript(()=>{const R=requestAnimationFrame.bind(window),N=performance.now.bind(performance);let man=false,t=0,q=[];
  window.requestAnimationFrame=f=>man?(q.push(f),1):R(x=>man?q.push(f):f(x));performance.now=()=>man?t:N();
  window.__freeze=()=>{t=N();man=true};window.__step=ms=>{t+=ms;const a=q;q=[];for(const f of a)f(t)}});
 await p.clock.install();
 await p.goto('http://localhost:8765/index.html');await p.waitForSelector('#dub',{state:'visible',timeout:90000});await p.waitForTimeout(2000);
 await p.click('#dub');await p.waitForTimeout(6000);await p.getByText('לקרב!').click();await p.waitForTimeout(3500);
 await p.clock.pauseAt(Date.now()+120000).catch(e=>console.log(e.message.slice(0,80)));
 await p.evaluate(()=>__freeze());fs.mkdirSync(''+OUTD+'',{recursive:true});
 const words={'מלכא':'מלך','ביתא':'בית','שתא':'שנה','שתא ':'שנה'};
 let last='';for(let i=0;i<270;i++){
  if(i%12===0&&i>=30){const k=await p.evaluate(()=>({word:(document.body.innerText.match(/[״"”]([^״"”\n]+)[״"”]/)||[])[1],opts:[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&/[ASD]$/.test(e.innerText.trim())).map(e=>e.innerText.trim())}));
   const ok={'מלכא':'מלך','ביתא':'בית','שתא':'שנה','יתיב':'ישב','שרגא':'נר'};const bank=JSON.parse(fs.readFileSync('clean/games-src/mishakodesh-clean/bank.json'));
   const find=w=>{if(ok[w])return ok[w];let r;(function walk(o){if(r||!o||typeof o!=='object')return;if(o.a===w&&o.h){r=o.h;return}if(Array.isArray(o)&&o[0]===w&&typeof o[1]==='string'){r=o[1];return}Object.values(o).forEach(walk)})(bank);return r};
   const h=find(k.word);const m=k.opts.find(o=>h&&o.replace(/\s*[ASD]$/,'').trim()===h.trim());console.log(i,k.word,h,!!m);if(m&&k.word!==last){last=k.word;await p.keyboard.press(m.slice(-1).toLowerCase())}}
  await p.clock.runFor(33);await p.evaluate(()=>__step(33.333));
  await p.screenshot({path:`${OUTD}/${String(i).padStart(4,'0')}.jpg`,quality:92,type:'jpeg'});}
 await b.close()})();
