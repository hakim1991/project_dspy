from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class UserBase(BaseModel):
    email: EmailStr
    nom_complet: Optional[str] = None
    role: str = "utilisateur"


class UserCreate(UserBase):
    password: str
    confirm_password: str


class UserUpdate(BaseModel):
    nom_complet: Optional[str] = None
    role: Optional[str] = None


class UserResponse(UserBase):
    id: int
    is_active: bool
    date_creation: datetime
    derniere_connexion: Optional[datetime] = None

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class PasswordReset(BaseModel):
    email: EmailStr


class PasswordChange(BaseModel):
    current_password: str
    new_password: str
    confirm_password: str