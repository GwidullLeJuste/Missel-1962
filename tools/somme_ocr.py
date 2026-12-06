"""La Somme théologique de saint Thomas, traduction de l'abbé Drioux (Paris, Belin, 1851, 8 tomes) — domaine public.
Texte tiré des scans d'archive.org (lasommethologi0Nthom, PIMS - University of Toronto), lecture automatique corrigée.
Pour chaque article : le titre et la réponse seule (« Il faut répondre que… »), sans les objections, les réponses
aux objections, les « conclusions » ajoutées par le traducteur ni les notes.
Usage : python3 tools/somme_ocr.py DOSSIER   (DOSSIER contient d1.txt … d8.txt = le texte brut de chaque tome)
Sortie : data/livres/st.json"""
import re, sys, json, collections
SRC = sys.argv[1]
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
HDR = re.compile(r'^\s*(\d{1,4}\s+S[O0]MME\b.*|[^a-zàâéèêëîïôûç]{6,}\s\S{1,4}\s*)$')
FN = re.compile(r'^\s*[\(\[l]?\s*[0-9il]{1,2}\s*[\)\]]\s')
QH = re.compile(r'^\s*QUESTI[O0]N\s+([IVXLCl1Î\.]+)\s*$')
AH = re.compile(r'^\s*ARTICLE\s+([IVXLl1Î]+)\s*\.?\s*[—\-–>\s]+(.*)$')
RP = re.compile(r"^\s*Il\s+faut\s+r[ée]pondre\s+(qu|que|à\s+cette)", re.I)
RA = re.compile(r"^\s*Il\s+faut\s+r[ée]pondre\s+(aux?\b|à\s+l)", re.I)
KEEP = re.compile(r'^(être|il|ils|elle|elles|on|à|dessus|dessous|même|mêmes|delà|là|ci|t-|y|en|le|la|les|nous|vous|moi|toi|lui|leur|dire|dedans|devant|bas|haut|saint|sainte|Christ)\b')
def clean_lines(L):
    """enlève les en-têtes de page et les notes de bas de page"""
    out, skip = [], False
    for i, l in enumerate(L):
        if HDR.match(l) and not AH.match(l) and not QH.match(l):
            skip = False; out.append(''); continue
        if skip: continue
        if FN.match(l) and (i == 0 or not L[i - 1].strip()): skip = True; continue
        out.append(l)
    return out
def para(lines):
    P, cur = [], []
    for l in lines + ['']:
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
QH = re.compile(r'^\s*QUESTI\S*\s+([IVXLCl1Î\.]+)\s*$')
AH = re.compile(r'^\s*ART\S*\s+([IVXLl1Î]+)\s*[\.,]?\s*[—\-–>]+\s*(.*)$')
CO = re.compile(r'^\s*CONCLUSI')
def rom2(s): return rom(s.replace('l', 'I'))
arts = []
for v in range(1, 9):
    L = clean_lines(open(f'{SRC}/d{v}.txt', encoding='utf-8').read().split('\n'))
    part = VOLP[v]; q = 0; qt = ''; lasta = 0; i = 0; art = None
    started = False
    while i < len(L):
        l = L[i]
        m = QH.match(l)
        if m:
            n = rom2(m.group(1)); exp = q + 1
            if n == 1 and q > 3 and started: part += 1; exp = 1; q = 0
            if n is None or not (exp <= n <= exp + 3): n = exp
            q = n; lasta = 0; started = True
            j = i + 1; t = []
            while j < len(L) and not L[j].strip(): j += 1
            while j < len(L) and L[j].strip() and not AH.match(L[j]) and len(t) < 4: t.append(L[j]); j += 1
            qt = sp(' '.join(t)); i = j; continue
        m = AH.match(l)
        if m and started:
            a = rom2(m.group(1)); t = [m.group(2)]; j = i + 1
            while not re.search(r'\?\s*$|\)\s*\??\s*$', t[-1]) and j < len(L) and L[j].strip() and len(t) < 4: t.append(L[j]); j += 1
            if a == 1 and lasta > 1: q += 1          # titre de question manqué
            if a is None or not (lasta + 1 <= a <= lasta + 2): a = lasta + 1
            lasta = a; art = {'part': part, 'q': q, 'qt': qt, 'a': a, 't': sp(' '.join(t)), 'v': v}
            i = j; continue
        if CO.match(l) and started:
            # la conclusion du traducteur (un paragraphe), puis la réponse
            j = i
            while j < len(L) and L[j].strip(): j += 1
            body = []; k = j
            while k < len(L):
                x = L[k]
                if AH.match(x) or QH.match(x) or CO.match(x) or RA.match(x): break
                body.append(x); k += 1
            if art is None or art.get('x') is not None:   # titre d'article manqué
                lasta += 1; art = {'part': part, 'q': q, 'qt': qt, 'a': lasta, 't': '', 'v': v}
            art['x'] = para(body); arts.append(art)
            i = k; continue
        i += 1
print(len(arts), collections.Counter(a['part'] for a in arts))
print(sum(1 for a in arts if not a['x']), 'sans réponse', sum(1 for a in arts if not a['t']), 'sans titre')
json.dump(arts, open(f'{SRC}/raw.json', 'w'), ensure_ascii=False)
