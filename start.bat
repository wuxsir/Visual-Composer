@echo off
chcp 65001 >nul 2>&1
title Visual Composer

cd /d "%~dp0"

echo ========================================
echo   Visual Composer - Starting...
echo ========================================
echo.

start "" http://localhost:5178

npx vite --port 5178

pause
