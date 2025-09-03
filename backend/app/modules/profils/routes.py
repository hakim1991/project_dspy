from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import logging
from app.core.database import get_db
from app.core.security import get_current_user
from app.shared.dependencies import get_current_admin_user
from app.modules.profils.schemas import (
    UserCreate, UserResponse, UserUpdate, Token, LoginRequest, PasswordReset, PasswordChange
)
from app.modules.profils.services import UserService

# Configure logger
logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/register", response_model=UserResponse)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    logger.info(f"📝 Tentative d'inscription pour l'email: {user_data.email}")
    
    try:
        user_service = UserService(db)
        logger.info("✅ Service utilisateur créé pour l'inscription")
        
        user = user_service.create_user(user_data)
        logger.info(f"✅ Utilisateur créé avec succès: {user.email} (ID: {user.id})")
        
        return user
    except Exception as e:
        logger.error(f"❌ Erreur lors de l'inscription: {str(e)}")
        raise


@router.post("/login", response_model=Token)
async def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    logger.info(f"🔐 Tentative de connexion pour l'email: {login_data.email}")
    
    try:
        user_service = UserService(db)
        logger.info("✅ Service utilisateur créé avec succès")
        
        # Vérifier si l'utilisateur existe
        try:
            existing_user = user_service.get_user_by_email(login_data.email)
            logger.info(f"✅ Utilisateur trouvé: ID={existing_user.id}, Email={existing_user.email}, Role={existing_user.role}")
        except Exception as e:
            logger.error(f"❌ Utilisateur non trouvé pour l'email {login_data.email}: {str(e)}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Email ou mot de passe incorrect"
            )
        
        # Authentifier l'utilisateur
        logger.info("🔑 Tentative d'authentification...")
        user = user_service.authenticate_user(login_data.email, login_data.password)
        
        if not user:
            logger.error(f"❌ Échec de l'authentification pour {login_data.email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Email ou mot de passe incorrect"
            )
        
        logger.info(f"✅ Authentification réussie pour {user.email}")
        
        # Créer le token
        logger.info("🎫 Génération du token d'accès...")
        access_token = user_service.create_access_token_for_user(user)
        logger.info("✅ Token généré avec succès")
        
        logger.info(f"🎉 Connexion réussie pour {user.email}")
        return {"access_token": access_token, "token_type": "bearer"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"💥 Erreur inattendue lors de la connexion: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur interne du serveur"
        )


@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    logger.info(f"👤 Récupération du profil pour l'utilisateur: {current_user}")
    
    try:
        user_service = UserService(db)
        user_id = int(current_user["user_id"]) if "user_id" in current_user else int(current_user["sub"])
        logger.info(f"🔍 Recherche de l'utilisateur avec l'ID: {user_id}")
        
        user = user_service.get_user_by_id(user_id)
        logger.info(f"✅ Profil trouvé pour: {user.email}")
        
        return user
    except Exception as e:
        logger.error(f"❌ Erreur lors de la récupération du profil: {str(e)}")
        raise


@router.put("/me", response_model=UserResponse)
async def update_current_user_profile(
    user_data: UserUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_service = UserService(db)
    user = user_service.update_user(int(current_user["user_id"]), user_data)
    return user


@router.get("/", response_model=List[UserResponse])
async def get_all_users(
    skip: int = 0,
    limit: int = 100,
    current_user: dict = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    user_service = UserService(db)
    users = user_service.get_all_users(skip=skip, limit=limit)
    return users


@router.post("/", response_model=UserResponse)
async def create_user(
    user_data: UserCreate,
    current_user: dict = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    user_service = UserService(db)
    user = user_service.create_user(user_data)
    return user


@router.put("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: int,
    user_data: UserUpdate,
    current_user: dict = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    user_service = UserService(db)
    user = user_service.update_user(user_id, user_data)
    return user


@router.delete("/{user_id}")
async def delete_user(
    user_id: int,
    current_user: dict = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    user_service = UserService(db)
    user_service.delete_user(user_id)
    return {"message": "Utilisateur supprimé avec succès"}


@router.post("/password-reset")
async def request_password_reset(reset_data: PasswordReset):
    # TODO: Implement password reset logic
    return {"message": "Email de réinitialisation envoyé"}


@router.put("/password")
async def change_password(
    password_data: PasswordChange,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_service = UserService(db)
    user = user_service.change_password(
        int(current_user["user_id"]),
        password_data.current_password,
        password_data.new_password
    )
    return {"message": "Mot de passe modifié avec succès"}