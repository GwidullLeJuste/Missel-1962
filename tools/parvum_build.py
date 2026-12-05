#!/usr/bin/env python3
"""Petit Office de la Sainte Vierge (Officium parvum B.M.V.), rubriques de 1960, latin + français, préparé à l'avance.

Source : Divinum Officium (licence MIT), option « votive » C12. Leur programme est lancé ICI, une fois par jour et par heure ;
l'app ne contient que le résultat. Même découpage que tools/office_build.py.

  python3 tools/parvum_build.py --do /chemin/divinum-officium --from 2026-11-29 --to 2028-12-31

Sortie : data/parvum.json = { from, to, parts: {id: {la, fr}}, lists: [[ids…]…], days: {iso: [8 numéros de listes]} }
(les heures identiques d'un jour à l'autre ne sont stockées qu'une fois).
"""
import argparse, datetime as dt, hashlib, json, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_build import HOURS, Cells, clean_lines


def run(do, date, cmd):
    args = ['perl', 'officium.pl', 'date=%d-%d-%d' % (date.month, date.day, date.year), 'command=pray' + cmd,
            'version=Rubrics 1960 - 1960', 'lang1=Latin', 'lang2=Francais', 'content=1', 'votive=C12']
    r = subprocess.run(args, cwd=os.path.join(do, 'web', 'cgi-bin', 'horas'), capture_output=True, timeout=120)
    return r.stdout.decode('utf-8', 'replace')


def one_day(a):
    do, iso = a
    date = dt.date.fromisoformat(iso); hours, parts = [], {}
    for key, cmd in HOURS:
        p = Cells(); p.feed(run(do, date, cmd)); ids = []
        for row in p.rows:
            if len(row) < 2: continue
            la, fr = clean_lines(row[0]), clean_lines(row[1])
            if not la and not fr: continue
            sec = {'la': la, 'fr': fr}
            sid = hashlib.sha1(json.dumps(sec, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:10]
            parts[sid] = sec; ids.append(sid)
        hours.append(ids)
    return iso, hours, parts


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--do', required=True); ap.add_argument('--from', dest='a', required=True); ap.add_argument('--to', dest='b', required=True)
    ap.add_argument('--out', default=os.path.join(os.path.dirname(__file__), '..', 'data', 'parvum.json'))
    ap.add_argument('-j', type=int, default=os.cpu_count() or 2)
    o = ap.parse_args()
    a, b = dt.date.fromisoformat(o.a), dt.date.fromisoformat(o.b)
    days = [(a + dt.timedelta(n)).isoformat() for n in range((b - a).days + 1)]
    parts, lists, li, out = {}, [], {}, {}
    with ProcessPoolExecutor(o.j) as ex:
        for n, (iso, hours, ps) in enumerate(ex.map(one_day, [(o.do, d) for d in days], chunksize=4)):
            parts.update(ps); row = []
            for ids in hours:
                k = ','.join(ids)
                if k not in li: li[k] = len(lists); lists.append(ids)
                row.append(li[k])
            out[iso] = row
            if n % 30 == 0: print(n, '/', len(days), iso, file=sys.stderr, flush=True)
    used = {i for l in lists for i in l}
    json.dump({'from': o.a, 'to': o.b, 'parts': {k: parts[k] for k in sorted(used)}, 'lists': lists, 'days': out},
              open(o.out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('parties', len(used), 'listes', len(lists), 'Ko', os.path.getsize(o.out) // 1024)


if __name__ == '__main__':
    main()
