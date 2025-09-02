#!/usr/bin/env python3
"""
Script de test pour PostgreSQL
Vérifie la connexion et l'état des tables
"""

import asyncio
import sys
import os

# Ajouter le répertoire backend au PATH
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

from backend.app.core.config import settings
from sqlalchemy import create_engine, text
from sqlalchemy.exc import OperationalError


def test_postgres_connection():
    """Tester la connexion PostgreSQL"""
    print("🔍 Test de connexion PostgreSQL...")
    print(f"URL: {settings.postgres_url.replace('password', '***')}")
    
    try:
        engine = create_engine(settings.postgres_url)
        with engine.connect() as conn:
            result = conn.execute(text("SELECT version()"))
            version = result.fetchone()[0]
            print(f"✅ Connexion réussie !")
            print(f"   Version: {version[:50]}...")
            return True
            
    except OperationalError as e:
        print(f"❌ Erreur de connexion: {e}")
        return False
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False


def test_database_exists():
    """Tester si la base de données existe"""
    print("\n🔍 Test de l'existence de la base de données...")
    
    try:
        postgres_url_default = settings.postgres_url.rsplit('/', 1)[0] + '/postgres'
        engine = create_engine(postgres_url_default)
        
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1 FROM pg_database WHERE datname = 'bigapps_agentic'"))
            if result.fetchone():
                print("✅ Base de données 'bigapps_agentic' existe")
                return True
            else:
                print("❌ Base de données 'bigapps_agentic' n'existe pas")
                return False
                
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False


def test_tables_exist():
    """Tester si les tables existent"""
    print("\n🔍 Test des tables...")
    
    try:
        engine = create_engine(settings.postgres_url)
        with engine.connect() as conn:
            result = conn.execute(text("""
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public'
                ORDER BY table_name
            """))
            
            tables = [row[0] for row in result.fetchall()]
            
            if tables:
                print(f"✅ {len(tables)} table(s) trouvée(s):")
                for table in tables:
                    print(f"   - {table}")
                return True
            else:
                print("❌ Aucune table trouvée")
                return False
                
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False


def test_users_table():
    """Tester la table users spécifiquement"""
    print("\n🔍 Test de la table 'users'...")
    
    try:
        engine = create_engine(settings.postgres_url)
        with engine.connect() as conn:
            # Vérifier la structure de la table
            result = conn.execute(text("""
                SELECT column_name, data_type, is_nullable 
                FROM information_schema.columns 
                WHERE table_name = 'users' 
                ORDER BY ordinal_position
            """))
            
            columns = result.fetchall()
            
            if columns:
                print("✅ Table 'users' trouvée avec colonnes:")
                for col in columns:
                    nullable = "NULL" if col[2] == "YES" else "NOT NULL"
                    print(f"   - {col[0]}: {col[1]} ({nullable})")
                
                # Compter les utilisateurs
                result = conn.execute(text("SELECT COUNT(*) FROM users"))
                count = result.fetchone()[0]
                print(f"✅ {count} utilisateur(s) dans la table")
                
                return True
            else:
                print("❌ Table 'users' non trouvée")
                return False
                
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False


async def main():
    print("=" * 60)
    print("          Test PostgreSQL - BigApps Agentic")
    print("=" * 60)
    
    tests = [
        test_postgres_connection,
        test_database_exists,
        test_tables_exist,
        test_users_table
    ]
    
    results = []
    for test in tests:
        results.append(test())
    
    print("\n" + "=" * 60)
    print("RÉSUMÉ DES TESTS")
    print("=" * 60)
    
    passed = sum(results)
    total = len(results)
    
    if passed == total:
        print(f"✅ Tous les tests passent ({passed}/{total})")
        print("PostgreSQL est correctement configuré !")
    else:
        print(f"❌ {total - passed} test(s) échoué(s) ({passed}/{total})")
        print("\nActions recommandées:")
        if not results[0]:
            print("1. Vérifier que PostgreSQL est démarré")
            print("2. Vérifier les paramètres de connexion dans .env")
        if not results[1]:
            print("3. Exécuter: python backend/init_database.py")
        if not results[2] or not results[3]:
            print("4. Exécuter les migrations Alembic")
    
    print("=" * 60)
    
    return passed == total


if __name__ == "__main__":
    success = asyncio.run(main())
    sys.exit(0 if success else 1)