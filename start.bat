@echo off
setlocal
title MG Showroom
cd /d "%~dp0"
if errorlevel 1 goto fail

if not exist node_modules (
  echo Installing packages... please wait.
  call npm install
  if errorlevel 1 goto fail
)

call npm start
if errorlevel 1 goto fail
exit /b 0

:fail
echo.
echo Something went wrong. Please check the messages above.
pause
exit /b 1
