// Niebla viva: un lienzo pequeño y translúcido (WebGL sin librerías) que se estira sobre la escena.
// La usan la portada (el mar de nubes) y la mesa de la ruleta (el humo). Si no hay WebGL, simplemente no está.
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;uniform vec2 R;uniform float T,M;uniform vec4 C;uniform vec2 B;
float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){vec2 u=gl_FragCoord.xy/R;float as=R.x/R.y;vec2 q=vec2(u.x*as,u.y);float a;
if(M<.5){vec2 p=q*vec2(1.5,3.4)+vec2(-T*.045,T*.006);float w=f(p*1.3+vec2(T*.02,-T*.03));float d=f(p+vec2(w*1.5,w*.7));
float b=smoothstep(B.x-.16,B.x+.10,u.y)*smoothstep(B.y+.16,B.y-.10,u.y);a=smoothstep(.40,.86,d)*b;}
else{vec2 p=q*vec2(2.2,1.7)+vec2(T*.02,-T*.07);float w=f(p+vec2(0.,-T*.04));float d=f(p*1.2+vec2(w*1.9,w*1.2));a=smoothstep(.42,.95,d)*smoothstep(0.,.35,u.y)*smoothstep(1.05,.5,u.y)*(1.-.55*abs(u.x-.5)*2.);}
a*=C.a;gl_FragColor=vec4(C.rgb*a,a);}`;

export function crearNiebla(cv, { modo = 0, tinte = [0.9, 0.9, 0.93, 0.8], banda = [0.2, 0.62], escala = 0.34 } = {}) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(pr, n), uR = u('R'), uT = u('T'), uC = u('C'), uB = u('B'); gl.uniform1f(u('M'), modo);
  let c = [...tinte], meta = tinte, b = [...banda], metaB = banda, prev = 0;
  const medir = () => { cv.width = Math.max(2, Math.round(cv.clientWidth * escala)); cv.height = Math.max(2, Math.round(cv.clientHeight * escala)); };
  medir(); const ro = new ResizeObserver(medir); ro.observe(cv);
  return {
    tono: (t, z) => { meta = t; if (z) metaB = z; },
    pintar(t) { // t en ms; a 30 cuadros basta: es niebla
      if (t - prev < 32 || gl.isContextLost()) return; prev = t;
      c = c.map((v, i) => v + (meta[i] - v) * 0.05); b = b.map((v, i) => v + (metaB[i] - v) * 0.05);
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, (t / 1000) % 3600); gl.uniform4fv(uC, c); gl.uniform2fv(uB, b); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    tirar() { ro.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
