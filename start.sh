#!/bin/bash

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Fonction pour afficher les messages avec couleurs
print_info() {
    echo -e "${BLUE}$1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Fonction pour vérifier si une commande existe
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

echo -e "${GREEN}"
echo "========================================================="
echo "         BigApps Agentic Platform - Démarrage"
echo "========================================================="
echo -e "${NC}"

# Vérifier si Docker est installé et en cours d'exécution
print_info "[1/6] Vérification de Docker..."
if ! command_exists docker; then
    print_error "Docker n'est pas installé"
    echo "    Installez Docker depuis https://docker.com/"
    exit 1
fi

if ! docker info >/dev/null 2>&1; then
    print_error "Docker n'est pas en cours d'exécution"
    echo "    Démarrez Docker avec: sudo systemctl start docker"
    exit 1
fi
print_success "Docker OK"

# Vérifier si Node.js est installé
print_info "[2/6] Vérification de Node.js..."
if ! command_exists node; then
    print_error "Node.js n'est pas installé"
    echo "    Installez Node.js depuis https://nodejs.org/"
    exit 1
fi
print_success "Node.js OK ($(node --version))"

# Vérifier si Python est installé
print_info "[3/6] Vérification de Python..."
if ! command_exists python3; then
    print_error "Python3 n'est pas installé"
    echo "    Installez Python3 avec votre gestionnaire de paquets"
    exit 1
fi
print_success "Python3 OK ($(python3 --version))"

# Démarrer les bases de données
echo
print_info "[4/6] Démarrage des bases de données Docker..."
print_info "    PostgreSQL, CouchDB, Qdrant, MongoDB, Mongo Express..."

if ! docker-compose up -d; then
    print_error "Erreur lors du démarrage des bases de données"
    exit 1
fi

# Attendre que les services soient prêts
print_info "    Attente du démarrage des services (30s)..."
sleep 30
print_success "Bases de données démarrées"

# Test PostgreSQL
echo
print_info "[5/7] Test de PostgreSQL..."
if ! python3 test_postgres.py; then
    print_warning "PostgreSQL nécessite une initialisation"
    echo "    L'initialisation se fera automatiquement au démarrage"
fi

# Configuration et démarrage du backend
echo
print_info "[6/7] Configuration et démarrage du backend..."
cd backend

# Créer l'environnement virtuel s'il n'existe pas
if [ ! -d ".venv" ]; then
    print_info "    Création de l'environnement virtuel Python..."
    python3 -m venv .venv
fi

# Activer l'environnement virtuel
print_info "    Activation de l'environnement virtuel..."
source .venv/bin/activate

# Installer les dépendances
print_info "    Installation des dépendances Python..."
pip install -r requirements.txt >/dev/null 2>&1

# Configurer les variables d'environnement
if [ ! -f ".env" ]; then
    print_info "    Création du fichier de configuration..."
    cp .env.example .env
fi

# Démarrer le backend en arrière-plan
print_info "    Démarrage du serveur backend..."
nohup python run.py >/dev/null 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > ../backend.pid

cd ..

# Configuration et démarrage du frontend
echo
print_info "[7/7] Configuration et démarrage du frontend..."
cd frontend

# Créer le fichier d'environnement s'il n'existe pas
if [ ! -f ".env.local" ]; then
    print_info "    Création du fichier de configuration frontend..."
    cp .env.example .env.local
fi

# Installer les dépendances npm
if [ ! -d "node_modules" ]; then
    print_info "    Installation des dépendances Node.js..."
    npm install >/dev/null 2>&1
fi

# Démarrer le frontend en arrière-plan
print_info "    Démarrage du serveur frontend..."
nohup npm run dev >/dev/null 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > ../frontend.pid

cd ..

echo
echo -e "${GREEN}========================================================="
echo "            🚀 BigApps Agentic Platform LANCÉ !"
echo "=========================================================${NC}"
echo
echo -e "${BLUE}📱 Frontend:          ${NC}http://localhost:3000"
echo -e "${BLUE}🔧 API Backend:       ${NC}http://localhost:8000"
echo -e "${BLUE}📚 Documentation API: ${NC}http://localhost:8000/docs"
echo
echo -e "${BLUE}🗄️ Bases de données:${NC}"
echo "    PostgreSQL:        localhost:5432"
echo "    CouchDB:           http://localhost:5984/_utils"
echo "    Qdrant:            http://localhost:6333"
echo "    MongoDB:           localhost:27017"
echo "    Mongo Express:     http://localhost:8081"
echo
print_warning "Attendez 1-2 minutes que les services se stabilisent"
echo "    puis ouvrez http://localhost:3000 dans votre navigateur"
echo
echo -e "${YELLOW}👤 Comptes de test:${NC}"
echo "    Admin:     admin@bigapps.com / admin123"
echo "    User:      user@bigapps.com / user123"
echo
echo -e "${BLUE}Pour arrêter l'application, utilisez: ./stop.sh${NC}"
echo

# Créer le script d'arrêt
cat > stop.sh << 'EOF'
#!/bin/bash

echo "Arrêt de BigApps Agentic Platform..."

# Arrêter les processus backend et frontend
if [ -f "backend.pid" ]; then
    kill $(cat backend.pid) 2>/dev/null
    rm backend.pid
fi

if [ -f "frontend.pid" ]; then
    kill $(cat frontend.pid) 2>/dev/null
    rm frontend.pid
fi

# Arrêter Docker Compose
docker-compose down

echo "✅ Application arrêtée"
EOF

chmod +x stop.sh

echo "Processus démarrés en arrière-plan."
echo "PIDs: Backend=$(cat backend.pid 2>/dev/null), Frontend=$(cat frontend.pid 2>/dev/null)"