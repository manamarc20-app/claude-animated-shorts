@echo off
REM Met a jour le skill depuis GitHub et copie les fichiers dans le projet Remotion "shorts".
REM A lancer depuis le dossier claude-animated-shorts (double-clic).
cd /d "%~dp0"
echo Recuperation des modifications...
git pull
if errorlevel 1 (
  echo Echec de git pull. Copie ce message a Claude.
  pause
  exit /b 1
)
for %%D in (bridge island) do (
  echo Copie de templates\%%D vers ..\shorts\src\videos\%%D ...
  if not exist "..\shorts\src\videos\%%D" mkdir "..\shorts\src\videos\%%D"
  copy /Y "templates\%%D\*" "..\shorts\src\videos\%%D\" >nul
)
if not exist "..\shorts\public\case001" mkdir "..\shorts\public\case001"
copy /Y "stories\case-001-island-ship\voice\voice.wav" "..\shorts\public\case001\voice.wav" >nul
echo Termine. Relance "npm run dev" dans le dossier shorts pour voir le resultat.
pause
