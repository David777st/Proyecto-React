@echo off
chcp 65001 > nul
color 0A

echo ============================================================
echo   REINICIANDO SISTEMA CON LOGS MEJORADOS
echo ============================================================

echo.
echo [1/4] Deteniendo procesos existentes...
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM python.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo [2/4] Iniciando Backend...
cd /d "C:\Users\oscar\OneDrive\Escritorio\Proyecto React\backend"
start "Backend FastAPI" cmd /c "python main.py"
timeout /t 10 /nobreak

echo [3/4] Iniciando Frontend...
cd /d "C:\Users\oscar\OneDrive\Escritorio\Proyecto React\gestor-archivos-frontend"
start "Frontend React" cmd /c "npm start"
timeout /t 5 /nobreak

echo [4/4] Sistema iniciado!
echo.
echo ============================================================
echo   INSTRUCCIONES IMPORTANTES
echo ============================================================
echo.
echo 1. Abre tu navegador: http://localhost:3000
echo.
echo 2. Presiona F12 para abrir DevTools
echo.
echo 3. Ve a la pestaña "Console"
echo.
echo 4. Intenta hacer login con:
echo    Email:    facturador8@empresa.com
echo    Password: facturador8
echo.
echo 5. Mira los logs en la consola - deberías ver:
echo    🔐 Intentando login: facturador8@empresa.com
echo    📡 URL: http://localhost:8000/auth/login
echo    📡 Response status: 200
echo    ✅ Login exitoso: facturador8@empresa.com
echo.
echo 6. Si ves un error 401, copia TODO el mensaje de error
echo.
echo ============================================================
echo   LOGS DEL BACKEND
echo ============================================================
echo.
echo Mira la ventana "Backend FastAPI" para ver los logs del servidor
echo.
echo ============================================================
echo.
pause




