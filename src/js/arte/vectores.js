// Piezas vectoriales: el astrolabio de la portada y las orlas bajo los títulos.
const TAU = Math.PI * 2;
const NS = 'http://www.w3.org/2000/svg';
const n = (v) => v.toFixed(1);
const polar = (r, a) => `${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)}`;

function svg(clase, viewBox, html) {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('class', clase); s.setAttribute('viewBox', viewBox); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = html;
  return s;
}

export function astrolabio(hero) {
  const circulo = (r, extra = '') => `<circle r="${r}" pathLength="1" ${extra}/>`;
  let marcas = '', grados = '', red = '';
  for (let i = 0; i < 360; i += 2) {
    const a = (i / 360) * TAU, largo = i % 30 === 0 ? 22 : i % 10 === 0 ? 13 : 6;
    marcas += `M${polar(470, a)}L${polar(470 - largo, a)}`;
  }
  for (let i = 0; i < 360; i += 30) grados += `<text transform="rotate(${i}) translate(0 -484)">${i}°</text>`;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    red += `M0 0L${polar(390, a)}M${polar(390, a)}A225 225 0 0 1 ${polar(390, a + TAU / 3)}`;
  }
  const s = svg('astro', '-500 -500 1000 1000',
    `<g class="astro__a">${circulo(470)}${circulo(498)}<path d="${marcas}" pathLength="1"/>${grados}</g>` +
    `<g class="astro__b">${circulo(390)}${circulo(382, 'stroke-dasharray="0.002 0.004"')}<path class="astro__red" d="${red}" pathLength="1"/></g>` +
    `<g class="astro__c"><ellipse cx="0" cy="-92" rx="300" ry="208" pathLength="1"/>${circulo(250)}${circulo(150)}</g>`);
  hero.querySelector('.hero__caption').before(s);
}

export function orla() {
  // dos volutas simétricas y un rombo: se dibuja al entrar en pantalla
  const rama = 'M0 0C18 0 26 -9 40 -9C52 -9 56 4 46 6C39 7 37 -1 43 -2M0 0C26 0 44 8 70 8C92 8 100 0 132 0M70 8C80 8 86 -6 98 -6C106 -6 107 3 100 3';
  return svg('orla', '-140 -14 280 28',
    `<path pathLength="1" d="${rama}"/><path pathLength="1" d="${rama}" transform="scale(-1 1)"/><path class="orla__gema" d="M0 -6L6 0L0 6L-6 0Z"/>`);
}
