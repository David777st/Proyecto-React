@echo off
echo ============================================================
echo   REINICIANDO SISTEMA COMPLETO
echo ============================================================
echo.

cd /d "%~dp0"

echo Deteniendo todos los procesos...
taskkill /F /IM node.exe 2>nul
taskkill /F /IM python.exe 2>nul
timeout /t 3 /nobreak >nul

echo.
echo ============================================================
echo   INICIANDO BACKEND
echo ============================================================
cd backend
start "FastAPI Backend" cmd /k "python main.py"
cd ..

echo.
echo Esperando 10 segundos para que el backend inicie...
timeout /t 10 /nobreak >nul

echo.
echo Verificando backend...
curl http://localhost:8000/health

echo.
echo ============================================================
echo   INICIANDO FRONTEND
echo ============================================================
cd gestor-archivos-frontend
start "React Frontend" cmd /k "npm start"
cd ..

echo.
echo ============================================================
echo   SISTEMA REINICIADO
echo ============================================================
echo.
echo IMPORTANTE:
echo 1. Espera a que el frontend compile (puede tardar 30 segundos)
echo 2. Abre http://localhost:3000
echo 3. Presiona Ctrl+F5 para limpiar cache
echo 4. Usa estas credenciales:
echo.
echo    Usuario:  facturador8@empresa.com / facturador8
echo    Admin:    facturador777@empresa.co / facturador777
echo.
pause




