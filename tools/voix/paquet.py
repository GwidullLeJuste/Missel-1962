#!/usr/bin/env python3
"""Prépare le zip à envoyer au PC Windows qui fabriquera les voix (demande de Ludwig, 5 déc. 2026).

    python3 tools/voix/paquet.py <dossier de sortie>
    python3 tools/voix/paquet.py --mac <dossier de sortie>   (paquet Mac : lanceur « Fabriquer les voix.command »)

Compile « Fabriquer les voix.exe » (lanceur.c, icône de l'app, sans console) avec mingw-w64, puis assemble :
    Missale Fidelium - voix/
        Fabriquer les voix.exe
        LISEZ-MOI.txt
        programme/  fabrique.py, textes.json, requirements-windows.txt, installer.cmd, nettoyer.cmd, icone.ico, ref/*.wav
et le zip « Missale Fidelium - voix.zip ». Rien de tout ça n'est publié sur le site (pas de push).
"""
import os, shutil, subprocess, sys, zipfile
HERE = os.path.dirname(os.path.abspath(__file__))
NOM = 'Missale Fidelium - voix'

RC = r'''#include <winver.h>
1 ICON "icone.ico"
1 24 "app.manifest"
VS_VERSION_INFO VERSIONINFO
FILEVERSION 1,0,0,0
PRODUCTVERSION 1,0,0,0
FILEOS VOS_NT_WINDOWS32
FILETYPE VFT_APP
BEGIN
  BLOCK "StringFileInfo"
  BEGIN
    BLOCK "040C04B0"
    BEGIN
      VALUE "CompanyName", "Missale Fidelium"
      VALUE "FileDescription", "Missale Fidelium - fabrication des voix"
      VALUE "FileVersion", "1.0"
      VALUE "InternalName", "voix"
      VALUE "OriginalFilename", "Fabriquer les voix.exe"
      VALUE "ProductName", "Missale Fidelium"
      VALUE "ProductVersion", "1.0"
    END
  END
  BLOCK "VarFileInfo"
  BEGIN
    VALUE "Translation", 0x040C, 1200
  END
END
'''
MANIFEST = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<assembly xmlns="urn:schemas-microsoft-com:asm.v1" manifestVersion="1.0">
  <assemblyIdentity type="win32" name="MissaleFidelium.Voix" version="1.0.0.0"/>
  <trustInfo xmlns="urn:schemas-microsoft-com:asm.v3"><security><requestedPrivileges>
    <requestedExecutionLevel level="asInvoker" uiAccess="false"/>
  </requestedPrivileges></security></trustInfo>
  <compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1"><application>
    <supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}"/>
  </application></compatibility>
  <application xmlns="urn:schemas-microsoft-com:asm.v3"><windowsSettings>
    <dpiAware xmlns="http://schemas.microsoft.com/SMI/2005/WindowsSettings">true</dpiAware>
  </windowsSettings></application>
</assembly>
'''
LISEZ = '''MISSALE FIDELIUM : FABRICATION DES VOIX
=======================================

Ce programme fabrique, sur ce PC, les lectures audio de l'application Missale Fidelium :
deux voix d'homme (voix de basse et voix chaude), en français et en latin, pour les prières
(Notre Père, Je vous salue Marie, Credo, Gloire au Père, signe de croix, Angélus, Regina cæli),
le chapelet, le chemin de croix, et les épîtres et évangiles de toute l'année.

Rien n'est envoyé sur internet. Aucun compte n'est nécessaire.

COMMENT FAIRE
1. Double-cliquez sur « Fabriquer les voix.exe ».
   Si Windows affiche « Windows a protégé votre ordinateur » : cliquez sur « Informations
   complémentaires », puis sur « Exécuter quand même » (le programme n'est pas signé, c'est normal).
2. La première fois, une fenêtre noire installe ce qu'il faut (environ 5 Go, 10 à 30 minutes).
   Elle se ferme toute seule.
3. Ensuite, la fenêtre « fabrication des voix » s'ouvre : pourcentage, temps restant et ce qui est
   en train d'être fait. Durée totale : environ 15 à 25 heures de PC allumé, en plusieurs fois si besoin.

À SAVOIR
- Le programme passe toujours après vos autres programmes : quand vous utilisez le PC, il ralentit,
  et pendant un jeu (World of Warcraft…) ou un film en plein écran, il se met en pause tout seul.
- Vous pouvez fermer la fenêtre ou éteindre le PC quand vous voulez : rien n'est perdu.
  Il reprend tout seul au redémarrage de Windows (case à cocher dans la fenêtre),
  ou quand vous relancez « Fabriquer les voix.exe ».
- Il faut environ 12 Go libres sur le disque pendant le travail.
- À la fin, le fichier « Voix Missale Fidelium.zip » (environ 600 Mo) est créé sur le Bureau.
  Le bouton « Ouvrir le dossier du fichier zip » le montre.
  Après vérification du zip, le programme supprime tout ce qu'il avait installé, y compris ce dossier.
- Il suffit ensuite d'envoyer « Voix Missale Fidelium.zip » à Ludwig (WeTransfer, clé USB…).

En cas de problème : faites une capture d'écran et envoyez-la à Ludwig.

Crédits : moteur de voix Chatterbox (Resemble AI, licence MIT) ; voix de référence tirées du corpus
CML-TTS (licence CC BY 4.0) ; textes du missel : Divinum Officium (licence MIT).
'''

LISEZ_MAC = '''MISSALE FIDELIUM : FABRICATION DES VOIX (MAC)
============================================

Ce programme fabrique, sur ce Mac, les lectures audio de l'application Missale Fidelium :
des voix d'homme, en français et en latin, pour les prières, le chapelet, le chemin de croix,
et les épîtres et évangiles de toute l'année. Il faut un Mac avec une puce Apple (M1, M2…).

Rien n'est envoyé sur internet. Aucun compte n'est nécessaire.

COMMENT FAIRE
1. Double-cliquez sur « Fabriquer les voix.command ».
   Le Mac dit qu'il ne peut pas vérifier le développeur (le programme n'est pas signé, c'est normal) :
   ouvrez Réglages Système › Confidentialité et sécurité, descendez, et cliquez sur « Ouvrir quand même ».
   Autre façon : ouvrez l'app Terminal, tapez « bash » suivi d'une espace, glissez le fichier
   « Fabriquer les voix.command » dans la fenêtre du Terminal, puis appuyez sur Entrée.
2. La première fois, la fenêtre du Terminal installe ce qu'il faut (environ 3 Go, 10 à 30 minutes),
   puis demande : une seule voix (deux fois plus rapide) ou les deux.
3. Ensuite, la fenêtre « fabrication des voix » s'ouvre : pourcentage, temps restant, ce qui est en cours.

À SAVOIR
- Laissez le Mac branché sur le secteur : il ne se met pas en veille tant que le programme travaille
  (l'écran peut s'éteindre). Ne fermez pas le capot.
- Vous pouvez fermer la fenêtre ou éteindre le Mac quand vous voulez : rien n'est perdu.
  Relancez « Fabriquer les voix.command » pour continuer.
- Il faut environ 12 Go libres sur le disque pendant le travail.
- À la fin, « Voix Missale Fidelium.zip » (environ 300 à 600 Mo) est créé sur le Bureau.
  Après vérification du zip, le programme supprime tout ce qu'il avait installé, y compris ce dossier.

Crédits : moteur de voix Chatterbox (Resemble AI, licence MIT) ; voix de référence tirées du corpus
CML-TTS (licence CC BY 4.0) ; textes du missel : Divinum Officium (licence MIT).
'''

def mac(out):
    """Paquet Mac : « Missale Fidelium - voix Mac.zip » (lanceur .command exécutable, sans compilation)."""
    nom = NOM + ' Mac'; dist = os.path.join(out, nom); prog = os.path.join(dist, 'programme')
    shutil.rmtree(dist, ignore_errors=True); os.makedirs(prog)
    for f in ('fabrique.py', 'textes.json'): shutil.copy(os.path.join(HERE, f), prog)
    shutil.copy(os.path.join(HERE, 'requirements-windows.txt'), os.path.join(prog, 'requirements.txt'))
    shutil.copytree(os.path.join(HERE, 'ref'), os.path.join(prog, 'ref'))
    shutil.copy(os.path.join(HERE, 'mac.command'), os.path.join(dist, 'Fabriquer les voix.command'))
    open(os.path.join(dist, 'LISEZ-MOI.txt'), 'w', encoding='utf-8').write(LISEZ_MAC)
    z = os.path.join(out, nom + '.zip')
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        for d, _, fs in os.walk(dist):
            for f in fs:
                p = os.path.join(d, f); i = zipfile.ZipInfo.from_file(p, os.path.relpath(p, out))
                i.external_attr = ((0o100755 if f.endswith('.command') else 0o100644) << 16); i.compress_type = zipfile.ZIP_DEFLATED
                zf.writestr(i, open(p, 'rb').read())
    print('zip Mac :', z, os.path.getsize(z) // 1024, 'Ko')

def main():
    if '--mac' in sys.argv:
        a = [x for x in sys.argv[1:] if x != '--mac']; return mac(os.path.abspath(a[0] if a else '.'))
    out = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
    dist = os.path.join(out, NOM); prog = os.path.join(dist, 'programme')
    shutil.rmtree(dist, ignore_errors=True); os.makedirs(prog)
    b = os.path.join(out, 'build-exe'); shutil.rmtree(b, ignore_errors=True); os.makedirs(b)
    shutil.copy(os.path.join(HERE, 'icone.ico'), b)
    open(os.path.join(b, 'app.manifest'), 'w').write(MANIFEST)
    open(os.path.join(b, 'res.rc'), 'w').write(RC)
    subprocess.run(['x86_64-w64-mingw32-windres', 'res.rc', '-O', 'coff', '-o', 'res.o'], cwd=b, check=True)
    exe = os.path.join(dist, 'Fabriquer les voix.exe')
    subprocess.run(['x86_64-w64-mingw32-gcc', '-O2', '-s', '-municode', '-mwindows', '-static',
                    os.path.join(HERE, 'lanceur.c'), os.path.join(b, 'res.o'), '-o', exe, '-lshell32'], check=True)
    shutil.rmtree(b)
    for f in ('fabrique.py', 'textes.json', 'requirements-windows.txt', 'installer.cmd', 'nettoyer.cmd', 'icone.ico'):
        shutil.copy(os.path.join(HERE, f), prog)
    shutil.copytree(os.path.join(HERE, 'ref'), os.path.join(prog, 'ref'))
    open(os.path.join(dist, 'LISEZ-MOI.txt'), 'w', encoding='utf-8-sig', newline='\r\n').write(LISEZ)
    z = os.path.join(out, NOM + '.zip')
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        for d, _, fs in os.walk(dist):
            for f in fs:
                p = os.path.join(d, f); zf.write(p, os.path.relpath(p, out))
    print('exe :', os.path.getsize(exe) // 1024, 'Ko ; zip :', z, os.path.getsize(z) // 1024, 'Ko')

if __name__ == '__main__':
    main()
