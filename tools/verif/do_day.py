"""Fait tourner missa.pl (Divinum Officium, Rubrics 1960) pour une date et extrait les éléments à comparer."""
import html, json, os, re, subprocess, sys
CGI = '/tmp/claude-0/-home-user/b824e11e-24f8-52ff-b16d-184bf040e2d3/scratchpad/do/web/cgi-bin/missa'
def run(mmddyyyy):
    env = dict(os.environ, QUERY_STRING=f'date1={mmddyyyy}&version=Rubrics%201960%20-%201960&lang2=Latin&command=praySanctaMissa', REQUEST_METHOD='GET')
    t = subprocess.run(['perl', 'missa.pl'], cwd=CGI, env=env, capture_output=True, timeout=120).stdout.decode('utf-8', 'replace')
    x = html.unescape(re.sub(r'<[^>]+>', '\n', t))
    L = [l.strip() for l in x.split('\n') if l.strip()]
    def sec(name):
        try: i = L.index(name)
        except ValueError: return None
        out = []
        for l in L[i + 1:]:
            if l in ('Top', 'Next'): break
            out.append(l)
        return ' '.join(out)
    hb = t[t.find('<FORM'):t.find('<B><I>Sancta Missa')]
    fonts = re.findall(r'<FONT COLOR="(\w+)">([^<]*)</FONT>', hb)
    title = html.unescape(fonts[0][1]).strip() if fonts else ''
    color = fonts[0][0] if fonts else ''
    mm = re.search(r'color:maroon;">([^<]*)</SPAN>', hb)
    classe = html.unescape(mm.group(1)).strip() if mm else ''
    hcomm = [html.unescape(n).strip() for c, n in fonts[1:]]
    pref = sec('Præfatio') or ''
    m = re.search(r'(?:ubíque grátias ágere|ubique gratias agere)[^:]*?:\s*(.{0,90})', pref)
    return {'title': title, 'color': color, 'hcomm': hcomm, 'classe': classe, 'gloria': (sec('Gloria') or '').strip() != 'omit.' and sec('Gloria') is not None,
            'credo': sec('Credo') is not None and (sec('Credo') or '').strip() != 'omit.',
            'introit': (sec('Introitus') or '')[:60], 'pref': pref,
            'comm': len(re.findall(r'Commemoratio', sec('Oratio') or '')), 'comm_names': re.findall(r'Commemoratio ([^.℣]{3,60})', sec('Oratio') or '')}
if __name__ == '__main__':
    print(json.dumps(run(sys.argv[1]), ensure_ascii=False))
