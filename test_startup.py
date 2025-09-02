#!/usr/bin/env python3
"""
Script de test pour vérifier le démarrage du projet
"""

import sys
import importlib.util

def test_imports():
    """Test que tous les modules peuvent être importés"""
    modules_to_test = [
        'fastapi',
        'uvicorn',
        'pydantic',
        'sqlalchemy',
        'couchdb',
        'qdrant_client',
        'pymongo',
        'jose',
        'passlib',
        'apscheduler',
        'croniter',
        'requests'
    ]
    
    failed_imports = []
    
    for module in modules_to_test:
        try:
            __import__(module)
            print(f"✅ {module}")
        except ImportError as e:
            print(f"❌ {module}: {e}")
            failed_imports.append(module)
    
    if failed_imports:
        print(f"\n❌ Modules manquants: {', '.join(failed_imports)}")
        print("Installez-les avec: pip install -r backend/requirements.txt")
        return False
    else:
        print("\n✅ Tous les modules sont disponibles !")
        return True

def test_app_structure():
    """Test que la structure de l'application est correcte"""
    import os
    
    required_files = [
        'backend/app/main.py',
        'backend/app/core/config.py',
        'backend/app/core/database.py',
        'backend/app/core/security.py',
        'backend/app/modules/profils/routes.py',
        'backend/app/modules/agent_operationnel/routes.py',
        'backend/app/modules/point_terminaison/routes.py',
        'backend/run.py'
    ]
    
    missing_files = []
    
    for file_path in required_files:
        if os.path.exists(file_path):
            print(f"✅ {file_path}")
        else:
            print(f"❌ {file_path}")
            missing_files.append(file_path)
    
    if missing_files:
        print(f"\n❌ Fichiers manquants: {len(missing_files)}")
        return False
    else:
        print("\n✅ Structure de l'application correcte !")
        return True

def test_config():
    """Test la configuration"""
    import os
    
    env_file = 'backend/.env'
    if os.path.exists(env_file):
        print(f"✅ Fichier de configuration trouvé: {env_file}")
        return True
    else:
        print(f"❌ Fichier de configuration manquant: {env_file}")
        print("Copiez backend/.env.example vers backend/.env")
        return False

if __name__ == "__main__":
    print("🔍 Test de démarrage de BigApps Agentic Platform")
    print("=" * 50)
    
    print("\n📦 Test des dépendances Python:")
    imports_ok = test_imports()
    
    print("\n📁 Test de la structure de l'application:")
    structure_ok = test_app_structure()
    
    print("\n⚙️ Test de la configuration:")
    config_ok = test_config()
    
    print("\n" + "=" * 50)
    if imports_ok and structure_ok and config_ok:
        print("✅ Tous les tests passent ! Le projet est prêt à démarrer.")
        print("\nPour démarrer:")
        print("1. docker-compose up -d")
        print("2. cd backend && python run.py")
        print("3. cd frontend && npm run dev")
        sys.exit(0)
    else:
        print("❌ Certains tests ont échoué. Vérifiez les erreurs ci-dessus.")
        sys.exit(1)