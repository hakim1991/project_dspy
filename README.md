# BigApps Agentic Plateforme

Une plateforme complète d'agents IA pour l'automatisation et la conversation, construite avec FastAPI, DSPy et Next.js 14.

## 🚀 Fonctionnalités

### Modules Backend
- **Agents Opérationnels** : Agents IA pour l'exécution de tâches automatisées
- **Agents Conversationnels** : Agents IA pour la discussion et l'interaction
- **Gestion des Connaissances** : Stockage et indexation des connaissances
- **Points de Terminaison** : Gestion des APIs externes
- **Planification** : Programmation automatique des tâches
- **Espaces de Travail** : Collaboration entre utilisateurs et agents
- **Flux de Travail** : Orchestration visuelle des processus
- **Configuration** : Paramètres système et IA
- **Authentification JWT** : Système de sécurité complet

### Frontend Next.js 14
- **Interface Moderne** : Composants Tailwind CSS et Radix UI
- **Navigation Intuitive** : Sidebar avec contrôle d'accès par rôle
- **Gestion d'État** : Zustand pour la gestion des données
- **Authentification** : Pages de connexion/inscription intégrées
- **Responsive Design** : Compatible mobile et desktop

## 🛠 Technologies

### Backend
- **FastAPI** : Framework web moderne et performant
- **DSPy** : Framework pour les prompts et chaînes LLM
- **PostgreSQL** : Base de données relationnelle pour les utilisateurs
- **CouchDB** : Base de données NoSQL pour les agents et discussions
- **Qdrant** : Base de données vectorielle pour les embeddings
- **MongoDB** : Base de données pour la configuration
- **JWT** : Authentification sécurisée

### Frontend
- **Next.js 14** : Framework React avec App Router
- **TypeScript** : Développement type-safe
- **Tailwind CSS** : Styling utilitaire
- **Radix UI** : Composants accessibles
- **Zustand** : Gestion d'état légère
- **Axios** : Client HTTP avec intercepteurs

## 📁 Structure du Projet

```
project_dspy_v2/
├── backend/
│   ├── app/
│   │   ├── core/                 # Configuration, sécurité, BDD
│   │   ├── modules/              # Modules métier
│   │   │   ├── agent_operationnel/
│   │   │   ├── agent_conversationnel/
│   │   │   ├── connaissance/
│   │   │   ├── point_terminaison/
│   │   │   ├── planification/
│   │   │   ├── profils/
│   │   │   ├── configuration/
│   │   │   ├── espace_travail/
│   │   │   └── flux_travail/
│   │   └── shared/               # Utilitaires partagés
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/                  # Pages Next.js 14
│   │   ├── components/           # Composants React
│   │   │   ├── ui/              # Composants UI réutilisables
│   │   │   ├── layout/          # Layout et navigation
│   │   │   └── modules/         # Composants spécifiques aux modules
│   │   ├── stores/               # État global Zustand
│   │   ├── types/                # Types TypeScript
│   │   └── lib/                  # Utilitaires et configuration API
│   ├── package.json
│   └── .env.example
├── docker-compose.yml
└── README.md
```

## 🚀 Installation et Démarrage

### 🎯 Démarrage Rapide (Recommandé)

#### Option 1: Installation Automatique + Démarrage
```bash
# Windows
install.bat
start.bat

# Linux/Mac
chmod +x install.sh start.sh
./install.sh
./start.sh
```

#### Option 2: Démarrage Direct (si déjà installé)
```bash
# Windows
start.bat

# Linux/Mac
./start.sh
```

### ⚙️ Installation Manuelle

#### Prérequis
- Python 3.9+
- Node.js 18+
- Docker et Docker Compose

#### 1. Cloner le projet
\`\`\`bash
git clone <repository-url>
cd project_dspy_v2
\`\`\`

#### 2. Installation automatique
\`\`\`bash
# Windows
install.bat

# Linux/Mac
./install.sh
\`\`\`

#### 3. Démarrage
\`\`\`bash
# Windows
start.bat

# Linux/Mac
./start.sh
\`\`\`

### 🔧 Installation Manuelle Détaillée

#### 1. Bases de données
\`\`\`bash
docker-compose up -d
\`\`\`

#### 2. Backend
\`\`\`bash
cd backend
python -m venv .venv
# Windows
.\.venv\Scripts\activate
# Linux/Mac
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
python run.py
\`\`\`

#### 3. Frontend
\`\`\`bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
\`\`\`

### 🌐 Accès à l'application
- **Frontend** : http://localhost:3000
- **API Backend** : http://localhost:8000
- **Documentation API** : http://localhost:8000/docs

### 🗄️ Interfaces des bases de données
- **CouchDB** : http://localhost:5984/_utils (admin/password)
- **Qdrant** : http://localhost:6333
- **Mongo Express** : http://localhost:8081 (admin/admin123)

### 👤 Comptes de test créés automatiquement
- **Administrateur** : admin@bigapps.com / admin123
- **Utilisateur** : user@bigapps.com / user123

### 🛠️ Scripts de test et diagnostic
```bash
# Tester toutes les bases de données
python test_all_databases.py

# Tester spécifiquement PostgreSQL
python test_postgres.py

# Initialiser manuellement PostgreSQL
python backend/init_database.py

# Test complet du système
python test_startup.py

# Réinitialiser complètement Docker (supprime toutes les données!)
./reset_docker.sh        # Linux/Mac
reset_docker.bat         # Windows
```

## 🔧 Configuration

### Variables d'environnement Backend (.env)
\`\`\`bash
POSTGRES_URL=postgresql://user:password@localhost/bigapps_agentic
COUCHDB_URL=http://admin:password@localhost:5984
QDRANT_URL=http://localhost:6333
MONGODB_URL=mongodb://localhost:27017/bigapps_agentic
SECRET_KEY=your-secret-key-change-in-production
ANTHROPIC_API_KEY=your-anthropic-api-key
\`\`\`

### Variables d'environnement Frontend (.env.local)
\`\`\`bash
NEXT_PUBLIC_API_URL=http://localhost:8000
\`\`\`

## 📊 Bases de Données

### PostgreSQL (Profils utilisateurs)
- **Port** : 5432
- **Schéma** : Tables relationnelles pour utilisateurs et rôles

### CouchDB (Agents et discussions)
- **Port** : 5984
- **Interface** : http://localhost:5984/_utils
- **Structure** : Documents JSON avec vues pour les requêtes

### Qdrant (Embeddings)
- **Port** : 6333
- **API** : http://localhost:6333
- **Usage** : Stockage des embeddings de connaissances

### MongoDB (Configuration)
- **Port** : 27017
- **Collection** : configurations
- **Usage** : Paramètres système et IA

## 🔐 Authentification

### Système JWT
- **Durée de vie** : 8 jours par défaut
- **Rôles** : `administrateur`, `utilisateur`
- **Endpoints protégés** : Tous sauf login/register

### Contrôle d'accès
- **Administrateur** : Accès complet, y compris configuration
- **Utilisateur** : Accès aux ressources dont il est membre ou créateur

## 🎯 Utilisation

### 1. Connexion
1. Accédez à http://localhost:3000
2. Créez un compte ou connectez-vous
3. Vous êtes redirigé vers le dashboard

### 2. Création d'un Agent Opérationnel
1. Cliquez sur "Agent opérationnel" dans la sidebar
2. Cliquez sur "Créer un Agent Opérationnel"
3. Remplissez le formulaire (nom, description)
4. Accédez à l'interface de chat pour interagir

### 3. Ajout de Connaissances
1. Cliquez sur "Connaissance" dans la sidebar
2. Ajoutez des connaissances (texte, fichier, ou lien BDD)
3. Liez-les à vos agents dans l'onglet "Sources"

### 4. Configuration (Administrateurs)
1. Accédez à "Configuration" dans la sidebar
2. Configurez le modèle IA, clé API, température
3. Définissez le prompt système par défaut

## 🔧 Développement

### Structure des modules Backend
Chaque module suit le pattern MVC :
- **models.py** : Modèles de données (SQLAlchemy pour PostgreSQL)
- **schemas.py** : Schémas Pydantic pour validation
- **services.py** : Logique métier
- **routes.py** : Endpoints FastAPI

### Ajout d'un nouveau module
1. Créer le dossier dans `backend/app/modules/`
2. Implémenter les 4 fichiers (models, schemas, services, routes)
3. Ajouter le router dans `main.py`
4. Créer les composants frontend correspondants

## 🚀 Déploiement

### Docker
Le projet inclut un `docker-compose.yml` pour les bases de données. Pour un déploiement complet :

1. Créer des Dockerfiles pour backend et frontend
2. Configurer les variables d'environnement de production
3. Utiliser un reverse proxy (nginx)
4. Configurer HTTPS et la sécurité

### Variables de production
- Modifier `SECRET_KEY` avec une clé sécurisée
- Configurer les URLs de bases de données
- Ajouter les clés API des services IA
- Configurer CORS pour le domaine de production

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature
3. Commiter les modifications
4. Pousser vers la branche
5. Ouvrir une Pull Request

## 📝 License

Ce projet est sous licence MIT. Voir le fichier LICENSE pour plus de détails.

## 🆘 Support

Pour toute question ou problème :
1. Consultez la documentation API : http://localhost:8000/docs
2. Vérifiez les logs des containers Docker
3. Ouvrez une issue sur le repository

---

**Développé avec ❤️ par l'équipe BigApps**