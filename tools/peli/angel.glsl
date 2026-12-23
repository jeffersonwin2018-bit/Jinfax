// El Ángel: la figura de «El ángel caído» (Cabanel, 1847) en capas, dentro de la tormenta. T0 cielo, T1 figura.
// P 0 plano general · 1 rostro · 2 mirada con la chispa. La niebla cubre desde la cintura.
uniform float P;
const float AS=1.46363;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec4 tx(sampler2D s,vec2 p){vec4 c=texture(s,vec2(p.x,1.-p.y));c.rgb=lin(c.rgb);if(p.x<0.||p.x>1.||p.y<0.)c.a=0.;return c;}
vec2 giro(vec2 p,vec2 c,float a){vec2 d=(p-c)*vec2(AS,1.);d=ro(a)*d;return c+d/vec2(AS,1.);}
float rayoE(vec2 p,vec2 a,vec2 b,float s){vec2 d=b-a;float l=length(d);d/=l;vec2 q=p-a;float x=clamp(dot(q,d)/l,0.,1.),y=dot(q,vec2(-d.y,d.x)),am=sin(x*3.1416)*.13;y-=am*(2.*fb2(vec2(x*7.+s*9.,s*3.7))-1.)+am*.35*(2.*n2(vec2(x*38.,s*5.))-1.);float e=step(0.,dot(q,d))*step(dot(q,d),l);return e*(.0011/(abs(y)+.0011)+.00016/(y*y+.0009)*.12);}
void main(){vec2 q=(gl_FragCoord.xy+J)/R,uv=(gl_FragCoord.xy+J-.5*R)/R.y;float por=step(R.x,R.y),k=T/D,ke=k*k*(3.-2.*k);
 vec2 cen;float v,lu; // v = alto del encuadre en fracción del cuadro
 if(P<.5){cen=mix(vec2(.485,.405),vec2(.345,.345),ke);v=mix(.80,.56,ke);lu=mix(.10,1.1,smoothstep(.06,.72,k));if(por>.5){cen=mix(vec2(.315,.37),vec2(.325,.345),ke);v=mix(.86,.62,ke);}}
 else if(P<1.5){cen=mix(vec2(.375,.335),vec2(.352,.312),ke);v=mix(.40,.27,ke);lu=1.08;if(por>.5){cen=mix(vec2(.345,.335),vec2(.345,.315),ke);v=mix(.46,.34,ke);}}
 else{cen=mix(vec2(.350,.322),vec2(.349,.328),ke);v=mix(.215,.165,ke);lu=mix(.34,.95,smoothstep(1.6,2.6,T));if(por>.5){cen.x=.347;v*=1.32;}}
 cen+=.0022*v*vec2(sin(T*1.3),cos(T*1.7));vec2 e=vec2(1./AS,-1.);
 vec2 pf=cen+uv*e*v,pb=mix(vec2(.52,.33),cen,.55)+uv*e*mix(.62,v,.55);
 // cielo pintado, vuelto tormenta
 vec2 fl=(vec2(fb2(pb*vec2(6.,4.)),fb2(pb*vec2(6.,4.)+9.))-.5)*.03;vec3 pin=tx(T0,clamp(pb+fl*sin(T*.4),.002,.998)).rgb;
 float n1=fb2(pb*vec2(4.2,5.2)+vec2(-T*.10,T*.02)),n2_=fb2(pb*vec2(9.,11.)+vec2(-T*.17,3.)+n1*1.4);float nu=smoothstep(.30,.78,n1*.68+n2_*.4);
 vec3 noche=mix(vec3(.010,.017,.040),vec3(.16,.21,.33),nu*nu);vec3 c=mix(noche,noche*.55+pow(pin,vec3(1.5))*vec3(.40,.43,.55),.62)*mix(.34,.66,sat(lu));
 vec2 sol=cen+vec2(.26/AS*(1.-por*.45),-.62)*mix(1.,v,.9);vec2 ds=(pf-sol)*vec2(AS,1.)/v;float an=atan(ds.x,ds.y),di=length(ds);
 float ra=pow(fb2(vec2(an*7.+T*.05,T*.13)),2.)*2.6+.9*pow(n2(vec2(an*26.-T*.1,T*.2)),3.);vec3 rayo=vec3(1.,.74,.36)*ra*exp(-di*1.25)*smoothstep(1.6,.15,abs(an+.25))*lu;
 c+=rayo*.42+vec3(1.,.78,.46)*exp(-di*di*3.2)*lu*.55;
 float fr=step(.965,h1(floor(T*7.)+3.))*h1(floor(T*24.));if(P>1.5)fr+=(1.-smoothstep(1.7,2.2,T))*.55*step(.45,h1(floor(T*13.)));c+=vec3(.25,.42,.9)*fr*(.2+nu)*.7;
 // figura: el ala respira, la melena ondea, el pecho sube
 vec2 p=pf;float wa=smoothstep(.205,.10,p.x+(p.y-.45)*.10)*smoothstep(.78,.40,p.y);vec2 pg=giro(p,vec2(.20,.50),(.035*sin(T*.9)+(P<.5?mix(-.16,.0,smoothstep(.05,.8,k)):0.)+.012*sin(T*2.1-p.x*14.))*wa);p=mix(p,pg,step(.001,wa));
 float wh=smoothstep(.015,.10,length((pf-vec2(.335,.30))*vec2(1.2,1.)))*smoothstep(.325,.275,pf.y)*smoothstep(.50,.44,pf.x)*smoothstep(.235,.262,pf.x);
 p+=wh*(vec2(.0042,.0030)*sin(pf.y*52.-pf.x*70.+T*3.1)+vec2(.0018,.0022)*sin(pf.y*130.+pf.x*95.+T*5.2));
 p.y+=.0016*sin(T*1.5)*smoothstep(.72,.40,pf.y)*smoothstep(.20,.45,pf.y);
 vec4 f=tx(T1,p);vec3 fc=pow(f.rgb,vec3(1.06))*mix(vec3(.30,.40,.66)*.42,vec3(1.02,1.,.96),sat(lu))*(.58+.34*lu);{float g=dot(fc,vec3(.3,.6,.1));fc=mix(vec3(g),fc,.80);}
 vec2 dl=normalize((sol-pf)*vec2(AS,1.));float bo=sat(f.a-tx(T1,p+dl/vec2(AS,1.)*.0075*mix(.5,1.,v)).a);fc+=vec3(1.,.76,.42)*bo*bo*lu*.34;
 float ba=P>.5&&P<1.5?exp(-pow((dot(pf-vec2(.30,.20),normalize(vec2(1.,.55)))-mix(-.16,.40,k))*9.,2.)):0.;fc*=1.+ba*.55;fc+=rayo*.12+vec3(.3,.45,.9)*fr*.16*f.rgb*3.;
 // mirada: relámpagos que entran al ojo y se vuelven chispa de oro
 vec2 ojo=vec2(.3445,.3285);vec2 oo=(ojo-cen)/(e*v),du=uv-oo;float ch=0.,na=0.;
 if(P>1.5){na=smoothstep(1.7,2.2,T);ch=smoothstep(.1,.8,T)*(1.-na);vec3 lz=mix(vec3(.42,.62,1.)*(.5+.6*h1(floor(T*16.))),vec3(1.,.76,.46)*(.62+.05*sin(T*20.)),na);float g=exp(-length(du)*2.3);fc+=f.rgb*lz*g*1.8*max(ch,na);}
 c=mix(c,fc,f.a);
 if(P>1.5){float s=floor(T*15.);for(int i=0;i<7;i++){float fi=float(i),a=fi*.8976+h1(s+fi)*.7+T*.7;vec2 A=oo+vec2(cos(a),sin(a))*(.75+.4*h1(fi+s));c+=vec3(.42,.62,1.)*rayoE(uv,A,oo,s+fi*3.)*ch*step(.35,h1(fi*3.+s))*1.1;}
  for(int i=0;i<90;i++){float fi=float(i),w=.35+.5*h1(fi+5.),li=fract(h1(fi)+T*w),r=(1.-li)*(.75+.35*h1(fi+2.))*mix(1.,.5,na)+.02,a=h1(fi+1.)*6.283+4.6*li*li+T*.8;vec2 pp=oo+vec2(cos(a),sin(a)*.8)*r,d=uv-pp,ta=vec2(-sin(a),cos(a)*.8);d-=ta*clamp(dot(d,ta),-.012,.012);c+=mix(vec3(.5,.7,1.),vec3(1.,.62,.2),max(na,li*li))*.0000055/(dot(d,d)+.000003)*sin(li*3.14)*max(ch,na*.8);}
  float d=length(du),es=smoothstep(1.7,2.,T)*(1.+1.5*exp(-pow((T-2.05)*5.,2.)));c+=es*(vec3(1.,.9,.7)*.00016/(d*d+.00009)+vec3(1.,.56,.16)*.0042/(d*d*3.+.016)+vec3(1.,.74,.36)*.0011/(abs(du.y)*2.6+.0016)*exp(-abs(du.x)*7.)+vec3(1.,.74,.36)*.0007/(abs(du.x)*4.+.0016)*exp(-abs(du.y)*13.));c+=vec3(1.,.8,.5)*.45*exp(-pow((d-(T-2.05)*1.5)*13.,2.))*step(2.05,T)*exp(-(T-2.05)*2.6);}
 // mar de niebla: de la cintura para abajo todo es tormenta
 for(int i=0;i<3;i++){float fi=float(i);vec2 w=pf*vec2(5.5+fi*2.4,7.+fi*2.6)+vec2(-T*(.10+.07*fi)+fi*5.,T*.03);float n=fb2(w+.9*fb2(w*1.7+T*.05));float bor=.505+.020*fi+.035*smoothstep(.44,.30,pf.x);float al=smoothstep(bor-.055,bor+.085,pf.y+(n-.5)*.17);al=max(al,smoothstep(.575,.625,pf.y));
  vec3 ni=mix(vec3(.020,.032,.066),vec3(.27,.34,.50),pow(n,1.5)*1.25)*mix(.38,.85,sat(lu));ni+=vec3(1.,.72,.38)*pow(n,3.)*lu*1.15*exp(-abs(pf.x-sol.x)*1.6)+vec3(.3,.5,1.)*fr*n*.4;c=mix(c,ni,al*(.86+.14*fi*.5+smoothstep(.57,.62,pf.y)*.14));}
 c=mix(c,vec3(.11,.15,.24)*(.3+lu*.6),.36*smoothstep(.5,.9,fb2(uv*2.4+vec2(-T*.24,T*.05))));
 c+=vec3(.75,.85,1.)*nieve(uv*1.35,T*.75,vec2(.95,.6),.5)*(.12+.40*sat(lu));
 for(int i=0;i<26;i++){float fi=float(i),li=fract(T*.09*(1.+h1(fi))+h1(fi+2.));vec2 po=vec2(mix(-1.,1.,h1(fi+4.))+.1*sin(T+fi)-li*.25,-.6+li*1.25);if(por>.5)po.x*=.45;vec2 d=uv-po;c+=vec3(1.,.68,.28)*.000012*(1.+2.*h1(fi+6.))/(dot(d,d)+.000005)*sin(li*3.14)*sat(lu);}
 O=vec4(grado(c*.86,q),1);}
