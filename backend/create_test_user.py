#!/usr/bin/env python3

"""
Script pour créer un utilisateur de test
"""

import asyncio
import sys
import os

# Ajouter le répertoire parent au path Python
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from app.core.database import get_db
from app.modules.profils.services import UserService
from app.modules.profils.schemas import UserCreate

async def create_test_user():
    """Créer un utilisateur de test"""
    
    # Obtenir la session de base de données
    db_gen = get_db()
    db: Session = next(db_gen)
    
    try:
        user_service = UserService(db)
        
        # Vérifier si l'utilisateur test existe déjà
        try:
            existing_user = user_service.get_user_by_email("test@example.com")
            print(f"✅ L'utilisateur test existe déjà: {existing_user.email}")
            print(f"   ID: {existing_user.id}")
            print(f"   Rôle: {existing_user.role}")
            print(f"   Mot de passe: test123")
            return
        except:
            pass  # L'utilisateur n'existe pas, on va le créer
        
        # Créer l'utilisateur de test
        test_user_data = UserCreate(
            email="test@example.com",
            password="test123",
            confirm_password="test123",
            nom_complet="Utilisateur Test",
            role="utilisateur"
        )
        
        print("🔨 Création de l'utilisateur de test...")
        user = user_service.create_user(test_user_data)
        
        print("✅ Utilisateur de test créé avec succès!")
        print(f"   Email: {user.email}")
        print(f"   ID: {user.id}")
        print(f"   Rôle: {user.role}")
        print(f"   Mot de passe: test123")
        
        # Créer aussi un admin
        try:
            admin_user_data = UserCreate(
                email="admin@example.com",
                password="admin123",
                confirm_password="admin123",
                nom_complet="Administrateur Test",
                role="administrateur"
            )
            
            admin_user = user_service.create_user(admin_user_data)
            print("✅ Administrateur de test créé avec succès!")
            print(f"   Email: {admin_user.email}")
            print(f"   ID: {admin_user.id}")
            print(f"   Rôle: {admin_user.role}")
            print(f"   Mot de passe: admin123")
            
        except Exception as e:
            print(f"ℹ️  Administrateur déjà existant ou erreur: {e}")
        
    except Exception as e:
        print(f"❌ Erreur lors de la création: {e}")
        
    finally:
        db.close()

if __name__ == "__main__":
    asyncio.run(create_test_user())