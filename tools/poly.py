"""Partitions à plusieurs voix (Mutopia Project, domaine public) pour la page Chants.
- l'image de la partition : gravée par LilyPond (largeur téléphone) puis convertie en SVG (pdftocairo) ;
- le son : les notes de chaque voix, lues dans le fichier MIDI (secondes) -> data/poly.json.
Usage : python3 tools/poly.py tools/mutopia <dossier data>
(un SVG déjà présent dans data/ est gardé si sa source gravée n'est pas dans le dossier)
Le dossier de travail contient, par pièce, le .mid d'origine et le SVG déjà gravé (voir CLAUDE.md).
"""
import json, os, shutil, sys
import mido

SRC, DATA = sys.argv[1], sys.argv[2]

PIECES = {
    'haydn-tantum': {'t': 'Tantum ergo — Joseph Haydn', 'credit': 'F. J. Haydn (1732–1809) · édition Mutopia n° 1322, domaine public',
                     'mid': '1322/tantum_ergo.mid', 'svg': '1322/tantum_ergo-app.svg',
                     # les voix aiguës du fichier sonnent une octave trop haut (clé de sol octaviée) : -12
                     'voices': [('Soprano', [1], -12), ('Alto', [2], -12), ('Ténor', [3], -12), ('Basse', [4], 0)]},
    'adeste-satb': {'t': 'Adeste fideles — à 4 voix', 'credit': 'J. F. Wade (vers 1711–1786) · édition Mutopia n° 367, domaine public',
                    'mid': '367/adeste.mid', 'svg': '367/adeste-app.svg',
                    # deux portées : soprano + alto en haut, ténor + basse en bas (accords à séparer)
                    'voices': [('Soprano', [0], 0, 'haut'), ('Alto', [0], 0, 'bas'), ('Ténor', [1], 0, 'haut'), ('Basse', [1], 0, 'bas')]},
    'lourdes-melodie': {'t': 'Ave Maria de Lourdes — mélodie', 'credit': 'Mélodie populaire (domaine public), relevée d’après le recueil du diocèse de Mende · mélodie seule',
                        'mid': 'lourdes/ave_lourdes-app.midi', 'svg': 'lourdes/ave_lourdes-app.svg',
                        'voices': [('Mélodie', [0], 0)]},
    'venez-melodie': {'t': 'Venez, divin Messie — mélodie', 'credit': 'Mélodie : noël du XVIe siècle (domaine public) ; paroles de l’abbé S.-J. Pellegrin (domaine public) · mélodie seule',
                      'mid': 'venez/venez_messie-app.midi', 'svg': 'venez/venez_messie-app.svg',
                      'voices': [('Mélodie', [0], 0)]},
    'adam-minuit': {'t': 'Minuit, chrétiens — Adolphe Adam', 'credit': 'A. Adam (1803–1856), paroles de P. Cappeau · édition Mutopia n° 640, domaine public',
                    'mid': '640/minuit_chretiens.mid', 'svg': '640/minuit_chretiens-app.svg',
                    'voices': [('Chant', [1], 0), ('Piano', [2, 3], 0)]},
}

def notes_by_channel(path):
    m = mido.MidiFile(path); t = 0.0; on = {}; out = {}
    for msg in m:
        t += msg.time
        if msg.type in ('note_on', 'note_off'):
            k = (msg.channel, msg.note)
            if msg.type == 'note_on' and msg.velocity > 0:
                on[k] = t
            elif k in on:
                s = on.pop(k); out.setdefault(msg.channel, []).append((s, t - s, msg.note))
    for v in out.values(): v.sort()
    return out

def split(notes, part):
    """Sépare deux voix écrites en accords sur une portée : la note haute pour 'haut', la basse pour 'bas'."""
    by = {}
    for s, d, n in notes: by.setdefault(round(s, 3), []).append((s, d, n))
    res = []
    for k in sorted(by):
        g = sorted(by[k], key=lambda x: x[2])
        res.append(g[-1] if part == 'haut' else g[0])
    return res

out = {}
for key, p in PIECES.items():
    ch = notes_by_channel(os.path.join(SRC, p['mid']))
    voices = []
    for v in p['voices']:
        name, chans, tr = v[0], v[1], v[2]
        ns = sorted(x for c in chans for x in ch.get(c, []))
        if len(v) > 3: ns = split(ns, v[3])
        voices.append({'name': name, 'n': [[round(s, 3), round(d, 3), n + tr] for s, d, n in ns]})
    src_svg = os.path.join(SRC, p['svg'])
    if os.path.exists(src_svg): shutil.copy(src_svg, os.path.join(DATA, f'poly_{key}.svg'))
    elif not os.path.exists(os.path.join(DATA, f'poly_{key}.svg')): raise SystemExit('SVG manquant : ' + src_svg)
    out[key] = {'t': p['t'], 'credit': p['credit'], 'svg': f'data/poly_{key}.svg', 'voices': voices}
    print(key, [(x['name'], len(x['n'])) for x in voices])
json.dump(out, open(os.path.join(DATA, 'poly.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
