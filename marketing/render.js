const {chromium}=require('playwright');const fs=require('fs');
module.exports=async(jobs)=>{const b=await chromium.launch();const p=await b.newPage();
 for(const [out,w,h,html,transparent,scale] of jobs){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:scale||1});const q=await c.newPage();
  fs.writeFileSync('mk/_.html',`<!doctype html><meta charset=utf8><link rel=stylesheet href=base.css><body style="width:${w}px;height:${h}px">${html}`);
  await q.goto('file://'+process.cwd()+'/mk/_.html');await q.evaluate(()=>document.fonts.ready);await q.waitForTimeout(150);
  await q.screenshot({path:out,omitBackground:!!transparent});await c.close()}
 await b.close()};
