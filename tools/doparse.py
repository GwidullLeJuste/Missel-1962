"""Parser for Divinum Officium data files, resolved for 'Rubrics 1960 - 1960'."""
import os, re

DO = '/tmp/claude-0/-home-user/b824e11e-24f8-52ff-b16d-184bf040e2d3/scratchpad/do/web/www'
VERSION = 'Rubrics 1960 - 1960'

SUBJECTS = r'(rubrica|rubricis|communi|tempore|feria|missa|die|officio|commune|votiva|ad|mense|anno|dioecesis|tonus|toni)'
COND_LINE = re.compile(r'^\s*\(\s*((?:sed|vero|atque|attamen|si|deinde)\b\s*)*(.*?)\s*\)\s*$', re.I)
SCOPE_RE = re.compile(r'\s*(?:\bloco\s+(?:hu[ij]us\s+versus|horum\s+versuum)\b)?\s*\b((?:dicitur|dicuntur)(?:\s+semper)?|(?:(?:hic|hoc|hæc|haec|hi)\s+versus\s+)?(?:omittitur|omittuntur))\b\s*$', re.I)

PRED_FALSE = {'tridentina', 'monastica', 'innovata', 'innovatis', 'cisterciensis', 'altovadensis'}


def vero_atom(atom, ctx):
    atom = atom.strip().lower()
    if not atom:
        return True
    neg = False
    if atom.startswith('non '):
        neg = True
        atom = atom[4:].strip()
    m = re.match(r'(\w+)\s*(.*)', atom)
    subj, pred = m.group(1), m.group(2).strip()
    if subj not in ('rubrica', 'rubricis', 'communi', 'tempore', 'feria', 'missa', 'die', 'officio',
                    'commune', 'votiva', 'ad', 'mense', 'anno', 'dioecesis', 'tonus', 'toni'):
        # bare predicate => rubrica
        pred = atom
        subj = 'rubrica'
    if subj in ('rubrica', 'rubricis', 'communi'):
        val = VERSION
        if pred in PRED_FALSE:
            r = False
        elif pred == 'summorum pontificum':
            r = True
        elif pred.startswith('divino'):
            r = False
        else:
            r = re.search(re.escape(pred), val, re.I) is not None
    elif subj == 'missa':
        r = pred in ('prima', 'longior') and ctx.get('missa', 1) == 1
    elif subj == 'ad':
        r = 'missam' in pred
    elif subj == 'tempore':
        t = ctx.get('tempus')
        if t is None:
            r = False
        else:
            preds = {'paschali': r'Paschæ|Ascensionis|Octava Pentecostes', 'post septuagesimam': r'Septua|Quadra|Passio'}
            r = re.search(preds.get(pred, re.escape(pred)), t, re.I) is not None
    else:
        r = False
    return (not r) if neg else r


def vero(cond, ctx=None):
    ctx = ctx or {}
    cond = cond.strip()
    # split on 'aut' (or) at top level; 'et' (and); 'nisi' (and not)
    for orpart in re.split(r'\baut\b', cond, flags=re.I):
        # handle nisi
        parts = re.split(r'\bnisi\b', orpart, flags=re.I)
        ok = all(vero_atom(a, ctx) for a in re.split(r'\bet\b', parts[0], flags=re.I))
        for n in parts[1:]:
            if all(vero_atom(a, ctx) for a in re.split(r'\bet\b', n, flags=re.I)):
                ok = False
        if ok:
            return True
    return False


def is_conditional(inner):
    return re.search(r'\b' + SUBJECTS + r'\b', inner, re.I) and not re.search(r'[:;,]', inner.split(' ')[-1] if False else '') \
        and len(inner) < 120 and not re.search(r'Sacerdos|dicit|manibus|calicem|hostiam', inner, re.I)


def apply_line_conditions(lines, ctx=None):
    out = []
    i = 0
    skip_mode = None  # None | 'line' | 'chunk'
    while i < len(lines):
        ln = lines[i]
        m = COND_LINE.match(ln)
        if m and is_conditional(m.group(2) or ''):
            stop = (m.group(1) or '').strip().lower()
            body = m.group(2)
            sm = SCOPE_RE.search(body)
            scope = ''
            if sm:
                scope = sm.group(1).lower()
                body = body[:sm.start()].strip()
            res = vero(body, ctx)
            implicit_back = any(w in stop for w in ('sed', 'vero', 'atque', 'attamen'))
            if 'omittuntur' in scope:
                back = 'nest'
            elif 'omittitur' in scope or 'versus' in scope:
                back = 'chunk'
            elif 'semper' not in scope and implicit_back:
                back = 'line'
            else:
                back = None
            if 'omitt' in scope:
                fwd = None
            elif 'dicuntur' in scope:
                fwd = 'chunk'
            else:
                fwd = 'chunk' if back in ('chunk', 'nest') else 'line'
            if res:
                if back == 'line':
                    # remove previous non-empty line
                    while out and out[-1].strip() == '':
                        out.pop()
                    if out:
                        out.pop()
                elif back == 'chunk':
                    while out and out[-1].strip() == '':
                        out.pop()
                    while out and out[-1].strip() != '':
                        out.pop()
                elif back == 'nest':
                    out = []
                i += 1
                continue
            else:
                # skip forward scope
                i += 1
                if fwd == 'line':
                    if i < len(lines):
                        i += 1
                elif fwd == 'chunk':
                    while i < len(lines) and lines[i].strip() != '':
                        i += 1
                continue
        out.append(ln)
        i += 1
    return out


_cache = {}


def read_raw(path):
    if path in _cache:
        return _cache[path]
    if not os.path.exists(path):
        _cache[path] = None
        return None
    with open(path, encoding='utf-8') as f:
        txt = f.read().replace('\r', '')
    _cache[path] = txt
    return txt


def parse_sections(txt, ctx=None):
    """Return dict section->list of lines, applying section header conditions and line conditions."""
    secs = {}
    won = set()
    cur, buf, take = '__pre__', [], True
    def flush():
        if take:
            secs[cur] = buf[:]
    for ln in txt.split('\n'):
        m = re.match(r'^\[([^\]]+)\]\s*(?:\((.*)\))?\s*$', ln)
        if m:
            flush()
            cur, buf = m.group(1).strip(), []
            c = m.group(2)
            if c:
                take = vero(re.sub(r'^(sed|vero|atque|attamen|si|deinde)\s+', '', c.strip(), flags=re.I), ctx)
                if take:
                    won.add(cur)
            else:
                take = cur not in won
            continue
        buf.append(ln)
    flush()
    for k in list(secs):
        lines = apply_line_conditions(secs[k], ctx)
        while lines and lines[-1].strip() == '':
            lines.pop()
        while lines and lines[0].strip() == '':
            lines.pop(0)
        secs[k] = lines
    return secs


def lang_paths(lang, rel):
    """Candidate file paths for a relative name like 'Sancti/12-08' or 'Commune/C4a'."""
    rel = rel.replace('.txt', '')
    c = [f'{DO}/missa/{lang}/{rel}.txt']
    if rel.startswith('Commune') or rel.startswith('Sancti') or rel.startswith('Tempora'):
        c.append(f'{DO}/horas/{lang}/{rel}.txt')
    return c


_file_cache = {}


def load_file(lang, rel, ctx=None):
    key = (lang, rel, str(ctx))
    if key in _file_cache:
        return _file_cache[key]
    res = None
    for p in lang_paths(lang, rel):
        txt = read_raw(p)
        if txt is not None:
            res = parse_sections(txt, ctx)
            # whole-file inheritance: '@Path' in pre-section
            pre = res.get('__pre__', [])
            for ln in pre:
                mm = re.match(r'^@([\w/\-]+)\s*$', ln.strip())
                if mm:
                    base = load_file(lang, mm.group(1), ctx)
                    if base:
                        merged = dict(base)
                        merged.update({k: v for k, v in res.items() if k != '__pre__'})
                        res = merged
            break
    _file_cache[key] = res
    return res


def resolve_section(lang, rel, sec, ctx=None, depth=0):
    """Return list of lines for section sec of file rel, resolving @ references."""
    if depth > 12:
        return None
    f = load_file(lang, rel, ctx)
    if f is None or sec not in f:
        return None
    return resolve_lines(lang, rel, sec, f[sec], ctx, depth)


def resolve_lines(lang, rel, sec, lines, ctx, depth):
    out = []
    for ln in lines:
        m = re.match(r'^@([\w/\-]*)(?::([^:]+?))?(?::(s/.*))?\s*$', ln.strip())
        if m:
            path = m.group(1) or rel
            tsec = (m.group(2) or sec).strip()
            subs = m.group(3)
            got = resolve_section(lang, path, tsec, ctx, depth + 1)
            if got is None:
                continue
            if subs:
                txt = '\n'.join(got)
                for sm in re.finditer(r's/((?:[^/\\]|\\.)*)/((?:[^/\\]|\\.)*)/(\w*)', subs):
                    pat, rep, fl = sm.group(1), sm.group(2), sm.group(3)
                    rep = re.sub(r'\$(\d)', r'\\\1', rep)
                    try:
                        flags = re.S if 's' in fl else 0
                        if 'm' in fl:
                            flags |= re.M
                        txt = re.sub(pat, rep, txt, count=0 if 'g' in fl else 1, flags=flags)
                    except re.error:
                        pass
                got = txt.split('\n')
            out.extend(got)
        else:
            out.append(ln)
    return out
