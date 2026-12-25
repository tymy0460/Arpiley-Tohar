import glob,re
from PIL import Image
from pyzbar.pyzbar import decode
ok=bad=0
for d in('st1','st2'):
    for p in sorted(glob.glob(f'rem/{d}/A-*.jpg')):
        a,k=re.search(r'A-(\w+)-(\w+)_',p).groups();im=Image.open(p).convert('RGB');o=f'kit/i/{a}-{k}.jpg';im.save(o,quality=90,dpi=(300,300))
        if k in('story','wide','print'):
            i=Image.open(o);W=i.width;rs=[bool(decode(i.resize((int(W*s),int(i.height*s))))) for s in((1,.75,.5) if k!='print' else (.8,.5,.3))]
            u=decode(i) or decode(i.resize((i.width//2,i.height//2)))
            good=bool(u) and u[0].data.decode()=='https://tymy0460.github.io/Arpiley-Tohar/games/olam-haaramit/';ok+=good;bad+=not good;print(a,k,rs,good)
print(ok,bad)
