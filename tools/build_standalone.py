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
page = f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#3d2458">
<meta name="description" content="Missel romain 1962 : la messe du jour en latin et en traduction, avec les partitions grégoriennes à écouter.">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Missel 1962">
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
    navigator.serviceWorker.register('sw.js').then(reg => navigator.serviceWorker.ready).then(reg => {{
      let vl = 'fr';
      try {{ vl = localStorage.getItem('missel-vl') || 'auto'; }} catch (e) {{}}
      const ok = ['fr', 'en', 'it', 'es', 'pt', 'pl', 'nl'];
      if (!ok.includes(vl)) {{ const n = (navigator.languages || [navigator.language || 'fr']).map(l => (l || '').slice(0, 2)).find(l => ok.includes(l)); vl = n || 'fr'; }}
      if (reg.active) reg.active.postMessage({{ warm: vl }});
    }}).catch(() => {{}});
  }});
}}
</script>
</body>
</html>
'''
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(page)

data = sorted(os.listdir(os.path.join(ROOT, 'data')))
core = ['./', 'index.html', 'app.js', 'calendar.js', 'exsurge.min.js', 'manifest.webmanifest',
        'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-64.png']
core += ['data/' + f for f in data if re.match(r'^(calendar|chants)\.json$|^(m|g|o|t)_', f)]
core += ['fonts/' + f for f in sorted(os.listdir(os.path.join(ROOT, 'fonts')))]
core += ['pdf/' + f for f in sorted(os.listdir(os.path.join(ROOT, 'pdf')))]
core += ['icons/maskable-512.png', 'confidentialite.html', 'montre.html']
vfiles = {}
for f in data:
    m = re.match(r'^v_([a-z]+)_', f)
    if m:
        vfiles.setdefault(m.group(1), []).append('data/' + f)
pdf = ['pdf/' + f for f in sorted(os.listdir(os.path.join(ROOT, 'pdf')))]
ver = str(int(os.path.getmtime(os.path.join(ROOT, 'app.js'))))
sw = open(os.path.join(ROOT, 'tools', 'sw.template.js'), encoding='utf-8').read()
sw = sw.replace('__VERSION__', ver).replace('__CORE__', json.dumps(core)).replace('__VFILES__', json.dumps(vfiles)).replace('__PDF__', json.dumps(pdf))
open(os.path.join(ROOT, 'sw.js'), 'w', encoding='utf-8').write(sw)
print('index.html + sw.js écrits ; fichiers de base :', len(core))
