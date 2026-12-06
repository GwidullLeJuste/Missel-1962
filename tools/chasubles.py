# Fonds de carte « chasuble » (dessinés pour l'appli) : python3 tools/chasubles.py depuis la racine ; écrit icons/chas/<couleur>.svg (style A) et a-/b- aperçus dans le dossier courant
# fonds de carte « chasuble » : dessinés ici, originaux (pas d'image extérieure)
C = {
 'blanc':  dict(base='#f3ede0', d1='#e6dcc6', d2='#fbf7ee', g1='#e9cf86', g2='#b8903c', g3='#8a6a26'),
 'rouge':  dict(base='#9a1c24', d1='#7f141b', d2='#b02a32', g1='#f0d58a', g2='#c79a3e', g3='#8a6526'),
 'vert':   dict(base='#1f5a3b', d1='#174a30', d2='#2b6c49', g1='#f0d58a', g2='#c79a3e', g3='#8a6526'),
 'violet': dict(base='#4a2a6a', d1='#3a1f55', d2='#5b3880', g1='#f0d58a', g2='#c79a3e', g3='#8a6526'),
 'rose':   dict(base='#d58fa4', d1='#c47a91', d2='#e3a6b8', g1='#f3dc9a', g2='#c9a04a', g3='#8f6c2c'),
 'or':     dict(base='#d6b45a', d1='#c19c44', d2='#e6cb7e', g1='#fff1c4', g2='#e0bd62', g3='#9a7428'),
 'noir':   dict(base='#1c1b1e', d1='#121114', d2='#2b2a2f', g1='#e8eaee', g2='#a9adb5', g3='#6c7078'),
}
W, H = 200, 360
def damask(c, pid):
    # motif damassé : losanges en ogive et fleur de grenade stylisée, ton sur ton
    return f'''<pattern id="{pid}" width="40" height="56" patternUnits="userSpaceOnUse">
  <rect width="40" height="56" fill="{c['base']}"/>
  <path d="M20 0 C30 10 30 18 20 28 C10 18 10 10 20 0Z M0 28 C10 38 10 46 0 56 M40 28 C30 38 30 46 40 56" fill="none" stroke="{c['d1']}" stroke-width="1.6"/>
  <path d="M20 34 c-5 4 -6 9 -3 13 c1 -3 2 -4 3 -4 c1 0 2 1 3 4 c3 -4 2 -9 -3 -13z" fill="{c['d1']}"/>
  <path d="M20 31 c0 3 0 3 0 3 M17 33 c-3 -1 -4 -3 -4 -5 M23 33 c3 -1 4 -3 4 -5" stroke="{c['d1']}" stroke-width="1.1" fill="none"/>
  <circle cx="20" cy="14" r="2.2" fill="{c['d2']}"/><path d="M20 8 v12 M14 14 h12" stroke="{c['d2']}" stroke-width=".8"/>
  <circle cx="0" cy="0" r="1.4" fill="{c['d2']}"/><circle cx="40" cy="0" r="1.4" fill="{c['d2']}"/><circle cx="0" cy="56" r="1.4" fill="{c['d2']}"/><circle cx="40" cy="56" r="1.4" fill="{c['d2']}"/>
</pattern>'''
def gold(c, gid):
    return f'''<linearGradient id="{gid}" x1="0" x2="1"><stop offset="0" stop-color="{c['g3']}"/><stop offset=".25" stop-color="{c['g1']}"/><stop offset=".5" stop-color="{c['g2']}"/><stop offset=".75" stop-color="{c['g1']}"/><stop offset="1" stop-color="{c['g3']}"/></linearGradient>'''
def galloon(x0, y0, x1, y1, c):
    # galon : deux filets et une ligne de petits points
    return f'<line x1="{x0}" y1="{y0}" x2="{x1}" y2="{y1}" stroke="{c["g2"]}" stroke-width="3"/><line x1="{x0}" y1="{y0}" x2="{x1}" y2="{y1}" stroke="{c["g1"]}" stroke-width="1" stroke-dasharray="1.5 2.5"/>'
def cross(cx, cy, s, c, gid):
    # croix tréflée (bout de chaque bras en trois lobes), brodée en or
    a = s
    lobes = ''.join(f'<circle cx="{x}" cy="{y}" r="{a*0.16}" fill="url(#{gid})" stroke="{c["g3"]}" stroke-width=".5"/>' for x, y in [
        (cx, cy - a*1.25), (cx - a*0.17, cy - a*1.1), (cx + a*0.17, cy - a*1.1),
        (cx, cy + a*1.9), (cx - a*0.17, cy + a*1.75), (cx + a*0.17, cy + a*1.75),
        (cx - a*0.95, cy), (cx - a*0.8, cy - a*0.17), (cx - a*0.8, cy + a*0.17),
        (cx + a*0.95, cy), (cx + a*0.8, cy - a*0.17), (cx + a*0.8, cy + a*0.17)])
    return (f'<rect x="{cx-a*0.12}" y="{cy-a*1.15}" width="{a*0.24}" height="{a*2.95}" fill="url(#{gid})" stroke="{c["g3"]}" stroke-width=".6"/>'
            f'<rect x="{cx-a*0.85}" y="{cy-a*0.12}" width="{a*1.7}" height="{a*0.24}" fill="url(#{gid})" stroke="{c["g3"]}" stroke-width=".6"/>' + lobes +
            f'<circle cx="{cx}" cy="{cy}" r="{a*0.2}" fill="{c["g1"]}" stroke="{c["g3"]}" stroke-width=".6"/>')
def style_a(k, c):
    # A « Damas et colonne » : tissu damassé, colonne d'orfroi au milieu avec croix brodée, galon tout autour
    p, g = 'p' + k, 'g' + k
    bw = 44; x0 = (W - bw) / 2
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice"><defs>{damask(c,p)}{gold(c,g)}
<radialGradient id="v{k}" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs>
<rect width="{W}" height="{H}" fill="url(#{p})"/>
<rect x="{x0}" y="0" width="{bw}" height="{H}" fill="{c['d1']}" opacity=".55"/>
{galloon(x0, 0, x0, H, c)}{galloon(x0+bw, 0, x0+bw, H, c)}
{''.join(f'<path d="M{W/2} {y} l7 7 l-7 7 l-7 -7z" fill="none" stroke="{c["g2"]}" stroke-width="1"/>' for y in range(150, H, 28))}
{cross(W/2, 70, 30, c, g)}
<rect x="3" y="3" width="{W-6}" height="{H-6}" rx="10" fill="none" stroke="{c['g2']}" stroke-width="2.4"/><rect x="7" y="7" width="{W-14}" height="{H-14}" rx="8" fill="none" stroke="{c['g1']}" stroke-width=".8" stroke-dasharray="1.5 2.5"/>
<rect width="{W}" height="{H}" fill="url(#v{k})"/></svg>'''
def style_b(k, c):
    # B « Chasuble romaine » : le dos d'une chasuble (forme en violon) avec la grande croix latine d'orfroi, sur fond de soie unie
    p, g = 'p' + k, 'g' + k
    sil = 'M40 8 Q100 -4 160 8 Q168 70 150 120 Q140 150 152 200 Q172 280 160 352 Q100 362 40 352 Q28 280 48 200 Q60 150 50 120 Q32 70 40 8Z'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice"><defs>{damask(c,p)}{gold(c,g)}
<clipPath id="c{k}"><path d="{sil}"/></clipPath><linearGradient id="s{k}" x1="0" x2="1"><stop offset="0" stop-color="{c['d1']}"/><stop offset=".5" stop-color="{c['base']}"/><stop offset="1" stop-color="{c['d1']}"/></linearGradient></defs>
<rect width="{W}" height="{H}" fill="url(#s{k})"/>
<rect width="{W}" height="{H}" fill="{c['d2']}" opacity=".25"/>
<g clip-path="url(#c{k})"><rect width="{W}" height="{H}" fill="url(#{p})"/>
<rect x="{W/2-15}" y="0" width="30" height="{H}" fill="url(#{g})" opacity=".95"/><rect x="40" y="96" width="120" height="26" fill="url(#{g})" opacity=".95"/>
{galloon(W/2-15,0,W/2-15,H,c)}{galloon(W/2+15,0,W/2+15,H,c)}
{''.join(f'<path d="M{W/2} {y} l6 6 l-6 6 l-6 -6z" fill="{c["g3"]}" opacity=".55"/>' for y in range(140, H, 24))}
{''.join(f'<path d="M{x} {109} l5 -5 l5 5 l-5 5z" fill="{c["g3"]}" opacity=".55"/>' for x in range(48, 160, 16) if abs(x+5-W/2) > 14)}
<circle cx="{W/2}" cy="109" r="11" fill="{c['g1']}" stroke="{c['g3']}" stroke-width="1"/><path d="M{W/2} 101 v16 M{W/2-8} 109 h16" stroke="{c['g3']}" stroke-width="2.2"/></g>
<path d="{sil}" fill="none" stroke="{c['g2']}" stroke-width="3"/><path d="{sil}" fill="none" stroke="{c['g1']}" stroke-width="1" stroke-dasharray="1.5 2.5"/></svg>'''
for k, c in C.items():
    open(f'a-{k}.svg', 'w').write(style_a(k, c)); open(f'b-{k}.svg', 'w').write(style_b(k, c))
    open(f'icons/chas/{k}.svg', 'w').write(style_a(k, c))
print('ok')
