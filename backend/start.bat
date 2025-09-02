@echo off
echo Demarrage du serveur BigApps Agentic Platform...

:: Activer l'environnement virtuel s'il existe
if exist .venv\Scripts\activate.bat (
    echo Activation de l'environnement virtuel...
    call .venv\Scripts\activate.bat
)

:: Définir le PYTHONPATH
set PYTHONPATH=%PYTHONPATH%;%CD%

:: Vérifier si les dépendances sont installées
python -c "import fastapi" 2>nul
if errorlevel 1 (
    echo Installation des dependances...
    pip install -r requirements.txt
)

:: Démarrer le serveur
echo Demarrage du serveur sur http://localhost:8000
python run.py

pause