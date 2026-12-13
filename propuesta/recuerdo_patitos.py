"""Escena pixel (recuerdo): Eduardo y Dallana sentados en una banca, de espalda, mirando la laguna de la
Universidad de Concepción con los cisnes de cuello negro, sus polluelos y los gansos. Sin frases.
Los personajes de espalda son los de la escena de la laguna (escena_laguna.py).
Uso: python propuesta/recuerdo_patitos.py assets/pixel/taller   (genera recuerdo-patitos.gif)
"""
import sys, os, math, random
from PIL import Image, ImageDraw

OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/pixel/taller'
W, H, K, F = 256, 144, 2, 48
TAU = 2 * math.pi
ORILLA, BORDE = 58, 111          # la laguna va de la orilla del fondo (y=58) al borde de piedra (y=111)

# personajes de espalda y su paleta, tomados de la escena de la laguna
_src = open(os.path.join(os.path.dirname(__file__), 'escena_laguna.py'), encoding='utf-8').read()
_ns = {}
exec(_src[_src.index('PAL = {'):_src.index('def pegar(')], _ns)
PAL, EL, ELLA = dict(_ns['PAL']), _ns['EL_ESPALDA'], _ns['ELLA_ESPALDA']

def lerp(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def pegar(im, filas, x0, y0, pal, hasta=None):
    p = im.load()
    for y, fila in enumerate(filas[:hasta]):
        for x, ch in enumerate(fila):
            if ch in pal and 0 <= x0 + x < W and 0 <= y0 + y < H:
                p[x0 + x, y0 + y] = pal[ch]

def espejo(filas):
    ancho = max(len(f) for f in filas)
    return [f.ljust(ancho, '.')[::-1] for f in filas]

# ---------- aves (miran a la derecha) ----------
AVES = {'K': (26, 26, 30), 'W': (250, 250, 246), 'w': (206, 212, 220), 'r': (220, 44, 54), 'g': (150, 156, 170),
        'o': (240, 150, 50), 'G': (128, 116, 104), 'D': (92, 82, 74), 'L': (226, 222, 214), 'e': (20, 20, 20)}
CISNE = [
    "..............KK..",
    ".............KKKrg",
    "..............KK.g",
    "..............KK..",
    ".............KK...",
    ".............KK...",
    "............KK....",
    "W...........KK....",
    "WW......WWWWKK....",
    "WWWWWWWWWWWWWW....",
    ".WWWWWWWWWWWWW....",
    "..wWWWWWWWWWWw....",
    "....wwwwwwwww.....",
]
POLLUELO = [
    "...ww.",
    "..wWWg",
    "WwWWw.",
    "WWWWWw",
    ".wwww.",
]
GANSO_BLANCO = [
    ".........WWo",
    "........WWWoo",
    "........WW...",
    ".......WW....",
    "W......WW....",
    "WWWWWWWWW....",
    "WWwWWWWWw....",
    ".wwwwwww.....",
]
GANSO_GRIS = [
    ".........GGo",
    "........GGGoo",
    "........GL...",
    ".......GL....",
    "D......GL....",
    "DDGDGDGDL....",
    "DGDGDGDLL....",
    ".LLLLLLL.....",
]
GANSO_COMIENDO = [   # con la cabeza bajo el agua y la cola arriba
    "W........",
    "WW.......",
    "WWWWWWWW.",
    "WWwWWWWWW",
    ".wwwwwwww",
]

def ave(im, forma, x, y, derecha=True, reflejo=True):
    filas = forma if derecha else espejo(forma)
    if reflejo:   # reflejo blanco cortado por la ondulación
        p = im.load(); alto = len(filas)
        for yy, fila in enumerate(filas[-3:]):
            for xx, ch in enumerate(fila):
                ry = y + alto + 2 - yy
                if ch in 'Ww' and 0 <= x + xx < W and ry < BORDE and (xx + ry) % 3:
                    p[x + xx, ry] = lerp(p[x + xx, ry], (230, 236, 236), .45)
    pegar(im, filas, x, y, AVES)
    if not reflejo: return
    d = ImageDraw.Draw(im)   # estela
    ancho = max(len(f) for f in filas)
    d.line([x - 2, y + len(filas), x + ancho + 1, y + len(filas)], fill=(150, 176, 170))

# ---------- fondo fijo: cielo, edificios, árboles, escultura y la orilla del frente ----------
def copa(d, cx, cy, r, base, claro, osc, rnd):
    for _ in range(16):
        dx, dy = rnd.randint(-r, r), rnd.randint(-r // 2, r // 2)
        rr = rnd.randint(r // 3, r // 2 + 2)
        d.ellipse([cx + dx - rr, cy + dy - rr, cx + dx + rr, cy + dy + rr], fill=base)
    for _ in range(12):
        dx, dy = rnd.randint(-r, r), rnd.randint(-r // 2, 0)
        d.ellipse([cx + dx - 2, cy + dy - 2, cx + dx + 2, cy + dy + 2], fill=claro)
    for _ in range(9):
        dx, dy = rnd.randint(-r, r), rnd.randint(0, r // 2)
        d.ellipse([cx + dx - 2, cy + dy - 1, cx + dx + 2, cy + dy + 2], fill=osc)

def fondo():
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); rnd = random.Random(5)
    for y in range(ORILLA):
        d.line([0, y, W, y], fill=lerp((126, 190, 240), (214, 234, 246), y / ORILLA))
    for (x, y, s) in ((18, 8, 14), (96, 5, 10), (170, 4, 12)):
        d.ellipse([x, y, x + s * 2, y + s * .7], fill=(250, 252, 255)); d.ellipse([x + s * .6, y - s * .3, x + s * 1.6, y + s * .5], fill=(250, 252, 255))
    # edificio de ladrillo y edificio blanco (al fondo, a la derecha)
    d.rectangle([150, 14, 226, 54], fill=(204, 122, 80)); d.line([150, 14, 226, 14], fill=(236, 226, 214), width=2)
    for y in range(18, 52, 6):
        d.line([150, y, 226, y], fill=(186, 104, 66))
        for x in range(154, 224, 9):
            d.rectangle([x, y + 1, x + 5, y + 4], fill=(238, 236, 230)); d.rectangle([x + 1, y + 2, x + 4, y + 3], fill=(70, 86, 104))
    d.rectangle([224, 2, 256, 54], fill=(228, 228, 222)); d.line([224, 2, 256, 2], fill=(200, 200, 196))
    for y in range(6, 52, 5):
        d.rectangle([228, y, 256, y + 2], fill=(150, 166, 182))
    # árboles del fondo
    for (cx, cy, r, base, claro, osc) in ((14, 26, 18, (64, 118, 60), (110, 166, 86), (40, 86, 46)),
                                          (64, 20, 20, (72, 128, 62), (126, 178, 92), (46, 92, 48)),
                                          (110, 26, 16, (84, 140, 70), (150, 196, 104), (52, 100, 52)),
                                          (140, 32, 12, (96, 150, 76), (160, 204, 110), (60, 110, 56))):
        d.rectangle([cx - 2, cy, cx + 2, ORILLA - 4], fill=(92, 70, 52))
        copa(d, cx, cy, r, base, claro, osc, rnd)
    # sauce llorón junto al agua
    d.rectangle([92, 22, 95, ORILLA - 3], fill=(96, 74, 54))
    for k in range(26):
        x = 74 + k * 1.6
        largo = 18 + (k * 7) % 14
        for j in range(largo):
            d.point((x + math.sin(j / 6) * 1.2, 16 + j + abs(k - 13) * .6), fill=(118, 170, 84) if (k + j) % 4 else (90, 146, 70))
    # escultura blanca (un aro grande sobre un pedestal)
    d.rectangle([30, 44, 40, ORILLA - 3], fill=(214, 210, 204))
    d.ellipse([22, 18, 46, 44], outline=(244, 244, 240), width=4); d.arc([22, 18, 46, 44], 200, 320, fill=(196, 196, 192), width=2)
    # pasto y arbustos de la orilla de enfrente, con gente chiquitita
    d.rectangle([0, ORILLA - 6, W, ORILLA], fill=(116, 170, 84))
    for x in range(0, W, 7): d.point((x + (x % 3), ORILLA - 5), fill=(146, 196, 104))
    for (cx, r) in ((6, 7), (52, 6), (70, 5), (128, 6), (146, 5)):
        d.ellipse([cx - r, ORILLA - 8 - r // 2, cx + r, ORILLA - 2], fill=(58, 112, 58))
    # orilla del frente: piedras, vereda de cemento con mosaico de piedrecitas y pétalos
    d.rectangle([0, BORDE, W, H], fill=(156, 156, 150))
    d.rectangle([0, BORDE, W, BORDE + 3], fill=(108, 110, 104)); d.line([0, BORDE, W, BORDE], fill=(84, 92, 80))
    for x in range(0, W, 5): d.point((x + (x * 7) % 3, BORDE + 1), fill=(96, 130, 80))
    for x0 in range(-40, W, 52):
        d.line([x0, H, x0 + 34, BORDE + 4], fill=(136, 136, 130))
    for y in range(BORDE + 4, H):
        for x in range(0, W):
            if (x + 2 * y) % 64 < 6 and (x * 13 + y * 7) % 3:
                im.putpixel((x, y), rnd.choice([(120, 120, 128), (176, 168, 156), (96, 104, 116), (190, 184, 172)]))
    for _ in range(26):
        im.putpixel((rnd.randint(0, W - 1), rnd.randint(BORDE + 4, H - 1)), rnd.choice([(236, 150, 170), (246, 196, 206)]))
    return im

FONDO = fondo()

def agua(im, f):
    """Laguna verde oscura con el reflejo del fondo, que se ondula."""
    p = im.load(); src = FONDO.load()
    for y in range(ORILLA, BORDE):
        t = (y - ORILLA) / (BORDE - ORILLA)
        base = lerp((50, 66, 54), (60, 84, 98), t)
        sy = ORILLA - 1 - int((y - ORILLA) * 1.1)
        k = .46 * (1 - t) + .08
        for x in range(W):
            onda = int(round(1.2 * math.sin(y * .45 + f * TAU / F * 2)))
            c = src[min(W - 1, max(0, x + onda)), sy] if sy >= 0 else (150, 200, 240)
            p[x, y] = lerp(base, c, k)
    # brillitos que se mueven
    rnd = random.Random(3)
    for _ in range(46):
        x0, y0, largo = rnd.randint(0, W), rnd.randint(ORILLA + 6, BORDE - 2), rnd.randint(2, 6)
        x = (x0 + int(f * 2 * 256 / F / 4)) % (W + 8) - 4
        if (rnd.random() + f / F) % 1 < .7:
            for j in range(largo):
                if 0 <= x + j < W: p[x + j, y0] = lerp(p[x + j, y0], (190, 214, 206), .55)

def isla(d):
    """Islita de camalotes (hojas redondas y flores lilas) con su borde negro."""
    d.ellipse([186, 63, 296, 84], fill=(70, 120, 56))
    d.arc([186, 63, 296, 84], 95, 190, fill=(26, 30, 32), width=2)
    rnd = random.Random(9)
    for _ in range(90):
        x, y = rnd.randint(188, 255), rnd.randint(63, 82)
        if ((x - 241) / 54) ** 2 + ((y - 73.5) / 10) ** 2 < .9:
            c = rnd.choice([(108, 164, 76), (132, 186, 90), (86, 140, 64)])
            d.ellipse([x - 2, y - 1, x + 1, y + 1], fill=c); d.point((x - 1, y - 1), fill=(170, 210, 120))
    for _ in range(22):
        x, y = rnd.randint(194, 255), rnd.randint(64, 78)
        if ((x - 241) / 50) ** 2 + ((y - 72) / 8) ** 2 < .9:
            d.line([x, y + 1, x, y + 3], fill=(70, 120, 56))
            d.point((x, y), fill=(196, 160, 230)); d.point((x - 1, y + 1), fill=(170, 130, 210)); d.point((x + 1, y + 1), fill=(220, 196, 244))

def corazon(im, x, y, col):
    forma = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"]
    p = im.load()
    for r, fila in enumerate(forma):
        for c, v in enumerate(fila):
            if v == '1' and 0 <= x + c < W and 0 <= y + r < H: p[x + c, y + r] = col

def banca(d, delante):
    """Banca de madera con patas de fierro, vista desde atrás. delante=True dibuja el respaldo."""
    x0, x1 = 94, 162
    if not delante:
        d.rectangle([x0 + 2, 125, x1 - 2, 128], fill=(132, 86, 50))           # asiento (detrás del respaldo)
        for x in (x0 + 6, x1 - 8): d.rectangle([x, 128, x + 2, 140], fill=(40, 58, 50))
        return
    for (y, alto) in ((114, 4), (120, 4)):
        d.rectangle([x0, y, x1, y + alto - 1], fill=(160, 104, 60))
        d.line([x0, y, x1, y], fill=(190, 134, 82)); d.line([x0, y + alto - 1, x1, y + alto - 1], fill=(112, 70, 40))
        d.line([x0, y, x0, y + alto - 1], fill=(112, 70, 40)); d.line([x1, y, x1, y + alto - 1], fill=(112, 70, 40))
    for x in (x0 + 4, x1 - 6):
        d.rectangle([x, 112, x + 2, 141], fill=(40, 58, 50)); d.point((x + 1, 112), fill=(70, 96, 84))
    d.rectangle([x0 + 2, 140, x0 + 10, 142], fill=(40, 58, 50)); d.rectangle([x1 - 10, 140, x1 - 2, 142], fill=(40, 58, 50))

def cuadro(f):
    im = FONDO.copy(); d = ImageDraw.Draw(im)
    agua(im, f); isla(d)
    fase = f / F * TAU
    # aves: se mecen y van y vienen despacito (todo vuelve al mismo lugar al final del GIF)
    bob = lambda k: 1 if (f // 4 + k) % 2 else 0
    cx1 = int(40 + 10 * math.sin(fase))
    ave(im, CISNE, cx1, 70 + bob(0), derecha=math.cos(fase) > 0)
    cx2 = int(118 + 12 * math.sin(fase + 2))
    der2 = math.cos(fase + 2) > 0
    ave(im, CISNE, cx2, 82 + bob(1), derecha=der2)
    for n in range(2):   # polluelos detrás de su mamá
        px = cx2 - 9 - n * 8 if der2 else cx2 + 18 + n * 8
        ave(im, POLLUELO, px, 90 + bob(n + 2), derecha=der2)
    for n, (x0, y0, amp, forma) in enumerate(((10, 92, 8, GANSO_BLANCO), (190, 92, 10, GANSO_GRIS), (214, 99, 7, GANSO_BLANCO), (160, 100, 9, GANSO_GRIS))):
        gx = int(x0 + amp * math.sin(fase * (1 if n % 2 else -1) + n))
        derecha = math.cos(fase * (1 if n % 2 else -1) + n) * (1 if n % 2 else -1) > 0
        come = n == 2 and 20 <= f < 30
        ave(im, GANSO_COMIENDO if come else forma, gx, y0 + (3 if come else 0) + bob(n + 4), derecha=derecha)
    # la banca, ellos de espalda (ella apoyada en él) y el brazo de él sobre su espalda
    banca(d, False)
    pegar(im, ELLA, 110, 99, PAL, hasta=18)
    pegar(im, EL, 124, 96, PAL, hasta=20)
    d.rectangle([115, 109, 126, 110], fill=PAL['B']); d.line([115, 111, 126, 111], fill=PAL['b'])
    d.rectangle([113, 109, 115, 111], fill=PAL['S'])
    banca(d, True)
    # corazón que sube entre los dos
    t = (f % 24) / 24
    if t < .8:
        corazon(im, 120 + int(2 * math.sin(t * 9)), int(94 - t * 26), (232, 72, 104) if t < .6 else (240, 150, 170))
    # ramas del sauce del frente, meciéndose
    for k in range(10):
        x = 2 + k * 2.2
        for j in range(30 + (k * 5) % 12):
            d.point((x + math.sin(j / 7 + fase) * 1.5, j), fill=(104, 160, 78) if (k + j) % 3 else (74, 130, 62))
    return im

os.makedirs(OUT, exist_ok=True)
cuadros = [cuadro(f).resize((W * K, H * K), Image.NEAREST) for f in range(F)]
cuadros[0].save(f'{OUT}/recuerdo-patitos.gif', save_all=True, append_images=cuadros[1:], duration=120, loop=0, optimize=True)
cuadro(0).save(f'{OUT}/../recuerdo-patitos_f0.png') if '--f0' in sys.argv else None
print('recuerdo-patitos.gif', F, 'cuadros')
