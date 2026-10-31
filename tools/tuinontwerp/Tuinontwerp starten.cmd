@echo off
rem Start de tuinontwerptool. De server draait geminimaliseerd op de taakbalk (venster "Tuinontwerp-server"); dit venster sluit zichzelf.
rem Draait de server al, dan opent alleen Edge. Stoppen: sluit het venster "Tuinontwerp-server" op de taakbalk.
cd /d "%~dp0"
curl -s -o nul -m 2 http://localhost:8766/api/status
if errorlevel 1 start "Tuinontwerp-server" /min cmd /c node start-server.js
timeout /t 1 /nobreak >nul
start "" msedge "http://localhost:8766/tuinontwerp.html"
