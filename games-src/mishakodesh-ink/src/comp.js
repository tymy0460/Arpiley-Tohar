const HD=`uniform sampler2D a,n,l,z,uB;uniform vec2 px;uniform float sc,asp,uT,uV;uniform mat4 ivp,vp;uniform vec3 cp,sun,sp,hp,hpc,uPl;uniform vec4 uD;uniform vec3 uC[8];
vec3 ray(vec2 p){vec4 q=ivp*vec4(p*2.-1.,1.,1.);return normalize(q.xyz/q.w-cp);}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
bool ro(float x,float r){return abs(x-r)<.06;}
/* the land of forgetting: a cloud of violet that lies on the ground */
float mist(vec3 P,float D){vec2 w=vec2(uT*.35,uT*.2);float d=distance(P.xz,vec2(745.,-455.))+(texture(uB,(P.xz+w)*.0045).r-.5)*150.;return smoothstep(330.,150.,d)*exp(-max(P.y-26.,0.)*.016)*uV*clamp(.05+D*.0055,0.,.86);}`;
const SKY=`
 /* evening, night, rain, rainbow */
 {float gE=D<=0.?0.:min(1.,A.a*1.3),dk=0.;if(sp.z>.5)dk=smoothstep(.047,.0455,length((v-sp.xy)*vec2(asp,1.)));
 if(uD.w>.003&&D<=0.){vec3 as=normalize(vec3(-sun.x,-.42,-sun.z));float t=(acos(clamp(dot(rd,as),-1.,1.))-.80)/.13;if(t>0.&&t<1.){vec3 rb=clamp(abs(mod((1.-t)*5.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);c=mix(c,rb,uD.w*.62*smoothstep(0.,.12,t)*smoothstep(1.,.88,t));}}
 if(uD.y>.003){vec3 w=D<=0.?mix(mix(vec3(1.,.74,.38),vec3(.99,.56,.46),smoothstep(-.02,.16,rd.y)),vec3(.36,.38,.74),smoothstep(.12,.62,rd.y)):c*vec3(1.05,.86,.80)+vec3(.045,.012,.03);w=mix(w,vec3(1.,.90,.58),dk*step(D,0.));if(D<=0.){vec4 k=cld(rd);w=mix(w,mix(vec3(.55,.30,.58),vec3(1.,.66,.52),smoothstep(.55,.98,k.g)),k.a*.9);}c=mix(c,w,uD.y*(1.-gE));}
 if(uD.x>.003){vec3 w;if(D<=0.){w=mix(vec3(.20,.24,.52),vec3(.035,.05,.21),smoothstep(-.02,.55,rd.y));vec3 g=rd*70.,id=floor(g);float h=fract(sin(dot(id,vec3(12.99,78.23,37.7)))*43758.5);{vec4 k=cld(rd);w=mix(w,mix(vec3(.09,.10,.32),vec3(.27,.30,.60),smoothstep(.6,1.,k.g)),k.a*.85);}w+=step(.972,h)*smoothstep(.30*fract(h*91.)+.08,.02,length(fract(g)-.5))*(.7+.3*sin(uT*2.+h*90.))*smoothstep(.02,.2,rd.y);float mo=length((v-sp.xy)*vec2(asp,1.)),mb=length((v-sp.xy-vec2(.017,.012))*vec2(asp,1.));if(sp.z>.5){w+=vec3(.30,.34,.55)*exp(-mo*9.)*.6;w=mix(w,vec3(1.,.97,.84),smoothstep(.053,.0515,mo)*smoothstep(.0455,.047,mb));}}
  else{float la=0.;if(!ro(L.z,.4)){la=smoothstep(13.,1.,distance(P,uPl))*.9;for(int i=0;i<8;i++){float q=distance(P.xz,uC[i].xy);la=max(la,smoothstep(uC[i].z,uC[i].z*.1,q)*.72*smoothstep(1.,-.1,(P.y-cp.y)*.0-0.+.0));}la=floor(la*6.+.5)/6.;}w=mix(c*vec3(.34,.42,.80)+vec3(.015,.025,.07),c*vec3(1.02,.80,.58),la);w=mix(w,A.rgb*1.15,gE);}c=mix(c,w,uD.x);}
 if(uD.z>.003){c=mix(c,c*vec3(.74,.80,.88)+.02,uD.z);for(int i=0;i<2;i++){float z=i==0?46.:84.;vec2 w=vec2((v.x+v.y*.07)*asp*z,v.y);float h=hs(vec2(floor(w.x),float(i)+3.)),y=fract(w.y*(1.1+float(i)*.5)+uT*(1.9+h)+h*9.);c=mix(c,vec3(.88,.96,1.),step(.45,h)*smoothstep(.16,.04,abs(fract(w.x)-.5))*smoothstep(.84,.99,y)*uD.z*.55);}}}
`;
export const COMP={
/* 7: flat colour, one hard shadow, pen line from id/normal/depth breaks. colours and sky of 8 */
sable:HD+`uniform sampler2D uS;
vec4 cld(vec3 d){float y=max(d.y,0.);return textureLod(uS,vec2(atan(d.z,d.x)*.1591549+.5,1.-sqrt(y*.62)),0.)*step(-.004,d.y);}
vec3 sky(vec3 d){float y=max(d.y,0.),w=smoothstep(-.25,1.,dot(normalize(d.xz+1e-4),normalize(sun.xz)));vec3 h=mix(vec3(.74,.84,.95),vec3(1.,.86,.60),w);vec3 t=mix(h,mix(vec3(.38,.72,.95),vec3(.99,.72,.60),w*w),smoothstep(.0,.13,y));t=mix(t,vec3(.15,.54,.93),smoothstep(.07,.32,y));t=mix(t,vec3(.055,.30,.80),smoothstep(.26,.85,y));return t;}
float ed(vec2 p,float r,out float far,vec3 V){vec4 n0=texture(n,p),l0=texture(l,p);float d0=n0.w,e=0.;float D=d0<=0.?2e4:d0;far=D;bool g0=ro(l0.z,.8);
#ifdef LOW
for(int i=0;i<4;i++){vec2 q=p+vec2(i<2?1.:-1.,i%2==0?1.:-1.)*px*r*.75;
#else
for(int i=0;i<8;i++){float t=float(i)*.7854;vec2 q=p+vec2(cos(t),sin(t))*px*r;
#endif
 vec4 n1=texture(n,q),l1=texture(l,q);float d1=n1.w<=0.?2e4:n1.w;far=min(far,d1);if(g0||ro(l1.z,.8))continue;float idd=abs(l0.y-l1.y)>.0055?1.:0.;float g=max(.06,abs(dot(n0.xyz,V))),cl=min(D,d1),br=abs(d1-D)*g/cl;float dd=smoothstep(.035,.06,br);float nn=smoothstep(.42,.62,1.-dot(n0.xyz,n1.xyz))*(1.-smoothstep(38.,60.,cl));bool cloudy=ro(l0.z,.4)&&ro(l1.z,.4);e=max(e,max(max(dd,nn),idd*(cloudy?0.:1.)*(cl<45.?1.:step(.02,abs(d1-D)/cl))));}return e;}
float B(vec2 p){return texture(uB,p).r;}
/* one hand of pen strokes: rows of short lines, each row breaks off where it likes */
float pen1(vec2 q,float th){float r=floor(q.x),h=hs(vec2(r,7.3));float y=q.y*.085+h*13.,n=B(vec2(r*.0831+.1,y*.23));float x=abs(fract(q.x)-.5+(B(vec2(y*.3,h))-.5)*.5);float w=.20*(.45+n*1.1);return smoothstep(w+fwidth(q.x)*.9,w,x)*step(1.-th,n+(h-.5)*.22);}
/* strokes keep their size on the paper: two neighbouring sizes are blended as the eye comes near */
float pen(vec2 uv,float D,float th){float l=log2(max(D,7.)/6.),k=floor(l),f=l-k;float s=22.*exp2(-k);return mix(pen1(uv*s,th),pen1(uv*s*.5+3.7,th),smoothstep(.35,.95,f));}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
/* split rock: distance to the seam + the number of the block */
vec4 vor(vec2 p){vec2 g=floor(p),f=p-g;float a=9.,b=9.;vec2 id=g;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j),c=o+h2(g+o)*.86-f;float d=max(abs(c.x)+abs(c.y)*.22,abs(c.y)*.95);if(d<a){b=a;a=d;id=g+o;}else b=min(b,d);}return vec4(b-a,h2(id+3.1),a);}
void main(){vec4 A=texture(a,v),N=texture(n,v),L=texture(l,v);gl_FragDepth=texture(z,v).r;vec3 rd=ray(v),s=sky(rd);vec2 fc=gl_FragCoord.xy/sc;
 if(N.w<=0.){if(sp.z>.5){float r=length((v-sp.xy)*vec2(asp,1.));s=mix(s,vec3(1.,.90,.62),smoothstep(.34,.0,r)*.55);s=mix(s,vec3(1.,.985,.86),smoothstep(.040,.0385,r));}
 {vec4 k=cld(rd);/* print dots in the deep blue */vec2 q=mat2(.7,.7,-.7,.7)*fc/5.5;float dt=smoothstep(.34,.26,length(fract(q)-.5));s*=1.-dt*.045*smoothstep(.10,.5,rd.y)*(1.-k.a);s=mix(s,k.rgb,k.a);}}
 vec3 c;float D=N.w,mi=0.;vec3 P=cp+rd*D;vec3 INK=vec3(.075,.035,.13);float rough=0.,facet=0.;
 if(D<=0.){c=s;}else if(ro(L.z,.4)){c=A.rgb;}else{
  vec3 al=A.rgb,n0=N.xyz;if(!(dot(n0,n0)>.2))n0=vec3(0.,1.,0.);bool fol=ro(L.z,1.)&&al.g>max(al.r,al.b)*1.08;bool gnd=ro(L.z,.6),grs=ro(L.z,.8),wat=ro(L.z,.2);float hr=length(P-hp);bool me=hr<2.2,man=ro(L.z,.5);if(man)me=true;
  vec3 T=normalize(vec3(n0.z,.0001,-n0.x)+vec3(1e-4,0.,0.));vec2 uv=abs(n0.y)>.72?mat2(.78,.62,-.62,.78)*P.xz:mat2(.94,.34,-.34,.94)*(abs(n0.x)>abs(n0.z)?P.zy:P.xy);
  float br=B(uv*.11)-.5,b2=B(uv*.031+.3)-.5,near=smoothstep(260.,110.,D);
  float ndl=max(0.,dot(n0,sun)),shd=clamp(L.x/max(ndl,.06),0.,1.),lx=L.x,ink=0.;
  bool rock=false;
  if(gnd){float steep=smoothstep(.80,.72,n0.y+br*.10);float gr=smoothstep(.02,.10,al.g-max(al.r,al.b)*.94);
   if(steep>.02&&P.y>3.&&D<2600.){rock=true;bool xf=abs(n0.x)>abs(n0.z);vec2 q=xf?P.zy:P.xy;float k=P.y>95.?.42:1.;q+=(vec2(B(P.xz*.011),B(P.yz*.013))-.5)*9.;vec4 w=vor(q*vec2(.105,.026)*k),w2=vor(q*vec2(.34,.075)*k+5.);
    vec3 fn=n0;float t1=(w.y-.5)*1.9+(w2.y-.5)*.7,t2=(w.z-.5)*.55+(w2.z-.5)*.4;fn=normalize(fn+T*t1+vec3(0.,t2,0.));lx=max(0.,dot(fn,sun))*smoothstep(.12,.5,shd)*1.05;
    float sn=smoothstep(.80,.90,min(al.g,al.b));vec3 rl=mix(al*vec3(1.02,.90,.90),vec3(.90,.30,.42),.30),rs=mix(al*vec3(.44,.26,.56),vec3(.30,.15,.44),.55);rl*=1.+(w.y-.5)*.16+(w2.z-.5)*.12;
    rl=mix(rl,vec3(1.,.975,.95),sn);al=mix(al,rl,steep);
    float cr=smoothstep(.075,.03,w.x)*step(.30,w2.y+w.z*.4)+smoothstep(.05,.015,w2.x)*step(.55,w2.z)*.8;facet=(w.y-.5)*.62+(w2.y-.5)*.26;ink=max(ink,cr*steep*smoothstep(700.,180.,D)*(1.-sn*.6));rough=steep;}
   else if(gr>0.){/* meadow: painted patches, then blades with the pen */float a1=B(P.xz*.017)-.5,a2=B(P.xz*.075+.2)-.5;vec3 g1=mix(vec3(.60,.72,.20),vec3(.45,.64,.20),smoothstep(-.04,.02,a1+a2*.4));g1=mix(g1,vec3(.75,.77,.27),smoothstep(.10,.14,a1-a2*.3));al=mix(al,mix(g1,al*vec3(.95,.98,.62),.30),gr);
    if(D<420.){float th=.30+.45*smoothstep(-.02,.16,-a1+a2*.6);float st=pen(vec2(fc.x*0.,0.)+mat2(.97,.24,-.24,.97)*P.xz*vec2(1.,.55),D,th);al=mix(al,al*vec3(.42,.62,.52),st*gr*.46*smoothstep(420.,200.,D));}}
  }
  /* the edge of a shadow is torn by the pen, and thin strokes run out of it into the light */
  float tn=(br*.10+b2*.05)*near;float li=smoothstep(.165,.195,lx+tn);if(me)li=smoothstep(.13,.17,lx);
  float th=smoothstep(.62,.18,lx)*.62;float st=0.;if(!(grs||wat||fol||man||(gnd&&n0.y>.8))&&li>.01&&th>.04&&D<170.)st=pen(uv,D,th)*li*smoothstep(170.,70.,D);
  float zone=1.-li;float cross_=0.;if(!(grs||wat||fol||man||(gnd&&n0.y>.72))&&zone>.01&&D<150.)cross_=pen(uv.yx*vec2(1.,-1.)+uv*.35,D,.30+br*.55+b2*.5+.13*step(lx,.02))*zone*smoothstep(150.,60.,D);
  float up=smoothstep(-.3,.9,n0.y);
  vec3 suc=vec3(1.09,.985,.84),shc=mix(vec3(.55,.37,.68),vec3(.52,.42,.80),up);
  vec3 lit=al*suc*mix(.93,1.03,smoothstep(.48,.52,lx+br*.2)),sha=al*shc+vec3(.060,.026,.115);sha*=1.+.16*(n0.x*.5-n0.z*.35)*(1.-abs(n0.y));
  if(man){sha=al*vec3(.80,.65,.80)+vec3(.050,.022,.055);sha=mix(sha,sha*vec3(.74,.66,.84),smoothstep(.02,-.25,dot(n0,normalize(vec3(-sun.x,.5,-sun.z)))));st*=.35;cross_=0.;}
  if(rough>0.)sha=mix(sha,mix(al*vec3(.46,.30,.58),vec3(.36,.20,.52),.42)*(1.+facet),rough*(1.-smoothstep(.80,.90,min(al.g,al.b))*.9));
  if(gnd&&n0.y>.72||grs)sha=mix(sha,al*vec3(.30,.44,.56)+vec3(.03,.02,.07),smoothstep(.0,.12,al.g-al.r*.92));
  if(fol){/* leaves, each one drawn */vec2 q=uv*vec2(2.9,2.6);float k=D>110.?.2:D>46.?.42:1.;vec4 w=vor(q*k+br*.8);float lf=mix(.5,w.y,smoothstep(260.,60.,D))+lx*.9;lit=al*mix(vec3(.50,.74,.52),vec3(1.10,1.12,.62),smoothstep(.62,.72,lf));lit=mix(lit,al*vec3(1.42,1.30,.70)+.04,smoothstep(1.30,1.36,lf));sha=al*mix(vec3(.26,.36,.52),vec3(.40,.54,.58),step(.5,w.z))+vec3(.02,.01,.05);float ld=smoothstep(.11,.05,w.x)*step(.32,w.z)*smoothstep(130.,50.,D);ink=max(ink,ld*.62);st*=.3;cross_=0.;}
  c=mix(sha,lit,li);
  c=mix(c,mix(c*vec3(.45,.30,.42),INK,.30),st*.72);c=mix(c,mix(c*vec3(.50,.42,.60),INK,.35),cross_*.62);
  c=mix(c,INK*1.2+c*.12,min(1.,ink)*.86);
  if(wat){float h1=smoothstep(.62,.95,al.g);vec3 w=mix(vec3(.05,.25,.66),vec3(.10,.42,.78),smoothstep(.55,.74,al.g));w=mix(w,vec3(.25,.66,.86),smoothstep(.76,.86,al.g));w=mix(w,al,smoothstep(.90,.965,al.g));
   vec2 q=P.xz*.045;float w1=B(vec2(q.x*.55,q.y*1.7)+vec2(uT*.004,uT*.003)),w2=B(vec2(q.x*.21+.4,q.y*.75)-vec2(uT*.003,0.));w=mix(w,w*vec3(.72,.72,.90),smoothstep(.505,.54,w1)*.55*smoothstep(700.,60.,D));w=mix(w,w*vec3(1.25,1.18,1.08)+.03,smoothstep(.55,.58,w2)*.6);
   c=mix(w,w*vec3(.52,.44,.80),(1.-li)*.75);
   /* the road of gold under the sun, in short torn dashes */float sa=dot(normalize(rd.xz),normalize(sun.xz));vec2 g=vec2(v.x*asp*26.,log(max(-rd.y,.0008))*17.);float gl=B(g*.045+vec2(0.,uT*.02))*.65+B(g*.17-vec2(uT*.03,0.))*.35;float k=smoothstep(.80,1.,sa);c=mix(c,vec3(1.,.80,.46),step(.66-.24*k,gl)*k*.92);c=mix(c,vec3(1.,.96,.80),step(.74-.22*k*k,gl)*k*k);
   vec3 sf=sky(vec3(rd.x,.02,rd.z));c=mix(c,mix(vec3(.06,.22,.62),sf,.32),smoothstep(500.,3800.,D)*.85);}
  c=mix(c,A.rgb*1.05,min(1.,A.a*1.3));
  float f=1.-exp(-max(0.,D-120.)/2300.);float w=smoothstep(.3,1.,dot(normalize(rd.xz),normalize(sun.xz)));vec3 hz=mix(vec3(.55,.60,.92),vec3(1.,.74,.62),w);if(!wat)c=mix(c,hz,f*.66*(1.-min(1.,A.a)*.6));
  mi=mist(P,D);if(mi>.01){mi=floor(mi*7.+.5)/7.;c=mix(c,mix(vec3(.47,.33,.86),vec3(.66,.50,.98),smoothstep(0.,60.,P.y)),mi);}}
 /* the line itself: heavy on what stands near, and never of one weight */
 float fa;float wob=B(fc*.0037+floor(D*.02)*.13);float r=
#ifdef LOW
.84*
#endif
mix(2.15,.72,smoothstep(5.,70.,D<=0.?200.:D))*sc*mix(.62,1.42,smoothstep(.38,.62,wob));if(ro(L.z,.5))r*=mix(.42,.7,smoothstep(9.,3.,D));float e=ed(v,r,fa,rd);vec3 ink=INK;e*=mix(1.,.62,smoothstep(40.,160.,fa));float ff=1.-exp(-max(0.,min(fa,3000.)-40.)/620.);ink=mix(ink,vec3(.34,.27,.58),ff*.9);c=mix(c,ink,e*(1.-min(1.,A.a)*.8)*(1.-ff*.40)*(ro(L.z,.2)&&D>1500.?0.:1.)*(D<=0.&&fa>5000.?0.:1.)*(1.-mi*.8));
`+SKY+` o=vec4(c,1.);}`,
astro:HD+`
/* 8: no pen line. soft sun, contact shade, sky light from above and warm bounce from below, coloured haze in layers */
vec3 sky(vec3 d){float y=d.y,w=smoothstep(-.3,1.,dot(normalize(d.xz+1e-4),normalize(sun.xz)));vec3 t=mix(mix(vec3(.78,.84,.98),vec3(1.,.80,.62),w),vec3(.42,.80,.93),smoothstep(-.02,.20,y));t=mix(t,vec3(.14,.47,.88),smoothstep(.15,.72,y));return t;}
#ifdef LOW
#define NS 7
#else
#define NS 18
#endif
float ao(vec3 P,vec3 N,float D){float s=0.;float a0=hs(gl_FragCoord.xy)*6.283,sz=1.+D*.03;vec3 T=normalize(abs(N.y)<.9?cross(N,vec3(0,1,0)):cross(N,vec3(1,0,0))),B=cross(N,T);for(int i=0;i<NS;i++){float t=(float(i)+.5)/float(NS),g=a0+float(i)*2.399;vec3 h=vec3(cos(g)*sqrt(1.-t*t),t,sin(g)*sqrt(1.-t*t));vec3 q=P+N*(.03+D*.001)+(T*h.x+N*h.y+B*h.z)*(.08+.9*t)*sz;vec4 c=vp*vec4(q,1.);vec2 u=c.xy/c.w*.5+.5;float d=texture(n,u).w,qd=length(q-cp);if(d>0.&&d<qd-.03*sz)s+=smoothstep(1.6*sz,.3*sz,qd-d);}return 1.-s/float(NS);}
void main(){vec4 A=texture(a,v),N=texture(n,v),L=texture(l,v);gl_FragDepth=texture(z,v).r;vec3 rd=ray(v),s=sky(rd);
 if(sp.z>.5){float r=length((v-sp.xy)*vec2(asp,1.));s+=vec3(1.,.60,.28)*exp(-r*5.)*.45;s=mix(s,vec3(1.,.97,.86),smoothstep(.052,.046,r));}
 vec3 c;float D=N.w;
 if(D<=0.)c=s;else{vec3 P=cp+rd*D,n0=N.xyz;if(!(dot(n0,n0)>.2))n0=vec3(0.,1.,0.);
  vec3 al=pow(A.rgb,vec3(2.2)),sk=vec3(.40,.57,1.),bo=vec3(1.,.62,.40),su=vec3(2.25,1.85,1.32);if(ro(L.z,.6)||ro(L.z,.8)){al=max(mix(vec3(dot(al,vec3(.3,.59,.11))),al,1.28),0.)*.74;}
  if(ro(L.z,.4)){c=mix(vec3(.66,.66,.90),vec3(1.,.95,.90),smoothstep(-.5,.7,n0.y+dot(n0.xz,normalize(sun.xz))*.5));}
  else{float k=D<140.&&!ro(L.z,.8)?mix(ao(P,n0,D),1.,smoothstep(90.,140.,D)):1.;k=mix(.32,1.,pow(k,1.3));
   vec3 am=mix(bo*.52,sk*.82,smoothstep(-.6,.9,n0.y))+.10;c=al*(am*k+su*L.x*.92);
   vec3 q=hp-P;float d=length(q);if(d<14.)c+=al*vec3(3.2,.5,.26)*max(0.,dot(n0,q/d)*.7+.3)/(1.+d*d*1.2);
   if(ro(L.z,.2)){float F=.10+.62*pow(1.-max(0.,-rd.y),4.);vec3 w=al*mix(.92,1.30,L.x);c=mix(w,pow(sky(reflect(rd,vec3(0,1,0))),vec3(2.2)),F*.62);}
   else if(!ro(L.z,.8)){float fr=pow(1.-max(0.,dot(n0,-rd)),3.);c+=al*sk*fr*.7*k;}
   c=mix(c,al*1.7,min(1.,A.a));c=c/(1.+max(0.,max(c.r,max(c.g,c.b))-.75)*.62);c=pow(clamp(c,0.,1.),vec3(.4545));float g=dot(c,vec3(.3,.59,.11));c=clamp(mix(vec3(g),c,1.12),0.,1.);}
  /* haze: first lilac, then the colour of the sky behind it */
  float f1=1.-exp(-max(0.,D-30.)/700.),f2=1.-exp(-max(0.,D-500.)/4200.),w=smoothstep(.2,1.,dot(normalize(rd.xz),normalize(sun.xz)));vec3 hz=mix(vec3(.60,.70,.95),vec3(.98,.76,.68),w);float em=1.-min(1.,A.a)*.6;if(!ro(L.z,.4)){c=mix(c,mix(hz,vec3(.62,.60,.90),.35),f1*.24*em);c=mix(c,hz,f2*.70*em);if(ro(L.z,.2))c=mix(c,s,smoothstep(900.,4600.,D));
  float m=mist(P,D);c=mix(c,mix(vec3(.50,.32,.86),vec3(.82,.58,.98),smoothstep(0.,70.,P.y)),m);}else c=mix(c,s,.12);}
 o=vec4(c,1.);}`};
