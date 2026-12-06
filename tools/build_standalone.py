"""Fabrique la version autonome (GitHub Pages / application installable) à partir de la page claude.ai.
Usage : python3 tools/build_standalone.py /chemin/vers/missel/index.html
"""
import os, sys, json, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'src-page.html'), encoding='utf-8').read()
cut = src.index('</style>') + len('</style>')
head, body = src[:cut], src[cut:]
head = head.replace('<meta charset="utf-8">\n', '').replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '')
# polices dans l'application (aucun appel à Google : marche sans internet)
head = re.sub(r'<link rel="preconnect"[^>]*>\n', '', head)
head = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^"]*">', '<link rel="stylesheet" href="fonts/fonts.css">', head)
import hashlib
ver = hashlib.sha1(b''.join(open(os.path.join(ROOT, f), 'rb').read() for f in ['app.js', 'calendar.js', 'exsurge.min.js'] + ['icons/' + i for i in sorted(os.listdir(os.path.join(ROOT, 'icons'))) if os.path.isfile(os.path.join(ROOT, 'icons', i))] + ['icons/alt/' + i for i in sorted(os.listdir(os.path.join(ROOT, 'icons', 'alt'))) if i.endswith('-180.png')] + ['icons/myst/' + i for i in sorted(os.listdir(os.path.join(ROOT, 'icons', 'myst')))] + ['icons/chas/' + i for i in sorted(os.listdir(os.path.join(ROOT, 'icons', 'chas')))]) + src.encode()).hexdigest()[:10]  # page entière (styles compris) : un changement de CSS met aussi l'app à jour
body = body.replace('src="./app.js"', f'src="./app.js?v={ver}"').replace('src="./calendar.js"', f'src="./calendar.js?v={ver}"').replace('src="./exsurge.min.js"', f'src="./exsurge.min.js?v={ver}"')
page = f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#3d2458">
<meta name="description" content="Missel romain 1962 : la messe du jour en latin et en traduction, avec les partitions grégoriennes à écouter.">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Missale Fidelium">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/favicon-64.png" type="image/png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<style>:root{{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}}body{{margin:0}}img{{max-width:100%}}[hidden]{{display:none!important}}</style>
{head}
</head>
<body>
{body}
<script>
if ('serviceWorker' in navigator) {{
  window.addEventListener('load', () => {{
    navigator.serviceWorker.register('sw.js', {{ updateViaCache: 'none' }}).then(reg => {{
      // à chaque retour dans l'application (Android la garde souvent ouverte), on cherche une mise à jour
      document.addEventListener('visibilitychange', () => {{ if (document.visibilityState === 'visible') reg.update().catch(() => {{}}); }});
      setInterval(() => reg.update().catch(() => {{}}), 30 * 60 * 1000);
      return navigator.serviceWorker.ready;
    }}).then(reg => {{
      let vl = 'fr';
      try {{ vl = localStorage.getItem('missel-vl') || 'auto'; }} catch (e) {{}}
      const ok = ['fr', 'en', 'it', 'es', 'pt', 'pl', 'nl'];
      if (!ok.includes(vl)) {{ const n = (navigator.languages || [navigator.language || 'fr']).map(l => (l || '').slice(0, 2)).find(l => ok.includes(l)); vl = n || 'fr'; }}
      if (reg.active) reg.active.postMessage({{ warm: vl }});
    }}).catch(() => {{}});
  }});
  // une nouvelle version vient d'être installée : on recharge (sauf si un chant est en cours de lecture)
  let reloaded = false;
  navigator.serviceWorker.addEventListener('message', e => {{
    if (!e.data || e.data.type !== 'updated' || reloaded) return;
    const go = () => {{ if (reloaded) return; reloaded = true; try {{ sessionStorage.setItem('missel-updated', '1'); }} catch (x) {{}} location.reload(); }};
    if (document.getElementById('player') && !document.getElementById('player').hidden) {{
      const t = setInterval(() => {{ if (document.getElementById('player').hidden) {{ clearInterval(t); go(); }} }}, 2000);
    }} else go();
  }});
  try {{
    if (sessionStorage.getItem('missel-updated')) {{
      sessionStorage.removeItem('missel-updated');
      // la fenêtre « Mise à jour installée » passe toujours avant les nouveautés (maybeTour attend tant que missel_upd est vrai)
      window.missel_upd = true;
      const show = () => {{ if (window.showUpdateDone) window.showUpdateDone(); else window.missel_upd = false; }};
      if (document.readyState === 'complete') show(); else window.addEventListener('load', show);
    }}
  }} catch (x) {{}}
}}
</script>
</body>
</html>
'''
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(page)

data = sorted(os.listdir(os.path.join(ROOT, 'data')))
core = ['./', 'index.html', 'app.js?v=' + ver, 'calendar.js?v=' + ver, 'exsurge.min.js?v=' + ver, 'calendar.js', 'manifest.webmanifest',
        'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-64.png']
core += ['data/' + f for f in data if re.match(r'^(calendar|chants|chants_lib|prieres|poly|chapelet)\.json$|^(m|g|o|t)_|^poly_', f)]
core += ['fonts/' + f for f in sorted(os.listdir(os.path.join(ROOT, 'fonts')))]
core += ['pdf/' + f for f in sorted(os.listdir(os.path.join(ROOT, 'pdf')))]
core += ['icons/maskable-512.png', 'icons/vitrail.svg', 'confidentialite.html', 'montre.html']
core += ['sons/' + f for f in sorted(os.listdir(os.path.join(ROOT, 'sons')))]  # cloches des notifications (aperçu)
core += ['icons/alt/' + i for i in sorted(os.listdir(os.path.join(ROOT, 'icons', 'alt'))) if i.endswith('-180.png')]
core += ['icons/myst/' + i for i in sorted(os.listdir(os.path.join(ROOT, 'icons', 'myst')))]
core += ['icons/chas/' + i for i in sorted(os.listdir(os.path.join(ROOT, 'icons', 'chas')))]  # fonds de carte « chasuble », aussi hors ligne  # vitraux des mystères et des stations, aussi hors ligne  # aperçus des icônes au choix (réglages), aussi hors ligne
# essais des voix de synthèse (dans l'application ; les voix elles-mêmes se téléchargent à la demande, Réglages › Voix)
if os.path.isdir(os.path.join(ROOT, 'voix', 'essai')): core += ['voix/essai/' + f for f in sorted(os.listdir(os.path.join(ROOT, 'voix', 'essai'))) if f.endswith('.mp3')]
vfiles = {}
for f in data:
    m = re.match(r'^v_([a-z]+)_', f)
    if m:
        vfiles.setdefault(m.group(1), []).append('data/' + f)
pdf = ['pdf/' + f for f in sorted(os.listdir(os.path.join(ROOT, 'pdf')))]
# « Tout télécharger » (Réglages) : la liste de tous les fichiers de données, y compris le bréviaire, la Bible et les livres (Ludwig, 7 déc. 2026)
tout = []
for d in ('data', 'fonts', 'pdf'):
    for base, _, files in os.walk(os.path.join(ROOT, d)):
        for f in sorted(files):
            fp = os.path.join(base, f); rel = os.path.relpath(fp, ROOT).replace(os.sep, '/')
            tout.append([rel, os.path.getsize(fp)])
json.dump(sorted(tout), open(os.path.join(ROOT, 'tout.json'), 'w'), separators=(',', ':'))
sw = open(os.path.join(ROOT, 'tools', 'sw.template.js'), encoding='utf-8').read()
heavy = [u for u in core if u.startswith(('data/', 'fonts/', 'pdf/'))]  # gros fichiers : gardés d'une version à l'autre
light = [u for u in core if u not in heavy]
dh = hashlib.sha1()
for d in ('data', 'fonts', 'pdf'):
    for f in sorted(os.listdir(os.path.join(ROOT, d))):
        if not os.path.isfile(os.path.join(ROOT, d, f)): continue  # data/office/ : liturgie des heures, gardée au fil des consultations
        dh.update(f.encode()); dh.update(open(os.path.join(ROOT, d, f), 'rb').read())
dver = dh.hexdigest()[:10]
sw = sw.replace('__DATAVERSION__', dver).replace('__LIGHT__', json.dumps(light)).replace('__HEAVY__', json.dumps(heavy))
sw = sw.replace('__VERSION__', ver).replace('__CORE__', json.dumps(core)).replace('__VFILES__', json.dumps(vfiles)).replace('__PDF__', json.dumps(pdf))
open(os.path.join(ROOT, 'sw.js'), 'w', encoding='utf-8').write(sw)
print('index.html + sw.js écrits ; fichiers de base :', len(core))
