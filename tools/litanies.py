"""Mise en page des litanies : chaque invocation sur sa ligne, la réponse (« ayez pitié de nous », « priez pour nous »…) à la ligne en dessous.
Utilisé par tools/prieres.py (règle de Ludwig, voir CLAUDE.md)."""
import re, json
RESP = ['intercédez pour nous', 'délivrez-moi, Jésus', 'exaucez-moi', 'Jésus, donnez-moi la grâce de le désirer', 'oráte pro nobis', 'intercédite pro nobis', 'priez pour nous, Jésus', 'Seigneur ayez pitié', 'Christ ayez pitié', 'ayez pitié', 'ayez pitié de nous, Jésus', 'ayez pitié de nous', 'priez pour nous', 'délivrez-nous, Jésus', 'délivrez-nous, Seigneur', 'pardonnez-nous, Jésus', 'pardonnez-nous, Seigneur',
        'exaucez-nous, Jésus', 'exaucez-nous, Seigneur', 'écoutez-nous', 'exaucez-nous', 'nous vous en prions, écoutez-nous',
        'miserére nobis, Jesu', 'miserére nobis', 'ora pro nobis', 'líbera nos, Jesu', 'líbera nos, Dómine', 'parce nobis, Jesu', 'parce nobis, Dómine',
        'exáudi nos, Jesu', 'exáudi nos, Dómine', 'audi nos', 'exáudi nos', 'te rogámus, audi nos', 'eléison']
RESP.sort(key=len, reverse=True)
def split_invocations(body):
    segs = body.split(', ')
    # « Cœur de Jésus, Fils du Père éternel » : une seule virgule et deux débuts différents = une seule invocation
    if len(segs) == 2 and segs[1][:1].isupper() and segs[0].split()[0] != segs[1].split()[0] and len(segs[0].split()) >= 2:
        return [body]
    first = body.split(', ')[0]
    # préfixe répété (« Cœur de Jésus, … », « Jésus, … ») : on coupe devant chaque répétition
    pre = first if len(first.split()) <= 3 else ''
    if pre and body.count(', ' + pre) >= 1:
        parts = re.split(r', (?=' + re.escape(pre) + r'\b)', body)
    else:
        parts = re.split(r', (?=[A-ZÀ-ÖØ-ÞŒÆ])', body)
    parts = [p.strip(' ,') for p in parts if p.strip(' ,')]
    # « Fils, Rédempteur du monde, qui êtes Dieu », « Pater de cælis, Deus » : une seule invocation
    out = []
    for p in parts:
        if out and (len(out[-1].split()) == 1 or p in ('Deus', 'Dieu')): out[-1] += ', ' + p
        else: out.append(p)
    return out
def litany(paras):
    out = []
    for para in paras:
        if re.match(r'^(V\.|R\.|Prions|Orémus|!)', para):
            out.append({'p': para}); continue
        para = re.sub(r'\s+', ' ', para)
        sents = re.split(r'(?<=[.!?])\s+', para)
        lines = []
        ok = True
        for s in sents:
            s0 = s.rstrip('.!? ')
            r = next((r for r in RESP if s0.endswith(', ' + r) or s0 == r), None)
            if not r: ok = False; break
            body = s0[:-len(r)].rstrip(', ').strip()
            if not body: lines.append([s0, '']); continue  # « Seigneur, ayez pitié » : une ligne seule
            for inv in split_invocations(body): lines.append([inv, r])
        out.append({'l': lines} if ok and lines else {'p': para})
    return out
