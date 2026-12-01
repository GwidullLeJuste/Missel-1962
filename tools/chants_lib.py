"""Fabrique data/chants_lib.json (onglet « Chants ») et ajoute les partitions nécessaires dans data/g_*.json.
- chants latins grégoriens (tools/library_chants.py) : partition + audio, texte latin + traduction française ;
- cantiques français (tools/library_cantiques.py) : paroles seules.
Usage : python3 tools/chants_lib.py <dossier jgabc/gabc> <dossier data>
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from library_chants import CHANTS, MARIAN_TR
from library_cantiques import CANTIQUES

GABC, DATA = sys.argv[1], sys.argv[2]
chants = json.load(open(f'{DATA}/chants.json', encoding='utf-8'))
B = chants['buckets']
buckets = {}

def add_score(cid, label):
    raw = open(f'{GABC}/{cid}.gabc', encoding='utf-8', errors='replace').read().replace('\r', '')
    hd = raw.split('%%', 1)[0]
    mode = (re.search(r'^mode:\s*([^;\n]*)', hd, re.M) or [None, ''])[1].strip()
    b = cid // B
    if b not in buckets:
        fn = f'{DATA}/g_{b}.json'
        buckets[b] = json.load(open(fn, encoding='utf-8')) if os.path.exists(fn) else {}
    buckets[b][str(cid)] = raw
    chants['meta'][str(cid)] = ['lib', label, mode]

groups = []
for sec in CHANTS:
    items = []
    for it in sec['items']:
        names = it.get('idnames') or [None] * len(it['ids'])
        for cid, nm in zip(it['ids'], names):
            add_score(cid, it['la_t'] + (' · ' + nm if nm else ''))
        fr = MARIAN_TR[it['key']]['fr'] if it['key'] in MARIAN_TR else it['fr']
        items.append({'k': it['key'], 'kind': 'greg', 'ids': it['ids'], 'lt': it['la_t'], 't': it['fr_t'],
                      'when': it['when']['fr'], 'season': it.get('season', ''), 'poly': it.get('poly', []), 'la': it['la'], 'fr': fr,
                      **({'lang': it['lang']} if it.get('lang') else {}), **({'src': it['src']} if it.get('src') else {})})
    groups.append({'sec': sec['sec'], 'items': items})
    if sec['sec'].startswith('Antiennes'):
        groups.append({'sec': 'Cantiques en français', 'items': [
            {'k': c['key'], 'kind': 'cant', 't': c['t'], 'when': c['when'], 'season': c.get('season', ''), 'src': c.get('src', ''),
             'poly': c.get('poly', []), 'r': c.get('r'), 'c': c['c']} for c in CANTIQUES]})

for b, d in buckets.items():
    json.dump(d, open(f'{DATA}/g_{b}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(chants, open(f'{DATA}/chants.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(groups, open(f'{DATA}/chants_lib.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('chants_lib.json :', sum(len(g['items']) for g in groups), 'chants ;', len(buckets), 'fichiers de partitions mis à jour')
