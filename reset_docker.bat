@echo off
title BigApps Agentic Platform - Reset Docker
color 0C

echo =========================================================
echo       BigApps Agentic Platform - Reset Docker
echo =========================================================
echo.
echo ⚠️  ATTENTION: Cette operation va supprimer toutes les donnees!
echo.
set /p confirm="Etes-vous sur de vouloir continuer? (oui/non): "

if /i not "%confirm%"=="oui" (
    echo Operation annulee.
    pause
    exit /b 0
)

echo.
echo [1/4] Arret des conteneurs existants...
docker-compose down

echo.
echo [2/4] Suppression des volumes de donnees...
docker volume rm project_dspy_v2_postgres_data 2>nul
docker volume rm project_dspy_v2_couchdb_data 2>nul
docker volume rm project_dspy_v2_qdrant_data 2>nul
docker volume rm project_dspy_v2_mongodb_data 2>nul
docker volume rm project_dspy_v2_redis_data 2>nul

echo.
echo [3/4] Nettoyage des images et caches Docker...
docker system prune -f

echo.
echo [4/4] Redemarrage des conteneurs avec nouvelles configurations...
docker-compose up -d

echo.
echo ✅ Reset termine ! Attendez 30 secondes avant de tester.
echo.
echo 📊 Pour tester les bases de donnees:
echo    python test_all_databases.py
echo.
pause