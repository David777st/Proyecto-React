@echo off
chcp 65001 > nul
color 0B

echo ╔══════════════════════════════════════════════════════════════╗
echo ║                    INICIANDO FRONTEND                        ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

cd /d "%~dp0gestor-archivos-frontend"

echo 📂 Directorio: %CD%
echo ⚛️  Iniciando servidor React...
echo 🌐 URL: http://localhost:3000
echo.
echo ⏱️  Espera 30-60 segundos mientras compila...
echo.
echo ════════════════════════════════════════════════════════════════
echo.

npm start

pause
