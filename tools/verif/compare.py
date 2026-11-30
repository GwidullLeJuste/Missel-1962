import json, re, unicodedata, sys
from collections import Counter
V = sys.argv[1] if len(sys.argv) > 1 else '.'
DO = {x['date']: x for x in json.load(open(V + '/do_all.json'))}
AP = {x['date']: x for x in json.load(open(V + '/app_mass.json'))}

def n(s):
    s = unicodedata.normalize('NFD', s or '')
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower().replace('æ', 'ae').replace('œ', 'oe').replace('j', 'i')
    return re.sub(r'[^a-z]+', '', s)

COL = {'purple': 'Violet', 'red': 'Rouge', 'green': 'Vert', 'blue': 'Blanc', 'black': 'Noir', 'white': 'Blanc', 'rose': 'Rose', 'pink': 'Rose', 'gold': 'Blanc', 'grey': 'Violet'}
CLS = {'I. classis': 'Ire classe', 'II. classis': 'IIe classe', 'III. classis': 'IIIe classe', 'IV. classis': 'IVe classe'}
PREF = [('Trinité', 'quicumunigenitofiliotuo'), ('Noël', 'quiaperincarnativerbimysterium'), ('Épiphanie', 'quiacumunigenitustuusinsubstantia'),
        ('Carême', 'quicorporaliieiunio'), ('Passion', 'quisalutemhumanigeneris'), ('Pâques', 'paschanostrumimmolatus'), ('Ascension', 'quipostresurrectionemsuam'),
        ('Saint-Esprit', 'quiascendenssuperomnes'), ('Saint Joseph', 'beatiioseph'), ('Vierge', 'beataemariae'), ('Apôtres', 'suppliciterexorareutgregem'),
        ('Défunts', 'inquonobisspesbeatae'), ('Sacré-Cœur', 'quiunigenitumtuumincrucependentem'), ('Christ-Roi', 'quiunigenitumfiliumtuum'),
        ('Commune', 'perquemmaiestatemtuamlaudantangeli')]
def ptype(t):
    t = n(t)
    if not t: return 'aucune'
    for name, k in PREF:
        if k in t: return name
    return 'autre'
issues = []
for d in sorted(DO):
    o, a = DO[d], AP.get(d)
    if not a: issues.append((d, 'manque', '')); continue
    chips = a['chips']
    # messe du jour : même introït
    io, ia = n(o['introit'])[:40], n(a['introit'])[:40]
    io = re.sub(r'^(ps|is|ap|ex|sap|eccli|mal|ioel|io|lc|mt|mc|ier|dan|esth|gal|phil|rom|cor|ps\d+)\d*', '', io)
    same_mass = io[5:25] in n(a['introit']) if io else True
    if not same_mass and o['introit']:
        issues.append((d, 'messe', f"DO : « {o['title']} » (introït {o['introit'][:45]}…) ; app : « {a['la']} » (introït {a['introit'][:45]}…)"))
    # Gloria / Credo
    ag, ac = 'Gloria' in chips or a['gloria'], 'Credo' in chips or a['credo']
    if o['gloria'] != ag: issues.append((d, 'gloria', f"DO : {'oui' if o['gloria'] else 'non'} ; app : {'oui' if ag else 'non'} — {o['title']}"))
    if o['credo'] != ac: issues.append((d, 'credo', f"DO : {'oui' if o['credo'] else 'non'} ; app : {'oui' if ac else 'non'} — {o['title']}"))
    # préface : même préface (reconnue par une phrase caractéristique)
    po, pa = ptype(o['pref']), ptype(a['pref'])
    if po != pa:
        issues.append((d, 'préface', f"DO : {po} ; app : {pa} — {o['title'] or a['la']}"))
    # classe
    ec = CLS.get(o['classe'])
    if ec and ec not in chips: issues.append((d, 'classe', f"DO : {o['classe']} ; app : {[c for c in chips if 'classe' in c]} — {o['title']}"))
    # commémoraisons à la messe (nombre)
    acn = sum(len(x.split(' · ')) for x in a['comm'])
    if o['comm'] != acn:
        issues.append((d, 'commémoraisons', f"DO : {o['comm']} ; app : {acn} {a['comm']} — {a['la']}"))
json.dump(issues, open(V + '/issues.json', 'w'), ensure_ascii=False, indent=1)
print('jours comparés :', len(DO), '· écarts :', len(issues), dict(Counter(i[1] for i in issues)))
for i in issues: print(' -', i[0], '|', i[1], '|', i[2][:230])
