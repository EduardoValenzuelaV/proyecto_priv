"""Arte pixel del «Taller de Alejandro» (calendario de adviento de diciembre).
Genera en assets/pixel/taller/: adornos.png (24 adornos, celdas de 18x18), arbol.png y arbol-encendido.png (120x156),
taller.gif (200x112), prop-*.png (lo que hace Alejandro), stickers.png (12 stickers, celdas de 84x96)
y postal-*.png (postales nevadas). Imprime los lugares de los adornos en el árbol (SLOTS) para js/taller.js.
Uso: python propuesta/taller.py assets/pixel/taller
"""
import sys, os, json, math, random
from PIL import Image, ImageDraw
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

OUTL = (70, 34, 44)
def contorno(im, col=OUTL):
    p = im.load(); w, h = im.size
    c = im.copy(); pc = c.load()
    for y in range(h):
        for x in range(w):
            if p[x, y][3] == 0:
                for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    xx, yy = x + a, y + b
                    if 0 <= xx < w and 0 <= yy < h and p[xx, yy][3] > 0 and p[xx, yy][:3] != col:
                        pc[x, y] = col + (255,); break
    return c

ORO, ORO_O, ORO_C = (232, 184, 70), (176, 124, 36), (255, 232, 150)
ROJO, ROJO_O, ROJO_C = (214, 52, 63), (160, 30, 44), (255, 130, 130)
BL = (255, 255, 255)

# ---------------- 24 adornos (16x16) ----------------
def lienzo(n=16): return Image.new('RGBA', (n, n), (0, 0, 0, 0))
def gancho(d, x=7):
    d.rectangle([x, 1, x + 1, 2], fill=ORO)
def esfera(col, osc, cla, detalle=None):
    im = lienzo(); d = ImageDraw.Draw(im); gancho(d)
    d.ellipse([2, 3, 13, 14], fill=col)
    d.chord([2, 3, 13, 14], 30, 150, fill=osc)
    d.ellipse([4, 5, 7, 8], fill=cla); d.point((5, 6), fill=BL)
    if detalle: detalle(d)
    return contorno(im)
def a_iniciales():
    def det(d):
        for x, y in ((6, 8), (8, 8), (5, 9), (6, 9), (7, 9), (8, 9), (9, 9), (6, 10), (7, 10), (8, 10), (7, 11)):
            d.point((x, y), fill=BL)
    return esfera(ROJO, ROJO_O, ROJO_C, det)
def a_cangrejo():
    im = lienzo(); d = ImageDraw.Draw(im); gancho(d)
    d.ellipse([3, 6, 12, 13], fill=(240, 76, 70)); d.ellipse([5, 10, 10, 13], fill=(255, 206, 178))
    for x in (1, 13): d.ellipse([x - 1, 4, x + 2, 7], fill=(240, 76, 70))
    for x in (5, 9): d.rectangle([x, 4, x + 1, 6], fill=BL); d.point((x + 1, 5), fill=(40, 24, 36))
    d.point((7, 9), fill=(122, 30, 46))
    return contorno(im)
def a_dragon(col, osc, ala):
    im = lienzo(); d = ImageDraw.Draw(im)
    d.polygon([(6, 6), (2, 1), (10, 5)], fill=ala)
    d.ellipse([4, 6, 11, 12], fill=col); d.ellipse([9, 3, 14, 8], fill=col)
    d.polygon([(4, 10), (0, 13), (1, 14), (5, 12)], fill=col)
    d.point((12, 5), fill=(30, 20, 30)); d.point((13, 3), fill=osc); d.point((10, 3), fill=osc)
    d.line([(6, 12), (6, 14)], fill=osc); d.line([(9, 12), (9, 14)], fill=osc)
    return contorno(im)
def a_baston():
    im = lienzo(); d = ImageDraw.Draw(im)
    d.arc([5, 1, 12, 8], 180, 360, fill=BL, width=3); d.rectangle([10, 4, 12, 15], fill=BL)
    for y in range(4, 15, 3): d.line([(10, y + 1), (12, y)], fill=ROJO)
    d.point([(6, 3), (8, 1), (11, 2)], fill=ROJO)
    return contorno(im)
def a_geoda():
    im = lienzo(); d = ImageDraw.Draw(im); gancho(d)
    d.ellipse([1, 3, 14, 14], fill=(140, 132, 128)); d.ellipse([3, 5, 12, 12], fill=(96, 60, 140))
    for x, y in ((5, 7), (7, 6), (9, 8), (6, 10), (10, 10), (8, 9)): d.point((x, y), fill=(196, 150, 240))
    d.point([(7, 8), (8, 7)], fill=BL); d.point((4, 4), fill=(190, 186, 180))
    return contorno(im)
def a_campana():
    im = lienzo(); d = ImageDraw.Draw(im); gancho(d)
    d.polygon([(4, 12), (5, 6), (7, 3), (9, 3), (11, 6), (12, 12)], fill=ORO)
    d.rectangle([2, 12, 13, 13], fill=ORO_O); d.ellipse([6, 13, 9, 15], fill=ORO_O)
    d.line([(6, 5), (5, 10)], fill=ORO_C)
    d.polygon([(4, 3), (2, 1), (6, 2)], fill=ROJO); d.polygon([(11, 3), (13, 1), (9, 2)], fill=ROJO)
    return contorno(im)
def a_copo():
    im = lienzo(); d = ImageDraw.Draw(im)
    for a in range(0, 180, 60):
        dx, dy = math.cos(math.radians(a)) * 6.5, math.sin(math.radians(a)) * 6.5
        d.line([(7.5 - dx, 7.5 - dy), (7.5 + dx, 7.5 + dy)], fill=(214, 236, 255), width=2)
    d.point([(7, 7), (8, 8)], fill=BL)
    return contorno(im, (90, 130, 190))
def a_corazon():
    im = lienzo(); d = ImageDraw.Draw(im); gancho(d)
    forma = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"]
    for r, f in enumerate(forma):
        for c, v in enumerate(f):
            if v == '1': d.rectangle([1 + c * 2, 3 + r * 2, 2 + c * 2, 4 + r * 2], fill=ROJO)
    d.point([(3, 5), (4, 5), (3, 6)], fill=ROJO_C)
    return contorno(im)
def a_regalo():
    im = lienzo(); d = ImageDraw.Draw(im)
    d.rectangle([2, 6, 13, 14], fill=(61, 114, 196)); d.rectangle([1, 5, 14, 7], fill=(80, 140, 220))
    d.rectangle([7, 5, 8, 14], fill=ORO); d.polygon([(7, 5), (3, 1), (5, 5)], fill=ORO); d.polygon([(8, 5), (12, 1), (10, 5)], fill=ORO)
    return contorno(im)
def a_galleta():
    im = lienzo(); d = ImageDraw.Draw(im)
    c = (184, 116, 62)
    d.ellipse([5, 1, 10, 6], fill=c); d.rectangle([5, 6, 10, 11], fill=c)
    d.rectangle([2, 7, 13, 9], fill=c); d.polygon([(5, 11), (3, 15), (6, 15), (7, 12)], fill=c); d.polygon([(10, 11), (12, 15), (9, 15), (8, 12)], fill=c)
    d.point([(6, 3), (9, 3)], fill=(60, 30, 20)); d.line([(6, 5), (9, 5)], fill=BL)
    d.point([(7, 8), (7, 10)], fill=ROJO); d.line([(2, 8), (3, 8)], fill=BL); d.line([(12, 8), (13, 8)], fill=BL)
    return contorno(im)
def a_calcetin():
    im = lienzo(); d = ImageDraw.Draw(im)
    d.rectangle([5, 4, 11, 11], fill=ROJO); d.ellipse([2, 9, 11, 15], fill=ROJO)
    d.rectangle([4, 1, 12, 4], fill=BL); d.point([(7, 7), (9, 9), (6, 12)], fill=(255, 220, 220))
    return contorno(im)
def a_nota():
    im = lienzo(); d = ImageDraw.Draw(im)
    d.ellipse([2, 10, 7, 14], fill=ORO); d.rectangle([6, 2, 7, 12], fill=ORO)
    d.polygon([(7, 2), (13, 4), (13, 7), (7, 5)], fill=ORO); d.point((3, 11), fill=ORO_C)
    return contorno(im)
def a_luna():
    im = lienzo(); d = ImageDraw.Draw(im); gancho(d)
    d.ellipse([2, 3, 14, 15], fill=(246, 216, 120)); d.ellipse([6, 1, 17, 12], fill=(0, 0, 0, 0))
    d.point([(4, 9), (5, 10)], fill=(150, 110, 40)); d.point((5, 12), fill=(240, 150, 150))
    d.point([(11, 3), (13, 5)], fill=BL)
    return contorno(im)
def a_turron():
    im = lienzo(); d = ImageDraw.Draw(im); gancho(d)
    d.rectangle([2, 4, 13, 13], fill=(246, 234, 206)); d.rectangle([2, 4, 13, 5], fill=(226, 196, 140))
    for x, y in ((4, 7), (9, 8), (6, 11), (11, 11)): d.ellipse([x, y, x + 2, y + 1], fill=(180, 124, 70))
    return contorno(im)
def a_mango():
    im = lienzo(); d = ImageDraw.Draw(im); gancho(d)
    d.ellipse([3, 4, 13, 14], fill=(250, 178, 50)); d.chord([3, 4, 13, 14], 300, 60, fill=(232, 90, 60))
    d.polygon([(8, 4), (12, 1), (13, 3)], fill=(80, 160, 70)); d.point((6, 7), fill=(255, 236, 160))
    return contorno(im)
def a_gorro():
    im = lienzo(); d = ImageDraw.Draw(im)
    d.polygon([(2, 12), (7, 3), (12, 4), (13, 12)], fill=ROJO); d.rectangle([1, 11, 14, 14], fill=BL)
    d.ellipse([11, 1, 15, 5], fill=BL)
    return contorno(im)
def a_vela():
    im = lienzo(); d = ImageDraw.Draw(im)
    d.rectangle([5, 6, 10, 15], fill=(250, 244, 230)); d.line([(6, 7), (6, 14)], fill=BL)
    d.polygon([(7, 1), (5, 4), (7, 6), (9, 4)], fill=(255, 190, 60)); d.point((7, 4), fill=(255, 250, 200))
    d.rectangle([4, 14, 11, 15], fill=(40, 120, 80))
    return contorno(im)
def a_muneco():
    im = lienzo(); d = ImageDraw.Draw(im)
    d.ellipse([3, 7, 12, 15], fill=(246, 248, 255)); d.ellipse([5, 2, 10, 8], fill=(246, 248, 255))
    d.rectangle([5, 0, 10, 2], fill=(40, 34, 46)); d.rectangle([4, 2, 11, 2], fill=(40, 34, 46))
    d.point([(6, 4), (9, 4)], fill=(40, 34, 46)); d.point((8, 6), fill=(250, 140, 40)); d.rectangle([4, 7, 11, 8], fill=ROJO)
    d.point([(7, 11), (7, 13)], fill=(40, 34, 46))
    return contorno(im, (110, 130, 170))
def a_pina():
    im = lienzo(); d = ImageDraw.Draw(im); gancho(d)
    d.ellipse([3, 3, 12, 15], fill=(150, 96, 54))
    for y in range(5, 15, 3):
        for x in range(4, 12, 3): d.point((x + (y // 3) % 2, y), fill=(196, 140, 84))
    d.point([(5, 4), (9, 4)], fill=BL)
    return contorno(im)
def a_estrella():
    im = lienzo(18); d = ImageDraw.Draw(im)
    pts = []
    for k in range(10):
        a = -math.pi / 2 + k * math.pi / 5; rr = 8.5 if k % 2 == 0 else 3.8
        pts.append((9 + rr * math.cos(a), 9.4 + rr * math.sin(a)))
    d.polygon(pts, fill=(250, 208, 80)); d.polygon([(9, 3), (11, 8), (9, 9)], fill=(255, 240, 170))
    return contorno(im, (150, 96, 20))

ADORNOS = [
    ('Esfera con nuestras iniciales', a_iniciales), ('Galleta de jengibre', a_galleta), ('Cangrejito Alejandro', a_cangrejo),
    ('Bastón de caramelo', a_baston), ('Geoda brillante', a_geoda), ('Gorrito navideño', a_gorro),
    ('Campana dorada', a_campana), ('Dragoncito azul', lambda: a_dragon((90, 140, 230), (40, 80, 170), (160, 196, 255))),
    ('Copo de nieve', a_copo), ('Nota musical', a_nota), ('Calcetín', a_calcetin),
    ('Esfera azul', lambda: esfera((61, 114, 196), (36, 72, 140), (150, 190, 255))), ('Luna dormilona', a_luna),
    ('Muñeco de nieve', a_muneco), ('Turrón', a_turron), ('Esfera verde', lambda: esfera((47, 140, 90), (30, 96, 60), (140, 220, 170))),
    ('Corazón de cumplemes', a_corazon), ('Mango de cristal', a_mango), ('Dragoncito rosa', lambda: a_dragon((240, 140, 180), (190, 80, 130), (255, 200, 220))),
    ('Regalito', a_regalo), ('Velita', a_vela), ('Piña del bosque', a_pina), ('Esfera dorada', lambda: esfera(ORO, ORO_O, ORO_C)),
    ('Estrella de la punta', a_estrella),
]
hoja = Image.new('RGBA', (18 * 24, 18), (0, 0, 0, 0))
for i, (nom, fn) in enumerate(ADORNOS):
    im = fn()
    hoja.alpha_composite(im, (i * 18 + (18 - im.width) // 2, (18 - im.height) // 2))
hoja.save(f'{OUT}/adornos.png')

# ---------------- árbol (120x156) apagado y encendido ----------------
AW, AH = 120, 156
def arbol(encendido):
    im = Image.new('RGBA', (AW, AH), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx = 60
    d.rectangle([53, 126, 66, 140], fill=(110, 70, 42)); d.rectangle([55, 126, 57, 140], fill=(140, 92, 56))
    d.ellipse([16, 134, 104, 152], fill=(176, 36, 58)); d.ellipse([20, 134, 100, 148], fill=(214, 52, 63))
    for x in range(26, 96, 8): d.point((x, 141), fill=BL)
    pisos = [(10, 44, 20), (30, 68, 32), (52, 94, 44), (76, 118, 54), (98, 134, 60)]
    for ya, yb, mw in pisos:
        n = max(4, mw // 7)
        zz = []
        for j in range(n + 1):
            x = cx + mw - j * (2 * mw / n)
            zz.append((x, yb))
            if j < n: zz.append((x - mw / n, yb + 4))
        d.polygon([(cx, ya)] + zz, fill=(47, 107, 79))
        sombra = [(cx, ya)] + [(x, y) for (x, y) in zz if x >= cx] + [(cx, yb)]
        d.polygon(sombra, fill=(34, 82, 60))
        d.line([(cx - 1, ya + 3), (cx - mw * .62, yb - 3)], fill=(74, 148, 102), width=2)
        d.line([(cx - 3, ya + 9), (cx - mw * .3, yb - 4)], fill=(62, 128, 90), width=1)
        for (x, y) in zz[1::2]:
            d.point((x, y - 1), fill=(226, 238, 250)); d.point((x + 1, y - 2), fill=(226, 238, 250))
    for ya, yb, mw in pisos[1:]:
        for t in range(0, 101, 3):
            tt = t / 100; x = cx - mw * .78 + tt * mw * 1.56; y = ya + (yb - ya) * .5 + math.sin(tt * math.pi) * 5
            d.point((x, y), fill=(226, 186, 90))
    if encendido:
        cols = [(255, 90, 90), (255, 220, 90), (110, 170, 255), (120, 230, 140), (255, 150, 220)]
        for k, (ya, yb, mw) in enumerate(pisos):
            for t in range(5):
                tt = (t + .5) / 5; x = cx - mw * .7 + tt * mw * 1.4; y = ya + (yb - ya) * .78 + math.sin(tt * math.pi) * 3
                c = cols[(t + k) % 5]
                d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=c + (70,)); d.rectangle([x - 1, y - 1, x, y], fill=c)
    return im
arbol(False).save(f'{OUT}/arbol.png'); arbol(True).save(f'{OUT}/arbol-encendido.png')
# lugares donde se cuelgan los adornos (centro del adorno, en píxeles del árbol); el último es la punta
_m = arbol(False).load()
def _dentro(x, y):
    for dx, dy in ((0, 0), (-6, 0), (6, 0), (0, -5), (0, 7)):
        c = _m[x + dx, y + dy]
        if c[3] == 0 or c[1] < c[0] + 20: return False
    return True
SLOTS = []
for y in range(26, 130, 3):
    xs = sorted(range(8, 112), key=lambda x: (abs(x - 60 + ((y // 3) % 2) * 4), x))
    for x in xs:
        if _dentro(x, y) and all((x - a) ** 2 + (y - b) ** 2 >= 15.2 ** 2 for a, b in SLOTS):
            SLOTS.append((x, y))
print('lugares posibles:', len(SLOTS))
import random as _r
_r.seed(11)
while len(SLOTS) > 23:
    SLOTS.pop(_r.randrange(len(SLOTS)))
SLOTS.sort(key=lambda p: (p[1], p[0]))
SLOTS.append((60, 6))
print('SLOTS', json.dumps(SLOTS))

# ---------------- taller (200x112) ----------------
TW, TH = 200, 112
def taller(f=0):
    im = Image.new('RGBA', (TW, TH), (0, 0, 0, 255)); d = ImageDraw.Draw(im)
    # pared de tablas
    for x in range(0, TW, 12):
        c = (150, 98, 60) if (x // 12) % 2 else (138, 88, 54)
        d.rectangle([x, 0, x + 11, 92], fill=c); d.line([x, 0, x, 92], fill=(104, 64, 40))
        for y in (20, 58): d.point((x + 5, y + (x // 12) % 3 * 7), fill=(118, 74, 46))
    # piso
    d.rectangle([0, 93, TW, TH], fill=(112, 70, 44))
    for x in range(-10, TW, 22): d.line([x, 93, x + 8, TH], fill=(92, 56, 36))
    d.line([0, 93, TW, 93], fill=(80, 48, 30))
    # alfombra
    d.ellipse([60, 98, 150, 112], fill=(176, 36, 58)); d.ellipse([66, 100, 144, 110], fill=(214, 52, 63))
    # ventana con nieve
    wx0, wy0, wx1, wy1 = 16, 14, 70, 62
    for y in range(wy0, wy1):
        t = (y - wy0) / (wy1 - wy0); d.line([wx0, y, wx1, y], fill=(int(30 + 60 * t), int(40 + 50 * t), int(90 + 60 * t)))
    d.ellipse([52, 18, 62, 28], fill=(255, 244, 200))
    d.polygon([(wx0, 54), (30, 46), (46, 52), (60, 44), (wx1, 50), (wx1, wy1), (wx0, wy1)], fill=(226, 236, 252))
    for (x, h) in ((24, 12), (34, 9), (58, 11)):
        d.polygon([(x, 52 - h), (x - 4, 53), (x + 4, 53)], fill=(31, 76, 56)); d.point((x, 52 - h), fill=BL)
    random.seed(f)
    for _ in range(22):
        x = random.randint(wx0 + 1, wx1 - 1); y = (random.randint(wy0, wy1) + f * 2) % (wy1 - wy0) + wy0
        d.point((x, y), fill=BL)
    d.rectangle([wx0 - 3, wy0 - 3, wx1 + 3, wy0], fill=(96, 58, 36)); d.rectangle([wx0 - 3, wy1, wx1 + 3, wy1 + 3], fill=(96, 58, 36))
    d.rectangle([wx0 - 3, wy0, wx0, wy1], fill=(96, 58, 36)); d.rectangle([wx1, wy0, wx1 + 3, wy1], fill=(96, 58, 36))
    d.line([43, wy0, 43, wy1], fill=(96, 58, 36), width=2); d.line([wx0, 38, wx1, 38], fill=(96, 58, 36), width=2)
    d.rectangle([wx0 - 5, wy1 + 2, wx1 + 5, wy1 + 4], fill=(236, 244, 255))
    # corona en la pared
    d.ellipse([88, 12, 112, 36], fill=(31, 76, 56)); d.ellipse([94, 18, 106, 30], fill=(138, 88, 54) if True else 0)
    for a in range(0, 360, 40):
        x = 100 + 10 * math.cos(math.radians(a)); y = 24 + 10 * math.sin(math.radians(a)); d.point((x, y), fill=(220, 40, 50))
    d.polygon([(100, 33), (95, 40), (99, 38)], fill=ROJO); d.polygon([(100, 33), (105, 40), (101, 38)], fill=ROJO)
    # repisas con juguetes
    for y in (30, 56):
        d.rectangle([124, y, 194, y + 2], fill=(96, 58, 36))
    d.ellipse([128, 18, 138, 30], fill=(176, 120, 70)); d.ellipse([127, 14, 132, 19], fill=(176, 120, 70)); d.ellipse([134, 14, 139, 19], fill=(176, 120, 70))
    d.point([(131, 22), (135, 22)], fill=(40, 24, 20))
    d.rectangle([146, 22, 160, 29], fill=(61, 114, 196)); d.rectangle([160, 18, 168, 29], fill=ROJO); d.ellipse([148, 27, 152, 31], fill=(40, 34, 46)); d.ellipse([162, 27, 166, 31], fill=(40, 34, 46))
    d.rectangle([174, 20, 184, 29], fill=(47, 140, 90)); d.rectangle([178, 20, 180, 29], fill=ORO)
    d.rectangle([128, 44, 140, 55], fill=(226, 236, 252)); d.rectangle([128, 44, 140, 46], fill=(214, 52, 63))
    for x, c in ((131, ROJO), (134, (47, 140, 90)), (137, ORO)): d.point((x, 50), fill=c)
    d.polygon([(150, 55), (156, 40), (162, 55)], fill=(47, 107, 79)); d.point((156, 40), fill=ORO)
    d.rectangle([170, 46, 190, 55], fill=(240, 160, 190)); d.rectangle([179, 46, 181, 55], fill=BL)
    # mesa de trabajo
    d.rectangle([140, 70, 198, 74], fill=(96, 58, 36)); d.rectangle([144, 74, 147, 93], fill=(80, 48, 30)); d.rectangle([190, 74, 193, 93], fill=(80, 48, 30))
    d.rectangle([150, 62, 164, 70], fill=(214, 52, 63)); d.rectangle([156, 62, 158, 70], fill=ORO)
    d.ellipse([170, 64, 186, 70], fill=(240, 220, 170)); d.line([174, 66, 182, 66], fill=(200, 170, 120))
    # estufita con fuego
    d.rectangle([0, 60, 12, 93], fill=(60, 44, 50)); d.rectangle([2, 74, 10, 88], fill=(30, 20, 24))
    fl = [(255, 170, 60), (255, 220, 120), (240, 110, 50)]
    for k in range(5): d.point((3 + k + (f % 2), 84 - (k * 3 + f) % 7), fill=fl[(k + f) % 3])
    # regalos en el piso
    for (x, w, h, c, cint) in ((150, 16, 12, (61, 114, 196), ORO), (168, 20, 16, ROJO, BL), (186, 14, 10, (47, 140, 90), ROJO)):
        d.rectangle([x, 93 - h, x + w, 93], fill=c); d.rectangle([x + w // 2 - 1, 93 - h, x + w // 2 + 1, 93], fill=cint)
    # guirnalda de luces arriba
    for x in range(0, TW, 2):
        y = 5 + abs(math.sin(x / 200 * math.pi * 3)) * 5; d.point((x, y), fill=(40, 90, 60))
    cols = [(255, 90, 90), (255, 220, 90), (110, 170, 255), (120, 230, 140)]
    for k, x in enumerate(range(8, TW, 14)):
        y = 6 + abs(math.sin(x / 200 * math.pi * 3)) * 5
        c = cols[(k + f) % 4]
        d.rectangle([x, y + 1, x + 1, y + 3], fill=c)
    return im
frames = [taller(f).convert('RGB') for f in range(8)]
frames[0].save(f'{OUT}/taller.gif', save_all=True, append_images=frames[1:], duration=180, loop=0)

# ---------------- postal de Conce nevada ----------------
p = Image.open(f'{RAIZ}/assets/pixel/postal-noche.png').convert('RGBA')
pw, ph = p.size; px = p.load()
from collections import Counter
cielo_fila = {}
for y in range(ph):
    cs = Counter(px[x, y][:3] for x in range(pw))
    cielo_fila[y] = cs.most_common(1)[0][0]
def es_cielo(x, y):
    if y >= 52: return False
    c, s = px[x, y][:3], cielo_fila[min(y, 39)]
    return y < 40 and c == s or (y >= 40 and c[2] > c[0] + 45 and c[1] < 56)
nieve = p.copy(); pn = nieve.load()
for x in range(pw):
    for y in range(30, 52):
        if es_cielo(x, y - 1) and not es_cielo(x, y) and px[x, y][:3] != (255, 250, 220):
            pn[x, y] = (240, 246, 255, 255)
            if (x * 7) % 3 and y + 1 < ph: pn[x, y + 1] = (214, 228, 248, 255)
dn = ImageDraw.Draw(nieve)
random.seed(3)
for _ in range(70):
    x, y = random.randint(0, pw - 1), random.randint(0, ph - 1); dn.point((x, y), fill=BL)
for _ in range(14):
    x, y = random.randint(0, pw - 2), random.randint(0, ph - 2); dn.rectangle([x, y, x + 1, y + 1], fill=BL)
nieve.convert('RGB').save(f'{OUT}/postal-conce.png')

# ---------------- stickers navideños (con borde blanco), hoja de 12 celdas de 84x96 ----------------
from PIL import ImageFilter
def sticker(im):
    im = im.crop(im.getbbox())
    w, h = im.size; s = Image.new('RGBA', (w + 6, h + 6), (0, 0, 0, 0)); s.alpha_composite(im, (3, 3))
    borde = s.split()[3].filter(ImageFilter.MaxFilter(5))
    blanco = Image.new('RGBA', s.size, (255, 255, 255, 255)); blanco.putalpha(borde)
    blanco.alpha_composite(s)
    return blanco
# orden = STICKERS_TALLER en config.js
STICKERS = [('d', 'duende-ayudante'), ('g', 2), ('g', 0), ('g', 3), ('d', 'reno'), ('g', 5), ('d', 'muneco-de-nieve'), ('g', 7), ('d', 'sueter-navideno'), ('g', 8), ('g', 6), ('d', 'viejito-pascuero')]
dr = Image.open(f'{RAIZ}/assets/pixel/dragones.png').convert('RGBA')
hoja = Image.new('RGBA', (84 * len(STICKERS), 96), (0, 0, 0, 0))
for i, (tipo, cual) in enumerate(STICKERS):
    if tipo == 'd':
        sh = Image.open(f'{RAIZ}/assets/pixel/disfraces/{cual}.png').convert('RGBA')
        st = sticker(sh.crop((72 * 3, 0, 72 * 4, 86)))
    else:
        st = sticker(dr.crop((cual * 68, 0, cual * 68 + 68, 48)))
    if st.width > 84 or st.height > 96: st.thumbnail((84, 96), Image.NEAREST)
    hoja.alpha_composite(st, (i * 84 + (84 - st.width) // 2, (96 - st.height) // 2))
hoja.save(f'{OUT}/stickers.png')

# ---------------- lo que hace Alejandro en el taller ----------------
ROJO2, VERDE, AZUL = (214, 52, 63), (47, 140, 90), (61, 114, 196)
def nuevo(w, h): im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)
im, d = nuevo(40, 34)   # pinta: caballete con un adorno a medio pintar
d.line([(8, 33), (16, 4)], fill=(120, 76, 46), width=2); d.line([(30, 33), (22, 4)], fill=(120, 76, 46), width=2)
d.rectangle([9, 6, 29, 22], fill=(250, 244, 230)); d.ellipse([13, 8, 25, 20], fill=ROJO2); d.chord([13, 8, 25, 20], 0, 180, fill=(250, 244, 230))
d.ellipse([15, 10, 18, 13], fill=(255, 140, 140)); d.rectangle([18, 7, 20, 8], fill=ORO)
d.rectangle([7, 22, 31, 24], fill=(120, 76, 46))
for x, c in ((0, AZUL), (33, VERDE)): d.rectangle([x, 27, x + 6, 33], fill=(200, 200, 210)); d.rectangle([x, 27, x + 6, 28], fill=c)
d.line([(35, 26), (38, 18)], fill=(120, 76, 46)); d.point((38, 17), fill=ROJO2)
contorno(im).save(f'{OUT}/prop-pinta.png')
im, d = nuevo(40, 30)   # envuelve: caja con papel a medias y rollo de cinta
d.rectangle([4, 10, 24, 29], fill=(200, 160, 110)); d.rectangle([4, 10, 24, 13], fill=(220, 180, 130))
d.polygon([(4, 10), (24, 10), (24, 29), (12, 29), (8, 20)], fill=ROJO2)
for y in range(12, 29, 4): d.point((20, y), fill=BL); d.point((15, y + 2), fill=BL)
d.rectangle([13, 10, 15, 29], fill=ORO); d.polygon([(14, 10), (8, 3), (11, 10)], fill=ORO); d.polygon([(14, 10), (20, 3), (17, 10)], fill=ORO)
d.ellipse([28, 20, 38, 29], fill=(60, 140, 220)); d.ellipse([31, 23, 35, 26], fill=(30, 80, 140)); d.line([(29, 26), (24, 28)], fill=(60, 140, 220))
contorno(im).save(f'{OUT}/prop-envuelve.png')
im, d = nuevo(44, 22)   # hornea: bandeja con galletas y uslero
G = (184, 116, 62)
d.rectangle([1, 12, 42, 15], fill=(170, 170, 186)); d.rectangle([1, 12, 42, 12], fill=(210, 210, 222))
for x in (4, 14, 24, 34):
    d.ellipse([x + 1, 4, x + 6, 9], fill=G); d.rectangle([x, 8, x + 7, 11], fill=G); d.point([(x + 2, 6), (x + 5, 6)], fill=(60, 30, 20)); d.line([(x + 1, 10), (x + 6, 10)], fill=BL)
d.rectangle([8, 17, 36, 20], fill=(214, 180, 130)); d.rectangle([4, 18, 8, 19], fill=(150, 100, 60)); d.rectangle([36, 18, 40, 19], fill=(150, 100, 60))
contorno(im).save(f'{OUT}/prop-hornea.png')
im, d = nuevo(48, 18)   # duerme: almohada y mantita con estrellas
d.rounded_rectangle([0, 4, 16, 14], radius=4, fill=(246, 240, 250)); d.line([(3, 7), (12, 7)], fill=(220, 214, 230))
d.rounded_rectangle([10, 8, 47, 17], radius=3, fill=AZUL); d.rectangle([10, 8, 47, 9], fill=(90, 140, 220))
for x in (16, 26, 36, 44): d.point((x, 13), fill=ORO); d.point((x - 3, 11), fill=(255, 236, 160))
contorno(im).save(f'{OUT}/prop-duerme.png')

# ---------------- postales nevadas a partir de escenas del museo ----------------
def nevar(im, semilla, verde_a_nieve=True, cielo_gris=0.0):
    """Cubre de nieve una escena pixel: el pasto se vuelve nieve, los bordes de arriba quedan nevados y caen copos."""
    im = im.convert('RGB'); px = im.load(); w, h = im.size
    es_cielo = lambda c: c[2] > c[0] + 35 and c[2] > c[1] + 5 and c[2] > 150
    cielo = [[es_cielo(px[x, y]) for x in range(w)] for y in range(h)]
    out = im.copy(); po = out.load()
    for y in range(h):
        for x in range(w):
            c = px[x, y]
            if cielo[y][x] and cielo_gris:
                g = sum(c) // 3; po[x, y] = tuple(int(c[i] + (g + 30 - c[i]) * cielo_gris) for i in range(3))
            elif verde_a_nieve and c[1] > c[0] + 18 and c[1] > c[2] + 4 and y > h * .55:
                lum = (c[0] + c[1] + c[2]) / 3
                po[x, y] = (232, 240, 252) if lum > 120 else (206, 220, 240) if lum > 90 else (170, 190, 220)
    for x in range(w):
        for y in range(1, h - 1):
            if cielo[y - 1][x] and not cielo[y][x]:
                po[x, y] = (244, 248, 255)
                if (x * 7 + y) % 3: po[x, y + 1] = (220, 232, 250)
    d = ImageDraw.Draw(out); rnd = random.Random(semilla)
    for _ in range(w * h // 140):
        x, y = rnd.randint(0, w - 1), rnd.randint(0, h - 1)
        if rnd.random() < .2: d.rectangle([x, y, x + 1, y + 1], fill=BL)
        else: d.point((x, y), fill=BL)
    return out
def cuadro(gif, k=0):
    g = Image.open(gif); g.seek(k); im = g.convert('RGB')
    return im.resize((im.width // 2, im.height // 2), Image.NEAREST)
nevar(cuadro(f'{RAIZ}/assets/pixel/pasarela.gif'), 4, cielo_gris=.35).save(f'{OUT}/postal-pasarela.png')
nevar(cuadro(f'{RAIZ}/assets/pixel/udec.gif'), 5, cielo_gris=.4).save(f'{OUT}/postal-udec.png')

# ---------------- postal de Talca: cordillera nevada, plaza con palmeras, catedral y árbol de Navidad ----------------
PW, PH = 200, 120
def deg(d, y0, y1, c0, c1, x0=0, x1=PW):
    for y in range(y0, y1):
        t = (y - y0) / max(1, y1 - y0 - 1)
        d.line([x0, y, x1, y], fill=tuple(int(c0[i] + (c1[i] - c0[i]) * t) for i in range(3)))
def copos(d, w, h, semilla, n):
    rnd = random.Random(semilla)
    for _ in range(n):
        x, y = rnd.randint(0, w - 1), rnd.randint(0, h - 1)
        if rnd.random() < .25: d.rectangle([x, y, x + 1, y + 1], fill=BL)
        else: d.point((x, y), fill=BL)
def palmerita(d, x, base, alto, sem):
    rnd = random.Random(sem)
    for i in range(alto):
        d.point((x + int(math.sin(i / 9) * 1.5), base - i), fill=(110, 84, 58) if i % 2 else (90, 68, 48))
        d.point((x + 1 + int(math.sin(i / 9) * 1.5), base - i), fill=(130, 100, 70))
    tx, ty = x + int(math.sin(alto / 9) * 1.5), base - alto
    for ang in (-170, -140, -110, -70, -40, -10, 160, 20):
        a = math.radians(ang)
        for j in range(11):
            t = j / 11
            px_, py_ = tx + math.cos(a) * j, ty + math.sin(a) * j * .7 + 5 * t * t
            d.point((px_, py_), fill=(60, 110, 60) if j > 3 else (90, 140, 70))
            if j % 2 == 0 and j > 2: d.point((px_, py_ + 1), fill=(40, 86, 50))
        d.point((tx + math.cos(a) * 4, ty + math.sin(a) * 3 - 1), fill=(236, 244, 255))
im = Image.new('RGB', (PW, PH)); d = ImageDraw.Draw(im)
deg(d, 0, 70, (96, 92, 160), (238, 176, 170))
for k, (cx, alto, ancho) in enumerate([(20, 34, 40), (62, 44, 46), (110, 38, 44), (156, 48, 50), (196, 36, 40)]):
    d.polygon([(cx - ancho, 72), (cx, 72 - alto), (cx + ancho, 72)], fill=(120, 110, 150))
    d.polygon([(cx - ancho * .38, 72 - alto * .62), (cx, 72 - alto), (cx + ancho * .4, 72 - alto * .6), (cx + 6, 72 - alto * .5), (cx - 2, 72 - alto * .66), (cx - 8, 72 - alto * .5)], fill=(246, 246, 255))
    d.polygon([(cx, 72 - alto), (cx + ancho, 72), (cx + 4, 72)], fill=(104, 96, 136))
deg(d, 70, 82, (96, 100, 120), (80, 84, 104))
# catedral con su torre
d.rectangle([118, 44, 128, 82], fill=(232, 222, 206)); d.rectangle([126, 44, 128, 82], fill=(196, 186, 172))
d.polygon([(117, 44), (123, 30), (129, 44)], fill=(214, 204, 190)); d.line([123, 24, 123, 30], fill=(214, 190, 120)); d.line([121, 26, 125, 26], fill=(214, 190, 120))
d.rectangle([121, 50, 124, 56], fill=(70, 60, 80)); d.ellipse([120, 60, 125, 65], fill=(250, 214, 120))
d.rectangle([128, 62, 160, 82], fill=(226, 214, 198)); d.polygon([(127, 62), (144, 52), (161, 62)], fill=(206, 194, 178))
d.rectangle([141, 70, 147, 82], fill=(110, 70, 50)); d.line([127, 62, 161, 62], fill=(246, 246, 255)); d.line([117, 44, 129, 44], fill=(246, 246, 255))
for x in (132, 152): d.rectangle([x, 66, x + 3, 72], fill=(250, 214, 120))
# edificios de la plaza
for (x0, x1, y0, c) in ((0, 30, 60, (206, 160, 140)), (30, 60, 66, (226, 196, 150)), (164, 200, 58, (190, 150, 160))):
    d.rectangle([x0, y0, x1, 82], fill=c); d.line([x0, y0, x1, y0], fill=(246, 246, 255))
    for x in range(x0 + 3, x1 - 3, 6):
        for y in range(y0 + 4, 80, 7): d.rectangle([x, y, x + 2, y + 3], fill=(250, 214, 120) if (x + y) % 3 else (90, 80, 110))
# plaza nevada
deg(d, 82, PH, (226, 234, 248), (246, 248, 255))
d.ellipse([60, 92, 140, 112], fill=(206, 216, 236))
# pileta
d.ellipse([84, 96, 116, 106], fill=(150, 160, 186)); d.ellipse([86, 97, 114, 104], fill=(110, 160, 210))
d.rectangle([98, 86, 102, 100], fill=(186, 192, 210)); d.ellipse([94, 84, 106, 88], fill=(186, 192, 210)); d.point((100, 82), fill=(160, 200, 240))
for (x, y) in ((96, 90), (104, 90), (93, 94), (107, 94)): d.point((x, y), fill=(200, 230, 255))
for (x, b, a) in ((14, 98, 32), (44, 96, 30), (176, 98, 34), (190, 104, 28)): palmerita(d, x, b, a, x)
# árbol de Navidad grande con luces
for k, (ya, yb, mw) in enumerate(((56, 70, 7), (64, 80, 11), (72, 92, 15))):
    d.polygon([(150, ya), (150 + mw, yb), (150 - mw, yb)], fill=(36, 92, 62) if k % 2 else (47, 110, 76))
d.rectangle([148, 92, 152, 98], fill=(110, 70, 42))
d.polygon([(150, 50), (151, 53), (154, 53), (152, 55), (153, 58), (150, 56), (147, 58), (148, 55), (146, 53), (149, 53)], fill=(250, 208, 80))
for k, (x, y) in enumerate(((147, 62), (152, 66), (145, 72), (155, 74), (150, 78), (142, 84), (158, 86), (148, 88))):
    d.point((x, y), fill=[(255, 90, 90), (255, 220, 90), (110, 170, 255), (120, 230, 140)][k % 4])
# faroles con guirnalda
for x in (66, 134):
    d.line([x, 84, x, 106], fill=(50, 50, 66)); d.rectangle([x - 2, 82, x + 2, 85], fill=(250, 220, 140))
for t in range(0, 69):
    x = 66 + t; y = 86 + 4 * math.sin(t / 68 * math.pi)
    d.point((x, y), fill=(40, 80, 50))
    if t % 6 == 0: d.point((x, y + 1), fill=[(255, 90, 90), (255, 220, 90), (110, 170, 255)][(t // 6) % 3])
copos(d, PW, PH, 21, 150)
im.save(f'{OUT}/postal-talca.png')

# ---------------- postal de Arauco: el golfo, el cerro Colo Colo nevado, botes y pelícanos ----------------
im = Image.new('RGB', (PW, PH)); d = ImageDraw.Draw(im)
deg(d, 0, 64, (64, 92, 168), (250, 190, 150))
d.ellipse([120, 44, 146, 70], fill=(255, 226, 160))
# cerro con nieve
d.polygon([(0, 70), (10, 40), (30, 26), (54, 30), (72, 46), (88, 62), (96, 70)], fill=(70, 104, 84))
d.polygon([(10, 40), (30, 26), (54, 30), (60, 38), (46, 36), (36, 40), (24, 36), (16, 44)], fill=(244, 248, 255))
for (x, y) in ((22, 50), (40, 48), (58, 54), (30, 60), (70, 60)): d.polygon([(x, y - 5), (x - 3, y + 1), (x + 3, y + 1)], fill=(44, 78, 60)); d.point((x, y - 5), fill=BL)
d.line([31, 20, 31, 26], fill=(230, 230, 236)); d.line([29, 22, 33, 22], fill=(230, 230, 236))
# cerros lejanos al otro lado del golfo
d.polygon([(110, 66), (140, 56), (170, 60), (200, 52), (200, 66)], fill=(150, 140, 170)); d.line([140, 56, 170, 60], fill=(246, 246, 255))
# mar
deg(d, 66, 100, (88, 130, 190), (52, 92, 156))
for y in range(68, 100, 4):
    for x in range((y * 7) % 11, PW, 13): d.line([x, y, x + 4, y], fill=(150, 190, 230))
for y in range(68, 96, 3): d.line([133 - (y - 66) // 3, y, 133 + (y - 66) // 3, y], fill=(255, 214, 150))
# botes de colores
for (x, y, c) in ((60, 84, (214, 52, 63)), (98, 78, (61, 114, 196)), (150, 88, (232, 184, 70))):
    d.polygon([(x - 8, y), (x + 8, y), (x + 5, y + 4), (x - 5, y + 4)], fill=c); d.line([x - 8, y, x + 8, y], fill=BL)
    d.line([x, y - 9, x, y], fill=(90, 70, 60)); d.polygon([(x + 1, y - 9), (x + 6, y - 2), (x + 1, y - 2)], fill=(246, 246, 240))
# pelícanos
for (x, y) in ((150, 22), (162, 28), (174, 20)):
    d.line([x - 4, y - 2, x, y], fill=(60, 56, 66)); d.line([x, y, x + 4, y - 2], fill=(60, 56, 66)); d.point((x + 1, y), fill=(230, 200, 120))
# playa nevada y muelle
d.polygon([(0, 100), (PW, 96), (PW, PH), (0, PH)], fill=(236, 238, 248))
d.polygon([(0, 104), (PW, 101), (PW, 104), (0, 108)], fill=(214, 206, 190))
d.rectangle([150, 92, 200, 95], fill=(130, 96, 70))
for x in range(152, 200, 8): d.line([x, 95, x, 102], fill=(100, 72, 54))
d.line([150, 92, 200, 92], fill=BL)
# huellitas de cangrejo en la nieve
for k in range(7): d.point([(30 + k * 9, 112 - (k % 2) * 2), (32 + k * 9, 112 - (k % 2) * 2)], fill=(200, 206, 226))
copos(d, PW, PH, 22, 150)
im.save(f'{OUT}/postal-arauco.png')

# ---------------- postal mapa: de Arauco a Talca (se dibuja al doble para los nombres) ----------------
from PIL import ImageFont
MW, MH = 400, 240
im = Image.new('RGB', (MW, MH), (246, 236, 214)); d = ImageDraw.Draw(im)
for y in range(0, MH, 4):
    for x in range((y // 4) % 2 * 2, MW, 4): d.point((x, y), fill=(238, 226, 200))
# mar a la izquierda
costa = [(150, 0), (146, 30), (152, 60), (140, 92), (130, 112), (122, 118), (126, 128), (118, 150), (104, 168), (112, 178), (108, 196), (100, 240)]
d.polygon([(0, 0)] + costa + [(0, 240)], fill=(122, 176, 220))
for y in range(10, MH, 14):
    for x in range(10 + (y % 28), 120, 26): d.arc([x, y, x + 10, y + 6], 200, 340, fill=(178, 214, 240))
d.line(costa, fill=(92, 140, 190), width=3)
# cordillera a la derecha
for k, y in enumerate(range(6, 236, 22)):
    x = 352 + (k % 2) * 10
    d.polygon([(x - 22, y + 24), (x, y), (x + 22, y + 24)], fill=(176, 150, 128)); d.polygon([(x - 7, y + 8), (x, y), (x + 7, y + 8), (x, y + 6)], fill=BL)
# río Biobío
rio = [(126, 124), (160, 132), (190, 150), (222, 156), (252, 172), (290, 178), (330, 196), (356, 206)]
d.line(rio, fill=(92, 150, 210), width=4); d.line(rio, fill=(140, 190, 236), width=1)
# ciudades
f12 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
f10 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
TALCA, CONCE, ARAUCO = (262, 46), (140, 120), (122, 164)
def punto(xy, col):
    x, y = xy; d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=BL); d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=col)
# camino de corazón punteado de Arauco a Talca
camino = []
for i in range(41):
    t = i / 40
    x = (1 - t) ** 2 * ARAUCO[0] + 2 * (1 - t) * t * 262 + t * t * TALCA[0]
    y = (1 - t) ** 2 * ARAUCO[1] + 2 * (1 - t) * t * 170 + t * t * TALCA[1]
    camino.append((x, y))
for i, (x, y) in enumerate(camino):
    if i % 2 == 0: d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(214, 52, 63))
punto(TALCA, (214, 52, 63)); punto(ARAUCO, (61, 114, 196)); punto(CONCE, (150, 140, 130))
d.text((TALCA[0] + 12, TALCA[1] - 10), 'Talca', font=f12, fill=(140, 30, 50))
d.text((TALCA[0] + 12, TALCA[1] + 6), 'Dallana', font=f10, fill=(140, 30, 50))
d.text((ARAUCO[0] + 12, ARAUCO[1] - 4), 'Arauco', font=f12, fill=(40, 70, 140))
d.text((ARAUCO[0] + 12, ARAUCO[1] + 12), 'Eduardo', font=f10, fill=(40, 70, 140))
d.text((CONCE[0] + 12, CONCE[1] - 6), 'Concepción', font=f10, fill=(110, 96, 86))
d.text((236, 186), 'río Biobío', font=f10, fill=(70, 120, 180))
# corazón grande en la mitad del camino
cx, cy = camino[26]; cy -= 4
for r, fila in enumerate(["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"]):
    for c, v in enumerate(fila):
        if v == '1': d.rectangle([cx - 14 + c * 4, cy - 30 + r * 4, cx - 11 + c * 4, cy - 27 + r * 4], fill=(240, 90, 110))
# rosa de los vientos
d.text((30, 12), 'N', font=f12, fill=(120, 100, 80)); d.line([35, 30, 35, 46], fill=(120, 100, 80), width=2); d.polygon([(31, 34), (35, 28), (39, 34)], fill=(120, 100, 80))
d.rectangle([0, 0, MW - 1, MH - 1], outline=(200, 176, 130), width=3)
im.save(f'{OUT}/postal-mapa.png')
print('listo')
