@echo off
REM Met a jour le skill depuis GitHub et copie les fichiers dans le projet Remotion "shorts".
REM A placer et lancer depuis le dossier claude-animated-shorts (double-clic).
cd /d "%~dp0"
echo Recuperation des modifications...
git pull
if errorlevel 1 (
  echo Echec de git pull. Copie ce message a Claude.
  pause
  exit /b 1
)
echo Copie des fichiers dans ..\shorts\src\videos\bridge ...
if not exist "..\shorts\src\videos\bridge" mkdir "..\shorts\src\videos\bridge"
copy /Y "templates\bridge\*" "..\shorts\src\videos\bridge\" >nul
echo Termine. Relance "npm run dev" dans le dossier shorts pour voir le resultat.
pause
