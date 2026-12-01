"""Fabrique data/chants_lib.json (onglet « Chants ») et ajoute les partitions nécessaires dans data/g_*.json.
- chants latins grégoriens (tools/library_chants.py) : partition + audio, texte latin + traduction française ;
- cantiques français (tools/library_cantiques.py) : paroles seules.
Usage : python3 tools/chants_lib.py <dossier jgabc/gabc> <dossier data>
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from library_chants import CHANTS, MARIAN_TR
from library_cantiques import CANTIQUES
from library_chants2 import CHANTS2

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

def gabc_text(cid):
    """Texte latin d'une partition GABC, en strophes (numérotées 2., 3.… dans la partition)."""
    raw = open(f'{GABC}/{cid}.gabc', encoding='utf-8', errors='replace').read().replace('\r', '')
    t = raw.split('%%', 1)[1]
    t = re.sub(r'\([^)]*\)', '', t); t = re.sub(r'<[^>]+>', '', t); t = re.sub(r'\{|\}|\[[^\]]*\]', '', t)
    t = re.sub(r'\s+', ' ', t).strip().replace('Chorus:', '').replace('E u o u a e.', '').replace('E u o u a e', '')
    t = re.sub(r'\s*[*†]\s*', ' ', t); t = re.sub(r'\s+([,.;:!?])', r'\1', t).strip()
    t = re.sub(r'^([A-ZÆŒ])([A-ZÆŒ]+)', lambda m: m.group(1) + m.group(2).lower(), t)  # lettrine : « VEni » → « Veni »
    t = re.sub(r'Amen\. lelúia\.$', 'Amen. Allelúia.', t)
    t = re.sub(r'R/ ', 'R/ ', t)
    return [p.strip() for p in re.split(r'\s\d+\.\s', ' ' + t) if p.strip()]

def latin_of(it):
    if it.get('la_from'):
        return [s for c in it['la_from'] for s in gabc_text(c)]
    la = gabc_text(it['ids'][0])
    if it.get('merge'):
        sent = re.split(r'(?<=[.!?])\s+', ' '.join(la))
        out, i = [], 0
        groups = {g[0]: g for g in it['merge']}
        while i < len(sent):
            g = groups.get(i + 1)
            if g: out.append(' '.join(sent[i:i + len(g)])); i += len(g)
            else: out.append(sent[i]); i += 1
        la = out
    return la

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

# chants ajoutés en décembre 2026 (tools/library_chants2.py) : dans leur section, ou dans une section nouvelle à la fin
for it in CHANTS2:
    la = latin_of(it)
    if len(la) != len(it['fr']):
        raise SystemExit(f"{it['key']} : {len(la)} strophes latines pour {len(it['fr'])} traductions")
    for cid in it['ids']:
        add_score(cid, it['la_t'])
    item = {'k': it['key'], 'kind': 'greg', 'ids': it['ids'], 'lt': it['la_t'], 't': it['fr_t'], 'when': it['when'],
            'season': it.get('season', ''), 'poly': [], 'la': la, 'fr': it['fr']}
    g = next((g for g in groups if g['sec'] == it['sec']), None)
    if not g: g = {'sec': it['sec'], 'items': []}; groups.append(g)
    g['items'].append(item)

for b, d in buckets.items():
    json.dump(d, open(f'{DATA}/g_{b}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(chants, open(f'{DATA}/chants.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(groups, open(f'{DATA}/chants_lib.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('chants_lib.json :', sum(len(g['items']) for g in groups), 'chants ;', len(buckets), 'fichiers de partitions mis à jour')
