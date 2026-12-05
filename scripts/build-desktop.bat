@echo off
cd /d "%~dp0.."
echo === Smart Era: Сборка Setup и Portable (.exe) ===
call npm install
if errorlevel 1 (
  echo Ошибка npm install!
  pause
  exit /b 1
)
call npm run build
if errorlevel 1 (
  echo Ошибка сборки npm run build!
  pause
  exit /b 1
)
call npx electron-builder --config electron-builder.json --win
if errorlevel 1 (
  echo Ошибка сборки electron-builder!
  pause
  exit /b 1
)
call node scripts/organize-builds.mjs
echo.
echo Готово!
echo   Setup:    release\Setup\Smart-Era-Setup-1.0.0.exe
echo   Portable: release\Portable\Smart-Era-Portable-1.0.0.exe
pause
