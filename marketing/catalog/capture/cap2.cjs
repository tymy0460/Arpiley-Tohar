const {chromium}=require('playwright');const fs=require('fs');
// node cap.cjs mode w h q shotlist [from to]
const [,,mode,W,H,Q,list,step]=process.argv;
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']});
 const p=await b.newPage({viewport:{width:+W,height:+H}});p.on('pageerror',e=>console.log('ERR',e.message));
 let src=fs.readFileSync('trial/games/olam-haaramit/game.js','utf8');
 const rep=(a,c)=>{if(src.split(a).length!==2)throw 'no '+a;src=src.replace(a,()=>c)};
 rep('je.end(),dT(s)','(window.__men&&__men()),je.end(),dT(s)');
 rep('let e=Xt.cam.position;mh.update(','window.__cam&&__cam();let e=Xt.cam.position;mh.update(');rep('fa=s=>{let t=','fa=s=>window.__q?window.__q(s):faO(s),faO=s=>{let t=');
 rep('T5={open(s)','T5=window.__T5={open(s)');rep('window.__G={','window.__G={kt,Dt,TERMS:Ld,WORDS:qn,oa,Bs,');
 await p.route('**/*',r=>{const u=r.request().url();if(/game\.js/.test(u))return r.fulfill({body:src,contentType:'text/javascript'});return u.startsWith('http://localhost')&&!/v\.txt/.test(u)?r.continue():r.abort()});
 await p.goto('http://localhost:8778/games/olam-haaramit/index.html?q='+Q);
 await p.waitForFunction('window.__G||window.__err',null,{timeout:180000,polling:300});await p.evaluate('window.__hold=true');
 await p.addScriptTag({path:'dir.js'});await p.addScriptTag({path:'shots.js'});await p.addScriptTag({path:'shots2.js'});
 const ONE=process.env.ONE;const S=list==='all'?await p.evaluate('Object.keys(SHOTS)'):list.split(',');
 for(const id of S){const t0=Date.now();
  try{await p.evaluate(i=>{for(const k of ['KeyZ','Space','ArrowUp','ArrowLeft','ArrowRight','Shift'])K(k,0);setShot(i)},id);}catch(e){console.log(id,e.message.slice(0,300));continue}
  const n=await p.evaluate('SH.len');const s=+step||1;fs.mkdirSync(mode+'/'+id,{recursive:true});let k=0;const OV=[];
  for(let f=0;f<(ONE?+ONE*s:n);f+=s){await p.evaluate(m=>step(m,true),f===0?1:s);OV.push(await p.evaluate('SH.ov?SH.ov(SHT):0'));await p.screenshot({path:`${mode}/${id}/${String(k++).padStart(4,'0')}.jpg`,type:'jpeg',quality:mode==='prev'?80:96});}
  if(OV[0])fs.writeFileSync(`${mode}/${id}/ov.json`,JSON.stringify(OV));console.log(id,k,'frames',((Date.now()-t0)/k/1000).toFixed(2)+'s/f');}
 await b.close()})()
