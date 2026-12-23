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
 if(uD.y>.003){vec3 w=D<=0.?mix(mix(vec3(1.,.74,.38),vec3(.99,.56,.46),smoothstep(-.02,.16,rd.y)),vec3(.36,.38,.74),smoothstep(.12,.62,rd.y)):c*vec3(1.05,.86,.80)+vec3(.045,.012,.03);w=mix(w,vec3(1.,.90,.58),dk*step(D,0.));c=mix(c,w,uD.y*(1.-gE));}
 if(uD.x>.003){vec3 w;if(D<=0.){w=mix(vec3(.20,.24,.52),vec3(.035,.05,.21),smoothstep(-.02,.55,rd.y));vec3 g=rd*70.,id=floor(g);float h=fract(sin(dot(id,vec3(12.99,78.23,37.7)))*43758.5);w+=step(.972,h)*smoothstep(.30*fract(h*91.)+.08,.02,length(fract(g)-.5))*(.7+.3*sin(uT*2.+h*90.))*smoothstep(.02,.2,rd.y);float mo=length((v-sp.xy)*vec2(asp,1.)),mb=length((v-sp.xy-vec2(.017,.012))*vec2(asp,1.));if(sp.z>.5){w+=vec3(.30,.34,.55)*exp(-mo*9.)*.6;w=mix(w,vec3(1.,.97,.84),smoothstep(.053,.0515,mo)*smoothstep(.0455,.047,mb));}}
  else{float la=0.;if(!ro(L.z,.4)){la=smoothstep(13.,1.,distance(P,uPl))*.9;for(int i=0;i<8;i++){float q=distance(P.xz,uC[i].xy);la=max(la,smoothstep(uC[i].z,uC[i].z*.1,q)*.72*smoothstep(1.,-.1,(P.y-cp.y)*.0-0.+.0));}la=floor(la*6.+.5)/6.;}w=mix(c*vec3(.34,.42,.80)+vec3(.015,.025,.07),c*vec3(1.02,.80,.58),la);w=mix(w,A.rgb*1.15,gE);}c=mix(c,w,uD.x);}
 if(uD.z>.003){c=mix(c,c*vec3(.74,.80,.88)+.02,uD.z);for(int i=0;i<2;i++){float z=i==0?46.:84.;vec2 w=vec2((v.x+v.y*.07)*asp*z,v.y);float h=hs(vec2(floor(w.x),float(i)+3.)),y=fract(w.y*(1.1+float(i)*.5)+uT*(1.9+h)+h*9.);c=mix(c,vec3(.88,.96,1.),step(.45,h)*smoothstep(.16,.04,abs(fract(w.x)-.5))*smoothstep(.84,.99,y)*uD.z*.55);}}}
`;
export const COMP={
/* 7: flat colour, one hard shadow, pen line from id/normal/depth breaks. colours and sky of 8 */
sable:HD+`
vec3 sky(vec3 d){float y=d.y;vec3 h=mix(vec3(.80,.95,.93),vec3(1.,.93,.76),smoothstep(-.2,1.,dot(normalize(d.xz+1e-4),normalize(sun.xz))));vec3 t=mix(h,vec3(.60,.90,.92),smoothstep(.0,.12,y));t=mix(t,vec3(.27,.74,.92),smoothstep(.10,.36,y));t=mix(t,vec3(.12,.52,.86),smoothstep(.34,.95,y));return t;}
float ed(vec2 p,float r,out float far,vec3 V){vec4 n0=texture(n,p),l0=texture(l,p);float d0=n0.w,e=0.;float D=d0<=0.?2e4:d0;far=D;bool g0=ro(l0.z,.8);
#ifdef LOW
for(int i=0;i<4;i++){vec2 q=p+vec2(i<2?1.:-1.,i%2==0?1.:-1.)*px*r*.75;
#else
for(int i=0;i<8;i++){float t=float(i)*.7854;vec2 q=p+vec2(cos(t),sin(t))*px*r;
#endif
 vec4 n1=texture(n,q),l1=texture(l,q);float d1=n1.w<=0.?2e4:n1.w;far=min(far,d1);if(g0||ro(l1.z,.8))continue;float idd=abs(l0.y-l1.y)>.0055?1.:0.;float g=max(.06,abs(dot(n0.xyz,V))),cl=min(D,d1),br=abs(d1-D)*g/cl;float dd=smoothstep(.035,.06,br);float nn=smoothstep(.42,.62,1.-dot(n0.xyz,n1.xyz))*(1.-smoothstep(38.,60.,cl));bool cloudy=ro(l0.z,.4)&&ro(l1.z,.4);e=max(e,max(max(dd,nn),idd*(cloudy?0.:1.)*(cl<45.?1.:step(.02,abs(d1-D)/cl))));}return e;}
void main(){vec4 A=texture(a,v),N=texture(n,v),L=texture(l,v);gl_FragDepth=texture(z,v).r;vec3 rd=ray(v),s=sky(rd);if(sp.z>.5){float r=length((v-sp.xy)*vec2(asp,1.));s=mix(s,vec3(1.,.97,.80),smoothstep(.047,.0455,r));}
 vec3 c;float D=N.w,mi=0.;vec3 P=cp+rd*D;
 if(D<=0.){c=s;}else if(ro(L.z,.4)){c=A.rgb;}else{
  float li=smoothstep(.17,.20,L.x);
  vec3 shc=vec3(.63,.54,.84),suc=vec3(1.04,1.02,.98);float half2=smoothstep(.55,.57,L.x);
  vec3 lit=A.rgb*suc*mix(.95,1.,half2),sha=A.rgb*shc*(.93+.10*step(.5,N.y))+vec3(.02,.03,.06);c=mix(sha,lit,li);
  vec3 q=P-hp;float hd=length(q);if(hd<9.){float g=step(hd+dot(N.xyz,q/(hd+.01))*.5,1.5);c=mix(c,A.rgb*vec3(1.2,.8,.7)+hpc*.12,g*.7*(1.-li));}
  float hv=step(.80,fract((gl_FragCoord.x+gl_FragCoord.y)/(9.*sc)));float zone=step(L.x,.165)*step(.012,L.x);if(!ro(L.z,.6)&&!ro(L.z,.8))c=mix(c,c*.72,hv*zone*step(D,16.)*.8);
  if(ro(L.z,.2)){c=mix(A.rgb,A.rgb*vec3(.74,.72,.92),(1.-li)*.8);}
  c=mix(c,A.rgb*1.05,min(1.,A.a*1.3));
  float f=1.-exp(-max(0.,D-90.)/2500.);vec3 hz=mix(vec3(.66,.88,.96),vec3(1.,.88,.74),smoothstep(.5,1.,dot(rd,normalize(vec3(sun.x,.05,sun.z)))));c=mix(c,hz,f*.80*(1.-min(1.,A.a)*.6));
  if(ro(L.z,.2))c=mix(c,s,smoothstep(900.,4600.,D));
  mi=mist(P,D);if(mi>.01){mi=floor(mi*7.+.5)/7.;c=mix(c,mix(vec3(.47,.33,.86),vec3(.66,.50,.98),smoothstep(0.,60.,P.y)),mi);}}
 float fa;float r=mix(1.25,.62,smoothstep(8.,60.,D<=0.?200.:D))*sc;float e=ed(v,r,fa,rd);vec3 ink=vec3(.21,.11,.25);e*=mix(1.,.55,smoothstep(28.,95.,fa));float ff=1.-exp(-max(0.,min(fa,3000.)-25.)/420.);ink=mix(ink,vec3(.45,.46,.68),ff*.9);c=mix(c,ink,e*(1.-min(1.,A.a)*.8)*(1.-ff*.45)*(ro(L.z,.2)&&D>1500.?0.:1.)*(D<=0.&&fa>5000.?0.:1.)*(1.-mi*.8));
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
