const {open}=require('./lib');const fs=require('fs');
const SHOTS={
 // [seconds, setup, per-frame(i,n)]
 city:[4,`__G.p.set(0,9,100);__G.st.f=Math.PI;__G.cam.yaw=0;__G.cam.pitch=-.1`,`__G.keys['w']=true;__G.keys['Shift']=true`],
 horse:[4,`(()=>{const o=__G.RST.find(o=>o.t==='horse'&&Math.round(o.x)===58);__G.mount(o);__G.st.f=o.f})()`,`__G.keys['w']=true;__G.keys['Shift']=true`],
 sky:[5,`__G.skyDrop(0,60)`,``],
 camel:[4,`(()=>{const o=__G.RST.find(o=>o.t==='camel');__G.mount(o)})()`,`__G.keys['w']=true;__G.keys['Shift']=true`],
 glide:[5,`__G.skyDrop(0,60)`,`if(I==45){__G.keys[' ']=true;dispatchEvent(new KeyboardEvent('keydown',{key:' ',code:'Space'}))};if(I==50){__G.keys[' ']=false;dispatchEvent(new KeyboardEvent('keyup',{key:' ',code:'Space'}))}`],
 horse2:[4,`(()=>{const o=__G.RST.find(o=>o.t==='horse'&&Math.round(o.x)===58);__G.mount(o);__G.p.set(0,9,104);__G.st.f=Math.PI;__G.cam.yaw=0})()`,`__G.keys['w']=true;__G.keys['Shift']=true`],
 hero:[3,`__G.p.set(0,9,70);__G.st.f=0;__G.cam.yaw=0;__G.cam.pitch=-.05;__G.cam.d=4.5;__G.setHero(2)`,`__G.cam.yaw=-.6+1.2*I/N;__G.cam.drag=1`],
};
(async()=>{const names=process.argv.slice(2);const {b,p}=await open(2);p.on('console',m=>console.log(m.text().slice(0,200)));
 await p.addStyleTag({content:'#mini,#hud,#rk,#zz,#pts,#hn,#hp,#pw{visibility:hidden!important}'});
 await p.evaluate(()=>__freeze());
 for(const name of names){const[sec,setup,per]=SHOTS[name];const N=sec*30;fs.mkdirSync('fr/'+name,{recursive:true});
  await p.evaluate(()=>{for(const k in __G.keys)__G.keys[k]=false;if(__G.ride)__G.dismount()});
  await p.evaluate(setup);await p.evaluate(()=>{const f=__G.folk;if(Array.isArray(f))f.length=0;else console.log(typeof f,Object.keys(f||{}).join())});
  for(let i=0;i<20;i++)await p.evaluate(()=>__step(33.3));
  const t=Date.now();
  for(let i=0;i<N;i++){await p.evaluate(`(()=>{const I=${i},N=${N};${per};__step(33.333)})()`);await p.screenshot({path:`fr/${name}/${String(i).padStart(4,'0')}.jpg`,quality:92,type:'jpeg'});}
  console.log(name,(Date.now()-t)/N,'ms/frame');
 }
 await b.close()})();
