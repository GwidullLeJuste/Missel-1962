@echo off
rem Preparation (premiere fois) : lance par 'Fabriquer les voix.exe', qui fixe MFW (dossier de travail) et MFD (dossier du programme).
title Missale Fidelium - preparation (premiere fois seulement)
color F0
echo.
echo   ==========================================================
echo     Missale Fidelium : preparation de la fabrication des voix
echo   ==========================================================
echo.
echo   Cette fenetre installe, une seule fois, ce qu'il faut pour fabriquer les voix :
echo   Python et le moteur de voix (environ 5 Go a telecharger, 10 a 30 minutes).
echo   Tout est installe dans un dossier a part et sera supprime a la fin.
echo   Laissez cette fenetre ouverte : elle se fermera toute seule.
echo.
if "%MFW%"=="" ( echo   Lancez plutot 'Fabriquer les voix.exe'. & pause & exit /b 1 )
rem place libre sur le disque du dossier de travail (il faut environ 12 Go)
set GO=999
set BESOIN=12
if exist "%MFW%\venv\Scripts\python.exe" set BESOIN=5
for /f %%g in ('powershell -NoProfile -Command "[math]::Floor((Get-PSDrive '%MFW:~0,1%').Free/1GB)" 2^>nul') do set GO=%%g
if %GO% LSS %BESOIN% (
  echo.
  echo   PROBLEME : il ne reste que %GO% Go libres sur le disque %MFW:~0,1%:, il en faut environ %BESOIN%.
  echo   Que faire : liberez de la place ^(Corbeille, Telechargements...^), puis relancez 'Fabriquer les voix.exe'.
  echo.
  pause
  exit /b 1
)
set "UV=%MFW%\uv\uv.exe"
set "PY=%MFW%\venv\Scripts\python.exe"
if not exist "%UV%" (
  set "ETAPE=uv"
  echo   [1/4] Telechargement de l'outil d'installation uv...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference='SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol='Tls12'; Invoke-WebRequest 'https://github.com/astral-sh/uv/releases/download/0.11.32/uv-x86_64-pc-windows-msvc.zip' -OutFile '%MFW%\uv.zip'; Expand-Archive -Force '%MFW%\uv.zip' '%MFW%\uv'; Remove-Item '%MFW%\uv.zip'"
  if not exist "%UV%" goto erreur
)
if not exist "%PY%" (
  set "ETAPE=python"
  echo   [2/4] Installation de Python 3.11...
  "%UV%" venv --managed-python --python 3.11 "%MFW%\venv" || goto erreur
)
set NV=0
nvidia-smi >nul 2>nul && set NV=1
set "ETAPE=torch"
if "%NV%"=="1" (
  echo   [3/4] Carte graphique NVIDIA trouvee : installation du calcul rapide ^(gros telechargement, environ 2,5 Go^)...
  "%UV%" pip install --python "%PY%" torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu124 || goto erreur
) else (
  echo   [3/4] Pas de carte graphique NVIDIA : le calcul se fera sur le processeur ^(plus lent^).
)
set "ETAPE=moteur"
echo   [4/4] Installation du moteur de voix Chatterbox...
"%UV%" pip install --python "%PY%" -r "%MFD%\programme\requirements-windows.txt" || goto erreur
if "%NV%"=="1" (
  "%PY%" -c "import torch,sys; sys.exit(0 if torch.cuda.is_available() else 1)"
  if errorlevel 1 (
    set "ETAPE=torch"
    echo   Reinstallation du calcul rapide NVIDIA...
    "%UV%" pip install --python "%PY%" --reinstall-package torch --reinstall-package torchaudio torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu124 || goto erreur
  )
)
set "ETAPE=verif"
"%PY%" -c "import tkinter, lameenc, chatterbox.mtl_tts" || goto erreur
echo ok> "%MFW%\venv\PRET"
rem les fichiers telecharges pour l'installation ne servent plus : environ 3 Go liberes
"%UV%" cache clean >nul 2>nul
echo.
echo   Preparation terminee. La fenetre de fabrication des voix va s'ouvrir.
timeout /t 3 >nul
exit /b 0
:erreur
echo.
echo   ================================ PROBLEME ================================
if "%ETAPE%"=="uv" (
  echo   L'outil d'installation n'a pas pu etre telecharge depuis github.com.
  echo   Pourquoi : internet est coupe, ou un antivirus / pare-feu bloque le telechargement.
  echo   Que faire : verifiez internet, puis relancez 'Fabriquer les voix.exe'.
)
if "%ETAPE%"=="python" (
  echo   Python n'a pas pu etre installe.
  echo   Pourquoi : internet est coupe, ou un antivirus bloque l'installation.
  echo   Que faire : verifiez internet, puis relancez 'Fabriquer les voix.exe'.
)
if "%ETAPE%"=="torch" (
  echo   Le calcul rapide pour la carte NVIDIA n'a pas pu etre installe ^(gros telechargement^).
  echo   Pourquoi : connexion coupee pendant le telechargement, ou disque plein.
  echo   Que faire : verifiez internet et la place libre, puis relancez : le telechargement reprendra.
)
if "%ETAPE%"=="moteur" (
  echo   Le moteur de voix n'a pas pu etre installe.
  echo   Pourquoi : connexion coupee, ou disque plein.
  echo   Que faire : verifiez internet et la place libre, puis relancez 'Fabriquer les voix.exe'.
)
if "%ETAPE%"=="verif" (
  echo   L'installation semble incomplete ^(un morceau ne se charge pas^).
  echo   Que faire : supprimez le dossier %MFW% puis relancez 'Fabriquer les voix.exe'.
)
echo.
echo   Si ca recommence : faites une capture de cette fenetre et envoyez-la a Ludwig.
echo   ===========================================================================
echo.
pause
exit /b 1
