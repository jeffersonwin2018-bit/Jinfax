// Valle nevado de noche, pueblo con luces y un abeto encendido
const mat2 M2=mat2(.8,-.6,.6,.8);
float terr(vec2 x,int oc){vec2 p=x*.0052;float a=0.,b=1.;vec2 d=vec2(0);for(int i=0;i<oc;i++){vec3 n=nd(p);d+=n.yz;a+=b*n.x/(1.+dot(d,d));b*=.5;p=M2*p*2.;}
 float m=smoothstep(40.,330.,length((x-vec2(0,150))*vec2(1.,.62)));float pico=190.*exp(-pow(length((x-vec2(10,620))/vec2(190,170)),1.6));
 return a*150.*(.06+m)+pico*(.55+.6*a)-10.;}
float casa(vec3 p,out float ven){ // calle de casas en rejilla
 vec2 id=floor(p.xz/15.);float k=h2(id+4.);vec3 q=p;q.xz=(fract(p.xz/15.)-.5)*15.;q.xz-=(vec2(h2(id),h2(id+2.))-.5)*4.;q.xz*=ro(k*1.6);
 float al=3.4+3.*h2(id+7.);vec3 b=abs(q-vec3(0,al*.5,0))-vec3(2.7,al*.5,3.6);float d=length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.);
 vec2 t=vec2(abs(q.x),q.y-al-2.6);float te=max(dot(t,normalize(vec2(1.,1.05))),max(abs(q.z)-4.1,al-.1-q.y));
 float vis=step(.24,k)*step(length((p.xz-vec2(0,112))*vec2(1.,.8)),62.);ven=0.;
 if(vis<.5)return max(1.,p.y-12.);
 vec2 w=abs(q.x)>2.6?q.zy:q.xy;vec2 g=abs(fract(w/vec2(1.9,2.1)+vec2(.5,.1))-.5);if(q.y<al&&q.y>.9&&d<te&&abs(d)<.2&&g.x<.22&&g.y<.27&&h2(floor(w/vec2(1.9,2.1))+id*3.)>.22)ven=1.;
 return min(d,te);}
vec4 mapa(vec3 p,int oc){float h=terr(p.xz,oc);float d=(p.y-h)*.62,m=0.,v=0.;
 if(length(p.xz-vec2(0,112))<90.){float g=terr((floor(p.xz/15.)+.5)*15.,4);float c=casa(p-vec3(0,g-.6,0),v);c*=.62;if(c<d){d=c;m=1.;}
  vec3 q=p-vec3(0,terr(vec2(0,96),4),96);float y=q.y;if(y>-1.&&y<29.){float ca=(1.-y/27.)*7.4*(.72+.28*fract(-y/3.4))+.45*(n3(q*2.3)-.5);float a=(length(q.xz)-max(ca,.05))*.55;if(a<d){d=a;m=2.;}}else d=min(d,max(.6,length(q-vec3(0,14,0))-17.));}
 return vec4(d,m,v,h);}
vec3 cielo(vec3 r){vec3 L=normalize(vec3(-.35,.42,.8));float mo=max(dot(r,L),0.);vec3 c=mix(vec3(.018,.034,.075),vec3(.004,.008,.022),sat(r.y*2.));
 float n=fb2(r.xz/(r.y+.25)*1.6+vec2(T*.02,0));c+=vec3(.05,.085,.15)*smoothstep(.42,.85,n)*(.35+1.8*pow(mo,7.));c+=vec3(.5,.65,.9)*(.35*pow(mo,28.)+.9*smoothstep(.9994,.9997,mo));
 vec2 s=r.xy/r.z*170.;float e=h2(floor(s));c+=step(.9965,e)*smoothstep(.45,0.,length(fract(s)-.5))*smoothstep(.62,.4,n)*.8*(.6+.4*sin(T*3.+e*900.));
 // aurora tenue
 float au=fb2(vec2(r.x/r.z*2.6+T*.03,1.));float ay=r.y/r.z-.42-.17*au;c+=vec3(.05,.5,.32)*exp(-abs(ay)*(ay>0.?7.:26.))*(.3+.7*fb2(vec2(r.x/r.z*13.+T*.12,3.)))*.3;return c;}
void main(){vec2 q=(gl_FragCoord.xy+J)/R,uv=(gl_FragCoord.xy+J-.5*R)/R.y;float por=step(R.x,R.y);uv*=mix(1.,1.18,por);
 float k=T/D;vec3 ro_=vec3(-30.+22.*k,17.+12.*k,-128.+52.*k);ro_.y+=terr(vec2(0,96),4)+4.;ro_.y=max(ro_.y,terr(ro_.xz,6)+7.);vec3 ta=vec3(3,terr(vec2(0,96),4)+38.+10.*k,130);
 vec3 f=normalize(ta-ro_),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r);vec3 rd=normalize(uv.x*r+uv.y*u+1.35*f);
 vec3 L=normalize(vec3(-.35,.42,.8));float t=1.;vec4 m=vec4(0);bool hit=false;vec3 glow=vec3(0);
 vec3 arb=vec3(0,terr(vec2(0,96),4),96);
 for(int i=0;i<230;i++){vec3 p=ro_+rd*t;m=mapa(p,t<160.?7:5);if(m.x<.0016*t){hit=true;break;}
  t+=m.x;if(t>1500.||p.y>420.)break;}
 vec3 c=cielo(rd);if(hit){vec3 p=ro_+rd*t;float e=max(.02,.0016*t);vec2 h=vec2(e,-e);vec3 n=normalize(h.xyy*mapa(p+h.xyy,9).x+h.yyx*mapa(p+h.yyx,9).x+h.yxy*mapa(p+h.yxy,9).x+h.xxx*mapa(p+h.xxx,9).x);
  float s=1.,z=1.5;for(int i=0;i<34;i++){float d=mapa(p+n*.2+L*z,5).x;s=min(s,14.*d/z);z+=clamp(d,.8,22.);if(s<.01||z>420.)break;}s=sat(s);
  float ao=sat(.35+.65*mapa(p+n*2.,5).x/1.4);float dif=sat(dot(n,L)),ama=.5+.5*n.y;vec3 al;float ni=smoothstep(.56,.76,n.y+.18*(fb2(p.xz*.16)-.5));
  al=mix(vec3(.045,.05,.06)*(.5+fb2(p.xy*.25)),vec3(.74,.8,.9),ni);if(m.y>.5&&m.y<1.5)al=mix(vec3(.09,.062,.05),vec3(.8,.85,.95),smoothstep(.3,.6,n.y));if(m.y>1.5)al=mix(vec3(.012,.035,.022),vec3(.7,.78,.88),smoothstep(.25,.75,n.y+.3*n3(p*3.)));
  c=al*(vec3(.42,.58,.95)*1.7*dif*s+vec3(.035,.06,.12)*ama*ao+vec3(.03,.05,.09)*sat(dot(n,normalize(vec3(L.x*-1.,.1,-L.z))))*ao);
  vec3 H=normalize(L-rd);c+=ni*vec3(.5,.65,1.)*pow(sat(dot(n,H)),60.)*s*.35;c+=ni*step(.994,h2(floor(p.xz*5.)))*s*vec3(.6,.75,1.)*.5*smoothstep(130.,20.,t);
  // luz cálida del pueblo sobre la nieve
  float dv=length((p-vec3(0,arb.y+2.,112))*vec3(1.,1.6,.85));c+=al*vec3(1.,.47,.13)*(2.6*exp(-dv*.036))*ao*(.35+.65*fb2(p.xz*.09))*(.93+.07*sin(T*5.));float da=length(p-arb-vec3(0,9,0));c+=al*vec3(1.,.6,.22)*3.6*exp(-da*.13);
  if(m.z>.5)c=vec3(1.,.4,.09)*(5.+4.*h2(floor(p.xz/15.)))*(.92+.08*sin(T*7.+p.x));
  if(m.y>1.5){vec3 g=p-arb;vec2 l=vec2(atan(g.x,g.z)*5.,g.y*1.15+atan(g.x,g.z)*.8);vec2 id=floor(l);float b=smoothstep(.34,.06,length(fract(l)-.5));float hh=h2(id);vec3 co=hh<.6?vec3(1.,.62,.2):hh<.8?vec3(1.,.12,.06):vec3(.15,.85,.3);c+=co*b*13.*(.55+.45*sin(T*2.5+hh*40.));}
  float nb=1.-exp(-pow(t*.0017,1.4));c=mix(c,mix(vec3(.018,.034,.07),vec3(.1,.15,.25),pow(sat(dot(rd,L)),4.)),nb);}
 // halos: abeto, estrella y niebla dorada
 vec3 e1=arb+vec3(0,28.4,0);float z1=dot(e1-ro_,f);vec2 pe=vec2(dot(e1-ro_,r),dot(e1-ro_,u))/z1*1.35;vec2 de=uv-pe;float le=length(de);c+=vec3(1.,.8,.42)*(.0007/(le*le+.0003)+.02/(abs(de.x)*160.+1.)/(abs(de.y)*22.+.35)+.02/(abs(de.y)*160.+1.)/(abs(de.x)*22.+.35))*(.9+.1*sin(T*4.));
 vec3 e2=arb+vec3(0,8,12);vec2 pc=vec2(dot(e2-ro_,r),dot(e2-ro_,u))/dot(e2-ro_,f)*1.35;c+=vec3(1.,.46,.13)*.2*exp(-length((uv-pc)*vec2(.8,1.7))*5.);
 // ventisca que baja por la montaña
 float vb=fb2(uv*vec2(2.2,3.4)+vec2(-T*.32,T*.1))*fb2(uv*vec2(5.,7.)+vec2(-T*.6,T*.2)+4.);c=mix(c,vec3(.1,.145,.24),sat(vb*1.5-.12)*.55*smoothstep(-.6,.3,uv.y+.2));
 c+=vec3(.7,.82,1.)*nieve(uv*1.9,T*.7,vec2(.62,.7),.5)*.5;
 O=vec4(grado(c*.4,q),1);}
