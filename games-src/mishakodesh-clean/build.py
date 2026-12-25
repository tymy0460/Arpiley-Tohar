"""בונה את הגרסה הנקייה למסחר: python3 build.py OUT  (מתוך games-src/mishakodesh-clean; דורש node ו-ffmpeg)."""
import json,re,shutil,subprocess,sys,pathlib,tempfile
C=pathlib.Path(__file__).resolve().parent; SRC=C.parent/'mishakodesh'; LIVE=C.parents[1]/'games'/'olam-haaramit'
OUT=pathlib.Path(sys.argv[1]).resolve(); W=pathlib.Path(tempfile.mkdtemp())
shutil.copytree(SRC,W,dirs_exist_ok=True); shutil.copytree(LIVE,OUT,dirs_exist_ok=True)
def sub(f,old,new,n=1,regex=False):
    p=W/f; s=p.read_text()
    s,c=re.subn(old if regex else re.escape(old),lambda m:new,s,flags=re.S)
    assert c==n,(f,old[:50],c); p.write_text(s)
bank=json.load(open(C/'bank.json')); shutil.copy(C/'bank.json',W/'src/bank.json')
CREDIT='התרגומים נכתבו למשחק. הדוגמאות: תלמוד בבלי, ויקיטקסט (CC BY-SA)'
B=json.dumps([[w[k] for k in 'ahlger'] for w in bank['B']],ensure_ascii=False,separators=(',',':'))
for g in ('battle','champions','run','sling'):
    f=f'gsrc/{g}.html'
    sub(f,r'const B=\[\[[^\n]*?\]\](?=\.map)','const B='+B,regex=True)
    sub(f,r'/\* בנק מילים בארמית\. התרגומים והדוגמאות:.*?\*/','/* בנק מילים בארמית. '+CREDIT+' */',regex=True)
    sub(f,"const SRC='ביאור הרב שטיינזלץ, דרך ספריא';",f"const SRC='{CREDIT}';")
sub('gsrc/sling.html','התרגומים: ביאור הרב שטיינזלץ, דרך ספריא',CREDIT)
sub('gsrc/champions.html','עם תרגום בסגנון שטיינזלץ','עם תרגום קצר')
sub('gsrc/champions.html','לשון הלומדים – לפי ביאור הרב שטיינזלץ, דרך ספריא','לשון הלומדים')
sub('gsrc/space.html',' (לפי ביאור שטיינזלץ)','')
sub('gsrc/trickshot.html',', ברוח תרגום הרב שטיינזלץ ומילון הארמית של פורטל הדף היומי','')
sub('src/play.js','התרגום: ביאור הרב שטיינזלץ, מהדורת קורן, דרך ספריא',CREDIT)
shutil.copy(C/'parasha.json',W/'src/parasha.json')
sub('src/x6.js','התרגום: אונקלוס, דרך ספריא','התרגום: אונקלוס (נוסח תאג׳ תימני, CC BY-SA), דרך ספריא')
# התוכי (רישיון לא ברור) מוחלף בציפור שנוצרת בקוד
sub('gsrc/nehardea.html',r"\['parrot', \(\) => glb\('parrot'\)\],?",'',regex=True)
sub('gsrc/nehardea.html',r'function initBirds\(\)\{ for\(let i=0;i<4;i\+\+\)\{ const g = ASSETS\.parrot\.scene\.clone\(true\); g\.scale\.setScalar\(0\.035\); scene\.add\(g\); const mx = new THREE\.AnimationMixer\(g\); mx\.clipAction\(ASSETS\.parrot\.animations\[0\]\)\.setDuration\(0\.9\+Math\.random\(\)\*0\.4\)\.play\(\);',
 "function makeBird(){ const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({color:0xf2efe6, side:THREE.DoubleSide}); const body = new THREE.Mesh(new THREE.ConeGeometry(0.35,1.6,8).rotateX(Math.PI/2), m); g.add(body); const wing = s => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([0,0,0.45, s*2,0,-0.1, 0,0,-0.45], 3)); q.computeVertexNormals(); const w = new THREE.Mesh(q, m); g.add(w); return w; }; const L = wing(-1), R = wing(1); let t = Math.random()*6; return { g, mx:{ update(dt){ t += dt*9; L.rotation.z = -Math.sin(t)*0.6; R.rotation.z = Math.sin(t)*0.6; } } }; }\nfunction initBirds(){ for(let i=0;i<4;i++){ const B0 = makeBird(), g = B0.g, mx = B0.mx; scene.add(g);",regex=True)
def run(*a): subprocess.run(a,cwd=W,check=True)
run('npm','i','--silent','--no-audit','three@0.160.0','esbuild')
run('python3','join.py')
run('npx','esbuild','src/_main.js','--bundle','--minify','--charset=utf8','--outfile=out/game.js','--log-level=warning')
(W/'out/games').mkdir(parents=True,exist_ok=True); shutil.copy(LIVE/'games/k.js',W/'k.js'); run('python3','gk.py')
shutil.copy(W/'out/game.js',OUT/'game.js')
for f in (W/'out/games').glob('*.html'): shutil.copy(f,OUT/'games'/f.name)
(OUT/'games/a/parrot.json').unlink()
# עותק עצמאי: בלי מונה כניסות, עדכון אוטומטי והתקנה של האתר הציבורי
ix=(OUT/'index.html').read_text(); ix=re.sub(r'<script src="(up|install|count)\.js[^"]*"></script>','',ix); ix=ix.replace('window.__site=1;window.__pub=1;','window.__pub=1;'); (OUT/'index.html').write_text(ix)
for n in('up.js','install.js','count.js','sw.js','v.txt','files.txt','app.webmanifest'): (OUT/n).unlink(missing_ok=True)
subprocess.run([sys.executable,str(C/'audio.py'),str(OUT)],check=True)
# הלוגו והאייקונים של המשתמש (בלי סמלי סוני)
shutil.copy(C/'logo.webp',OUT/'logo.webp')
for n in('180','192','512','mask'): shutil.copy(C/f'icon/{n}.png',OUT/f'icon/{n}.png')
shutil.copy(C/'icon/180.png',OUT/'apple-touch-icon.png')
left=[str(f.relative_to(OUT)) for f in OUT.rglob('*') if f.suffix in('.js','.html') and 'שטיינזלץ' in f.read_text()]
print('built',OUT,'| mentions left:',left)
