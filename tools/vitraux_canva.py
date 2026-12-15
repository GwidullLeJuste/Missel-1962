#!/usr/bin/env python3
"""Range un vitrail fait avec Canva dans l'appli (voir tools/VITRAUX-CANVA.md).

Usage :
  python3 tools/vitraux_canva.py CLE SOURCE [CLE SOURCE ...]

CLE    : nom de l'image, ex. glorieux-1, douloureux-2, station-7.
SOURCE : fichier JPG/PNG téléchargé, ou adresse https (lien d'export Canva,
         export-download.canva.com), téléchargée automatiquement.

Pour chaque image : téléchargement si besoin, recadrage 3:4, réduction en
600 x 796 JPEG qualité 80 dans icons/myst/CLE.jpg, ajout de CLE à MYST_JPG
(en tête d'app.js), suppression de icons/myst/CLE.svg.
Ensuite : NEWS, CLAUDE.md, python3 tools/build_standalone.py src-page.html.
"""
import io, os, re, sys, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'icons', 'myst')
W, H = 600, 796
CLE = re.compile(r'^(joyeux|lumineux|douloureux|glorieux)-[1-5]$|^station-([1-9]|1[0-4])$')


def lire(src):
    if src.startswith('https://'):
        with urllib.request.urlopen(src, timeout=60) as r:
            return Image.open(io.BytesIO(r.read()))
    return Image.open(src)


def ranger(cle, src):
    if not CLE.match(cle):
        sys.exit('Clé inconnue : ' + cle)
    im = lire(src).convert('RGB')
    w, h = im.size
    # recadrer au format 600:796 (centre), puis réduire
    if w * H > h * W:
        nw = h * W // H
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = w * H // W
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im = im.resize((W, H), Image.LANCZOS)
    im.save(os.path.join(OUT, cle + '.jpg'), 'JPEG', quality=80, optimize=True)
    svg = os.path.join(OUT, cle + '.svg')
    if os.path.exists(svg):
        os.remove(svg)
    app = os.path.join(ROOT, 'app.js')
    s = open(app, encoding='utf-8').read()
    m = re.search(r"const MYST_JPG = new Set\(\[(.*?)\]\);", s)
    cles = re.findall(r"'([^']+)'", m.group(1))
    if cle not in cles:
        cles.append(cle)
        s = s[:m.start(1)] + ', '.join("'%s'" % k for k in cles) + s[m.end(1):]
        open(app, 'w', encoding='utf-8').write(s)
    print('fait :', cle)


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or len(a) % 2:
        sys.exit(__doc__)
    for i in range(0, len(a), 2):
        ranger(a[i], a[i + 1])
