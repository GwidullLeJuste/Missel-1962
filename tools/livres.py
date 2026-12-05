#!/usr/bin/env python3
"""Livres de lecture spirituelle (un chapitre par jour) — textes du domaine public, transcriptions de fr.wikisource.org.

Usage :
  python3 tools/livres.py fetch ID CACHE.json   # télécharge les pages Wikisource du livre (lent : limite de Wikisource)
  python3 tools/livres.py build ID CACHE.json   # écrit data/livres/ID.json

data/livres/ID.json = {t: titre, a: auteur, src: source, ch: [{p: partie, t: titre du chapitre, x: [paragraphes en HTML léger]}]}
Les notes des éditeurs modernes sont retirées : on ne garde que le texte de l'auteur.
"""
import html, json, os, re, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROM = {'i': 1, 'v': 5, 'x': 10, 'l': 50, 'c': 100}


def parse(title):
    u = 'https://fr.wikisource.org/w/api.php?' + urllib.parse.urlencode({'action': 'parse', 'page': title, 'prop': 'text', 'format': 'json', 'formatversion': 2})
    for k in range(10):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'missel-app-tools/1.0 (outil hors ligne)'}), timeout=120))['parse']['text']
        except urllib.error.HTTPError as e:
            if e.code == 429:
                time.sleep(30 * (k + 1)); continue
            raise


def clean(s):
    s = re.sub(r'<sup[^>]*class="reference"[^>]*>.*?</sup>', '', s, flags=re.S)
    s = re.sub(r'<span[^>]*class="pagenum[^"]*"[^>]*>.*?</span>', '', s, flags=re.S)
    s = re.sub(r'<br\s*/?>', ' ', s)
    s = re.sub(r'<(/?)(?:i|em)\b[^>]*>', r'<\1i>', s)
    s = re.sub(r'<(?!/?i>)[^>]+>', '', s)
    s = html.unescape(s).replace('\xa0', ' ').replace('\u202f', ' ')
    s = re.sub(r'(\w)- *\n\s*(\w)', r'\1\2', s)  # mots coupés en fin de ligne
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r' ([:;?!»])', '\u202f\\1', s)
    s = re.sub(r'(«) ', '\\1\u202f', s)
    s = s.replace('<i></i>', '').replace('<i> </i>', ' ')
    return s.strip()


def plain(s):
    return re.sub(r'<[^>]+>', '', s)


def cap(t):
    """titre en capitales → minuscules (première lettre en capitale)."""
    t = plain(t).strip().rstrip('.')
    if t.upper() == t:
        t = t.lower()
        for w in ['dieu', 'jésus-christ', 'jésus', 'notre-seigneur', 'philothée', 'saint-esprit', 'église', 'vierge']:
            t = re.sub(r'\b' + w + r'\b', w[0].upper() + w[1:], t)
    t = re.sub(r'\b(quant|consentir|appelant|réponse|Réponse) a\b', r'\1 à', t)
    return t[:1].upper() + t[1:]


# ---------------------------------------------------------------- Introduction à la vie dévote
def vd_pages():
    return ['Introduction à la vie dévote (Boulenger)/Texte entier']


def vd_build(raw):
    t = raw['Introduction à la vie dévote (Boulenger)/Texte entier']
    t = re.sub(r'<ol class="references">.*?</ol>', '', t, flags=re.S)
    parts = re.split(r'(<h[23][^>]*>.*?</h[23]>)', t, flags=re.S)
    ch, part, cur = [], None, None
    for blk in parts:
        m = re.match(r'<h([23])[^>]*>(.*?)</h[23]>', blk, re.S)
        if m:
            h = plain(html.unescape(m.group(2))).strip()
            if m.group(1) == '2':
                part = cap(re.sub(r'\s+DE L.INTRODUCTION', '', h)); cur = None
            elif h.startswith('CHAPITRE'):
                cur = {'p': part, 't': '', 'x': []}; ch.append(cur)
            elif h in ('ORAISON DÉDICATOIRE', 'PRÉFACE'):
                cur = {'p': '', 't': cap(h), 'x': []}; ch.append(cur)
            else:
                cur = None  # lettre de Mgr Baunard, introduction de l'éditeur, lexique, table…
            continue
        if cur is None: continue
        for mm in re.finditer(r'<(p|div)\b[^>]*>(.*?)</\1>', blk, re.S):
            x = clean(mm.group(2))
            if not x or x in ('______', '*', '* * *') or re.fullmatch(r'[_*\s.—-]+', x): continue
            if mm.group(1) == 'div' and not cur['t'] and not cur['x']:
                cur['t'] = cap(x); continue
            up = plain(x).upper() == plain(x) and len(plain(x)) < 140 and re.search(r'[A-Z]', plain(x))
            if up and not cur['x'] and (not cur['t'] or cur['t'].startswith('Méditation')):
                cur['t'] = cap(x) if not cur['t'] else cur['t'] + ' · ' + cap(x); continue
            if mm.group(1) == 'div' and up:
                continue
            if re.fullmatch(r'<i>[^<]{2,60}</i>\.?', x):  # petits intertitres en italique (Préparation, Considérations…)
                x = '<h4>' + plain(x).rstrip('.') + '</h4>'
            cur['x'].append(x)
    ch = [c for c in ch if c['x']]
    return {'t': 'Introduction à la vie dévote', 'a': 'Saint François de Sales',
            'src': 'Saint François de Sales, Introduction à la vie dévote (texte de 1619), édition Boulenger, 1909 — domaine public (transcription fr.wikisource.org ; notes de l’éditeur retirées)', 'ch': ch}


# ---------------------------------------------------------------- Le Combat spirituel (Scupoli, trad. Brignon)
def cs_pages():
    return ['Le Combat spirituel (Brignon)/Texte entier']


def cs_build(raw):
    """édition de Luxembourg, 1703 (orthographe d'époque gardée ; « & » écrit « et »). Le Combat spirituel (66 chapitres),
    puis « De la paix de l'âme » (15 chapitres) qui le suit dans ce volume. Avertissement, pensées et table laissés de côté."""
    r = list(raw.values())[0]
    CEN = r'<div style="text-align:center;clear:both;">(.*?)</div>'
    a0, p0, p1 = r.index('CHAPITRE PREMIER'), r.index('DE LA PAIX'), r.index('P E N S')
    ch = []
    for part, seg in (('Le Combat spirituel', r[a0 - 60:p0]), ('De la paix de l’âme', r[p0:p1])):
        heads = [m for m in re.finditer(CEN, seg, re.S) if re.match(r'\s*(?:CHAP|Сhap|Chap)', plain(m.group(1)))]
        for a, b in zip(heads, heads[1:] + [None]):
            body = seg[a.end(): b.start() if b else len(seg)]
            body = re.split(r'F &#160; I &#160; N|<div style="text-align:center;clear:both;">DE LA PAIX', body)[0]
            t = next((d for d in re.findall(r'<div[^>]*>(.*?)</div>', body.split('<p>')[0], re.S) if plain(clean(d)).strip()), '')
            title = clean(t).replace('&', 'et')
            title = re.sub(r'</?i>', '', title).rstrip('.')
            x = [clean(p).replace(' & ', ' et ').replace('&', 'et') for p in re.findall(r'<p>(.*?)</p>', body, re.S)]
            x = [p for p in x if len(plain(p).strip()) > 1]
            if x:  # lettrine d'époque : « SI vous », « VOus avez » → « Si vous », « Vous avez »
                x[0] = re.sub(r'^([A-ZÀ-Ý])([A-ZÀ-Ýa-zà-ÿ]*)', lambda m: m.group(1) + m.group(2).lower(), x[0])
                x[0] = re.sub(r'^(\w’)([A-ZÀ-Ý])', lambda m: m.group(1) + m.group(2).lower(), x[0])
            ch.append({'p': part, 't': title[:1].upper() + title[1:], 'x': x})
    return {'t': 'Le Combat spirituel', 'a': 'Laurent Scupoli', 'src': 'Laurent Scupoli, Le Combat spirituel, traduction du P. Jean Brignon (Luxembourg, 1703, domaine public), d’après Wikisource', 'ch': ch}


BOOKS = {'vd': (vd_pages, vd_build), 'cs': (cs_pages, cs_build)}


def fetch(bid, cache):
    out = json.load(open(cache)) if os.path.exists(cache) else {}
    for t in BOOKS[bid][0]():
        if t in out: continue
        out[t] = parse(t); print(t, len(out[t]), flush=True); time.sleep(4)
        json.dump(out, open(cache, 'w'), ensure_ascii=False)


def build(bid, cache):
    o = BOOKS[bid][1](json.load(open(cache)))
    json.dump(o, open(os.path.join(ROOT, 'data', 'livres', bid + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(o['t'], len(o['ch']), 'chapitres', sum(len(' '.join(c['x'])) for c in o['ch']) // 1000, 'k caractères')


if __name__ == '__main__':
    {'fetch': fetch, 'build': build}[sys.argv[1]](sys.argv[2], sys.argv[3])
