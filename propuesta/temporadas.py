"""Arte pixel de las temporadas (js/temporadas.js): Halloween, San Valentín y Año Nuevo.
Uso: python propuesta/temporadas.py  ->  assets/pixel/temporadas.png (10 cuadros de 16x16, en este orden):
  0 calabaza encendida · 1 murciélago (alas arriba) · 2 murciélago (alas abajo) · 3 fantasmita · 4 dulce de maíz
  5 corazón de papel rojo · 6 corazón rosa · 7 corazón lila · 8 sobre de amor · 9 copa de champaña
Se dibujan a mano con mapas de letras (cada letra es un color) para que se vean como el resto del pixel art del proyecto."""
from PIL import Image
import os

SALIDA = os.path.join(os.path.dirname(__file__), '..', 'assets', 'pixel', 'temporadas.png')

CALABAZA = ({'k': '#3a1d0a', 'o': '#f28a2a', 'O': '#ffb354', 'd': '#c8581a', 'y': '#ffe066', 'g': '#5a8a3a'}, [
    "................",
    ".......kk.......",
    "......kgk.......",
    "...kkkkgkkkkk...",
    "..kOoooodooooOk.",
    ".kOooooodoooooOk",
    ".kooyyodoyyoook.",
    "kOooyyodoyyooOOk",
    "kooooodyoooooodk",
    "kooyoyoyoyoyooOk",
    "kooyyyyyyyyyoook",
    ".kooyoyodyoyook.",
    ".kOooooodoooooOk",
    "..kddooodooddk..",
    "...kkkkkkkkkk...",
    "................"])
PAL_MURCIELAGO = {'k': '#1a1028', 'w': '#5a4478', 'b': '#3b2a52', 'e': '#ffd24a', 'f': '#ffffff'}
MURCIELAGO_A = (PAL_MURCIELAGO, [
    "................", "................", "................", "................",
    "kw....k..k....wk",
    "kww..kbkkbk..wwk",
    "kwww.kebbek.wwwk",
    "kwwwwkbbbbkwwwwk",
    ".kwwwwkbbkwwwwk.",
    "..kw.wkffkw.wk..",
    "...k..k..k..k...",
    "................", "................", "................", "................", "................"])
MURCIELAGO_B = (PAL_MURCIELAGO, [
    "................", "................", "................", "................", "................",
    "......k..k......",
    ".....kbkkbk.....",
    "kkk..kebbek..kkk",
    "kwwwkkbbbbkkwwwk",
    ".kwwwwkbbkwwwwk.",
    "..kwwwkffkwwwk..",
    "...kwk....kwk...",
    "....k......k....",
    "................", "................", "................"])
FANTASMA = ({'k': '#4a3a6a', 'w': '#f6f4ff', 's': '#d6d0ee', 'e': '#2a1d3a', 'p': '#ff9db0'}, [
    "................",
    "......kkkk......",
    "....kkwwwwkk....",
    "...kwwwwwwwwk...",
    "..kwwwwwwwwwwk..",
    "..kwweewweewwk..",
    "..kwweewweewwk..",
    "..kwpwwwwwwpwk..",
    "..kwwwwkkwwwwk..",
    "..kwwwwwwwwwsk..",
    "..kwwwwwwwwssk..",
    "..kwswwwswwssk..",
    "..kwwkkwwkkwwk..",
    "...kk..kk..kk...",
    "................", "................"])
DULCE = ({'k': '#5a2a10', 'w': '#fffaf0', 'o': '#ff9a3a', 'y': '#ffd84a'}, [
    "................", "................",
    ".......kk.......",
    "......kwwk......",
    "......kwwk......",
    ".....kooook.....",
    ".....kooook.....",
    "....kooooook....",
    "....kooooook....",
    "...kyyyyyyyyk...",
    "...kyyyyyyyyk...",
    "..kyyyyyyyyyyk..",
    "..kkkkkkkkkkkk..",
    "................", "................", "................"])
COPA = ({'k': '#5a4a3a', 'g': '#e9f3ff', 'y': '#ffd86a', 'Y': '#fff0b0', 'w': '#ffffff'}, [
    "........w.......",
    "......w...w.....",
    ".....kkkkkk.....",
    ".....kYyyyk.....",
    ".....kYywyk.....",
    ".....kyyyyk.....",
    ".....kyywyk.....",
    ".....kgyyyk.....",
    "......kggk......",
    ".......kk.......",
    ".......kk.......",
    ".......kk.......",
    ".......kk.......",
    ".....kkkkkk.....",
    "....kggggggk....",
    "................"])


def corazon(c, h, d):
    """Corazón de papel: forma calculada, borde oscuro, brillo arriba a la izquierda y sombra abajo a la derecha."""
    pal = {'k': '#5a1020', 'c': c, 'h': h, 'd': d, 'w': '#fff6f8'}
    filas = []
    for y in range(16):
        f = ''
        for x in range(16):
            u, v = (x - 7.5) / 6.6, (8.4 - y) / 6.6
            f += 'c' if (u * u + v * v - 1) ** 3 - u * u * v ** 3 <= 0 else '.'
        filas.append(f)
    g = [list(f) for f in filas]
    for y in range(16):
        for x in range(16):
            if g[y][x] == 'c' and any(not (0 <= y + dy < 16 and 0 <= x + dx < 16) or filas[y + dy][x + dx] == '.' for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                g[y][x] = 'k'
    for (y, x) in ((3, 3), (3, 4), (4, 3), (4, 4), (5, 3), (2, 4)):
        if g[y][x] == 'c': g[y][x] = 'h'
    for (y, x) in ((10, 10), (9, 11), (8, 12), (11, 9), (12, 8)):
        if g[y][x] == 'c': g[y][x] = 'd'
    return pal, [''.join(f) for f in g]


def sobre():
    pal = {'k': '#7a4a3a', 'p': '#fff4e6', 's': '#f2dcc4', 'r': '#e0303f', 'R': '#ff7a86'}
    g = [['.'] * 16 for _ in range(16)]
    for y in range(4, 13):
        for x in range(1, 15):
            g[y][x] = 'k' if y in (4, 12) or x in (1, 14) else 'p'
    for i in range(7):   # solapa en V
        g[5 + i // 1 if 5 + i < 12 else 11][2 + i] = 's' if i < 6 else 'k'
        g[5 + i if 5 + i < 12 else 11][13 - i] = 's' if i < 6 else 'k'
    for (y, x) in ((5, 2), (6, 3), (7, 4), (8, 5), (9, 6), (5, 13), (6, 12), (7, 11), (8, 10), (9, 9)):
        g[y][x] = 'k'
    for (y, x, c) in ((8, 7, 'r'), (8, 8, 'r'), (9, 7, 'r'), (9, 8, 'r'), (10, 7, 'r'), (10, 8, 'r'), (8, 6, 'r'), (8, 9, 'r'), (9, 6, 'r'), (9, 9, 'r'), (7, 6, 'r'), (7, 9, 'r'), (8, 7, 'R')):
        g[y][x] = c
    return pal, [''.join(f) for f in g]


CUADROS = [CALABAZA, MURCIELAGO_A, MURCIELAGO_B, FANTASMA, DULCE,
           corazon('#e8404f', '#ff9aa6', '#b8243a'), corazon('#ff8fb1', '#ffd0de', '#d8608a'), corazon('#b896d4', '#e6d8f2', '#8a68ae'),
           sobre(), COPA]


def hex_a_rgba(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def main():
    im = Image.new('RGBA', (16 * len(CUADROS), 16), (0, 0, 0, 0))
    for k, (pal, filas) in enumerate(CUADROS):
        assert len(filas) == 16 and all(len(f) == 16 for f in filas), k
        for y, f in enumerate(filas):
            for x, ch in enumerate(f):
                if ch != '.': im.putpixel((k * 16 + x, y), hex_a_rgba(pal[ch]))
    im.save(SALIDA, optimize=True)


if __name__ == '__main__':
    main()
