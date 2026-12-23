// La mirada del Rey: unos ojos pintados en vivo (dibujo propio) dentro de la joya de oro del homenaje.
// Se abren al llegar, parpadean y siguen a la visita. Es un solo rectángulo en WebGL, sin librerías.
const FRAG = `precision highp float;uniform vec2 R,G;uniform float T,A,B,E;
#define sat(x) clamp(x,0.,1.)
float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float g(float x,float s){return exp(-x*x/(s*s));}
float arco(float t,float k){return pow(max(4.*t*(1.-t),0.),k);}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.x*2.;float s=p.x<0.?-1.:1.;vec2 q=vec2(abs(p.x)-.395,p.y+.015);q=mat2(.9976,-.0698,.0698,.9976)*q; // comisura externa un poco más alta
 float t=(q.x+.205)/.41,tc=clamp(t,0.,1.),li=mix(-.020,.010,tc);
 float yA=.103*arco(tc,.60)*(1.07-.14*tc)+li,yL=-.054*arco(tc,.82)+li,yU=mix(yA,yL+.004,B);
 float dU=q.y-yU,dL=yL-q.y,den=smoothstep(-.002,.002,-dU)*smoothstep(-.002,.002,-dL)*step(0.,t)*step(t,1.);
 float lado=dot(p,vec2(-.42,.55)),luz=.62+.38*sat(.5+lado*1.4+G.x*-.12*p.x);
 // ---- piel: claroscuro de teatro
 float po=fb(p*150.)-.5,ma=fb(p*7.);vec3 al=mix(vec3(.60,.365,.235),vec3(.70,.47,.33),ma);
 float l=.50;l+=.34*g(q.y-.285+.10*q.x,.055);                                    // hueso de la ceja
 float yC=yA+.032+.012*tc;float pa=sat((q.y-yU)/max(yC-yU,.012));l+=.30*sin(pa*3.14)*smoothstep(-.2,.1,q.x+.14)*smoothstep(.27,.16,q.x)*step(0.,dU);           // párpado redondo
 l-=.30*exp(-dot((q-vec2(-.215,.075))/vec2(.085,.12),(q-vec2(-.215,.075))/vec2(.085,.12)));                                       // cuenca junto a la nariz
 l+=.52*g(p.x+.012,.036)*smoothstep(.34,-.1,p.y)+.10*g(p.x,.10);l-=.24*g(abs(p.x)-.118,.040)*smoothstep(.22,-.02,p.y);                       // puente y sus costados
 float yB=yL-.040-.012*sin(tc*3.14);l-=.13*g(q.y-yB,.012)*smoothstep(-.24,-.12,q.x)*smoothstep(.2,.04,q.x);l+=.20*g(q.y-yB+.045,.05)*smoothstep(-.26,.05,q.x); // ojera leve y pómulo
 l-=.20*smoothstep(.17,.42,q.x);
 vec3 c=al*l*luz*(1.+po*.16)*vec3(1.08,.98,.88);c+=vec3(1.,.82,.6)*pow(sat(l*luz),7.)*.32*(.8+po);
 float cer=step(0.,dU)*exp(-dU/.040)+step(0.,dL)*exp(-dL/.022)*.72;c*=1.-.62*sat(cer)*smoothstep(-.30,-.16,q.x)*smoothstep(.34,.19,q.x);c=mix(c,c*vec3(.72,.55,.50),.45*sat(cer)); // sombra ahumada
 float cr=g(q.y-yC,.0058+.003*tc)*smoothstep(-.23,-.12,q.x)*smoothstep(.27,.17,q.x);c*=1.-.72*cr*(1.-.4*B);
 // ---- globo del ojo
 vec2 ci=vec2(.002+G.x*s*.040,.026+G.y*.020),d=q-ci;float r=length(d)/.0880;
 float so=.32+.68*smoothstep(-.002,.052,-dU);float es=1.-.50*pow(abs(q.x)/.205,2.);vec3 e=vec3(.80,.755,.72)*es*so*(.80+.2*luz);
 e=mix(e,vec3(.52,.21,.17)*so,.75*smoothstep(.13,.02,t)+.24*smoothstep(.90,1.,t));e=mix(e,vec3(.60,.22,.18),.30*smoothstep(.60,.72,fb(vec2(q.x*24.,q.y*70.+q.x*30.)))*smoothstep(.9,1.7,r));
 vec2 dn=d/max(length(d),1e-4);float fi=fb(dn*8.+r*.7+3.)*.6+n(dn*26.+r)*.45;
 vec3 ir=mix(vec3(.040,.017,.008),vec3(.40,.195,.075),pow(fi,1.35)*(.36+.95*sat(.35-d.y/.088*.8)))*(.65+.35*so);ir=mix(ir,vec3(.56,.31,.11),.42*g(r-.50,.10)*fi);
 ir*=1.-.86*smoothstep(.76,1.,r);ir=mix(ir,vec3(.004),smoothstep(.43,.37,r));ir*=.55+.45*so;e=mix(e,ir,smoothstep(1.03,.96,r));
 vec2 hl=q-ci-vec2(-.026*s-G.x*s*.010,.034);float ve=smoothstep(.0135,.0105,max(abs(hl.x+.12*hl.y),abs(hl.y)*.72))*(1.-.7*g(hl.x,.0016));e+=vec3(1.,.96,.88)*ve*.95*so; // ventana de luz
 hl=q-ci-vec2(.030*s,-.034);e+=vec3(1.,.72,.40)*g(length(hl*vec2(1.,1.7)),.010)*.40;e+=vec3(1.,.9,.8)*g(dL+.004,.0024)*.34*smoothstep(.05,.3,t)*smoothstep(1.,.7,t);                     // brillo húmedo
 c=mix(c,e,den);
 // ---- delineado y pestañas
 float gr=.0050+.0095*tc;float de=smoothstep(gr,gr*.35,dU)*smoothstep(-.0055,-.001,dU)*smoothstep(-.01,.05,t)*step(t,1.);
 float ti=(q.x-.17)/.105;float ra=smoothstep(0.,.1,ti)*smoothstep(1.,.75,ti)*smoothstep(.0085*(1.-ti)+.0012,.0,abs(q.y-(.018+.050*ti*ti+.012*ti)+.03*B));
 float dl=smoothstep(.0052,.001,abs(dL-.002))*smoothstep(.10,.55,t)*step(t,1.)*.82;
 float la=0.;for(int i=0;i<2;i++){float k=float(i);float u=q.x-dU*mix(-.55,1.30,tc)*(1.+.25*k)-dU*dU*3.*(tc-.35);float tt=(u+.205)/.41,id=floor(tt*(46.+9.*k)+k*.37),f=fract(tt*(46.+9.*k)+k*.37)-.5+(h(vec2(id,k+3.))-.5)*.5;float lg=(.018+.052*smoothstep(.05,.85,tt))*(.62+.5*h(vec2(id,k)));la=max(la,smoothstep(.30*(1.-dU/lg)+.03,.02,abs(f))*step(0.,dU+.002)*step(dU,lg)*step(.03,tt)*step(tt,1.02));}
 float lb=0.;{float u=q.x-dL*mix(-.4,1.,tc),tt=(u+.205)/.41,id=floor(tt*34.),f=fract(tt*34.)-.5+(h(vec2(id,9.))-.5)*.5,lg=.020*(.5+.6*h(vec2(id,5.)));lb=smoothstep(.20*(1.-dL/lg)+.02,.01,abs(f))*step(0.,dL)*step(dL,lg)*step(.22,tt)*step(tt,.97)*.62;}
 c=mix(c,vec3(.010,.007,.008),sat(max(max(de,ra),max(dl,max(la,lb)))));
 // ---- ceja: pelo a pelo
 float x=(q.x+.215)/.50,yc=.176+.066*sin(sat(x)*2.45)-.020*x+E*.012,gs=mix(.029,.0055,smoothstep(.40,1.,x))*smoothstep(-.02,.10,x);float dy=q.y-yc;
 float an=mix(1.15,.10,smoothstep(.0,.62,x))-dy*9.;vec2 hd=mat2(cos(an),-sin(an),sin(an),cos(an))*q;float pe=n(vec2(hd.x*42.,hd.y*430.))*.62+n(vec2(hd.x*70.+4.,hd.y*760.))*.5;
 float ce=smoothstep(gs*1.45,gs*.25,abs(dy)+(.50-pe)*gs*.8)*smoothstep(1.03,.90,x)*smoothstep(-.03,.05,x);c=mix(c,vec3(.022,.013,.011)*(1.+pe),sat(ce*1.5)*.97);
 // ---- la oscuridad del telón y el oro que rebota
 c+=vec3(1.,.62,.22)*.050*smoothstep(.10,.32,abs(p.y))*l;vec2 v=vec2(p.x/.80,(p.y-.015)/.315);float m=pow(pow(abs(v.x),3.2)+pow(abs(v.y),2.7),.34);float a=smoothstep(1.03,.60,m);
 c*=mix(.10,1.,smoothstep(1.02,.45,m));c=c*1.62*A;c=c/(1.+c*.36);c=pow(max(c,0.),vec3(.80));c+=(h(gl_FragCoord.xy+fract(T)*91.)-.5)*.026;gl_FragColor=vec4(max(c,0.)*a,a);}`;

export function crearMirada(cv, { escala = 1.5, quieta = false } = {}) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: quieta });
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('mirada:', gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['R', 'G', 'T', 'A', 'B', 'E'].map((k) => [k, gl.getUniformLocation(pr, k)]));
  let perdido = false, luz = 0, cierre = 1, gx = 0, gy = 0, tx = 0, ty = 0, solo = 0, ojeada = 1.4, pest = 4, fasePest = -1, abierto = false, ceja = 0;
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); perdido = true; });
  const medir = () => { const w = Math.round(Math.min(1500, cv.clientWidth * Math.min(devicePixelRatio || 1, escala))), h = Math.round((w * cv.clientHeight) / Math.max(1, cv.clientWidth)); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } };
  const dibujar = (t) => { medir(); gl.uniform2f(u.R, cv.width, cv.height); gl.uniform2f(u.G, gx, gy); gl.uniform1f(u.T, t % 60); gl.uniform1f(u.A, luz); gl.uniform1f(u.B, cierre); gl.uniform1f(u.E, ceja); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  return {
    perdido: () => perdido,
    abrir() { abierto = true; },
    mirar(x, y) { tx = x; ty = y; solo = 2.6; }, // sigue el puntero; al rato vuelve a mirar por su cuenta
    pintar(dt, t) {
      if (perdido) return; luz += ((abierto ? 1 : 0.04) - luz) * Math.min(1, dt * 1.5);
      solo -= dt; ojeada -= dt; if (solo <= 0 && ojeada <= 0) { ojeada = 1.6 + Math.random() * 2.6; if (Math.random() < 0.45) { tx = 0; ty = 0; } else { tx = (Math.random() - 0.5) * 1.5; ty = (Math.random() - 0.5) * 0.7; } }
      const k = 1 - Math.exp(-dt * 11); gx += (tx - gx) * k; gy += (ty - gy) * k; ceja += ((ty > 0.3 ? 1 : 0) - ceja) * Math.min(1, dt * 3);
      pest -= dt; if (pest <= 0 && fasePest < 0 && abierto) { fasePest = 0; pest = 2.8 + Math.random() * 3.6; } let b = abierto ? 0 : 1; if (fasePest >= 0) { fasePest += dt / 0.24; b = Math.sin(Math.min(1, fasePest) * Math.PI); if (fasePest >= 1) fasePest = -1; }
      cierre += (b - cierre) * (1 - Math.exp(-dt * (fasePest >= 0 ? 40 : 3.6))); dibujar(t);
    },
    fija(x = 0, y = 0) { luz = 1; cierre = 0; gx = x; gy = y; dibujar(3); }, // un solo cuadro, con los ojos abiertos
    tirar() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
