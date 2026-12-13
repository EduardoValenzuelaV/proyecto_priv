"""Arte pixel para la ventana del taller (calendario de adviento) y las travesuras de Alejandro.
Uso: python propuesta/taller_travesuras.py
  -> assets/pixel/taller/pared-arriba.png  (200x88: la pared del taller sigue hacia arriba, con viga, letrero,
                                             lámparas, repisa con tulipanes morados y un cuadrito de mamá y papá)
  -> assets/pixel/taller/ladrones.png      (8x2 cuadros de 40x48: fila 0 el bajito, fila 1 el flaco;
                                             columnas 0-3 caminan, 4 quieto, 5 asustado, 6 tirado, 7 mareado)
  -> assets/pixel/taller/travesuras.png    (cuadros de 16x16: regalo, tarro de pintura, canica, estrellitas, corazón verde)
La escala es la misma del taller (1 píxel = 1 píxel de taller.gif)."""
from PIL import Image, ImageDraw
import os

RAIZ = os.path.join(os.path.dirname(__file__), '..', 'assets', 'pixel', 'taller')
T1, T2, JUNTA, NUDO = (138, 88, 54), (150, 98, 60), (104, 64, 40), (118, 74, 46)
VIGA, VIGA_L, VIGA_D = (92, 56, 34), (122, 78, 48), (66, 40, 24)
CREMA, OSC = (255, 240, 214), (60, 34, 20)

FUENTE = {  # 3x5
    'A': '010101111101101', 'D': '110101101101110', 'E': '111100110100111', 'J': '001001001101010',
    'L': '100100100100111', 'N': '101111111111101', 'O': '010101101101010', 'R': '110101110101101', 'T': '111010010010010', ' ': '000000000000000'}

def texto(d, x, y, s, col):
    for ch in s:
        g = FUENTE[ch]
        for i, b in enumerate(g):
            if b == '1': d.point((x + i % 3, y + i // 3), fill=col)
        x += 4

def pared_arriba():
    W, H = 200, 88
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    for x in range(0, W, 12):
        d.rectangle([x, 0, x + 11, H], fill=T2 if (x // 12) % 2 else T1); d.line([x, 0, x, H], fill=JUNTA)
        for y in (34, 70): d.point((x + 5, y + (x // 12) % 3 * 5), fill=NUDO)
    # viga del techo
    d.rectangle([0, 0, W, 8], fill=VIGA); d.line([0, 1, W, 1], fill=VIGA_L); d.line([0, 8, W, 8], fill=VIGA_D)
    for x in range(6, W, 24): d.point((x, 4), fill=(180, 170, 150))
    # letrero colgando: EL TALLER DE ALEJANDRO
    sx0, sx1, sy0, sy1 = 58, 141, 18, 30
    for x in (66, 133): d.line([x, 9, x, sy0], fill=(200, 170, 120))
    d.rectangle([sx0, sy0, sx1, sy1], fill=(110, 62, 34)); d.rectangle([sx0 + 1, sy0 + 1, sx1 - 1, sy1 - 1], fill=(136, 80, 44))
    d.line([sx0 + 1, sy1 - 1, sx1 - 1, sy1 - 1], fill=(96, 54, 30))
    for x in (sx0 + 2, sx1 - 2): d.point((x, sy0 + 2), fill=(210, 190, 150)); d.point((x, sy1 - 2), fill=(210, 190, 150))
    texto(d, 62, 22, 'EL TALLER DE ALEJANDRO', CREMA)
    # rama de muérdago sobre el letrero
    for (x, y, c) in ((97, 15, (40, 110, 60)), (98, 16, (40, 110, 60)), (101, 16, (40, 110, 60)), (102, 15, (40, 110, 60)), (99, 17, (214, 40, 50)), (100, 17, (214, 40, 50))):
        d.point((x, y), fill=c)
    # lámparas colgantes con luz cálida
    for lx in (22, 178):
        d.line([lx, 9, lx, 40], fill=(50, 40, 34))
        d.polygon([(lx - 6, 46), (lx - 3, 40), (lx + 3, 40), (lx + 6, 46)], fill=(196, 60, 52)); d.line([lx - 6, 46, lx + 6, 46], fill=(150, 40, 40))
        d.line([lx - 2, 41, lx + 1, 41], fill=(236, 110, 96))
        d.rectangle([lx - 1, 47, lx + 1, 48], fill=(255, 236, 160))
        for r, c in ((14, (160, 104, 64)), (10, (172, 114, 70)), (6, (190, 130, 80))):  # halo en la pared (tramado)
            for y in range(48, 48 + r):
                for x in range(lx - r, lx + r + 1):
                    if (x - lx) ** 2 + ((y - 48) * 1.4) ** 2 < r * r and (x + y) % 2 == 0 and im.getpixel((x, y)) in (T1, T2): d.point((x, y), fill=c)
    # repisa izquierda: maceta con tulipanes morados y frasco de bastones
    d.rectangle([34, 74, 82, 76], fill=(96, 58, 36)); d.line([34, 74, 82, 74], fill=(126, 82, 52))
    d.rectangle([38, 77, 40, 80], fill=(80, 48, 30)); d.rectangle([76, 77, 78, 80], fill=(80, 48, 30))
    d.polygon([(42, 64), (54, 64), (52, 73), (44, 73)], fill=(196, 104, 70)); d.line([42, 64, 54, 64], fill=(226, 138, 98)); d.rectangle([41, 63, 55, 65], fill=(210, 118, 80))
    MORADO, MORADO_L, MORADO_D = (142, 84, 204), (186, 140, 236), (98, 52, 156)
    for (x, top, h) in ((44, 47, 16), (48, 44, 19), (52, 48, 15)):
        d.line([x + 1, top + 5, x + 1, 62], fill=(64, 140, 70))
        d.rectangle([x, top, x + 3, top + 5], fill=MORADO); d.point((x, top - 1), fill=MORADO); d.point((x + 3, top - 1), fill=MORADO); d.point((x + 2, top - 1), fill=MORADO_L)
        d.point((x + 1, top + 1), fill=MORADO_L); d.line([x + 3, top + 1, x + 3, top + 5], fill=MORADO_D)
    for (x0, y0, x1, y1) in ((43, 62, 41, 54), (55, 62, 57, 55)):
        d.line([x0, y0, x1, y1], fill=(78, 160, 84))
    d.rectangle([62, 62, 72, 73], fill=(200, 226, 236)); d.rectangle([63, 63, 71, 72], fill=(226, 240, 246)); d.line([62, 61, 72, 61], fill=(170, 120, 80))
    for x in (65, 68):
        d.line([x, 58, x, 70], fill=(240, 240, 240)); d.point((x, 59), fill=(220, 40, 50)); d.point((x, 63), fill=(220, 40, 50)); d.point((x, 67), fill=(220, 40, 50))
        d.point((x + 1, 57), fill=(240, 240, 240)); d.point((x + 2, 58), fill=(220, 40, 50))
    # cuadrito con corazón (mamá y papá) a la derecha
    fx0, fy0 = 140, 52
    d.rectangle([fx0, fy0, fx0 + 22, fy0 + 18], fill=(200, 160, 70)); d.rectangle([fx0 + 2, fy0 + 2, fx0 + 20, fy0 + 16], fill=(255, 226, 232))
    for (x, y) in ((6, 6), (7, 5), (8, 5), (9, 6), (10, 5), (11, 5), (12, 6), (6, 7), (12, 7), (7, 8), (11, 8), (8, 9), (10, 9), (9, 10)):
        d.point((fx0 + x + 2, fy0 + y), fill=(214, 52, 63))
    for x in range(9, 15):
        for y in range(6, 10):
            if d.im.getpixel((fx0 + x, fy0 + y))[:3] != (214, 52, 63) and 9 <= x <= 13 and 7 <= y <= 9: d.point((fx0 + x, fy0 + y), fill=(240, 96, 110))
    d.line([fx0 + 11, fy0 - 6, fx0 + 3, fy0], fill=(60, 40, 30)); d.line([fx0 + 11, fy0 - 6, fx0 + 19, fy0], fill=(60, 40, 30)); d.point((fx0 + 11, fy0 - 7), fill=(200, 190, 170))
    # guirnalda de papel con copitos (cuelga entre las lámparas)
    for i, x in enumerate(range(96 - 64, 96 + 72, 12)):
        y = 36 + int(((x - 98) / 70) ** 2 * -6 + 6)
        if 40 < x < 160 and not (56 <= x <= 143 and y < 33):
            d.point((x, y), fill=(250, 250, 255)); d.point((x - 1, y), fill=(250, 250, 255)); d.point((x + 1, y), fill=(250, 250, 255)); d.point((x, y - 1), fill=(250, 250, 255)); d.point((x, y + 1), fill=(250, 250, 255))
    im.save(os.path.join(RAIZ, 'pared-arriba.png'))

# ---------------- ladrones ----------------
PIEL, PIEL_D = (240, 196, 160), (210, 160, 126)
def ladron(d, ox, tipo, pose, paso=0):
    """dibuja un ladrón en el cuadro (ox, 0) de 40x48. tipo 0 bajito, 1 flaco."""
    if tipo == 0:
        gorro, gorro_l, abrigo, abrigo_d, pant, alto = (200, 40, 50), (236, 80, 86), (120, 78, 50), (92, 58, 36), (52, 78, 130), 0
    else:
        gorro, gorro_l, abrigo, abrigo_d, pant, alto = (60, 110, 70), (92, 150, 100), (110, 112, 120), (80, 82, 92), (64, 56, 52), 1
    cx = ox + 20
    if pose == 'tirado':  # acostado de espaldas, mirando arriba
        y = 42
        d.rectangle([ox + 4, y - 5, ox + 30, y], fill=abrigo); d.rectangle([ox + 22, y - 4, ox + 36, y - 1], fill=pant)
        d.rectangle([ox + 36, y - 5, ox + 38, y], fill=(40, 30, 30))
        d.ellipse([ox - 4 + 4, y - 9, ox + 8 + 4, y + 1], fill=PIEL); d.rectangle([ox + 1, y - 10, ox + 6, y - 5], fill=gorro)
        d.point((ox + 6, y - 6), fill=OSC); d.point((ox + 9, y - 6), fill=OSC)
        d.line([ox + 12, y - 6, ox + 18, y - 9], fill=abrigo_d); d.point((ox + 18, y - 10), fill=PIEL)
        return
    sent = pose == 'mareado'
    hy = 10 - 6 * alto + (6 if sent else 0)  # alto de la cabeza
    piernas_y = 36
    # piernas
    if not sent:
        sep = (-2, 0, 2, 0)[paso] if pose == 'camina' else 0
        d.rectangle([cx - 5 + sep, piernas_y, cx - 2 + sep, 45], fill=pant); d.rectangle([cx + 1 - sep, piernas_y, cx + 4 - sep, 45], fill=pant)
        d.rectangle([cx - 6 + sep, 45, cx - 1 + sep, 47], fill=(40, 30, 30)); d.rectangle([cx + 1 - sep, 45, cx + 6 - sep, 47], fill=(40, 30, 30))
    else:
        d.rectangle([cx - 8, 42, cx + 8, 45], fill=pant); d.rectangle([cx + 8, 44, cx + 12, 47], fill=(40, 30, 30)); d.rectangle([cx - 12, 44, cx - 8, 47], fill=(40, 30, 30))
    # cuerpo / abrigo
    ty0 = hy + 10
    ancho = 8 if tipo == 0 else 6
    by1 = 43 if sent else piernas_y
    d.rectangle([cx - ancho, ty0, cx + ancho, by1], fill=abrigo); d.line([cx, ty0 + 2, cx, by1], fill=abrigo_d)
    d.rectangle([cx - ancho, by1 - 2, cx + ancho, by1], fill=abrigo_d)
    if tipo == 1:  # bufanda
        d.rectangle([cx - 5, ty0, cx + 5, ty0 + 2], fill=(200, 160, 60)); d.rectangle([cx + 3, ty0 + 2, cx + 5, ty0 + 8], fill=(200, 160, 60))
    # brazos
    if pose == 'asustado':
        d.rectangle([cx - ancho - 3, ty0 - 8, cx - ancho - 1, ty0 + 3], fill=abrigo); d.rectangle([cx + ancho + 1, ty0 - 8, cx + ancho + 3, ty0 + 3], fill=abrigo)
        d.rectangle([cx - ancho - 3, ty0 - 10, cx - ancho - 1, ty0 - 9], fill=PIEL); d.rectangle([cx + ancho + 1, ty0 - 10, cx + ancho + 3, ty0 - 9], fill=PIEL)
    else:
        bal = (0, 2, 0, -2)[paso] if pose == 'camina' else 0
        d.rectangle([cx - ancho - 3, ty0 + 1, cx - ancho - 1, ty0 + 12 + bal], fill=abrigo_d); d.rectangle([cx - ancho - 3, ty0 + 13 + bal, cx - ancho - 1, ty0 + 14 + bal], fill=PIEL)
        d.rectangle([cx + ancho + 1, ty0 + 1, cx + ancho + 3, ty0 + 12 - bal], fill=abrigo_d); d.rectangle([cx + ancho + 1, ty0 + 13 - bal, cx + ancho + 3, ty0 + 14 - bal], fill=PIEL)
        if tipo == 0 and pose in ('camina', 'quieto'):  # saco al hombro
            d.ellipse([cx - ancho - 10, ty0 - 2, cx - ancho + 1, ty0 + 12], fill=(190, 170, 130)); d.line([cx - ancho - 6, ty0, cx - ancho - 2, ty0 + 4], fill=(150, 130, 96))
            d.point((cx - ancho - 5, ty0 + 6), fill=(150, 130, 96))
    # cabeza
    hw = 6 if tipo == 0 else 5
    d.rectangle([cx - hw, hy, cx + hw, hy + 10], fill=PIEL); d.point((cx - hw, hy), fill=(0, 0, 0, 0)); d.point((cx + hw, hy), fill=(0, 0, 0, 0))
    if tipo == 0:
        for x in range(cx - hw, cx + hw + 1):
            if x % 2: d.point((x, hy + 9), fill=PIEL_D)  # barba de tres días
    else:
        d.rectangle([cx + hw, hy + 4, cx + hw + 2, hy + 6], fill=PIEL)  # narigón
    # gorro
    d.rectangle([cx - hw - 1, hy - 4, cx + hw + 1, hy + 1], fill=gorro); d.line([cx - hw - 1, hy + 1, cx + hw + 1, hy + 1], fill=gorro_l)
    if tipo == 0: d.rectangle([cx - 1, hy - 6, cx + 1, hy - 5], fill=gorro_l)
    else: d.rectangle([cx - hw - 2, hy + 1, cx - hw, hy + 6], fill=gorro)  # orejera
    # cara
    if pose == 'asustado':
        d.rectangle([cx - 3, hy + 3, cx - 2, hy + 5], fill=(255, 255, 255)); d.rectangle([cx + 2, hy + 3, cx + 3, hy + 5], fill=(255, 255, 255))
        d.point((cx - 2, hy + 4), fill=OSC); d.point((cx + 2, hy + 4), fill=OSC); d.rectangle([cx - 1, hy + 7, cx + 1, hy + 8], fill=OSC)
    elif pose == 'mareado':
        for (x, y) in ((cx - 4, hy + 3), (cx - 2, hy + 5), (cx - 4, hy + 5), (cx - 2, hy + 3), (cx + 2, hy + 3), (cx + 4, hy + 5), (cx + 2, hy + 5), (cx + 4, hy + 3)): d.point((x, y), fill=OSC)
        d.line([cx - 2, hy + 8, cx + 2, hy + 8], fill=OSC)
    else:
        d.point((cx - 2, hy + 4), fill=OSC); d.point((cx + 3, hy + 4), fill=OSC)
        d.line([cx - 3, hy + 2, cx - 1, hy + 3], fill=(90, 60, 40)); d.line([cx + 2, hy + 3, cx + 4, hy + 2], fill=(90, 60, 40))  # cejas de malo
        d.line([cx - 1, hy + 7, cx + 2, hy + 7], fill=(150, 80, 70))

def ladrones():
    im = Image.new('RGBA', (40 * 8, 48 * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for t in (0, 1):
        sub = Image.new('RGBA', (40 * 8, 48), (0, 0, 0, 0)); sd = ImageDraw.Draw(sub)
        for c, (pose, paso) in enumerate([('camina', 0), ('camina', 1), ('camina', 2), ('camina', 3), ('quieto', 0), ('asustado', 0), ('tirado', 0), ('mareado', 0)]):
            ladron(sd, c * 40, t, pose, paso)
        # contorno oscuro de 1 px para que se lean sobre la pared
        px = sub.load(); con = sub.copy(); pc = con.load()
        for y in range(sub.height):
            for x in range(sub.width):
                if px[x, y][3] == 0 and any(0 <= x + a < sub.width and 0 <= y + b < sub.height and px[x + a, y + b][3] > 0 and (x + a) // 40 == x // 40 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    pc[x, y] = (54, 30, 26, 255)
        im.paste(con, (0, 48 * t))
    im.save(os.path.join(RAIZ, 'ladrones.png'))

def travesuras():
    im = Image.new('RGBA', (16 * 5, 16), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    # 0 regalo
    d.rectangle([2, 5, 13, 15], fill=(214, 52, 63)); d.rectangle([1, 4, 14, 7], fill=(236, 80, 90)); d.rectangle([7, 4, 8, 15], fill=(255, 214, 100))
    d.line([1, 7, 14, 7], fill=(170, 30, 44)); d.polygon([(7, 4), (3, 0), (4, 4)], fill=(255, 214, 100)); d.polygon([(8, 4), (12, 0), (11, 4)], fill=(255, 214, 100))
    # 1 tarro de pintura
    o = 16
    d.rectangle([o + 3, 5, o + 12, 15], fill=(190, 196, 204)); d.rectangle([o + 3, 8, o + 12, 12], fill=(142, 84, 204)); d.line([o + 3, 5, o + 12, 5], fill=(230, 232, 236))
    d.arc([o + 2, 0, o + 13, 10], 180, 360, fill=(90, 90, 100)); d.rectangle([o + 4, 13, o + 6, 15], fill=(142, 84, 204))
    # 2 canica
    o = 32
    d.ellipse([o + 5, 9, o + 10, 14], fill=(90, 140, 230)); d.point((o + 6, 10), fill=(230, 240, 255)); d.point((o + 8, 12), fill=(250, 210, 90))
    # 3 estrellitas de mareo
    o = 48
    for (x, y, c) in ((3, 6, (255, 214, 90)), (12, 4, (255, 255, 255)), (8, 11, (255, 214, 90))):
        d.point((o + x, y), fill=c); d.point((o + x - 1, y), fill=c); d.point((o + x + 1, y), fill=c); d.point((o + x, y - 1), fill=c); d.point((o + x, y + 1), fill=c)
    # 4 corazón verde que crece
    o = 64
    for y, fila in enumerate(['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']):
        for x, b in enumerate(fila):
            if b == '1': d.point((o + 4 + x, 5 + y), fill=(84, 196, 96))
    d.point((o + 5, 6), fill=(200, 255, 200)); d.point((o + 6, 6), fill=(200, 255, 200))
    im.save(os.path.join(RAIZ, 'travesuras.png'))

if __name__ == '__main__':
    pared_arriba(); ladrones(); travesuras()
    print('listo')
