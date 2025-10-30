@echo off
echo ============================================================
echo   INICIANDO GESTOR DE ARCHIVOS - CORREGIDO
echo ============================================================
echo.

cd /d "%~dp0"

echo Verificando directorios...
if not exist "backend" (
    echo ERROR: No se encuentra la carpeta backend
    pause
    exit
)

if not exist "gestor-archivos-frontend" (
    echo ERROR: No se encuentra la carpeta gestor-archivos-frontend
    pause
    exit
)

echo.
echo Deteniendo procesos anteriores...
taskkill /F /IM node.exe 2>nul
taskkill /F /IM python.exe 2>nul
timeout /t 2 /nobreak >nul

echo.
echo ============================================================
echo   INICIANDO BACKEND
echo ============================================================
echo.

cd backend
start "FastAPI Backend" cmd /k "python main.py"
cd ..

echo Esperando 10 segundos para que el backend inicie...
timeout /t 10 /nobreak >nul

echo.
echo Verificando backend...
curl http://localhost:8000/health
echo.

echo.
echo ============================================================
echo   INICIANDO FRONTEND
echo ============================================================
echo.

cd gestor-archivos-frontend
start "React Frontend" cmd /k "npm start"
cd ..

echo.
echo ============================================================
echo   SISTEMA INICIADO
echo ============================================================
echo.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo.
echo CREDENCIALES:
echo   Admin: facturador777@empresa.co / facturador777
echo   User:  facturador8@empresa.com / facturador8
echo.
pause




