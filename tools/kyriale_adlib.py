#!/usr/bin/env python3
"""Ajoute aux données de l'app les chants « ad libitum » du Kyriale (Kyrie, Gloria, Sanctus, Agnus Dei).
Source : projet jgabc (https://github.com/bbloomf/jgabc, transcriptions GregoBase), licence Unlicense (domaine public,
usage commercial libre), d'après le Graduale Romanum et le Liber Usualis de 1961.
Utilisation : python3 tools/kyriale_adlib.py <dossier jgabc>
"""
import json, os, re, sys
JG = sys.argv[1]
ROOT = os.path.join(os.path.dirname(__file__), '..')
IDS = [2993, 2021, 2237, 2254, 2261, 2269, 2363, 2468, 2599, 2604, 2614,   # Kyrie ad lib. I à XI
       2659, 2685, 2707,                                                   # Gloria ad lib. I à III
       2816, 2820, 2849,                                                   # Sanctus ad lib. I à III
       2850, 2851]                                                         # Agnus ad lib. I et II
ch = json.load(open(os.path.join(ROOT, 'data', 'chants.json'), encoding='utf-8'))
B = ch['buckets']
buckets = {}
for i in IDS:
    raw = open(os.path.join(JG, 'gabc', '%d.gabc' % i), encoding='utf-8').read().replace('\r', '')
    hd = dict((k.strip().lower(), v.strip().rstrip(';').strip()) for k, v in (l.split(':', 1) for l in raw.split('%%')[0].split('\n') if ':' in l))
    name = re.sub(r'\.$', '', hd.get('name', '')).replace('(ad lib.)', 'ad lib.').replace(' - ', ' · ').replace('. ·', ' ·')
    ch['meta'][str(i)] = ['ky', name, hd.get('mode', '')]
    f = os.path.join(ROOT, 'data', 'g_%d.json' % (i // B))
    if f not in buckets: buckets[f] = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
    buckets[f][str(i)] = raw
    print(i, name)
for f, d in buckets.items():
    json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
# liste des chants ad libitum, pour les menus de l'app
ch['adlib'] = {'kyrie': IDS[0:11], 'gloria': IDS[11:14], 'sanctus': IDS[14:17], 'agnus': IDS[17:19]}
json.dump(ch, open(os.path.join(ROOT, 'data', 'chants.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
