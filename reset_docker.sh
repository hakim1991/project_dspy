#!/bin/bash

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${RED}"
echo "========================================================="
echo "      BigApps Agentic Platform - Reset Docker"
echo "========================================================="
echo -e "${NC}"

echo -e "${YELLOW}⚠️  ATTENTION: Cette opération va supprimer toutes les données!${NC}"
echo
read -p "Êtes-vous sûr de vouloir continuer? (oui/non): " confirm

if [[ "$confirm" != "oui" ]]; then
    echo "Opération annulée."
    exit 0
fi

echo
echo -e "${GREEN}[1/4] Arrêt des conteneurs existants...${NC}"
docker-compose down

echo
echo -e "${GREEN}[2/4] Suppression des volumes de données...${NC}"
docker volume rm project_dspy_v2_postgres_data 2>/dev/null || true
docker volume rm project_dspy_v2_couchdb_data 2>/dev/null || true
docker volume rm project_dspy_v2_qdrant_data 2>/dev/null || true
docker volume rm project_dspy_v2_mongodb_data 2>/dev/null || true
docker volume rm project_dspy_v2_redis_data 2>/dev/null || true

echo
echo -e "${GREEN}[3/4] Nettoyage des images et caches Docker...${NC}"
docker system prune -f

echo
echo -e "${GREEN}[4/4] Redémarrage des conteneurs avec nouvelles configurations...${NC}"
docker-compose up -d

echo
echo -e "${GREEN}✅ Reset terminé ! Attendez 30 secondes avant de tester.${NC}"
echo
echo -e "${YELLOW}📊 Pour tester les bases de données:${NC}"
echo "   python test_all_databases.py"
echo