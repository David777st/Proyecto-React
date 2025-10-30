@echo off
chcp 65001 > nul
color 0E

echo ╔══════════════════════════════════════════════════════════════╗
echo ║               INICIANDO PROYECTO COMPLETO                    ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo [1/3] Deteniendo procesos anteriores...
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM python.exe >nul 2>&1
timeout /t 2 /nobreak >nul
echo       ✅ Listo

echo.
echo [2/3] Iniciando Backend (FastAPI)...
cd /d "%~dp0backend"
start "🐍 BACKEND - FastAPI" cmd /k "color 0A && echo ╔══════════════════════════════════════════════════════════════╗ && echo ║                    BACKEND - FastAPI                         ║ && echo ╚══════════════════════════════════════════════════════════════╝ && echo. && echo 🌐 URL: http://localhost:8000 && echo. && python main.py"
timeout /t 5 /nobreak >nul
echo       ✅ Backend iniciado

echo.
echo [3/3] Iniciando Frontend (React)...
cd /d "%~dp0gestor-archivos-frontend"
start "⚛️  FRONTEND - React" cmd /k "color 0B && echo ╔══════════════════════════════════════════════════════════════╗ && echo ║                    FRONTEND - React                          ║ && echo ╚══════════════════════════════════════════════════════════════╝ && echo. && echo 🌐 URL: http://localhost:3000 && echo. && echo ⏱️  Compilando... (puede tardar 30-60 segundos) && echo. && npm start"
timeout /t 3 /nobreak >nul
echo       ✅ Frontend iniciando

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                   ✅ SISTEMA INICIADO                        ║
echo ╚══════════════════════════════════════════════════════════════╗
echo.
echo 🎯 PRÓXIMOS PASOS:
echo.
echo    1. Espera 30-60 segundos mientras React compila
echo.
echo    2. Abre tu navegador en: http://localhost:3000
echo.
echo    3. Inicia sesión con:
echo       📧 facturador8@empresa.com
echo       🔑 facturador8
echo.
echo    4. Para admin usa:
echo       📧 facturador777@empresa.co
echo       🔑 facturador777
echo.
echo ════════════════════════════════════════════════════════════════
echo.
echo 💡 TIP: Se abrieron 2 ventanas:
echo    - Ventana verde  = Backend (FastAPI)
echo    - Ventana azul   = Frontend (React)
echo.
echo ⚠️  NO cierres esas ventanas mientras uses la aplicación
echo.
echo ════════════════════════════════════════════════════════════════
echo.
pause



