@echo off
rem Nettoyage final (lancé par « Fabriquer les voix.exe » une fois le zip vérifié et copié sur le Bureau).
rem Ne supprime QUE ce que le programme a apporté ou créé : jamais un dossier entier inconnu.
ping 127.0.0.1 -n 5 >nul
cd /d "%TEMP%"
if not "%MFW%"=="" if exist "%MFW%\venv\PRET" rmdir /s /q "%MFW%"
del "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Missale Fidelium - voix.bat" 2>nul
if "%MFD%"=="" goto fin
if not exist "%MFD%\programme\NETTOYER" goto fin
rmdir /s /q "%MFD%\voix" 2>nul
rmdir /s /q "%MFD%\programme" 2>nul
del "%MFD%\Fabriquer les voix.exe" 2>nul
del "%MFD%\LISEZ-MOI.txt" 2>nul
rmdir "%MFD%" 2>nul
:fin
del "%~f0" 2>nul & exit
