@echo off
rem Starts a small local web server for this folder (only reachable from this PC)
rem and opens the player. Close the minimized "Julkalendern server" window to stop it.
cd /d "%~dp0"
start "Julkalendern server" /min py -m http.server 8765 --bind 127.0.0.1
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:8765/player.html"
