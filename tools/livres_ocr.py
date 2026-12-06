#!/usr/bin/env python3
"""Livres tirés de scans d'archive.org (texte « djvu.txt » issu de la lecture automatique des pages) — domaine public.

Usage :
  python3 tools/livres_ocr.py td TOME4.txt TOME5.txt   # Traité de l'amour de Dieu (éd. d'Annecy, 1894)
  python3 tools/livres_ocr.py pc TEXTE.txt   # Catéchisme de saint Pie X (Grand catéchisme, trad. de 1906)
  python3 tools/livres_ocr.py ab TEXTE.txt   # Caussade, L'Abandon à la Providence divine (éd. Ramière, Paris, Périsse, 1874)

TEXTE.txt = le texte brut de l'ouvrage (https://archive.org/stream/<id>/<id>_djvu.txt, balise <pre>).
Nettoyage : en-têtes et numéros de page, notes de bas de page, renvois (1), mots coupés en fin de ligne,
paragraphes coupés par les changements de page, accents mal lus (« étre » → « être »), « Pâme » → « l’âme »,
mots collés (« lessensn’apercoivent » → « les sens n’aperçoivent ») — avec un dictionnaire français
(pyspellchecker : pip install pyspellchecker). Le résultat reste à relire : la lecture automatique laisse des fautes.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from livres import th_cut, plain, cap  # noqa: E402

try:
    from spellchecker import SpellChecker
    SP = SpellChecker(language='fr', distance=1)
    WF = SP.word_frequency
except ImportError:
    SP = None

ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
       'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV', 'XXVI', 'XXVII', 'XXVIII', 'XXIX', 'XXX', 'XXXI', 'XXXII', 'XXXIII', 'XXXIV', 'XXXV', 'XXXVI',
       'XXXVII', 'XXXVIII', 'XXXIX', 'XL', 'XLI', 'XLII', 'XLIII', 'XLIV', 'XLV', 'XLVI', 'XLVII', 'XLVIII', 'XLIX', 'L']
EXTRA = set('''cœur cœurs sœur sœurs œuvre œuvres œil vœu vœux œuvrer abime abimes plait connait connaitre maitre maitres maitresse paraitre parait
reconnait reconnaitre aujourd jusqu lorsqu quoiqu quelqu puisqu presqu étais complétement piége piéges siége sécheresses amertumes désolations
impuissances langueurs divinise sanctifie sanctifient suavement amoureusement fiat ibid etc quiétisme austérités adversités sublimité
théotime theotime'''.split())
FIX = {'Ia': 'la', 'Ic': 'le', 'Ie': 'le', 'fa': 'la', 'peul': 'peut', 'fout': 'tout', 'grâcæ': 'grâce', 'Trinile': 'Trinité', 'Patrr': 'Pater', 'sil': 's’il', 'Sil': 'S’il', 'poiu': 'pour', 'c3': 'ce', 'hiens': 'biens', 'civin': 'divin', 'congolations': 'consolations', 'Mêrre': 'Même', 'Sûüpport': 'Support', 'ordison': 'oraison', 'obseur': 'obscur', 'eneffet': 'en effet', '11 n’y': 'Il n’y', 'I]': 'Il', '1l': 'Il', 'jui': 'lui', 'Jui': 'Lui', 'done': 'donc', 'n0s': 'nos', 'v0s': 'vos', 'Zoxnne': 'bonne', 'Aïmez': 'Aimez', 'aïmez': 'aimez', 'Impos- Sible': 'Impossible',
       'evænouir': 'évanouir', 'maïi- tres': 'maîtres', 'lé': 'le', 'ét': 'et', 'etles': 'et les', 'àme': 'âme', 'àmes': 'âmes', 'gràce': 'grâce',
       'trés': 'très', 'Trés': 'Très', 'méme': 'même', 'mémes': 'mêmes', 'étre': 'être', 'Étre': 'Être'}
FW = set('et de le la les me se ne que est une un des du ses mes ces qui en il elle nous vous'.split())
ACC = {'e': 'eéèêë', 'é': 'eéèê', 'è': 'eéèê', 'ê': 'eéèê', 'ë': 'eë', 'a': 'aàâ', 'à': 'aàâ', 'â': 'aàâ', 'u': 'uùûü', 'ù': 'uùû', 'û': 'uùû', 'ü': 'uüû',
       'i': 'iîï', 'î': 'iîï', 'ï': 'iïî', 'o': 'oô', 'ô': 'oô', 'c': 'cç', 'ç': 'cç'}


def known(w):
    lw = w.lower()
    return lw in EXTRA or (SP is not None and lw in WF)


def freq(w):
    return WF[w.lower()] if SP is not None and w.lower() in WF else 0


def keepcase(src, w):
    return w[:1].upper() + w[1:] if src[:1].isupper() else w


def accents(w):
    """variantes d'accents (deux lettres changées au plus) ; la plus fréquente qui existe."""
    lw = w.lower(); best = None
    idx = [i for i, ch in enumerate(lw) if ch in ACC]
    if len(idx) > 9: return None
    cands = {lw}
    for _ in range(2):
        nxt = set()
        for c in cands:
            for i in idx:
                for r in ACC[c[i]]:
                    nxt.add(c[:i] + r + c[i + 1:])
        cands |= nxt
    for c in cands:
        if c != lw and known(c) and (best is None or freq(c) > freq(best)): best = c
    return keepcase(w, best) if best else None


def segment(w):
    """mot collé → mots du dictionnaire (au moins 2 lettres, sauf a, à, y, ô)."""
    n = len(w); lw = w.lower(); best = [None] * (n + 1); best[0] = []
    for i in range(1, n + 1):
        for j in range(max(0, i - 18), i):
            if best[j] is None: continue
            p = lw[j:i]
            if (len(p) >= 2 or p in ('a', 'à', 'y', 'ô')) and known(p):
                cand = best[j] + [w[j:i]]
                if best[i] is None or len(cand) < len(best[i]): best[i] = cand
    return best[n]


def fixword(w):
    if w in FIX: return FIX[w]
    if not SP or known(w) or len(w) < 3 or not re.search(r'[a-zà-ÿ]', w): return w
    if w[:1].isupper() and not w.isupper() and len(w) > 3 and w[1:].islower() and w[0] not in 'P':
        pass  # nom propre probable : on n'y touche que si une variante d'accent existe
    if w[0] in 'P' and len(w) > 2 and w[1] in 'aàâeéèêiîoôuûhœ' and known(w[1:]) and not known(w):
        return 'l’' + w[1:]
    w2 = w.replace('îi', 'î').replace('ïi', 'î').replace('àä', 'â').replace('ä', 'â').replace('âÂ', 'â').replace('J', 'l') if not w[:1] == 'J' else w
    if w2 != w and known(w2): return w2
    if w2 != w:
        a = accents(w2)
        if a: return a
    m = re.match(r'^(l|d|qu|j|s|n|m|t|c|L|D|Qu|J|S|N|M|C)([aàâeéèêiîoôuûhœy].*)$', w)
    if m and known(m.group(2)) and len(m.group(2)) > 1: return m.group(1) + '’' + m.group(2)
    a = accents(w)
    if a: return a
    if w[0] in 'P' and len(w) > 3 and w[1] in 'aàâeéèêiîoôuûhœ':
        a = accents(w[1:])
        if a: return 'l’' + a.lower()
    if len(w) >= 6 and w.islower():
        c = SP.candidates(w)
        if c and len(c) == 1:
            c = next(iter(c))
            if c != w and known(c): return c
    if len(w) >= 4 and w.islower():
        s = segment(w)
        if s and len(s) <= max(2, len(w) // 4) and all(len(p) > 1 for p in s) and (len(w) >= 10 or s[0] in FW or s[-1] in FW): return ' '.join(s)
    return w


def fixtext(s):
    s = s.replace("'", '’').replace('’’', '’')
    s = re.sub(r'^(?:I[\]1l]?|11) (?=[a-zà-ÿ])', 'Il ', s)
    s = re.sub(r'^(\d{1,2})[0o9°46]\s(?=[A-ZÀ-Ý])', r'\1° ', s)
    s = re.sub(r'\s*\((?:\d|\*|i|l)\)', '', s)
    for k, v in FIX.items():
        if ' ' in k: s = s.replace(k, v)
    # mots collés autour d'une apostrophe : « lessensn’apercoiventquel’action »
    def tok(m):
        w = m.group(0)
        if '’' in w:
            parts = w.split('’')
            return '’'.join(fixword(p) if p else p for p in parts)
        return fixword(w)
    s = re.sub(r'[A-Za-zÀ-ÿœŒæÆ0-9]+(?:’[A-Za-zÀ-ÿœŒæÆ]+)*', tok, s)
    s = re.sub(r'\blP(?=[a-zàâéèêîôûœh])', 'l’', s)
    s = re.sub(r'^[.\-–—,\s]+(?=\S)', '', s); s = re.sub(r' \.(?= )', '', s); s = re.sub(r'\s+,', ',', s)
    s = re.sub(r' ([:;?!»])', ' \\1', re.sub(r'\s+', ' ', s)).strip()
    s = re.sub(r'(«)\s*', '« ', s)
    return s


def joinlines(ls):
    out = ''
    for l in ls:
        l = l.strip()
        if not l: continue
        if out.endswith('-'):
            a = re.search(r'([A-Za-zÀ-ÿœ]+)-$', out); b = re.match(r'([A-Za-zÀ-ÿœ]+)', l)
            if a and b and not known(a.group(1) + b.group(1)) and known(a.group(1)) and known(b.group(1)) and b.group(1)[0].isupper() == False and len(a.group(1)) > 2 and len(b.group(1)) > 2 and (a.group(1) + '-' + b.group(1)).lower() in ('soi-même', 'lui-même', 'elle-même', 'nous-mêmes', 'vous-mêmes', 'eux-mêmes', 'elles-mêmes'):
                out = out + l
            elif b and a and known(a.group(1)) and known(b.group(1)) and not known(a.group(1) + b.group(1)):
                out = out + l  # vrai trait d'union (« Jésus-Christ », « peut-être »)
            else:
                out = out[:-1] + l
        else:
            out = (out + ' ' + l) if out else l
    return out


HEAD = re.compile(r'^(?:\d{1,3}\s+[^a-zà-ÿ]{3,}|[^a-zà-ÿ]{3,}\s+\d{1,3})$')


def blocks(lines):
    """lignes → paragraphes (en-têtes, numéros, notes de bas de page retirés ; paragraphes recollés entre deux pages)."""
    pages, cur = [], []
    for l in lines:
        t = l.strip()
        if HEAD.match(t):
            pages.append(cur); cur = []; continue
        cur.append(t)
    pages.append(cur)
    out = []
    for pg in pages:
        # notes de bas de page : à partir d'une ligne « (1) … » précédée d'une ligne vide
        for k in range(len(pg)):
            if re.match(r'^\((?:\d|\*|i|l)\)\s', pg[k]) and k > 0 and not pg[k - 1]:
                pg = pg[:k]; break
        cur = []
        for t in pg + ['']:
            if t and (re.match(r'^(LIVRE|LETTRE|CHAPITRE)\b', t) or SECT.match(t) or (len(t) > 3 and t.upper() == t and re.search(r'[A-Z]{3}', t))):
                if cur: out.append(cur); cur = []
                out.append([t]); continue
            if not t or re.fullmatch(r'\[?\d+\]?\.?|[#*•.,\-—_ ]+|[A-Z]?\d+\.?', t):
                if cur: out.append(cur); cur = []
                continue
            cur.append(t)
    # recoller : un paragraphe qui ne finit pas par une ponctuation forte continue sur le suivant (minuscule)
    res = []
    for b in out:
        s = joinlines(b)
        s = re.sub(r'^[‘\'`]+', '', s)
        if res and res[-1].endswith('-') and not res[-1].isupper():
            res[-1] = joinlines([res[-1], s])
        elif res and res[-1][-1:] not in '.!?»:;' and s[:1].islower() and not res[-1].isupper():
            res[-1] = joinlines([res[-1], s]) if not res[-1].endswith('-') else joinlines([res[-1], s])
        else:
            res.append(s)
    return res


SECT = re.compile(r'^[S$&§5]\s?[IVXTLlitr1]{0,6}\.?$')


# ---------------------------------------------------------------- Caussade, L'Abandon à la Providence divine
def ab_build(path):
    L = open(path, encoding='utf-8').read().split('\n')
    i0 = next(i for i, l in enumerate(L) if l.strip() == 'LIVRE PREMIER')
    i1 = next(i for i, l in enumerate(L) if l.strip() == 'TABLE DES MATIÈRES')
    B = blocks(L[i0:i1])
    ch = []
    part, livre, chap, chapn, sec, secn, buf = 'Traité', '', '', 0, '', 0, []
    lett, lettn, lettl = None, 0, ''
    LIV = {'PREMIER': 'I', 'SECOND': 'II', 'DEUXIÈME': 'II', 'TROISIÈME': 'III'}

    def flush():
        nonlocal buf
        if not buf: return
        x = [fixtext(p) for p in buf]
        x = [p for p in x if len(plain(p)) > 2]
        if part == 'Lettres' and not lettn: buf = []; return
        if part == 'Traité':
            ref = 'Traité, livre ' + livre + ' · chapitre ' + ROM[chapn - 1] + (' · § ' + ROM[secn - 1] if secn else '')
            ch.append({'p': 'Traité de l’abandon', 't': sec or chap, 'x': x, 'r': ref, '_c': chapn, '_l': livre})
        else:
            cuts = th_cut(x, 6500)
            for j, c in enumerate(cuts):
                ch.append({'p': 'Lettres', 't': (lett or 'Lettre ' + ROM[lettn - 1]) + (' (' + str(j + 1) + '/' + str(len(cuts)) + ')' if len(cuts) > 1 else ''), 'x': c,
                           'r': 'Lettres, livre ' + livre + ' · lettre ' + ROM[lettn - 1] + (' · ' + str(j + 1) + '/' + str(len(cuts)) if len(cuts) > 1 else '')})
        buf = []

    k = 0
    while k < len(B):
        b = B[k]; up = b.upper() == b
        if b.startswith('SECONDE PARTIE'):
            flush(); part = 'Lettres'; k += 1; continue
        m = re.match(r'^LIVRE (PREMIER|SECOND|DEUXIÈME|TROISIÈME)$', b)
        if m:
            flush(); livre = LIV[m.group(1)]; chapn = 0; secn = 0; lettn = 0; k += 1
            while k < len(B) and B[k].upper() == B[k] and not re.match(r'^(CHAPITRE|LETTRE)\b', B[k]) and not SECT.match(B[k]): k += 1  # sous-titre du livre
            continue
        m = re.match(r'^CHAPITRE ([A-Z]+)$', b)
        if m:
            flush(); chapn += 1; secn = 0; k += 1; t = []
            while k < len(B) and B[k].upper() == B[k] and not SECT.match(B[k]): t.append(B[k]); k += 1
            chap = ' '.join(t).capitalize(); sec = ''
            continue
        if SECT.match(b) and part == 'Traité':
            flush(); secn += 1; k += 1
            if k < len(B) and len(B[k]) < 260:
                sec = fixtext(B[k]).rstrip(' .,;'); k += 1
            continue
        m = re.match(r'^LETTRE\.? ?([IVXLT1l ]+)\.?(?: ?\(\d\))?$', b)
        if m and part == 'Lettres':
            flush(); lettn += 1; k += 1; adr = ''
            lett = ''
            if k < len(B) and B[k].upper() == B[k]: adr = B[k]; k += 1
            elif k < len(B):
                mm = re.match(r'^((?:[^a-zà-ÿ]{2,}\s+){2,}?)([A-ZÀ-Ý][a-zà-ÿ].*)$', B[k])
                if mm and len(B[k]) < 300: adr = mm.group(1).strip(); B[k] = mm.group(2)
            if k < len(B) and len(B[k]) < 260: lett = fixtext(B[k]).rstrip(' .,;'); k += 1
            if adr:
                a = adr.replace('MÉÈMÉ', 'MÊME').replace('MÉÈME', 'MÊME').replace('MÈME', 'MÊME').replace('D€', 'DE').replace('DF ', 'DE ').replace('TMÉRÉSE', 'THÉRÈSE').replace('THÈRÈSE', 'THÉRÈSE').replace(' -', '-')
                a = ' '.join(w if w in ('DE', 'LA', 'DU', 'DES', 'LE', 'AUX', 'UNE', 'SŒUR', 'MÈRE', 'MÊME', 'SŒURS', 'MADAME', 'PERSONNE', 'SÉCULIÈRE', 'POSTULANTE') and i else
                             '-'.join(p[:1] + p[1:].lower() for p in w.split('-')) for i, w in enumerate(a.split()))
                a = ' '.join(w.lower() if w.isupper() and len(w) > 1 else w for w in a.split())
                a = re.sub(r'^A ', 'À ', a).replace('Aux', 'Aux').replace('(1781)', '(1731)').replace('(175%)', '').replace('(1771)', '').strip()
                a = re.sub(r'visitation', 'Visitation', a).replace('Mère', 'mère').replace(' m. ', ' M. ')
                buf.append('<i>' + a + '</i>')
            continue
        if up and len(b) < 80:
            k += 1; continue  # titres et restes illisibles en capitales
        if buf and not buf[-1].startswith('<') and buf[-1][-1:] not in '.!?»:;' and b[:1].islower(): buf[-1] = joinlines([buf[-1], b])
        else: buf.append(b)
        k += 1
    flush()
    # le traité : petits paragraphes (§) regroupés dans un même chapitre jusqu'à ~2 500 signes
    out = []
    for c in ch:
        if c['p'] == 'Traité de l’abandon' and out and out[-1]['p'] == c['p'] and out[-1]['_c'] == c['_c'] and out[-1]['_l'] == c['_l'] \
                and len(' '.join(out[-1]['x'])) < 2500:
            o = out[-1]; o['x'] = o['x'] + ['<h4>' + c['t'] + '</h4>'] + c['x']
            o['r'] = re.sub(r' · § ([IVXL]+)(?:-[IVXL]+)?$', lambda z: ' · § ' + z.group(1) + '-' + c['r'].rsplit('§ ', 1)[1], o['r'])
            continue
        out.append(c)
    fin = []
    for c in out:
        c.pop('_c', None); c.pop('_l', None)
        if c['p'] == 'Traité de l’abandon' and len(' '.join(c['x'])) > 8000:
            cuts = th_cut(c['x'], 6000)
            for j, x in enumerate(cuts):
                fin.append(dict(c, x=x, t=c['t'] + ' (' + str(j + 1) + '/' + str(len(cuts)) + ')', r=c['r'] + ' · ' + str(j + 1) + '/' + str(len(cuts))))
        else: fin.append(c)
    out = fin
    return {'t': 'L’Abandon à la Providence divine', 'a': 'Le P. de Caussade',
            'src': 'R. P. J.-P. de Caussade, S. J., L’Abandon à la Providence divine, nouvelle édition par le R. P. H. Ramière, S. J., Paris, Périsse frères, 1874, tome I (traité et lettres) — domaine public ; texte tiré du scan d’archive.org (lecture automatique corrigée, à relire)', 'ch': out}


# ---------------------------------------------------------------- Saint François de Sales, Traité de l'amour de Dieu (orthographe de 1616)
TD_LIV = ['PREMIER', 'SECOND', 'TROISIESME', 'QUATRIESME', 'CINQUIESME', 'SIXIESME', 'SEPTIESME', 'HUITIESME', 'NEUVIESME', 'DIXIESME', 'UNZIESME', 'DOUZIESME']
TD_P = ['premier', 'second', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième', 'huitième', 'neuvième', 'dixième', 'onzième', 'douzième']
MARG = re.compile(r'^(\*+|•+|[A-Za-zœæ]{1,12}[.,;:]+[.,;:]?|[IVXLCivxlc\d]+[.,\-;:)]*|in|de|et|ad|§|p\.|\S*\.\S*[.,]?)$')


def td_line(l):
    """une ligne : notes en marge (références) et renvois de variantes retirés."""
    l = l.rstrip()
    if not l.strip(): return ''
    t = l.strip()
    if t[0] in '*•':
        w = t.split(); k = 0
        while k < len(w) and MARG.match(w[k]) and not (k and '*' in w[k]): k += 1
        rest = w[k:]
        if len(rest) < 4: return None
        t = ' '.join(rest)
    t = re.sub(r'\s\*+\s.*$', '', t)                       # note en marge en fin de ligne
    t = re.sub(r'\s{2,}(?:art|c|cap|chap|q|Qu|v|n|ch)\.\s+[ivxlcn\d]+\.?$', '', t)
    t = re.sub(r'(?<=\S)\*+', '', t)                        # renvois * dans le texte
    t = re.sub(r"\s*[(C][a-zA-Z^'!J]{1,2}'*\)", '', t)       # renvois de variantes (a) (b) (^) (k')
    t = re.sub(r'\s+', ' ', t).strip()
    return t


def td_pages(lines):
    pages, cur = [], []
    for l in lines:
        t = l.strip()
        if (re.search(r'Traitt[ée]\s+de\s+l.\s*Amour', t) and len(t) < 70) or (re.match(r'^(Livre|LIVRE|Livke|Livue)\s+\S+\s+Chapitre', t) and len(t) < 60):
            pages.append(cur); cur = []; continue
        cur.append(l)
    pages.append(cur)
    out = []
    for pg in pages:
        # variantes et notes au bas de la page : blocs qui commencent tous par « (x) »
        starts = [k for k in range(len(pg)) if pg[k].strip() and (k == 0 or not pg[k - 1].strip())]
        cut = None
        for i, k in enumerate(starts):
            if all(re.match(r"^\s*[(C][a-zA-Z0-9^'!\-]{1,3}'?\)", pg[j]) for j in starts[i:]) and i > 0 and k >= 2 and not pg[k - 2].strip():
                cut = k; break
        if cut is not None: pg = pg[:cut]
        out.append(pg)
    return out


def td_build(paths):
    import collections
    raw = []  # (type, texte)
    for path in paths:
        L = open(path, encoding='utf-8').read().split('\n')
        i0 = next(i for i, l in enumerate(L) if re.match(r'^LIVRE\s+(PREMIER|SEPTIESME)\s*$', l.strip()))
        i1 = next(i for i, l in enumerate(L) if i > i0 and (l.strip().startswith('TABLE') or l.strip().startswith('APPENDICE')))
        for pg in td_pages(L[i0:i1]):
            cur = []
            for l in pg + ['']:
                t = l.strip()
                hd = re.sub(r'\s+', ' ', t)
                hd = re.sub(r'^CH[A-Z]{5,6}\b', 'CHAPITRE', hd) if re.match(r'^CH[AP][APIT]{3}[RT]?[EB]?\s', hd) else hd
                if re.match(r'^(LIVRE|CHAPITRE|FIN DU|FIN DE)\b', hd) or (len(hd) > 3 and hd.upper() == hd and re.search(r'[A-Z]{3}', hd)):
                    if cur: raw.append(cur); cur = []
                    raw.append([hd]); continue
                if not t:
                    if cur: raw.append(cur); cur = []
                    continue
                if len(t) <= 4 and not re.search(r'[a-zà-ÿ]{3}', t): continue   # signatures, numéros
                x = td_line(l)
                if x is None or x == '': continue
                cur.append(x)
    # titres des chapitres : table des matières à la fin de chaque tome
    TT = []
    for path in paths:
        L = open(path, encoding='utf-8').read().split('\n')
        i0 = max(i for i, l in enumerate(L) if l.strip().startswith('TABLE'))
        txt = ' '.join(l.strip() for l in L[i0:] if not re.search(r'Traitt[ée]\s+de\s+l.\s*Amour', l))
        txt = re.sub(r'\s+', ' ', txt)
        for part in re.split(r'\bLIVRE (?=[A-Z]{4,})', txt)[1:]:
            if part.startswith('APPENDICE'): break
            tl = []
            for m in re.finditer(r'Chap\.\s*\S+\s*[—–-]+\s*(.*?)(?=\s*Chap\.|\s*$)', part):
                t = m.group(1)
                t = re.sub(r'[\s.,\-]*\d+\s*$', '', t).strip(' .,')
                t = re.sub(r'(\w)- (\w)', r'\1\2', t)
                tl.append(t)
            TT.append(tl)
    # vocabulaire du livre (pour les mots coupés et les fautes de lecture)
    words = collections.Counter()
    for b in raw:
        for l in b:
            for w in re.findall(r"[A-Za-zÀ-ÿœŒæ]+", l): words[w.lower()] += 1

    def join(ls):
        out = ''
        for l in ls:
            if out.endswith('-'):
                a = re.search(r'([A-Za-zÀ-ÿœ]+)-$', out); b = re.match(r'([A-Za-zÀ-ÿœ]+)', l)
                if a and b and words[(a.group(1) + b.group(1)).lower()] < 2 and len(a.group(1)) > 1 and words[a.group(1).lower()] > 2 and words[b.group(1).lower()] > 2 \
                        and (a.group(1).lower() in ('tous', 'des', 'peut', 'luy', 'soy', 'elle', 'eux', 'nous', 'vous', 'celuy', 'cela', 'ceux', 'au', 'par', 'là', 'la', 'ci') or b.group(1).lower() in ('mesme', 'mesmes', 'jours', 'il', 'elle', 'on', 'ils', 'ilz', 'je', 'tu', 'nous', 'vous', 'la', 'là', 'ci', 'dessus', 'dessous', 'dedans', 'dehors')):
                    out = out + l
                else:
                    out = out[:-1] + l
            else:
                out = (out + ' ' + l) if out else l
        return out

    B = [join(b) for b in raw]
    # paragraphes coupés par un changement de page
    P = []
    for b in B:
        if P and not P[-1].isupper() and not b.isupper() and (P[-1].endswith('-') or (P[-1][-1:] not in '.!?»:' and (b[:1].islower() or b[:1] in ',;:'))):
            P[-1] = join([P[-1], b]) if P[-1].endswith('-') else P[-1] + ' ' + b
        elif P and not P[-1].isupper() and len(P[-1]) > 60 and re.match(r'^[a-zà-ÿ]{2,}', b):
            P[-1] = P[-1] + ' ' + b
        else:
            P.append(b)
    words = collections.Counter(w.lower() for p in P for w in re.findall(r"[A-Za-zÀ-ÿœŒæ]+", p))
    ALPH = 'abcdefghijklmnopqrstuvwxyzàâçéèêëîïôûùüœ'

    def ocr(w):
        lw = w.lower()
        if words[lw] > (3 if re.search('[ïüä}]', lw) else 1) or known(lw) or len(lw) < 4: return w
        c = set()
        for i in range(len(lw) + 1):
            for ch in ALPH:
                c.add(lw[:i] + ch + lw[i:])
                if i < len(lw): c.add(lw[:i] + ch + lw[i + 1:])
            if i < len(lw): c.add(lw[:i] + lw[i + 1:])
        c = sorted((words[x], x) for x in c if words[x] >= 4)
        if not c: return w
        if len(c) > 1 and c[-2][0] * 3 > c[-1][0]: return w
        return keepcase(w, c[-1][1])

    SHORT = set('a à y o ô et en es la le de du il ne se sa si ou on me te je tu un ma ta mon ton son ses ces nos vos au aux ny ni qu luy soy moy toy lu sy ce ça eu nous'.split())
    def dejunk(p):
        w = p.split(' ')
        w = [t for t in w if not re.search(r'[■^*_\[\]|{}"\\]', t) and t not in ('’fif', '"')]
        bad = [len(re.sub(r'[^\w]', '', t)) <= 2 and re.sub(r'[^\w’]', '', t).lower() not in SHORT and not re.fullmatch(r'[.,;:!?»«]+', t) for t in w]
        out, i = [], 0
        while i < len(w):
            if bad[i]:
                j = i
                while j < len(w) and bad[j]: j += 1
                if j - i >= 2: i = j; continue
            out.append(w[i]); i += 1
        return ' '.join(out)

    def clean(p):
        p = dejunk(p)
        p = p.replace('fïi', 'ffi').replace('fïï', 'ffi').replace('}^', 'y').replace('lu}', 'luy').replace("'", '’').replace('’ ', '’')
        p = re.sub(r'[A-Za-zÀ-ÿœŒæ}^]+', lambda m: ocr(m.group(0)), p)
        p = re.sub(r'\s+([,.])', r'\1', p); p = re.sub(r'(\w)- (jours|mesme|mesmes|il|elle|on|ilz|là|la|ci)\b', r'\1-\2', p)
        p = re.sub(r' ([:;?!»])', ' \\1', p); p = re.sub(r'«\s*', '« ', p)
        p = re.sub(r'\s+', ' ', p).strip()
        return p

    import unicodedata
    def bare(w): return ''.join(c for c in unicodedata.normalize('NFD', w) if unicodedata.category(c) != 'Mn')
    ACCW = {}
    for w, n in words.most_common():
        b = bare(w)
        if b not in ACCW: ACCW[b] = w
    P = [p for p in P if not (len(p) < 40 and not p.isupper() and not re.match(r"^(CHAPITRE|LIVRE)", p) and not re.search(r'[a-zà-ÿ]{4,}\s+[a-zà-ÿ]{3,}\s+[a-zà-ÿ]{3,}', p))]
    ch = []
    bodyt = {}
    liv, chap, chn, buf = 0, '', 0, []

    def flush():
        nonlocal buf
        x = [clean(p) for p in buf if len(p) > 2 and not re.match(r'^\(\w{1,2}\)\s.{0,80}—', p)]
        x = [p for p in x if len(p) > 2]
        buf = []
        if not x or not chn: return
        cuts = th_cut(x, 6500)
        for j, c in enumerate(cuts):
            ch.append({'_k': (liv, chn, j, len(cuts)), 'p': 'Livre ' + TD_P[liv - 1], 't': chap + (' (' + str(j + 1) + '/' + str(len(cuts)) + ')' if len(cuts) > 1 else ''), 'x': c,
                       'r': 'Livre ' + ROM[liv - 1] + ' · chapitre ' + ROM[chn - 1] + (' · ' + str(j + 1) + '/' + str(len(cuts)) if len(cuts) > 1 else '')})
    k = 0
    while k < len(P):
        b = P[k]
        m = re.match(r'^LIVRE (\S+)$', b)
        if m and m.group(1) in TD_LIV + ['NEUFVIESME']:
            flush(); liv += 1; chn = 0; k += 1
            while k < len(P) and P[k].isupper() and not P[k].startswith('CHAPITRE'): k += 1
            continue
        if re.match(r'^CHAPITRE\b', b):
            flush(); k += 1; t = []
            num = re.sub(r'\s*[(C][^)]*\)\s*$', '', b[9:]).strip().replace(' ', '')
            num = {'m': 'III', 'VHI': 'VIII', 'X\\T': 'XVI', 'H': 'II', 'VIL': 'VII', 'XL': 'XI'}.get(num, num)
            num = num.replace('l', 'I').replace('T', 'I').replace('H', 'II').replace('U', 'II').replace('n', 'II')
            if num.startswith('PREMIER'): chn = 1
            elif num in ROM and 0 < ROM.index(num) + 1 <= chn + 3 and ROM.index(num) + 1 > chn: chn = ROM.index(num) + 1
            else: chn += 1
            def capsy(x):
                L_ = [c for c in x if c.isalpha()]
                return L_ and sum(c.isupper() for c in L_) / len(L_) > 0.7 and len(x) < 200
            while k < len(P) and capsy(P[k]) and not P[k].startswith('CHAPITRE'): t.append(P[k]); k += 1
            chap = ' '.join(t).replace("'", '’').upper()
            chap = cap(chap) if t else 'Chapitre ' + ROM[chn - 1]
            chap = re.sub(r'[A-Za-zÀ-ÿ]+', lambda z: ACCW.get(z.group(0).lower(), z.group(0)) if z.group(0).islower() else z.group(0), chap)
            chap = re.sub(r'\b(l|d|qu|s|n) (?=[aeiouhéâ])', r'\1’', chap)
            bodyt[(liv, chn)] = chap
            chap = re.sub(r'\b(dieu|theotime|jesus christ|nostre seigneur|sauveur|vierge|saint esprit|eglise)\b', lambda z: z.group(1).title(), chap)
            continue
        if b.isupper() and len(b) < 120: k += 1; continue
        buf.append(b); k += 1
    flush()
    nch = {}
    for (l, n) in bodyt: nch[l] = max(nch.get(l, 0), n)
    def tclean(t):
        t = re.sub(r'\s+(?:\d+\w?|[mT]|Chap.*|Table.*|\d+ .*|\^\S*)$', '', re.sub(r'\s+', ' ', t).strip())
        t = re.sub(r'\b(l|d|qu|s|n|Qu) (?=[aeiouhéâ])', r'\1’', t).replace('desespritz', 'des espritz').replace('avecDieu', 'avec Dieu').replace('Durafroidissement', 'Du refroidissement').replace('difîerens', 'differens').replace('playsiks', 'playsirs').replace('d ’', 'd’').replace('Qu’ily', 'Qu’il y').replace('oue les', 'que les').replace('mesie', 'mesle').replace(' ain s ', ' ains ').replace('fr. c arbitre', 'franc arbitre').replace('eu cette', 'en cette').replace(' dy l', ' de l').replace('lhors', 'lhors')
        t = re.sub(r'[a-z]+', lambda z: ACCW.get(z.group(0), z.group(0)) if len(z.group(0)) > 3 else z.group(0), t)
        t = re.sub(r'^[»«.\s]+', '', t).strip(' .,')
        t = t.replace("'", '’').replace('gênerai', 'general').replace('étemel', 'éternel').replace('afiÉin', 'affin')
        return t[:1].upper() + t[1:]
    for c in ch:
        l, n, j, nn = c.pop('_k')
        t = TT[l - 1][n - 1] if l - 1 < len(TT) and len(TT[l - 1]) == nch[l] else bodyt[(l, n)]
        c['t'] = tclean(t) + (' (' + str(j + 1) + '/' + str(nn) + ')' if nn > 1 else '')
    import sys as _s
    for i, tl in enumerate(TT): print('table livre', i + 1, len(tl), 'chapitres ; texte', len({c['r'].split(' · ')[1] for c in ch if c['r'].startswith('Livre ' + ROM[i] + ' ')}), file=_s.stderr)
    return {'t': 'Traité de l’amour de Dieu', 'a': 'Saint François de Sales',
            'src': 'Saint François de Sales, Traitté de l’Amour de Dieu (texte de 1616), Œuvres, édition complète publiée par les Religieuses de la Visitation du premier monastère d’Annecy, tomes IV et V, 1894 — domaine public ; texte tiré des scans d’archive.org (lecture automatique corrigée, variantes et notes en marge retirées, à relire)', 'ch': ch}


# ---------------------------------------------------------------- Catéchisme de saint Pie X (Grand catéchisme, traduction autorisée de 1906)
PCSEC = re.compile(r'^[§$S5&]\s?\S{1,3}\.?\s*[—\-–]+\s*(.+)$')
PC_PART = {'PREMIÈRE': 'I', 'DEUXIÈME': 'II', 'DEUXIEME': 'II', 'TROISIÈME': 'III', 'QUATRIÈME': 'IV', 'CINQUIÈME': 'V'}


def pc_build(path):
    L = open(path, encoding='utf-8').read().split('\n')
    i0 = next(i for i, l in enumerate(L) if l.strip() == 'GRAND CATÉCHISME' and i > 3000)
    i1 = next(i for i, l in enumerate(L) if l.strip() == 'INSTRUCTION' and i > i0)
    B = blocks(L[i0 + 1:i1])
    secs = []   # [partie, titre de partie, chapitre, titre du chapitre, §, titre du §, [paragraphes]]
    part, ptit, chap, ctit, sec, stit = '0', 'Leçon préliminaire', '', '', '', ''
    cur = []
    nsec = 0

    def flush():
        nonlocal cur
        if cur: secs.append((part, ptit, chap, ctit, sec, stit, cur))
        cur = []

    def numfix(ps):
        """listes numérotées mal lues (« 20 Et en Jésus-Christ », « Go Est monté ») : renumérotées dans l'ordre."""
        out, n = [], 0
        for p in ps:
            m = re.match(r'^(?:\d{1,3}[°o]?|[GgIlS]o|[0-9]+o)\s+(?=[A-ZÀ-Ýa-zà-ÿ«])', p)
            if m and (n or re.match(r'^1', p)):
                n += 1; out.append(str(n) + '° ' + p[m.end():]); continue
            if m and not n and re.match(r'^1[°o]?\s', p):
                n = 1; out.append('1° ' + p[m.end():]); continue
            n = 0 if not m else n
            out.append(p)
        return out

    k = 0
    while k < len(B):
        b = B[k]
        m = re.match(r'^(PREMIÈRE|DEUXIÈME|DEUXIEME|TROISIÈME|QUATRIÈME|CINQUIÈME) PARTIE$', b)
        if m:
            flush(); part = PC_PART[m.group(1)]; chap = ''; ctit = ''; sec = ''; stit = ''; k += 1; t = []
            while k < len(B) and not re.match(r'^CH?[IA]?TAPITRE|^CHAPITRE', B[k]) and len(B[k]) < 140 and not B[k].rstrip().endswith('?'): t.append(B[k]); k += 1
            ptit = fixtext(' '.join(t)); continue
        if re.match(r'^C[HI]?[IT]?APITRE\b', b):
            flush(); k += 1; t = []
            num = b.split(None, 1)[1].strip(' .') if ' ' in b else ''
            num = {'E': 'II', 'IE': 'II', 'IH': 'III', 'HT': 'III', 'VIT': 'VII', 'IY': 'IV', 'I': 'I'}.get(num, num)
            chap = 'I' if num.startswith('PREMIER') or num == 'UNIQUE' else num
            if num == 'UNIQUE': chap = 'unique'
            while k < len(B) and len(t) < 4 and len(B[k]) < 140 and not B[k].rstrip().endswith('?') and not PCSEC.match(B[k]):
                mm = re.search(r'\s[§$S5&]\s?\S{1,3}\.?\s*[—\-–]+\s*[A-ZÉ]', B[k])
                if mm: t.append(B[k][:mm.start()]); B[k] = B[k][mm.start() + 1:]; break
                t.append(B[k]); k += 1
            ctit = fixtext(' '.join(t)); ctit = cap(ctit) if ctit.upper() == ctit else ctit
            sec = ''; stit = ''; nsec = 0; continue
        m = PCSEC.match(b)
        if m:
            flush(); nsec += 1; sec = str(nsec); stit = cap(fixtext(m.group(1))); k += 1; continue
        if b.upper() == b and len(b) < 80 and not b.endswith('?'):
            k += 1; continue
        cur.append(b); k += 1
    flush()
    # questions / réponses
    ch = []
    ROMP = {'0': 'Leçon préliminaire', 'I': 'Première partie', 'II': 'Deuxième partie', 'III': 'Troisième partie', 'IV': 'Quatrième partie', 'V': 'Cinquième partie'}
    for (pa, pt, c, ct, se, st, ps) in secs:
        ps = numfix([re.sub(r'(?<=[A-Za-zÀ-ÿ»)])\s?([?!:;])', '\u202f\\1', re.sub(r'\b([A-Z][a-z]?)- ', r'\1 ', fixtext(p))) for p in ps])
        ps = [p for p in ps if len(re.sub(r'[^A-Za-zÀ-ÿ]', '', p)) > 3 and not re.match(r'^\(?Note du traducteur', p)]
        ps2 = []
        for p in ps:
            p = re.sub(r'\?\s*[|!1l]\s*$', '?', p)
            m = re.match(r'^(.{10,250}?\?)\s+([A-ZÀ-Ý].*)$', p)
            if m and not re.search(r'[.!]\s', m.group(1)): ps2 += [m.group(1), m.group(2)]; continue
            m = re.match(r'^(.*[.!»])\s+([A-ZÀ-Ý][^.!?]{8,250}\?)$', p)
            if m and len(p) > 120: ps2 += [m.group(1), m.group(2)]; continue
            ps2.append(p)
        ps = ps2
        items, qa = [], []
        for p in ps:
            if re.search(r'\?\s*»?$', p) and len(p) < 400:
                if qa: items.append(qa)
                qa = ['<b class="lv-q">' + p + '</b>']
            else:
                qa.append(p)
        if qa: items.append(qa)
        # lectures d'environ 3 500 signes, sans séparer une question de sa réponse
        parts, curx, n = [], [], 0
        for it in items:
            curx += it; n += sum(len(plain(x)) for x in it)
            if n >= 3500: parts.append(curx); curx, n = [], 0
        if curx:
            if parts and n < 1200: parts[-1] += curx
            else: parts.append(curx)
        if pa == '0' and ps and ps[0].startswith('De la Doctrine'): ct = ps[0].rstrip('.'); ps = ps[1:]
        title = st or ct or pt
        title = re.sub(r'\s*Combien y a-t-il.*$', '', title).strip(' .:')
        for a, b in (('articls', 'article'), ('Da troisième', 'Du troisième'), ('Ds l’ : Ave Maria', 'De l’Ave Maria'), ('Dé ceux qui sont {iors de l’eglise', 'De ceux qui sont hors de l’Église'),
                     ('enseionante et de', 'enseignante et de l’Église enseignée'), ('évèques', 'évêques'), ('générai', 'général'), ('skptième', 'septième'), ('cummandement', 'commandement'),
                     ('le l’Église', 'de l’Église'), ('Naturie', 'Nature'), ('baptème', 'baptême'), ('Da ia Confirmation', 'De la Confirmation'), ('du sacre-', 'du sacrement'),
                     ('Dr la', 'De la'), ('Dk l’essence', 'De l’essence'), ('Dela manière', 'De la manière'), ('Extrôme', 'Extrême'), ('pioux', 'pieux'), ('Du CREDO', 'Du Credo'),
                     ('Du sixième et du neuvième', 'Du sixième et du neuvième commandement'), ('le père', 'le Père')):
            title = title.replace(a, b)
        if title.startswith('Ds l'): title = 'De l’Ave Maria'
        if re.match(r'^_?\s*Des préceptes de l’Église', title): title = 'Des préceptes de l’Église en général'
        title = re.sub(r'\s*\.\s*A\s*:?$', '', title)
        c = {'Il': 'II'}.get(c, c)
        if title == 'Du septième article': c = 'VIII'   # l'OCR lit VII
        ref = 'Grand catéchisme · ' + (ROMP[pa] if pa != '0' else 'Leçon préliminaire') + (' · chapitre ' + c if c and c != 'unique' else '') + (' · § ' + se if se else '')
        for j, x in enumerate(parts):
            ch.append({'p': ROMP[pa] + (' — ' + pt if pa != '0' and pt else ''), 't': title + (' (' + str(j + 1) + '/' + str(len(parts)) + ')' if len(parts) > 1 else ''), 'x': x,
                       'r': ref + (' · ' + str(j + 1) + '/' + str(len(parts)) if len(parts) > 1 else '')})
    # petites lectures regroupées avec la suivante du même chapitre
    out = []
    for c in ch:
        if out and len(' '.join(out[-1]['x'])) < 1500 and out[-1]['r'].split(' · § ')[0] == c['r'].split(' · § ')[0] and ' · § ' in c['r']:
            o = out[-1]; o['x'] = o['x'] + ['<h4>' + c['t'] + '</h4>'] + c['x']; o['r'] = o['r'] + ' et ' + c['r'].split(' · ')[-1]
            continue
        out.append(c)
    if out and out[0]['x'][0].startswith('De la Doctrine'): out[0]['x'] = out[0]['x'][1:]
    return {'t': 'Catéchisme de saint Pie X', 'a': 'Saint Pie X',
            'src': 'Catéchisme de Rome ou Abrégé de la doctrine chrétienne prescrit par S. S. le Pape Pie X aux diocèses de la province de Rome (1905), Grand catéchisme, traduction française autorisée, Langres, Martin-Berret, et Paris, P. Lethielleux, 1906 — domaine public ; exemplaire de la Bibliothèque municipale de Lyon (Numelyo), texte tiré du scan d’archive.org (lecture automatique corrigée, à relire)', 'ch': out}


if __name__ == '__main__':
    bid, src = sys.argv[1], sys.argv[2:]
    o = ab_build(src[0]) if bid == 'ab' else pc_build(src[0]) if bid == 'pc' else td_build(src)
    json.dump(o, open(os.path.join(ROOT, 'data', 'livres', bid + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(o['t'], len(o['ch']), 'lectures', sum(len(' '.join(c['x'])) for c in o['ch']) // 1000, 'k caractères')
