@echo off
title BigApps Agentic Platform - Demarrage
color 0A

echo.
echo =========================================================
echo          BigApps Agentic Platform - Demarrage
echo =========================================================
echo.

:: Vérifier si Docker est installé et en cours d'exécution
echo [1/6] Verification de Docker...
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker n'est pas installe ou disponible
    echo    Installez Docker Desktop depuis https://docker.com/
    pause
    exit /b 1
)

docker info >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker n'est pas en cours d'execution
    echo    Demarrez Docker Desktop
    pause
    exit /b 1
)
echo ✅ Docker OK

:: Vérifier si Node.js est installé
echo [2/6] Verification de Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js n'est pas installe
    echo    Installez Node.js depuis https://nodejs.org/
    pause
    exit /b 1
)
echo ✅ Node.js OK

:: Vérifier si Python est installé
echo [3/6] Verification de Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python n'est pas installe
    echo    Installez Python depuis https://python.org/
    pause
    exit /b 1
)
echo ✅ Python OK

:: Démarrer les bases de données
echo.
echo [4/6] Demarrage des bases de donnees Docker...
echo    PostgreSQL, CouchDB, Qdrant, MongoDB, Mongo Express...
docker-compose up -d
if errorlevel 1 (
    echo ❌ Erreur lors du demarrage des bases de donnees
    pause
    exit /b 1
)

:: Attendre que les services soient prêts
echo    Attente du demarrage des services (30s)...
timeout /t 30 /nobreak >nul

echo ✅ Bases de donnees demarrees

:: Test PostgreSQL
echo.
echo [5/7] Test de PostgreSQL...
python test_postgres.py
if errorlevel 1 (
    echo ⚠️  PostgreSQL necessite une initialisation
    echo    L'initialisation se fera automatiquement au demarrage
)

:: Configuration et démarrage du backend
echo.
echo [6/7] Configuration et demarrage du backend...
cd backend

:: Créer l'environnement virtuel s'il n'existe pas
if not exist .venv (
    echo    Creation de l'environnement virtuel Python...
    python -m venv .venv
)

:: Activer l'environnement virtuel
echo    Activation de l'environnement virtuel...
call .venv\Scripts\activate.bat

:: Installer les dépendances
echo    Installation des dependances Python...
pip install -r requirements.txt >nul 2>&1

:: Configurer les variables d'environnement
if not exist .env (
    echo    Creation du fichier de configuration...
    copy .env.example .env >nul
)

:: Démarrer le backend en arrière-plan
echo    Demarrage du serveur backend...
start "Backend BigApps" cmd /c "call .venv\Scripts\activate.bat && python run.py"

cd ..

:: Configuration et démarrage du frontend
echo.
echo [7/7] Configuration et demarrage du frontend...
cd frontend

:: Créer le fichier d'environnement s'il n'existe pas
if not exist .env.local (
    echo    Creation du fichier de configuration frontend...
    copy .env.example .env.local >nul
)

:: Installer les dépendances npm
echo    Installation des dependances Node.js...
if not exist node_modules (
    npm install >nul 2>&1
)

:: Démarrer le frontend
echo    Demarrage du serveur frontend...
start "Frontend BigApps" cmd /c "npm run dev"

cd ..

echo.
echo =========================================================
echo             🚀 BigApps Agentic Platform LANCE !
echo =========================================================
echo.
echo 📱 Frontend:          http://localhost:3000
echo 🔧 API Backend:       http://localhost:8000
echo 📚 Documentation API: http://localhost:8000/docs
echo.
echo 🗄️ Base de donnees:
echo    PostgreSQL:        localhost:5432
echo    CouchDB:           http://localhost:5984/_utils
echo    Qdrant:            http://localhost:6333
echo    MongoDB:           localhost:27017
echo    Mongo Express:     http://localhost:8081
echo.
echo ⚠️  Attendez 1-2 minutes que les services se stabilisent
echo    puis ouvrez http://localhost:3000 dans votre navigateur
echo.
echo 👤 Comptes de test:
echo    Admin:     admin@bigapps.com / admin123
echo    User:      user@bigapps.com / user123
echo.
echo Appuyez sur une touche pour fermer cette fenetre...
pause >nul