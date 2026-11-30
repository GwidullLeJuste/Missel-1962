"""Compare la couleur liturgique de chaque jour avec celle que Divinum Officium (missa.pl, Rubrics 1960) affiche.
DO écrit le titre en noir pour le blanc et en bleu pour les fêtes de la Vierge (blanc aussi)."""
import subprocess, os, re, html, json, datetime as dt
from concurrent.futures import ThreadPoolExecutor
CGI='/tmp/claude-0/-home-user/b824e11e-24f8-52ff-b16d-184bf040e2d3/scratchpad/do/web/cgi-bin/missa'
def one(d):
    q=d.strftime('%m-%d-%Y')
    env=dict(os.environ,QUERY_STRING=f'date1={q}&version=Rubrics%201960%20-%201960&lang2=Latin&command=praySanctaMissa',REQUEST_METHOD='GET')
    t=subprocess.run(['perl','missa.pl'],cwd=CGI,env=env,capture_output=True,timeout=180).stdout.decode('utf-8','replace')
    hb=t[t.find('<FORM'):t.find('<B><I>Sancta Missa')]
    m=re.search(r'<FONT(?: COLOR="(\w+)")?\s*>([^<]+)</FONT>',hb)
    return {'date':d.isoformat(),'color':(m.group(1) or 'black') if m else '?','title':html.unescape(m.group(2)).strip() if m else ''}
days=[dt.date(2026,11,29)+dt.timedelta(i) for i in range(364)]
with ThreadPoolExecutor(8) as ex: R=list(ex.map(one,days))
AP={x['date']:x for x in json.load(open(os.path.dirname(os.path.abspath(__file__))+'/app_days.json'))}
M={'black':'blanc','blue':'blanc','red':'rouge','purple':'violet','green':'vert','deeppink':'rose','grey':'noir'}
bad=[(r['date'],r['color'],r['title'],AP[r['date']]['color']) for r in R if M.get(r['color'])!=AP[r['date']]['color'].replace('or','blanc')]
for b in bad: print(*b)
print('jours comparés :',len(R),'· écarts de couleur :',len(bad))
