from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from datetime import datetime, timedelta
from app.modules.profils.models import User
from app.modules.profils.schemas import UserCreate, UserUpdate
from app.core.security import get_password_hash, verify_password, create_access_token
from app.shared.exceptions import NotFoundError, ConflictError, ValidationError


class UserService:
    def __init__(self, db: Session):
        self.db = db

    def get_user_by_email(self, email: str) -> User:
        user = self.db.query(User).filter(User.email == email).first()
        if not user:
            raise NotFoundError("Utilisateur non trouvé")
        return user

    def get_user_by_id(self, user_id: int) -> User:
        user = self.db.query(User).filter(User.id == user_id).first()
        if not user:
            raise NotFoundError("Utilisateur non trouvé")
        return user

    def create_user(self, user_data: UserCreate) -> User:
        if user_data.password != user_data.confirm_password:
            raise ValidationError("Les mots de passe ne correspondent pas")
        
        try:
            db_user = User(
                email=user_data.email,
                hashed_password=get_password_hash(user_data.password),
                nom_complet=user_data.nom_complet,
                role=user_data.role
            )
            self.db.add(db_user)
            self.db.commit()
            self.db.refresh(db_user)
            return db_user
        except IntegrityError:
            self.db.rollback()
            raise ConflictError("Un utilisateur avec cet email existe déjà")

    def authenticate_user(self, email: str, password: str) -> User:
        user = self.db.query(User).filter(User.email == email).first()
        if not user or not verify_password(password, user.hashed_password):
            return None
        
        # Update last login
        user.derniere_connexion = datetime.utcnow()
        self.db.commit()
        return user

    def create_access_token_for_user(self, user: User) -> str:
        token_data = {
            "sub": str(user.id),
            "email": user.email,
            "role": user.role
        }
        return create_access_token(token_data)

    def get_all_users(self, skip: int = 0, limit: int = 100):
        return self.db.query(User).offset(skip).limit(limit).all()

    def update_user(self, user_id: int, user_data: UserUpdate) -> User:
        user = self.get_user_by_id(user_id)
        
        for field, value in user_data.dict(exclude_unset=True).items():
            setattr(user, field, value)
        
        self.db.commit()
        self.db.refresh(user)
        return user

    def delete_user(self, user_id: int):
        user = self.get_user_by_id(user_id)
        self.db.delete(user)
        self.db.commit()
        return True

    def change_password(self, user_id: int, current_password: str, new_password: str) -> User:
        user = self.get_user_by_id(user_id)
        
        # Verify current password
        if not verify_password(current_password, user.hashed_password):
            raise ValidationError("Mot de passe actuel incorrect")
        
        # Update password
        user.hashed_password = get_password_hash(new_password)
        self.db.commit()
        self.db.refresh(user)
        return user