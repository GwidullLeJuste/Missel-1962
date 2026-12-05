#!/usr/bin/env python3
"""Textes à faire lire par les voix de synthèse (demande de Ludwig, 5 déc. 2026).

Écrit tools/voix/textes.json :
  { "units": { id: { "fr": texte, "la": texte, "p": [paquets] } }, "packs": { paquet: titre } }

Identifiants (ce sont aussi les noms des fichiers audio : voix/<voix>/<langue>/<id>.mp3) :
  p_pater, p_ave, p_credo, p_gloria, p_signe : prières usuelles (textes de data/prieres.json)
  ang, reg                                    : Angélus et Regina cæli
  pr_*, my_<série>_<n>                        : chapelet (prières et annonces des 20 mystères, data/chapelet.json)
  vc_0 … vc_15                                : chemin de croix (prière préparatoire, 14 stations, prière finale)
  l<hash>                                     : épîtres et évangiles ; hash = FNV-1a 32 bits du texte latin brut de la
                                                section (data/m_*.json), calculé aussi par l'app (voixKey) pour retrouver le fichier.
Paquets : prieres, chapelet, croix, et les lectures par temps : avent, noel, careme, paques, pentecote, saints.
"""
import glob, json, os, re, unicodedata
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
J = lambda f: json.load(open(os.path.join(ROOT, 'data', f), encoding='utf-8'))
U, PACKS = {}, {
    'prieres': 'Prières usuelles et Angélus', 'chapelet': 'Chapelet', 'croix': 'Chemin de croix',
    'avent': 'Lectures · Avent', 'noel': 'Lectures · Noël et Épiphanie', 'careme': 'Lectures · Septuagésime, Carême et Semaine sainte',
    'paques': 'Lectures · Temps pascal', 'pentecote': 'Lectures · Après la Pentecôte', 'saints': 'Lectures · Fêtes des saints'}

def add(i, fr, la, pack):
    u = U.setdefault(i, {'fr': fr, 'la': la, 'p': []})
    if fr and not u['fr']: u['fr'] = fr  # même lecture traduite ailleurs dans le missel
    if pack not in u['p']: u['p'].append(pack)

def clean(t):
    t = re.sub(r'^\s*[VR℣℟]\.\s*', '', t)
    t = re.sub(r'\s[VR℣℟]\.\s', ' ', t)
    t = t.replace('✠', '').replace('++', '').replace('«', '').replace('»', '').replace('*', '')
    return re.sub(r'\s+', ' ', t).strip()

def fnv(s):
    """FNV-1a 32 bits sur les unités UTF-16 (comme JavaScript)."""
    h = 0x811c9dc5
    b = s.encode('utf-16-le')
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8); h = (h * 0x01000193) & 0xffffffff
    return 'l%08x' % h

# prières usuelles
P = {x['k']: x for s in J('prieres.json') for x in s['items']}
def lines(a, ave=''):
    out = []
    for l in a:
        if l.startswith('!'):
            if 'salue' in l.lower(): out.append(ave)
            continue
        out.append(clean(l))
    return ' '.join(x for x in out if x)
for k in ('signe', 'pater', 'ave', 'gloria', 'credo'):
    add('p_' + k, lines(P[k]['tr']['fr']), lines(P[k]['la']), 'prieres')
ave_fr, ave_la = U['p_ave']['fr'], U['p_ave']['la']
la = P['angelus']['la']; lres = []
for i, l in enumerate(la):
    lres.append(clean(l))
    if i in (1, 3, 5): lres.append(ave_la)
add('ang', lines(P['angelus']['tr']['fr'], ave_fr), ' '.join(lres), 'prieres')
add('reg', lines(P['reginacaeli']['tr']['fr']), ' '.join(clean(l) for l in P['reginacaeli']['la']), 'prieres')

# chapelet
C = J('chapelet.json')
for k, (fr, la) in C['pr'].items(): add('pr_' + k, clean(fr), clean(la), 'chapelet')
ORD_LA = ['Primum', 'Secúndum', 'Tértium', 'Quartum', 'Quintum']
ADJ_LA = {'joyeux': 'gaudiósum', 'lumineux': 'luminósum', 'douloureux': 'dolorósum', 'glorieux': 'gloriósum'}
FRUCTUS = {  # fruits des mystères en latin (traduction des fruits français de data/chapelet.json)
    'joyeux': ['humílitas', 'cáritas erga próximum', 'spíritus paupertátis', 'obediéntia et púritas', 'quǽrere Deum in ómnibus'],
    'lumineux': ['fidélitas promissiónibus baptísmi', 'fidúcia in Maríam', 'convérsio', 'desidérium sanctitátis', 'adorátio et amor Eucharístiæ'],
    'douloureux': ['contrítio peccatórum', 'mortificátio', 'humílitas et fortitúdo', 'patiéntia in tribulatiónibus', 'amor Dei et salus animárum'],
    'glorieux': ['fides', 'spes et desidérium cæli', 'amor Dei et dona Spíritus Sancti', 'grátia bonæ mortis', 'perseverántia finális et fidúcia in Maríam']}
ORD = ['Premier', 'Deuxième', 'Troisième', 'Quatrième', 'Cinquième']
for s, S in C['sets'].items():
    for d, m in enumerate(S['my']):
        add('my_%s_%d' % (s, d), clean('%s mystère %s : %s. %s Fruit du mystère : %s.' % (ORD[d], S['t'].replace('Mystères ', ''), m['n'], m['med'], m['f'])),
            '%s mystérium %s: %s. Fructus mystérii: %s.' % (ORD_LA[d], ADJ_LA[s], m['la'].replace('B. M. V.', 'Beátæ Maríæ Vírginis'), FRUCTUS[s][d]), 'chapelet')

# chemin de croix
V = P['cheminacroix']['vc']
add('vc_0', ' '.join(V['intro']['fr']), ' '.join(V['intro']['la']), 'croix')
for s in V['st']:
    add('vc_%d' % s['n'], clean('%s. %s. %s %s %s' % (s['n'], s['t'], V['adoramus'][1], s['m'], s['stabat'][1])),
        clean('%s. %s %s' % (s['la'], V['adoramus'][0], s['stabat'][0])), 'croix')
n = len(V['st']) + 1
add('vc_%d' % n, ' '.join(V['fin']['fr']), ' '.join(V['fin'].get('la') or V['fin']['fr']), 'croix')

# épîtres et évangiles de toute l'année
def plain(s): return unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
LIVRES = [('pauli', None), ('petri', 'de l’Épître de saint Pierre Apôtre'), ('joann', 'de l’Épître de saint Jean Apôtre'),
          ('jacobi', 'de l’Épître de saint Jacques Apôtre'), ('judae', 'de l’Épître de saint Jude Apôtre'),
          ('apocalyps', 'du livre de l’Apocalypse de saint Jean Apôtre'), ('actuum', 'des Actes des Apôtres'),
          ('sapienti', 'du livre de la Sagesse'), ('ecclesiastic', 'du livre de l’Ecclésiastique'), ('proverb', 'du livre des Proverbes'),
          ('cantic', 'du Cantique des cantiques'), ('genesis', 'du livre de la Genèse'), ('exodi', 'du livre de l’Exode'),
          ('levitic', 'du livre du Lévitique'), ('numeri', 'du livre des Nombres'), ('deuteronom', 'du livre du Deutéronome'),
          ('regum', 'du livre des Rois'), ('paralipomen', 'du livre des Chroniques'), ('esther', 'du livre d’Esther'),
          ('judith', 'du livre de Judith'), ('tobi', 'du livre de Tobie'), ('machab', 'du livre des Maccabées'),
          ('isai', 'du prophète Isaïe'), ('jeremi', 'du prophète Jérémie'), ('ezechiel', 'du prophète Ézéchiel'),
          ('daniel', 'du prophète Daniel'), ('osee', 'du prophète Osée'), ('joel', 'du prophète Joël'), ('amos', 'du prophète Amos'),
          ('jonae', 'du prophète Jonas'), ('michae', 'du prophète Michée'), ('zachari', 'du prophète Zacharie'),
          ('malachi', 'du prophète Malachie'), ('sophoni', 'du prophète Sophonie'), ('aggae', 'du prophète Aggée'),
          ('habacuc', 'du prophète Habacuc'), ('baruch', 'du prophète Baruch')]
PAUL = [('roman', 'aux Romains'), ('corinth', 'aux Corinthiens'), ('galat', 'aux Galates'), ('ephes', 'aux Éphésiens'),
        ('philipp', 'aux Philippiens'), ('coloss', 'aux Colossiens'), ('thessal', 'aux Thessaloniciens'),
        ('timoth', 'à Timothée'), ('titum', 'à Tite'), ('philemon', 'à Philémon'), ('hebr', 'aux Hébreux')]
EV = [('matth', 'Matthieu'), ('marc', 'Marc'), ('luc', 'Luc'), ('joann', 'Jean')]
def titre_fr(head, ev):
    h = plain(head)
    if ev:
        n = next((v for k, v in EV if k in h), '')
        return ('Commencement' if 'initium' in h else 'Suite') + ' du saint Évangile' + (' selon saint ' + n if n else '')
    for k, v in LIVRES:
        if k in h:
            if k == 'pauli': return 'Lecture de l’Épître de saint Paul Apôtre ' + next((t for p, t in PAUL if p in h), '')
            return 'Lecture ' + v
    return 'Lecture'
def lect(t, fr, ev):
    ls = [l for l in t.split('\n') if l.strip() and not l.startswith('!')]
    if not ls: return ''
    head = clean(ls[0]).rstrip('.')
    if fr and re.match(r'(?i)^(lectio|sequ|initium)', plain(head)): head = titre_fr(head, ev)
    return clean(head + '. ' + ' '.join(clean(l) for l in ls[1:]))
TEMPS = {'TAdv': 'avent', 'TNat': 'noel', 'TEpi': 'noel', 'TQuadp': 'careme', 'TQuad': 'careme', 'TPasc': 'paques', 'TPent': 'pentecote', 'TX': 'pentecote'}
for f in sorted(glob.glob(os.path.join(ROOT, 'data', 'm_*.json'))):
    code = os.path.basename(f)[2:-5]; pack = TEMPS.get(code, 'saints')
    M, F = json.load(open(f, encoding='utf-8')), J('v_fr_%s.json' % code)
    for k, x in M.items():
        for sec in ('Lectio', 'Evangelium'):
            t = (x.get('secs') or {}).get(sec)
            if not t or t.startswith('@'): continue
            fr = ((F.get(k) or {}).get('s') or {}).get(sec) or ''
            add(fnv(t), lect(fr, True, sec == 'Evangelium') if fr else '', lect(t, False, sec == 'Evangelium'), pack)

json.dump({'units': U, 'packs': PACKS}, open(os.path.join(os.path.dirname(__file__), 'textes.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
for p in PACKS:
    ids = [i for i, u in U.items() if p in u['p']]
    print('%-10s %4d textes  fr %7d  la %7d caractères' % (p, len(ids), sum(len(U[i]['fr']) for i in ids), sum(len(U[i]['la']) for i in ids)))
