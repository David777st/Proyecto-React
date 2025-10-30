@echo off
echo ========================================
echo  SISTEMA DE GESTION DE ARCHIVOS
echo ========================================
echo.
echo Iniciando Backend...
start "Backend" cmd /k "cd backend && python main.py"
echo.
echo Esperando 5 segundos...
timeout /t 5 /nobreak >nul
echo.
echo Iniciando Frontend...
start "Frontend" cmd /k "cd gestor-archivos-frontend && npm start"
echo.
echo ========================================
echo  Servicios iniciados correctamente
echo ========================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:3000
echo API Docs: http://localhost:8000/docs
echo.
echo Credenciales:
echo   Admin: admin1@empresa.com / admin123
echo   User:  facturador1@empresa.com / facturador123
echo.
pause
