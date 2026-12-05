#!/usr/bin/env python3
"""Partitions de l'Angélus chanté (demande de Ludwig, 5 déc. 2026).

- Versets et répons (V/ R/) et oraison « Gratiam tuam » : chantés recto tono (sur une seule note, le ton le plus simple),
  partitions écrites ici pour l'app d'après le texte latin du Rituel / Bréviaire romain (domaine public).
- L'Ave Maria et le Regina cæli (temps pascal) sont déjà dans l'app (jgabc, Unlicense : 1860 Ave Maria, Liber Usualis
  p. 1861 ; 2290 Regina cæli, ton simple).

Utilisation : python3 tools/angelus_chant.py   (écrit data/g_360.json et les noms dans data/chants.json)
"""
import json, os, re

ROOT = os.path.join(os.path.dirname(__file__), '..')
NOTE = 'h'   # clé d'ut 4e ligne : la


def recto(text):
    """« Án-ge-lus Dó-mi-ni » → « Án(h)ge(h)lus(h) Dó(h)mi(h)ni(h) » ; « | » = petite pause, « || » = demi-pause,
    « V/ » et « R/ » = signes du verset et du répons ; « ¶ » = fin de phrase (double barre)."""
    out = []
    for tok in text.split():
        if tok == '|': out.append('(,)'); continue
        if tok == '||': out.append('(:)'); continue
        if tok == '¶': out.append('(::)'); continue
        if tok in ('V/', 'R/'): out.append('<sp>' + tok + '</sp>.'); continue
        out.append(''.join(s + '(' + NOTE + ')' for s in tok.split('-')))
    return ' '.join(out)


PIECES = {
    90001: ('Angélus · 1er verset', 'V/ Án-ge-lus Dó-mi-ni nun-ti-á-vit Ma-rí-æ. ¶ R/ Et con-cé-pit de Spí-ri-tu San-cto. ¶'),
    90002: ('Angélus · 2e verset', 'V/ Ec-ce an-cíl-la Dó-mi-ni. ¶ R/ Fi-at mi-hi se-cún-dum ver-bum tu-um. ¶'),
    90003: ('Angélus · 3e verset', 'V/ Et Ver-bum ca-ro fa-ctum est. ¶ R/ Et ha-bi-tá-vit in no-bis. ¶'),
    90004: ('Angélus · verset et oraison',
            'V/ O-ra pro no-bis, | san-cta De-i Gé-ni-trix. ¶ R/ Ut di-gni ef-fi-ci-á-mur | pro-mis-si-ó-ni-bus Chri-sti. ¶ '
            'O-ré-mus. || Grá-ti-am tu-am, | quǽ-su-mus, Dó-mi-ne, | mén-ti-bus no-stris in-fún-de: || '
            'ut qui, Án-ge-lo nun-ti-án-te, | Chri-sti Fí-li-i tu-i in-car-na-ti-ó-nem co-gnó-vi-mus, || '
            'per pas-si-ó-nem e-jus et cru-cem | ad re-sur-re-cti-ó-nis gló-ri-am per-du-cá-mur. || '
            'Per e-ún-dem Chri-stum Dó-mi-num no-strum. ¶ R/ A-men. ¶'),
}

ch = json.load(open(os.path.join(ROOT, 'data', 'chants.json'), encoding='utf-8'))
B = ch['buckets']
files = {}
for i, (name, txt) in PIECES.items():
    gabc = 'name: %s;\noffice-part: Varia;\nmode: ;\nbook: Rituale Romanum (texte), recto tono;\ntranscriber: Missale Fidelium;\n%%%%\n(c4) %s' % (name, recto(txt))
    f = os.path.join(ROOT, 'data', 'g_%d.json' % (i // B))
    if f not in files: files[f] = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
    files[f][str(i)] = gabc
    ch['meta'][str(i)] = ['lib', name + ' · recto tono', '']
for f, d in files.items():
    json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(ch, open(os.path.join(ROOT, 'data', 'chants.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('ok', [os.path.basename(f) for f in files])
