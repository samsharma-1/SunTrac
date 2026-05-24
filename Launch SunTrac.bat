@echo off
setlocal

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed or is not available in PATH.
  echo Install Node.js, then double-click this file again.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Installing SunTrac dependencies...
  call npm install
  if errorlevel 1 (
    echo.
    echo Dependency installation failed.
    pause
    exit /b 1
  )
)

echo Starting SunTrac...
echo.
echo The app will open at http://localhost:3000/SunTrac/
echo Keep this window open while using the app.
echo Press Ctrl+C in this window to stop SunTrac.

start "" "http://localhost:3000/SunTrac/"
call npm run dev -- --host 127.0.0.1 --port 3000

pause
