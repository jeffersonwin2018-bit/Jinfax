uniform float P;
const float AS=1.7777778;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec4 tx(sampler2D s,vec2 p){vec4 c=texture(s,p);c.rgb=lin(c.rgb);if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)c.a=0.;return c;}
vec2 giro(vec2 p,vec2 c,float a){vec2 d=(p-c)*vec2(AS,1.);d=ro(a)*d;return c+d/vec2(AS,1.);}
float linea(vec2 p,vec2 a,vec2 b,float s){vec2 d=b-a;float l=length(d);d/=l;vec2 q=p-a;float x=clamp(dot(q,d)/l,0.,1.);float y=dot(q,vec2(-d.y,d.x));float amp=sin(x*3.1416)*.13;y-=amp*(2.*fb2(vec2(x*7.+s*9.,s*3.7))-1.)+amp*.35*(2.*n2(vec2(x*38.,s*5.))-1.);float ex=step(0.,dot(q,d))*step(dot(q,d),l);return ex*(.0011/(abs(y)+.0011)+.00016/(y*y+.0009)*.12);}
void main(){vec2 q=(gl_FragCoord.xy+J)/R,uv=(gl_FragCoord.xy+J-.5*R)/R.y;float por=step(R.x,R.y);float k=T/D,ke=k*k*(3.-2.*k);
 vec2 cen;float z,lu,ab;
 if(P<.5){cen=mix(vec2(.50,.50),vec2(.497,.60),ke);z=mix(1.02,1.42,ke);lu=mix(.12,1.15,smoothstep(.08,.75,k));ab=mix(-.42,.07,smoothstep(.12,.85,k));if(por>.5)cen.x=mix(.49,.485,ke);}
 else if(P<1.5){cen=mix(vec2(.50,.66),vec2(.502,.705),k);z=mix(2.35,3.05,k);lu=1.05;ab=.05*sin(T*.8);if(por>.5){z*=.86;cen.x-=.004;}}
 else{cen=vec2(.503,.645);z=mix(2.3,2.55,k);lu=mix(.35,.75,k);ab=.04*sin(T);if(por>.5){z*=.8;cen.x-=.003;}}
 cen+=.0016*vec2(sin(T*1.3),cos(T*1.7))/z;
 vec2 e=vec2(1./AS,1.);
 vec2 pb=mix(vec2(.5),cen,.62)+uv*e/mix(1.02,z,.62),pf=cen+uv*e/z,pr=pf;
 // cielo: nubes que fluyen (dos fases cruzadas)
 vec2 fl=(vec2(fb2(pb*vec2(5.,4.)),fb2(pb*vec2(5.,4.)+9.))-.5)*.085+vec2(.018,.004);float a=fract(T*.11),b=fract(T*.11+.5);
 vec3 c1=tx(T0,clamp(pb-fl*(a-.5),.002,.998)).rgb,c2=tx(T0,clamp(pb-fl*(b-.5)+.0,.002,.998)).rgb;vec3 c=mix(c1,c2,abs(a*2.-1.));
 vec2 sol=vec2(.621,.945);vec2 ds=(pb-sol)*vec2(AS,1.);float an=atan(ds.x,-ds.y),di=length(ds);
 float ra=pow(fb2(vec2(an*7.+T*.05,T*.13)),2.)*2.6+.9*pow(n2(vec2(an*26.-T*.1,T*.2)),3.);float claro=smoothstep(.75,.0,di);
 c*=mix(vec3(.42,.5,.66),vec3(1.05),sat(lu));c*=1.+(lu-1.)*claro*.9;
 vec3 rayo=vec3(1.,.74,.36)*ra*exp(-di*1.5)*smoothstep(1.5,.2,abs(an))*lu;c+=rayo*.33;c+=vec3(1.,.8,.5)*exp(-di*di*26.)*lu*1.3;
 // relámpagos lejanos
 float fr=step(.965,h1(floor(T*7.)+3.))*h1(floor(T*24.));float r2=(P>1.5?1.-smoothstep(1.7,2.3,T):1.);fr+=P>1.5?r2*.5*step(.45,h1(floor(T*13.))):0.;c+=vec3(.25,.4,.85)*fr*smoothstep(.75,.15,pb.y)*(.25+fb2(pb*7.))*.8;
 c=mix(c,vec3(.12,.16,.24)*(.3+lu*.5),.5*smoothstep(.45,.85,fb2(uv*2.4+vec2(-T*.22,T*.05))));
 // roca
 vec4 rk=tx(T2,pr);
 // ángel: alas, capa, cabello
 vec2 p=pf;vec2 l=vec2(.462,.70),rr=vec2(.533,.69);
 float wl=smoothstep(.474,.40,p.x+ (p.y-.62)*-.06)*smoothstep(.555,.64,p.y+(.46-p.x)*.55),wr=smoothstep(.531,.575,p.x)*smoothstep(.54,.62,p.y);
 float fx=.022*sin(T*1.9-p.x*9.);
 vec2 pl=giro(p,l,(-ab+fx)*wl),pd=giro(p,rr,(ab-fx)*wr);p+=(pl-p)+(pd-p);
 float wc=smoothstep(.485,.40,pf.x)*smoothstep(.62,.55,pf.y)*(1.-wl);p+=wc*vec2(.0035*sin(pf.y*48.+T*3.1),.0075*sin(pf.x*62.+T*3.7)+.004*sin(pf.x*120.+T*5.3));
 float wh=smoothstep(.030,.012,length((pf-vec2(.494,.735))*vec2(1.,.7)))*smoothstep(.503,.492,pf.x);p+=wh*vec2(.0016,.0011)*sin(pf.y*180.+T*4.6);
 p.y+=.0011*sin(T*1.6)*smoothstep(.5,.72,pf.y);
 vec4 f=tx(T1,p);vec3 fc=f.rgb*mix(vec3(.45,.52,.7),vec3(1.06,1.02,.97),sat(lu))*(.72+.4*lu);
 // borde de luz desde arriba
 vec2 dl=normalize((sol-pf)*vec2(AS,1.));float bo=sat(f.a-tx(T1,p+dl/vec2(AS,1.)*.0045).a);fc+=vec3(1.,.8,.48)*bo*lu*1.5;
 fc+=rayo*.13+vec3(.3,.45,.9)*fr*.12;
 rk.rgb*=mix(vec3(.42,.5,.68),vec3(1.),sat(lu));
 vec2 o=vec2(.5035,.612);vec2 oo=(o-cen)*vec2(AS,1.)*z;vec2 du=uv-oo;float ch=0.,na=0.;
 if(P>1.5){na=smoothstep(1.75,2.25,T);ch=smoothstep(.1,.8,T)*(1.-na);vec3 lz=mix(vec3(.45,.65,1.)*(.5+.5*h1(floor(T*16.))),vec3(1.,.68,.28)*(1.5+.1*sin(T*20.)),na);float g=exp(-length((pf-o)*vec2(AS,1.))*z*2.6);fc+=f.rgb*lz*g*2.6*max(ch,na);}
 c=mix(c,rk.rgb,rk.a);c=mix(c,fc,f.a);
 if(P>1.5){float s=floor(T*15.);for(int i=0;i<7;i++){float fi=float(i),an=fi*.8976+h1(s+fi)*.7+T*.7;vec2 A=oo+vec2(cos(an),sin(an))*mix(.95,.10,na)*(.75+.4*h1(fi+s));c+=vec3(.42,.62,1.)*linea(uv,A,oo,s+fi*3.)*ch*step(.3,h1(fi*3.+s))*1.5;}
  for(int i=0;i<110;i++){float fi=float(i),v=.35+.5*h1(fi+5.),li=fract(h1(fi)+T*v);float r=(1.-li)*(.75+.35*h1(fi+2.))*mix(1.,.42,na)+.02;float an=h1(fi+1.)*6.283+4.6*li*li+T*.8;vec2 pp=oo+vec2(cos(an),sin(an)*.8)*r;vec2 d=uv-pp;vec2 ta=vec2(-sin(an),cos(an)*.8);d-=ta*clamp(dot(d,ta),-.012,.012);c+=mix(vec3(.5,.7,1.),vec3(1.,.62,.2),max(na,li*li))*.0000062/(dot(d,d)+.000003)*sin(li*3.14)*max(ch,na*.85);}
  float d=length(du),es=smoothstep(1.7,2.0,T)*(1.+1.6*exp(-pow((T-2.05)*5.,2.)));float an=atan(du.y,du.x);c+=es*(vec3(1.,.9,.7)*.0011/(d*d+.0003)+vec3(1.,.56,.16)*.011/(d*d*3.+.022)+vec3(1.,.72,.34)*.0025/(abs(du.y)*2.6+.0025)*exp(-abs(du.x)*6.5)*.9+vec3(1.,.72,.34)*.002/(abs(du.x)*4.+.0025)*exp(-abs(du.y)*11.)*.6);c+=vec3(1.,.8,.5)*.5*exp(-pow((d-(T-2.05)*1.5)*13.,2.))*step(2.05,T)*exp(-(T-2.05)*2.6);}
 c+=vec3(.75,.85,1.)*nieve(uv*1.35,T*.75,vec2(.95,.6),.5)*(.12+.42*sat(lu));
 for(int i=0;i<26;i++){float fi=float(i),li=fract(T*.09*(1.+h1(fi))+h1(fi+2.));vec2 po=vec2(mix(-1.,1.,h1(fi+4.))+.1*sin(T+fi)-li*.25,-.6+li*1.25);if(por>.5)po.x*=.45;vec2 d=uv-po;c+=vec3(1.,.68,.28)*.000012*(1.+2.*h1(fi+6.))/(dot(d,d)+.000005)*sin(li*3.14)*sat(lu);}
 O=vec4(grado(c*.7,q),1);}
