@echo off
echo =============================================
echo    DSPy Agent Manager - Demarrage Rapide
echo =============================================
echo.

echo [1/4] Demarrage de MongoDB...
cd backend
docker-compose up -d
if %ERRORLEVEL% NEQ 0 (
    echo Erreur: Impossible de demarrer MongoDB
    pause
    exit /b 1
)

echo [2/4] Installation des dependances Python...
if not exist .venv (
    python -m venv .venv
)
call .venv\Scripts\activate
pip install -r requirements.txt
if %ERRORLEVEL% NEQ 0 (
    echo Erreur: Installation des dependances Python echouee
    pause
    exit /b 1
)

echo [3/4] Installation des dependances Node.js...
cd ..\frontend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo Erreur: Installation des dependances Node.js echouee
    pause
    exit /b 1
)

echo [4/4] Demarrage des services...
echo.
echo Demarrage du backend sur http://localhost:8000
start cmd /k "cd /d %~dp0backend && .venv\Scripts\activate && python main.py"

timeout /t 3 /nobreak >nul

echo Demarrage du frontend sur http://localhost:3000
start cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo =============================================
echo Services demarres avec succes !
echo =============================================
echo.
echo - Interface web : http://localhost:3000
echo - API backend   : http://localhost:8000
echo - Documentation: http://localhost:8000/docs
echo - MongoDB UI    : http://localhost:8081
echo.
echo Appuyez sur une touche pour continuer...
pause >nul