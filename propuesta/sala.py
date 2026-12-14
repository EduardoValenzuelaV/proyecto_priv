"""Portadas pixel de las maquinitas de la Sala de juegos (js/sala.js).
Uso: python propuesta/sala.py  ->  assets/pixel/sala/<juego>.png (120x90, se agrandan con image-rendering: pixelated)
Juegos: corazones, turrones, turrones2, regalos, trineo, memorice, arbol. Usan las hojas de Alejandro
(assets/pixel/alejandro.png y disfraces/, cuadros de 72x86) y los adornos del taller (18x18)."""
from PIL import Image, ImageDraw
import os, math, random

R = os.path.join(os.path.dirname(__file__), '..', 'assets')
SAL = os.path.join(R, 'pixel', 'sala'); os.makedirs(SAL, exist_ok=True)
W, H = 120, 90
OSC = (52, 30, 20)

def hoja(nombre): return Image.open(os.path.join(R, 'pixel', 'disfraces' if nombre != 'alejandro' else '', f'{nombre}.png')).convert('RGBA')
def ale(im, nombre, fila, cuadro, cx, base, escala=.5, espejo=False):
    h = hoja(nombre).crop((cuadro * 72, fila * 86, cuadro * 72 + 72, fila * 86 + 86))
    h = h.resize((int(72 * escala), int(86 * escala)), Image.NEAREST)
    if espejo: h = h.transpose(Image.FLIP_LEFT_RIGHT)
    im.alpha_composite(h, (int(cx - h.width / 2), int(base - h.height)))
def adorno(im, i, x, y, t=12):
    a = Image.open(os.path.join(R, 'pixel', 'taller', 'adornos.png')).convert('RGBA').crop((i * 18, 0, i * 18 + 18, 18)).resize((t, t), Image.NEAREST)
    im.alpha_composite(a, (int(x - t / 2), int(y - t / 2)))
def cielo(d, arriba, abajo, hasta=H):
    for y in range(hasta):
        k = y / max(1, hasta - 1); d.line([0, y, W, y], fill=tuple(int(arriba[i] + (abajo[i] - arriba[i]) * k) for i in range(3)))
def nube(d, x, y, s=1):
    d.rectangle([x, y, x + 14 * s, y + 3 * s], fill='white'); d.rectangle([x + 3 * s, y - 3 * s, x + 9 * s, y], fill='white'); d.rectangle([x + 8 * s, y - 2 * s, x + 12 * s, y], fill='white')
def corazon(d, x, y, c=(232, 60, 90), b=(255, 150, 170)):
    for r, fila in enumerate(['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']):
        for k, v in enumerate(fila):
            if v == '1': d.point((x + k, y + r), fill=c)
    d.point((x + 1, y + 1), fill=b)
def turron(d, x, y):
    d.rectangle([x - 6, y - 4, x + 6, y + 4], fill=(138, 90, 42)); d.rectangle([x - 5, y - 3, x + 5, y - 2], fill=(232, 196, 134)); d.rectangle([x - 5, y + 2, x + 5, y + 3], fill=(232, 196, 134))
    d.rectangle([x - 5, y - 1, x + 5, y + 1], fill=(255, 250, 240)); d.point([(x - 3, y), (x + 1, y - 1), (x + 3, y + 1)], fill=(201, 138, 62))
def regalo(d, x, y, w, h, c, cinta=(255, 220, 90), patron=None):
    d.rectangle([x, y, x + w, y + h], fill=c, outline=OSC)
    if patron:
        for px in range(x + 2, x + w - 1, 4):
            for py in range(y + 2, y + h - 1, 4): d.point((px, py), fill=patron)
    d.rectangle([x + w // 2 - 1, y, x + w // 2 + 1, y + h], fill=cinta); d.rectangle([x, y + h // 2 - 1, x + w, y + h // 2], fill=cinta)
    d.ellipse([x + w // 2 - 5, y - 4, x + w // 2 - 1, y], outline=cinta); d.ellipse([x + w // 2 + 1, y - 4, x + w // 2 + 5, y], outline=cinta)
def guardar(im, n): im.convert('RGB').save(os.path.join(SAL, f'{n}.png'))

random.seed(7)
def corazones():
    im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); cielo(d, (32, 30, 78), (98, 70, 140))
    for _ in range(30): d.point((random.randrange(W), random.randrange(60)), fill=(255, 255, 220))
    d.ellipse([92, 8, 104, 20], fill=(255, 240, 190)); d.ellipse([96, 6, 108, 18], fill=(32 + 10, 30 + 8, 86))
    d.polygon([(0, 74), (30, 62), (60, 70), (90, 60), (120, 68), (120, 90), (0, 90)], fill=(46, 54, 96))
    d.rectangle([0, 80, W, H], fill=(60, 110, 80))
    for (x, y) in [(18, 22), (44, 10), (70, 30), (96, 40), (30, 46), (60, 52)]: corazon(d, x, y)
    corazon(d, 84, 18, (255, 200, 60), (255, 240, 170))
    ale(im, 'alejandro', 1, 2, 60, 86, .55)
    guardar(im, 'corazones')
def turrones(n='turrones', tarde=False):
    im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im)
    cielo(d, (255, 150, 110) if tarde else (95, 182, 238), (255, 214, 150) if tarde else (191, 228, 248), 70)
    d.ellipse([92, 8, 110, 26], fill=(255, 214, 60) if not tarde else (255, 120, 80)); nube(d, 14, 14); nube(d, 60, 22)
    d.rectangle([0, 62, W, 74], fill=(75, 159, 214)); d.rectangle([0, 74, W, H], fill=(124, 196, 106)); d.line([0, 74, W, 74], fill=(95, 168, 90))
    for x in range(4, W, 9): d.point((x, 67 + x % 3 * 2), fill=(159, 211, 242))
    for (x, y) in [(20, 20), (48, 34), (78, 14), (100, 44), (34, 52) if n == 'turrones2' else (64, 48), (88, 30) if n == 'turrones2' else (12, 40)]: turron(d, x, y)
    d.polygon([(56, 28), (59, 25), (64, 26), (66, 30), (63, 33), (58, 33)], fill=(28, 24, 34), outline=(14, 12, 18)); d.point([(59, 27), (60, 27), (62, 30)], fill=(110, 104, 120))
    ale(im, 'viejito-pascuero', 2, 3, 62, 88, .55)
    guardar(im, n)
def regalos():
    im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im)
    for x in range(0, W, 10): d.rectangle([x, 0, x + 9, H], fill=(150, 98, 60) if (x // 10) % 2 else (138, 88, 54)); d.line([x, 0, x, H], fill=(104, 64, 40))
    d.rectangle([0, 72, W, H], fill=(96, 58, 34)); d.line([0, 72, W, 72], fill=(70, 40, 24))
    regalo(d, 8, 50, 22, 20, (70, 120, 210), patron=(255, 255, 255)); regalo(d, 36, 56, 18, 15, (60, 150, 90), cinta=(230, 60, 70))
    regalo(d, 84, 46, 26, 24, (220, 70, 90), patron=(255, 200, 220)); regalo(d, 30, 30, 14, 12, (255, 200, 90), cinta=(150, 90, 200))
    for (x, y) in [(60, 12), (14, 20), (104, 18)]: d.point([(x, y - 2), (x, y + 2), (x - 2, y), (x + 2, y), (x, y)], fill=(255, 230, 120))
    ale(im, 'duende-ayudante', 1, 2, 68, 86, .55)
    guardar(im, 'regalos')
def trineo():
    im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); cielo(d, (58, 64, 150), (255, 170, 120))
    for _ in range(18): d.point((random.randrange(W), random.randrange(40)), fill='white')
    d.ellipse([10, 10, 26, 26], fill=(255, 244, 200)); nube(d, 70, 20); nube(d, 30, 62, 1)
    for (x, y) in [(96, 14), (84, 58), (108, 36)]: regalo(d, x, y, 9, 8, (230, 70, 90))
    # trineo
    d.polygon([(34, 60), (80, 60), (86, 50), (88, 50), (84, 66), (36, 66)], fill=(200, 40, 50), outline=OSC)
    d.line([30, 70, 90, 70], fill=(240, 200, 90), width=2); d.line([88, 70, 92, 66], fill=(240, 200, 90), width=2)
    for x in (44, 74): d.line([x, 66, x, 70], fill=(240, 200, 90))
    ale(im, 'reno', 6, 2, 60, 64, .5)
    for k in range(3): d.line([20 - k * 6, 58 + k * 4, 30 - k * 6, 58 + k * 4], fill=(255, 255, 255, 180))
    guardar(im, 'trineo')
def memorice():
    im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); cielo(d, (250, 240, 222), (238, 224, 200))
    for k in range(8):
        x, y = 6 + (k % 4) * 28, 8 + (k // 4) * 40
        d.rounded_rectangle([x, y, x + 24, y + 34], radius=3, fill=(255, 251, 240) if k in (1, 2, 5) else (200, 60, 70), outline=(176, 130, 80))
        if k in (1, 2, 5): adorno(im, [0, 0, 5][(1, 2, 5).index(k)], x + 12, y + 17, 16)
        else:
            for px in range(x + 3, x + 22, 4):
                for py in range(y + 3, y + 32, 4): d.point((px, py), fill=(230, 120, 120))
    guardar(im, 'memorice')
def arbol():
    im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); cielo(d, (44, 42, 92), (90, 74, 140))
    for _ in range(24): d.point((random.randrange(W), random.randrange(H)), fill='white')
    a = Image.open(os.path.join(R, 'pixel', 'taller', 'arbol-encendido.png')).convert('RGBA'); a = a.resize((int(a.width * .56), int(a.height * .56)), Image.NEAREST)
    im.alpha_composite(a, (W // 2 - a.width // 2, H - a.height + 2))
    ale(im, 'navidad', 6, 2, 98, 88, .45)
    guardar(im, 'arbol')

def carrera():
    im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); cielo(d, (255, 150, 120), (255, 224, 168), 62)
    d.ellipse([88, 34, 112, 58], fill=(255, 184, 74)); nube(d, 12, 16); nube(d, 58, 10)
    d.rectangle([0, 56, W, 66], fill=(90, 143, 200)); d.rectangle([0, 66, W, H], fill=(241, 215, 154))
    for x in range(3, W, 8): d.point((x, 59 + x % 3 * 2), fill=(200, 225, 250))
    for x in range(5, W, 11): d.point((x, 72 + x % 4 * 4), fill=(226, 194, 126))
    # castillo de arena y gaviota
    d.rectangle([84, 72, 100, 80], fill=(217, 176, 106)); d.rectangle([87, 68, 97, 72], fill=(217, 176, 106)); d.line([92, 61, 92, 68], fill=(224, 50, 60)); d.rectangle([93, 61, 96, 63], fill=(224, 50, 60))
    d.rectangle([70, 30, 79, 33], fill='white'); d.line([62, 28, 70, 31], fill=(125, 135, 153)); d.line([79, 31, 87, 28], fill=(125, 135, 153)); d.point((68, 32), fill=(242, 163, 58))
    # casa al fondo y regalos
    d.rectangle([104, 48, 118, 60], fill=(246, 230, 200)); d.polygon([(102, 48), (111, 40), (120, 48)], fill=(200, 52, 63)); d.rectangle([107, 52, 110, 55], fill=(255, 212, 74))
    regalo(d, 46, 22, 8, 7, (60, 150, 90), cinta=(230, 60, 70)); regalo(d, 20, 38, 8, 7, (70, 120, 210))
    ale(im, 'sueter-navideno', 0, 3, 38, 82, .55)
    for k in range(3): d.line([12 - k * 3, 64 + k * 4, 22 - k * 3, 64 + k * 4], fill=(255, 255, 255))
    guardar(im, 'carrera')

carrera(); corazones(); turrones(); turrones('turrones2', True); regalos(); trineo(); memorice(); arbol()
