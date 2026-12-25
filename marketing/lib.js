const {chromium}=require('playwright');
exports.open=async(dpr=1,w=540,h=960)=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']});
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:dpr});
 await p.addInitScript(()=>{const R=window.requestAnimationFrame.bind(window),N=performance.now.bind(performance);let man=false,t=0,q=[];
  window.requestAnimationFrame=f=>man?(q.push(f),1):R(x=>man?q.push(f):f(x));
  performance.now=()=>man?t:N();
  window.__freeze=()=>{t=N();man=true};
  window.__step=ms=>{t+=ms;const a=q;q=[];for(const f of a)f(t)};});
 p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
 await p.goto('http://localhost:8765/index.html');
 await p.waitForFunction(()=>window.__G&&document.querySelector('#go')&&document.querySelector('#go').offsetParent,null,{timeout:120000});
 await p.waitForTimeout(3000);
 await p.evaluate(()=>window.__G.start(1));await p.waitForTimeout(2000);await p.evaluate(()=>{const x=document.querySelector("#nwx");if(x&&x.offsetParent)x.click()});
 await p.waitForTimeout(6000);
 return {b,p};
};
