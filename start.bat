@echo off
title MG Showroom
cd /d "%~dp0"

if not exist node_modules (
  echo Installing packages... please wait.
  call npm install
  if errorlevel 1 goto fail
)

if not exist ".next\BUILD_ID" (
  echo Preparing the website... this may take a few minutes.
  call npm run build
  if errorlevel 1 goto fail
)

start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:3000'"
call npm start
goto end

:fail
echo.
echo Something went wrong. Please check the messages above.
pause

:end
