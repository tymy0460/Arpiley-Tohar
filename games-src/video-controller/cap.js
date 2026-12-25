const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1600,height:900}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{
 window.__fake={id:'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',connected:false,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0})),index:0};
 navigator.getGamepads=()=>[__fake.connected?__fake:null];
 /* a clock we can step, so every video frame is exactly 1/30 s of game time */
 const raf=window.requestAnimationFrame.bind(window),pn=performance.now.bind(performance);let q=[],virt=false,vt=0;
 window.requestAnimationFrame=f=>virt?(q.push(f),q.length):raf(t=>virt?q.push(f):f(t));
 performance.now=()=>virt?vt:pn();
 window.__freeze=()=>{vt=pn();virt=true};
 window.__step=ms=>{vt+=ms;const l=q;q=[];l.forEach(f=>f(vt))};
});
await p.goto('http://localhost:8765/games/olam-haaramit/');await p.waitForTimeout(10000);
await p.evaluate(()=>{__fake.connected=true});await p.waitForTimeout(500);
const press=async i=>{await p.evaluate(i=>__fake.buttons[i]={pressed:true,value:1},i);await p.waitForTimeout(250);await p.evaluate(i=>__fake.buttons[i]={pressed:false,value:0},i);await p.waitForTimeout(250)};
await press(3);
for(let i=0;i<16;i++){const st=await p.evaluate(()=>{const all=[...document.querySelectorAll('button')].filter(e=>e.offsetWidth);
 const s=all.find(b=>/דילוג|דלג/.test(b.textContent));if(s){s.click();return 'skip'}const n=all.find(b=>/^(המשך|הבא|סגור|יאללה|בואו)/.test(b.textContent.trim()));if(n){n.click();return 'next'}
 const g=document.getElementById('go');if(__G.mode==='title'&&g.offsetWidth){g.click();return 'go'}return __G.mode+' '+__G.talk.live});
 console.log(st);await p.waitForTimeout(1500);if(st==='play false')break}
await p.waitForTimeout(8000);
await p.evaluate(()=>__freeze());await p.waitForTimeout(300);
const step=()=>p.evaluate(()=>__step(1000/30));
await p.evaluate(()=>{__fake.axes=[0,-.75,0,0]});
for(let i=0;i<20;i++)await step();
require('fs').mkdirSync('s',{recursive:true});
for(let f=0;f<300;f++){
 await p.evaluate(f=>{__fake.axes=[0,-.75,f>90&&f<200?.16*Math.sin((f-90)/110*6.28):0,0];const j=(f>=70&&f<78)||(f>=210&&f<218);__fake.buttons[0]={pressed:j,value:+j}},f);
 await step();await p.screenshot({path:`s/${String(f).padStart(4,'0')}.jpg`,quality:92});
}
/* stills for the options: with and without the salon mode, and without the name box */
await p.screenshot({path:'salon_on.png'});
await p.evaluate(()=>document.documentElement.classList.remove('joy'));await p.screenshot({path:'salon_off.png'});
await p.evaluate(()=>{document.documentElement.classList.add('joy');document.getElementById('hero').style.visibility='hidden'});await p.screenshot({path:'nohero.png'});
await b.close()})();
