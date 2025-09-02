#!/usr/bin/env python3
"""
Script de test pour toutes les bases de données
Vérifie PostgreSQL, CouchDB, Qdrant et MongoDB
"""

import asyncio
import sys
import os

# Ajouter le répertoire backend au PATH
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

from backend.app.core.config import settings
from sqlalchemy import create_engine, text
from sqlalchemy.exc import OperationalError
import requests
import pymongo
from qdrant_client import QdrantClient
import couchdb


def test_postgresql():
    """Test PostgreSQL"""
    print("🔍 Test PostgreSQL...")
    try:
        engine = create_engine(settings.postgres_url)
        with engine.connect() as conn:
            result = conn.execute(text("SELECT version()"))
            version = result.fetchone()[0]
            print(f"✅ PostgreSQL OK - {version[:50]}...")
            
            # Test table users
            try:
                result = conn.execute(text("SELECT COUNT(*) FROM users"))
                count = result.fetchone()[0]
                print(f"   → {count} utilisateur(s) en base")
            except:
                print("   → Table users non trouvée")
                
            return True
    except Exception as e:
        print(f"❌ PostgreSQL ERREUR: {e}")
        return False


def test_couchdb():
    """Test CouchDB"""
    print("\n🔍 Test CouchDB...")
    try:
        server = couchdb.Server(settings.couchdb_url)
        info = server.version()
        print(f"✅ CouchDB OK - Version {info}")
        
        # Test base de données
        try:
            if settings.couchdb_db_name in server:
                db = server[settings.couchdb_db_name]
                print(f"   → Base '{settings.couchdb_db_name}' existe ({len(db)} documents)")
            else:
                print(f"   → Base '{settings.couchdb_db_name}' n'existe pas encore")
        except Exception as e:
            print(f"   → Erreur accès base: {e}")
            
        return True
    except Exception as e:
        print(f"❌ CouchDB ERREUR: {e}")
        return False


def test_qdrant():
    """Test Qdrant"""
    print("\n🔍 Test Qdrant...")
    try:
        client = QdrantClient(url=settings.qdrant_url)
        collections = client.get_collections()
        print(f"✅ Qdrant OK - {len(collections.collections)} collection(s)")
        
        # Test collection spécifique
        collection_name = settings.qdrant_collection_name
        try:
            collection_info = client.get_collection(collection_name)
            print(f"   → Collection '{collection_name}' existe")
        except:
            print(f"   → Collection '{collection_name}' n'existe pas encore")
            
        return True
    except Exception as e:
        print(f"❌ Qdrant ERREUR: {e}")
        return False


def test_mongodb():
    """Test MongoDB"""
    print("\n🔍 Test MongoDB...")
    try:
        client = pymongo.MongoClient(settings.mongodb_url, serverSelectionTimeoutMS=5000)
        server_info = client.server_info()
        print(f"✅ MongoDB OK - Version {server_info.get('version', 'inconnue')}")
        
        # Test base de données avec authentification
        try:
            # Extraire le nom de la base de données depuis l'URL
            if '/' in settings.mongodb_url:
                db_name = settings.mongodb_url.split('/')[-1].split('?')[0]  # Enlever les paramètres d'URL
                if db_name and db_name != '27017':  # Éviter le port comme nom de DB
                    db = client[db_name]
                    collections = db.list_collection_names()
                    print(f"   → Base '{db_name}': {len(collections)} collection(s)")
                else:
                    # Utiliser la base par défaut
                    db = client.get_database()
                    collections = db.list_collection_names()
                    print(f"   → Base par défaut: {len(collections)} collection(s)")
            else:
                # Lister toutes les bases de données si pas de base spécifiée
                db_names = client.list_database_names()
                print(f"   → {len(db_names)} base(s) de données disponible(s)")
                
        except Exception as db_error:
            print(f"   → Erreur accès base: {db_error}")
        
        return True
    except Exception as e:
        print(f"❌ MongoDB ERREUR: {e}")
        return False


def test_web_interfaces():
    """Test des interfaces web"""
    print("\n🔍 Test des interfaces web...")
    
    interfaces = [
        ("CouchDB", "http://localhost:5984/_utils", "Interface CouchDB"),
        ("Qdrant", "http://localhost:6333", "API Qdrant"),
        ("Mongo Express", "http://localhost:8081", "Interface MongoDB")
    ]
    
    results = []
    for name, url, desc in interfaces:
        try:
            response = requests.get(url, timeout=5)
            if response.status_code < 400:
                print(f"✅ {name} ({desc}) - {url}")
                results.append(True)
            else:
                print(f"❌ {name} - Code {response.status_code}")
                results.append(False)
        except Exception as e:
            print(f"❌ {name} - Non accessible ({url})")
            results.append(False)
    
    return any(results)


async def main():
    """Test principal"""
    print("=" * 70)
    print("         Test Complet des Bases de Données - BigApps Agentic")
    print("=" * 70)
    
    tests = [
        ("PostgreSQL", test_postgresql),
        ("CouchDB", test_couchdb),
        ("Qdrant", test_qdrant),
        ("MongoDB", test_mongodb),
        ("Interfaces Web", test_web_interfaces)
    ]
    
    results = []
    for name, test_func in tests:
        results.append(test_func())
    
    print("\n" + "=" * 70)
    print("RÉSUMÉ DES TESTS")
    print("=" * 70)
    
    passed = sum(results)
    total = len(results)
    
    print(f"PostgreSQL: {'✅' if results[0] else '❌'}")
    print(f"CouchDB:    {'✅' if results[1] else '❌'}")
    print(f"Qdrant:     {'✅' if results[2] else '❌'}")
    print(f"MongoDB:    {'✅' if results[3] else '❌'}")
    print(f"Interfaces: {'✅' if results[4] else '❌'}")
    
    print(f"\nRésultat: {passed}/{total} services OK")
    
    if passed == total:
        print("\n🎉 Toutes les bases de données sont opérationnelles !")
    elif passed >= 1:
        print(f"\n⚠️  {total - passed} service(s) non disponible(s)")
        print("L'application peut fonctionner partiellement")
    else:
        print("\n❌ Aucun service de base de données disponible")
        print("Vérifiez que Docker Compose est démarré")
    
    print("\n💡 Pour démarrer les services:")
    print("   docker-compose up -d")
    print("\n📚 Interfaces disponibles:")
    print("   CouchDB:      http://localhost:5984/_utils")
    print("   Qdrant:       http://localhost:6333")
    print("   Mongo Express: http://localhost:8081")
    print("=" * 70)
    
    return passed >= 1


if __name__ == "__main__":
    success = asyncio.run(main())
    sys.exit(0 if success else 1)