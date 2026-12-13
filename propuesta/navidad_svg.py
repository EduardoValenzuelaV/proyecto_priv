"""Arte navideño en SVG (pino, corona, guirnalda, acebo, naranja seca, canela, esferas y el diorama del calendario).
Uso: python propuesta/navidad_svg.py  → escribe assets/navidad/*.svg"""
import math, random, urllib.parse as u
def uri(s): return 'url("data:image/svg+xml,'+u.quote(s,safe=" =:/,'.-()")+'")'
VERDES=['#173f2a','#215537','#2c6b45','#3b8556','#56a06c']
def rama_defs(id='r', L=120, seed=3, denso=1.0):
  """una rama de pino horizontal desde (0,0) hacia la derecha, en capas de agujas"""
  random.seed(seed); capas={c:[] for c in VERDES}
  def agujas(x0,y0,ang,largo,n,lmin,lmax):
    for i in range(n):
      t=i/(n-1); x=x0+math.cos(ang)*largo*t; y=y0+math.sin(ang)*largo*t
      esc=1-0.55*t
      for lado in (-1,1):
        for k in range(2):
          a=ang+lado*math.radians(random.uniform(38,62))+math.radians(random.uniform(-6,6))
          l=random.uniform(lmin,lmax)*esc*(1 if k==0 else .8)
          col=random.choices(VERDES,weights=[1,2,3,2,1 if k==1 else .4])[0]
          capas[col].append(f"M{x:.1f} {y:.1f}l{math.cos(a)*l:.1f} {math.sin(a)*l:.1f}")
  agujas(0,0,0,L,int(34*denso),9,15)
  for j,(t,lado) in enumerate([(.25,-1),(.42,1),(.6,-1),(.75,1)]):
    agujas(L*t,0,lado*math.radians(32),L*.42,int(14*denso),7,11)
  tallo=f"<path d='M0 0 L{L} 0' stroke='#5a3a22' stroke-width='2.2'/>"+''.join(f"<path d='M{L*t:.0f} 0 l{L*.4*math.cos(math.radians(32)):.0f} {lado*L*.4*math.sin(math.radians(32)):.0f}' stroke='#5a3a22' stroke-width='1.3'/>" for t,lado in [(.25,-1),(.42,1),(.6,-1),(.75,1)])
  cuerpo=''.join(f"<path d='{''.join(v)}' stroke='{c}' stroke-width='{2.1 if c in VERDES[:2] else 1.7}' stroke-linecap='round' fill='none'/>" for c,v in capas.items())
  return f"<g id='{id}'>{tallo}{cuerpo}</g>"
def bayas(x,y,s=1):
  return (f"<g transform='translate({x} {y}) scale({s})'><circle cx='-3' cy='0' r='3.4' fill='#c41f31'/><circle cx='3' cy='-1' r='3.4' fill='#e0343f'/><circle cx='0' cy='4' r='3.4' fill='#b51a2b'/>"
    "<circle cx='-4' cy='-1.2' r='1' fill='#fff' opacity='.75'/><circle cx='2' cy='-2.2' r='1' fill='#fff' opacity='.75'/><circle cx='-1' cy='2.8' r='1' fill='#fff' opacity='.6'/></g>")
def hoja_acebo(x,y,rot,s=1,c='#2f7a49'):
  return (f"<path transform='translate({x} {y}) rotate({rot}) scale({s})' d='M0 0 C3-4 6-3 8-6 C9-3 12-3 14-5 C14-2 17-1 19-2 C17 1 18 3 20 5 C16 5 14 6 13 9 C11 7 8 7 6 9 C6 6 3 5 0 0Z' fill='{c}' stroke='#174a2c' stroke-width='.8'/>"
    f"<path transform='translate({x} {y}) rotate({rot}) scale({s})' d='M1 0.5 L18 2' stroke='#8cc49a' stroke-width='.7' opacity='.8'/>")
def esfera(id,c1,c2):
  return (f"<radialGradient id='{id}' cx='.35' cy='.3' r='.75'><stop offset='0' stop-color='#fff' stop-opacity='.95'/><stop offset='.12' stop-color='{c1}'/><stop offset='.7' stop-color='{c2}'/><stop offset='1' stop-color='#3a0a10'/></radialGradient>")
def bola(x,y,r,grad):
  return (f"<g><rect x='{x-r*.3}' y='{y-r-r*.32}' width='{r*.6}' height='{r*.38}' rx='1' fill='#d6ac55' stroke='#8a6a2c' stroke-width='.6'/>"
    f"<circle cx='{x}' cy='{y}' r='{r}' fill='url(#{grad})'/><path d='M{x-r*.75} {y+r*.1} Q{x} {y+r*.45} {x+r*.75} {y+r*.1}' stroke='#f3cf6e' stroke-width='{r*.12}' fill='none' opacity='.8'/></g>")
arte={}
# corona navideña
defs="<defs>"+rama_defs('r',70,5,.9)+esfera('er','#e0485a','#a01828')+esfera('eo','#ffe39a','#b8862f')+"</defs>"
uses=[]
random.seed(9)
for k in range(22):
  a=360*k/22+random.uniform(-4,4); uses.append(f"<use href='#r' transform='translate(100 100) rotate({a:.0f}) translate(0 -66) rotate({-30+random.uniform(-8,8):.0f}) scale({random.uniform(.5,.62):.2f})'/>")
for k in range(9):
  a=math.radians(360*k/9+20); x=100+68*math.cos(a); y=100+68*math.sin(a)
  if 60<math.degrees(a)%360<120: continue
  uses.append(bayas(x,y,.9) if k%2 else bola(x,y,7,'er' if k%3 else 'eo'))
lazo=("<g transform='translate(100 168)'><path d='M0 0 C-10-14 -34-16 -34-2 C-34 8 -14 8 0 0Z' fill='#c8343f' stroke='#8e1f30' stroke-width='1'/>"
  "<path d='M0 0 C10-14 34-16 34-2 C34 8 14 8 0 0Z' fill='#c8343f' stroke='#8e1f30' stroke-width='1'/>"
  "<path d='M-2 2 L-14 30 L-8 28 L-5 34 L3 4Z' fill='#b02a37'/><path d='M2 2 L14 30 L8 28 L5 34 L-3 4Z' fill='#a32435'/>"
  "<rect x='-6' y='-6' width='12' height='11' rx='4' fill='#e0485a' stroke='#8e1f30'/><path d='M-28-6 C-22-12 -12-10 -4-3' stroke='#fff' opacity='.4' fill='none'/></g>")
arte['corona']=f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 210'>{defs}{''.join(uses)}{lazo}</svg>"
# guirnalda horizontal (400x80)
defs="<defs>"+rama_defs('g',90,7,1)+esfera('er','#e0485a','#a01828')+esfera('eo','#ffe39a','#b8862f')+"</defs>"
uses=[]; random.seed(4)
for k in range(11):
  x=-30+k*42; uses.append(f"<use href='#g' transform='translate({x} {34+random.uniform(-5,5):.0f}) rotate({random.uniform(-14,14):.0f})'/>")
  uses.append(f"<use href='#g' transform='translate({x+20} {38}) rotate({180+random.uniform(-14,14):.0f}) scale(.8)'/>")
for k,x in enumerate([40,118,200,282,360]):
  uses.append(bola(x,52,8,'er' if k%2==0 else 'eo') if k!=2 else bayas(x,44,1.2))
arte['guirnalda']=f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 80'>{defs}{''.join(uses)}</svg>"
# rama de esquina (diagonal) con acebo
defs="<defs>"+rama_defs('c',110,11,1.1)+"</defs>"
arte['esquina']=(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160'>{defs}<g transform='translate(16 16) scale(.82)'><use href='#c' transform='translate(0 10) rotate(28)'/><use href='#c' transform='translate(4 4) rotate(58) scale(.85)'/><use href='#c' transform='translate(0 0) rotate(8) scale(.8)'/></g>"
  +hoja_acebo(30,42,20,1.6)+hoja_acebo(30,44,95,1.5,'#3a8c55')+bayas(32,44,1.1)+"</svg>")
# acebo suelto
arte['acebo']=("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 40'>"+hoja_acebo(30,22,-160,1.5)+hoja_acebo(30,22,-20,1.5,'#3a8c55')+bayas(30,20,1.1)+"</svg>")
# naranja seca y canela
arte['naranja']=("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'><circle cx='30' cy='30' r='27' fill='#e0782a'/><circle cx='30' cy='30' r='23' fill='#f6b04a'/>"
  +''.join(f"<path d='M30 30 L{30+21*math.cos(math.radians(a)):.1f} {30+21*math.sin(math.radians(a)):.1f} A21 21 0 0 1 {30+21*math.cos(math.radians(a+30)):.1f} {30+21*math.sin(math.radians(a+30)):.1f}Z' fill='#ffd27a' stroke='#f3a23c' stroke-width='1.6'/>" for a in range(0,360,36))
  +"<circle cx='30' cy='30' r='3' fill='#fff2c8'/></svg>")
arte['canela']=("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 90 40'><g transform='rotate(-12 45 20)'><rect x='6' y='10' width='78' height='9' rx='4.5' fill='#8a4a24'/><rect x='6' y='12' width='78' height='3' rx='1.5' fill='#b26a38'/>"
  "<rect x='10' y='21' width='74' height='9' rx='4.5' fill='#7a3f1d'/><rect x='10' y='23' width='74' height='3' rx='1.5' fill='#a45d30'/><rect x='34' y='8' width='8' height='24' rx='2' fill='#c8343f'/><rect x='34' y='8' width='8' height='24' rx='2' fill='none' stroke='#8e1f30'/></g></svg>")
arte['esfera-roja']=f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 46'><defs>{esfera('e','#e0485a','#a01828')}</defs>{bola(20,26,17,'e')}</svg>"
arte['esfera-oro']=f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 46'><defs>{esfera('e','#ffe39a','#b8862f')}</defs>{bola(20,26,17,'e')}</svg>"

# ---------- diorama del calendario: árboles recortados en madera, copos y nieve ----------
def pino_recortado(cx, base, h, w, relleno, borde):
  p=[(cx, base-h)]; n=4
  for k in range(1,n+1):
    y=base-h+h*k/n; ww=w*(.35+.65*k/n)/2
    p.append((cx+ww, y)); 
    if k<n: p.append((cx+ww*.45, y))
  izq=[(2*cx-x,y) for x,y in reversed(p[1:])]
  pts=p+izq
  d='M'+' L'.join(f"{x:.1f} {y:.1f}" for x,y in pts)+'Z'
  return f"<rect x='{cx-4}' y='{base-2}' width='8' height='12' fill='{borde}'/><path d='{d}' fill='{relleno}' stroke='{borde}' stroke-width='1.5' stroke-linejoin='round'/>"
def copo(x,y,r,c):
  L=''.join(f"M{x} {y}l{r*math.cos(math.radians(a)):.1f} {r*math.sin(math.radians(a)):.1f}" for a in range(0,360,60))
  R=''.join(f"M{x+r*.6*math.cos(math.radians(a)):.1f} {y+r*.6*math.sin(math.radians(a)):.1f}l{r*.3*math.cos(math.radians(a+40)):.1f} {r*.3*math.sin(math.radians(a+40)):.1f}M{x+r*.6*math.cos(math.radians(a)):.1f} {y+r*.6*math.sin(math.radians(a)):.1f}l{r*.3*math.cos(math.radians(a-40)):.1f} {r*.3*math.sin(math.radians(a-40)):.1f}" for a in range(0,360,60))
  return f"<path d='{L}{R}' stroke='{c}' stroke-width='1.6' stroke-linecap='round' fill='none'/>"
dio=["<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 220'>"]
dio.append(pino_recortado(34,196,150,62,'#e6caa0','#b98c5e')+pino_recortado(64,200,104,48,'#d6b383','#a87a4c'))
dio.append(pino_recortado(186,198,160,64,'#f7f2ea','#c9bfb2')+pino_recortado(158,202,92,44,'#e6caa0','#b98c5e'))
for x,y,r,c in [(70,30,8,'#c9a27a'),(110,18,6,'#d9c3a4'),(150,40,7,'#c9a27a'),(98,54,4,'#d9c3a4'),(26,22,5,'#d9c3a4'),(196,20,5,'#c9a27a')]: dio.append(copo(x,y,r,c))
dio.append("<g fill='#d9c3a4'>"+''.join(f"<circle cx='{x}' cy='{y}' r='{r}'/>" for x,y,r in [(46,60,2),(130,66,2.4),(176,80,1.8),(90,84,1.6),(14,100,1.8),(206,110,2)])+"</g>")
dio.append("<path d='M0 206 Q40 194 80 202 T160 200 T220 204 V220 H0Z' fill='#ffffff'/><path d='M0 206 Q40 194 80 202 T160 200 T220 204' fill='none' stroke='#dfe6ee' stroke-width='2'/>")
dio.append("</svg>")
arte['diorama']=''.join(dio)
# techo nevado del tallercito
arte['techito']=("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 46'><path d='M6 44 L100 6 L194 44Z' fill='#9a3328' stroke='#6e2219' stroke-width='2' stroke-linejoin='round'/>"
  "<path d='M14 41 L100 10 L186 41' fill='none' stroke='#b8473a' stroke-width='3' opacity='.7'/>"
  "<path d='M2 42 Q12 36 22 41 Q32 34 44 38 L100 3 L156 38 Q168 34 178 41 Q188 36 198 42 L196 46 L4 46Z' fill='#fff' opacity='0'/>"
  "<path d='M100 2 L30 32 Q36 40 46 34 Q54 42 62 33 Q70 40 78 30 L100 20 L122 30 Q130 40 138 33 Q146 42 154 34 Q164 40 170 32Z' fill='#ffffff' stroke='#dfe6ee' stroke-width='1'/>"
  "<rect x='138' y='4' width='16' height='22' fill='#b0654a' stroke='#6e2219'/><rect x='135' y='1' width='22' height='6' rx='2' fill='#fff'/></svg>")
import os
dest=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','navidad')
os.makedirs(dest,exist_ok=True)
for k,v in arte.items():
  open(os.path.join(dest,k+'.svg'),'w').write(v)
print('ok', {k:len(v)//1024 for k,v in arte.items()})
