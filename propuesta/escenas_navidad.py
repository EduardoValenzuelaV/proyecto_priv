"""Versiones navideñas de las escenas pixel del museo para el Taller de Alejandro:
les agrega gorritos navideños, guirnaldas con luces que parpadean, un arbolito y nieve en las ventanas.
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

GORRO = [
    "..........ww.",
    "........RRww.",
    "......RRRRr..",
    "....RRRRRRr..",
    "...RRRRRRRRr.",
    "..RRRRRRRRRr.",
    ".wwwwwwwwwwwww",
    ".wwwwwwwwwwwww",
]
GPAL = {'R': (214, 44, 56), 'r': (160, 28, 40), 'w': (250, 250, 252)}

def pegar(d, filas, x0, y0, pal, borde=True):
    pts = set()
    for y, fila in enumerate(filas):
        for x, ch in enumerate(fila):
            if ch in pal: pts.add((x, y))
    if borde:
        for (x, y) in pts:
            for a, b in ((1, 0), (-1, 0), (0, -1), (0, 1)):
                if (x + a, y + b) not in pts and y + b < len(filas) - 0:
                    if not (b == 1 and y == len(filas) - 1): d.point((x0 + x + a, y0 + y + b), fill=OUTL)
    for (x, y) in pts:
        d.point((x0 + x, y0 + y), fill=pal[filas[y][x]])

def gorro(d, cx, abajo, espejo=False):
    filas = [f[::-1] for f in GORRO] if espejo else GORRO
    pegar(d, filas, cx - 7, abajo - len(GORRO) + 1, GPAL)

def guirnalda(d, x0, x1, y, caida, f, paso=9):
    n = int(x1 - x0)
    pts = [(x0 + i, y + caida * math.sin(math.pi * i / n)) for i in range(n + 1)]
    for (x, yy) in pts: d.point((x, yy), fill=(36, 92, 58))
    for k, i in enumerate(range(paso // 2, n, paso)):
        x, yy = pts[i]
        c = LUCES[(k + f // 3) % len(LUCES)] if (k + f // 4) % 3 else (90, 80, 70)
        d.rectangle([x, yy + 1, x + 1, yy + 3], fill=c)
        if c != (90, 80, 70): d.point((x - 1, yy + 2), fill=tuple(min(255, v // 2 + 120) for v in c))

def arbolito(d, cx, base, alto, f):
    d.rectangle([cx - 2, base - 5, cx + 2, base], fill=(110, 70, 42))
    d.rectangle([cx - 7, base - 3, cx + 7, base], fill=(176, 40, 58)); d.line([cx - 7, base - 3, cx + 7, base - 3], fill=(230, 200, 120))
    pisos = 3
    for k in range(pisos):
        ya = base - 5 - alto + k * alto // 4
        yb = base - 5 - (pisos - 1 - k) * alto // 5
        mw = 6 + k * 5
        d.polygon([(cx, ya), (cx + mw, yb), (cx - mw, yb)], fill=(36, 92, 62) if k % 2 else (47, 112, 78))
        d.polygon([(cx, ya), (cx + mw, yb), (cx + 2, yb)], fill=(30, 78, 52))
        d.line([cx - mw + 1, yb, cx + mw - 1, yb], fill=(236, 244, 255))
    top = base - 5 - alto
    d.polygon([(cx, top - 4), (cx + 1, top - 1), (cx + 4, top - 1), (cx + 2, top + 1), (cx + 3, top + 4), (cx, top + 2), (cx - 3, top + 4), (cx - 2, top + 1), (cx - 4, top - 1), (cx - 1, top - 1)], fill=(250, 208, 80))
    rnd = random.Random(cx)
    for k in range(10):
        t = rnd.random(); yy = top + 4 + t * (alto - 6); hw = 3 + t * (alto * .32)
        x = cx + rnd.uniform(-hw, hw)
        c = LUCES[(k + f // 3) % 5] if (k + f // 2) % 4 else (255, 250, 220)
        d.point((x, yy), fill=c)
    # regalitos
    for (dx, w, h, c, cint) in ((-12, 6, 5, (61, 114, 196), (250, 214, 90)), (8, 7, 6, (214, 52, 63), (255, 255, 255))):
        d.rectangle([cx + dx, base - h, cx + dx + w, base], fill=c); d.line([cx + dx + w // 2, base - h, cx + dx + w // 2, base], fill=cint)

def nieve(d, rect, n, f, total, semilla, base=None):
    x0, y0, x1, y1 = rect
    rnd = random.Random(semilla)
    alto = y1 - y0
    for _ in range(n):
        x, y, s = rnd.randint(x0, x1), rnd.randint(0, alto), rnd.choice((1, 1, 1, 2))
        vel = 2 if s == 1 else 3
        yy = y0 + (y + f * vel * alto // total) % alto
        xx = x + int(1.5 * math.sin((yy + x) / 7))
        if not x0 <= xx <= x1: continue
        if base is not None:
            c = base.getpixel((min(W - 1, max(0, xx)), yy))
            if c[0] + c[1] + c[2] > 640: continue   # no pintar sobre el marco blanco
        if s == 2: d.rectangle([xx, yy, xx + 1, yy + 1], fill=(255, 255, 255))
        else: d.point((xx, yy), fill=(255, 255, 255))

def rebote_lluvia(f):
    pose, sub = (f // 3) % 4, f % 3
    reb = [0, 2, 0, 2][pose]
    return reb if sub != 1 else reb // 2 + (1 if reb == 0 else 0)

ESCENAS = {
    'estudio': dict(fuente='estudio', extra=lambda d, f, N, b: (
        guirnalda(d, 0, 256, 2, 7, f), arbolito(d, 38, 127, 40, f),
        nieve(d, (19, 17, 54, 65), 26, f, N, 1, b),
        gorro(d, 99, 49), gorro(d, 140, 46, True))),
    'laguna': dict(fuente='laguna', extra=lambda d, f, N, b: (
        guirnalda(d, 68, 200, 40, 5, f, 8),
        nieve(d, (0, 0, 255, 143), 120, f, N, 2),
        gorro(d, 117, 89), gorro(d, 133, 91, True))),
    'lluvia': dict(fuente='lluvia', alargar=False, extra=lambda d, f, N, b: (
        gorro(d, 88 + 13, 74 - rebote_lluvia(f % 24) + 3), gorro(d, 116 + 11, 77 - rebote_lluvia(f % 24) + 3))),
    'dormir': dict(fuente='dormir', extra=lambda d, f, N, b: (
        guirnalda(d, 0, 256, 2, 7, f), arbolito(d, 38, 127, 40, f),
        nieve(d, (19, 17, 54, 65), 26, f, N, 3, b))),
    'cena': dict(fuente='cena', extra=lambda d, f, N, b: (
        guirnalda(d, 0, 105, 14, 5, f), guirnalda(d, 150, 256, 14, 5, f),
        arbolito(d, 236, 117, 44, f),
        nieve(d, (12, 26, 48, 74), 18, f, N, 4, b), nieve(d, (59, 30, 95, 74), 18, f, N, 5, b),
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
