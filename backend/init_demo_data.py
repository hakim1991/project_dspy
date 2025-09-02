#!/usr/bin/env python3
"""
Script d'initialisation des données de démonstration
Crée les comptes administrateur et utilisateur de test
"""

import asyncio
import os
import sys
import subprocess
from datetime import datetime

# Ajouter le répertoire parent au PATH Python
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, init_databases
from app.modules.profils.models import User
from app.modules.profils.services import UserService
from app.modules.profils.schemas import UserCreate
from app.core.config import settings


async def create_demo_accounts():
    """Créer les comptes de démonstration"""
    print("🚀 Initialisation des comptes de démonstration...")
    
    # Initialiser les bases de données
    await init_databases()
    
    # Créer une session de base de données
    db = SessionLocal()
    user_service = UserService(db)
    
    try:
        # Vérifier si les comptes existent déjà
        try:
            admin_user = user_service.get_user_by_email("admin@bigapps.com")
            print("✅ Compte administrateur existe déjà")
        except:
            # Créer le compte administrateur
            admin_data = UserCreate(
                email="admin@bigapps.com",
                password="admin123",
                confirm_password="admin123",
                nom_complet="Administrateur BigApps",
                role="administrateur"
            )
            
            admin_user = user_service.create_user(admin_data)
            print("✅ Compte administrateur créé: admin@bigapps.com / admin123")
        
        # Vérifier si le compte utilisateur existe
        try:
            regular_user = user_service.get_user_by_email("user@bigapps.com")
            print("✅ Compte utilisateur existe déjà")
        except:
            # Créer le compte utilisateur
            user_data = UserCreate(
                email="user@bigapps.com",
                password="user123",
                confirm_password="user123",
                nom_complet="Utilisateur Test",
                role="utilisateur"
            )
            
            regular_user = user_service.create_user(user_data)
            print("✅ Compte utilisateur créé: user@bigapps.com / user123")
    
    except Exception as e:
        print(f"❌ Erreur lors de la création des comptes: {e}")
        return False
    
    finally:
        db.close()
    
    return True


async def create_demo_data():
    """Créer des données de démonstration pour les modules"""
    print("\n📊 Création des données de démonstration...")
    
    # Données de démonstration pour les agents opérationnels
    demo_agent_op = {
        "_id": "demo-agent-op-1",
        "type": "agent_operationnel",
        "nom": "Assistant Documentaire",
        "description": "Agent spécialisé dans l'analyse et la génération de documentation technique",
        "etat": "Publié",
        "statut": "En attente",
        "date_execution": None,
        "createur": "1",  # ID de l'admin
        "derniere_modification_par": "1",
        "membres": ["1", "2"],  # Admin et user
        "date_creation": datetime.utcnow().isoformat(),
        "date_derniere_modification": datetime.utcnow().isoformat()
    }
    
    # Données pour les connaissances
    demo_knowledge = {
        "id": "demo-knowledge-1",
        "nom": "Guide d'utilisation BigApps",
        "type": "Texte",
        "contenu": "BigApps Agentic Platform est une plateforme d'agents IA...",
        "description": "Documentation complète de la plateforme",
        "createur": "1",
        "derniere_modification_par": "1",
        "membres": ["1", "2"],
        "date_creation": datetime.utcnow().isoformat(),
        "date_derniere_modification": datetime.utcnow().isoformat()
    }
    
    print("✅ Données de démonstration préparées")
    print("   (Seront créées lors de la première utilisation)")
    
    return True


def update_mongodb_url():
    """Mettre à jour l'URL MongoDB pour inclure l'authentification"""
    env_file = ".env"
    
    if os.path.exists(env_file):
        with open(env_file, 'r') as f:
            content = f.read()
        
        # Remplacer l'URL MongoDB si elle n'a pas d'authentification
        old_patterns = [
            "MONGODB_URL=mongodb://localhost:27017/bigapps_agentic",
            "MONGODB_URL=mongodb://localhost:27017"
        ]
        
        updated = False
        for pattern in old_patterns:
            if pattern in content and "admin:password" not in content:
                content = content.replace(
                    pattern,
                    "MONGODB_URL=mongodb://admin:password@localhost:27017/bigapps_agentic"
                )
                updated = True
                break
        
        if updated:
            with open(env_file, 'w') as f:
                f.write(content)
            print("✅ URL MongoDB mise à jour avec authentification")
        else:
            print("✅ URL MongoDB déjà configurée avec authentification")
    
    return True


async def main():
    """Fonction principale d'initialisation"""
    print("=" * 60)
    print("    BigApps Agentic Platform - Initialisation")
    print("=" * 60)
    
    # Mettre à jour la configuration MongoDB
    update_mongodb_url()
    
    # Attendre un peu pour que les services soient prêts
    print("\n⏳ Attente que les services soient prêts (10s)...")
    await asyncio.sleep(10)
    
    # Initialiser PostgreSQL en premier
    print("\n📊 Initialisation de PostgreSQL...")
    try:
        result = subprocess.run([sys.executable, "init_database.py"], 
                              capture_output=True, text=True, cwd=os.path.dirname(__file__))
        
        if result.returncode == 0:
            print("✅ PostgreSQL initialisé avec succès")
        else:
            print(f"⚠️  Avertissement PostgreSQL: {result.stderr}")
            
    except Exception as e:
        print(f"⚠️  Erreur lors de l'initialisation PostgreSQL: {e}")
    
    # Créer les comptes de démonstration
    success = await create_demo_accounts()
    
    if success:
        # Créer les données de démonstration
        await create_demo_data()
        
        print("\n" + "=" * 60)
        print("✅ Initialisation terminée avec succès !")
        print("=" * 60)
        print("\n👤 Comptes créés:")
        print("   Administrateur: admin@bigapps.com / admin123")
        print("   Utilisateur:    user@bigapps.com / user123")
        print("\n🌐 Accédez à l'application:")
        print("   Frontend: http://localhost:3000")
        print("   API:      http://localhost:8000/docs")
        print("=" * 60)
    else:
        print("\n❌ Erreur lors de l'initialisation")
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())