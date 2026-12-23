// La portada viva: las escenas pasan a WebGL, con relieve, fundido que quema en oro y escarcha en los
// bordes que se derrite donde pasas el mouse o el dedo. Si no hay WebGL, quedan las imágenes de siempre.
import { crearCuadro, crearRender } from './cuadro3d.js';

export function crearHero(cv, { movil, fiesta }) {
  const ren = crearRender(cv, { tope: movil ? 1.4 : 1.15 }), c = crearCuadro({ frio: fiesta ? 0.52 : 0, velo: 0.55 }); let luz = 1.02, t = 0, lento = 0, escala = 1, w = 0, h = 0;
  const medir = () => { w = cv.clientWidth; h = cv.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); c.medir(w, h); };
  medir(); const ro = new ResizeObserver(medir); ro.observe(cv);
  return {
    mostrar: (d, ms) => { luz = d.url.includes('/epica/') ? 0.5 : 1.02; return c.mostrar(d, ms); }, bajar: c.bajar, mirar: (x, y) => c.mirar(x / w, y / h, 0.7), perdido: () => ren.getContext().isContextLost(),
    pintar(dt) {
      t += dt; lento = dt > 0.04 ? lento + 1 : Math.max(0, lento - 0.5); if (lento > 22 && escala > 0.5) { lento = 0; escala *= 0.78; ren.setPixelRatio(Math.min(devicePixelRatio || 1, movil ? 1.4 : 1.15) * escala); medir(); }
      c.u.uLuz.value += (luz - c.u.uLuz.value) * Math.min(1, dt * 2.4); c.avanzar(dt, t, movil); ren.render(c.escena, c.cam);
    },
    tirar() { ro.disconnect(); c.tirar(); ren.dispose(); ren.forceContextLoss(); },
  };
}
