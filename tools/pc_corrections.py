"""Corrections faites à la main sur data/livres/pc.json (Catéchisme de saint Pie X) après la lecture automatique :
fautes de lecture relevées au relu, en-têtes de page tombés au milieu d'un mot. Là où le scan a perdu du texte,
on met « […] » (on n'invente rien). Usage : python3 tools/pc_corrections.py (après tools/livres_ocr.py)."""
import json, re
P = 'data/livres/pc.json'
REP = [
    ('et commande, ct à de L Le u Ca d’autres', 'et commande, et d’autres'), ('comme Ice péché', 'comme le péché'), (' Ice ', ' le '),
    ('il v a', 'il y a'), ('d’enF + : # voyer', 'd’envoyer'), ('pHulôt', 'plutôt'), ('homMes parée que, Dieu avant', 'hommes parce que, Dieu ayant'),
    ('apDU SYMBOLE DES APOTRES #0 pelé', 'appelé'), ('« éfé evnim du SuintBspri !', '« a été conçu du Saint-Esprit »'), ('Fiacarnation', 'l’Incarnation'),
    ('Jésus-Ghrist uniQquemenrt', 'Jésus-Christ uniquement'), ('Lu vertu', 'la vertu'), ('lVEglise', 'l’Église'), ('lEsprit', 'l’Esprit'), ('pas.eurs', 'pasteurs'),
    ('misériCorde', 'miséricorde'), ('excelLE © GRAND CATÉCHISME lente', 'excellente'), ('offenSu À Ge ', 'offensés. '), ('lArchange', 'l’Archange'),
    ('cCulle', 'culte'), ('preDES COMMANDEMENTS 16!) nant', 'prenant'), ('prenDES COMMANDEMENTS 1/1 ne', 'prenne'), ('caEst-ce', 'Est-ce'),
    ('senSibles el efficaces de la gräcef', 'sensibles et efficaces de la grâce ?'), ('appelez-vaus', 'appelez-vous'), ('lEvêque', 'l’Évêque'),
    ('l’EuCharistie', 'l’Eucharistie'), ('avoir la consQue', 'avoir la cons[…] Que'), ('lPEglise', 'l’Église'), ('cerDES SACREMENTS LS tainement', 'certainement'),
    ('remerQu’est-ce', 'remercier […] Qu’est-ce'), ('une recherComment', 'une recherche […] Comment'), ('douIlcur', 'douleur'), ('d’ExtrémeOnction', 'd’Extrême-Onction'),
    ('mortcE ', 'mortel. '), ('perd--on', 'perd-on'), ('mori.', 'mort.'), ('volonté j et', 'volonté et'), ('noster ? k Dans', 'noster ? Dans'),
    ('pas G Tu ne', 'pas. 6 Tu ne'), ('fs Tu ne', '7 Tu ne'), ('Honore {on père', 'Honore ton père'), ('? H commettrait', '? Il commettrait'),
    ('pêchent', 'pèchent'), ('parc qu’elles sont', 'parce qu’elles sont'), ('{latin eardo)', '(latin cardo)'), ('Îlr', ''), ('a &l6 conçu', 'a été conçu'),
    ('Ou dit seulement', 'On dit seulement'), ('Le Père et le Fils nous D ils', 'Le Père et le Fils nous […]-ils'), ('Le Père et le Fils nous ont-ils', 'Le Père et le Fils nous […]-ils'),
]
WRE = [(r'\bel\b', 'et'), (r'\bct\b', 'et'), (r'\bIe\b', 'le'), (r'\bIa\b', 'la'), (r'£’est', 'C’est'), (r'\bpêche contre', 'pèche contre')]
D = json.load(open(P, encoding='utf-8')); n = 0
def fx(s):
    global n
    o = s
    for a, b in REP: s = s.replace(a, b)
    for a, b in WRE: s = re.sub(a, b, s)
    n += s != o; return s
for c in D['ch']: c['x'] = [fx(x) for x in c['x']]; c['t'] = fx(c['t'])
json.dump(D, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(n, 'paragraphes corrigés')
