#!/bin/bash

# Couleurs
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}"
echo "========================================================="
echo "      BigApps Agentic Platform - Installation"
echo "========================================================="
echo -e "${NC}"

# Vérifier si Python3 est installé
echo -e "${BLUE}[1/4] Installation des dépendances backend Python...${NC}"
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python3 n'est pas installé${NC}"
    echo "   Installez Python3 avec votre gestionnaire de paquets"
    exit 1
fi

cd backend

if [ ! -d ".venv" ]; then
    echo "   Création de l'environnement virtuel..."
    python3 -m venv .venv
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Erreur lors de la création de l'environnement virtuel${NC}"
        exit 1
    fi
fi

source .venv/bin/activate
echo "   Installation des packages Python..."
pip install --upgrade pip > /dev/null 2>&1
pip install -r requirements.txt
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Erreur lors de l'installation des dépendances Python${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Backend Python OK${NC}"

cd ..

# Installation Node.js
echo -e "${BLUE}[2/4] Installation des dépendances frontend Node.js...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js n'est pas installé${NC}"
    echo "   Installez Node.js depuis https://nodejs.org/"
    exit 1
fi

cd frontend

echo "   Installation des packages npm..."
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Erreur lors de l'installation des dépendances Node.js${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Frontend Node.js OK${NC}"

cd ..

# Configuration des fichiers d'environnement
echo -e "${BLUE}[3/4] Configuration des fichiers d'environnement...${NC}"

if [ ! -f "backend/.env" ]; then
    echo "   Création du fichier backend .env..."
    cp backend/.env.example backend/.env
    echo -e "${GREEN}✅ Fichier backend .env créé${NC}"
else
    echo -e "${GREEN}✅ Fichier backend .env existe déjà${NC}"
fi

if [ ! -f "frontend/.env.local" ]; then
    echo "   Création du fichier frontend .env.local..."
    cp frontend/.env.example frontend/.env.local
    echo -e "${GREEN}✅ Fichier frontend .env.local créé${NC}"
else
    echo -e "${GREEN}✅ Fichier frontend .env.local existe déjà${NC}"
fi

# Vérification de Docker
echo -e "${BLUE}[4/4] Vérification de Docker...${NC}"
if ! command -v docker &> /dev/null; then
    echo -e "${YELLOW}⚠️  Docker n'est pas installé${NC}"
    echo "   Installez Docker depuis https://docker.com/"
    echo "   Puis relancez ce script"
else
    echo -e "${GREEN}✅ Docker détecté${NC}"
fi

# Rendre les scripts de démarrage exécutables
chmod +x start.sh
chmod +x stop.sh

echo
echo -e "${GREEN}========================================================="
echo "            ✅ INSTALLATION TERMINÉE !"
echo "=========================================================${NC}"
echo
echo -e "${BLUE}🚀 Pour démarrer l'application :${NC}"
echo "   ./start.sh"
echo
echo -e "${BLUE}📚 Après démarrage :${NC}"
echo "   Frontend : http://localhost:3000"
echo "   API : http://localhost:8000/docs"
echo
echo -e "${BLUE}👤 Comptes de test créés automatiquement :${NC}"
echo "   Admin : admin@bigapps.com / admin123"
echo "   User : user@bigapps.com / user123"
echo
echo -e "${BLUE}🛑 Pour arrêter l'application :${NC}"
echo "   ./stop.sh"
echo