@echo off
chcp 65001 > nul
color 0A

echo ╔══════════════════════════════════════════════════════════════╗
echo ║                    INICIANDO BACKEND                         ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

cd /d "%~dp0backend"

echo 📂 Directorio: %CD%
echo 🐍 Iniciando servidor FastAPI...
echo 🌐 URL: http://localhost:8000
echo.
echo ════════════════════════════════════════════════════════════════
echo.

python main.py

pause
