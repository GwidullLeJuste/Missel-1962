#!/usr/bin/env python3
"""Fabrique les fichiers audio des voix de Missale Fidelium (demande de Ludwig, 5 déc. 2026).

Lancé par « Fabriquer les voix.exe » (Windows, voir lanceur.c et paquet.py) ou « Fabriquer les voix.command » (Mac, voir mac.command), sans compte ni serveur :
- moteur Chatterbox multilingue (Resemble AI, licence MIT), téléchargé une fois depuis Hugging Face ;
- deux voix d'homme, imitées à partir de courts enregistrements du corpus CML-TTS (CC BY 4.0) : ref/*.wav ;
- français et latin (le latin est lu à l'italienne : prononciation romaine).

Écrit voix/<voix>/<langue>/<id>.mp3 (mono, 32 kbit/s), les essais voix/essai/<voix>-<langue>.mp3 et l'index voix/index.json.
On peut l'arrêter à tout moment (fermer la fenêtre) : au prochain lancement, il reprend là où il en était.
Option : --paquets prieres,chapelet  (seulement ces paquets) ; --voix basse ; --langues fr
"""
import argparse, json, os, re, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))          # <paquet>/programme
ROOT = os.path.dirname(HERE)                                # <paquet> : à côté de « Fabriquer les voix.exe »
if sys.stdout is None or sys.stderr is None or (os.name == 'nt' and '--console' not in sys.argv):   # lancé par le .exe (console cachée) : journal dans un fichier
    sys.stdout = sys.stderr = open(os.path.join(os.environ.get('MFW') or HERE, 'journal.txt'), 'a', encoding='utf-8', buffering=1)
OUT = os.path.join(ROOT, 'voix')
VOIX = {'basse': ('Voix de basse', 'Homme, voix très grave'), 'chaude': ('Voix chaude', 'Homme, voix grave et chaleureuse')}
ORDRE = ['prieres', 'chapelet', 'croix', 'avent', 'noel', 'careme', 'paques', 'pentecote', 'saints']
ESSAI = {'fr': 'Suite du saint Évangile selon saint Luc. En ce temps-là, Jésus dit à ses disciples : Il y aura des signes dans le soleil, dans la lune et dans les étoiles.',
         'la': 'Sequéntia sancti Evangélii secúndum Lucam. In illo témpore: Dixit Jesus discípulis suis: Erunt signa in sole, et luna, et stellis.'}

def ecc(t):
    """Latin → orthographe lue à l'italienne (prononciation romaine)."""
    t = t.replace('ǽ', 'è').replace('æ', 'e').replace('Æ', 'E').replace('œ', 'e').replace('Œ', 'E')
    t = re.sub(r'(?<![stxSTX])ti(?=[aeiouáéíóú])', 'zi', t)
    t = t.replace('J', 'I').replace('j', 'i').replace('y', 'i')
    return t.translate(str.maketrans('áéíóúý', 'àèìòùì'))

def morceaux(t, n=260):
    """Découpe en phrases de moins de n caractères (le moteur lit mieux des phrases courtes)."""
    out = []
    for p in re.split(r'(?<=[.;:?!])\s+', t):
        while len(p) > n:
            i = p.rfind(', ', 0, n); i = i + 1 if i > 40 else n
            out.append(p[:i].strip()); p = p[i:].strip()
        if p: out.append(p)
    res = []
    for p in out:
        if res and (len(p) < 25 or len(res[-1]) < 25) and len(res[-1]) + len(p) < n: res[-1] += ' ' + p
        else: res.append(p)
    return res

def index(T):
    """voix/index.json : pour chaque paquet, ses textes et la taille déjà fabriquée par voix et langue."""
    packs = {}
    for p, titre in T['packs'].items():
        ids = sorted(i for i, u in T['units'].items() if p in u['p'])
        size, done = {}, {}
        for v in VOIX:
            for l in ('fr', 'la'):
                fs = [os.path.join(OUT, v, l, i + '.mp3') for i in ids if T['units'][i][l]]
                ok = [f for f in fs if os.path.exists(f)]
                size[v + '/' + l] = sum(os.path.getsize(f) for f in ok)
                done[v + '/' + l] = len(ok) == len(fs) and len(fs) > 0
        packs[p] = {'t': titre, 'ids': ids, 'size': size, 'done': done}
    faites = [k for k in VOIX if os.path.isdir(os.path.join(OUT, k))] or list(VOIX)   # une seule voix fabriquée (choix sur Mac) : l'app ne propose qu'elle
    data = {'v': 1, 'date': time.strftime('%Y-%m-%d'), 'voix': {k: {'t': a, 'd': b} for k, (a, b) in VOIX.items() if k in faites},
            'moteur': 'Chatterbox (Resemble AI, MIT) · voix de référence CML-TTS (CC BY 4.0)', 'packs': packs}
    os.makedirs(OUT, exist_ok=True)
    tmp = os.path.join(OUT, 'index.json.part')
    json.dump(data, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); os.replace(tmp, os.path.join(OUT, 'index.json'))


# ------------------------------------------------------------------ partage du PC (demande de Ludwig) : le programme passe après tout le reste
WIN = sys.platform == 'win32'
MAC = sys.platform == 'darwin'
LANCEUR = 'Fabriquer les voix.exe' if not MAC else 'Fabriquer les voix.command'
if MAC: os.environ.setdefault('PYTORCH_ENABLE_MPS_FALLBACK', '1')   # opérations pas encore faites sur la puce Apple : sur le processeur
JEUX = {'wow.exe', 'wowclassic.exe', 'wow-64.exe', 'battle.net.exe', 'overwatch.exe', 'diablo iv.exe', 'league of legends.exe',
        'valorant-win64-shipping.exe', 'cs2.exe', 'fortniteclient-win64-shipping.exe', 'eldenring.exe', 'gta5.exe', 'rocketleague.exe',
        'r5apex.exe', 'cod.exe', 'destiny2.exe', 'bg3.exe', 'cyberpunk2077.exe', 'starfield.exe', 'minecraft.windows.exe'}

def priorite_basse():
    """Priorité « inactive » : le processeur ne sert ce programme que quand personne d'autre n'en a besoin."""
    if WIN:
        try: import ctypes; ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x40)
        except Exception: pass
    else:
        try: os.nice(19)
        except Exception: pass

def inactif_depuis():
    """Secondes depuis le dernier geste au clavier ou à la souris (Windows)."""
    if not WIN: return 1e9
    try:
        import ctypes
        class L(ctypes.Structure): _fields_ = [('cbSize', ctypes.c_uint), ('dwTime', ctypes.c_uint)]
        li = L(); li.cbSize = ctypes.sizeof(L); ctypes.windll.user32.GetLastInputInfo(ctypes.byref(li))
        return (ctypes.windll.kernel32.GetTickCount() - li.dwTime) / 1000
    except Exception: return 1e9

def jeu_en_cours():
    """Un jeu connu est lancé, ou une fenêtre est en plein écran (jeu, film…) : on libère la carte graphique."""
    if not WIN: return ''
    try:
        import subprocess
        # octets, pas text=True : la sortie de tasklist est dans l'encodage de la console (espace insécable 0xff en français)
        out = subprocess.run(['tasklist', '/fo', 'csv', '/nh'], capture_output=True, creationflags=0x08000000).stdout.decode('ascii', 'ignore').lower()
        for l in out.splitlines():
            n = l.split('","')[0].strip('"')
            if n in JEUX: return n
    except Exception: pass
    try:
        import ctypes, ctypes.wintypes as W
        u = ctypes.windll.user32; h = u.GetForegroundWindow()
        if h:
            cls = ctypes.create_unicode_buffer(64); u.GetClassNameW(h, cls, 64)
            if cls.value not in ('Progman', 'WorkerW', 'Shell_TrayWnd', 'TkTopLevel'):
                r = W.RECT(); u.GetWindowRect(h, ctypes.byref(r))
                class MI(ctypes.Structure): _fields_ = [('cbSize', W.DWORD), ('rcMonitor', W.RECT), ('rcWork', W.RECT), ('dwFlags', W.DWORD)]
                mi = MI(); mi.cbSize = ctypes.sizeof(MI); u.GetMonitorInfoW(u.MonitorFromWindow(h, 2), ctypes.byref(mi))
                m = mi.rcMonitor
                if r.left <= m.left and r.top <= m.top and r.right >= m.right and r.bottom >= m.bottom: return 'plein écran'
    except Exception: pass
    return ''

def pas_de_veille(on):
    """Empêche Windows de se mettre en veille pendant le travail (l'écran, lui, peut s'éteindre)."""
    if WIN:
        try: import ctypes; ctypes.windll.kernel32.SetThreadExecutionState(0x80000001 if on else 0x80000000)
        except Exception: pass
    elif MAC:   # Mac : « caffeinate » empêche la mise en veille tant que ce programme tourne
        try:
            import subprocess
            if on and not getattr(pas_de_veille, 'p', None): pas_de_veille.p = subprocess.Popen(['caffeinate', '-i', '-w', str(os.getpid())])
            elif not on and getattr(pas_de_veille, 'p', None): pas_de_veille.p.terminate(); pas_de_veille.p = None
        except Exception: pass

def bureau():
    if WIN:
        try:
            import ctypes   # dossier Bureau réel (OneDrive compris), sans passer par une console
            b = ctypes.create_unicode_buffer(260); ctypes.windll.shell32.SHGetFolderPathW(None, 0x10, None, 0, b); p = b.value
            if p and os.path.isdir(p): return p
        except Exception: pass
    p = os.path.join(os.path.expanduser('~'), 'Desktop')
    return p if os.path.isdir(p) else os.path.expanduser('~')

ZIP = os.path.join(bureau(), 'Voix Missale Fidelium.zip')
DEMARRAGE = os.path.join(os.environ.get('APPDATA', ''), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', 'Missale Fidelium - voix.bat')
EXE = os.path.join(ROOT, 'Fabriquer les voix.exe')

def demarrage_auto(on):
    """Reprendre tout seul au démarrage de Windows (après une extinction du PC)."""
    if not WIN: return
    try:
        if on:
            open(DEMARRAGE, 'w', encoding='utf-8').write('@echo off\r\nchcp 65001 >nul\r\nstart "" "%s" --auto\r\n' % EXE)   # chemin avec accents possible
        elif os.path.exists(DEMARRAGE): os.remove(DEMARRAGE)
    except Exception: pass

def zipper_et_nettoyer(log):
    """Le dossier voix → « Voix Missale Fidelium.zip » sur le Bureau ; vérifié, puis tout ce qui a servi est supprimé."""
    import zipfile, shutil
    files = [os.path.join(d, f) for d, _, fs in os.walk(OUT) for f in fs if not f.endswith('.part')]
    log('Compression des %d fichiers dans « %s »…' % (len(files), ZIP))
    tmp = ZIP + '.part'
    with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_STORED) as z:   # les mp3 sont déjà compressés
        for f in files: z.write(f, os.path.relpath(f, ROOT))
    with zipfile.ZipFile(tmp) as z:
        bad = z.testzip(); n = len(z.namelist())
    if bad or n != len(files): raise RuntimeError('le fichier zip est incomplet (%s)' % (bad or n))
    os.replace(tmp, ZIP)
    log('Fichier zip vérifié (%d fichiers, %d Mo). Suppression des fichiers de travail…' % (n, os.path.getsize(ZIP) // 1e6))
    shutil.rmtree(OUT, ignore_errors=True)
    hub = os.path.join(os.environ.get('HF_HOME') or os.path.join(os.path.expanduser('~'), '.cache', 'huggingface'), 'hub')
    for d in ('models--ResembleAI--chatterbox',):
        shutil.rmtree(os.path.join(hub, d), ignore_errors=True)
    demarrage_auto(False)
    open(os.path.join(HERE, 'NETTOYER'), 'w').write('1')   # le lanceur supprime ensuite Python, le moteur et le dossier du projet

# ------------------------------------------------------------------ messages d'erreur compréhensibles (demande de Ludwig)
JOURNAL = os.path.join(os.environ.get('MFW') or HERE, 'journal.txt')

def place_libre_go(chemin):
    import shutil
    try: return shutil.disk_usage(chemin).free / 1e9
    except Exception: return 1e9

def expliquer(e):
    """(titre, explication, quoi faire) pour une erreur, en mots simples."""
    n, t = type(e).__name__, str(e)
    tl = (n + ' ' + t).lower()
    if 'outofmemory' in tl or 'out of memory' in tl:
        return ('La carte graphique n’a plus de mémoire libre.',
                'Un autre programme l’utilise beaucoup (jeu, montage vidéo, navigateur avec beaucoup d’onglets…).',
                'Fermez ce programme, puis relancez « ' + LANCEUR + ' ». Le travail déjà fait est gardé.')
    if getattr(e, 'errno', None) == 28 or 'no space left' in tl or 'espace insuffisant' in tl or 'disk full' in tl:
        return ('Le disque est plein.',
                'Il faut environ 12 Go libres sur le disque C: pendant la fabrication.',
                'Libérez de la place (Corbeille, Téléchargements…), puis relancez. Le travail déjà fait est gardé.')
    if any(k in tl for k in ('connection', 'timed out', 'timeout', 'getaddrinfo', 'name resolution', 'ssl', 'httperror', 'max retries',
                              'localentrynotfound', 'offline', 'proxy', 'remote end closed', 'connexion')):
        return ('Pas de connexion internet.',
                'La première fois, le programme doit télécharger le moteur de voix (environ 3 Go). Internet est coupé, ou un antivirus / pare-feu bloque huggingface.co.',
                'Vérifiez internet, puis relancez « ' + LANCEUR + ' ». Ensuite, il n’aura plus besoin d’internet.')
    if isinstance(e, PermissionError) or 'access is denied' in tl or 'accès refusé' in tl or 'permission' in tl:
        return ('Windows refuse l’accès à un fichier.',
                'Un antivirus, OneDrive ou un autre programme bloque un fichier du programme.',
                'Redémarrez le PC, puis relancez « ' + LANCEUR + ' ». Si ça recommence, mettez le dossier sur le Bureau ou dans Documents.')
    if 'cuda' in tl or 'cudnn' in tl or 'nvidia' in tl:
        return ('Problème avec la carte graphique NVIDIA.',
                'Le pilote de la carte graphique est peut-être trop ancien.',
                'Mettez à jour le pilote NVIDIA (application NVIDIA App ou GeForce Experience), redémarrez le PC, puis relancez.')
    if isinstance(e, (ImportError, ModuleNotFoundError)):
        return ('L’installation est incomplète.',
                'Un morceau du moteur de voix manque (installation interrompue ?).',
                'Supprimez le dossier %s, puis relancez « %s » : la préparation sera refaite.' % (os.environ.get('MFW') or 'MFvoix', LANCEUR))
    return ('Une erreur inattendue est survenue.', '%s : %s' % (n, t[:300]),
            'Fermez puis relancez « ' + LANCEUR + ' » (le travail déjà fait est gardé). Si ça recommence, faites une capture de cette fenêtre pour Ludwig.')

# ------------------------------------------------------------------ le travail (dans un fil à part, la fenêtre reste libre)
class Travail:
    def __init__(s, o, T, ui):
        s.o, s.T, s.ui = o, T, ui; s.pause = False; s.stop = False; s.m = None

    def charger(s):
        import torch
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        s.ui('etat', 'Chargement du moteur de voix (la première fois : téléchargement d’environ 3 Go)…')
        try: s.m = ChatterboxMultilingualTTS.from_pretrained(device=s.dev)
        except Exception:
            if s.dev != 'mps': raise
            s.dev = 'cpu'; s.ui('materiel', 'Calcul sur : le processeur (la puce Apple n’a pas pu servir)')
            s.m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
        s.sr = s.m.sr

    def liberer(s):
        if s.m is None: return
        import gc, torch
        s.m = None; gc.collect()
        if s.dev == 'cuda': torch.cuda.empty_cache()
        elif s.dev == 'mps':
            try: torch.mps.empty_cache()
            except Exception: pass

    def attendre(s):
        """Pause demandée, ou jeu / plein écran : on libère la carte graphique et on attend."""
        while not s.stop:
            j = jeu_en_cours()
            if s.pause: s.ui('mode', 'En pause (bouton « Reprendre » pour continuer)')
            elif j: s.ui('mode', 'En pause : vous utilisez %s. La fabrication reprendra toute seule après.' % ('un jeu (' + j + ')' if j != 'plein écran' else 'une application en plein écran')); s.liberer()
            else: return
            time.sleep(15)

    def run(s):
        try: s._run()
        except Exception as e:
            import traceback; traceback.print_exc()
            s.ui('erreur', expliquer(e))

    def _run(s):
        import numpy as np, torch, lameenc
        try:
            import perth
            if getattr(perth, 'PerthImplicitWatermarker', None) is None: perth.PerthImplicitWatermarker = perth.DummyWatermarker
        except Exception: pass
        priorite_basse(); pas_de_veille(True)
        o, T = s.o, s.T
        for ch, besoin in ((os.environ.get('MFW') or HERE, 4), (OUT if os.path.isdir(OUT) else ROOT, 1.5), (os.path.dirname(ZIP), 1)):
            if place_libre_go(ch) < besoin:
                s.ui('erreur', ('Le disque est presque plein.', 'Il reste %.1f Go libres là où le programme travaille (%s) ; il en faut au moins %d.' % (place_libre_go(ch), os.path.splitdrive(os.path.abspath(ch))[0] or ch, besoin),
                                'Libérez de la place (Corbeille, Téléchargements…), puis relancez « ' + LANCEUR + ' ». Le travail déjà fait est gardé.'))
                return
        mps = MAC and getattr(torch.backends, 'mps', None) is not None and torch.backends.mps.is_available()
        s.dev = 'cuda' if torch.cuda.is_available() else 'mps' if mps else 'cpu'
        if s.dev == 'cpu': torch.set_num_threads(max(1, (os.cpu_count() or 2) // 2))
        s.ui('materiel', 'Calcul sur : ' + ('la carte graphique NVIDIA (rapide)' if s.dev == 'cuda' else 'la puce Apple (M1, M2…)' if s.dev == 'mps' else 'le processeur (lent : pas de carte graphique trouvée)'))

        def lire(txt, lang, ref, quoi):
            a = []
            parts = morceaux(ecc(txt) if lang == 'la' else txt)
            for k, c in enumerate(parts):
                s.attendre()
                if s.stop: return None
                if s.m is None: s.charger()
                t1 = time.time()
                w = s.m.generate(c, language_id='it' if lang == 'la' else 'fr', audio_prompt_path=ref, exaggeration=0.4, cfg_weight=0.5, temperature=0.7)
                a.append(w.squeeze().detach().cpu().numpy().astype(np.float32)); a.append(np.zeros(int(s.sr * 0.28), dtype=np.float32))
                s.calc += time.time() - t1   # vrai temps de calcul (sans chargement du moteur ni pauses)
                s.ui('phrase', '%s · phrase %d sur %d : « %s »' % (quoi, k + 1, len(parts), c[:90] + ('…' if len(c) > 90 else '')))
                # quelqu'un se sert du PC : on ralentit (une phrase, puis une pause deux fois plus longue)
                if inactif_depuis() < 120:
                    s.ui('mode', 'Ralenti : quelqu’un utilise le PC, le programme laisse la place.')
                    time.sleep(min(30, 2 * (time.time() - t1)))
                else: s.ui('mode', 'Plein régime : le ' + ('Mac' if MAC else 'PC') + ' n’est pas utilisé.')
            x = np.concatenate(a); return x / max(1e-6, float(np.abs(x).max())) * 0.89

        def mp3(x, dst):
            enc = lameenc.Encoder(); enc.set_bit_rate(32); enc.set_in_sample_rate(s.sr); enc.set_channels(1); enc.set_quality(2)
            data = enc.encode((x * 32767).astype(np.int16).tobytes()) + enc.flush()
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            open(dst + '.part', 'wb').write(data); os.replace(dst + '.part', dst)   # écrit d'un coup : jamais de fichier à moitié

        voix = [v for v in o.voix.split(',') if v in VOIX]; langues = [l for l in o.langues.split(',') if l in ('fr', 'la')]
        paquets = [p for p in o.paquets.split(',') if p in T['packs']]
        LANG = {'fr': 'français', 'la': 'latin'}
        todo = [('essai', v, l, 'essai/%s-%s' % (v, l), ESSAI[l]) for v in voix for l in langues]
        seen = set()
        for p in paquets:
            for v in voix:
                for l in langues:
                    for i in sorted(i for i, u in T['units'].items() if p in u['p'] and u[l]):
                        if (v, l, i) not in seen: seen.add((v, l, i)); todo.append((p, v, l, '%s/%s/%s' % (v, l, i), T['units'][i][l]))
        tot = sum(len(t[4]) for t in todo)
        reste = [t for t in todo if not os.path.exists(os.path.join(OUT, t[3] + '.mp3'))]
        if o.limite: reste = reste[:o.limite]
        fait = tot - sum(len(t[4]) for t in reste); fait0 = fait; t0 = time.time(); s.calc = 0.0; cur = None
        s.ui('progres', (fait / tot if tot else 1, None))
        for p, v, l, path, txt in reste:
            if s.stop: break
            if cur and cur != p: index(T)
            cur = p
            quoi = '%s · %s · %s' % (T['packs'].get(p, 'Essai'), VOIX[v][0], LANG[l])
            s.ui('quoi', quoi)
            t1 = time.time(); x = None
            for essai in range(3):   # une erreur passagère (mémoire de la carte graphique prise par un autre programme…) : on réessaie
                try: x = lire(txt, l, os.path.join(HERE, 'ref', v + '.wav'), quoi); break
                except Exception as e:
                    import traceback; traceback.print_exc()
                    if s.m is None and essai == 2: raise   # le moteur ne se charge pas du tout (internet ?) : on le dit au lieu de sauter les textes
                    s.ui('mode', 'Petit souci : %s Nouvel essai dans une minute (essai %d sur 3)…' % (expliquer(e)[0], essai + 1)); s.liberer(); time.sleep(60)
            else:
                print('texte sauté après 3 essais :', path, flush=True); fait += len(txt); continue
            if x is None: break
            mp3(x, os.path.join(OUT, path + '.mp3'))
            fait += len(txt)
            # caractères par seconde de vrai calcul : estimation « PC libre », sans le téléchargement ni les pauses
            vit = (fait - fait0) / s.calc if s.calc > 20 else 0
            s.ui('progres', (fait / tot, (tot - fait) / vit if vit else None))
        index(T); pas_de_veille(False)
        if s.stop or o.limite: s.ui('fin_partielle', None); return
        s.liberer()
        zipper_et_nettoyer(lambda m: s.ui('etat', m))
        s.ui('fini', ZIP)

# ------------------------------------------------------------------ la fenêtre
def fenetre(o, T):
    import threading, queue, subprocess, tkinter as tk
    from tkinter import ttk
    q = queue.Queue(); ui = lambda k, v: q.put((k, v))
    w = Travail(o, T, ui)
    root = tk.Tk(); root.title('Missale Fidelium · fabrication des voix'); root.geometry('680x560'); root.minsize(560, 480)
    ico = os.path.join(HERE, 'icone.ico')
    if WIN and os.path.exists(ico):
        try: root.iconbitmap(ico)
        except Exception: pass
    BG, ACC = '#f7f3ea', '#5b2a86'
    root.configure(bg=BG)
    st = ttk.Style(); st.theme_use('clam')
    st.configure('TProgressbar', thickness=18, troughcolor='#e6dfd2', background=ACC)
    SG, SB = ('Helvetica Neue', 'Helvetica Neue') if MAC else ('Segoe UI', 'Segoe UI Semibold')
    F = (SG, 13 if MAC else 11); FB = (SB, 15 if MAC else 13, 'bold') if MAC else (SB, 13)
    tk.Label(root, text='Missale Fidelium — fabrication des voix', font=(SB, 18 if MAC else 16), bg=BG, fg=ACC).pack(anchor='w', padx=18, pady=(16, 2))
    tk.Label(root, justify='left', wraplength=640, font=F, bg=BG, fg='#333', text=(
        'Ce programme fabrique, sur ce Mac, les lectures audio de l’application Missale Fidelium (deux voix d’homme, en français et en latin). '
        'Rien n’est envoyé sur internet.\n'
        '• Il passe après vos autres programmes : quand vous utilisez le Mac, il ralentit. Le Mac ne se met pas en veille tant qu’il travaille (branchez-le sur le secteur).\n'
        '• Vous pouvez le fermer ou éteindre le Mac quand vous voulez : rien n’est perdu, il reprend où il en était.\n'
        '• À la fin, il crée le fichier « Voix Missale Fidelium.zip » sur votre Bureau, puis supprime tout ce qu’il avait installé.') if MAC else (
        'Ce programme fabrique, sur ce PC, les lectures audio de l’application Missale Fidelium (deux voix d’homme, en français et en latin). '
        'Rien n’est envoyé sur internet.\n'
        '• Il passe toujours après vos autres programmes : quand vous utilisez le PC il ralentit, et pendant un jeu ou un film en plein écran il se met en pause tout seul.\n'
        '• Vous pouvez le fermer ou éteindre le PC quand vous voulez : rien n’est perdu, il reprend où il en était.\n'
        '• À la fin, il crée le fichier « Voix Missale Fidelium.zip » sur votre Bureau, puis supprime tout ce qu’il avait installé. '
        'Il suffira d’envoyer ce fichier à Ludwig.')).pack(anchor='w', padx=18)
    box = tk.Frame(root, bg='white', highlightbackground='#ddd', highlightthickness=1); box.pack(fill='x', padx=18, pady=14)
    pct = tk.Label(box, text='0 %', font=(SB, 28 if MAC else 26), bg='white', fg=ACC); pct.pack(anchor='w', padx=14, pady=(10, 0))
    bar = ttk.Progressbar(box, maximum=1000); bar.pack(fill='x', padx=14, pady=6)
    eta = tk.Label(box, text='Temps restant : calcul en cours…', font=FB, bg='white'); eta.pack(anchor='w', padx=14)
    quoi = tk.Label(box, text='', font=F, bg='white', fg='#333', wraplength=620, justify='left'); quoi.pack(anchor='w', padx=14, pady=(8, 0))
    phrase = tk.Label(box, text='', font=(SG, 12 if MAC else 10), bg='white', fg='#777', wraplength=620, justify='left'); phrase.pack(anchor='w', padx=14, pady=(2, 0))
    mode = tk.Label(box, text='', font=F, bg='white', fg='#2a6b3a', wraplength=620, justify='left'); mode.pack(anchor='w', padx=14, pady=(8, 2))
    mat = tk.Label(box, text='', font=(SG, 12 if MAC else 10), bg='white', fg='#777'); mat.pack(anchor='w', padx=14, pady=(0, 10))
    auto = tk.BooleanVar(value=True)
    tk.Checkbutton(root, text='Reprendre tout seul quand Windows redémarre', variable=auto, font=F, bg=BG, activebackground=BG,
                   command=lambda: demarrage_auto(auto.get())).pack(anchor='w', padx=14)
    demarrage_auto(True)
    row = tk.Frame(root, bg=BG); row.pack(fill='x', padx=18, pady=12)
    def basculer():
        w.pause = not w.pause; bp.config(text='Reprendre' if w.pause else 'Mettre en pause')
    def ouvrir():
        d = os.path.dirname(ZIP)
        if WIN:
            if os.path.exists(ZIP): subprocess.Popen(['explorer', '/select,', ZIP])
            else: subprocess.Popen(['explorer', d])
        elif MAC:
            subprocess.Popen(['open', '-R', ZIP] if os.path.exists(ZIP) else ['open', d])
    def fermer():
        w.stop = True; root.after(300, root.destroy)
    bp = tk.Button(row, text='Mettre en pause', font=F, command=basculer, padx=12, pady=6); bp.pack(side='left')
    tk.Button(row, text='Ouvrir le dossier du fichier zip', font=F, command=ouvrir, padx=12, pady=6).pack(side='left', padx=8)
    tk.Button(row, text='Fermer (reprendra plus tard)', font=F, command=fermer, padx=12, pady=6).pack(side='right')
    tk.Label(root, text='Le fichier zip sera ici : ' + ZIP, font=(SG, 11 if MAC else 9), bg=BG, fg='#777', wraplength=640, justify='left').pack(anchor='w', padx=18)
    root.protocol('WM_DELETE_WINDOW', fermer)

    def tick():
        while not q.empty():
            k, v = q.get()
            if k == 'progres':
                p, r = v; bar['value'] = p * 1000; pct.config(text='%.1f %%' % (100 * p))
                if r is not None: eta.config(text='Temps restant : environ %d h %02d min (si le %s n’est pas utilisé)' % (r // 3600, r % 3600 // 60, 'Mac' if MAC else 'PC') if r >= 60 else 'Temps restant : moins d’une minute')
            elif k == 'quoi': quoi.config(text='En cours : ' + v)
            elif k == 'phrase': phrase.config(text=v)
            elif k == 'mode': mode.config(text=v, fg='#a05a00' if 'pause' in v.lower() or 'Ralenti' in v else '#2a6b3a')
            elif k == 'materiel': mat.config(text=v)
            elif k == 'etat': quoi.config(text=v); phrase.config(text='')
            elif k == 'erreur':
                titre, pourquoi, faire = v
                eta.config(text='Arrêté : ' + titre, fg='#b00020'); quoi.config(text='Pourquoi : ' + pourquoi); phrase.config(text='')
                mode.config(text='Que faire : ' + faire + '\n(Détails techniques pour Ludwig : ' + JOURNAL + ')', fg='#b00020')
                bp.config(state='disabled')
            elif k == 'fin_partielle': mode.config(text='Arrêté. Relancez le programme pour continuer.')
            elif k == 'fini':
                bar['value'] = 1000; pct.config(text='100 %'); eta.config(text='Terminé !')
                quoi.config(text='Le fichier « Voix Missale Fidelium.zip » est sur votre Bureau. Envoyez-le à Ludwig (WeTransfer, clé USB…).')
                phrase.config(text='Les fichiers de travail ont été supprimés. Vous pouvez fermer cette fenêtre.'); mode.config(text='')
                bp.config(state='disabled')
        root.after(400, tick)
    threading.Thread(target=w.run, daemon=True).start()
    tick(); root.mainloop()
    # fenêtre fermée : on quitte tout de suite (le travail en cours peut être au milieu d'un calcul sur la carte graphique) ;
    # code 0 = fermeture normale pour le lanceur. Les fichiers déjà faits sont complets (écrits d'un coup).
    try: sys.stdout.flush()
    except Exception: pass
    os._exit(0)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--paquets', default=','.join(ORDRE)); ap.add_argument('--voix', default=','.join(VOIX)); ap.add_argument('--langues', default='fr,la')
    ap.add_argument('--index-seulement', action='store_true'); ap.add_argument('--limite', type=int, default=0)
    ap.add_argument('--console', action='store_true', help='sans fenêtre (tests)'); ap.add_argument('--auto', action='store_true')
    o = ap.parse_args()
    T = json.load(open(os.path.join(HERE, 'textes.json'), encoding='utf-8'))
    if o.index_seulement: index(T); print('index écrit'); return
    if o.console:
        w = Travail(o, T, lambda k, v: print(k, v, flush=True)); w.run(); return
    fenetre(o, T)

if __name__ == '__main__':
    main()
