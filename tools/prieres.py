"""Fabrique data/prieres.json (onglet « Prières ») : latin + français.
Textes dans tools/library_prayers.py ; Notre Père, Je vous salue Marie, Gloire au Père et Credo
sont repris de Divinum Officium (horas/<langue>/Psalterium/Common/Prayers.txt).
Usage : python3 tools/prieres.py <dossier www de Divinum Officium> <dossier data de sortie>
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from library_prayers import PRAYERS

DO, OUT = sys.argv[1], sys.argv[2]

def do_section(lang, name):
    txt = open(f'{DO}/horas/{lang}/Psalterium/Common/Prayers.txt', encoding='utf-8').read().replace('\r', '')
    m = re.search(r'^\[' + re.escape(name) + r'\]\n(.*?)(?=^\[|\Z)', txt, re.S | re.M)
    lines = []
    for ln in m.group(1).strip().split('\n'):
        ln = re.sub(r'^v\.\s*', '', ln.strip())
        ln = re.sub(r'\s*\*\s*', ' ', ln).replace(' +', '').strip()
        if ln:
            lines.append(ln)
    return lines

out = []
for sec in PRAYERS:
    items = []
    for it in sec['items']:
        if 'do' in it:
            la, fr = do_section('Latin', it['do']), do_section('Francais', it['do'])
        else:
            la, fr = it.get('la'), it['fr']
        items.append({'k': it['key'], 't': it['t']['fr'], 'lt': it.get('la_t', ''), 'la': la, 'fr': fr})
    out.append({'sec': sec['sec'], 'items': items})
json.dump(out, open(f'{OUT}/prieres.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('prieres.json :', sum(len(s['items']) for s in out), 'prières')
