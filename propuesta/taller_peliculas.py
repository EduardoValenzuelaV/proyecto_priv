"""Arte pixel para las travesuras «de película» del taller (js/taller.js).
Uso: python propuesta/taller_peliculas.py
  -> assets/pixel/taller/travesuras2.png (16 cuadros de 16x16: enchufe, chispa, tetera, regadera, gota, sol,
                                           sombrero de copa, lengua, vela, reloj, zzz, nota musical,
                                           racimo de uvas y maleta)
  -> assets/pixel/taller/poste.png       (12x64: farol congelado con escarcha y carámbanos)
  -> assets/pixel/taller/muneco.png      (4 cuadros de 30x40: muñeco de nieve quieto, vivo con sombrero,
                                           derritiéndose y charquito)
Misma escala que el taller (1 píxel = 1 píxel de taller.gif)."""
from PIL import Image, ImageDraw
import os

RAIZ = os.path.join(os.path.dirname(__file__), '..', 'assets', 'pixel', 'taller')
OSC = (52, 30, 20)

def cosas():
    im = Image.new('RGBA', (256, 16)); d = ImageDraw.Draw(im)
    def c(i): return i * 16
    # 0 enchufe con cable
    x = c(0); d.line([x, 12, x + 4, 12, x + 5, 10, x + 7, 10], fill=(40, 40, 46)); d.rectangle([x + 7, 6, x + 12, 13], fill=(232, 232, 236), outline=(90, 90, 100))
    d.rectangle([x + 13, 7, x + 15, 8], fill=(200, 170, 60)); d.rectangle([x + 13, 11, x + 15, 12], fill=(200, 170, 60))
    # 1 chispa
    x = c(1)
    for p in [(8, 1), (8, 14), (1, 8), (14, 8), (3, 3), (12, 12), (12, 3), (3, 12)]: d.line([x + 8, 8, x + p[0], p[1]], fill=(255, 214, 60))
    d.rectangle([x + 6, 6, x + 9, 9], fill=(255, 255, 220))
    # 2 tetera
    x = c(2); d.ellipse([x + 2, 5, x + 12, 14], fill=(214, 64, 64), outline=OSC); d.line([x + 12, 9, x + 15, 6], fill=OSC, width=2)
    d.arc([x + 4, 1, x + 10, 8], 180, 360, fill=OSC); d.rectangle([x + 6, 4, x + 8, 5], fill=OSC); d.point((x + 5, 8), fill=(255, 170, 170))
    # 3 regadera
    x = c(3); d.rectangle([x + 2, 6, x + 10, 14], fill=(86, 170, 110), outline=(30, 80, 50)); d.line([x + 10, 10, x + 14, 4], fill=(30, 80, 50), width=2)
    d.rectangle([x + 13, 2, x + 15, 5], fill=(30, 80, 50)); d.arc([x, 3, x + 6, 11], 90, 270, fill=(30, 80, 50)); d.line([x + 3, 8, x + 9, 8], fill=(150, 220, 170))
    # 4 gota
    x = c(4); d.polygon([(x + 8, 2), (x + 12, 9), (x + 4, 9)], fill=(90, 170, 240)); d.ellipse([x + 4, 6, x + 12, 14], fill=(90, 170, 240), outline=(40, 90, 170)); d.point((x + 6, 9), fill='white')
    # 5 sol con carita
    x = c(5)
    for p in [(8, 0), (8, 15), (0, 8), (15, 8), (2, 2), (13, 13), (13, 2), (2, 13)]: d.line([x + 8, 8, x + p[0], p[1]], fill=(255, 170, 40))
    d.ellipse([x + 3, 3, x + 12, 12], fill=(255, 214, 60), outline=(230, 130, 30)); d.point([(x + 6, 7), (x + 9, 7)], fill=OSC); d.line([x + 6, 10, x + 9, 10], fill=(220, 80, 60))
    # 6 sombrero de copa con acebo
    x = c(6); d.rectangle([x + 4, 2, x + 11, 11], fill=(36, 32, 40), outline=(14, 12, 18)); d.rectangle([x + 1, 11, x + 14, 13], fill=(36, 32, 40), outline=(14, 12, 18))
    d.rectangle([x + 4, 8, x + 11, 9], fill=(200, 40, 50)); d.point([(x + 10, 7), (x + 12, 7)], fill=(60, 150, 70)); d.point((x + 11, 7), fill=(230, 40, 40)); d.line([x + 5, 3, x + 5, 6], fill=(90, 86, 100))
    # 7 lengua (sale desde la izquierda)
    x = c(7); d.rectangle([x, 7, x + 9, 10], fill=(240, 120, 140), outline=(170, 60, 80)); d.line([x + 1, 8, x + 7, 8], fill=(255, 170, 185))
    # 8 vela encendida
    x = c(8); d.rectangle([x + 6, 7, x + 9, 15], fill=(250, 244, 230), outline=(170, 150, 120)); d.ellipse([x + 6, 1, x + 9, 6], fill=(255, 190, 50)); d.point((x + 7, 4), fill=(255, 250, 200))
    # 9 reloj en las 12
    x = c(9); d.ellipse([x + 1, 1, x + 14, 14], fill=(255, 248, 232), outline=(120, 70, 40)); d.line([x + 8, 8, x + 8, 3], fill=OSC); d.line([x + 7, 8, x + 7, 4], fill=OSC); d.point((x + 8, 8), fill=(200, 40, 40))
    # 10 zzz
    x = c(10); col = (120, 150, 230)
    for (a, b, s) in [(1, 9, 4), (6, 4, 4), (11, 0, 3)]: d.line([x + a, b, x + a + s, b, x + a, b + s, x + a + s, b + s], fill=col)
    # 11 nota musical
    x = c(11); d.line([x + 9, 2, x + 9, 11], fill=OSC); d.line([x + 9, 2, x + 13, 4], fill=OSC, width=2); d.ellipse([x + 4, 9, x + 9, 13], fill=OSC)
    # 12 racimo de uvas (las 12 uvas de Año Nuevo)
    x = c(12); d.line([x + 8, 1, x + 8, 3], fill=(110, 70, 40)); d.polygon([(x + 9, 2), (x + 13, 1), (x + 11, 4)], fill=(80, 160, 70))
    for (a, b) in [(4, 4), (8, 4), (12, 4), (6, 7), (10, 7), (5, 10), (9, 10), (7, 13)]:
        d.ellipse([x + a - 2, b - 2, x + a + 2, b + 2], fill=(140, 70, 170), outline=(80, 30, 110)); d.point((x + a - 1, b - 1), fill=(210, 160, 230))
    # 13 maleta con stickers
    x = c(13); d.rectangle([x + 6, 2, x + 10, 4], outline=(70, 40, 20)); d.rectangle([x + 1, 4, x + 15, 14], fill=(176, 112, 60), outline=(70, 40, 20))
    d.line([x + 1, 8, x + 15, 8], fill=(120, 70, 36)); d.rectangle([x + 3, 10, x + 6, 12], fill=(230, 80, 90)); d.rectangle([x + 10, 5, x + 13, 7], fill=(90, 170, 230)); d.point([(x + 4, 15), (x + 12, 15)], fill=(40, 30, 30))
    im.save(os.path.join(RAIZ, 'travesuras2.png'))

def poste():
    im = Image.new('RGBA', (12, 64)); d = ImageDraw.Draw(im)
    d.rectangle([5, 14, 6, 62], fill=(40, 60, 52)); d.rectangle([3, 60, 8, 63], fill=(40, 60, 52))
    d.rectangle([2, 4, 9, 12], fill=(255, 226, 140), outline=(30, 46, 40)); d.polygon([(1, 4), (10, 4), (6, 0), (5, 0)], fill=(30, 46, 40))
    hielo = (210, 236, 255)
    for y in range(18, 58, 7): d.rectangle([4, y, 7, y + 2], fill=hielo); d.point((7, y + 3), fill=(255, 255, 255))
    for x in (2, 4, 7, 9): d.line([x, 13, x, 13 + (x % 3) + 1], fill=hielo)
    d.rectangle([2, 61, 9, 63], fill=(240, 248, 255))
    im.save(os.path.join(RAIZ, 'poste.png'))

def muneco():
    W, H = 30, 40; im = Image.new('RGBA', (W * 4, H)); d = ImageDraw.Draw(im)
    NI, SO, LI = (246, 250, 255), (200, 216, 236), (80, 98, 130)
    def bolas(x, ach=1.0, baja=0):
        for (cy, r) in [(31, 8), (19, 6), (9, 5)]:
            cy2 = cy + baja * (1 if r < 8 else 0) * (2 if r == 5 else 1)
            d.ellipse([x + 15 - r * ach, cy2 - r, x + 15 + r * ach, cy2 + r], fill=NI, outline=LI)
            d.arc([x + 15 - r * ach + 1, cy2 - r + 1, x + 15 + r * ach - 1, cy2 + r - 1], 20, 120, fill=SO)
    # 0 quieto: ojos cerrados, nariz, bufanda, brazos
    x = 0; bolas(x); d.line([x + 9, 18, x + 3, 13], fill=(110, 70, 40)); d.line([x + 21, 18, x + 27, 13], fill=(110, 70, 40))
    d.line([x + 12, 8, x + 13, 8], fill=OSC); d.line([x + 17, 8, x + 18, 8], fill=OSC); d.line([x + 15, 10, x + 18, 10], fill=(240, 130, 40))
    d.rectangle([x + 10, 13, x + 20, 14], fill=(200, 50, 60)); d.rectangle([x + 18, 14, x + 19, 18], fill=(200, 50, 60))
    for yy in (17, 21, 30): d.point((x + 15, yy), fill=OSC)
    # 1 vivo con sombrero, ojos abiertos, sonrisa y brazos arriba
    x = W; bolas(x); d.line([x + 9, 18, x + 2, 10], fill=(110, 70, 40)); d.line([x + 21, 18, x + 28, 10], fill=(110, 70, 40))
    d.rectangle([x + 12, 7, x + 13, 8], fill=OSC); d.rectangle([x + 17, 7, x + 18, 8], fill=OSC); d.point([(x + 12, 7), (x + 17, 7)], fill='white')
    d.line([x + 15, 10, x + 19, 9], fill=(240, 130, 40)); d.line([x + 13, 12, x + 17, 12], fill=OSC)
    d.rectangle([x + 10, 13, x + 20, 14], fill=(200, 50, 60)); d.rectangle([x + 18, 14, x + 19, 18], fill=(200, 50, 60))
    d.rectangle([x + 11, 0, x + 19, 4], fill=(36, 32, 40)); d.rectangle([x + 9, 4, x + 21, 5], fill=(36, 32, 40)); d.rectangle([x + 11, 3, x + 19, 3], fill=(200, 40, 50))
    for yy in (17, 21, 30): d.point((x + 15, yy), fill=OSC)
    # 2 derritiéndose: más ancho y bajo, ojos tristes, gotas, sombrero chueco
    x = W * 2
    d.ellipse([x + 3, 27, x + 27, 39], fill=NI, outline=LI); d.ellipse([x + 7, 18, x + 23, 31], fill=NI, outline=LI); d.ellipse([x + 9, 11, x + 21, 22], fill=NI, outline=LI)
    d.line([x + 12, 16, x + 13, 15], fill=OSC); d.line([x + 18, 15, x + 19, 16], fill=OSC); d.line([x + 15, 18, x + 18, 19], fill=(240, 130, 40)); d.arc([x + 12, 19, x + 18, 23], 200, 340, fill=OSC)
    d.rectangle([x + 13, 4, x + 20, 9], fill=(36, 32, 40)); d.rectangle([x + 11, 10, x + 22, 11], fill=(36, 32, 40)); d.rectangle([x + 13, 8, x + 20, 8], fill=(200, 40, 50))
    for (a, b) in [(x + 6, 24), (x + 24, 26), (x + 4, 33)]: d.line([a, b, a, b + 3], fill=(150, 200, 250))
    d.rectangle([x + 10, 21, x + 20, 22], fill=(200, 50, 60))
    # 3 charquito con sombrero, zanahoria, carbones y bufanda
    x = W * 3
    d.ellipse([x + 1, 32, x + 29, 39], fill=(214, 234, 252), outline=(120, 160, 210)); d.ellipse([x + 5, 33, x + 18, 37], fill=(240, 248, 255))
    d.rectangle([x + 16, 27, x + 23, 33], fill=(36, 32, 40)); d.rectangle([x + 14, 33, x + 25, 34], fill=(36, 32, 40)); d.rectangle([x + 16, 31, x + 23, 31], fill=(200, 40, 50))
    d.line([x + 6, 36, x + 10, 35], fill=(240, 130, 40)); d.point([(x + 12, 36), (x + 14, 37), (x + 9, 37)], fill=OSC); d.line([x + 3, 35, x + 7, 38], fill=(200, 50, 60))
    im.save(os.path.join(RAIZ, 'muneco.png'))

if __name__ == '__main__':
    cosas(); poste(); muneco()
