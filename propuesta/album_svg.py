"""Encaje de papel (doily) para el álbum de «Nuestros momentos».
Uso: python propuesta/album_svg.py  ->  assets/album/encaje.svg"""
import math, os

DEST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'album')
os.makedirs(DEST, exist_ok=True)
f = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
n, R = 36, 100
s = ["<svg xmlns='http://www.w3.org/2000/svg' viewBox='-110 -110 220 220'><g fill='#fffaf2'>"]
s += [f"<circle cx='{f(R * math.cos(k / n * 2 * math.pi))}' cy='{f(R * math.sin(k / n * 2 * math.pi))}' r='9.5'/>" for k in range(n)]
s.append("<circle r='100'/></g><g fill='#f0e3cf'>")
s += [f"<circle cx='{f(94 * math.cos((k + .5) / n * 2 * math.pi))}' cy='{f(94 * math.sin((k + .5) / n * 2 * math.pi))}' r='3'/>" for k in range(n)]
for r in (80, 62, 44):
    m = round(r / 3.2)
    for k in range(m):
        a = k / m * 2 * math.pi; x, y = r * math.cos(a), r * math.sin(a)
        s.append(f"<ellipse cx='{f(x)}' cy='{f(y)}' rx='{f(r / 14)}' ry='{f(r / 22)}' transform='rotate({round(math.degrees(a))} {f(x)} {f(y)})'/>")
s.append("</g><g fill='none' stroke='#eadbc3' stroke-width='1'><circle r='88'/><circle r='70'/><circle r='52'/><circle r='30'/></g><g fill='#f0e3cf'>")
for k in range(12):
    a = k / 12 * 2 * math.pi
    p = lambda rr, d: f"{f(rr * math.cos(a + d))} {f(rr * math.sin(a + d))}"
    s.append(f"<path d='M0 0Q{p(18, .4)} {p(28, 0)}Q{p(18, -.4)} 0 0'/>")
s.append('</g></svg>')
open(os.path.join(DEST, 'encaje.svg'), 'w').write(''.join(s))
print('listo: assets/album/encaje.svg')
