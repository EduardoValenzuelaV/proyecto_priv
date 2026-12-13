"""Escena pixel: Eduardo y Dallana caminando de la mano por la Universidad de Concepción.
De fondo, el Campanil (la torre del reloj), el edificio blanco, el bosque del cerro, el pino grande,
la palmera, el árbol dorado y el laurel de flor rosado. Alejandro (con gorrito navideño) los sigue.
Los personajes son los mismos de la escena de la lluvia (escena_lluvia.py), con otra ropa:
Dallana con blusa celeste y pantalón crema; Eduardo con polerón blanco, jeans y zapatillas blancas.
Uso: python propuesta/escena_udec.py assets/pixel/udec   (genera udec.gif y udec_f0.png)
"""
import sys, math, random, os
from PIL import Image, ImageDraw

OUT = sys.argv[1] if len(sys.argv) > 1 else 'udec'
W, H, K, F = 256, 144, 2, 48
TAU = 2 * math.pi

# Sprites y paleta de la pareja: se toman de la escena de la lluvia para que se vean iguales.
_src = open(os.path.join(os.path.dirname(__file__), 'escena_lluvia.py'), encoding='utf-8').read()
_ini, _fin = _src.index('# ---------- personajes'), _src.index('def pegar(')
_ns = {}
exec(_src[_ini:_fin], _ns)
PAL = dict(_ns['PAL'])
ELLA_ARRIBA, ELLA_PIERNAS, EL_ARRIBA, EL_PIERNAS = _ns['ELLA_ARRIBA'], _ns['ELLA_PIERNAS'], _ns['EL_ARRIBA'], _ns['EL_PIERNAS']
# ropa para el paseo por la U
PAL.update({
    'V': (120, 184, 232), 'v': (82, 140, 200), 'u': (172, 214, 246), 'T': (214, 236, 252),   # blusa celeste
    'N': (246, 246, 242), 'n': (214, 218, 228), 'A': (188, 196, 214), 'a': (232, 236, 244),   # polerón y zapatillas blancas
    'W': (252, 252, 250),
})
PAL_ELLA = dict(PAL, P=(238, 224, 192), p=(208, 190, 152))   # pantalón crema
PAL_EL = dict(PAL)                                            # jeans

def lerp(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def degradado(im, x0, y0, x1, y1, c0, c1, pasos=8):
    p = im.load()
    for y in range(max(0, y0), min(H, y1)):
        nivel = (y - y0) / max(1, (y1 - y0)) * pasos
        a, b = int(nivel), min(pasos, int(nivel) + 1)
        ca, cb = lerp(c0, c1, a / pasos), lerp(c0, c1, b / pasos)
        for x in range(max(0, x0), min(W, x1)):
            umbral = ((x % 2) * 2 + (y % 2)) / 4 + .125
            p[x, y] = cb if nivel - a > umbral else ca

def pegar(im, filas, x0, y0, pal):
    p = im.load()
    for y, fila in enumerate(filas):
        for x, ch in enumerate(fila):
            if ch != '.' and 0 <= x0 + x < W and 0 <= y0 + y < H:
                p[x0 + x, y0 + y] = pal[ch]

def espejo_piernas(filas):
    ancho = max(len(f) for f in filas)
    swap = {'P': 'p', 'p': 'P'}
    return [''.join(swap.get(c, c) for c in f.ljust(ancho, '.')[::-1]) for f in filas]

CORAZON = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"]
def figura(im, forma, x, y, col):
    p = im.load()
    for r, fila in enumerate(forma):
        for c, v in enumerate(fila):
            if v == '1' and 0 <= x + c < W and 0 <= y + r < H:
                p[x + c, y + r] = col

# ---------- colores ----------
CIELO_A, CIELO_B = (38, 102, 206), (162, 210, 248)
BLANCO, BLANCO_S, BLANCO_SS = (248, 246, 238), (214, 216, 226), (182, 188, 204)
PASTO = [(58, 128, 48), (78, 154, 58), (104, 178, 70), (142, 204, 96)]
PIEDRA = [(116, 118, 128), (150, 152, 160), (178, 180, 186), (204, 204, 208)]
BOSQUE = [(40, 82, 70), (52, 100, 80), (68, 120, 92)]
PINO = [(26, 70, 48), (36, 92, 58), (54, 118, 70), (80, 146, 84)]
ORO = [(170, 92, 34), (210, 132, 46), (236, 172, 64), (250, 208, 104)]
ROSA = [(196, 86, 128), (230, 128, 166), (248, 170, 198), (255, 210, 226)]
PALMA = [(70, 112, 34), (112, 152, 40), (156, 192, 62), (196, 220, 104)]

random.seed(17)

# ---------- capas fijas ----------
def nubes(im, f):
    """Nubes finitas (cirros) que se mueven muy despacio: 64 px en todo el loop."""
    d = ImageDraw.Draw(im, 'RGBA')
    rnd = random.Random(5)
    for k in range(9):
        x0 = rnd.randint(0, W + 64); y0 = rnd.randint(6, 52); largo = rnd.randint(26, 60)
        x0 = (x0 - (f * 64) // F) % (W + 64) - 64
        for j in range(largo):
            yy = y0 - j * rnd.choice((0, 0, 0, 1)) // 3 + int(2 * math.sin(j / 7 + k))
            a = int(150 * math.sin(math.pi * j / largo))
            d.point((x0 + j, yy), fill=(255, 255, 255, a))
            if j % 3 == 0: d.point((x0 + j + 1, yy + 1), fill=(255, 255, 255, a // 2))

def cerro(im):
    """Bosque del cerro detrás de la universidad."""
    d = ImageDraw.Draw(im)
    rnd = random.Random(8)
    for x in range(W):
        top = 72 + int(6 * math.sin(x / 23) + 4 * math.sin(x / 9 + 1))
        d.line([x, top, x, 100], fill=BOSQUE[1])
        if rnd.random() < .4: d.point((x, top - 1), fill=BOSQUE[1])
    for _ in range(170):
        x, y = rnd.randint(0, W - 1), rnd.randint(70, 98)
        if im.getpixel((x, y)) == BOSQUE[1]:
            d.polygon([(x, y - 3), (x - 2, y + 1), (x + 2, y + 1)], fill=rnd.choice((BOSQUE[0], BOSQUE[2])))

def edificio(im):
    """Edificio blanco de la facultad, a la izquierda (como en las fotos)."""
    d = ImageDraw.Draw(im)
    x0, x1, y0, y1 = -2, 94, 40, 104
    d.rectangle([x0, y0, x1, y1], fill=BLANCO)
    d.rectangle([x1 - 7, y0, x1, y1], fill=BLANCO_S)                 # costado en sombra
    # pisos y cornisas
    for y in (y0, 60, 80):
        d.line([x0, y, x1, y], fill=BLANCO_SS); d.line([x0, y + 1, x1 - 8, y + 1], fill=(255, 255, 250))
    # azotea con la sala de vidrio y los tubos
    d.rectangle([6, 30, 70, 40], fill=BLANCO_S); d.line([6, 30, 70, 30], fill=BLANCO)
    for x in range(10, 66, 9):
        d.rectangle([x, 32, x + 6, 38], fill=(46, 54, 70)); d.point((x + 1, 33), fill=(120, 150, 190))
    d.rectangle([40, 18, 42, 30], fill=(196, 200, 208)); d.rectangle([40, 18, 47, 20], fill=(196, 200, 208)); d.point((41, 18), fill=(230, 232, 236))
    d.rectangle([24, 24, 28, 30], fill=(214, 216, 222))
    # ventanas con persianas de madera
    rnd = random.Random(3)
    for fila, y in enumerate((45, 65, 85)):
        for x in range(4, 84, 20):
            d.rectangle([x, y, x + 14, y + 11], fill=(40, 46, 60))
            if rnd.random() < .55:
                hasta = y + rnd.randint(4, 11)
                for yy in range(y + 1, hasta, 2): d.line([x + 1, yy, x + 13, yy], fill=(158, 112, 70))
            d.line([x + 7, y, x + 7, y + 11], fill=(214, 216, 222))
            d.point((x + 2, y + 2), fill=(140, 170, 210))
    # bajada de agua
    d.line([79, 42, 79, 104], fill=BLANCO_SS)

def campanil(im, f):
    """El Campanil: torre blanca con dos relojes verdes, campanario con arcos y techo en punta."""
    d = ImageDraw.Draw(im)
    cx = 178                      # borde izquierdo de la cara frontal
    fw, sw = 12, 5                # ancho cara frontal y lateral
    base = 102
    # fuste
    d.rectangle([cx, 40, cx + fw, base], fill=BLANCO)
    d.rectangle([cx + fw + 1, 41, cx + fw + sw, base], fill=BLANCO_S)
    d.line([cx + fw + sw, 41, cx + fw + sw, base], fill=BLANCO_SS)
    d.line([cx, 40, cx, base], fill=(255, 255, 252))
    d.line([cx + 6, 46, cx + 6, base - 4], fill=(226, 226, 224))          # canal vertical
    for y in range(50, base - 6, 11):
        d.rectangle([cx + 5, y, cx + 7, y + 3], fill=(84, 92, 112))      # ventanitas
        d.point((cx + fw + 3, y + 1), fill=(130, 138, 156))
    # cuerpo de los relojes (un poco más ancho) con cornisa
    d.rectangle([cx - 1, 26, cx + fw + 1, 40], fill=BLANCO)
    d.rectangle([cx + fw + 2, 27, cx + fw + sw + 1, 40], fill=BLANCO_S)
    d.line([cx - 2, 40, cx + fw + sw + 2, 40], fill=BLANCO_SS); d.line([cx - 2, 26, cx + fw + sw + 2, 26], fill=BLANCO_SS)
    # reloj frontal (marca las 5:17, por el 17)
    rx, ry = cx + 6, 33
    d.ellipse([rx - 5, ry - 5, rx + 5, ry + 5], fill=(236, 236, 230))
    d.ellipse([rx - 4, ry - 4, rx + 4, ry + 4], fill=(76, 150, 138))
    d.ellipse([rx - 3, ry - 3, rx + 3, ry + 3], fill=(96, 172, 156))
    for k in range(12):
        a = k / 12 * TAU
        d.point((rx + round(3.6 * math.sin(a)), ry - round(3.6 * math.cos(a))), fill=(220, 240, 232))
    am = 17 / 60 * TAU; ah = (5 + 17 / 60) / 12 * TAU
    d.line([rx, ry, rx + round(3.4 * math.sin(am)), ry - round(3.4 * math.cos(am))], fill=(24, 30, 34))
    d.line([rx, ry, rx + round(2.2 * math.sin(ah)), ry - round(2.2 * math.cos(ah))], fill=(24, 30, 34))
    # reloj lateral (en perspectiva)
    lx = cx + fw + 4
    d.ellipse([lx - 2, ry - 5, lx + 1, ry + 5], fill=(214, 216, 222)); d.ellipse([lx - 1, ry - 4, lx + 1, ry + 4], fill=(70, 134, 124))
    # balcón y campanario con arcos
    d.rectangle([cx - 2, 23, cx + fw + sw + 2, 25], fill=BLANCO); d.line([cx - 2, 25, cx + fw + sw + 2, 25], fill=BLANCO_SS)
    d.rectangle([cx, 12, cx + fw, 23], fill=BLANCO); d.rectangle([cx + fw + 1, 13, cx + fw + sw, 23], fill=BLANCO_S)
    for ax in (cx + 2, cx + 7):
        d.rectangle([ax, 16, ax + 2, 22], fill=(64, 70, 90)); d.point((ax + 1, 15), fill=(64, 70, 90))
    d.rectangle([cx + fw + 2, 16, cx + fw + 3, 22], fill=(96, 102, 120))
    # campanita que se balancea
    b = [0, 1, 0, -1][(f // 6) % 4]
    d.point((cx + 8 + b, 19), fill=(206, 166, 70))
    # balaustrada del campanario
    for x in range(cx - 1, cx + fw + sw + 2, 2): d.point((x, 22), fill=BLANCO_SS)
    # techo escalonado y aguja
    d.rectangle([cx - 1, 10, cx + fw + sw + 1, 12], fill=BLANCO); d.line([cx - 1, 12, cx + fw + sw + 1, 12], fill=BLANCO_SS)
    d.polygon([(cx + 1, 10), (cx + 9, 3), (cx + fw + sw - 1, 10)], fill=BLANCO)
    d.polygon([(cx + 9, 3), (cx + fw + sw - 1, 10), (cx + 11, 10)], fill=BLANCO_S)
    d.line([cx + 9, -2, cx + 9, 3], fill=(150, 156, 170))
    # sombra suave de la torre en el pasto
    return cx

def pino(im, cx, top, base, ancho, sem):
    d = ImageDraw.Draw(im); rnd = random.Random(sem)
    d.rectangle([cx - 1, base - 6, cx + 1, base], fill=(90, 62, 44))
    for y in range(top, base - 4):
        t = (y - top) / (base - 4 - top)
        hw = ancho * (0.2 + 0.8 * math.sin(t * math.pi * .55)) + (2 if (y - top) % 6 < 3 else 0) * t + rnd.choice((-1, 0, 0, 1))
        for x in range(int(cx - hw), int(cx + hw) + 1):
            lado = (x - cx) / max(1, hw)
            c = PINO[2] if lado < -.3 else PINO[1] if lado < .35 else PINO[0]
            if (y - top) % 6 == 5 and abs(lado) < .9: c = PINO[0]
            if rnd.random() < .1: c = PINO[3] if lado < 0 else PINO[0]
            d.point((x, y), fill=c)
    d.point((cx, top - 1), fill=PINO[2])

def copa(im, cx, cy, rx, ry, pal, sem, densidad=1.0):
    """Copa redonda de árbol hecha con muchas manchitas (luz desde la izquierda)."""
    d = ImageDraw.Draw(im); rnd = random.Random(sem)
    for _ in range(int(rx * ry * 1.6 * densidad)):
        a = rnd.random() * TAU; r = math.sqrt(rnd.random())
        x = cx + r * rx * math.cos(a); y = cy + r * ry * math.sin(a)
        luz = (-(x - cx) / rx - (y - cy) / ry) * .5 + rnd.uniform(-.35, .35)
        c = pal[3] if luz > .55 else pal[2] if luz > .05 else pal[1] if luz > -.5 else pal[0]
        rr = rnd.choice((1, 1, 2))
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=c)

def tronco(im, pts, ancho, col=(100, 70, 50), luz=(140, 100, 70)):
    d = ImageDraw.Draw(im)
    d.line(pts, fill=col, width=ancho)
    d.line([(x - 1, y) for x, y in pts], fill=luz, width=1)

def palmera(im, f):
    d = ImageDraw.Draw(im)
    pts = [(214 + int(4 * math.sin(i / 14)), 104 - i) for i in range(0, 48, 2)]
    for i, (x, y) in enumerate(pts):
        d.rectangle([x - 2, y - 1, x + 1, y], fill=(132, 104, 70) if i % 2 else (108, 82, 56))
        d.point((x - 2, y), fill=(168, 136, 94))
    tx, ty = pts[-1]
    mece = math.sin(f / F * TAU)
    hojas = [(-168, 22, 12), (-140, 24, 10), (-112, 18, 6), (-84, 14, 4), (-60, 18, 6), (-34, 24, 10), (-8, 22, 12), (160, 16, 10), (20, 16, 10)]
    for k, (ang, largo, caida) in enumerate(hojas):
        a = math.radians(ang)
        prev = None
        for j in range(largo):
            t = j / largo
            x = tx + math.cos(a) * j + mece * t * 1.5
            y = ty + math.sin(a) * j * .8 + caida * t * t
            atras = ang in (160, 20)
            base = PALMA[1] if atras else PALMA[2]
            d.point((x, y), fill=PALMA[3] if (j < 5 and not atras) else base)
            if j > 2 and j % 2 == 0:
                l = 3 if t < .7 else 2
                d.line([(x, y), (x - math.sin(a) * 0 + (1 if math.cos(a) > 0 else -1) * l * .6, y + l)], fill=PALMA[0] if atras else PALMA[1])
                d.line([(x, y), (x - (1 if math.cos(a) > 0 else -1) * l * .3, y + l)], fill=PALMA[1] if atras else PALMA[2])
    d.ellipse([tx - 3, ty - 1, tx + 2, ty + 3], fill=(128, 96, 48)); d.point((tx - 1, ty), fill=(176, 140, 70))

def estatua(im):
    d = ImageDraw.Draw(im)
    d.ellipse([12, 100, 62, 112], fill=PINO[1]); d.ellipse([14, 99, 60, 108], fill=PINO[2])
    for x in range(16, 60, 3): d.point((x, 100 + (x % 2)), fill=PINO[3])
    d.rectangle([33, 92, 41, 103], fill=(232, 230, 224)); d.line([41, 92, 41, 103], fill=BLANCO_SS)
    # figura sentada mirando hacia arriba
    d.ellipse([34, 80, 39, 85], fill=(244, 242, 236))
    d.polygon([(33, 92), (35, 85), (39, 85), (41, 92)], fill=(244, 242, 236))
    d.line([39, 86, 42, 82], fill=(244, 242, 236)); d.point((38, 82), fill=BLANCO_S)
    d.line([40, 86, 41, 92], fill=BLANCO_S)

def fondo_fijo():
    im = Image.new('RGB', (W, H))
    degradado(im, 0, 0, W, 100, CIELO_A, CIELO_B)
    return im

def escena(f):
    im = fondo_fijo()
    nubes(im, f)
    cerro(im)
    edificio(im)
    pino(im, 140, 48, 104, 15, 4)
    campanil(im, f)
    d = ImageDraw.Draw(im)
    # pasto del fondo (detrás del camino)
    degradado(im, 0, 100, W, 113, PASTO[1], PASTO[2], 4)
    rnd = random.Random(2)
    for _ in range(140):
        x, y = rnd.randint(0, W - 1), rnd.randint(101, 112)
        d.point((x, y), fill=rnd.choice((PASTO[0], PASTO[3])))
    # sombras de los árboles en el pasto
    d.ellipse([112, 102, 164, 108], fill=PASTO[0]); d.ellipse([60, 103, 104, 109], fill=PASTO[0])
    d.ellipse([200, 103, 256, 110], fill=PASTO[0])
    # árbol verde frente al edificio, laurel de flor rosado, pino y palmera
    tronco(im, [(30, 104), (32, 92), (28, 80)], 3)
    copa(im, 30, 76, 17, 13, PINO[::-1][::-1], 11)
    estatua(im)
    tronco(im, [(84, 106), (82, 96), (86, 88), (80, 84)], 3, (120, 84, 60), (156, 116, 84))
    tronco(im, [(84, 96), (92, 88)], 2, (120, 84, 60), (156, 116, 84))
    copa(im, 84, 82, 18, 11, ROSA, 21)
    palmera(im, f)
    # árbol dorado en la orilla derecha (como en la foto)
    tronco(im, [(246, 106), (244, 90), (240, 70)], 4)
    tronco(im, [(244, 84), (234, 74)], 2)
    copa(im, 246, 50, 26, 30, ORO, 31)
    copa(im, 228, 62, 10, 9, ORO, 32, .8)
    return im

# ---------- capas que se mueven ----------
def camino(im, f):
    """Camino de piedra (se desplaza 1 px por cuadro: los dos avanzan hacia la derecha)."""
    d = ImageDraw.Draw(im)
    y0, y1 = 113, 132
    d.rectangle([0, y0, W, y1], fill=PIEDRA[2])
    d.line([0, y0, W, y0], fill=PIEDRA[1]); d.line([0, y1, W, y1], fill=PIEDRA[0])
    filas = [(y0 + 1, 5, 0), (y0 + 6, 6, 7), (y0 + 12, 7, 3), (y0 + 19, 0, 0)]
    for (fy, alto, desfase) in filas[:-1]:
        for k in range(-1, W // 16 + 2):
            x = k * 16 + desfase - (f % 16)
            d.line([x, fy, x, fy + alto - 1], fill=PIEDRA[1])
            d.line([x + 1, fy, x + 13, fy], fill=PIEDRA[3])
        d.line([0, fy + alto - 1, W, fy + alto - 1], fill=PIEDRA[1])
    # matices en las piedras
    rnd = random.Random(9)
    for _ in range(60):
        x0, y = rnd.randint(0, 64 * 4), rnd.randint(y0 + 2, y1 - 2)
        x = (x0 - f) % (W + 16) - 8
        d.point((x, y), fill=rnd.choice((PIEDRA[1], PIEDRA[3])))
    # orilla de pasto
    for x in range(W):
        if (x + f) % 3 == 0: d.point((x, y0 - 1), fill=PASTO[3])

def primer_plano(im, f):
    """Pasto de adelante con flores (va más rápido que el camino: 2 px por cuadro)."""
    d = ImageDraw.Draw(im)
    degradado(im, 0, 133, W, H, PASTO[2], PASTO[1], 3)
    rnd = random.Random(12)
    periodo = 96
    elementos = [(rnd.randint(0, periodo - 1), rnd.randint(134, 142), rnd.random()) for _ in range(30)]
    for (x0, y, r) in elementos:
        for rep in range(-1, W // periodo + 2):
            x = x0 + rep * periodo - (f * 2) % periodo
            if not -4 <= x <= W + 4: continue
            if r < .45:
                d.line([x, y, x - 1, y - 3], fill=PASTO[0]); d.line([x + 1, y, x + 2, y - 3], fill=PASTO[3])
            else:
                col = [(255, 255, 255), (250, 214, 74), (236, 88, 110), (186, 140, 230)][int(r * 37) % 4]
                d.line([x, y, x, y - 3], fill=PASTO[0])
                d.point([(x - 1, y - 4), (x + 1, y - 4), (x, y - 5), (x, y - 3)], fill=col); d.point((x, y - 4), fill=(250, 214, 74) if col != (250, 214, 74) else (236, 120, 40))

MINI_ALE = [
    "........rRRr...",
    ".......rRRRRw..",
    "......rRRRRRww.",
    "....wwwwwwww...",
    ".OO..OWWOWWO..OO",
    "OrrO.OWkOWkO.OrrO",
    "OrrO.OWkOWkO.OrrO",
    ".OrO.OOOOOOO.OrO.",
    "..OrOOrrrrrrrOOrO",
    "...OrrrrrrrrrrrO.",
    "...OrrrbbbbbrrrO.",
    "....OrrbbbbbrrO..",
    ".....OOOOOOOOO...",
]
MINI_PATAS = [["....O.O...O.O...", "...O..O...O..O.."], ["....O..O.O..O...", "....O.O...O.O..."]]
MINI_PAL = {'O': (70, 34, 44), 'r': (240, 76, 70), 'R': (214, 40, 54), 'w': (255, 255, 255), 'W': (255, 255, 255), 'k': (30, 20, 24), 'b': (255, 206, 178)}
def alejandro_mini(im, x, y, f):
    """Alejandro chiquitito con gorrito navideño, siguiéndolos."""
    sube = (f // 3) % 2
    d = ImageDraw.Draw(im)
    d.ellipse([x + 2, y + 14, x + 15, y + 17], fill=PIEDRA[1])
    pegar(im, MINI_ALE + MINI_PATAS[sube], x, y - sube, MINI_PAL)
    d.point((x + 10, y + 9 - sube), fill=(122, 30, 46))

def pajaros(im, f):
    d = ImageDraw.Draw(im)
    for k in range(3):
        t = (f / F + k / 3) * TAU
        x = 186 + 26 * math.cos(t) + k * 3; y = 22 + 8 * math.sin(t) + k * 2
        ala = 1 if (f // 3 + k) % 2 else 0
        d.point([(x - 2, y - ala), (x - 1, y), (x, y + 0), (x + 1, y), (x + 2, y - ala)], fill=(44, 40, 52))

def petalos(im, f):
    d = ImageDraw.Draw(im)
    rnd = random.Random(4)
    for k in range(10):
        x0, y0, fase = 72 + rnd.randint(0, 30), 78 + rnd.randint(0, 10), rnd.random()
        t = ((f / F) + fase) % 1
        x = x0 + t * 70 + 4 * math.sin(t * 12 + k); y = y0 + t * 56
        if y < 132: d.point((x, y), fill=ROSA[2] if k % 2 else ROSA[3])
    for k in range(7):
        x0, y0, fase = 226 + rnd.randint(0, 26), 60 + rnd.randint(0, 20), rnd.random()
        t = ((f / F) + fase) % 1
        x = x0 - t * 40 + 5 * math.sin(t * 10 + k); y = y0 + t * 72
        if y < 132: d.rectangle([x, y, x + 1, y], fill=ORO[2] if k % 2 else ORO[3])

REBOTE = [0, 1, 0, 1]
CICLO_ELLA = [ELLA_PIERNAS[0], ELLA_PIERNAS[1], espejo_piernas(ELLA_PIERNAS[0]), ELLA_PIERNAS[1]]
CICLO_EL = [espejo_piernas(EL_PIERNAS[0]), EL_PIERNAS[1], EL_PIERNAS[0], EL_PIERNAS[1]]

def pareja(im, f):
    pose = (f // 3) % 4
    r = REBOTE[pose]
    ex, ey = 104, 96 - r
    hx0, hy0 = ex + 28, 99 - r
    d = ImageDraw.Draw(im)
    for (sx0, sx1) in ((ex + 3, ex + 24), (hx0 + 3, hx0 + 22)):
        d.ellipse([sx0, 129, sx1 + 6, 133], fill=PIEDRA[1])
    pegar(im, ELLA_ARRIBA + CICLO_ELLA[pose], ex, ey, PAL_ELLA)
    pegar(im, EL_ARRIBA + CICLO_EL[pose], hx0, hy0, PAL_EL)
    # las manos tomadas
    pm = im.load()
    for yy in sorted({ey + 22, hy0 + 19}):
        for xx in range(ex + 26, hx0 + 2):
            pm[xx, yy] = PAL['S']
    # corazones que suben entre los dos
    for k in range(2):
        t = ((f + k * 24) % F) / F
        hx = ex + 22 + k * 6 + int(2 * math.sin(t * TAU * 2 + k))
        hy = int(ey - 2 - t * 34)
        if t < .85:
            figura(im, CORAZON, hx, hy, (255, 110, 140) if k == 0 else (255, 160, 190))
    return ex

def luz_tarde(im):
    """Brillo cálido de la tarde desde la izquierda."""
    capa = Image.new('RGB', im.size, (255, 236, 196))
    m = Image.new('L', im.size, 0); dm = ImageDraw.Draw(m)
    for x in range(W):
        dm.line([x, 0, x, H], fill=int(28 * (1 - x / W)))
    return Image.composite(capa, im, m)

frames = []
for f in range(F):
    im = escena(f)
    camino(im, f)
    pajaros(im, f)
    ex = pareja(im, f)
    alejandro_mini(im, ex - 22, 113, f)
    petalos(im, f)
    primer_plano(im, f)
    im = luz_tarde(im)
    frames.append(im.resize((W * K, H * K), Image.NEAREST))

carpeta = os.path.dirname(OUT)
if carpeta: os.makedirs(carpeta, exist_ok=True)
frames[0].save(OUT + '.gif', save_all=True, append_images=frames[1:], duration=110, loop=0, optimize=True)
frames[0].save(OUT + '_f0.png')
print('listo:', OUT + '.gif')
