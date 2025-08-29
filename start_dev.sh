#!/bin/bash
set -e

echo "============================================="
echo "    DSPy Agent Manager - Démarrage Rapide"
echo "============================================="
echo

echo "[1/4] Démarrage de MongoDB..."
cd backend
docker-compose up -d
if [ $? -ne 0 ]; then
    echo "Erreur: Impossible de démarrer MongoDB"
    exit 1
fi

echo "[2/4] Installation des dépendances Python..."
if [ ! -d ".venv" ]; then
    python -m venv .venv
fi
source .venv/bin/activate
pip install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "Erreur: Installation des dépendances Python échouée"
    exit 1
fi

echo "[3/4] Installation des dépendances Node.js..."
cd ../frontend/frontend-app
npm install
if [ $? -ne 0 ]; then
    echo "Erreur: Installation des dépendances Node.js échouée"
    exit 1
fi

echo "[4/4] Démarrage des services..."
echo

echo "Démarrage du backend sur http://localhost:8000"
cd ../../backend
source .venv/bin/activate
python main.py &
BACKEND_PID=$!

sleep 3

echo "Démarrage du frontend sur http://localhost:3000"
cd ../frontend/frontend-app
npm run dev &
FRONTEND_PID=$!

echo
echo "============================================="
echo "Services démarrés avec succès !"
echo "============================================="
echo
echo "- Interface web : http://localhost:3000"
echo "- API backend   : http://localhost:8000"
echo "- Documentation: http://localhost:8000/docs"
echo "- MongoDB UI    : http://localhost:8081"
echo
echo "PID Backend: $BACKEND_PID"
echo "PID Frontend: $FRONTEND_PID"
echo
echo "Appuyez sur Ctrl+C pour arrêter tous les services..."

# Fonction pour arrêter les services
cleanup() {
    echo
    echo "Arrêt des services..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "Services arrêtés."
    exit 0
}

# Capturer Ctrl+C
trap cleanup SIGINT

# Attendre que les processus se terminent
wait