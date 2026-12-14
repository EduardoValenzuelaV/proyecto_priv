"""Arte pixel del Cine Alejandro (sección 03: los recuerdos pixel en cartelera).
Uso: python propuesta/cine.py
  -> assets/pixel/cine/letrero.png     (2 cuadros de 132x46: el letrero «CINE ALEJANDRO» con ampolletas que se alternan)
  -> assets/pixel/cine/butacas.png     (28x22: una butaca de terciopelo; se repite a lo ancho)
  -> assets/pixel/cine/palomitas.png   (14x17: la caja de cabritas de Alejandro)
  -> assets/pixel/cine/<recuerdo>.png  (120x144: afiche de cada recuerdo, recortado de su GIF a escala 1)
Los GIF de los recuerdos están dibujados a 256x144 y escalados x2, así que el afiche se recorta a escala 1."""
from PIL import Image, ImageDraw
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
PIXEL = os.path.join(AQUI, '..', 'assets', 'pixel')
DEST = os.path.join(PIXEL, 'cine')
os.makedirs(DEST, exist_ok=True)

ORO, ORO_L, ORO_D = (232, 181, 74), (255, 225, 140), (150, 100, 34)
CREMA, CREMA_D = (255, 243, 214), (240, 214, 160)
ROJO, ROJO_D, ROJO_L = (200, 36, 52), (130, 16, 32), (236, 84, 96)
VINO = (74, 14, 28)
LUZ_ON, LUZ_OFF = (255, 246, 196), (170, 120, 60)

# 5x7, solo las letras que se usan
F = {
 'C': ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
 'I': ['111', '010', '010', '010', '010', '010', '111'],
 'N': ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
 'E': ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
 'A': ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
 'L': ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
 'J': ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
 'D': ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
 'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
 'O': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
 ' ': ['000'] * 7}

def ancho(s, esc=1): return sum((len(F[c][0]) + 1) * esc for c in s) - esc

def escribir(d, x, y, s, col, sombra=None, esc=1):
    for c in s:
        g = F[c]
        for j, fila in enumerate(g):
            for i, b in enumerate(fila):
                if b == '1':
                    if sombra: d.rectangle((x + i * esc + 1, y + j * esc + 1, x + i * esc + esc, y + j * esc + esc), fill=sombra)
                    d.rectangle((x + i * esc, y + j * esc, x + i * esc + esc - 1, y + j * esc + esc - 1), fill=col)
        x += (len(g[0]) + 1) * esc

def letrero():
    W, H = 132, 46
    hoja = Image.new('RGBA', (W * 2, H), (0, 0, 0, 0))
    for cuadro in range(2):
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        # marco dorado con la parte de arriba en arco escalonado
        d.rounded_rectangle((0, 6, W - 1, H - 1), 6, fill=ORO_D)
        d.rounded_rectangle((1, 6, W - 2, H - 3), 6, fill=ORO)
        d.rounded_rectangle((36, 0, W - 37, 14), 5, fill=ORO_D); d.rounded_rectangle((37, 1, W - 38, 14), 5, fill=ORO)
        d.rounded_rectangle((4, 9, W - 5, H - 6), 4, fill=VINO)
        d.rounded_rectangle((39, 3, W - 40, 14), 4, fill=VINO)
        d.rectangle((6, 11, W - 7, H - 8), fill=CREMA)
        d.rectangle((41, 5, W - 42, 14), fill=CREMA)
        d.line((6, H - 9, W - 7, H - 9), fill=CREMA_D)
        # «CINE» arriba, chico; «ALEJANDRO» grande
        escribir(d, (W - ancho('CINE')) // 2, 6, 'CINE', ROJO, ROJO_D)
        escribir(d, (W - ancho('ALEJANDRO', 2)) // 2 + 1, 17, 'ALEJANDRO', ROJO, ROJO_D, 2)
        # ampolletas alrededor (se alternan entre cuadros)
        pts = [(x, 7) for x in range(8, 36, 5)] + [(x, 7) for x in range(W - 9, W - 37, -5)]
        pts += [(x, 1) for x in range(42, W - 42, 6)]
        pts += [(x, H - 4) for x in range(6, W - 5, 6)] + [(2, y) for y in range(13, H - 6, 6)] + [(W - 3, y) for y in range(13, H - 6, 6)]
        for k, (x, y) in enumerate(pts):
            on = (k + cuadro) % 2 == 0
            d.rectangle((x - 1, y - 1, x + 1, y + 1), fill=LUZ_ON if on else LUZ_OFF)
            if on: d.point((x, y), fill=(255, 255, 255))
        # corazones en las esquinas
        for cx in (12, W - 17):
            for j, fila in enumerate(['01010', '11111', '11111', '01110', '00100']):
                for i, b in enumerate(fila):
                    if b == '1': d.point((cx + i, 33 + j), fill=ROJO)
        hoja.paste(im, (cuadro * W, 0))
    hoja.save(os.path.join(DEST, 'letrero.png'))

def butacas():
    W, H = 28, 22
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((2, 0, W - 3, H - 1), 5, fill=ROJO_D)
    d.rounded_rectangle((3, 1, W - 4, H - 3), 4, fill=ROJO)
    for x in range(6, W - 6, 4): d.line((x, 3, x, H - 6), fill=ROJO_L if x % 8 == 6 else (176, 28, 44))
    d.line((4, 2, W - 5, 2), fill=ROJO_L)
    d.rectangle((2, H - 4, W - 3, H - 1), fill=ORO_D); d.line((3, H - 4, W - 4, H - 4), fill=ORO)
    im.save(os.path.join(DEST, 'butacas.png'))

def palomitas():
    W, H = 14, 17
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.polygon([(1, 6), (12, 6), (11, 16), (2, 16)], fill=(255, 255, 255))
    for x in (3, 7, 11): d.polygon([(x - 1, 6), (x + 1, 6), (x + 1 - (x > 6), 16), (x - (x > 6), 16)], fill=ROJO)
    d.line((1, 6, 12, 6), fill=ROJO_D)
    for x, y in [(2, 4), (4, 2), (6, 3), (8, 1), (10, 3), (12, 4), (5, 5), (9, 5), (3, 6), (7, 5), (11, 6)]:
        d.ellipse((x - 1, y - 1, x + 1, y + 1), fill=(255, 238, 186)); d.point((x, y - 1), fill=(255, 252, 238))
    im.save(os.path.join(DEST, 'palomitas.png'))

# afiches: (archivo del GIF, centro del recorte en x a escala 1, cuadro)
AFICHES = [('lluvia.gif', 110, 1 / 3), ('cena.gif', 128, 1 / 3), ('laguna.gif', 122, 1 / 3), ('dormir.gif', 116, 1 / 3),
           ('estudio.gif', 112, 1 / 3), ('pasarela.gif', 122, 1 / 3), ('pasarela2.gif', 118, 1 / 3), ('udec.gif', 128, 1 / 3),
           ('taller/recuerdo-patitos.gif', 150, 1 / 3)]

def afiches():
    for ruta, cx, t in AFICHES:
        g = Image.open(os.path.join(PIXEL, ruta)); g.seek(int(g.n_frames * t))
        im = g.convert('RGB').resize((256, 144), Image.NEAREST)
        x = max(0, min(256 - 120, cx - 60))
        nombre = os.path.splitext(os.path.basename(ruta))[0]
        im.crop((x, 0, x + 120, 144)).quantize(64).save(os.path.join(DEST, nombre + '.png'), optimize=True)

letrero(); butacas(); palomitas(); afiches()
print('listo:', sorted(os.listdir(DEST)))
