@echo off
echo ========================================
echo Restarting Frontend with Fresh Cache
echo ========================================
echo.

echo Step 1: Stopping any running dev server...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo Step 2: Clearing build cache...
if exist build rmdir /s /q build
if exist node_modules\.cache rmdir /s /q node_modules\.cache

echo Step 3: Starting fresh dev server...
echo.
echo IMPORTANT: After server starts:
echo 1. Open browser to http://localhost:3000
echo 2. Press Ctrl+Shift+R to hard refresh
echo 3. Or open DevTools (F12) and disable cache
echo.
echo Starting server now...
echo.

npm start
