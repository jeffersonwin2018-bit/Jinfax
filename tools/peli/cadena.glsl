// Cadena de hierro tensa hundida en el hielo. P=0 tensión; P=1 se calienta y revienta en t=1.9
uniform float P;
float tor(vec3 p,float l,float r1,float r2){p.y-=clamp(p.y,-l,l);return length(vec2(length(p.xy)-r1,p.z))-r2;}
float tt(){return P>.5?T:T;}
float roto(){return P>.5?max(0.,T-1.9):0.;}
float suelo(vec3 p){return p.y+1.5-.55*fb2(p.xz*.55)-.12*n2(p.xz*2.6)+ .35*exp(-abs(p.z)*1.1);}
float cad(vec3 p,out float id){ // eje x
 float vib=(P>.5?.012+.035*smoothstep(0.,1.9,T):.02*exp(-mod(T,3.4)*1.3)+.004);p.y+=vib*sin(p.x*2.2+T*46.)*exp(-abs(p.x)*.1);p.y+=.028*p.x*p.x*(P>.5?.05:.16)*(1.+.25*sin(T*.9))-.05;
 float b=roto(),s0=sign(p.x),lx=abs(p.x);if(b>0.){float s=s0;p.x-=s*(b*1.5);p.y+=b*b*.5;p.xy*=ro(s*b*.42);}
 float pa=1.18;float i=round(p.x/pa);i=clamp(i,-9.,9.);float d=1e3;id=0.;
 for(float k=-1.;k<=1.;k++){float j=i+k;vec3 q=p-vec3(j*pa,0,0);if(b>0.&&j*s0<.5)continue;float an=mod(j,2.)*1.5708+.32*sin(j*2.7)+.2;q.yz*=ro(an);float e=tor(q.yxz,.42,.36,.145);if(e<d){d=e;id=j;}}
 if(b>0.)d=min(d,lx+.08);return d;}
vec2 mapa(vec3 p){float id;float d=cad(p,id);if(d<.12)d-=.018*(fb3(p*7.)-.5)+.006*n3(p*38.);float s=suelo(p);
 // carámbanos y costra
 return d<s?vec2(d,1.+id*.01):vec2(s*.8,0.);}
void main(){vec2 q=(gl_FragCoord.xy+J)/R,uv=(gl_FragCoord.xy+J-.5*R)/R.y;float por=step(R.x,R.y);float k=T/D;
 vec3 ro_=P>.5?vec3(.35,.5,3.5-.35*k):vec3(-2.7+2.1*k,.55+.35*k,4.3-.6*k);vec3 ta=P>.5?vec3(0,.04,0):vec3(.1+.25*k,.02,0);if(por>.5){ro_.z*=P>.5?1.95:1.6;}
 float imp=P>.5?exp(-abs(T-1.93)*6.)*.05*step(1.9,T):0.;ro_.xy+=imp*vec2(sin(T*91.),cos(T*77.));
 vec3 f=normalize(ta-ro_),r=normalize(cross(vec3(.05,1,0),f)),u=cross(f,r);float fo=1.55;vec3 rd=normalize(uv.x*r+uv.y*u+fo*f);
 float foc=length(ta-ro_)-.3;vec2 le=vec2(h2(gl_FragCoord.xy+J*71.),h2(gl_FragCoord.yx+J*33.));float an=le.x*6.283,ra=sqrt(le.y)*.045;vec3 pf=ro_+rd*foc/dot(rd,f);ro_+=(r*cos(an)+u*sin(an))*ra;rd=normalize(pf-ro_);
 float cal=P>.5?smoothstep(.1,1.85,T):0.,b=roto();vec3 Lm=normalize(vec3(-.5,.65,-.75)),Pf=vec3(2.6,-.3,2.4);float fl=.85+.15*sin(T*11.)*sin(T*7.3);
 float t=.4;vec2 m;bool hit=false;for(int i=0;i<150;i++){m=mapa(ro_+rd*t);if(m.x<.0007*t){hit=true;break;}t+=m.x*.8;if(t>26.)break;}
 vec3 bg=mix(vec3(.006,.01,.024),vec3(.022,.04,.085),smoothstep(-.3,.5,uv.y+.25*fb2(uv*2.+T*.05)));bg+=vec3(.12,.2,.36)*.4*exp(-length(uv-vec2(-.42,.36))*2.6);bg+=vec3(.5,.17,.03)*.35*exp(-length(uv-vec2(.7,-.2))*2.4)*fl;
 vec3 c=bg;if(hit){vec3 p=ro_+rd*t;vec2 h=vec2(.0012,-.0012)*max(1.,t*.4);vec3 n=normalize(h.xyy*mapa(p+h.xyy).x+h.yyx*mapa(p+h.yyx).x+h.yxy*mapa(p+h.yxy).x+h.xxx*mapa(p+h.xxx).x);
  float s=1.,z=.05;for(int i=0;i<26;i++){float d=mapa(p+Lm*z).x;s=min(s,9.*d/z);z+=clamp(d,.04,.4);if(s<.01||z>6.)break;}s=sat(s);float ao=1.;{float o=0.,w=1.;for(int i=1;i<5;i++){float e=.09*float(i);o+=(e-mapa(p+n*e).x)*w;w*=.62;}ao=sat(1.-2.1*o);}
  vec3 v=-rd,al,F0;float ru;bool fe=m.y>.5;float ice=0.;
  if(fe){float ox=fb3(p*5.+3.),ox2=n3(p*22.);al=mix(vec3(.055,.05,.05),vec3(.26,.095,.032),smoothstep(.35,.68,ox)*(.55+.6*ox2));F0=mix(vec3(.4,.38,.36),vec3(.05,.035,.03),smoothstep(.35,.62,ox));ru=mix(.3,.85,smoothstep(.3,.6,ox));ice=smoothstep(.45,.8,n.y+.7*(fb3(p*3.4)-.5))*(1.-cal*.95*exp(-abs(p.x)*.6));al=mix(al,vec3(.72,.8,.9),ice);F0=mix(F0,vec3(.04),ice);ru=mix(ru,.55,ice);}
  else{al=vec3(.68,.77,.9);F0=vec3(.04);ru=.5;}
  vec3 lf=Pf-p;float df=length(lf);lf/=df;vec3 lz[3];vec3 lc[3];lz[0]=Lm;lc[0]=vec3(.42,.6,1.)*(fe?3.6:1.25)*s;lz[1]=lf;lc[1]=vec3(1.,.42,.12)*(fe?15.:4.5)*fl/(1.+df*df);lz[2]=normalize(vec3(.3,.5,1.));lc[2]=vec3(.1,.14,.24)*.4;
  c=al*vec3(.03,.045,.085)*ao*(.6+.6*n.y);for(int i=0;i<3;i++){vec3 H=normalize(lz[i]+v);float nl=sat(dot(n,lz[i])),nh=sat(dot(n,H)),nv=sat(dot(n,v))+.02,a=ru*ru,d=nh*nh*(a*a-1.)+1.,D_=a*a/(3.14*d*d),kk=(ru+1.)*(ru+1.)/8.,G=nl*nv/((nl*(1.-kk)+kk)*(nv*(1.-kk)+kk));vec3 F=F0+(1.-F0)*pow(1.-sat(dot(H,v)),5.);c+=lc[i]*nl*(al*.32+D_*G*F/(4.*nl*nv+.02))*mix(ao,1.,.4);}
  float gl=fe?0.:step(.985,h2(floor(p.xz*70.)))*s;c+=gl*vec3(.7,.85,1.)*.7;
  if(fe&&cal>0.){float w=exp(-pow(abs(p.x+(b>0.?-sign(p.x)*b*1.5:0.))*.95,2.)*1.5);float he=cal*w*(b>0.?exp(-b*.7):1.);float gr=fb3(p*6.);float ve=smoothstep(.035,.0,abs(gr-.5))*smoothstep(.35,1.,cal);c=mix(c,c*.35,he);c+=he*he*vec3(1.,.13,.012)*1.7*(.25+1.1*gr*gr)+ve*w*vec3(1.,.42,.08)*5.*cal*cal;}
  if(cal>0.)c+=al*vec3(1.,.32,.06)*cal*2.4*exp(-b*1.5)/(1.+3.*dot(p,p))*(fe?.25:1.);
  c=mix(c,bg,1.-exp(-pow(t*.075,2.4)));}
 // estallido: chispas y esquirlas en pantalla
 if(P>.5){float gl=cal*cal*.34*exp(-b*3.)+(b>0.?exp(-b*9.)*3.2:0.);c+=vec3(1.,.5,.16)*gl*.12/(dot(uv,uv)*7.+.07);
  if(b>0.)for(int i=0;i<130;i++){float a=float(i);vec2 di=vec2(cos(a*2.399),sin(a*2.399)*.8+.25)*(.35+1.7*h1(a));float bf=1.-exp(-b*2.6);vec2 po=di*bf*.95-vec2(0,.42*b*b),ve=normalize(di*exp(-b*2.6)*2.4-vec2(0,.84*b)+1e-4);vec2 d=uv-po;float al=dot(d,ve);d-=ve*clamp(al,-.035*exp(-b*1.6),.0);float vi=exp(-b*(1.1+2.2*h1(a+7.)));vec3 co=h1(a+3.)>.3?vec3(1.,.5,.13):vec3(.55,.8,1.)*.6;c+=co*vi*.000016*(1.+3.*h1(a+9.))/(dot(d,d)+.0000045);}}
 c+=vec3(.6,.75,1.)*nieve(uv*1.5,T*.8,vec2(1.05,.5),.45)*.3;
 for(int i=0;i<16;i++){float a=float(i),li=fract(T*.16*(1.+h1(a))+h1(a+2.));vec2 po=vec2(mix(-1.,1.,h1(a+4.))-li*.7+.07*sin(T*2.+a),-.55+li*1.2);float d=length(uv-po);c+=vec3(1.,.4,.08)*.000016/(d*d+.000006)*sin(li*3.14)*(P>.5?.6:1.);}
 O=vec4(grado(c*.62,q),1);}
