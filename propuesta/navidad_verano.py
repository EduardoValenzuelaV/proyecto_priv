"""Piezas pixel para la Navidad chilena (en verano): gorritos, guirnaldas con luces, arbolito con regalos,
sol, mariposas y destellos. Las usan propuesta/taller.py y propuesta/escenas_navidad.py.
"""
import math, random

LUCES = [(255, 84, 84), (255, 214, 80), (100, 164, 255), (110, 224, 130), (255, 140, 210)]
OUTL = (40, 26, 32)
ORO = (250, 208, 80)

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
                if (x + a, y + b) not in pts and not (b == 1 and y == len(filas) - 1):
                    d.point((x0 + x + a, y0 + y + b), fill=OUTL)
    for (x, y) in pts:
        d.point((x0 + x, y0 + y), fill=pal[filas[y][x]])

def gorro(d, cx, abajo, espejo=False):
    filas = [f[::-1] for f in GORRO] if espejo else GORRO
    pegar(d, filas, cx - 7, abajo - len(GORRO) + 1, GPAL)

def guirnalda(d, x0, x1, y, caida, f, paso=9):
    """Guirnalda verde en festón con ampolletas de colores que parpadean (f = cuadro)."""
    n = int(x1 - x0)
    pts = [(x0 + i, y + caida * math.sin(math.pi * i / n)) for i in range(n + 1)]
    for (x, yy) in pts: d.point((x, yy), fill=(36, 92, 58))
    for k, i in enumerate(range(paso // 2, n, paso)):
        x, yy = pts[i]
        c = LUCES[(k + f // 3) % len(LUCES)] if (k + f // 4) % 3 else (90, 80, 70)
        d.rectangle([x, yy + 1, x + 1, yy + 3], fill=c)
        if c != (90, 80, 70): d.point((x - 1, yy + 2), fill=tuple(min(255, v // 2 + 120) for v in c))

def estrella(d, x, y, col=ORO):
    d.polygon([(x, y - 4), (x + 1, y - 1), (x + 4, y - 1), (x + 2, y + 1), (x + 3, y + 4), (x, y + 2), (x - 3, y + 4),
               (x - 2, y + 1), (x - 4, y - 1), (x - 1, y - 1)], fill=col)

def arbolito(d, cx, base, alto, f, regalos=True):
    """Pino de Navidad con lucecitas, cinta dorada, estrella y regalos (sin nieve)."""
    d.rectangle([cx - 2, base - 5, cx + 2, base], fill=(110, 70, 42))
    d.rectangle([cx - 7, base - 3, cx + 7, base], fill=(176, 40, 58)); d.line([cx - 7, base - 3, cx + 7, base - 3], fill=(230, 200, 120))
    pisos = 3
    for k in range(pisos):
        ya = base - 5 - alto + k * alto // 4
        yb = base - 5 - (pisos - 1 - k) * alto // 5
        mw = 6 + k * 5
        d.polygon([(cx, ya), (cx + mw, yb), (cx - mw, yb)], fill=(36, 92, 62) if k % 2 else (47, 112, 78))
        d.polygon([(cx, ya), (cx + mw, yb), (cx + 2, yb)], fill=(30, 78, 52))
        d.line([cx - mw + 2, yb - 1, cx + mw - 2, yb - 3], fill=(236, 196, 90))
    top = base - 5 - alto
    estrella(d, cx, top)
    rnd = random.Random(cx)
    for k in range(10):
        t = rnd.random(); yy = top + 4 + t * (alto - 6); hw = 3 + t * (alto * .32)
        x = cx + rnd.uniform(-hw, hw)
        c = LUCES[(k + f // 3) % 5] if (k + f // 2) % 4 else (255, 250, 220)
        d.point((x, yy), fill=c)
    if regalos:
        for (dx, w, h, c, cint) in ((-12, 6, 5, (61, 114, 196), (250, 214, 90)), (8, 7, 6, (214, 52, 63), (255, 255, 255))):
            d.rectangle([cx + dx, base - h, cx + dx + w, base], fill=c); d.line([cx + dx + w // 2, base - h, cx + dx + w // 2, base], fill=cint)

def sol(d, x, y, r=9, f=0):
    """Sol de verano con rayos que giran un poquito."""
    for k in range(12):
        a = k * math.pi / 6 + f * .05
        r0, r1 = r + 3, r + (7 if k % 2 else 5)
        d.line([x + math.cos(a) * r0, y + math.sin(a) * r0, x + math.cos(a) * r1, y + math.sin(a) * r1], fill=(255, 214, 90))
    d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 222, 96))
    d.ellipse([x - r + 2, y - r + 2, x + r - 3, y + r - 3], fill=(255, 238, 150))

def mariposa(d, x, y, f, col=(255, 150, 200), sem=0):
    """Mariposita que aletea (2 cuadros)."""
    x, y = int(x), int(y)
    abierta = (f + sem) % 4 < 2
    if abierta:
        d.point([(x - 2, y - 1), (x - 1, y - 1), (x - 2, y), (x + 1, y - 1), (x + 2, y - 1), (x + 2, y)], fill=col)
        d.point([(x - 1, y + 1), (x + 1, y + 1)], fill=tuple(max(0, v - 40) for v in col))
    else:
        d.point([(x - 1, y - 1), (x + 1, y - 1), (x - 1, y), (x + 1, y)], fill=col)
    d.point([(x, y - 1), (x, y), (x, y + 1)], fill=(60, 40, 40))

def destellos(d, rect, n, f, sem, col=(255, 255, 230)):
    """Estrellitas o brillos que titilan dentro de un rectángulo."""
    x0, y0, x1, y1 = rect
    rnd = random.Random(sem)
    for k in range(n):
        x, y, fase = rnd.randint(x0, x1), rnd.randint(y0, y1), rnd.randint(0, 7)
        e = (f + fase) % 8
        if e < 2: d.point((x, y), fill=col)
        elif e < 4: d.point([(x, y), (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], fill=col)

def fuego_artificial(d, x, y, r, col):
    for k in range(10):
        a = k * math.pi / 5
        for t in (.5, .8, 1):
            d.point((x + math.cos(a) * r * t, y + math.sin(a) * r * t), fill=col if t < 1 else (255, 255, 230))
    d.point((x, y), fill=(255, 255, 230))
