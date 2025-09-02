#!/bin/bash

echo "Démarrage du serveur BigApps Agentic Platform..."

# Activer l'environnement virtuel s'il existe
if [ -f ".venv/bin/activate" ]; then
    echo "Activation de l'environnement virtuel..."
    source .venv/bin/activate
fi

# Définir le PYTHONPATH
export PYTHONPATH="${PYTHONPATH}:$(pwd)"

# Vérifier si les dépendances sont installées
python3 -c "import fastapi" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "Installation des dépendances..."
    pip install -r requirements.txt
fi

# Démarrer le serveur
echo "Démarrage du serveur sur http://localhost:8000"
python3 run.py