"""Tulipanes morados (los favoritos de Dallana) en SVG.
Uso: python propuesta/tulipanes_svg.py  -> assets/tulipanes/
  tulipan.svg       un tulipán de tallo largo con su hoja (carta)
  tulipan-mini.svg  cabecita con tallo corto (separadores de sección y doodle de la portada)
  ramo.svg          ramo de 7 tulipanes envuelto en papel kraft con cinta lila (portada)
  florero.svg       florero de vidrio con 5 tulipanes (estantería de los libritos)"""
import os, random

SAL = os.path.join(os.path.dirname(__file__), '..', 'assets', 'tulipanes')
os.makedirs(SAL, exist_ok=True)

# tonos de morado: (oscuro, medio, claro, brillo)
TONOS = [('#4b1f78', '#7d3fc0', '#b17fe6', '#e6d2fb'), ('#5a2385', '#9150cf', '#c39af0', '#f0e2ff'),
         ('#3f1a66', '#6c35ae', '#a06ddc', '#dcc6f7'), ('#62267f', '#a45bc9', '#d2a6ec', '#f5e8ff')]

def defs_tono(k, t):
    o, m, c, b = t
    return (f'<linearGradient id="pa{k}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="{o}"/><stop offset=".55" stop-color="{m}"/><stop offset="1" stop-color="{c}"/></linearGradient>'
            f'<linearGradient id="pf{k}" x1="0" y1="1" x2=".3" y2="0"><stop offset="0" stop-color="{m}"/><stop offset=".6" stop-color="{c}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
            f'<radialGradient id="ps{k}" cx=".5" cy=".95" r=".7"><stop offset="0" stop-color="{o}" stop-opacity=".55"/><stop offset="1" stop-color="{o}" stop-opacity="0"/></radialGradient>')

DEF_VERDE = ('<linearGradient id="hv" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#2f6a3a"/><stop offset=".6" stop-color="#4f9a55"/><stop offset="1" stop-color="#86c77a"/></linearGradient>'
             '<linearGradient id="tv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3c7a42"/><stop offset=".5" stop-color="#6aae5f"/><stop offset="1" stop-color="#3c7a42"/></linearGradient>')

def cabeza(x, y, s, k, rot=0):
    """cabeza de tulipán con base en (x, y), escala s (alto ≈ 36*s)."""
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
            # pétalo de atrás (asoma entre los dos de adelante)
            f'<path d="M-9 -6 C-11 -20 -5 -31 0 -36 C5 -31 11 -20 9 -6 Z" fill="url(#pa{k})"/>'
            # copa: pétalos laterales
            f'<path d="M-14 -25 C-17 -8 -11 6 0 7 C11 6 17 -8 14 -25 C10 -20 6 -21 3 -27 C1 -20 -1 -20 -3 -27 C-6 -21 -10 -20 -14 -25 Z" fill="url(#pa{k})"/>'
            # pétalo del frente
            f'<path d="M-8 -25 C-10 -9 -6 5 0 7 C6 5 10 -9 8 -25 C5 -20 2 -24 0 -31 C-2 -24 -5 -20 -8 -25 Z" fill="url(#pf{k})"/>'
            f'<path d="M-8 -25 C-10 -9 -6 5 0 7 C6 5 10 -9 8 -25" fill="none" stroke="#2c0f4a" stroke-opacity=".25" stroke-width=".8"/>'
            # sombra en la base y brillos
            f'<ellipse cx="0" cy="1" rx="12" ry="7" fill="url(#ps{k})"/>'
            f'<path d="M-4 -22 C-6 -12 -4 -3 -1 2" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>'
            f'<path d="M10 -19 C10 -12 8 -6 6 -2" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.2" stroke-linecap="round"/>'
            '</g>')

def tallo(x0, y0, x1, y1, curva=0, ancho=3):
    cx, cy = (x0 + x1) / 2 + curva, (y0 + y1) / 2
    return f'<path d="M{x0} {y0} Q{cx} {cy} {x1} {y1}" fill="none" stroke="url(#tv)" stroke-width="{ancho}" stroke-linecap="round"/>'

def hoja(x, y, alto, lado=-1, curva=1.0, ancho=9):
    """hoja larga de tulipán que nace en (x, y) y sube hacia un lado."""
    a, w = alto, ancho * lado
    return (f'<path d="M{x} {y} C{x + w * 1.6} {y - a * .35} {x + w * 1.9 * curva} {y - a * .75} {x + w * 1.1 * curva} {y - a} '
            f'C{x + w * .5} {y - a * .7} {x + w * .2} {y - a * .35} {x + lado * 1.5} {y} Z" fill="url(#hv)"/>'
            f'<path d="M{x + lado * .5} {y - 2} C{x + w * .9} {y - a * .4} {x + w * 1.2 * curva} {y - a * .7} {x + w * 1.1 * curva} {y - a + 2}" fill="none" stroke="#2a5a30" stroke-opacity=".35" stroke-width=".8"/>')

def svg(w, h, cuerpo, defs=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{defs}</defs>{cuerpo}</svg>'

def todos_tonos():
    return ''.join(defs_tono(k, t) for k, t in enumerate(TONOS)) + DEF_VERDE

def tulipan():
    c = hoja(31, 150, 70, -1, 1, 8) + tallo(31, 158, 33, 44, -6, 3.4) + hoja(32, 150, 54, 1, .9, 7) + cabeza(33, 46, 1.25, 1, 4)
    open(os.path.join(SAL, 'tulipan.svg'), 'w').write(svg(64, 160, c, todos_tonos()))

def tulipan_mini():
    c = tallo(12, 31, 12, 16, -1.5, 2) + f'<path d="M12 28 C7 25 5 21 5 17 C8 20 10 23 12 26Z" fill="url(#hv)"/>' + cabeza(12, 17, .44, 0)
    open(os.path.join(SAL, 'tulipan-mini.svg'), 'w').write(svg(24, 32, c, todos_tonos()))

def ramo():
    random.seed(4)
    W, H = 200, 260
    c = ''
    # tallos que salen del papel (se ven entre el papel y las flores)
    cabezas = [(52, 66, -14), (82, 44, -5), (118, 42, 6), (148, 64, 14), (66, 96, -9), (100, 78, 0), (134, 98, 9)]
    for i, (x, y, r) in enumerate(cabezas):
        c += tallo(100 + (x - 100) * .12, 200, x, y + 2, (x - 100) * .08, 3)
    c += hoja(92, 170, 88, -1, 1.2, 9) + hoja(108, 170, 84, 1, 1.15, 9) + hoja(98, 168, 64, 1, .7, 7)
    for i, (x, y, r) in enumerate(cabezas):
        c += cabeza(x, y, 1.15 if i < 4 else 1.25, i % 4, r)
    # papel kraft (atrás y adelante) con pliegues
    papel = ('<linearGradient id="kr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b98a56"/><stop offset=".45" stop-color="#dcb47e"/><stop offset="1" stop-color="#a8784a"/></linearGradient>'
             '<linearGradient id="kr2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8c896"/><stop offset="1" stop-color="#c2945e"/></linearGradient>'
             '<linearGradient id="ci" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c2f2"/><stop offset="1" stop-color="#9f78cf"/></linearGradient>')
    atras = '<path d="M30 112 L100 252 L170 112 C150 126 128 104 100 118 C72 104 50 126 30 112 Z" fill="url(#kr)" opacity=".9"/>'
    frente = ('<path d="M44 128 C70 140 84 124 100 134 C116 124 130 140 156 128 L104 254 L96 254 Z" fill="url(#kr2)"/>'
              '<path d="M100 134 L100 252 M72 136 L98 250 M128 136 L102 250" stroke="#9c6c3e" stroke-opacity=".35" stroke-width="1"/>'
              '<path d="M44 128 C70 140 84 124 100 134 C116 124 130 140 156 128" fill="none" stroke="#f6e2bc" stroke-width="1.6" stroke-opacity=".8"/>')
    # cinta lila con moño
    cinta = ('<path d="M80 196 C92 202 108 202 120 196 L118 208 C106 213 94 213 82 208 Z" fill="url(#ci)"/>'
             '<path d="M100 203 C86 188 66 186 64 196 C62 208 86 210 100 203 Z" fill="url(#ci)" stroke="#8a62bd" stroke-width=".8"/>'
             '<path d="M100 203 C114 188 134 186 136 196 C138 208 114 210 100 203 Z" fill="url(#ci)" stroke="#8a62bd" stroke-width=".8"/>'
             '<path d="M97 205 C92 220 86 232 80 240 L88 241 C94 230 99 218 101 206 Z" fill="#a983d6"/>'
             '<path d="M103 205 C108 220 114 232 121 239 L113 241 C107 230 102 218 99 206 Z" fill="#b994e0"/>'
             '<ellipse cx="100" cy="203" rx="6" ry="5" fill="#c6a6ec" stroke="#8a62bd" stroke-width=".8"/>')
    cuerpo = atras + c + frente + cinta
    open(os.path.join(SAL, 'ramo.svg'), 'w').write(svg(W, H, cuerpo, todos_tonos() + papel))

def florero():
    W, H = 120, 170
    c = ''
    cabezas = [(30, 52, -18), (52, 30, -6), (74, 34, 8), (94, 58, 18), (62, 60, 0)]
    for (x, y, r) in cabezas:
        c += tallo(60 + (x - 60) * .15, 150, x, y + 2, (x - 60) * .1, 2.6)
    c += hoja(56, 112, 50, -1, 1.1, 7) + hoja(64, 112, 46, 1, 1.05, 7)
    for i, (x, y, r) in enumerate(cabezas):
        c += cabeza(x, y, .95, i % 4, r)
    vidrio = ('<linearGradient id="vi" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".25" stop-color="#e8f4f8" stop-opacity=".25"/>'
              '<stop offset=".7" stop-color="#d8ecf2" stop-opacity=".2"/><stop offset="1" stop-color="#ffffff" stop-opacity=".5"/></linearGradient>')
    jarro = ('<path d="M40 106 C38 122 36 142 42 162 C50 167 70 167 78 162 C84 142 82 122 80 106 Z" fill="url(#vi)" stroke="#bcd6df" stroke-width="1.2"/>'
             '<path d="M41 126 C55 129 65 129 79 126 C81 142 81 152 77 161 C68 165 52 165 43 161 C39 152 39 142 41 126 Z" fill="#cfe6ee" fill-opacity=".45"/>'
             '<ellipse cx="60" cy="106" rx="20" ry="4" fill="none" stroke="#d6e8ee" stroke-width="1.5"/>'
             '<path d="M46 112 C44 128 44 144 47 156" stroke="#fff" stroke-opacity=".8" stroke-width="2.4" stroke-linecap="round" fill="none"/>'
             '<path d="M70 124 C76 132 76 148 72 158" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" stroke-linecap="round" fill="none"/>'
             '<path d="M50 104 C54 100 58 99 60 99 C62 99 66 100 70 104" fill="none" stroke="#a6c8d4" stroke-opacity=".6"/>')
    open(os.path.join(SAL, 'florero.svg'), 'w').write(svg(W, H, c + jarro, todos_tonos() + vidrio))

if __name__ == '__main__':
    tulipan(); tulipan_mini(); ramo(); florero(); print('listo')
