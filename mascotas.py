"""Mascotas de la visita: Claude (naranja, a cuatro patas) y Codex (la nube azul).
Son títeres: tools/arte_epica.py cortó la imagen original en piezas (cuerpo, patas, brazos, ojos) y guardó
sus medidas en tools/titeres.json. Aquí solo se arman; las anima src/css/mascotas.css.
"""
import json, os
DATOS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tools', 'titeres.json'), encoding='utf-8'))
ORDEN = ['p1', 'p2', 'p3', 'p4', 'b2', 'cuerpo', 'b1', 'o1', 'o2', 'cur']
GORRO = ('<svg class="tit__gorro" viewBox="0 0 64 46" aria-hidden="true"><path d="M7 36C9 17 24 3 43 9C56 13 60 24 57 33C50 24 44 24 43 36Z" fill="#D8241F"/><path d="M15 30C19 17 28 10 40 12" fill="none" stroke="#FF8B78" stroke-width="3" stroke-linecap="round" opacity=".7"/>'
         '<rect x="2" y="31" width="46" height="13" rx="6.500" fill="#F7F9FC"/><circle cx="57" cy="35" r="7" fill="#F7F9FC"/></svg>')


def titere(n):
    p = {x['k']: x for x in DATOS[n]['piezas']}
    out = ''
    for k in ORDEN:
        if k not in p:
            continue
        x = p[k]
        out += (f'<i class="tit__p tit__{k}" style="left:{x["l"]}%;top:{x["t"]}%;width:{x["w"]}%;height:{x["h"]}%;background-size:{x["bs"]}% {x["bh"]}%;'
                f'background-position:{x["bx"]}% {x["by"]}%;transform-origin:{x["ox"]}% {x["oy"]}%"></i>')
    return f'<span class="tit tit--{n}" style="aspect-ratio:{DATOS[n]["ratio"]}" aria-hidden="true"><span class="tit__todo">{out}{GORRO}</span></span>'


def actores():
    """Los dos protagonistas de la entrada."""
    return ''.join(f'<button class="actor actor--{n}" type="button" data-actor="{n}" aria-label="{n.capitalize()}: tócalo o lánzalo">{titere(n)}</button>' for n in ('claude', 'codex'))


def pandilla():
    return '<div class="pandilla" id="pandilla" role="group" aria-label="Mascotas de JinfaX">' + ''.join(
        f'<button class="masc masc--{n}" type="button" data-masc="{n}" aria-label="{n.capitalize()}: tócalo para que salte"><span class="masc__globo" aria-hidden="true"></span><span class="masc__giro">{titere(n)}</span></button>' for n in ('codex', 'claude')) + '</div>'
