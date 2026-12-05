#!/usr/bin/env python3
"""Vie du saint du jour : les leçons historiques du Bréviaire romain (latin + français), tirées de Divinum Officium (licence MIT).

  python3 tools/saints.py --do /chemin/divinum-officium

Pour chaque fichier horas/<langue>/Sancti/MM-JJ*.txt : la leçon historique abrégée [Lectio94] (rubriques de 1960) si elle existe,
sinon les leçons [Lectio4] à [Lectio6] quand ce sont des récits de vie (pas un sermon : un sermon commence par « !Sermo… »).
Sortie : data/saints/MM.json = { "Sancti/MM-JJ": { t: titre français, la: [paragraphes], fr: [paragraphes] } }.
"""
import argparse, json, os, re

def sections(path):
    out, cur = {}, None
    if not os.path.exists(path): return out
    for line in open(path, encoding='utf-8', errors='replace'):
        line = line.rstrip('\n')
        m = re.match(r'^\[([^\]]+)\]\s*(\(.*\))?\s*$', line)
        if m:
            cur = None if m.group(2) else m.group(1)   # sections conditionnelles « (rubrica …) » : ignorées
            if cur and cur not in out: out[cur] = []
            elif cur: cur = None
            continue
        if cur: out[cur].append(line)
    return out

def resolve(base, lang, f, sec, depth=0):
    S = sections(os.path.join(base, lang, f + '.txt'))
    L = S.get(sec)
    if L is None: return None
    t = [x for x in L if x.strip()]
    if t and t[0].startswith('@') and depth < 4:
        m = re.match(r'@([^:]*)(?::(\S+))?', t[0].strip())
        return resolve(base, lang, m.group(1) or f, m.group(2) or sec, depth + 1)
    return t

def clean(lines):
    out = []
    for x in lines or []:
        x = x.strip()
        if not x or x[0] in '$&_' or x.startswith('(') : continue
        if x.startswith('!'): continue
        x = re.sub(r'^v\.\s*', '', x).replace('~', '').strip()
        if x: out.append(x)
    return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--do', required=True)
    ap.add_argument('--out', default=os.path.join(os.path.dirname(__file__), '..', 'data', 'saints'))
    o = ap.parse_args()
    base = os.path.join(o.do, 'web', 'www', 'horas')
    os.makedirs(o.out, exist_ok=True); res = {}
    for fn in sorted(os.listdir(os.path.join(base, 'Latin', 'Sancti'))):
        m = re.match(r'^(\d\d)-(\d\d)[a-z]*\.txt$', fn)
        if not m: continue
        f = 'Sancti/' + fn[:-4]
        lessons = None
        for secs in (['Lectio94'], ['Lectio4', 'Lectio5', 'Lectio6'], ['Lectio4']):
            la = [resolve(base, 'Latin', f, s) for s in secs]; fr = [resolve(base, 'Francais', f, s) for s in secs]
            if not all(la) or not all(fr): continue
            if secs[0] == 'Lectio94':   # leçon historique de 1960 : toujours une vie ; on enlève seulement la ligne de la source (« Ex libro… »)
                la = [x[1:] if len(x) > 1 and len(x[0]) < 90 and not x[0].endswith('.') else x for x in la]
                fr = [x[1:] if len(x) > 1 and len(x[0]) < 90 and not x[0].endswith('.') else x for x in fr]
            elif any((x[0].startswith('!') or x[0].startswith('@')) for x in la): continue   # sermon, homélie, ou renvoi non résolu
            la = [' '.join(clean(x)) for x in la]; fr = [' '.join(clean(x)) for x in fr]
            SERM = r'^(Sermo|Homil|Ex |De |Tractat|Liber|Lectio|Epistola|Ex libro|Ex sermone|Ex epistola|Ex tractatu|Ex homilia|Ex actis)'
            SERMF = r'^(Sermon|Homélie|Du |De la |De l’|Des |Extrait|Lecture|Commentaire|Traité|Lettre|Tiré)'
            if secs[0] != 'Lectio94' and any(re.match(SERM, x) for x in la) or any(re.match(SERMF, x) for x in fr): continue   # sermon ou homélie, pas une vie
            if all(la) and all(fr): lessons = (la, fr); break
        if not lessons: continue
        tf = clean((sections(os.path.join(base, 'Francais', f + '.txt')).get('Officium') or [])[:1])
        tl = clean((sections(os.path.join(base, 'Latin', f + '.txt')).get('Officium') or [])[:1])
        res.setdefault(m.group(1), {})[f] = {'t': (tf or tl or [''])[0], 'la': lessons[0], 'fr': lessons[1]}
    # liste de TOUS les saints fêtés (pour choisir ses saints patrons), même sans récit de vie : data/saints/liste.json
    liste = []
    TFR = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 't_fr.json'), encoding='utf-8'))
    for fn in sorted(os.listdir(os.path.join(base, 'Latin', 'Sancti'))):
        if not re.match(r'^\d\d-\d\d\.txt$', fn): continue
        f = 'Sancti/' + fn[:-4]
        tf = clean((sections(os.path.join(base, 'Francais', f + '.txt')).get('Officium') or [])[:1])
        tl = clean((sections(os.path.join(base, 'Latin', f + '.txt')).get('Officium') or [])[:1])
        t = TFR.get(f) or (tf or [''])[0]   # titres français de l'app (data/t_fr.json), sinon ceux de Divinum Officium
        if t.startswith('Vigile') or not re.search(r'(^|\s)(S|SS|Ss|St|Ste|Stes|Sts|Saint|Saints|Sainte|SAINT|Bse|Bx)\.?\s|Vierge Marie|Notre-Dame|Archange', t): continue
        t = re.sub(r'^SAINT', 'Saint', t)
        liste.append({'k': f, 't': t, 'vie': 1 if f in res.get(fn[:2], {}) else 0})
    json.dump(liste, open(os.path.join(o.out, 'liste.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(len(liste), 'saints dans la liste des patrons')
    n = 0
    for mo, v in sorted(res.items()):
        json.dump(v, open(os.path.join(o.out, mo + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); n += len(v)
    print(n, 'saints ;', sum(os.path.getsize(os.path.join(o.out, x)) for x in os.listdir(o.out)) // 1024, 'Ko')

if __name__ == '__main__':
    main()
