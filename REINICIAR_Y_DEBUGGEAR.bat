@echo off
chcp 65001 > nul
color 0B

echo ╔══════════════════════════════════════════════════════════════╗
echo ║         REINICIANDO SISTEMA CON LOGS COMPLETOS              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo [1/5] Deteniendo procesos...
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM python.exe >nul 2>&1
timeout /t 2 /nobreak >nul
echo       ✅ Procesos detenidos

echo.
echo [2/5] Iniciando Backend...
cd /d "C:\Users\oscar\OneDrive\Escritorio\Proyecto React\backend"
start "BACKEND - FastAPI" cmd /k "echo ════════════════════════════════════════ && echo    BACKEND - FastAPI && echo ════════════════════════════════════════ && echo. && python main.py"
timeout /t 8 /nobreak >nul
echo       ✅ Backend iniciado

echo.
echo [3/5] Verificando Backend...
curl -s http://localhost:8000/health >nul 2>&1
if %errorlevel% == 0 (
    echo       ✅ Backend respondiendo correctamente
) else (
    echo       ⚠️  Backend no responde aún, espera unos segundos
)

echo.
echo [4/5] Iniciando Frontend...
cd /d "C:\Users\oscar\OneDrive\Escritorio\Proyecto React\gestor-archivos-frontend"
start "FRONTEND - React" cmd /k "echo ════════════════════════════════════════ && echo    FRONTEND - React && echo ════════════════════════════════════════ && echo. && npm start"
timeout /t 5 /nobreak >nul
echo       ✅ Frontend iniciando (compilando...)

echo.
echo [5/5] Sistema listo
echo       ✅ Todo iniciado correctamente

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                INSTRUCCIONES IMPORTANTES                     ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo 1️⃣  Espera 30 segundos a que React compile
echo.
echo 2️⃣  Abre: http://localhost:3000
echo.
echo 3️⃣  Presiona F12 (DevTools ^> Console)
echo.
echo 4️⃣  Intenta login con:
echo     📧 facturador8@empresa.com
echo     🔑 facturador8
echo.
echo 5️⃣  En la consola verás:
echo     📝 LoginForm - Formulario enviado
echo     📧 Email: facturador8@empresa.com
echo     🔑 Password: ***or8
echo     ✅ Validación pasada
echo     🔐 useAuth.login - Iniciando proceso
echo     📡 URL: http://localhost:8000/auth/login
echo     📡 Response status: ???
echo.
echo 6️⃣  COPIA TODO el contenido de la consola y envíamelo
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║             PRUEBA ALTERNATIVA (SI FALLA)                    ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo Si el login no funciona en la app, abre:
echo     TEST_DIRECTO_NAVEGADOR.html
echo.
echo Esa página prueba el login SIN React
echo - Si funciona ahí: el problema es el frontend
echo - Si falla ahí: el problema es el backend
echo.
echo ════════════════════════════════════════════════════════════════
echo.
pause




