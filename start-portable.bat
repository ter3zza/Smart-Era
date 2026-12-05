@echo off
cd /d "%~dp0"
title Smart Era Portable
echo Запуск Smart Era Portable...
node launch-portable.mjs
if errorlevel 1 (
  echo Убедитесь, что установлен Node.js (https://nodejs.org)
  pause
)
