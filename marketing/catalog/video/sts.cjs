// node sts.cjs out scale id:f,f id:f ...
const {bundle}=require('@remotion/bundler');const {selectComposition,renderStill,openBrowser}=require('@remotion/renderer');
(async()=>{const X='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';const [,,out,sc,...L]=process.argv;
const u=await bundle({entryPoint:'src/index.ts',symlinkPublicDir:true});const b=await openBrowser('chrome',{browserExecutable:X});
for(const l of L){const [id,fs]=l.split(':');const c=await selectComposition({serveUrl:u,id,puppeteerInstance:b});
await Promise.all((fs||'0').split(',').map(f=>renderStill({composition:c,serveUrl:u,frame:+f,output:`${out}/${id}_${String(f).padStart(4,'0')}.jpg`,imageFormat:'jpeg',jpegQuality:93,scale:+sc,puppeteerInstance:b,timeoutInMilliseconds:40000}).catch(e=>console.log(id,f,e.message.slice(0,200)))));}
await b.close({silent:true});process.exit(0)})();
