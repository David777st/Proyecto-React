@echo off
chcp 65001 > nul
color 0C

echo ╔══════════════════════════════════════════════════════════════╗
echo ║                 DETENIENDO SERVIDORES                        ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo 🛑 Deteniendo Node.js (Frontend)...
taskkill /F /IM node.exe >nul 2>&1
if %errorlevel% == 0 (
    echo    ✅ Frontend detenido
) else (
    echo    ℹ️  No había procesos de Node.js ejecutándose
)

echo.
echo 🛑 Deteniendo Python (Backend)...
taskkill /F /IM python.exe >nul 2>&1
if %errorlevel% == 0 (
    echo    ✅ Backend detenido
) else (
    echo    ℹ️  No había procesos de Python ejecutándose
)

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║              ✅ TODOS LOS SERVIDORES DETENIDOS               ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
pause



