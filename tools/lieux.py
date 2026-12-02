"""Liste officielle des lieux de messe de l'application : tools/lieux_source.json -> data/lieux.json.

Chaque lieu est saisi À LA MAIN par l'éditeur, après vérification auprès de la paroisse elle-même
(site de la paroisse, feuille paroissiale, appel, fidèle qui l'a proposé) — jamais en recopiant la liste
complète d'un institut (droit des bases de données, voir CLAUDE.md et NOTICE.md).

Champs : n (nom), i (ICRSP | FSSP | IBP | Diocèse | Autre), a (adresse complète), h (horaires, texte libre),
m (détail des messes, facultatif : liste de {j : jours, t : heures « HH:MM », type : Grand-messe | Messe basse | Messe chantée,
cel : célébrant, celI : d'où il vient — ICRSP | FSSP | IBP | Diocésain | Autre}), src (d'où vient l'information), verif (date de vérification AAAA-MM-JJ), lat / lng (facultatifs).
Les positions manquantes (adresses en France) sont calculées avec le service de géocodage de la Géoplateforme
(Base Adresse Nationale, Licence Ouverte Etalab 2.0 : usage commercial libre, en citant la source).

Usage : python3 tools/lieux.py
"""
import json, os, time, urllib.parse, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, 'tools', 'lieux_source.json'), os.path.join(ROOT, 'data', 'lieux.json')
lieux = json.load(open(SRC, encoding='utf-8'))
for x in lieux:
    if x.get('lat') is None and x.get('a'):
        url = 'https://data.geopf.fr/geocodage/search?' + urllib.parse.urlencode({'q': x['a'], 'limit': 1})
        f = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'missel-lieux/1.0'}), timeout=30))['features']
        if f and f[0]['properties'].get('score', 0) >= 0.5:
            x['lng'], x['lat'] = [round(c, 5) for c in f[0]['geometry']['coordinates']]
            print('position :', x['n'], '->', f[0]['properties']['label'])
        else:
            print('ADRESSE NON TROUVÉE, à vérifier :', x['n'], x['a'])
        time.sleep(0.3)
json.dump(lieux, open(SRC, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(lieux, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(lieux), 'lieux dans data/lieux.json')
