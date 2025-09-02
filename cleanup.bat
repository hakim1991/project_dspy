@echo off
title BigApps Agentic Platform - Nettoyage
color 0E

echo Nettoyage de BigApps Agentic Platform...

:: Supprimer les fichiers temporaires
if exist error.txt del error.txt
if exist backend.pid del backend.pid
if exist frontend.pid del frontend.pid

:: Nettoyer les logs Docker
echo Nettoyage des containers Docker...
docker-compose down 2>nul
docker system prune -f >nul 2>&1

:: Nettoyer les caches Node.js
if exist frontend\node_modules\.cache (
    echo Nettoyage du cache Node.js...
    rmdir /s /q frontend\node_modules\.cache 2>nul
)

if exist frontend\.next (
    echo Nettoyage du cache Next.js...
    rmdir /s /q frontend\.next 2>nul
)

:: Nettoyer les caches Python
if exist backend\__pycache__ (
    echo Nettoyage du cache Python...
    rmdir /s /q backend\__pycache__ 2>nul
)

echo ✅ Nettoyage termine !
pause