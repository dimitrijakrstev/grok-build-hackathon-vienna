@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org and run this again. & pause & exit /b 1)
if not exist node_modules (
  echo Installing packages...
  call npm install || (pause & exit /b 1)
)
rem Runs the server in its own minimized window. Close that window to stop the site.
start "Imploa Factory dev server - keep open" /min cmd /k npm run dev
