@echo off
cd /d "%~dp0"
title Owner upgrade server
where node >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org & pause & exit /b 1)
if not exist admin-password.txt (
  powershell -NoProfile -Command "-join ((48..57)+(65..90)+(97..122) | Get-Random -Count 14 | ForEach-Object {[char]$_})" > admin-password.txt
  echo Made a new admin password. It is saved in admin-password.txt
)
set /p ADMIN_PASSWORD=<admin-password.txt
set PORT=4100
echo.
echo   Editor:      http://localhost:4100/
echo   Sales page:  http://localhost:4100/offer
echo   Password:    %ADMIN_PASSWORD%
echo.
echo   Leave this window open. Close it to stop the server.
echo.
start "" http://localhost:4100/
node server.js
pause
