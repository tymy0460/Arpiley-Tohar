import re,shutil,pathlib,subprocess
R=pathlib.Path('/home/user/Arpiley-Tohar/games/olam-haaramit');LF=pathlib.Path('../livefix');OUT=pathlib.Path('out')
src=(OUT/'index.html').read_text()
def cut(old):# head lines before ":root{" of the page that is live now
    s=old.read_text();return s[:s.index(':root{')]
body=src[src.index(':root{'):]
i=body.index('<script src="pad.js">')
body=body[:i]
def put(dst,tail):
    h=cut(dst/'index.html');(dst/'index.html').write_text(h+body+tail)
put(R,'<script>window.__site=1;window.__pub=1;window.__v=""</script>'+''.join(f'<script src="{n}.js"></script>' for n in 'up install count net pad keys joy fps music'.split())+'\n'+''.join(f'<script src="{n}.js"></script>' for n in 'game orbit voice coop'.split())+'</body></html>')
put(LF,'<script>window.__pub=1</script>'+''.join(f'<script src="{n}.js"></script>' for n in 'pad keys joy fps live music'.split())+'\n'+''.join(f'<script src="{n}.js"></script>' for n in 'game orbit voice coop'.split())+'</body></html>')
for d in(R,LF):
    for f in['game.js','music.js','orbit.js']:shutil.copy(OUT/f,d/f)
    for k in['s','n','p']:
        (d/k).mkdir(exist_ok=True)
        for f in(OUT/k).iterdir():
            if f.suffix in('.mp3','.webp'):shutil.copy(f,d/k/f.name)
    for f in(OUT/'games').iterdir():
        if f.is_file():shutil.copy(f,d/'games'/f.name)
    for f in(OUT/'m').iterdir():shutil.copy(f,d/'m'/f.name)
c=(R/'coop.js').read_text()
if 'G.skl' not in c:print('coop needs skins')
