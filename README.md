# DSPy Agent Manager

Système complet de gestion d'agents IA avec deux types d'agents (opérationnels et conversationnels), base de connaissances intégrée, backend FastAPI et interface moderne Next.js.

## 🏗️ Architecture

```
project_dspy/
├── backend/                    # Backend FastAPI
│   ├── src/
│   │   ├── agents/            # Système d'agents DSPy
│   │   │   ├── agent_types.py # Types d'agents (opérationnel/conversationnel)
│   │   │   ├── base.py        # Classes de base
│   │   │   ├── manager.py     # Gestionnaire d'agents
│   │   │   └── orchestrator.py # Orchestrateur Agno
│   │   ├── api/              # Routes API REST
│   │   ├── config/           # Configuration
│   │   ├── database/         # Connexion MongoDB
│   │   ├── knowledge/        # Base de connaissances
│   │   └── models/           # Modèles Pydantic
│   ├── main.py              # Application FastAPI
│   └── docker-compose.yml   # Configuration Docker
├── frontend/                 # Frontend Next.js
│   └── frontend-app/
│       ├── src/
│       │   ├── app/         # Pages Next.js
│       │   ├── components/  # Composants React
│       │   └── lib/         # Utilitaires et API client
│       └── package.json
└── README.md
```

## 🚀 Installation et Démarrage

### 1. Backend (FastAPI)

```bash
# Naviguer vers le backend
cd backend

# Démarrer MongoDB avec Docker
docker-compose up -d

# Créer l'environnement virtuel Python
python -m venv .venv
.\.venv\Scripts\activate  # Windows
# ou
source .venv/bin/activate  # Linux/Mac

# Installer les dépendances Python
pip install -r requirements.txt

# Configuration
cp .env.example .env
# Éditer .env avec vos clés API (OPENAI_API_KEY obligatoire)

# Lancer le backend
python main.py
```

### 2. Frontend (Next.js)

```bash
# Naviguer vers le frontend
cd frontend

# Installer les dépendances Node.js
npm install

# Lancer le frontend en mode développement
npm run dev
```

### 3. Accès aux services

- **Interface web** : http://localhost:3000
- **API backend** : http://localhost:8000
- **Documentation API** : http://localhost:8000/docs
- **MongoDB Interface** : http://localhost:8081 (admin/admin)

### Méthode 2: Installation manuelle

1. **Installer MongoDB localement**
```bash
# Suivre les instructions officielles MongoDB
# https://docs.mongodb.com/manual/installation/
```

2. **Modifier la configuration**
```env
# Dans .env
MONGODB_URL=mongodb://localhost:27017
```

3. **Suivre les étapes 3-6 de la méthode Docker**

## 🐳 Services Docker

Le fichier `docker-compose.yml` fournit :

### MongoDB
- **Port** : 27017
- **Base de données** : dspy_agents  
- **Utilisateur** : dspy_user
- **Mot de passe** : dspy_password
- **Volume persistant** pour les données

### Mongo Express (Interface Web)
- **Port** : 8081
- **URL** : http://localhost:8081
- **Login** : admin / admin
- Interface graphique pour MongoDB

### Commandes Docker utiles

```bash
# Démarrer les services
docker-compose up -d

# Voir les logs
docker-compose logs -f

# Arrêter les services
docker-compose down

# Arrêter et supprimer les volumes
docker-compose down -v
```

## ⚙️ Configuration

Créer le fichier `.env` basé sur `.env.example` :

```env
# OpenAI (obligatoire)
OPENAI_API_KEY=sk-...

# MongoDB (avec Docker Compose)
MONGODB_URL=mongodb://dspy_user:dspy_password@localhost:27017/dspy_agents

# Ou MongoDB local sans auth
# MONGODB_URL=mongodb://localhost:27017

# Autres configurations
DATABASE_NAME=dspy_agents
SECRET_KEY=votre-clé-secrète-unique
DEBUG=True
```

## 🎯 Utilisation

### Interface Web

1. **Démarrer l'application**
```bash
python main.py
```

2. **Accéder à l'interface**
→ http://localhost:8000

3. **Interface MongoDB (optionnel)**
→ http://localhost:8081

### Fonctionnalités

- **Chat interactif** avec agents IA
- **Workflows de recherche** automatisés
- **Workflows personnalisés** avec JSON
- **Monitoring temps réel** des agents
- **Historique complet** des conversations
- **Métriques de performance**

### API Endpoints

#### Agents
- `POST /api/v1/agents/operational` - Créer un agent opérationnel
- `POST /api/v1/agents/conversational` - Créer un agent conversationnel
- `GET /api/v1/agents/list` - Liste tous les agents
- `POST /api/v1/agents/task` - Exécuter une tâche avec un agent
- `GET /api/v1/agents/{id}` - Informations d'un agent
- `DELETE /api/v1/agents/{id}` - Supprimer un agent
- `GET /api/v1/agents/roles/operational` - Rôles opérationnels disponibles
- `GET /api/v1/agents/roles/conversational` - Rôles conversationnels disponibles

#### Base de Connaissances
- `POST /api/v1/knowledge/items` - Créer un élément de connaissance
- `GET /api/v1/knowledge/items/{id}` - Récupérer un élément
- `POST /api/v1/knowledge/search` - Rechercher dans la base
- `GET /api/v1/knowledge/categories` - Liste des catégories
- `GET /api/v1/knowledge/tags` - Liste des tags
- `GET /api/v1/knowledge/statistics` - Statistiques de la base
- `POST /api/v1/knowledge/api/configure` - Configurer une source API
- `POST /api/v1/knowledge/import/test-data` - Importer données de test

#### Legacy (compatibilité)
- `POST /api/v1/chat` - Chat avec l'agent legacy
- `POST /api/v1/workflow/research` - Workflow de recherche
- `POST /api/v1/workflow/custom` - Workflow personnalisé
- `GET /api/v1/conversations` - Historique des conversations

## 🤖 Types d'Agents

### Agents Opérationnels
Conçus pour exécuter des tâches spécifiques et automatisées :
- **RESEARCHER** - Recherche d'informations et analyse documentaire
- **ANALYST** - Analyse de données, statistiques et métriques
- **WRITER** - Rédaction et génération de contenu
- **VALIDATOR** - Validation, vérification et contrôle qualité
- **DATA_PROCESSOR** - Traitement et transformation de données
- **FILE_MANAGER** - Gestion de fichiers et documents
- **API_CALLER** - Intégration avec APIs externes

### Agents Conversationnels
Conçus pour des interactions naturelles et personnalisées :
- **ASSISTANT** - Assistant personnel général
- **ADVISOR** - Conseil personnalisé et guidance
- **MENTOR** - Accompagnement pédagogique
- **SUPPORT** - Support client et assistance
- **EXPERT** - Expertise technique spécialisée

## 📊 Fonctionnalités Avancées

### Architecture Multi-Agents
- **Agents Opérationnels** : Spécialisés dans l'exécution de tâches automatisées
- **Agents Conversationnels** : Optimisés pour les interactions naturelles
- **Configuration flexible** : Personnalités, températures, contextes personnalisés
- **Base de connaissances intégrée** : Chaque agent peut accéder à des connaissances spécialisées

### Base de Connaissances Intelligente
- **Sources multiples** : Manuel, API, fichiers, web
- **Recherche avancée** : Full-text, par catégories, par tags
- **APIs externes** : Intégration avec sources de données externes
- **Statistiques** : Suivi des performances et utilisation

### Interface Moderne Next.js
- **Design responsive** : Interface adaptative moderne
- **Gestion d'agents** : Création, configuration et suppression d'agents
- **Chat en temps réel** : Interface de conversation intuitive
- **Exécution de tâches** : Interface spécialisée pour les agents opérationnels
- **Base de connaissances** : Gestion complète des connaissances

### Backend FastAPI Performant
- **API REST complète** : Documentation automatique avec Swagger
- **Validation Pydantic** : Modèles de données typés et validés
- **Persistance MongoDB** : Stockage performant et scalable
- **Architecture modulaire** : Code organisé et maintenable

## 🔧 Développement

### Tests
```bash
pytest
```

### Formatage du code
```bash
black src/
flake8 src/
```

### Exemple d'utilisation programmatique

```python
from src.agents import AgentManager, AgnoOrchestrator

# Initialiser
agent_manager = AgentManager()
orchestrator = AgnoOrchestrator(agent_manager)

# Créer un workflow
workflow_id = await orchestrator.create_research_workflow("IA en 2024")

# Exécuter
results = await orchestrator.execute_workflow(workflow_id)
```

## 📈 Monitoring et Logs

L'application fournit :
- Statut des agents en temps réel
- Métriques de succès/échec des tâches
- Temps d'exécution moyen
- Logs détaillés avec niveaux configurables
- Historique complet des interactions

## 🛡️ Sécurité

- Variables d'environnement pour les secrets
- Validation Pydantic stricte
- Authentification MongoDB
- Gestion d'erreurs robuste
- Logs sécurisés (pas de secrets)

## 🚨 Dépannage

### Erreurs communes

**MongoDB non accessible**
```bash
# Vérifier que Docker est démarré
docker-compose ps

# Redémarrer les services
docker-compose restart
```

**Erreur OpenAI API**
```bash
# Vérifier la clé API dans .env
echo $OPENAI_API_KEY
```

**Port déjà utilisé**
```bash
# Modifier le port dans .env ou docker-compose.yml
PORT=8001
```

### Logs utiles

```bash
# Logs de l'application
tail -f logs/app.log

# Logs Docker
docker-compose logs mongodb
```

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

MIT License - voir le fichier LICENSE

## 🔗 Liens Utiles

- [Documentation DSPy](https://github.com/stanfordnlp/dspy)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)