"""Logo et variantes de l'icône de l'application (dessinés pour l'app, libres de droits).
Logo « B » choisi par Ludwig le 14 déc. 2026 : missel fermé bordeaux, cadre et croix dorés,
signets aux couleurs liturgiques (vert, rouge, violet, or) qui dépassent en bas.
Écrit icons/logo.svg (= classique) et icons/alt/<nom>.svg ; les PNG sont faits par tools/icones-png.js.
Usage : python3 tools/icones.py && node tools/icones-png.js"""
import os
ROOT = os.path.join(os.path.dirname(__file__), '..')
OUT = os.path.join(ROOT, 'icons', 'alt')
GOLD = ('#f3d98a', '#d4a640', '#a87a22')
RIB = ('#2f6b3c', '#b3202c', '#5a2a7a', None)  # None = or

def book(cover1, cover2, pages='#fffaf0', edge='#d8c7a3', gold=GOLD, ribs=RIB, cross=None, cover_attr='', extra=''):
    g1, g2, g3 = gold
    rib = ''.join(f'<path d="M{x} 360v{h}l17-17 17 17V360z" fill="{c or "url(#gold)"}"/>'
                  for x, h, c in zip((186, 228, 270, 312), (100, 122, 92, 110), ribs))
    return (f'<defs><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{g1}"/><stop offset=".5" stop-color="{g2}"/><stop offset="1" stop-color="{g3}"/></linearGradient>'
            f'<linearGradient id="cov" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{cover1}"/><stop offset="1" stop-color="{cover2}"/></linearGradient></defs>'
            '<g transform="translate(256 272) scale(1.1) translate(-262 -272)">'
            f'<rect x="128" y="78" width="268" height="300" rx="16" fill="{pages}" stroke="{edge}" stroke-width="3"/>{rib}'
            f'<rect x="112" y="62" width="272" height="306" rx="18" fill="url(#cov)"{cover_attr}/>'
            f'<rect x="134" y="84" width="228" height="262" rx="8" fill="none" stroke="{cross or "url(#gold)"}" stroke-width="5"/>'
            f'<path d="M248 134v162M200 186h96" stroke="{cross or "url(#gold)"}" stroke-width="20" stroke-linecap="round"/>{extra}</g>')

def fond(c1, c2, extra=''):
    return f'<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>{extra}</defs><rect width="512" height="512" fill="url(#bg)"/>'

CLASSIC = book('#7e1822', '#4f0c15')
VARIANTS = {
    'classique': (fond('#f8f1e2', '#eadcbd'), CLASSIC),
    'sombre': (fond('#26211b', '#110f0c'), book('#a02430', '#6a121c', pages='#e6dcc6', edge='#8f8472')),
    'verre': (fond('#dfe9f5', '#e8cfe0', '<radialGradient id="hl" cx=".3" cy=".15" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient>') + '<rect width="512" height="512" fill="url(#hl)"/>',
              book('#ffffff', '#e9e6f6', pages='#ffffff', edge='#c9c3e6', cross='#6b4fa3', cover_attr=' fill-opacity=".6" stroke="#ffffff" stroke-opacity=".9" stroke-width="5"')),
    'teinte': (fond('#1c1a17', '#0a0908'), book('#c9a24a', '#8f7130', pages='#e8d6a6', edge='#8f7a46', gold=('#3a3020', '#2a2418', '#1c1a17'),
               ribs=('#b08a3e', '#e0c27a', '#8f7130', '#f0d58c'), cover_attr=' fill-opacity=".85"')),
}
for k, c1, c2, bk in [('vert', '#5f9e6e', '#2f6b45', CLASSIC), ('jaune', '#f6d77a', '#e3b23c', CLASSIC), ('rose', '#f2b8c6', '#d9839b', CLASSIC),
                      ('violet', '#9b7fc9', '#5d3f8f', CLASSIC), ('bleu', '#7fa8d9', '#3d6aa8', CLASSIC),
                      ('rouge', '#c9503f', '#8e2a22', book('#f4ead4', '#d9c9a6', cross='#8e1b1b'))]:
    VARIANTS[k] = (fond(c1, c2), bk)

def svg(bg, fg): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{bg}{fg}</svg>\n'
os.makedirs(OUT, exist_ok=True)
for k, (bg, fg) in VARIANTS.items():
    open(os.path.join(OUT, k + '.svg'), 'w').write(svg(bg, fg)); print(k)
open(os.path.join(ROOT, 'icons', 'logo.svg'), 'w').write(svg(*VARIANTS['classique']))
# zone sûre Android (maskable) : dessin réduit à 76 %
bg, fg = VARIANTS['classique']
open(os.path.join(ROOT, 'tools', 'maskable.svg'), 'w').write(svg(bg, f'<g transform="translate(256 256) scale(.76) translate(-256 -256)">{fg}</g>'))
