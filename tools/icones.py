"""Variantes de l'icône de l'application (dessinées pour l'app, à partir de icons/logo.svg) :
classique, sombre, verre, verre teinté. Écrit icons/alt/<nom>.svg ; les PNG (1024 pour les stores, 180 pour l'aperçu)
sont faits par tools/icones-png.js (rendu par le navigateur).
Usage : python3 tools/icones.py"""
import os
OUT = os.path.join(os.path.dirname(__file__), '..', 'icons', 'alt')

# le missel ouvert : couverture, deux pages, lignes de texte, croix, signet doré
def book(cover1, cover2, page, lines, cross, ribbon, page_op=1, extra=''):
    return f'''
  <defs><linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{cover1}"/><stop offset="1" stop-color="{cover2}"/></linearGradient></defs>
  <path d="M86 150c60-26 120-26 170 8 50-34 110-34 170-8v250c-60-24-120-24-170 8-50-32-110-32-170-8z" fill="url(#cv)"/>
  <path d="M104 156c50-18 104-16 144 12v226c-40-24-94-26-144-12z" fill="{page}" fill-opacity="{page_op}"/>
  <path d="M264 168c40-28 94-30 144-12v226c-50-14-104-12-144 12z" fill="{page}" fill-opacity="{page_op}"/>
  <g stroke="{lines}" stroke-width="5" stroke-linecap="round"><path d="M128 210h96M128 238h96M128 266h80M128 294h96M128 322h70M128 350h90"/></g>
  <path d="M336 196v116M306 228h60" stroke="{cross}" stroke-width="16" stroke-linecap="round"/>
  <g stroke="{lines}" stroke-width="5" stroke-linecap="round"><path d="M296 338h80M300 364h70"/></g>
  <path d="M248 160v300l14-22 14 22V160" fill="{ribbon}"/>{extra}'''

VARIANTS = {
    # l'icône actuelle
    'classique': ('<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f1e3"/><stop offset="1" stop-color="#e9dcc0"/></linearGradient></defs><rect width="512" height="512" fill="url(#bg)"/>',
                  book('#8e1b1b', '#5e0f12', '#fffaf0', '#b9ab95', '#8e1b1b', '#d4a640')),
    # pour l'écran d'accueil en mode sombre
    'sombre': ('<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26211b"/><stop offset="1" stop-color="#110f0c"/></linearGradient></defs><rect width="512" height="512" fill="url(#bg)"/>',
               book('#b42a2a', '#7a1518', '#ece3d0', '#8f8472', '#b42a2a', '#e2b54e')),
    # verre : missel translucide sur un fond de lumière (comme à travers un vitrail)
    'verre': ('<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dfe9f5"/><stop offset=".55" stop-color="#c9c3e6"/><stop offset="1" stop-color="#e8cfe0"/></linearGradient>'
              '<radialGradient id="hl" cx=".3" cy=".15" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>'
              '<rect width="512" height="512" fill="url(#bg)"/><rect width="512" height="512" fill="url(#hl)"/>',
              book('#ffffff', '#e9e6f6', '#ffffff', '#9d97bd', '#6b4fa3', '#d9b45a', page_op=.62,
                   extra='<path d="M86 150c60-26 120-26 170 8 50-34 110-34 170-8" fill="none" stroke="#fff" stroke-width="6" stroke-opacity=".9" stroke-linecap="round"/>')
              .replace('fill="url(#cv)"', 'fill="url(#cv)" fill-opacity=".55" stroke="#ffffff" stroke-opacity=".85" stroke-width="5"')),
    # verre teinté : une seule teinte (or) sur fond sombre, comme les icônes teintées de l'iPhone
    'teinte': ('<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1a17"/><stop offset="1" stop-color="#0a0908"/></linearGradient></defs><rect width="512" height="512" fill="url(#bg)"/>',
               book('#c9a24a', '#8f7130', '#e8d6a6', '#8f7a46', '#1c1a17', '#f0d58c', page_op=.9)
               .replace('fill="url(#cv)"', 'fill="url(#cv)" fill-opacity=".75"')),
}
# même missel (couleurs d'origine) sur des fonds de couleur, au choix de l'utilisateur
def fond(c1, c2):
    return f'<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs><rect width="512" height="512" fill="url(#bg)"/>'
CLASSIC_BOOK = book('#8e1b1b', '#5e0f12', '#fffaf0', '#b9ab95', '#8e1b1b', '#d4a640')
GOLD_BOOK = book('#8e1b1b', '#5e0f12', '#fffaf0', '#b9ab95', '#8e1b1b', '#f0d58c')
for k, c1, c2, bk in [('vert', '#5f9e6e', '#2f6b45', GOLD_BOOK), ('jaune', '#f6d77a', '#e3b23c', CLASSIC_BOOK), ('rose', '#f2b8c6', '#d9839b', CLASSIC_BOOK),
                      ('violet', '#9b7fc9', '#5d3f8f', GOLD_BOOK), ('bleu', '#7fa8d9', '#3d6aa8', GOLD_BOOK), ('rouge', '#c9503f', '#8e2a22', book('#f4ead4', '#d9c9a6', '#fffaf0', '#b9ab95', '#8e1b1b', '#d4a640'))]:
    VARIANTS[k] = (fond(c1, c2), bk)
NAMES = {'classique': 'Classique', 'sombre': 'Sombre', 'verre': 'Verre', 'teinte': 'Verre teinté', 'vert': 'Vert', 'jaune': 'Jaune', 'rose': 'Rose', 'violet': 'Violet', 'bleu': 'Bleu', 'rouge': 'Rouge'}

os.makedirs(OUT, exist_ok=True)
for k, (bg, fg) in VARIANTS.items():
    open(os.path.join(OUT, k + '.svg'), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{bg}{fg}\n</svg>\n')
    print(k)
