#!/bin/bash
# « Fabriquer les voix.command » : lanceur Mac du programme de fabrication des voix de Missale Fidelium
# (demande de Ludwig, 6 déc. 2026 : la fabrication se fait sur son MacBook Air M1).
#
# 1. Première fois : installe ce qu'il faut (uv, Python 3.11, moteur Chatterbox) dans
#    ~/Library/Application Support/MFvoix, avec des explications dans cette fenêtre.
# 2. Lance la fenêtre du programme (programme/fabrique.py) en priorité basse ; le Mac ne se met pas en veille (caffeinate).
# 3. Si le travail est fini et le zip vérifié (fichier programme/NETTOYER), supprime tout ce qui a servi.
#    Il ne reste que « Voix Missale Fidelium.zip » sur le Bureau.
# Assemblé par tools/voix/paquet.py --mac.

D="$(cd "$(dirname "$0")" && pwd)"
export MFD="$D"
export MFW="$HOME/Library/Application Support/MFvoix"
export PYTHONIOENCODING=utf-8
mkdir -p "$MFW"
cd "$D" || exit 1
printf '\033]0;Missale Fidelium - voix\007'
clear
echo
echo "  =========================================================="
echo "    Missale Fidelium : fabrication des voix (Mac)"
echo "  =========================================================="
echo

pause_fin() { echo; echo "  Vous pouvez fermer cette fenêtre."; echo; }
erreur() {
  echo
  echo "  ================================ PROBLÈME ================================"
  echo "  $1"
  echo "  Que faire : $2"
  echo
  echo "  Si ça recommence : faites une capture de cette fenêtre et envoyez-la à Ludwig."
  echo "  ==========================================================================="
  pause_fin; exit 1
}

if [ ! -f "$D/programme/fabrique.py" ]; then
  erreur "Le dossier « programme » est introuvable à côté de ce fichier." "décompressez à nouveau le zip, sans rien déplacer."
fi
if pgrep -f "programme/fabrique.py" >/dev/null 2>&1; then
  echo "  La fabrication des voix est déjà en cours (regardez dans le Dock)."
  pause_fin; exit 0
fi
if [ "$(uname -m)" != "arm64" ]; then
  erreur "Ce Mac a un processeur Intel : le moteur de voix n'existe plus pour ces Mac." "utilisez un Mac avec une puce Apple (M1, M2…)."
fi

UV="$MFW/uv/uv"
PY="$MFW/venv/bin/python"
if [ ! -f "$MFW/venv/PRET" ]; then
  echo "  Cette fenêtre installe, une seule fois, ce qu'il faut pour fabriquer les voix :"
  echo "  Python et le moteur de voix (environ 3 Go à télécharger, 10 à 30 minutes)."
  echo "  Tout est installé dans un dossier à part, supprimé à la fin."
  echo "  Laissez cette fenêtre ouverte."
  echo
  GO=$(df -g "$MFW" | awk 'NR==2 {print $4}')
  if [ -n "$GO" ] && [ "$GO" -lt 12 ]; then
    erreur "il ne reste que $GO Go libres sur le disque, il en faut environ 12." "libérez de la place (Corbeille, Téléchargements…), puis relancez « Fabriquer les voix.command »."
  fi
  if [ ! -x "$UV" ]; then
    echo "  [1/3] Téléchargement de l'outil d'installation uv…"
    mkdir -p "$MFW/uv"
    curl -fsSL --retry 3 -o "$MFW/uv.tar.gz" "https://github.com/astral-sh/uv/releases/download/0.11.32/uv-aarch64-apple-darwin.tar.gz" &&
      tar -xzf "$MFW/uv.tar.gz" -C "$MFW/uv" --strip-components 1 && rm -f "$MFW/uv.tar.gz"
    [ -x "$UV" ] || erreur "L'outil d'installation n'a pas pu être téléchargé depuis github.com." "vérifiez internet, puis relancez « Fabriquer les voix.command »."
  fi
  if [ ! -x "$PY" ]; then
    echo "  [2/3] Installation de Python 3.11…"
    "$UV" venv -q --managed-python --python 3.11 "$MFW/venv" || erreur "Python n'a pas pu être installé." "vérifiez internet, puis relancez « Fabriquer les voix.command »."
  fi
  echo "  [3/3] Installation du moteur de voix Chatterbox (le plus long)…"
  "$UV" pip install --python "$PY" -r "$D/programme/requirements.txt" || erreur "Le moteur de voix n'a pas pu être installé (connexion coupée, ou disque plein)." "vérifiez internet et la place libre, puis relancez « Fabriquer les voix.command »."
  "$PY" -c "import tkinter, lameenc, chatterbox.mtl_tts" || erreur "L'installation semble incomplète." "supprimez le dossier « $MFW », puis relancez « Fabriquer les voix.command »."
  echo ok > "$MFW/venv/PRET"
  "$UV" cache clean >/dev/null 2>&1
  echo
  echo "  Préparation terminée."
fi

# une voix ou les deux (choix gardé pour les lancements suivants)
if [ ! -f "$MFW/voix-choisies" ]; then
  echo
  echo "  Combien de voix fabriquer ?"
  echo "    1 = une seule voix (voix de basse) : deux fois plus rapide"
  echo "    2 = les deux voix (voix de basse et voix chaude)"
  printf "  Tapez 1 ou 2 puis Entrée : "
  read -r n
  if [ "$n" = "1" ]; then echo basse > "$MFW/voix-choisies"; else echo basse,chaude > "$MFW/voix-choisies"; fi
fi
V="$(cat "$MFW/voix-choisies")"

echo
echo "  La fenêtre de fabrication des voix s'ouvre (icône Python dans le Dock)."
echo "  Laissez le Mac branché sur le secteur. Ne fermez pas cette fenêtre-ci tant que l'autre est ouverte."
nice -n 19 "$PY" "$D/programme/fabrique.py" --voix "$V" "$@" >> "$MFW/journal.txt" 2>&1

if [ -f "$D/programme/NETTOYER" ]; then
  echo
  echo "  Travail terminé : « Voix Missale Fidelium.zip » est sur votre Bureau."
  echo "  Suppression de ce qui avait été installé…"
  rm -rf "$MFW"
  rm -rf "$D/voix" "$D/programme" "$D/LISEZ-MOI.txt"
  rm -f "$0"
  rmdir "$D" 2>/dev/null
  echo "  C'est fini. Envoyez « Voix Missale Fidelium.zip » à Ludwig."
fi
pause_fin
