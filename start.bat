@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
    py -3.12 -m venv .venv || goto failed
)
if not exist ".venv\installed.txt" goto install
fc /b requirements.txt .venv\installed.txt >nul
if not errorlevel 1 goto run
:install
.venv\Scripts\python.exe -m pip install -r requirements.txt || goto failed
copy /y requirements.txt .venv\installed.txt >nul
:run
echo Open http://127.0.0.1:8000 in your browser. Press Ctrl+C to stop.
.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
if errorlevel 1 goto failed
exit /b 0
:failed
echo Check that Python 3.12 with the Windows launcher is installed.
pause
exit /b 1
