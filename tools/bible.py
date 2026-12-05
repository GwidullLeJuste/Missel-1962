#!/usr/bin/env python3
"""La Sainte Bible, traduction Crampon, édition 1923 (Desclée, révisée par des pères de la Compagnie de Jésus) :
domaine public (Crampon † 1894 ; œuvre collective publiée en 1923). Transcription de fr.wikisource.org (« Bible Crampon 1923 »).

Usage :
  python3 tools/bible.py fetch DOSSIER   # télécharge les 77 pages (un livre par page, les Psaumes en 5) : lent, limite de Wikisource
  python3 tools/bible.py build DOSSIER   # écrit data/bible/NN.json (un fichier par livre) et data/bible/plan.json

data/bible/NN.json = {t: titre, c: [[verset, ...], ...]}  (versets en HTML léger : <i> seulement)
data/bible/plan.json = {livres: [[abrégé, titre, nb chapitres, AT/NT, nom court]], jours: [[[livre, chapitre], ...] × 365]}
  Plan sur un an : chaque jour, des chapitres de l'Ancien Testament et un passage du Nouveau Testament (ou des Psaumes),
  pour lire toute la Bible en 365 jours.
"""
import html, json, os, re, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# (page Wikisource, abrégé, titre affiché)
LIVRES = [
    ('Genèse', 'Gn', 'Genèse'), ('Exode', 'Ex', 'Exode'), ('Lévitique', 'Lv', 'Lévitique'), ('Nombres', 'Nb', 'Nombres'),
    ('Deutéronome', 'Dt', 'Deutéronome'), ('Josué', 'Jos', 'Josué'), ('Juges', 'Jg', 'Juges'), ('Ruth', 'Rt', 'Ruth'),
    ('1 Samuel', '1 S', '1er livre de Samuel'), ('2 Samuel', '2 S', '2e livre de Samuel'), ('1 Rois', '1 R', '1er livre des Rois'),
    ('2 Rois', '2 R', '2e livre des Rois'), ('1 Chroniques', '1 Ch', '1er livre des Chroniques'), ('2 Chroniques', '2 Ch', '2e livre des Chroniques'),
    ('Esdras', 'Esd', 'Esdras'), ('Néhémie', 'Ne', 'Néhémie'), ('Tobie', 'Tb', 'Tobie'), ('Judith', 'Jdt', 'Judith'), ('Esther', 'Est', 'Esther'),
    ('1 Machabées', '1 M', '1er livre des Machabées'), ('2 Machabées', '2 M', '2e livre des Machabées'), ('Job', 'Jb', 'Job'),
    ('Psaumes', 'Ps', 'Psaumes'), ('Proverbes', 'Pr', 'Proverbes'), ('Ecclésiaste', 'Qo', 'Ecclésiaste'), ('Cantique', 'Ct', 'Cantique des cantiques'),
    ('Sagesse', 'Sg', 'Sagesse'), ('Ecclésiastique', 'Si', 'Ecclésiastique'), ('Isaïe', 'Is', 'Isaïe'), ('Jérémie', 'Jr', 'Jérémie'),
    ('Lamentations', 'Lm', 'Lamentations'), ('Baruch', 'Ba', 'Baruch'), ('Ézéchiel', 'Ez', 'Ézéchiel'), ('Daniel', 'Dn', 'Daniel'),
    ('Osée', 'Os', 'Osée'), ('Joël', 'Jl', 'Joël'), ('Amos', 'Am', 'Amos'), ('Abdias', 'Ab', 'Abdias'), ('Jonas', 'Jon', 'Jonas'),
    ('Michée', 'Mi', 'Michée'), ('Nahum', 'Na', 'Nahum'), ('Habacuc', 'Ha', 'Habacuc'), ('Sophonie', 'So', 'Sophonie'), ('Aggée', 'Ag', 'Aggée'),
    ('Zacharie', 'Za', 'Zacharie'), ('Malachie', 'Ml', 'Malachie'),
    ('Matthieu', 'Mt', 'Évangile selon saint Matthieu'), ('Marc', 'Mc', 'Évangile selon saint Marc'), ('Luc', 'Lc', 'Évangile selon saint Luc'),
    ('Jean', 'Jn', 'Évangile selon saint Jean'), ('Actes', 'Ac', 'Actes des Apôtres'), ('Romains', 'Rm', 'Épître aux Romains'),
    ('1 Corinthiens', '1 Co', '1re épître aux Corinthiens'), ('2 Corinthiens', '2 Co', '2e épître aux Corinthiens'), ('Galates', 'Ga', 'Épître aux Galates'),
    ('Éphésiens', 'Ep', 'Épître aux Éphésiens'), ('Philippiens', 'Ph', 'Épître aux Philippiens'), ('Colossiens', 'Col', 'Épître aux Colossiens'),
    ('1 Thessaloniciens', '1 Th', '1re épître aux Thessaloniciens'), ('2 Thessaloniciens', '2 Th', '2e épître aux Thessaloniciens'),
    ('1 Timothée', '1 Tm', '1re épître à Timothée'), ('2 Timothée', '2 Tm', '2e épître à Timothée'), ('Tite', 'Tt', 'Épître à Tite'),
    ('Philémon', 'Phm', 'Épître à Philémon'), ('Hébreux', 'He', 'Épître aux Hébreux'), ('Jacques', 'Jc', 'Épître de saint Jacques'),
    ('1 Pierre', '1 P', '1re épître de saint Pierre'), ('2 Pierre', '2 P', '2e épître de saint Pierre'), ('1 Jean', '1 Jn', '1re épître de saint Jean'),
    ('2 Jean', '2 Jn', '2e épître de saint Jean'), ('3 Jean', '3 Jn', '3e épître de saint Jean'), ('Jude', 'Jude', 'Épître de saint Jude'),
    ('Apocalypse', 'Ap', 'Apocalypse'),
]
NT0 = 46  # index de Matthieu


def pages(p):
    return ['Psaumes %d' % i for i in range(1, 6)] if p == 'Psaumes' else [p]


def parse(title):
    u = 'https://fr.wikisource.org/w/api.php?' + urllib.parse.urlencode({'action': 'parse', 'page': title, 'prop': 'text', 'format': 'json', 'formatversion': 2})
    for k in range(8):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'missel-app-tools/1.0 (outil hors ligne)'}), timeout=120))['parse']['text']
        except urllib.error.HTTPError as e:
            if e.code == 429:
                time.sleep(20 * (k + 1)); continue
            raise


def fetch(d):
    os.makedirs(d, exist_ok=True)
    for p, _, _ in LIVRES:
        for q in pages(p):
            f = os.path.join(d, q + '.html')
            if os.path.exists(f): continue
            t = parse('Bible Crampon 1923/' + q)
            open(f, 'w').write(t); print(q, len(t), flush=True); time.sleep(3)
    print('fini', flush=True)


VNUM = re.compile(r'<span id="(\d+)-(\d+)"><sup class="verset-num".*?</sup></span></span>', re.S)


def text(s):
    s = re.sub(r'<sup[^>]*class="reference"[^>]*>.*?</sup>', '', s, flags=re.S)  # appels de notes
    s = re.sub(r'<span class="lettrine-lettre"[^>]*>(\w)</span>', r'\1', s)
    s = re.sub(r'<(?!/?i>)[^>]+>', '', s)
    s = html.unescape(s).replace('\xa0', ' ')
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r' ([:;?!»])', '\u202f\\1', s)
    s = re.sub(r'(«) ', '\\1\u202f', s)
    s = s.replace('<i></i>', '').replace('<i> </i>', ' ')
    return s.strip()


def book(raw):
    """versets {(ch, v): texte} d'une page : on coupe au numéro de verset (span id="ch-v")."""
    raw = re.sub(r'<ol class="references">.*?</ol>', '', raw, flags=re.S)
    raw = re.sub(r'<div class="alineanegatif".*?</div>', '', raw, flags=re.S)  # sommaires des chapitres
    raw = re.sub(r'<div[^>]*><a href="#Sommaire">\d+</a></div>', '', raw)       # numéros de chapitre
    # quelques versets sont numérotés en marge (Psaumes) : on les remet au format habituel, avec le chapitre du verset précédent
    ch = [1]
    def side(m):
        if m.group(1): ch[0] = int(m.group(1)); return m.group(0)
        return '<span id="%d-%s"><sup class="verset-num"></sup></span></span>' % (ch[0], m.group(2))
    raw = re.sub(r'<span id="(\d+)-\d+"><sup class="verset-num"|<span class="sidenote-left"[^>]*><small>(\d+)</small></span>', side, raw)
    ms = list(VNUM.finditer(raw)); out = {}
    for a, b in zip(ms, ms[1:] + [None]):
        seg = raw[a.end(): b.start() if b else len(raw)]
        seg = re.split(r'<h[2-6]|<hr|<div|<!--', seg)[0]  # titres de sections (<div centré>), fin de page
        out[(int(a.group(1)), int(a.group(2)))] = text(seg)
    return out


def build(d):
    os.makedirs(os.path.join(ROOT, 'data', 'bible'), exist_ok=True)
    info = []
    for i, (p, ab, t) in enumerate(LIVRES):
        V = {}
        for q in pages(p):
            V.update(book(open(os.path.join(d, q + '.html')).read()))
        n = max(c for c, _ in V)
        ch = [[V[(c, v)] for v in sorted(v for cc, v in V if cc == c)] for c in range(1, n + 1)]
        miss = [c + 1 for c, x in enumerate(ch) if not x]
        assert not miss, (p, miss)
        json.dump({'t': t, 'c': ch}, open(os.path.join(ROOT, 'data', 'bible', '%02d.json' % i), 'w'), ensure_ascii=False, separators=(',', ':'))
        info.append([ab, t, n, 'NT' if i >= NT0 else 'AT', p])
        print(ab, n, 'ch.', sum(len(x) for x in ch), 'v.')
    json.dump({'livres': info, 'jours': plan(info)}, open(os.path.join(ROOT, 'data', 'bible', 'plan.json'), 'w'), ensure_ascii=False, separators=(',', ':'))


def split(chs, days):
    """répartit une liste de (livre, chapitre, taille) en `days` jours de taille à peu près égale, sans couper un chapitre."""
    tot = sum(x[2] for x in chs); out = [[] for _ in range(days)]; acc = 0
    for x in chs:
        k = min(days - 1, int((acc + x[2] / 2) * days / tot)); out[k].append([x[0], x[1]]); acc += x[2]
    return out


def plan(info):
    # taille de chaque chapitre (en caractères) pour équilibrer les jours
    sizes = []
    for i, (p, ab, t) in enumerate(LIVRES):
        c = json.load(open(os.path.join(ROOT, 'data', 'bible', '%02d.json' % i)))['c']
        sizes.append([len(' '.join(x)) for x in c])
    PS = 22
    at = [(i, c + 1, s) for i in range(NT0) if i != PS for c, s in enumerate(sizes[i])]
    nt = [(i, c + 1, s) for i in range(NT0, len(LIVRES)) for c, s in enumerate(sizes[i])]
    ps = [(PS, c + 1, s) for c, s in enumerate(sizes[PS])]
    A, N = split(at, 365), split(nt + ps, 365)
    return [A[k] + N[k] for k in range(365)]


if __name__ == '__main__':
    {'fetch': fetch, 'build': build}[sys.argv[1]](sys.argv[2])
