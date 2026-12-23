// Santuario (T0 = figura del Ángel, asomada detrás de la puerta): puerta colosal, izquierda fuego / derecha hielo; se abre y deja salir la luz. Un hombre diminuto delante.
uniform float P0;
float abre(){return smoothstep(.8,D*.78,T);}
float cx(vec3 p){return 0.;}
float caja(vec3 p,vec3 b){p=abs(p)-b;return length(max(p,0.))+min(max(p.x,max(p.y,p.z)),0.);}
vec2 mapa(vec3 p){vec2 o=vec2(p.y-.25*fb2(p.xz*.35)*smoothstep(1.5,7.,abs(p.x)),0.);float L=step(p.x,0.);
 // acantilados laterales
 float ro1=fb3(vec3(p.x*.12,p.y*.1,p.z*.12))*9.+ (L>.5?abs(fract(p.y*.09+.4*n3(p*.15))-.5)*1.6:abs(fract((p.x+p.z)*.13+.3*n3(p*.1))-.5)*2.4);
 float ac=(13.5+ .22*max(0.,-(p.z-6.))*.4 -abs(p.x))+ro1*.75-5.2;ac=max(ac*.55,-40.+p.y*.0);if(ac<o.x)o=vec2(ac,L>.5?1.:2.);
 // marco
 vec3 q=p;q.x=abs(q.x);float H=21.;float ma=max(caja(q-vec3(0,H*.5+1.,10.),vec3(12.5,H*.5+3.5,1.8)),-caja(q-vec3(0,(H-3.6)*.5,10.),vec3(6.3,(H-3.6)*.5,4.)));ma=max(ma,-(length(vec2(q.x,q.y-H+3.6))-6.3)*1.);
 float an=abs(length(vec2(q.x,max(q.y-H+3.6,0.)))-8.2)-.35;ma=min(ma,max(an,abs(p.z-8.1)-.35));float es=abs(length(vec2(q.x,max(q.y-H+3.6,0.)))-10.3)-.18;ma=min(ma,max(es,abs(p.z-8.1)-.25));
 ma-=.1*(fb3(p*1.6)-.4);if(ma<o.x)o=vec2(ma*.75,L>.5?1.:2.);
 // hojas
 float a=abre()*5.4;vec3 h=q-vec3(3.2+a,12.,10.4);float ho=max(caja(h,vec3(3.2,13.,.55)),length(vec2(q.x-a,max(q.y-H+3.6,0.)))-6.35);vec2 g=vec2(h.x,h.y);float re=min(abs(abs(g.x)-2.5)-.12,abs(fract(g.y/3.1)-.5)*3.1-.13);re=min(re,abs(length(vec2(g.x,mod(g.y,6.2)-3.1))-1.35)-.12);ho=min(ho,max(max(re,caja(h,vec3(2.9,12.9,.95))),length(vec2(q.x-a,max(q.y-H+3.6,0.)))-6.));if(ho<o.x)o=vec2(ho*.8,L>.5?3.:4.);
 // escalones
 float st=caja(p-vec3(0,0,8.4),vec3(7.6,.28,2.));st=min(st,caja(p-vec3(0,0,6.6),vec3(8.4,.14,1.6)));if(st<o.x)o=vec2(st,5.);
 // hombre con capa
 vec3 m=p-vec3(0,0,-3.2+T*.22);if(length(m-vec3(0,1,0))<3.){float pa=sin(T*2.6);float y=m.y;float w=mix(.56,.25,smoothstep(.0,1.45,y));vec3 c=m;c.x+=.05*pa*(1.-y*.6);c.z+=.1*sin(y*3.-T*2.)*(1.-y*.6);float cu=max(length(c.xz*vec2(1.,1.25))-w-.03*sin(atan(c.x,c.z)*9.+y)*(1.-y*.6),abs(y-.78)-.76);cu=min(cu,length((m-vec3(0,1.62,.03))*vec3(1.05,.85,1.))-.2);cu=min(cu,length((m-vec3(0,1.38,0))*vec3(.55,1.2,1.))-.2);cu=min(cu,max(length((m-vec3(.62,0,.1)).xz+vec2(-.03,.0)*y)-.028,abs(y-1.05)-1.05));if(cu*.6<o.x)o=vec2(cu*.6,6.);}
 return o;}
void main(){vec2 q=(gl_FragCoord.xy+J)/R,uv=(gl_FragCoord.xy+J-.5*R)/R.y;float por=step(R.x,R.y);float k=T/D;
 vec3 ro_=vec3(0,2.1+1.1*k,-17.+4.2*k);if(por>.5)ro_.z-=9.;vec3 f=normalize(vec3(0,8.3-1.*k-por*.6,10.)-ro_),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r);vec3 rd=normalize(uv.x*r+uv.y*u+1.02*f);
 float A=abre(),bri=.18+1.25*A;float t=.3;vec2 m;bool hit=false;for(int i=0;i<170;i++){m=mapa(ro_+rd*t);if(m.x<.0009*t){hit=true;break;}t+=m.x*.85;if(t>75.)break;}
 float tr=.5+.5*fb2(uv*3.+vec2(0,-T*.2));vec3 fon=mix(vec3(1.,.6,.24),vec3(1.,.9,.7),smoothstep(.5,.05,length((uv-vec2(0,.05))*vec2(1.6,1.))))*bri*(.75+1.*fb2(uv*vec2(5.,3.)+vec2(0,-T*.25)));{vec3 pl=ro_+rd*((26.-ro_.z)/max(rd.z,.05));float hx=pl.x/47.+.352,hy=.300-(pl.y-14.6-.25*sin(T*.5))/32.1;vec2 w=vec2(hx,1.-hy);vec4 an=(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.)?textureLod(T0,w,.6):vec4(0);float nb=fb2(vec2(hx*7.-T*.05,hy*9.+T*.03));an.a*=smoothstep(.58,.44,hy+(nb-.5)*.16);vec3 ac=pow(an.rgb,vec3(1.75))*vec3(1.08,.80,.50);float bo=sat(an.a-textureLod(T0,w+vec2(.004,.010),1.5).a);fon=mix(fon,ac*bri*.86+vec3(1.,.8,.5)*bo*bri*.8,an.a*.95*smoothstep(.18,.62,A));}vec3 cie=mix(vec3(.12,.045,.02),vec3(.02,.05,.12),smoothstep(-.5,.5,uv.x))*(.5+fb2(uv*2.5+T*.04));
 vec3 c=fon;bool dentro=false;if(hit){vec3 p=ro_+rd*t;vec2 h=vec2(.0015,-.0015)*max(1.,t*.25);vec3 n=normalize(h.xyy*mapa(p+h.xyy).x+h.yyx*mapa(p+h.yyx).x+h.yxy*mapa(p+h.yxy).x+h.xxx*mapa(p+h.xxx).x);
  float ao=1.;{float o=0.,w=1.;for(int i=1;i<5;i++){float e=.32*float(i);o+=(e-mapa(p+n*e).x)*w;w*=.6;}ao=sat(1.-.62*o);}
  float L=smoothstep(.6,-.6,p.x);vec3 lu=vec3(0,6.5,11.)-p;float dl=length(lu);lu/=dl;vec3 lf=vec3(-9,3.,-1)-p,lh=vec3(9,7.,-2)-p;float df=length(lf),dh=length(lh);lf/=df;lh/=dh;float fl=.86+.14*sin(T*9.)*sin(T*5.3);
  bool fu=m.y==1.||m.y==3.,hi=m.y==2.||m.y==4.;vec3 al=vec3(.5,.56,.64),em=vec3(0);float sp=.2;
  if(m.y<.5||m.y==5.){al=mix(vec3(.5,.62,.78),vec3(.1,.075,.07),L*.9);sp=.5;}
  if(fu){al=vec3(.055,.042,.04)*(.6+fb3(p*2.));float a1=fb3(p*vec3(.34,.2,.34)+vec3(0,-T*.05,0)),v=smoothstep(.026,.0,abs(a1-.5));v*=smoothstep(.35,.7,fb3(p*.16+vec3(0,-T*.06,4.)))*1.7;em=vec3(1.,.21,.025)*v*7.*fl+vec3(1.,.55,.13)*pow(v,3.)*2.2;sp=.25;}
  if(hi){float f1=fb3(p*vec3(.9,.35,.9));al=mix(vec3(.05,.17,.34),vec3(.4,.62,.8),smoothstep(.3,.75,f1+.25*n.y));float cr=smoothstep(.016,.0,abs(fb3(p*.5+9.)-.5))*smoothstep(.4,.7,fb3(p*.2));em=vec3(.03,.16,.45)*(.16+.6*pow(1.-sat(dot(n,-rd)),2.))+vec3(.3,.7,1.)*cr*.42;if(m.y==4.)em*=1.7;sp=1.1;}
  if(m.y>5.5){al=vec3(.018,.016,.02);sp=.12;}
  vec3 v=-rd;c=al*(vec3(.05,.06,.1)*ao);vec3 H=normalize(lf+v);c+=(al*sat(dot(n,lf))+sp*.5*pow(sat(dot(n,H)),34.))*vec3(1.,.33,.07)*60.*fl/(4.+df*df)*ao;H=normalize(lh+v);c+=(al*sat(dot(n,lh))+sp*pow(sat(dot(n,H)),46.))*vec3(.22,.55,1.)*30./(4.+dh*dh)*ao;H=normalize(lu+v);
  float vis=smoothstep(.0,.9,A*5.4+1.2-abs(p.x)*smoothstep(12.,-14.,p.z)*.55);if(p.z<9.5)c+=(al*sat(dot(n,lu)*.8+.2)+sp*pow(sat(dot(n,H)),26.))*vec3(1.,.82,.55)*bri*68./(14.+dl*dl)*vis*ao;c+=em;
  if(m.y<.5||m.y==5.){vec3 rr=reflect(rd,n);float fr=.06+.6*pow(1.-sat(dot(n,v)),4.);float tp=(9.8-p.z)/max(rr.z,.05);vec3 pr=p+rr*tp;float ha=smoothstep(A*5.4+.25,A*5.4-.3,abs(pr.x+(.35*(fb2(p.xz*2.)-.5))))*step(pr.y,17.);c+=fr*ha*vec3(1.,.84,.58)*bri*1.6*step(0.,rr.z);c+=fr*.4*mix(vec3(.2,.5,1.),vec3(1.,.25,.04),L)*smoothstep(3.,9.,abs(pr.x));}
  c=mix(c,cie*.8,1.-exp(-pow(t*.021,2.)));}else if(abs(rd.x/rd.z)*30.>7.||rd.y>.75)c=cie;
 // rayos volumétricos desde la abertura
 vec3 lc=vec3(0,7.5,10.);vec2 pl=vec2(dot(lc-ro_,r),dot(lc-ro_,u))/dot(lc-ro_,f)*1.02;float vol=0.;float jt=h2(gl_FragCoord.xy+J*50.);for(int i=0;i<20;i++){float z=mix(1.,min(t,27.),(float(i)+jt)/20.);vec3 p=ro_+rd*z;vec3 d=p-lc;float w=A*5.4+.1+max(0.,9.-p.z)*.13*A;float e=smoothstep(w,w*.35,abs(p.x))*smoothstep(21.,8.,p.y)*step(p.z,10.);vol+=e*(.35+.9*n3(p*.5+vec3(0,-T*.25,T*.5)))/(1.+.02*dot(d,d));}c+=vec3(1.,.8,.5)*vol/20.*bri*.3;
 vec2 dl=uv-pl;c+=vec3(1.,.82,.55)*A*A*.07/(dot(dl*vec2(1.,.55),dl*vec2(1.,.55))*8.+.16);c+=vec3(1.,.9,.7)*exp(-abs(dl.x)*mix(260.,30.,A))*smoothstep(.42,.05,abs(dl.y))*(1.-A)*smoothstep(.2,1.,T)*1.3;
 // brasas a la izquierda, nieve a la derecha
 for(int i=0;i<46;i++){float a=float(i),li=fract(T*.11*(1.+h1(a))+h1(a+2.));vec2 po=vec2(mix(-1.05,.12,h1(a+4.))+.09*sin(T*1.6+a)+li*.16,-.6+li*1.25);if(por>.5)po.x*=.42;vec2 d=uv-po;c+=vec3(1.,.38,.07)*.0000135*(1.+2.*h1(a+6.))/(dot(d,d)+.0000045)*sin(li*3.14);}
 c+=vec3(.6,.8,1.)*nieve(uv*1.4,T*.7,vec2(.45,.7),.5)*.42*smoothstep(-.12,.3,uv.x*(1.+por*1.5));
 c+=vec3(1.,.93,.8)*smoothstep(D-.9,D,T)*2.2*P0;
 O=vec4(grado(c*.5,q),1);}
