#!/usr/bin/env python3
"""L'Imitation de Jésus-Christ, traduction de Lamennais (1824), texte établi par M. Pagès,
Bonne Presse, 1890 : domaine public. Transcription de fr.wikisource.org
(« L’Imitation de Jésus-Christ (Lamennais) »), relue (qualité « validé »).

Usage :
  python3 tools/imitation.py fetch CACHE.json   # télécharge les 114 chapitres (lent : limite de Wikisource)
  python3 tools/imitation.py build CACHE.json   # écrit data/imitation.json

data/imitation.json = {src, ch: [{b, n, t, p: [html], r: [html]}]}
  b = livre (1-4), n = chapitre, t = titre, p = texte (paragraphes ; titres intérieurs en « <h4> »),
  r = réflexion de Lamennais. Les renvois bibliques des notes sont mis entre parenthèses dans le texte.
"""
import html, json, os, re, sys, time, urllib.parse, urllib.request

LIVRES = [('Livre premier', 25), ('Livre deuxième', 12), ('Livre troisième', 59), ('Livre quatrième', 18)]
BASE = 'L’Imitation de Jésus-Christ (Lamennais)/%s/%02d'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def parse(title):
    u = 'https://fr.wikisource.org/w/api.php?' + urllib.parse.urlencode({'action': 'parse', 'page': title, 'prop': 'text', 'format': 'json', 'formatversion': 2})
    for k in range(6):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'missel-app-tools/1.0 (outil hors ligne)'}), timeout=60))['parse']['text']
        except urllib.error.HTTPError as e:
            if e.code == 429:
                time.sleep(15 * (k + 1)); continue
            raise


def fetch(cache):
    out = json.load(open(cache)) if os.path.exists(cache) else {}
    for b, n in LIVRES:
        for i in range(1, n + 1):
            t = BASE % (b, i)
            if t in out: continue
            out[t] = parse(t); print(t, flush=True); time.sleep(2.5)
            json.dump(out, open(cache, 'w'), ensure_ascii=False)


ROM = {'i': 1, 'v': 5, 'x': 10, 'l': 50, 'c': 100}
def rom(s):
    s = s.lower(); v = 0
    for a, b in zip(s, s[1:] + ' '):
        x = ROM[a]; v += -x if ROM.get(b, 0) > x else x
    return str(v)


def clean(s, notes):
    s = re.sub(r'<span[^>]*class="pagenum[^"]*"[^>]*></span>', '', s)
    s = re.sub(r'<sup[^>]*cite_ref-([\w-]+)[^>]*>.*?</sup>', lambda m: ' (' + notes.get(m.group(1), '') + ')' if notes.get(m.group(1)) else '', s)
    s = s.replace('&#95;', '_')
    s = re.sub(r'<(?!/?i>)[^>]+>', '', s)
    s = html.unescape(s).replace('\xa0', ' ')
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r' ([:;?!])', ' \\1', s)
    s = re.sub(r' ?\( ?\)', '', s)
    # interlocuteurs du livre III
    s = re.sub(r'(^|(?<=[\d.] ))J\.-C\. ', '<b>Jésus-Christ.</b> ', s)
    s = re.sub(r'(^|(?<=[\d.] ))(?:LE|Le) F\. ', '<b>Le fidèle.</b> ', s)
    s = re.sub(r'^(\d+) <b>', r'\1. <b>', s)
    s = re.sub(r'^I\. ', '1. ', s)  # coquille de la transcription (livre IV, ch. 15)
    return s


def chapter(raw):
    raw = raw.replace('&#95;', '_')
    notes = {}
    for m in re.finditer(r'<li id="cite_note-([\w-]+)">.*?<span class="reference-text">(.*?)</span>\s*</li>', raw, re.S):
        t = re.sub(r'<span class="sc">(\w+)</span>', lambda x: rom(x.group(1)) if re.fullmatch(r'[ivxlc]+', x.group(1)) else x.group(1), m.group(2))
        notes[m.group(1).replace('cite_note-', '')] = re.sub(r'<[^>]+>', '', html.unescape(t)).replace('\xa0', ' ').strip().rstrip('.')
    notes = {k: v for k, v in notes.items()}
    body = raw[raw.find('<h3'):]
    body = body[:body.find('<ol class="references"')] if '<ol class="references"' in body else body
    title, p, r, cur = None, [], [], None
    for m in re.finditer(r'<(div|p)\b[^>]*>(.*?)</\1>', body[body.find('</h3>'):], re.S):
        txt = clean(m.group(2), notes)
        if not txt or txt == '<i></i>': continue
        plain = re.sub(r'<[^>]+>', '', txt)
        if m.group(1) == 'div' or (title is None and not re.search(r'[a-zà-ÿ]', plain)):
            if title is None:
                title = plain; cur = p; continue
            if plain.startswith('RÉFLEXION'):
                cur = r; continue
            (cur if cur is not None else p).append('<h4>' + plain.capitalize().rstrip('.') + '</h4>')
        else:
            (cur if cur is not None else p).append(txt)
    return titre(title), p, r


# titres en capitales dans le livre : remis en minuscules, avec les accents et les majuscules qui manquent
MOTS = {'jésus-christ': 'Jésus-Christ', 'jésus': 'Jésus', 'dieu': 'Dieu', 'ame': 'âme', 'ames': 'âmes', 'grace': 'grâce', 'graces': 'grâces',
        'a': 'à', 'écriture': 'Écriture', 'créateur': 'Créateur', 'christ': 'Christ', 'marie': 'Marie', 'sauveur': 'Sauveur',
        'trinité': 'Trinité', 'eucharistie': 'Eucharistie', 'sacrement': 'Sacrement', 'esprit-saint': 'Esprit-Saint', 'saint-esprit': 'Saint-Esprit'}
def titre(t):
    t = re.sub(r'\s+,', ',', re.sub(r'\.\s+(?=[a-zà-ÿ])', ' ', t.strip().rstrip('.').lower()))
    t = re.sub(r"[\w’-]+", lambda m: MOTS.get(m.group(0), m.group(0)), t)
    t = re.sub(r"(’)(ame|ames|écriture|eucharistie)\b", lambda m: m.group(1) + MOTS[m.group(2)], t)
    return t[0].upper() + t[1:]


def build(cache):
    raw = json.load(open(cache))
    ch = []
    for bi, (b, n) in enumerate(LIVRES, 1):
        for i in range(1, n + 1):
            t, p, r = chapter(raw[BASE % (b, i)])
            assert p, (b, i)
            ch.append({'b': bi, 'n': i, 't': t, 'p': p, 'r': r})
    out = {'src': 'L’Imitation de Jésus-Christ, trad. Lamennais (1824), éd. Pagès, Bonne Presse, 1890 — domaine public (transcription fr.wikisource.org)', 'ch': ch}
    json.dump(out, open(os.path.join(ROOT, 'data', 'imitation.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(ch), 'chapitres')


if __name__ == '__main__':
    {'fetch': fetch, 'build': build}[sys.argv[1]](sys.argv[2])
