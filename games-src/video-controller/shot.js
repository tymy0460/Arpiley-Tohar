const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{window.__fake={id:'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',connected:false,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0})),index:0};navigator.getGamepads=()=>[window.__fake.connected?window.__fake:null];});
await p.goto('http://localhost:8765/games/olam-haaramit/',{waitUntil:'load'});
await p.waitForTimeout(10000);
await p.evaluate(()=>{__fake.connected=true; dispatchEvent(new Event("gamepadconnected"))});await p.waitForTimeout(500);
const press=async i=>{await p.evaluate(i=>__fake.buttons[i]={pressed:true,value:1},i);await p.waitForTimeout(250);await p.evaluate(i=>__fake.buttons[i]={pressed:false,value:0},i);await p.waitForTimeout(250)};
await press(3);await p.waitForTimeout(700);await p.screenshot({path:"g/hello.png"});

for(let i=0;i<14;i++){
 const st=await p.evaluate(()=>{const vis=e=>e&&e.offsetWidth;const all=[...document.querySelectorAll('button')].filter(vis);
  const skip=all.find(b=>/דילוג|דלג/.test(b.textContent)); if(skip){skip.click();return 'skip'}
  const n=all.find(b=>/^(המשך|הבא|סגור|יאללה|בואו)/.test(b.textContent.trim())); if(n){n.click();return 'next '+n.textContent}
  if(__G.mode==='title'){const g=document.getElementById('go'); if(vis(g)){g.click();return 'go'}}
  return __G.mode+' '+__G.talk.live});
 console.log(st); await p.waitForTimeout(1500);
 if(st==='play false')break;
}
await p.screenshot({path:'g/p0.png'});
await p.evaluate(()=>{__fake.axes=[0,-0.8,0.12,0]});
for(let i=1;i<=48;i++){
 if(i===18||i===36) await p.evaluate(()=>__fake.buttons[0]={pressed:true,value:1});
 if(i===20||i===38) await p.evaluate(()=>__fake.buttons[0]={pressed:false,value:0});
 await p.waitForTimeout(120); await p.screenshot({path:`g/w${String(i).padStart(2,'0')}.jpg`,quality:90});
}
await b.close();})();
