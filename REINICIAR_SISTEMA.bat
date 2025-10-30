@echo off
echo ============================================================
echo   REINICIANDO SISTEMA - GESTOR DE ARCHIVOS
echo ============================================================
echo.

echo Deteniendo servidores anteriores...
taskkill /F /IM node.exe 2>nul
taskkill /F /IM python.exe 2>nul
echo.

echo Esperando 2 segundos...
timeout /t 2 /nobreak >nul
echo.

REM Cambiar al directorio del script
cd /d "%~dp0"

echo Directorio del proyecto: %CD%
echo.

echo ============================================================
echo   INICIANDO BACKEND (FastAPI)
echo ============================================================
start "Backend Server" cmd /k "cd /d %CD%\backend && python main.py"
echo.

echo Esperando 5 segundos para que el backend inicie...
timeout /t 5 /nobreak >nul
echo.

echo ============================================================
echo   INICIANDO FRONTEND (React)
echo ============================================================
start "Frontend Server" cmd /k "cd /d %CD%\gestor-archivos-frontend && npm start"
echo.

echo ============================================================
echo   SISTEMA INICIADO CORRECTAMENTE
echo ============================================================
echo.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo API Docs: http://localhost:8000/docs
echo.
echo Presiona cualquier tecla para cerrar esta ventana...
pause >nul
