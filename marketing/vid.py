import glob,subprocess,sys
from PIL import Image,ImageFilter
S='clean/games/olam-haaramit/'
W,H=1080,1920
def frames(n,a,b): f=sorted(glob.glob(f'fr/{n}/*.jpg'));return f[a:b]
def load(f): return Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS)
def seg_frames(src,ov,n=None,push=0):
    o=Image.open(f'ov/{ov}.png').convert('RGBA') if ov else None
    N=len(src) if isinstance(src,list) else n
    for i in range(N):
        im=load(src[i]) if isinstance(src,list) else src.copy()
        if push:
            z=1+push*i/N;w,h=int(W*z),int(H*z);im=im.resize((w,h),Image.BILINEAR).crop(((w-W)//2,(h-H)//2,(w-W)//2+W,(h-H)//2+H))
        if o:
            k=min(1,(i+1)/7)
            if ov=='end' or ov[0]=='r' and '_' in ov: k=min(1,(i+1)/7) if ov=='end' or ov.endswith('q3') else 1
            if k<1:
                t=o.copy();t.putalpha(t.getchannel('A').point(lambda a:int(a*k)));im.paste(t,(0,int((1-k)**2*60)),t)
            else: im.paste(o,(0,0),o)
        yield im
def make(name,segs,sfx=(),music_from=0):
    total=sum(len(s[0]) if isinstance(s[0],list) else s[2] for s in segs)/30
    cmd=['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-ss',str(music_from),'-i',S+'m/theme.mp3']
    for f,t in sfx: cmd+=['-i',S+f]
    fc=f'[1:a]atrim=0:{total},volume=0.8,afade=in:d=0.3,afade=out:st={total-1}:d=1[m]';mix='[m]'
    for i,(f,t) in enumerate(sfx): fc+=f';[{i+2}:a]adelay={int(t*1000)}:all=1[s{i}]';mix+=f'[s{i}]'
    fc+=f';{mix}amix=inputs={len(sfx)+1}:duration=first:normalize=0,alimiter=limit=0.95,loudnorm=I=-15:TP=-1.5[a]'
    cmd+=['-filter_complex',fc,'-map','0:v','-map','[a]','-ar','48000','-c:v','libx264','-preset','medium','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',f'out/{name}.mp4']
    p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    for s in segs:
        for im in seg_frames(*s): p.stdin.write(im.tobytes())
    p.stdin.close();assert p.wait()==0;print(name,total)
q=load('mk/q2.png')
endbg=load('fr/glide/0120.jpg').filter(ImageFilter.GaussianBlur(10))
end=lambda n=105:(endbg,'end',n)
if 'idea' in sys.argv:
 make('idea',[(frames('duel',180,270),None),(load('fr/duel/0269.jpg'),'idea',120)],sfx=[('s/win.mp3',3)]); sys.exit()
make('01-trailer',[(q,'hook',75,0.06),(frames('duel',30,110),'hit'),(frames('duel',150,270),'super'),(frames('glide',0,150),'world'),(frames('horse2',30,120),'horse'),(frames('camel',0,90),'camel'),(frames('city',45,120),'heroes'),end()],
 sfx=[('s/win.mp3',2.6),('s/power.mp3',9.2),('s/win.mp3',22.7)])
if 'all' in sys.argv:
 for i,w in enumerate(['sharga','chala','mata','yada','malka']):
  bg=load(['fr/camel/0060.jpg','fr/horse2/0060.jpg','fr/glide/0100.jpg','fr/city/0070.jpg','fr/hero/0045.jpg' if False else 'fr/camel/0030.jpg'][i]).filter(ImageFilter.GaussianBlur(6))
  make(f'0{i+2}-riddle-{w}',[(bg,f'r{i}_q3',30),(bg,f'r{i}_q2',30),(bg,f'r{i}_q1',30),(bg,f'r{i}_a',60),end(75)],sfx=[('s/jump.mp3',0.1),('s/jump.mp3',1),('s/jump.mp3',2),('s/win.mp3',3)],music_from=8+i*9)
if 'all' in sys.argv: make('07-short-6sec',[(frames('glide',45,135),'world'),end(90)],sfx=[('s/power.mp3',0)])
