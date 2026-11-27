@echo off
cd /d "%~dp0"
start "" http://localhost:8000
"D:\Python1.3\python.exe" -m http.server 8000
