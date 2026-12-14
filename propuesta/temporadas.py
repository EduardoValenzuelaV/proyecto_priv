"""Arte pixel de las temporadas (js/temporadas.js): Halloween, San Valentín y Año Nuevo.
Uso: python propuesta/temporadas.py  ->  assets/pixel/temporadas.png y assets/pixel/torta.png (80x64, la torta del cumpleaños) (16 cuadros de 16x16, en este orden):
  0 calabaza encendida · 1 murciélago (alas arriba) · 2 murciélago (alas abajo) · 3 fantasmita · 4 dulce de maíz
  5 corazón de papel rojo · 6 corazón rosa · 7 corazón lila · 8 sobre de amor · 9 copa de champaña
  10 globo rojo · 11 globo amarillo · 12 globo celeste · 13 regalo · 14 tortita con velita · 15 estrella dorada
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


def globo(c, h, d):
    """Globo de cumpleaños: óvalo con brillo, nudito y la puntita del hilo."""
    pal = {'k': '#4a2a3a', 'c': c, 'h': h, 'd': d, 's': '#8a7a8a'}
    g = [['.'] * 16 for _ in range(16)]
    for yy in range(16):
        for xx in range(16):
            if ((xx - 7.5) / 5.6) ** 2 + ((yy - 6.2) / 6.2) ** 2 <= 1: g[yy][xx] = 'c'
    base = [f[:] for f in g]
    for yy in range(16):
        for xx in range(16):
            if base[yy][xx] == 'c' and any(not (0 <= yy + a < 16 and 0 <= xx + b < 16) or base[yy + a][xx + b] == '.' for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                g[yy][xx] = 'k'
    for (yy, xx) in ((3, 5), (4, 4), (4, 5), (5, 4), (3, 6)): g[yy][xx] = 'h'
    for (yy, xx) in ((9, 10), (10, 9), (8, 11)): g[yy][xx] = 'd'
    g[13][7] = g[13][8] = 'k'; g[14][7] = 'd'; g[14][8] = 'd'; g[15][8] = 's'
    return pal, [''.join(f) for f in g]


REGALO = ({'k': '#4a2a3a', 'p': '#5aa0e0', 'P': '#8cc4f4', 'c': '#ffd84a', 'C': '#fff0a0'}, [
    "................",
    "....kk....kk....",
    "...kcCk..kCck...",
    "...kcck..kcck...",
    "....kkcckcck....",
    ".kkkkkkcckkkkkk.",
    ".kPPPPkcckPPPPk.",
    ".kPPPPkcckPPPPk.",
    ".kkkkkkcckkkkkk.",
    "..kpppkcckpppk..",
    "..kpppkcckpppk..",
    "..kcccccccccck..",
    "..kpppkcckpppk..",
    "..kpppkcckpppk..",
    "..kkkkkkkkkkkk..",
    "................"])
TORTITA = ({'k': '#4a2a3a', 'w': '#fff8f0', 'r': '#ff8fb1', 'b': '#f2c27f', 'B': '#d99a4e', 'f': '#ffb020', 'y': '#fff0a0', 'v': '#7ab8f0'}, [
    ".......y........",
    "......fyf.......",
    ".......f........",
    ".......v........",
    ".......v........",
    "...kkkkvkkkkk...",
    "..kwwwwwwwwwwk..",
    "..kwrwwrwwrwwk..",
    "..krkrkkrkkrrk..",
    "..kbbbbbbbbbbk..",
    "..kBbbBbbBbbBk..",
    "..kbbbbbbbbbbk..",
    "..kwwwwwwwwwwk..",
    ".kkkkkkkkkkkkkk.",
    "kwwwwwwwwwwwwwwk",
    ".kkkkkkkkkkkkkk."])


def estrella():
    import math
    pal = {'k': '#7a4a10', 'c': '#ffd24a', 'h': '#fff4b0', 'd': '#e8a020'}
    pts = [(7.5 + (7 if i % 2 == 0 else 3) * math.cos(-math.pi / 2 + i * math.pi / 5), 8 + (7 if i % 2 == 0 else 3) * math.sin(-math.pi / 2 + i * math.pi / 5)) for i in range(10)]
    def dentro(x, y):
        c = False
        for i in range(10):
            (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % 10]
            if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
        return c
    g = [['c' if dentro(x + .5, y + .5) else '.' for x in range(16)] for y in range(16)]
    base = [f[:] for f in g]
    for y in range(16):
        for x in range(16):
            if base[y][x] == 'c' and any(not (0 <= y + a < 16 and 0 <= x + b < 16) or base[y + a][x + b] == '.' for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): g[y][x] = 'k'
    for (y, x) in ((5, 6), (6, 6), (6, 7), (7, 5)):
        if g[y][x] == 'c': g[y][x] = 'h'
    for (y, x) in ((10, 9), (11, 10), (9, 10)):
        if g[y][x] == 'c': g[y][x] = 'd'
    return pal, [''.join(f) for f in g]


CUADROS = [CALABAZA, MURCIELAGO_A, MURCIELAGO_B, FANTASMA, DULCE,
           corazon('#e8404f', '#ff9aa6', '#b8243a'), corazon('#ff8fb1', '#ffd0de', '#d8608a'), corazon('#b896d4', '#e6d8f2', '#8a68ae'),
           sobre(), COPA,
           globo('#ff6a7a', '#ffc4cc', '#d84a5a'), globo('#ffd24a', '#fff4b0', '#e0a820'), globo('#6ab8f0', '#cdeaff', '#3a88c8'),
           REGALO, TORTITA, estrella()]


def hex_a_rgba(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def main():
    im = Image.new('RGBA', (16 * len(CUADROS), 16), (0, 0, 0, 0))
    for k, (pal, filas) in enumerate(CUADROS):
        assert len(filas) == 16 and all(len(f) == 16 for f in filas), k
        for y, f in enumerate(filas):
            for x, ch in enumerate(f):
                if ch != '.': im.putpixel((k * 16 + x, y), hex_a_rgba(pal[ch]))
    im.save(SALIDA, optimize=True)


def torta_grande():
    """Torta de cumpleaños (80x64) para la sección del cumpleaños: dos pisos con betún que chorrea, frutillas,
    chispitas y tres velitas sin llama (las llamas son de CSS, para poder soplarlas)."""
    W, H = 80, 64
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); px = im.load()
    def rect(x0, y0, x1, y1, c):
        for yy in range(y0, y1 + 1):
            for xx in range(x0, x1 + 1): px[xx, yy] = hex_a_rgba(c)
    def punto(xx, yy, c): px[xx, yy] = hex_a_rgba(c)
    # plato
    for xx in range(4, 76):
        for yy in range(56, 61):
            if ((xx - 39.5) / 36) ** 2 + ((yy - 58) / 3) ** 2 <= 1: px[xx, yy] = hex_a_rgba('#f4f0ff' if yy < 59 else '#c9c0e8')
    # piso de abajo: bizcocho con relleno de frutilla y betún crema que chorrea
    rect(9, 36, 70, 56, '#f2c27f'); rect(9, 44, 70, 46, '#ff8fb1'); rect(9, 52, 70, 53, '#e8a868')
    rect(9, 32, 70, 37, '#fff4ea')
    for k, xx in enumerate(range(11, 70, 6)):
        largo = 3 + (k * 7) % 5
        rect(xx, 37, xx + 2, 37 + largo, '#fff4ea'); punto(xx + 1, 38 + largo, '#fff4ea')
    for (xx, yy, c) in ((14, 41, '#7ab8f0'), (22, 49, '#ffd24a'), (31, 40, '#b896d4'), (40, 50, '#7ab8f0'), (49, 41, '#ffd24a'), (58, 49, '#b896d4'), (65, 41, '#7ab8f0'), (18, 55, '#b896d4'), (55, 55, '#ffd24a')):
        rect(xx, yy, xx + 1, yy, c)
    # piso de arriba: betún lila con chorritos blancos y corazones
    rect(19, 18, 60, 32, '#d8c0f0'); rect(19, 16, 60, 19, '#fff8f0')
    for k, xx in enumerate(range(21, 60, 5)):
        largo = 2 + (k * 3) % 4
        rect(xx, 19, xx + 1, 19 + largo, '#fff8f0')
    for cx_ in (28, 40, 52):   # corazoncitos
        for (a, b) in ((0, 0), (2, 0), (-1, 1), (0, 1), (1, 1), (2, 1), (3, 1), (0, 2), (1, 2), (2, 2), (1, 3)):
            punto(cx_ - 1 + a, 25 + b, '#e8607a')
    # frutillas en el borde de arriba
    for xx in (21, 33, 46, 58):
        rect(xx, 13, xx + 2, 15, '#e8404f'); punto(xx + 1, 12, '#5aa04a'); punto(xx, 12, '#5aa04a'); punto(xx + 1, 14, '#ffd0d6')
    # velitas (sin llama)
    for xx in (29, 39, 49):
        for yy in range(4, 16):
            px[xx, yy] = hex_a_rgba('#ffffff' if (yy // 2) % 2 else '#ff8fb1'); px[xx + 1, yy] = hex_a_rgba('#f2e6ff' if (yy // 2) % 2 else '#e8709a')
        punto(xx, 3, '#5a3a2a'); punto(xx + 1, 3, '#5a3a2a')
    # contorno oscuro automático
    base = im.copy(); bp = base.load(); borde = hex_a_rgba('#5a2a3a')
    for yy in range(H):
        for xx in range(W):
            if bp[xx, yy][3] == 0 and any(0 <= xx + a < W and 0 <= yy + b < H and bp[xx + a, yy + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                px[xx, yy] = borde
    im.save(os.path.join(os.path.dirname(SALIDA), 'torta.png'), optimize=True)


if __name__ == '__main__':
    main()
    torta_grande()
