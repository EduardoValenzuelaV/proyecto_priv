"""Versiones navideñas de las escenas pixel del museo para el Taller de Alejandro:
les agrega gorritos navideños, guirnaldas con luces que parpadean y un arbolito, en versión de verano
(en Chile la Navidad es en verano): estrellas y fuegos artificiales por la ventana, sol y mariposas.
Uso: python propuesta/escenas_navidad.py assets/pixel/taller   (genera escena-*.gif)
Las coordenadas están en la escala original de las escenas (256x144); los GIF del museo vienen al doble.
"""
import sys, os, math, random
from PIL import Image, ImageDraw

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/pixel/taller'
W, H = 256, 144
LUCES = [(255, 84, 84), (255, 214, 80), (100, 164, 255), (110, 224, 130), (255, 140, 210)]
OUTL = (40, 26, 32)

import navidad_verano as NV
gorro, guirnalda, arbolito = NV.gorro, NV.guirnalda, NV.arbolito

def ventana_noche(d, rect, f, sem, base):
    """Noche de verano por la ventana: estrellitas que titilan y fuegos artificiales chiquitos (Nochebuena)."""
    x0, y0, x1, y1 = rect
    oscuro = lambda x, y: sum(base.getpixel((x, y))) < 200
    rnd = random.Random(sem)
    for k in range(14):
        x, y, fase = rnd.randint(x0, x1), rnd.randint(y0, y1), rnd.randint(0, 7)
        if (f + fase) % 8 < 3 and oscuro(x, y): d.point((x, y), fill=(255, 250, 220))
    cols = [(255, 110, 130), (255, 214, 80), (120, 220, 150)]
    for k in range(2):
        e = (f + k * 12) % 24
        if e > 7: continue
        cx, cy = rnd.randint(x0 + 6, x1 - 6), rnd.randint(y0 + 5, y0 + (y1 - y0) // 2)
        r = min(5, 1 + e)
        col = cols[(k + f // 24) % 3] if e < 6 else (120, 110, 130)
        for j in range(8):
            ang = j * math.pi / 4
            x, y = int(cx + math.cos(ang) * r), int(cy + math.sin(ang) * r)
            if x0 <= x <= x1 and y0 <= y <= y1 and oscuro(x, y): d.point((x, y), fill=col)
        if e < 2 and oscuro(cx, cy): d.point((cx, cy), fill=(255, 255, 230))

def ventana_sol(im, base, rects, f):
    """Cambia la lluvia de las ventanas por un día de sol: cielo azul, edificios iluminados y un solcito."""
    px = im.load()
    gota = lambda c: c in ((240, 246, 252), (236, 244, 255)) or (205 <= c[0] <= 222 and 8 <= c[1] - c[0] <= 14 and c[2] > c[1])
    for (x0, y0, x1, y1) in rects:
        for y in range(y0, y1 + 1):
            t = (y - y0) / max(1, y1 - y0)
            cielo = (int(96 + 90 * t), int(170 + 50 * t), int(240 + 10 * t))
            for x in range(x0, x1 + 1):
                c = base.getpixel((x, y))
                if gota(c):   # gota de lluvia: se toma el color de al lado
                    for dx in (-1, -2, 1, 2, -3, 3):
                        v = base.getpixel((x + dx, y))
                        if not gota(v) and v != (232, 234, 236): c = v; break
                    else: px[x, y] = cielo; continue   # zona clara grande: es cielo, no una gota
                if c == (176, 186, 204): px[x, y] = (226, 206, 176)   # edificios con sol
                elif 160 <= c[0] <= 205 and c[1] - c[0] >= 13 and c[2] > c[1]: px[x, y] = cielo
                elif c != base.getpixel((x, y)): px[x, y] = c
    # solcito en la ventana redonda, sobre los edificios (solo encima del cielo)
    sx, sy = 39, 47
    for x in range(sx - 7, sx + 8):
        for y in range(sy - 7, sy + 8):
            c = px[x, y]
            if not (c[2] >= 240 and c[0] < 200): continue
            dist = math.hypot(x - sx, y - sy)
            ang = (math.degrees(math.atan2(y - sy, x - sx)) + f * 4) % 45
            if dist <= 2.5: px[x, y] = (255, 244, 170)
            elif dist <= 4: px[x, y] = (255, 218, 96)
            elif dist <= 6.5 and ang < 12: px[x, y] = (255, 226, 130)

def brillos_agua(d, base, f):
    """Brillitos del sol sobre la laguna."""
    rnd = random.Random(7)
    for k in range(40):
        x, y, fase = rnd.randint(0, W - 1), rnd.randint(54, 94), rnd.randint(0, 9)
        c = base.getpixel((x, y))
        if not (88 <= c[0] <= 125 and c[1] - c[0] > 38): continue
        e = (f + fase) % 10
        if e < 2: d.point((x, y), fill=(240, 255, 250))
        elif e < 4: d.line([x - 1, y, x + 1, y], fill=(214, 240, 232))

def mariposas(d, f, lista):
    for k, (x0, y0, ax, ay, col) in enumerate(lista):
        NV.mariposa(d, x0 + ax * math.sin(f / 9 + k * 2), y0 + ay * math.sin(f / 5 + k), f, col, k)

def rebote_lluvia(f):
    pose, sub = (f // 3) % 4, f % 3
    reb = [0, 2, 0, 2][pose]
    return reb if sub != 1 else reb // 2 + (1 if reb == 0 else 0)

ESCENAS = {
    'estudio': dict(fuente='estudio', extra=lambda d, f, N, b: (
        guirnalda(d, 0, 256, 2, 7, f), arbolito(d, 38, 127, 40, f),
        ventana_noche(d, (19, 17, 54, 65), f, 1, b),
        gorro(d, 99, 49), gorro(d, 140, 46, True))),
    'laguna': dict(fuente='laguna', extra=lambda d, f, N, b: (
        guirnalda(d, 68, 200, 40, 5, f, 8),
        brillos_agua(d, b, f),
        mariposas(d, f, ((40, 110, 14, 5, (255, 150, 200)), (210, 104, 16, 6, (255, 220, 90)), (176, 60, 12, 4, (150, 200, 255)))),
        gorro(d, 117, 89), gorro(d, 133, 91, True))),
    'lluvia': dict(fuente='lluvia', alargar=False, extra=lambda d, f, N, b: (
        gorro(d, 88 + 13, 74 - rebote_lluvia(f % 24) + 3), gorro(d, 116 + 11, 77 - rebote_lluvia(f % 24) + 3))),
    'dormir': dict(fuente='dormir', extra=lambda d, f, N, b: (
        guirnalda(d, 0, 256, 2, 7, f), arbolito(d, 38, 127, 40, f),
        ventana_noche(d, (19, 17, 54, 65), f, 3, b))),
    'cena': dict(fuente='cena', extra=lambda d, f, N, b: (
        guirnalda(d, 0, 105, 14, 5, f), guirnalda(d, 150, 256, 14, 5, f),
        arbolito(d, 236, 117, 44, f),
        ventana_sol(d._image, b, ((12, 20, 48, 74), (59, 28, 95, 74)), f),
        gorro(d, 94, 65), gorro(d, 163, 64, True))),
}

os.makedirs(OUT, exist_ok=True)
for nombre, e in ESCENAS.items():
    g = Image.open(f'{RAIZ}/assets/pixel/{e["fuente"]}.gif')
    n = g.n_frames
    dur = g.info.get('duration', 120)
    base = []
    for k in range(n):
        g.seek(k); base.append(g.convert('RGB').resize((W, H), Image.NEAREST))
    N = n if (n >= 48 or not e.get('alargar', True)) else n * math.ceil(48 / n)
    frames = []
    for f in range(N):
        im = base[f % n].copy(); d = ImageDraw.Draw(im)
        e['extra'](d, f, N, base[f % n])
        frames.append(im.resize((W * 2, H * 2), Image.NEAREST))
    frames[0].save(f'{OUT}/escena-{nombre}.gif', save_all=True, append_images=frames[1:], duration=dur, loop=0, optimize=True)
    print(nombre, n, '->', N, 'cuadros,', dur, 'ms')
