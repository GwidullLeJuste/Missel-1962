import os, re, json, unicodedata
SP = '/tmp/claude-0/-home-user/b824e11e-24f8-52ff-b16d-184bf040e2d3/scratchpad'
JG = f'{SP}/jgabc'
OUT = '/home/user/missel/data'

def norm(s):
    s = s.lower().replace('æ', 'ae').replace('œ', 'oe').replace('ǽ', 'ae')
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')
    s = s.replace('j', 'i')
    s = re.sub(r'[^a-z ]+', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def key_words(s, n=3):
    w = norm(s).split()
    return ' '.join(w[:n])

# ---------- GABC index ----------
gabc = {}
PART = {'introitus': 'in', 'graduale': 'gr', 'alleluia': 'al', 'tractus': 'tr', 'offertorium': 'of', 'communio': 'co', 'sequentia': 'seq', 'kyriale': 'ky'}
for fn in os.listdir(f'{JG}/gabc'):
    m = re.match(r'^(\d+)\.gabc$', fn)
    if not m:
        continue
    txt = open(f'{JG}/gabc/{fn}', encoding='utf-8', errors='replace').read().replace('\r', '')
    if '%%' not in txt:
        continue
    head, body = txt.split('%%', 1)
    hd = {}
    for ln in head.split('\n'):
        if ':' in ln:
            k, v = ln.split(':', 1)
            hd[k.strip().lower()] = v.strip().rstrip(';').strip()
    part = PART.get(hd.get('office-part', '').lower())
    plain = body.replace('<sp>V/</sp>', ' VVV ').replace('<sp>R/</sp>', ' RRR ')
    plain = re.sub(r'\([^)]*\)', '', plain)
    plain = re.sub(r'<[^>]+>', '', plain)
    plain = re.sub(r'\{|\}|\*|\|', ' ', plain)
    plain = re.sub(r'\s+', ' ', plain).strip()
    gabc[int(m.group(1))] = {'part': part, 'name': hd.get('name', ''), 'mode': hd.get('mode', ''), 'plain': plain, 'raw': txt}

index = {}
for i, g in gabc.items():
    if not g['part']:
        continue
    p = g['plain']
    if g['part'] == 'al':
        mm = re.search(r'VVV\.?\s*(.*)', p)
        k = key_words(mm.group(1)) if mm else ''
    else:
        k = key_words(p)
    if k:
        index.setdefault((g['part'], k), []).append(i)

# ---------- jgabc proprium ----------
src = open(f'{JG}/propersdata.js', encoding='utf-8').read()
pstart = src.index('var proprium = {')
pend = src.index('var chantID')
proprium = {}
for m in re.finditer(r'^\s{4}"([^"]+)":\s*\{(.*?)^\s{4}\}', src[pstart:pend], re.S | re.M):
    body = m.group(2)
    d = {}
    for mm in re.finditer(r'"(\w+)":\s*("([^"]*)"|[\d]+|\[[^\]]*\])', body):
        k, v = mm.group(1), mm.group(2)
        if v.startswith('"'):
            d[k] = mm.group(3)
        elif v.startswith('['):
            d[k] = [int(x) for x in re.findall(r'\d+', v)]
        else:
            d[k] = int(v)
    proprium[m.group(1)] = d
print('proprium entries', len(proprium))

MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
SUF = ['', 'm', 't', 'w', 'h', 'f', 's']

def jkey(rel):
    m = re.match(r'^Sancti/(\d\d)-(\d\d)', rel)
    if m:
        k = MON[int(m.group(1)) - 1] + str(int(m.group(2)))
        return k
    if rel.startswith('Sancti/10-DU'):
        return 'ChristusRex'
    m = re.match(r'^Tempora/([A-Za-z]+)(\d+)(?:-(\d))?', rel)
    if not m:
        return None
    p, n, d = m.group(1), int(m.group(2)), int(m.group(3)) if m.group(3) else None
    if p == 'Adv':
        if n == 3 and d in (3, 5, 6):
            return 'Adv3' + SUF[d]
        return f'Adv{n}'
    if p == 'Nat':
        if d is not None:
            return 'Nat1' if n == 1 else 'Nat2'
        if n >= 26:
            return 'Dec25_3'
        return 'Jan1'
    if p == 'Epi':
        if n == 1:
            return 'Epi1' if d == 0 else 'Epi1s'
        return f'Epi{n}'
    if p == 'Quadp':
        base = {1: '7a', 2: '6a', 3: '5a'}[n]
        if n == 3 and d in (3, 4, 5, 6):
            return base + SUF[d]
        return base
    if p == 'Quad':
        if 'Feria' not in rel and n == 5 and d == 5:
            return 'Quad5f'
        return f'Quad{n}' + (SUF[d] if d else '')
    if p == 'Pasc':
        if n == 0:
            return 'Pasc0' + (SUF[d] if d else '')
        if n == 5 and d is not None and d >= 4:
            return 'Asc'
        if n == 6:
            if d == 6:
                return 'Pasc6s'
            if d and d < 6:
                return 'Asc'
            return 'Pasc6'
        if n == 7:
            return 'Pent0' + (SUF[d] if d else '')
        return f'Pasc{n}'
    if p == 'Pent':
        if n == 1:
            if d == 4:
                return 'CorpusChristi'
            return 'Pent1' if d == 0 else 'Pent1w'
        if n == 2 and d == 5:
            return 'SCJ'
        return f'Pent{n}'
    if p == 'PentEpi':
        return f'PentEpi{n}'
    if rel.startswith('Tempora/093-'):
        return {3: 'EmbWedSept', 5: 'EmbFriSept', 6: 'EmbSatSept'}.get(d)
    return None

COMMONS_REF = {}

def prop_ids(key):
    if not key or key not in proprium:
        return {}
    d = dict(proprium[key])
    out = {}
    ref = d.get('ref')
    base = prop_ids(ref) if ref and ref != key else {}
    for part in ('in', 'gr', 'al', 'tr', 'of', 'co', 'seq'):
        v = d.get(part + 'ID')
        if v is None:
            v = base.get(part)
        if v is not None and v != 0:
            out[part] = v
    return out


def text_lines(t):
    return [re.sub(r'^(v\.|V\.|R\.)\s*', '', l).strip() for l in (t or '').split('\n') if l.strip() and not l.startswith('!') and not l.startswith('&')]


def find(part, text):
    k = key_words(text)
    ids = index.get((part, k))
    if not ids:
        k2 = key_words(text, 2)
        cand = [v for (p, kk), v in index.items() if p == part and kk.startswith(k2) and len(k2) > 6]
        ids = cand[0] if cand else None
    return ids[0] if ids else None


def grad_parse(t):
    """Return (gradual_incipit, [alleluia verses])"""
    ls = text_lines(t)
    if not ls:
        return None, []
    grad = None
    verses = []
    i0 = 0
    if not norm(ls[0]).startswith('alleluia alleluia'):
        grad = ls[0]
        for j, l in enumerate(ls):
            if 'alleluia alleluia' in norm(l)[-25:] or norm(l) == 'alleluia alleluia':
                i0 = j + 1
                break
        else:
            return grad, []
    else:
        i0 = 1
    for l in ls[i0:]:
        verses.append(l)
    return grad, verses


def build(masses):
    out = {}
    used = set()
    stats = {'prop': 0, 'match': 0, 'none': 0}
    for rel, m in masses.items():
        secs = m['secs']
        key = jkey(rel)
        ids = prop_ids(key)
        r = {}
        # Texts based matching for verification / fallback
        def la(s):
            return (secs.get(s) or {}).get('la', '')
        cand = {}
        if la('Introitus'):
            cand['in'] = find('in', text_lines(la('Introitus'))[0])
        if la('Offertorium'):
            cand['of'] = find('of', text_lines(la('Offertorium'))[0])
        if la('Communio'):
            cand['co'] = find('co', text_lines(la('Communio'))[0])
        g, vs = grad_parse(la('Graduale'))
        if g:
            cand['gr'] = find('gr', g)
        if vs:
            cand['al'] = find('al', vs[0])
        if la('Tractus'):
            cand['tr'] = find('tr', text_lines(la('Tractus'))[0])
        if la('Sequentia'):
            cand['seq'] = find('seq', text_lines(la('Sequentia'))[0])
        gp, vps = grad_parse(la('GradualeP'))
        alp = [find('al', v) for v in vps[:2]]
        alp = [a for a in alp if a]
        # Combine: prefer text match when text exists (it follows the actual texts), else proprium id
        for part in ('in', 'gr', 'al', 'tr', 'seq', 'of', 'co'):
            v = cand.get(part) or None
            if v:
                stats['match'] += 1
            elif part in ids and ((part in ('gr', 'al') and la('Graduale')) or (part == 'tr' and (la('Tractus') or 'Tractus' in la('Graduale'))) or
                                  (part == 'in' and la('Introitus')) or (part == 'of' and la('Offertorium')) or (part == 'co' and la('Communio')) or (part == 'seq' and la('Sequentia'))):
                v = ids[part]
                stats['prop'] += 1
            if v:
                r[part] = v
                used.update(v if isinstance(v, list) else [v])
        # Lent: Graduale section in tempora contains tract after gradual
        if 'tr' not in r and 'tr' in ids and 'Tractus' in m['secs'].get('Graduale', {}).get('la', '') :
            r['tr'] = ids['tr']; used.update(ids['tr'] if isinstance(ids['tr'], list) else [ids['tr']])
        if 'tr' not in r and 'tr' in ids and re.match(r'^Tempora/(Quad|Quadp)', rel):
            r['tr'] = ids['tr']; used.update(ids['tr'] if isinstance(ids['tr'], list) else [ids['tr']])
        if alp:
            r['alP'] = alp
            used.update(alp)
        if r:
            out[rel] = r
        else:
            stats['none'] += 1
    print(stats)
    return out, used


if __name__ == '__main__':
    masses = {}
    for fn in os.listdir(OUT):
        if fn.startswith('m_'):
            masses.update(json.load(open(f'{OUT}/{fn}', encoding='utf-8')))
    for rel, m in masses.items():
        m['secs'] = {k: (v if isinstance(v, dict) else {'la': v}) for k, v in m['secs'].items()}
    for rel, m in masses.items():
        if m.get('base') and m['base'] in masses:
            secs = dict(masses[m['base']]['secs']); secs.update(m['secs']); m['secs'] = secs
    cmap, used = build(masses)
    # ordinary
    od = open(f'{JG}/ordinarydata.js', encoding='utf-8').read()
    ordinary = []
    for blk in re.split(r'\},\s*\{\s*season', od.split('var massOrdinary = [', 1)[1].split('];')[0]):
        e = {}
        mm = re.search(r'season:?\s*"([^"]*)"', blk); e['season'] = mm.group(1) if mm else ''
        mm = re.search(r'name:\s*"([^"]*)"', blk); e['name'] = mm.group(1) if mm else ''
        for part in ('kyrie', 'gloria', 'sanctus', 'agnus', 'benedicamus'):
            mm = re.search(part + r':\s*\[?\s*\{\s*id:\s*(\d+)\s*,\s*name:\s*"([^"]*)"', blk)
            if mm:
                e[part] = [int(mm.group(1)), mm.group(2)]
        mm = re.search(r'ite:\s*\[?\s*\{\s*id:\s*(\d+)\s*,\s*name:\s*"([^"]*)"', blk)
        if mm:
            e['ite'] = [int(mm.group(1)), mm.group(2)]
        if e.get('kyrie'):
            ordinary.append(e)
    credo = [[int(a), b] for a, b in re.findall(r'\{id:\s*(\d+),\s*name:\s*"(Credo [IVX]+)"\}', od)]
    print('ordinary masses', len(ordinary), 'credos', credo)
    for e in ordinary:
        for part in ('kyrie', 'gloria', 'sanctus', 'agnus', 'benedicamus', 'ite'):
            if part in e:
                used.add(e[part][0])
    for c in credo:
        used.add(c[0])
    extra = {'asperges': 497, 'vidi': 958, 'prefSol': 7674, 'prefFer': 7675, 'itePasc': 2988}
    used.update(extra.values())
    missing = [u for u in used if u not in gabc]
    print('used gabc', len(used), 'missing', missing[:20])
    def split_alt(raw):
        """Ite où « Deo gratias » est écrit sous le texte : deux lignes distinctes, Ite puis R/. Deo gratias."""
        if '%%' not in raw:
            return raw
        head, body = raw.split('%%', 1)
        toks = re.findall(r'(\s*)([^\s(\[]*)\[([^\]]*)\]\(([^)]*)\)', body)
        if not toks:
            return raw
        clef = re.match(r'\s*(\([cf]b?\d\))', body)
        clef = clef.group(1) if clef else '(c4)'
        # ligne latine : les mots sont séparés par des espaces dans la source
        l1 = ''
        for k, (ws, t, a, n) in enumerate(toks):
            l1 += (' ' if (ws and k) else '') + t.rstrip('-') + '(' + n + ')'
        # ligne « Deo gratias » : le tiret final indique que le mot continue
        l2 = ''
        for k, (ws, t, a, n) in enumerate(toks):
            l2 += a.rstrip('-') + '(' + n + ')' + ('' if a.endswith('-') else ' ')
        l2 = l2.strip()
        return head + '%%\n' + clef + ' ' + l1 + ' (::)\n<sp>R/</sp>. ' + l2 + ' (::)\n'
    store = {u: split_alt(gabc[u]['raw']) for u in used if u in gabc}
    # chunk gabc by id buckets
    buckets = {}
    for u, raw in store.items():
        buckets.setdefault(u // 250, {})[u] = raw
    for b, d in buckets.items():
        json.dump(d, open(f'{OUT}/g_{b}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump({'map': cmap, 'ordinary': ordinary, 'credo': credo, 'extra': extra, 'buckets': 250,
               'meta': {u: [gabc[u]['part'], gabc[u]['name'], gabc[u]['mode']] for u in store}},
              open(f'{OUT}/chants.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    tot = sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT) if f.startswith('g_'))
    print('gabc bytes', tot, 'files', len(buckets))
