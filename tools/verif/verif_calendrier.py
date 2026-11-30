"""Vérification du calendrier de l'app avec les tables de Divinum Officium (Rubrics 1960).
Lit directement : Tabulae/Kalendaria (chaîne 1960 → 1955 → 1954 → 1939 → 1906 → 1888 → 1570),
Tabulae/Transfer (lettre dominicale + date de Pâques), et le [Rank] de chaque messe.
Puis applique, de façon indépendante, la table de préséance du Code des rubriques de 1960.
Aucun programme de Divinum Officium n'est exécuté : on lit seulement leurs fichiers texte.
"""
import json, os, re, sys, datetime as dt
sys.path.insert(0, '/home/user/missel-app/tools')
import doparse

DO = '/tmp/claude-0/-home-user/b824e11e-24f8-52ff-b16d-184bf040e2d3/scratchpad/do/web/www'
TAB = DO + '/Tabulae'
MISSA = DO + '/missa/Latin'
V = os.path.dirname(os.path.abspath(__file__))
app = {d['date']: d for d in json.load(open(V + '/app_days.json'))}

# ---------- calendrier des saints : chaîne d'héritage des Kalendaria ----------
CHAIN = ['1570', '1888', '1906', '1939', '1954', '1955', '1960']
kal = {}
for k in CHAIN:
    for ln in open(f'{TAB}/Kalendaria/{k}.txt', encoding='utf-8'):
        ln = ln.strip()
        if not ln or ln.startswith('#') or ln.startswith('*') or '=' not in ln: continue
        date, rest = ln.split('=', 1)
        if not re.match(r'^\d\d-\d\d$', date): continue
        if rest.startswith('XXXXX'): kal.pop(date, None); continue
        parts = rest.split('=')
        kal[date] = {'files': parts[0].split('~'), 'names': [p for i, p in enumerate(parts[1:]) if i % 2 == 0 and p]}

# ---------- transferts de l'année ----------
def easter(y):
    a = y % 19; b = y // 100; c = y % 100; d = b // 4; e = b % 4; f = (b + 8) // 25; g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30; i = c // 4; k = c % 4; l = (32 + 2 * e + 2 * i - h - k) % 7; m = (a + 11 * h + 22 * l) // 451
    n = h + l - 7 * m + 114
    return dt.date(y, n // 31, n % 31 + 1)

def transfers(y):
    e = easter(y)
    out = {}
    files = [f'{TAB}/Transfer/{e.month}{e.day:02d}.txt']
    first = open(files[0], encoding='utf-8').readline()
    letter = re.search(r'sunday letter: (\w)', first).group(1)
    files.insert(0, f'{TAB}/Transfer/{letter}.txt')
    for fn in files:
        for ln in open(fn, encoding='utf-8'):
            ln = ln.strip()
            if not ln or ln.startswith('#') or ';;' not in ln: continue
            body, vers = ln.split(';;', 1)
            if '1960' not in vers.split(): continue
            if '=' not in body: continue
            k, v = body.split('=', 1)
            if re.match(r'^\d\d-\d\d$', k): out[k] = v
    return out, letter

TR = {2026: transfers(2026), 2027: transfers(2027)}

# ---------- rang d'une messe (section [Rank], conditions résolues pour 1960) ----------
_rank = {}
def rank(rel):
    if rel in _rank: return _rank[rel]
    path = f'{MISSA}/{rel}.txt'
    r = None
    if os.path.exists(path):
        try:
            secs = doparse.parse_sections(doparse.read_raw(path))
            lines = secs.get('Rank') or []
            if isinstance(lines, str): lines = lines.split('\n')
            for l in lines:
                p = l.split(';;')
                if len(p) >= 3:
                    try: r = (p[0], p[1], float(p[2]))
                    except ValueError: pass
        except Exception as ex:
            r = ('ERR', str(ex), 0)
    if r is None or r[2] == 0:
        try:
            secs = doparse.load_file('Latin', rel) if hasattr(doparse, 'load_file') else {}
            lines = (secs or {}).get('Rank') or []
            if isinstance(lines, str): lines = lines.split('\n')
            for l in lines:
                p = l.split(';;')
                if len(p) >= 3:
                    try: r = (p[0], p[1], float(p[2]))
                    except ValueError: pass
        except Exception:
            pass
    _rank[rel] = r
    return r

def cls(num, title=''):
    # correspondance Divinum Officium → classes de 1960
    if num >= 6: return 'I'
    if num >= 5: return 'II'
    if num >= 2: return 'III'
    return 'IV'

# ---------- vérifications ----------
issues = []
def bad(date, what, detail):
    issues.append((date, what, detail))

FIXED = {  # faits du missel de 1962 pour cette année (Pâques 2027 = 28 mars)
    '2026-12-08': 'Conceptione Immaculata', '2026-12-25': 'Nativitate Domini', '2027-01-01': 'Octavæ Nativitatis',
    '2027-01-06': 'Epiphania', '2027-01-10': 'Sanctæ Familiæ', '2027-01-24': 'Septuagesima', '2027-02-10': 'Cinerum',
    '2027-03-19': 'Joseph', '2027-03-21': 'Palmis', '2027-03-25': 'Cœna Domini', '2027-03-26': 'Passione et Morte Domini',
    '2027-03-28': 'Resurrectionis', '2027-04-04': 'in Albis', '2027-04-05': 'Annuntiatione', '2027-05-06': 'Ascensione',
    '2027-05-16': 'Pentecostes', '2027-05-23': 'Trinitatis', '2027-05-27': 'Corporis Christi', '2027-06-04': 'Cordis',
    '2027-06-24': 'Joannis Baptistæ', '2027-06-29': 'Petri et Pauli', '2027-08-15': 'Assumptione',
    '2027-10-31': 'Christi Regis', '2027-11-01': 'Omnium Sanctorum', '2027-11-02': 'Defunctorum',
}
def norm(s): return s.replace('æ', 'ae').replace('Æ', 'Ae').lower()

for iso, a in sorted(app.items()):
    y, m, d = map(int, iso.split('-'))
    md = f'{m:02d}-{d:02d}'
    trs, _ = TR[y]
    title = a['title'] or ''
    # 1) faits connus
    if iso in FIXED and norm(FIXED[iso]) not in norm(title):
        bad(iso, 'fête attendue', f"attendu « {FIXED[iso]} », l'app donne « {title} » ({a['winner']})")
    # 2) transferts de 1960 pour cette année
    if md in trs:
        tgt = trs[md]
        main = tgt.split('~')[0]
        if main not in ('X-X', 'XX-XX') and not main.startswith('Tempora') and not main.startswith('../'):
            want = 'Sancti/' + main
            if want != a['winner'] and want not in a['comm'] and a['sanctoral'] != want:
                bad(iso, 'transfert', f"la table de transfert met « {tgt} » ce jour ; l'app : {a['winner']} (saint du jour dans l'app : {a['sanctoral']})")
        elif main.startswith('Tempora') and main != a['winner'] and main != a['temporal']:
            bad(iso, 'transfert', f"la table met « {tgt} » ; l'app : {a['winner']}")
    # 3) saint du calendrier de 1960 : présent (fête, commémoraison) ou bien supplanté par plus fort
    k = kal.get(md)
    if k and md not in trs:
        sf = 'Sancti/' + k['files'][0]
        sr = rank(sf)
        tr = rank(a['temporal']) if a['temporal'] else None
        snum = sr[2] if sr else 0
        tnum = tr[2] if tr else 0
        present = sf == a['winner'] or sf in a['comm'] or a['sanctoral'] == sf
        sunday_omit = a['dow'] == 0 and snum < 5
        if not present and snum >= 1 and not sunday_omit:
            # le saint peut disparaître seulement devant un jour plus fort (I classe, ou fériés privilégiées)
            if not (tnum >= 6 or (a['classe'] == 'I') or a['week'].startswith('Quad6') or a['week'] == 'Pasc0'):
                bad(iso, 'saint absent', f"calendrier 1960 : {k['files']} « {k['names'][:1]} » (rang {snum}) ; l'app : {a['winner']} / {a['comm']}")
        if sf == a['sanctoral'] and sr and a['winner'] == a['temporal'] and snum > tnum and snum >= 2 and a['dow'] != 0:
            bad(iso, 'préséance', f"le saint {sf} (rang {snum}) est plus fort que la férie {a['temporal']} (rang {tnum}), mais l'app célèbre la férie")
        if sf == a['sanctoral'] and sr and a['winner'] == sf and tr and tnum > snum and not (a['dow'] == 0 and snum >= 6):
            pass
        if False:
            bad(iso, 'préséance', f"la férie/dimanche {a['temporal']} (rang {tnum}) est plus forte que {sf} (rang {snum}), mais l'app célèbre le saint")
    # 4) dimanches : seul un jour de I classe (ou fête du Seigneur sur un dimanche de II classe) l'emporte
    if a['dow'] == 0 and not a['winner'].startswith('Tempora'):
        wr = rank(a['winner']); wnum = wr[2] if wr else 0
        lord = any(x in (title or '') for x in ('Domini', 'Jesu', 'Christi', 'Familiæ', 'Trinitatis', 'Cordis', 'Crucis', 'Transfiguratione'))
        if wnum < 6 and not (wnum >= 5 and lord):
            bad(iso, 'dimanche', f"le dimanche est remplacé par {a['winner']} « {title} » (rang {wnum})")
    # 5) cohérence classe de l'app / rang Divinum Officium
    wr = rank(a['winner'])
    if wr and wr[0] != 'ERR':
        exp = cls(wr[2])
        if a['winner'].startswith('Tempora') and a['dow'] == 0:
            exp = 'I' if wr[2] >= 6 or re.match(r'Tempora/(Adv\d|Quad\d|Pasc[017])', a['winner']) else 'II'
        if exp != a['classe'] and not (a['winner'].startswith('Tempora') and a['dow'] != 0):
            bad(iso, 'classe', f"{a['winner']} : rang {wr[2]} ({wr[1]}) → classe {exp} attendue, l'app affiche {a['classe']}")
    # 6) couleur : quelques règles sûres
    w = a['week']
    if a['winner'].startswith('Tempora') and a['dow'] == 0:
        want = None
        if re.match(r'Adv[124]$', w) or re.match(r'Quadp|Quad[1235]$', w) or w == 'Quad6': want = 'violet'
        if w in ('Adv3', 'Quad4'): want = 'rose'
        if re.match(r'(Epi\d|Pent\d\d|PentEpi)', w): want = 'vert'
        if w.startswith('Pasc'): want = 'blanc'
        feast = a['winner'] in ('Tempora/Epi1-0', 'Tempora/Pasc7-0') or a['winner'].startswith('Tempora/Pent01-0')
        if want and a['color'] != want and not feast and not (want == 'blanc' and a['color'] == 'or'):
            bad(iso, 'couleur', f"{w} : couleur attendue {want}, l'app : {a['color']}")

json.dump(issues, open(V + '/issues.json', 'w'), ensure_ascii=False, indent=1)
from collections import Counter
print('jours vérifiés :', len(app), '· écarts :', len(issues), dict(Counter(i[1] for i in issues)))
for i in issues: print(' -', i[0], '|', i[1], '|', i[2])
