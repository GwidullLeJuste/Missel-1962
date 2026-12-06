"""La Somme théologique de saint Thomas, traduction de l'abbé Drioux (Paris, Belin, 1851, 8 tomes) — domaine public.
Texte tiré des scans d'archive.org (lasommethologi0Nthom, PIMS - University of Toronto), lecture automatique corrigée.
Pour chaque article : le titre et la réponse seule (« Il faut répondre que… »), sans les objections, les réponses
aux objections, les « conclusions » ajoutées par le traducteur ni les notes.
Usage : python3 tools/somme_ocr.py DOSSIER   (DOSSIER contient d1.txt … d8.txt = le texte brut de chaque tome)
Sortie : data/livres/st.json"""
import re, sys, json, collections, os, difflib
SRC = sys.argv[1]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); _a = sys.argv; sys.argv = sys.argv[:1]
import livres_ocr as LO
sys.argv = _a
PARTS = ['Première partie', 'Première section de la deuxième partie', 'Deuxième section de la deuxième partie', 'Troisième partie', 'Supplément de la troisième partie']
NQ = [119, 114, 189, 90, 99]
# tome -> partie au début du tome
VOLP = {1: 0, 2: 0, 3: 1, 4: 2, 5: 2, 6: 3, 7: 3, 8: 4}
ROM = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100}
def rom(s):
    s = s.upper().replace('1', 'I').replace('J', 'I').replace('Î', 'I').strip('. ')
    if not s or any(c not in ROM for c in s): return None
    n = 0
    for i, c in enumerate(s):
        v = ROM[c]; n += -v if i + 1 < len(s) and ROM[s[i + 1]] > v else v
    return n
sp = lambda s: re.sub(r'\s+', ' ', s).strip()
HDR = re.compile(r'^\s*(\S{1,4}\s+S[O0]MME\s+T.*|[^a-zàâéèêëîïôûç]{6,}\s\S{1,4}\s*)$')
FN = re.compile(r'^\s*([\(\[{]\s*\S{1,3}\s*[\)\]}]?|[\(\[{|!]?\s*[^\s]{1,2}\s*[\)\]}])\s')
QH = re.compile(r'^\s*QUESTI[O0]N\s+([IVXLCl1Î\.]+)\s*$')
AH = re.compile(r'^\s*ARTICLE\s+([IVXLl1Î]+)\s*\.?\s*[—\-–>\s]+(.*)$')
RP = re.compile(r"^\s*Il\s+faut\s+r[ée]pondre\s+(qu|que|à\s+cette)", re.I)
RA = re.compile(r"^\s*\S{1,3}\s+faut\s+r\S{0,2}pondre\s+(aux?\b|à\s+l|\S{1,4}\s*(premier|second|deuxi|troisi|quatri|cinqui|sixi|septi|huiti|dernier)|\S*\s*objections)", re.I)
KEEP = re.compile(r'^(être|il|ils|elle|elles|on|à|dessus|dessous|même|mêmes|delà|là|ci|t-|y|en|le|la|les|nous|vous|moi|toi|lui|leur|dire|dedans|devant|bas|haut|saint|sainte|Christ)\b')
def clean_lines(L):
    """enlève les en-têtes de page et les notes de bas de page"""
    out, skip = [], False
    for i, l in enumerate(L):
        if HDR.match(l) and not AH.match(l) and not QH.match(l):
            skip = False; out.append(''); continue
        if skip and (QH.match(l) or AH.match(l) or re.match(r'^\s*CONCLUSI', l) or re.match(r'^[^a-zàâéèêîôûç]{0,3}[A-ZÉ].{10,}\s\d{1,3}\s*$', l) and sum(c.isupper() for c in l) > len(l.strip()) / 2): skip = False
        if skip: continue
        if FN.match(l) and (i == 0 or not L[i - 1].strip()): skip = True; continue
        out.append(l)
    return out
def junk(l):
    w = re.findall(r'[A-Za-zÀ-ÿ]+', l)
    if len(w) < 4: return False
    bad = sum(1 for x in w if len(x) > 2 and not LO.known(x.lower()) and not LO.known(x.lower().rstrip('-')))
    return (len(w) >= 6 and bad > len(w) * .5) or len(re.findall(r'[|!^<>{}~;:]', l)) > 4
def para(lines):
    P, cur = [], []
    for l in [l for l in lines if not junk(l)] + ['']:
        if not l.strip():
            if cur: P.append(cur); cur = []
        else: cur.append(l.strip())
    res = []
    for p in P:
        s = ''
        for l in p:
            if s.endswith('-'):
                w = l.split(' ')[0]
                s = s + l if KEEP.match(w) else s[:-1] + l
            else: s = (s + ' ' + l) if s else l
        s = sp(s)
        s = re.sub(r'\s*[\(\[]\s*[0-9il]{1,2}\s*[\)\]]', '', s)   # appels de note
        s = s.replace(' ,', ',').replace(' .', '.')
        s = re.sub(r'\s*([;:?!])', r' \1', s).replace('  ', ' ')
        s = re.sub(r"(\w)'(\w)", r'\1’\2', s)
        res.append(s)
    return res
QH = re.compile(r'^\s*QUESTI\S*\s+([IVXLCl1Îfïi!J\. ]+?)\s*[:.,;!]?\s*$')
AH = re.compile(r'^\s*ART\S*\s+([IVXLl1Îi]+)\s*[\.,]?\s*[—\-–>]+\s*(.*)$')
RPP = re.compile(r'^\S{1,3}\s+faut\s+(?=(donc\s+)?r)')
CO = re.compile(r'^\s*CONCLUSI')
def rom2(s):
    s = re.sub(r'[\s.]', '', s)
    for a, b in (('l', 'I'), ('f', 'I'), ('ï', 'I'), ('!', 'I'), ('i', 'I')): s = s.replace(a, b)
    if s == 'L': return 1
    if s.endswith('IL') and len(s) <= 5: s = s[:-1] + 'I'     # « XIL » = XII, « IL » = II
    return rom(s)
RL = re.compile(r"^\s*\S{1,3}\s+faut\s+(donc\s+)?r\S{0,2}pondre\s+(qu|que|absolument|à\s+cette|d’abord|d'abord|en\s|avec)", re.I)
def grab(L, k):
    body = [L[k]]; k += 1
    while k < len(L):
        x = L[k]
        if AH.match(x) or QH.match(x) or CO.match(x) or RA.match(x) or RL.match(x): break
        body.append(x); k += 1
    x = para(body)
    if x: x[0] = RPP.sub('Il faut ', x[0], 1)
    return x, k
arts = []; qinfo = {}
part = 0; q = 0; qt = ''; lasta = 0
for v in range(1, 9):
    L = open(f'{SRC}/d{v}.txt', encoding='utf-8').read().split('\n')
    # la table des matières en fin de tome
    end = next((k for k in range(3000, len(L)) if re.match(r'^\s*TABLE\s+DES\s+\S*TI', L[k])), len(L))
    L = clean_lines(L[:end])
    if VOLP[v] > part: part = VOLP[v]; q = 0; lasta = 0
    i = 0; art = None; started = False; lastqh = 0
    def new(t=''):
        global lasta, art
        lasta += 1; art = {'part': part, 'q': q, 'qt': qt, 'a': lasta, 't': t, 'v': v, 'x': None}; arts.append(art)
    while i < len(L):
        l = L[i]
        m = QH.match(l)
        if m:
            n = rom2(m.group(1)); exp = q + 1
            if n == 1 and part < 4 and q >= NQ[part] - 6: part += 1; exp = 1; q = 0
            if part == 4 and q >= NQ[4]: break      # appendices du tome 8
            if n is None or not (exp <= n <= exp + 3): n = exp
            q = n; lasta = 0; started = True; art = None; lastqh = i
            j = i + 1; t = []
            while j < len(L) and not L[j].strip(): j += 1
            while j < len(L) and L[j].strip() and not AH.match(L[j]) and len(t) < 4: t.append(L[j]); j += 1
            qt = sp(' '.join(t))
            # le sommaire : « … on peut faire N questions : 1° … ? — 2° … ? »
            k = j; intro = []
            while k < len(L) and k < j + 40 and not AH.match(L[k]) and not CO.match(L[k]): intro.append(L[k]); k += 1
            it = ' '.join(para(intro)); qitems = []
            if ':' in it:
                body = it[it.index(':') + 1:]
                for x in re.split(r'\s[—–]\s?|\s-\s|\?\s*[—–-]', body):
                    x = re.sub(r'^\s*[\dIlirz]{1,2}\s*[°"\'’^o»]+\s*|^\s*\d{1,2}\s+', '', x).strip(' .;')
                    if len(x) > 6: qitems.append(x.rstrip(' ?') + ' ?')
            qinfo[(part, n)] = qitems
            i = j; continue
        if re.match(r'^\s*PREMI\S*\s+SECTION\s*$', l) and part == 0 and q > 100: part = 1; q = 0; lasta = 0
        if not started: i += 1; continue
        # sommaire d'une question dont le titre « QUESTION … » a été mal lu
        if lasta > 0 and i - lastqh > 12 and re.search(r'questions?\b', l) and not AH.match(l):
            j = i; blk = []
            while j > 0 and L[j - 1].strip(): j -= 1
            k = j
            while k < len(L) and L[k].strip() and k < j + 12: blk.append(L[k]); k += 1
            b = ' '.join(blk)
            if re.search(r'(on peut faire|se présentent|à examiner|il y a|nous avons)[^.]{0,40}questions?\s*:', b) and re.search(r'[2-9]\s*[°"\'’^o]', b):
                q += 1; lasta = 0; art = None
                t = []; h = j - 1
                while h > 0 and not L[h].strip(): h -= 1
                while h > 0 and L[h].strip() and len(t) < 3: t.insert(0, L[h]); h -= 1
                qt = sp(' '.join(t)); qinfo[(part, q)] = []
                i = k; lastqh = i; continue
        m = AH.match(l)
        if m:
            a = rom2(m.group(1)); t = [m.group(2)]; j = i + 1
            while not re.search(r'\?\s*$|\)\s*\??\s*$', t[-1]) and j < len(L) and len(t) < 4:
                if not L[j].strip():
                    if j + 1 < len(L) and sum(c.isupper() for c in L[j + 1]) > len(L[j + 1].strip()) / 3 and not RL.match(L[j + 1]): j += 1; continue
                    break
                t.append(L[j]); j += 1
            nq = len(qinfo.get((part, q)) or [])
            if (a == 1 and lasta > 1) : q += 1; lasta = 0; qinfo[(part, q)] = []   # titre de question manqué
            if a is not None and lasta + 1 < a <= lasta + 2: lasta = a - 1
            new(sp(' '.join(t))); i = j; continue
        if CO.match(l):
            if art is None or art['x'] is not None or art.get('co'): new()
            j = i
            while j < len(L) and L[j].strip(): j += 1
            art['co'] = j; i = j; continue
        if RL.match(l):
            if art is None or art['x'] is not None: new()
            art['x'], i = grab(L, i); continue
        i += 1
        # réponse illisible : on prend le paragraphe après la conclusion
    for a in arts:
        if a['v'] == v and a['x'] is None and a.get('co'):
            x = para(L[a['co']:a['co'] + 60]); a['x'] = x[:1] if x and len(x[0]) > 200 else []
arts = [a for a in arts if a['x']]
for a in arts: a.pop('co', None)
ok = 0
for a in arts:
    it = qinfo.get((a['part'], a['q'])) or []
    if a['a'] <= len(it): a['ti'] = it[a['a'] - 1]; ok += 1
print(ok, 'titres pris dans le sommaire')
print(len(arts), collections.Counter(a['part'] for a in arts))
print(sum(1 for a in arts if not a['t']), 'sans titre')
json.dump(arts, open(f'{SRC}/raw.json', 'w'), ensure_ascii=False)

# ---------------------------------------------------------------- nettoyage et livre final
# vocabulaire du livre lui-même (termes de théologie absents du dictionnaire)
cnt = collections.Counter(w for a in arts for p in a['x'] for w in re.findall(r'[a-zà-ÿœæ]{3,}', p))
LO.EXTRA |= {w for w, n in cnt.items() if n >= 6}
caps = collections.Counter(m for a in arts for p in a['x'] for m in re.findall(r'(?<=[a-zà-ÿ,;] )([A-ZÉÈ][a-zà-ÿ]+)', p))
VOC = sorted((w for w, n in cnt.items() if n >= 6), key=lambda w: -cnt[w])[:15000]
CAPS = {w.lower(): w for w, n in caps.items() if n >= 8 and len(w) > 3 and cnt.get(w.lower(), 0) * 3 < n}
def head(t):
    """titre en capitales mal lues → phrase normale"""
    t = re.sub(r'\s*[\(\[{]\s*\S{0,3}\s*[\)\]}]\s*', ' ', t)
    t = re.sub(r"[^\w\s’'?,;:\-«»]", ' ', t)
    t = LO.fixtext(sp(t.lower().replace("'", '’')))
    t = re.sub(r'[a-zà-ÿ]{4,}', lambda m: m.group(0) if LO.known(m.group(0)) else (difflib.get_close_matches(m.group(0), VOC, 1, .75) or [m.group(0)])[0], t)
    t = re.sub(r'\b([a-zà-ÿ]+)\b', lambda m: CAPS.get(m.group(1), m.group(1)), t)
    t = t.strip(' .,;:-')
    if not t.endswith('?') and re.search(r'^(est|y a|doit|peut|faut|a-t|dieu|le|la|les|l’|un|une)', t, re.I) and '-' in t: t += ' ?'
    t = re.sub(r'\s*\?\s*\??$', ' ?', t)
    return t[:1].upper() + t[1:]
ORD = ['première', 'deuxième', 'troisième']
def qtitle(a):
    t = a['qt']
    if not t or re.match(r'^(après|nous|a l|à l|pour|sur|il|on )', t, re.I) or len(t) > 110: return ''
    return head(t).rstrip(' ?') if re.search(r'\b[A-ZÉÈ]{2,}\b', t) else LO.fixtext(t).strip(' .')
PN = ['Ire partie', 'Ia IIae', 'IIa IIae', 'IIIa pars', 'Supplément']
ch = []
for a in arts:
    x0 = []
    for p in a['x']:   # paragraphes coupés par une ligne vide du scan
        if x0 and not re.search(r'[.!?:»)]\s*$', x0[-1]) and re.match(r'^[a-zà-ÿ(),;]', p): x0[-1] += ' ' + p.lstrip(')(')
        else: x0.append(p)
    x = [LO.fixtext(p) for p in x0]
    for k, p in enumerate(x):   # fautes de lecture fréquentes dans ce scan (f lu l, û lu O…)
        for a_, b_ in ((r'\blin\b', 'fin'), (r'\blins\b', 'fins'), (r'\beOt\b', 'eût'), (r'\btut\b', 'fût'), (r'\bDieUy?\b', 'Dieu,'), (r'\b6 (?=Dieu|Seigneur)', 'ô '),
                       (r'(?<!au-)\bdelà\b', 'de là'), (r'\bmôme\b', 'même'), (r'\bmômes\b', 'mêmes'), (r'\bl’ail\b', 'l’œil'), (r'\bcelte\b', 'cette'), (r'\bnomhre\b', 'nombre')):
            p = re.sub(a_, b_, p)
        x[k] = p.replace('Dieu,,', 'Dieu,')
    # restes : réponse aux objections ou note du traducteur mêlée au texte (deux colonnes lues comme une seule)
    for k, p in enumerate(x):
        m = re.search(r'\b\S{1,3} faut r\S{0,2}pondre \S{0,4} ?(au |aux |premier|second|deuxi|troisi|objection)', p)
        if m and (k or m.start() > 30): x = x[:k] + ([p[:m.start()].rstrip(' I|!')] if m.start() > 30 else []); break
    for k, p in enumerate(x):   # sommaire de la question suivante (titre mal lu)
        if re.search(r'questions? (se présentent|sont à examiner)|on peut faire \S+ questions|(nous avons|il y a) \S+ questions', p): x = x[:k]; break
    if x: x[0] = re.sub(r'^\S{0,4}\s*!?\s*faut\s+r\S{0,2}pondre', 'Il faut répondre', x[0])
    x = [p for p in x if not re.search(r'[Ss]aint Thomas|\(V\. |Summ\.|concile de Trente|Calvin|Luther|Bellarmin|Suarez|Bossuet|Drioux|traduction', p)]
    x = [p for p in x if len(p) > 1]
    if not x or len(' '.join(x)) < 120: continue
    raw = re.sub(r'\s*[\(\[{]\s*\S{0,3}\s*[\)\]}]?\s*$', '', a['t'].strip())
    t = head(a['t']) if len(a['t']) > 8 else ''
    whole = bool(re.search(r'\?\s*$', raw)) or not re.search(r'\b(de|la|des|les|le|du|à|a|et|ou|son|sa|ses|un|une|dans|sur|par|pour|en|que|qui|au|aux|est|sont|plus|ce|cette|il|elle|ne|d|l|qu|sous|avec|entre|sans|selon|vers|chez|contre|après|avant|ni|mais|leur|leurs|nos|notre|son|ses)[’\s]*$', t.rstrip(' ?'), re.I)
    if not whole: t = t.rstrip(' ?') + '…'
    bad = sum(1 for w in re.findall(r'[a-zà-ÿ]{2,}', t.lower()) if not LO.known(w)) if t else 9
    ti = re.sub(r'^.{8,}\s:\s*[1Il]\S{0,2}\s+', '', LO.fixtext(a['ti'])) if a.get('ti') and len(a['ti']) > 14 else ''
    if ti and (bad > 1 or not whole or len(t) < 12): t = ti
    t = re.sub(r'^[«»\s"\']+(?=\w)', '', t); t = re.sub(r'^([a-zà-ÿ])', lambda m: m.group(1).upper(), t)
    if not t: t = 'Article ' + str(a['a'])
    qt = qtitle(a); qt = qt[:1].upper() + qt[1:]
    t = re.sub(r'\s+([?!:;])', '\u202f\\1', t); qt = re.sub(r'\s+([?!:;])', '\u202f\\1', qt)
    ch.append({'p': PARTS[a['part']] + ' · question ' + str(a['q']) + (' : ' + qt if qt else ''), 'r': PARTS[a['part']] + ' · q. ' + str(a['q']) + ', art. ' + str(a['a']), 't': t, 'x': x})
D = {'t': 'Somme théologique', 'a': 'Saint Thomas d’Aquin',
     'src': 'Saint Thomas d’Aquin, Somme théologique, traduction de l’abbé Drioux, Paris, Eugène Belin, 1851-1854, 8 tomes — domaine public ; pour chaque article, la réponse seule (« Il faut répondre que… »), sans les objections ni les notes ; texte tiré des scans d’archive.org (exemplaire PIMS, Université de Toronto), lecture automatique corrigée, à relire. Quelques articles illisibles sur le scan manquent',
     'ch': ch}
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data/livres/st.json')
json.dump(D, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(ch), 'articles →', OUT, os.path.getsize(OUT) // 1024, 'Ko')
