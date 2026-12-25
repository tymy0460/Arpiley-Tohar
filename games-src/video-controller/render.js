const {chromium}=require('playwright');
(async()=>{const [mode,...a]=process.argv.slice(2);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('C',m.text())});
await p.goto('http://localhost:8766/scene.html');await p.waitForFunction('window.READY',null,{timeout:120000});
const DUR=await p.evaluate('DUR'),FPS=30;
if(mode==='test'){console.log(DUR);for(const t of a){const s=Date.now();await p.evaluate(t=>render(t),+t);await p.screenshot({path:`test_${t}.jpg`,quality:85});console.log(t,Date.now()-s,'ms')}}
else{const [w,n]=a.map(Number),N=Math.round(DUR*FPS),fs=require('fs');
 for(let f=w;f<N;f+=n){const out=`f/${String(f).padStart(5,'0')}.jpg`;if(fs.existsSync(out))continue;await p.evaluate(t=>render(t),f/FPS);await p.screenshot({path:out,quality:93})}}
await b.close();})();
