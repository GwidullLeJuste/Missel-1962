import os, re, json, sys
sys.path.insert(0, os.path.dirname(__file__))
from doparse import *

OUT = '/home/user/missel/data'
os.makedirs(OUT, exist_ok=True)
TAB = f'{DO}/Tabulae'

# ---------------- Calendar ----------------
def parse_kal(name):
    d = {}
    for ln in open(f'{TAB}/Kalendaria/{name}.txt', encoding='utf-8'):
        ln = ln.strip()
        if not ln or ln.startswith('#') or ln.startswith('*') or '=' not in ln:
            continue
        parts = ln.split('=')
        d[parts[0]] = parts[1:]
    return d

kal = {}
for v in ['1570', '1888', '1906', '1939', '1954', '1955', '1960']:
    for k, val in parse_kal(v).items():
        if val and val[0].startswith('XXXXX'):
            kal.pop(k, None)
        else:
            kal[k] = val
calendar = {}
for k, val in kal.items():
    files = [f for f in val[0].split('~') if f]
    names = val[1::2]
    calendar[k] = {'files': files, 'names': [n for n in names if n]}

def load_tr(path):
    res = {}
    if not os.path.exists(path):
        return res
    for ln in open(path, encoding='utf-8'):
        ln = ln.strip()
        if not ln or ln.startswith('#'):
            continue
        line, _, ver = ln.partition(';;')
        if ver and not re.search(r'\b1960\b', ver):
            continue
        if '=' not in line:
            continue
        k, v = line.split('=', 1)
        res[k] = v
    return res

transfers = {}
for fn in os.listdir(f'{TAB}/Transfer'):
    if fn.endswith('.txt'):
        t = load_tr(f'{TAB}/Transfer/{fn}')
        t = {k: v for k, v in t.items() if not re.match(r'(dirge|Hy|seant)', k)}
        if t:
            transfers[fn[:-4]] = t
tempora_subst = {k: v for k, v in load_tr(f'{TAB}/Tempora/Generale.txt').items() if k.startswith('Tempora/')}

# --------------- collect mass files ---------------
LAT = f'{DO}/missa/Latin'
temp_files = sorted(f[:-4] for f in os.listdir(f'{LAT}/Tempora') if f.endswith('.txt'))
needed = set('Tempora/' + f for f in temp_files)
for c in calendar.values():
    for f in c['files']:
        needed.add(f if '/' in f else 'Sancti/' + f)
for t in transfers.values():
    for v in t.values():
        for f in v.split('~'):
            if f and not f.startswith('X'):
                needed.add(f if f.startswith('Tempora') else 'Sancti/' + f.replace('../', ''))
for v in tempora_subst.values():
    for f in v.split('~'):
        if f:
            needed.add(f if '/' in f else 'Sancti/' + f)
for c in ['C10', 'C10a', 'C10b', 'C10c', 'C10Pasc', 'C9']:
    needed.add('Commune/' + c)
needed = {n.replace('Sancti/../', '') for n in needed}
for n in list(needed):
    for i in (1, 2, 3):
        if os.path.exists(f'{LAT}/{n}m{i}.txt'):
            needed.add(f'{n}m{i}')

# ---------------- prayers ----------------
def sec_file(lang, rel):
    return load_file(lang, rel) or {}

VLANGS = {'fr': 'Francais', 'en': 'English', 'it': 'Italiano', 'es': 'Espanol', 'pt': 'Portugues', 'pl': 'Polski', 'nl': 'Nederlands'}
PRAYERS = {l: sec_file(l, 'Ordo/Prayers') for l in ['Latin'] + list(VLANGS.values())}

def expand_dollar(lines, lang):
    out = []
    for ln in lines:
        m = re.match(r'^\$(.+?)\s*$', ln.strip())
        if m:
            key = m.group(1).strip()
            p = PRAYERS[lang].get(key) or PRAYERS['Latin'].get(key)
            if p:
                out.extend(p)
                continue
        out.append(ln)
    return out

META = {'Rank', 'Rule', 'Officium', 'Name', 'Comment', '__pre__', 'Rank1960'}
WANTED = ['Prelude', 'Introitus', 'Introitus1', 'OratioL1', 'LectioL1', 'GradualeL1', 'OratioL2', 'LectioL2', 'GradualeL2',
          'OratioL3', 'LectioL3', 'GradualeL3', 'OratioL4', 'LectioL4', 'GradualeL4', 'OratioL5', 'LectioL5', 'GradualeL5',
          'Oratio', 'Lectio', 'Graduale', 'GradualeF', 'GradualeP', 'Tractus', 'Sequentia', 'Evangelium',
          'Offertorium', 'OffertoriumP', 'Secreta', 'Communicantes', 'Communio', 'CommunioP', 'Postcommunio', 'Super populum',
          'Commemoratio Oratio', 'Commemoratio Secreta', 'Commemoratio Postcommunio']


def get_rank(rel):
    f = load_file('Latin', rel)
    if not f or 'Rank' not in f or not f['Rank']:
        return None
    r = f['Rank'][0].split(';;')
    while len(r) < 4:
        r.append('')
    try:
        num = float(r[2])
    except ValueError:
        num = 0
    return [r[0], r[1], num, r[3]]


PASCH = False   # vrai pendant la fabrication des variantes du temps pascal (commun « …p »)


def commune_of(rel):
    f = load_file('Latin', rel) or {}
    rank = get_rank(rel)
    src = None
    # comme Divinum Officium (horascommon.pl, extract_common) : le commun vient du 4e champ du rang (résolu pour 1960)
    if rank and rank[3]:
        m = re.match(r'^(ex|vide)\s+([\w/\-]+)', rank[3].strip(), re.I)
        if m:
            src = m.group(2)
    if src and '/' not in src:
        # « vide C2a » → commun ; « vide Epi1-0a » → messe du temps
        src = ('Commune/' + src) if re.match(r'^C\d', src) else ('Tempora/' + src)
    if src and PASCH and re.match(r'^Commune/C\d', src) and os.path.exists(f'{DO}/horas/Latin/{src}p.txt'):
        src = src + 'p'
    return src


def name_subst(lines, names, sec):
    if not names:
        return lines
    nm = names.get(sec, names.get('', ''))
    if not nm:
        return lines
    return [re.sub(r'\bN\.', nm, ln) for ln in lines]


def file_names(lang, rel):
    f = load_file(lang, rel) or {}
    nm = f.get('Name')
    if not nm and lang != 'Latin':
        return None
    if not nm:
        return None
    d = {}
    for i, ln in enumerate(nm):
        if '=' in ln:
            k, v = ln.split('=', 1)
            d[k.strip()] = v.strip()
        elif ln.strip():
            d.setdefault('', ln.strip())
    return d


def get_sec(lang, rel, sec, depth=0):
    # ordre de Divinum Officium (propers.pl) : la messe elle-même, puis son commun (« ex / vide »),
    # puis, pour une férie, la messe du dimanche (Epi1 et Nat → Epi1-0a, Pent01 → Pent01-0a)
    lines = resolve_section(lang, rel, sec)
    if lines is None and depth < 3:
        com = commune_of(rel)
        if com and com != rel:
            lines = get_sec(lang, com, sec, depth + 1)
    if lines is None and depth == 0:
        m = re.match(r'^Tempora/([A-Za-z]+\d+)-[1-6]\w*$', rel)
        if m:
            name = m.group(1) + '-0'
            if re.match(r'^(Epi1|Nat)', name): name = 'Epi1-0a'
            if name.startswith('Pent01'): name = 'Pent01-0a'
            if os.path.exists(f'{LAT}/Tempora/{name}.txt'):
                lines = get_sec(lang, 'Tempora/' + name, sec, depth + 1)
    return lines


def build_mass(rel):
    res = {'id': rel}
    lat = load_file('Latin', rel)
    if lat is None:
        return None
    rank = get_rank(rel)
    res['rank'] = rank
    res['title'] = (lat.get('Officium') or [''])[0] or (rank[0] if rank else '')
    if not res['title']:
        kk = re.sub(r'^Sancti/', '', rel)
        res['title'] = (calendar.get(kk[:5], {}).get('names') or [''])[0]
    res['rule'] = lat.get('Rule', [])
    res['commune'] = commune_of(rel)
    langs = ['Latin'] + list(VLANGS.values())
    names = {l: file_names(l, rel) for l in langs}
    for l in langs:
        if names[l] is None:
            names[l] = names['Latin']
    texts = {l: {} for l in langs}
    for s in WANTED:
        for lang in langs:
            lines = get_sec(lang, rel, s)
            if lines is None:
                continue
            lines = expand_dollar(lines, lang)
            lines = name_subst(lines, names[lang], s.split(' ')[-1])
            t = '\n'.join(lines).strip()
            if t:
                texts[lang][s] = t
    res['secs'] = texts['Latin']
    res['v'] = {}
    for code, lang in VLANGS.items():
        f = load_file(lang, rel) or {}
        title = (f.get('Officium') or [''])[0]
        sv, fb = {}, []
        for s in res['secs']:
            if s in texts[lang]:
                sv[s] = texts[lang][s]
            elif s in texts['English']:
                sv[s] = texts['English'][s]; fb.append(s)
        res['v'][code] = {'t': title, 's': sv, 'fb': fb}
    return res


def expand_dollar(lines, lang):
    out = []
    for ln in lines:
        m = re.match(r'^\$(.+?)\s*$', ln.strip())
        if m:
            key = m.group(1).strip()
            p = PRAYERS.get(lang, {}).get(key) or PRAYERS['Latin'].get(key)
            if p:
                out.extend(p)
                continue
        out.append(ln)
    return out


masses = {}
missing = []
for rel in sorted(needed):
    try:
        m = build_mass(rel)
    except RecursionError:
        m = None
    if m is None:
        missing.append(rel)
        continue
    masses[rel] = m
print('masses', len(masses), 'missing', len(missing), missing[:20])

# Oraisons composées (« @:Oratio Petri … @:Oratio Pauli » : 25 janv., 22 févr., 30 juin) : en 1960, les deux oraisons
# sont dites (la seconde en commémoraison), seul le « Oremus » intermédiaire est omis.
def raw_section(rel, sec):
    for path in lang_paths('Latin', rel):
        if os.path.exists(path):
            txt = open(path, encoding='utf-8').read().replace('\r', '')
            mm = re.search(r'^\[' + re.escape(sec) + r'\]\n(.*?)(?=^\[|\Z)', txt, re.S | re.M)
            return mm.group(1) if mm else None
    return None

for rel, m in masses.items():
    if not rel.startswith('Sancti/'):
        continue
    for s in ('Oratio', 'Secreta', 'Postcommunio'):
        raw = raw_section(rel, s)
        if not raw:
            continue
        refs = re.findall(r'^@:(' + s + r' \w+)\s*$', raw, re.M)
        if len(refs) < 2:
            continue
        for code, lang in [('la', 'Latin')] + list(VLANGS.items()):
            parts = []
            for ref in refs:
                lines = resolve_section(lang, rel, ref) or (resolve_section('Latin', rel, ref) if code != 'la' else None)
                if lines:
                    parts.append('\n'.join(expand_dollar(lines, lang)).strip())
            if len(parts) == len(refs):
                txt = '\n_\n'.join(parts)
                if code == 'la':
                    m['secs'][s] = txt
                else:
                    m['v'][code]['s'][s] = txt


# temps pascal : un saint pris au commun utilise le commun pascal (« C2ap »…) → variante « <rel>P »
pasch_n = 0
for rel in sorted(needed):
    if not re.match(r'^Sancti/0[3-6]-', rel) or rel not in masses:
        continue
    PASCH = False
    c0 = commune_of(rel)
    PASCH = True
    c1 = commune_of(rel)
    if c1 and c1 != c0:
        _file_cache.clear() if '_file_cache' in globals() else None
        m = build_mass(rel)
        if m:
            m['id'] = rel + 'P'
            masses[rel + 'P'] = m
            pasch_n += 1
    PASCH = False
print('variantes pascales', pasch_n)

# règles des communs (pour le Gloria, le Credo et la préface)
crules = {}
for rel, m in list(masses.items()):
    for paschal in (False, True):
        PASCH = paschal
        c = commune_of(rel[:-1] if rel.endswith('P') and rel[:-1] in masses else rel)
        if c and c not in crules:
            f = load_file('Latin', c) or {}
            crules[c] = f.get('Rule', [])
PASCH = False
print('communs', len(crules))

# dedupe ferias against their Sunday (decided on the Latin text)
for rel, m in masses.items():
    mm = re.match(r'^(Tempora/[A-Za-z]+\d+)-[1-6]\w*$', rel)
    if mm and (mm.group(1) + '-0') in masses:
        base = masses[mm.group(1) + '-0']['secs']
        keep = {k: v for k, v in m['secs'].items() if base.get(k) != v}
        if len(keep) < len(m['secs']):
            m['base'] = mm.group(1) + '-0'
            m['secs'] = keep
            for code, vv in m['v'].items():
                vv['s'] = {k: v for k, v in vv['s'].items() if k in keep}
                vv['fb'] = [k for k in vv['fb'] if k in keep]

# chunking
def chunk_of(rel):
    if rel.startswith('Sancti/'):
        return 'S' + rel[7:9]
    if rel.startswith('Commune/'):
        return 'C'
    m = re.match(r'Tempora/([A-Za-z]+)', rel)
    if m:
        p = m.group(1)
        return 'T' + {'Adv': 'Adv', 'Nat': 'Nat', 'Epi': 'Epi', 'Quadp': 'Quadp', 'Quad': 'Quad', 'Pasc': 'Pasc', 'Pent': 'Pent', 'PentEpi': 'Pent'}.get(p, 'X')
    return 'TX'

for fn in os.listdir(OUT):
    if re.match(r'^(m_|v_|t_|o_).*\.json$', fn) or fn == 'ordo.json':
        os.remove(f'{OUT}/{fn}')
chunks = {}
for rel, m in masses.items():
    chunks.setdefault(chunk_of(rel), {})[rel] = m
for c, d in chunks.items():
    lat = {rel: {k: v for k, v in m.items() if k != 'v'} for rel, m in d.items()}
    json.dump(lat, open(f'{OUT}/m_{c}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for code in VLANGS:
        vd = {rel: m['v'][code] for rel, m in d.items()}
        json.dump(vd, open(f'{OUT}/v_{code}_{c}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
for code in VLANGS:
    json.dump({rel: m['v'][code]['t'] for rel, m in masses.items() if m['v'][code]['t']},
              open(f'{OUT}/t_{code}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
ranks = {rel: [m['rank'], m['title'], '', m['rule'], m['commune']] for rel, m in masses.items()}
with open(f'{OUT}/calendar.json', 'w', encoding='utf-8') as f:
    json.dump({'kal': calendar, 'transfers': transfers, 'tempora': tempora_subst, 'ranks': ranks, 'crules': crules,
               'chunks': {rel: chunk_of(rel) for rel in masses}}, f, ensure_ascii=False, separators=(',', ':'))

# ---------------- Ordinary of the Mass ----------------
def paras(txt):
    txt = txt.replace('\r', '')
    ps = re.split(r'\n\s*\n', txt.strip('\n'))
    return [p.split('\n') for p in ps]

for code, lang in [('la', 'Latin')] + list(VLANGS.items()):
    o = open(f'{DO}/missa/{lang}/Ordo/Ordo.txt', encoding='utf-8').read()
    cp = f'{DO}/missa/{lang}/Ordo/Communio.txt'
    com = open(cp, encoding='utf-8').read() if os.path.exists(cp) else ''
    od = {
        'ordo': paras(o),
        'prayers': {k: v for k, v in (load_file(lang, 'Ordo/Prayers') or {}).items() if k != '__pre__'},
        'prefaces': {k: v for k, v in (load_file(lang, 'Ordo/Prefationes') or {}).items() if k != '__pre__'},
        'communio': com.strip('\n').split('\n') if com else [],
    }
    print('ordo', code, len(od['ordo']), 'prefaces', len(od['prefaces']))
    json.dump(od, open(f'{OUT}/o_{code}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
tot = 0
for fn in sorted(os.listdir(OUT)):
    tot += os.path.getsize(f'{OUT}/{fn}')
print('files', len(os.listdir(OUT)), 'bytes', tot)
