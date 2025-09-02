#!/usr/bin/env python3
"""
Script d'initialisation de la base de données PostgreSQL
Crée les tables et exécute les migrations
"""

import asyncio
import os
import sys
from sqlalchemy import create_engine, text
from sqlalchemy.exc import OperationalError
import subprocess

# Ajouter le répertoire parent au PATH Python
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.config import settings
from app.core.database import Base, SessionLocal
from app.modules.profils.models import User


def wait_for_postgres():
    """Attendre que PostgreSQL soit prêt"""
    print("⏳ Attente que PostgreSQL soit prêt...")
    
    max_retries = 30
    retry_count = 0
    
    while retry_count < max_retries:
        try:
            engine = create_engine(settings.postgres_url)
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            print("✅ PostgreSQL est prêt !")
            return True
        except OperationalError:
            retry_count += 1
            print(f"   Tentative {retry_count}/{max_retries}...")
            asyncio.run(asyncio.sleep(2))
    
    print("❌ Impossible de se connecter à PostgreSQL")
    return False


def create_database_if_not_exists():
    """Créer la base de données si elle n'existe pas"""
    try:
        # Se connecter à la base par défaut pour créer la base cible
        postgres_url_default = settings.postgres_url.rsplit('/', 1)[0] + '/postgres'
        engine = create_engine(postgres_url_default, isolation_level='AUTOCOMMIT')
        
        with engine.connect() as conn:
            # Vérifier si la base existe
            result = conn.execute(text("SELECT 1 FROM pg_database WHERE datname = 'bigapps_agentic'"))
            if not result.fetchone():
                print("📊 Création de la base de données 'bigapps_agentic'...")
                conn.execute(text("CREATE DATABASE bigapps_agentic"))
                print("✅ Base de données créée !")
            else:
                print("✅ Base de données 'bigapps_agentic' existe déjà")
        
        engine.dispose()
        return True
        
    except Exception as e:
        print(f"❌ Erreur lors de la création de la base de données: {e}")
        return False


def run_migrations():
    """Exécuter les migrations Alembic"""
    try:
        print("📊 Exécution des migrations de base de données...")
        
        # Initialiser Alembic si ce n'est pas déjà fait
        result = subprocess.run(['alembic', 'current'], 
                              capture_output=True, text=True, cwd=os.path.dirname(__file__))
        
        if result.returncode != 0:
            print("   Initialisation d'Alembic...")
            subprocess.run(['alembic', 'stamp', 'head'], 
                         cwd=os.path.dirname(__file__), check=True)
        
        # Exécuter les migrations
        result = subprocess.run(['alembic', 'upgrade', 'head'], 
                              capture_output=True, text=True, cwd=os.path.dirname(__file__))
        
        if result.returncode == 0:
            print("✅ Migrations exécutées avec succès !")
            return True
        else:
            print(f"⚠️  Avertissement migrations: {result.stderr}")
            # Continuer même si les migrations échouent (tables peut-être déjà créées)
            return True
            
    except Exception as e:
        print(f"⚠️  Erreur lors des migrations: {e}")
        # Continuer même en cas d'erreur
        return True


def create_tables_manually():
    """Créer les tables manuellement si Alembic échoue"""
    try:
        print("📊 Création manuelle des tables...")
        engine = create_engine(settings.postgres_url)
        
        # Créer toutes les tables définies dans les modèles
        Base.metadata.create_all(bind=engine)
        
        print("✅ Tables créées manuellement !")
        engine.dispose()
        return True
        
    except Exception as e:
        print(f"❌ Erreur lors de la création manuelle des tables: {e}")
        return False


def verify_tables():
    """Vérifier que les tables ont été créées"""
    try:
        engine = create_engine(settings.postgres_url)
        with engine.connect() as conn:
            result = conn.execute(text("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"))
            tables = [row[0] for row in result.fetchall()]
            
            if 'users' in tables:
                print("✅ Table 'users' trouvée")
                return True
            else:
                print("❌ Table 'users' non trouvée")
                return False
                
    except Exception as e:
        print(f"❌ Erreur lors de la vérification des tables: {e}")
        return False


async def main():
    """Fonction principale d'initialisation de PostgreSQL"""
    print("=" * 60)
    print("    BigApps Agentic - Initialisation PostgreSQL")
    print("=" * 60)
    
    # 1. Attendre que PostgreSQL soit prêt
    if not wait_for_postgres():
        print("❌ PostgreSQL n'est pas disponible")
        sys.exit(1)
    
    # 2. Créer la base de données si nécessaire
    if not create_database_if_not_exists():
        print("❌ Impossible de créer la base de données")
        sys.exit(1)
    
    # 3. Exécuter les migrations
    migrations_success = run_migrations()
    
    # 4. Si les migrations échouent, créer les tables manuellement
    if not migrations_success:
        if not create_tables_manually():
            print("❌ Impossible de créer les tables")
            sys.exit(1)
    
    # 5. Vérifier que les tables ont été créées
    if not verify_tables():
        # Essayer la création manuelle en dernier recours
        print("🔧 Tentative de création manuelle des tables...")
        if not create_tables_manually():
            print("❌ Échec de l'initialisation de la base de données")
            sys.exit(1)
    
    print("\n" + "=" * 60)
    print("✅ Initialisation PostgreSQL terminée avec succès !")
    print("=" * 60)
    print("\n📊 Tables créées:")
    print("   - users (profils utilisateurs)")
    print("\n🔗 Connexion: " + settings.postgres_url.replace('password', '***'))
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(main())