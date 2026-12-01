"""Assemble les captures de tools/captures-formats.js en planches (une par version), pour les montrer à Ludwig.
Usage : python3 tools/planche.py <dossier des captures> [dossier de sortie]"""
import sys, glob, os
from PIL import Image, ImageDraw
src = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else src
ORDER = ['telephone-portrait', 'telephone-paysage', 'tablette-portrait', 'tablette-paysage', 'clapet-petit-ecran', 'clapet-ouvert', 'clapet-mi-plie',
         'fold-petit-ecran', 'fold-ouvert', 'fold-livre', 'fold-mi-plie', 'passeport-petit-ecran', 'passeport-ouvert', 'passeport-livre', 'passeport-mi-plie', 'passeport-tente']
versions = sorted({os.path.basename(f).split('-', 0)[0] and '-'.join(os.path.basename(f)[:-4].split('-')[-2:]) for f in glob.glob(os.path.join(src, '*.png'))})
H = 520
for v in versions:
    tiles = []
    for name in ORDER:
        f = os.path.join(src, f'{name}-{v}.png')
        if not os.path.exists(f): continue
        im = Image.open(f).convert('RGB'); im = im.resize((max(1, im.size[0] * H // im.size[1]), H))
        t = Image.new('RGB', (im.size[0], H + 30), 'white'); t.paste(im, (0, 30)); ImageDraw.Draw(t).text((6, 8), name, fill='black'); tiles.append(t)
    if not tiles: continue
    rows, row, w = [], [], 0
    for t in tiles:
        if w + t.size[0] > 2600 and row: rows.append(row); row, w = [], 0
        row.append(t); w += t.size[0] + 12
    rows.append(row)
    W = max(sum(t.size[0] + 12 for t in r) for r in rows); o = Image.new('RGB', (W, len(rows) * (H + 42)), 'white')
    for i, r in enumerate(rows):
        x = 0
        for t in r: o.paste(t, (x, i * (H + 42))); x += t.size[0] + 12
    o.save(os.path.join(out, f'planche-{v}.png')); print(os.path.join(out, f'planche-{v}.png'))
