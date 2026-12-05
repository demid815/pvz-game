@echo off
cd /d "%~dp0"
start "" http://127.0.0.1:8080/
"C:\Users\Demid\AppData\Local\Python\pythoncore-3.15-64\python.exe" server.py
pause
