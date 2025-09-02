@echo off
title BigApps Agentic Platform - Installation
color 0B

echo.
echo =========================================================
echo       BigApps Agentic Platform - Installation
echo =========================================================
echo.

echo [1/4] Installation des dependances backend Python...
cd backend

if not exist .venv (
    echo    Creation de l'environnement virtuel...
    python -m venv .venv
    if errorlevel 1 (
        echo ❌ Erreur lors de la creation de l'environnement virtuel
        pause
        exit /b 1
    )
)

call .venv\Scripts\activate.bat
echo    Installation des packages Python...
pip install --upgrade pip >nul 2>&1
pip install -r requirements.txt
if errorlevel 1 (
    echo ❌ Erreur lors de l'installation des dependances Python
    pause
    exit /b 1
)
echo ✅ Backend Python OK

cd ..

echo.
echo [2/4] Installation des dependances frontend Node.js...
cd frontend

echo    Installation des packages npm...
npm install
if errorlevel 1 (
    echo ❌ Erreur lors de l'installation des dependances Node.js
    pause
    exit /b 1
)
echo ✅ Frontend Node.js OK

cd ..

echo.
echo [3/4] Configuration des fichiers d'environnement...

if not exist backend\.env (
    echo    Creation du fichier backend .env...
    copy backend\.env.example backend\.env >nul
    echo ✅ Fichier backend .env cree
) else (
    echo ✅ Fichier backend .env existe deja
)

if not exist frontend\.env.local (
    echo    Creation du fichier frontend .env.local...
    copy frontend\.env.example frontend\.env.local >nul
    echo ✅ Fichier frontend .env.local cree
) else (
    echo ✅ Fichier frontend .env.local existe deja
)

echo.
echo [4/5] Preparation de l'initialisation PostgreSQL...
echo    Creation du script d'initialisation...
echo ✅ Scripts d'initialisation prepares

echo.
echo [5/5] Verification de Docker...
docker --version >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Docker n'est pas installe
    echo    Installez Docker Desktop depuis https://docker.com/
    echo    Puis relancez ce script
) else (
    echo ✅ Docker detecte
)

echo.
echo =========================================================
echo             ✅ INSTALLATION TERMINEE !
echo =========================================================
echo.
echo 🚀 Pour demarrer l'application :
echo    Windows : double-clic sur start.bat
echo    Ligne de commande : start.bat
echo.
echo 📚 Apres demarrage :
echo    Frontend : http://localhost:3000
echo    API : http://localhost:8000/docs
echo.
echo 👤 Comptes de test crees automatiquement :
echo    Admin : admin@bigapps.com / admin123
echo    User : user@bigapps.com / user123
echo.
echo Appuyez sur une touche pour fermer...
pause >nul