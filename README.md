# DSPy Agent Manager

Système de gestion d'agents IA avec DSPy et orchestration Agno, interface web FastAPI et stockage MongoDB.

## 🏗️ Architecture

```
project_dspy/
├── src/
│   ├── agents/           # Gestionnaire d'agents DSPy
│   ├── api/             # Routes FastAPI
│   ├── config/          # Configuration
│   ├── database/        # Connexion MongoDB
│   └── models/          # Modèles Pydantic
├── templates/           # Templates HTML
├── static/             # CSS/JS statiques
├── main.py            # Application FastAPI
├── docker-compose.yml # Configuration Docker
└── app.py            # Exemple original
```

## 🚀 Installation

### Méthode 1: Avec Docker Compose (Recommandée)

1. **Cloner le projet**
```bash
git clone <url>
cd project_dspy
```

2. **Démarrer MongoDB avec Docker**
```bash
docker-compose up -d
```

3. **Créer l'environnement virtuel**
```bash
python -m venv .venv
.\.venv\Scripts\activate  # Windows
# ou
source .venv/bin/activate  # Linux/Mac
```

4. **Installer les dépendances**
```bash
pip install -r requirements.txt
```

5. **Configuration**
```bash
cp .env.example .env
# Éditer .env avec vos clés API
```

6. **Lancer l'application**
```bash
python main.py
```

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

- `POST /api/v1/chat` - Chat avec l'agent
- `POST /api/v1/workflow/research` - Workflow de recherche
- `POST /api/v1/workflow/custom` - Workflow personnalisé
- `GET /api/v1/agents/status` - Statut des agents
- `GET /api/v1/metrics` - Métriques de performance
- `GET /api/v1/conversations` - Historique

## 🤖 Types d'Agents

- **RESEARCHER** - Recherche d'informations
- **ANALYST** - Analyse de données  
- **WRITER** - Rédaction de contenu
- **VALIDATOR** - Validation et contrôle qualité

## 📊 Fonctionnalités Avancées

### Orchestration Agno
- Workflows complexes multi-étapes
- Gestion des dépendances entre tâches
- Métriques de performance détaillées
- Exécution asynchrone

### Base de Données MongoDB
- Persistance complète des conversations
- Indexation optimisée pour les performances
- Modèles Pydantic pour la validation
- Repository pattern pour les opérations

### Interface Moderne
- Design responsive avec Bootstrap
- Chat en temps réel
- Visualisation des métriques
- Gestion des workflows visuels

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