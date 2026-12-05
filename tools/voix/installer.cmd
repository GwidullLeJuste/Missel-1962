@echo off
rem Préparation (première fois) : lancé par « Fabriquer les voix.exe », qui fixe MFW (dossier de travail) et MFD (dossier du programme).
chcp 65001 >nul
title Missale Fidelium - préparation (première fois seulement)
color F0
echo.
echo   ==========================================================
echo     Missale Fidelium : préparation de la fabrication des voix
echo   ==========================================================
echo.
echo   Cette fenêtre installe, une seule fois, ce qu'il faut pour fabriquer les voix :
echo   Python et le moteur de voix (environ 5 Go à télécharger, 10 à 30 minutes).
echo   Tout est installé dans un dossier à part et sera supprimé à la fin.
echo   Laissez cette fenêtre ouverte : elle se fermera toute seule.
echo.
if "%MFW%"=="" ( echo   Lancez plutôt « Fabriquer les voix.exe ». & pause & exit /b 1 )
set "UV=%MFW%\uv\uv.exe"
set "PY=%MFW%\venv\Scripts\python.exe"
if not exist "%UV%" (
  echo   [1/4] Téléchargement de l'outil d'installation uv...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference='SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol='Tls12'; Invoke-WebRequest 'https://github.com/astral-sh/uv/releases/download/0.11.32/uv-x86_64-pc-windows-msvc.zip' -OutFile '%MFW%\uv.zip'; Expand-Archive -Force '%MFW%\uv.zip' '%MFW%\uv'; Remove-Item '%MFW%\uv.zip'"
  if not exist "%UV%" goto erreur
)
if not exist "%PY%" (
  echo   [2/4] Installation de Python 3.11...
  "%UV%" venv --managed-python --python 3.11 "%MFW%\venv" || goto erreur
)
set NV=0
nvidia-smi >nul 2>nul && set NV=1
if "%NV%"=="1" (
  echo   [3/4] Carte graphique NVIDIA trouvée : installation du calcul rapide ^(gros téléchargement, environ 2,5 Go^)...
  "%UV%" pip install --python "%PY%" torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu124 || goto erreur
) else (
  echo   [3/4] Pas de carte graphique NVIDIA : le calcul se fera sur le processeur ^(plus lent^).
)
echo   [4/4] Installation du moteur de voix Chatterbox...
"%UV%" pip install --python "%PY%" -r "%MFD%\programme\requirements-windows.txt" || goto erreur
if "%NV%"=="1" (
  "%PY%" -c "import torch,sys; sys.exit(0 if torch.cuda.is_available() else 1)"
  if errorlevel 1 (
    echo   Réinstallation du calcul rapide NVIDIA...
    "%UV%" pip install --python "%PY%" --reinstall-package torch --reinstall-package torchaudio torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cu124 || goto erreur
  )
)
"%PY%" -c "import tkinter, lameenc, chatterbox.mtl_tts" || goto erreur
echo ok> "%MFW%\venv\PRET"
echo.
echo   Préparation terminée. La fenêtre de fabrication des voix va s'ouvrir.
timeout /t 3 >nul
exit /b 0
:erreur
echo.
echo   Une erreur est survenue. Faites une capture de cette fenêtre et envoyez-la à Ludwig.
echo   Vous pouvez aussi relancer « Fabriquer les voix.exe » : la préparation reprendra.
pause
exit /b 1
