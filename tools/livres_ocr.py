#!/usr/bin/env python3
"""Livres tirés de scans d'archive.org (texte « djvu.txt » issu de la lecture automatique des pages) — domaine public.

Usage :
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
from livres import th_cut, plain  # noqa: E402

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
FIX = {'sil': 's’il', 'Sil': 'S’il', 'poiu': 'pour', 'c3': 'ce', 'hiens': 'biens', 'civin': 'divin', 'congolations': 'consolations', 'Mêrre': 'Même', 'Sûüpport': 'Support', 'ordison': 'oraison', 'obseur': 'obscur', 'eneffet': 'en effet', '11 n’y': 'Il n’y', 'I]': 'Il', '1l': 'Il', 'jui': 'lui', 'Jui': 'Lui', 'done': 'donc', 'n0s': 'nos', 'v0s': 'vos', 'Zoxnne': 'bonne', 'Aïmez': 'Aimez', 'aïmez': 'aimez', 'Impos- Sible': 'Impossible',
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


if __name__ == '__main__':
    bid, src = sys.argv[1], sys.argv[2]
    o = {'ab': ab_build}[bid](src)
    json.dump(o, open(os.path.join(ROOT, 'data', 'livres', bid + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(o['t'], len(o['ch']), 'lectures', sum(len(' '.join(c['x'])) for c in o['ch']) // 1000, 'k caractères')
