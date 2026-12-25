@echo off
setlocal
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe (
  py -3.11 -m venv .venv || goto fail
)
if not exist .venv\installed (
  .venv\Scripts\python.exe -m pip install -r backend\requirements.txt || goto fail
  echo ready>.venv\installed
)
if not exist frontend\out\index.html (
  pushd frontend
  call npm ci || goto fail
  call npm run build || goto fail
  popd
)
echo Starting Aether on http://127.0.0.1:8084
.venv\Scripts\python.exe launch.py
if errorlevel 1 goto fail
exit /b 0
:fail
echo Startup failed. Check the output above and the README.
pause
exit /b 1
