"""Fabrique data/prieres.json (onglet « Prières ») : texte dans la langue de l’application + latin.
Textes dans tools/library_prayers.py ; Notre Père, Je vous salue Marie, Gloire au Père et Credo
sont repris de Divinum Officium (horas/<langue>/Psalterium/Common/Prayers.txt).
Usage : python3 tools/prieres.py <dossier www de Divinum Officium> <dossier data de sortie>
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from library_prayers import PRAYERS
from library_chapelet import CHAPELET
from library_prayers2 import NEW_SECTIONS, MORE, MOMENTS, ORDER
from litanies import litany
import library_prayers3  # 2e série : complète les listes ci-dessus (litanies, chemin de croix, psaumes, saints…)
# trois grands moments (choix de Ludwig) : pendant la messe, après la messe, chez soi ; ordre des sections dans ORDER
PRAYERS = [dict(sec) for sec in [CHAPELET] + PRAYERS]
for sec in PRAYERS:
    sec['mom'] = MOMENTS[sec['sec']]
    sec['items'] = list(sec['items']) + MORE.get(sec['sec'], [])
PRAYERS += NEW_SECTIONS
PRAYERS.sort(key=lambda sec: ORDER.index(sec['sec']))

DO, OUT = sys.argv[1], sys.argv[2]
LANGS = {'fr': 'Francais', 'en': 'English', 'it': 'Italiano', 'es': 'Espanol', 'pt': 'Portugues', 'pl': 'Polski', 'nl': 'Nederlands'}

def do_section(lang, name):
    txt = open(f'{DO}/horas/{lang}/Psalterium/Common/Prayers.txt', encoding='utf-8').read().replace('\r', '')
    m = re.search(r'^\[' + re.escape(name) + r'\]\n(.*?)(?=^\[|\Z)', txt, re.S | re.M)
    lines = []
    for ln in m.group(1).strip().split('\n'):
        ln = re.sub(r'^v\.\s*', '', ln.strip())
        ln = re.sub(r'\s*\*\s*', ' ', ln).replace(' +', '').strip()
        if ln:
            lines.append(ln)
    return lines

out = []
for sec in PRAYERS:
    items = []
    for it in sec['items']:
        if 'psalm' in it:
            # psaume de Divinum Officium : latin et français (verset par ligne, sans la numérotation ni l'astérisque)
            def ps(lang):
                lines = open(f'{DO}/horas/{lang}/Psalterium/Psalmorum/Psalm{it["psalm"]}.txt', encoding='utf-8').read().replace('\r', '').strip().split('\n')
                return [re.sub(r'\s*[*†]\s*', ' ', re.sub(r'^\d+:\d+[a-z]?\s*', '', l)).strip() for l in lines if re.match(r'^\d+:\d+', l)]
            la = ps('Latin'); tr = {'fr': ps('Francais')}
            t, lt = it['t'], it.get('la_t', '')
            if not t:
                # titre : « Psaume N — » et le début du psaume (jusqu'à la première ponctuation)
                def inc(v, n):
                    w = re.split(r'[,;:.!?]', v)[0].split()
                    if len(w) < 3: w = re.sub(r'[,;:.!?]', '', v).split()  # début trop court (« Seigneur, ») : on prend la suite
                    return w[:n]
                f = ' '.join(inc(tr['fr'][0], 7)); lt = ' '.join(inc(la[0], 5)).replace('(Aleph) ', '')
                t = {'fr': f'Psaume {it["psalm"]} — {f}', 'en': f'Psalm {it["psalm"]}'}
            items.append({'k': it['key'], 't': t, 'lt': lt, 'la': la, 'tr': tr}); continue
        if 'do_litany' in it:
            # litanie de Divinum Officium : lignes jusqu'au Notre Père ; « _ » sépare les groupes
            def dl(lang):
                txt = open(f'{DO}/horas/{lang}/Psalterium/Special/Preces.txt', encoding='utf-8').read().replace('\r', '')
                m = re.search(r'^\[' + re.escape(it['do_litany']) + r'\]\n(.*?)(?=^\$|^\[)', txt, re.S | re.M)
                paras, cur = [], []
                for ln in m.group(1).split('\n'):
                    ln = re.sub(r'^v\.\s*', '', ln.strip())
                    if not ln or ln.startswith('#'): continue
                    if ln == '_':
                        if cur: paras.append(' '.join(cur)); cur = []
                    else: cur.append(ln if re.search(r'[.!?]$', ln) else ln + '.')
                if cur: paras.append(' '.join(cur))
                return paras
            la = dl('Latin'); tr = {'fr': dl('Francais')}
            items.append({'k': it['key'], 't': it['t'], 'lt': it.get('la_t', ''), 'la': la, 'tr': tr, 'lit': {'la': litany(la), 'fr': litany(tr['fr'])}}); continue
        if 'do' in it:
            la = do_section('Latin', it['do'])
            tr = {code: do_section(folder, it['do']) for code, folder in LANGS.items()}
            tr.update({code: it[code] for code in LANGS if it.get(code)})  # texte fourni à la main : prioritaire
        else:
            la = it.get('la')
            tr = {code: it[code] for code in LANGS if it.get(code)}
        # dans le latin, les indications (lignes « ! ») sont en français : on les retire
        if la:
            la = [l for l in la if not l.startswith('!')]
        lit = {'lit': {'la': litany(la) if la else [], 'fr': litany(tr.get('fr', []))}} if it['key'].startswith('lit-') else {}
        items.append({'k': it['key'], 't': it['t'], 'lt': it.get('la_t', ''), 'la': la, 'tr': tr, **({'days': it['days']} if it.get('days') else {}), **({'hr': it['hr']} if it.get('hr') else {}), **({'vc': it['stations']} if it.get('stations') else {}), **lit})
    out.append({'sec': sec['sec'], 'mom': sec['mom'], 'items': items})
json.dump(out, open(f'{OUT}/prieres.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('prieres.json :', sum(len(s['items']) for s in out), 'prières')
