uniform vec2 R,J; uniform float T,D; uniform sampler2D T0,T1,T2; out vec4 O;
#define sat(x) clamp(x,0.,1.)
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 nd(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);float a=h2(i),b=h2(i+vec2(1,0)),c=h2(i+vec2(0,1)),d=h2(i+vec2(1,1));
 return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);
 return mix(mix(mix(h3(i),h3(i+e.yxx),f.x),mix(h3(i+e.xyx),h3(i+e.yyx),f.x),f.y),mix(mix(h3(i+e.xxy),h3(i+e.yxy),f.x),mix(h3(i+e.xyy),h3(i+e.yyy),f.x),f.y),f.z);}
float fb3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
float fb2(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 aces(vec3 x){return sat((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14));}
// nieve en capas con estelas suaves; viento w
float nieve(vec2 uv,float t,vec2 w,float dens){float s=0.;for(int i=0;i<9;i++){float fi=float(i),z=mix(2.2,17.,fi/8.),r=mix(.085,.05,fi/8.);vec2 p=uv*z+w*t*z*mix(.5,.16,fi/8.)+vec2(fi*7.3,fi*3.1);p.x+=sin(p.y*.7+fi+t*.6)*.25;vec2 c=floor(p),f=fract(p)-.5;float k=h2(c+fi*17.);if(k<dens){vec2 o=(vec2(h2(c+3.1),h2(c+8.7))-.5)*.7;vec2 d=f-o;vec2 a=normalize(w+1e-4);d-=a*clamp(dot(d,a),-.045,.045);float q=r*(.3+.6*h2(c+5.));s+=smoothstep(q,q*.1,length(d))*(.25+.75*h2(c+9.))*mix(.35,.8,fi/8.);}}return s;}
vec3 grado(vec3 c,vec2 q){c*=1.-.42*pow(length((q-.5)*vec2(1.05,1.)),2.2)*1.6;c=max(c-.006,0.);c=aces(c);float lu=dot(c,vec3(.3,.6,.1));c=mix(vec3(lu),c,1.08);c=mix(c,c*c*(3.-2.*c),.35);c=pow(c,vec3(1./2.2));c+= (h2(gl_FragCoord.xy+fract(T)*311.)-.5)*.022;return c;}
