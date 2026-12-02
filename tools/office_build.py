#!/usr/bin/env python3
"""Liturgie des heures (Bréviaire romain, rubriques de 1960) en latin et en français, préparée à l'avance.

Source : Divinum Officium (https://github.com/DivinumOfficium/divinum-officium, licence MIT).
Leur programme (officium.pl) est lancé ICI, sur la machine de travail, une fois par jour et par heure ;
l'application ne contient que le résultat (aucun code de Divinum Officium dans l'app).

Utilisation :
  python3 tools/office_build.py --do /chemin/divinum-officium --from 2026-11-29 --to 2028-12-31

Sortie (data/office/) :
  jours/AAAA-MM.json  : pour chaque jour, le titre latin de l'office et, pour chaque heure, la liste des parties (identifiants)
  parts/X.json        : les textes des parties (latin + français), rangés par le premier caractère de leur identifiant ;
                        une partie identique (psaume, hymne, ordinaire) n'est stockée qu'une fois.
"""
import argparse, datetime as dt, hashlib, html, json, os, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from html.parser import HTMLParser

HOURS = [('matines', 'Matutinum'), ('laudes', 'Laudes'), ('prime', 'Prima'), ('tierce', 'Tertia'),
         ('sexte', 'Sexta'), ('none', 'Nona'), ('vepres', 'Vespera'), ('complies', 'Completorium')]


class Cells(HTMLParser):
    """Découpe la page en cellules (TD) ; dans chaque cellule, des lignes au balisage minimal :
    <r>…</r> = rubrique en rouge (℣. ℟. Ant., numéros de versets, titres de psaumes), <t>…</t> = titre de la partie."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.rows, self.row, self.cell = [], None, None
        self.stack = []   # pile des FONT/SPAN : 'red', 'title', 'skip', 'big' ou ''
        self.skip = 0     # dans le DIV « Top / Next »
        self.head = []    # texte avant le tableau (titre du jour)
        self.in_head_p = False

    def _kind(self, tag, a):
        a = {k.lower(): (v or '') for k, v in a}
        if tag == 'font':
            col, size = a.get('color', '').lower(), a.get('size', '')
            if size == '1' and col == 'green': return 'skip'
            if size == '+1' and col == 'red': return 'title'
            if size == '-1': return 'note'
            if col == 'red': return 'red'
            return ''
        if tag == 'span':
            st = a.get('style', '').replace(' ', '')
            if 'color:red' in st: return 'red'
        return ''

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        if tag == 'tr': self.row = []
        elif tag == 'td': self.cell = ['']
        elif tag == 'div' and self.cell is not None: self.skip += 1
        elif tag == 'br' and self.cell is not None: self.cell.append('')
        elif tag in ('font', 'span'):
            k = self._kind(tag, attrs); self.stack.append(k)
            if self.cell is not None and not self.skip:
                if k == 'red': self.cell[-1] += '<r>'
                elif k == 'title': self.cell[-1] += '<t>'
        elif tag == 'p' and self.cell is None: self.in_head_p = True

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag == 'td' and self.cell is not None:
            self.row.append(self.cell); self.cell = None
        elif tag == 'tr' and self.row is not None:
            if self.row: self.rows.append(self.row)
            self.row = None
        elif tag == 'div' and self.cell is not None and self.skip: self.skip -= 1
        elif tag in ('font', 'span') and self.stack:
            k = self.stack.pop()
            if self.cell is not None and not self.skip:
                if k == 'red': self.cell[-1] += '</r>'
                elif k == 'title': self.cell[-1] += '</t>'
        elif tag == 'p': self.in_head_p = False

    def handle_data(self, d):
        if self.cell is None:
            if self.in_head_p: self.head.append(d)
            return
        if self.skip or 'note' in self.stack or 'skip' in self.stack: return
        self.cell[-1] += html.escape(d, quote=False)


def clean_lines(cell):
    out = []
    for l in cell:
        l = re.sub(r'\s+', ' ', l.replace('\xa0', ' ')).strip()
        l = re.sub(r'<(r|t)>\s*</\1>', '', l)
        l = re.sub(r'</r>\s*<r>', ' ', l)
        if re.fullmatch(r'(<[^>]+>|\s)*', l): continue
        out.append(l)
    return out


def run(do, date, cmd):
    cgi = os.path.join(do, 'web', 'cgi-bin', 'horas')
    args = ['perl', 'officium.pl', 'date=%d-%d-%d' % (date.month, date.day, date.year), 'command=pray' + cmd,
            'version=Rubrics 1960 - 1960', 'lang1=Latin', 'lang2=Francais', 'content=1']
    r = subprocess.run(args, cwd=cgi, capture_output=True, timeout=120)
    return r.stdout.decode('utf-8', 'replace')


def one_day(a):
    do, iso = a
    date = dt.date.fromisoformat(iso)
    day = {'h': {}}
    parts = {}
    for key, cmd in HOURS:
        page = run(do, date, cmd)
        p = Cells(); p.feed(page)
        if not day.get('t'):
            head = re.sub(r'\s+', ' ', ' '.join(p.head).replace(' ', ' ')).strip()
            day['t'] = head
        ids = []
        for row in p.rows:
            if len(row) < 2: continue
            la, fr = clean_lines(row[0]), clean_lines(row[1])
            if not la and not fr: continue
            sec = {'la': la, 'fr': fr}
            sid = hashlib.sha1(json.dumps(sec, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:10]
            parts[sid] = sec; ids.append(sid)
        day['h'][key] = ids
    return iso, day, parts


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--do', required=True); ap.add_argument('--from', dest='a', required=True); ap.add_argument('--to', dest='b', required=True)
    ap.add_argument('--out', default=os.path.join(os.path.dirname(__file__), '..', 'data', 'office'))
    ap.add_argument('-j', type=int, default=os.cpu_count() or 2)
    o = ap.parse_args()
    a, b = dt.date.fromisoformat(o.a), dt.date.fromisoformat(o.b)
    days = [(a + dt.timedelta(n)).isoformat() for n in range((b - a).days + 1)]
    os.makedirs(os.path.join(o.out, 'jours'), exist_ok=True); os.makedirs(os.path.join(o.out, 'parts'), exist_ok=True)
    # on garde les parties déjà préparées (pour ajouter des années sans tout refaire)
    parts = {}
    for f in os.listdir(os.path.join(o.out, 'parts')):
        if f.endswith('.json'): parts.update(json.load(open(os.path.join(o.out, 'parts', f), encoding='utf-8')))
    months = {}
    for f in os.listdir(os.path.join(o.out, 'jours')):
        if f.endswith('.json'): months[f[:-5]] = json.load(open(os.path.join(o.out, 'jours', f), encoding='utf-8'))
    done = 0
    with ProcessPoolExecutor(o.j) as ex:
        for iso, day, ps in ex.map(one_day, [(o.do, d) for d in days], chunksize=4):
            months.setdefault(iso[:7], {})[iso] = day; parts.update(ps); done += 1
            if done % 30 == 0: print(done, '/', len(days), iso, file=sys.stderr)
    for m, v in months.items():
        json.dump(dict(sorted(v.items())), open(os.path.join(o.out, 'jours', m + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    # rangement : parties utilisées au moins 10 jours (psaumes, hymnes, ordinaire) → parts/commun.json, chargé une fois ;
    # les autres (propre des fêtes et des temps) → parts/AAAA-MM.json, le paquet du mois (une partie peut être dans plusieurs mois)
    use, by_month = {}, {}
    for m, v in months.items():
        for d in v.values():
            for ids in d['h'].values():
                for i in set(ids): use[i] = use.get(i, 0) + 1; by_month.setdefault(m, set()).add(i)
    common = {k: parts[k] for k in sorted(use) if use[k] >= 10}
    for f in os.listdir(os.path.join(o.out, 'parts')): os.remove(os.path.join(o.out, 'parts', f))
    json.dump(common, open(os.path.join(o.out, 'parts', 'commun.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for m, ids in by_month.items():
        json.dump({k: parts[k] for k in sorted(ids) if k not in common}, open(os.path.join(o.out, 'parts', m + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    all_days = sorted(d for v in months.values() for d in v)
    json.dump({'from': all_days[0], 'to': all_days[-1], 'source': 'Divinum Officium (MIT)', 'rubriques': '1960'},
              open(os.path.join(o.out, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('jours :', len(days), '· parties :', len(parts))


if __name__ == '__main__':
    main()
