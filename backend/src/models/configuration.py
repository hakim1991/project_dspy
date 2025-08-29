"""
Modèles pour la configuration système
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field
from enum import Enum


class ThemeMode(str, Enum):
    """Modes de thème disponibles"""
    LIGHT = "light"
    DARK = "dark"


class Language(str, Enum):
    """Langues disponibles"""
    FRENCH = "fr"
    ENGLISH = "en"


class ConfigurationCreate(BaseModel):
    """Modèle de création de configuration"""
    api_model: str = Field(..., description="Modèle IA utilisé")
    api_key: str = Field(..., description="Clé API pour le modèle IA")
    theme: ThemeMode = Field(ThemeMode.LIGHT, description="Thème de l'interface")
    language: Language = Field(Language.FRENCH, description="Langue de l'interface")
    timezone: str = Field("Europe/Paris", description="Fuseau horaire")


class ConfigurationUpdate(BaseModel):
    """Modèle de mise à jour de configuration"""
    api_model: Optional[str] = Field(None, description="Modèle IA utilisé")
    api_key: Optional[str] = Field(None, description="Clé API pour le modèle IA")
    theme: Optional[ThemeMode] = Field(None, description="Thème de l'interface")
    language: Optional[Language] = Field(None, description="Langue de l'interface")
    timezone: Optional[str] = Field(None, description="Fuseau horaire")


class Configuration(BaseModel):
    """Modèle complet de configuration"""
    id: str = Field(..., description="Identifiant de la configuration")
    api_model: str = Field(..., description="Modèle IA utilisé")
    api_key: str = Field(..., description="Clé API pour le modèle IA (chiffrée)")
    theme: ThemeMode = Field(..., description="Thème de l'interface")
    language: Language = Field(..., description="Langue de l'interface")
    timezone: str = Field(..., description="Fuseau horaire")
    created_at: datetime = Field(..., description="Date de création")
    updated_at: datetime = Field(..., description="Date de dernière mise à jour")

    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }


class ConfigurationResponse(BaseModel):
    """Réponse de configuration (sans la clé API en clair)"""
    id: str
    api_model: str
    api_key_set: bool = Field(..., description="Indique si une clé API est configurée")
    theme: ThemeMode
    language: Language
    timezone: str
    created_at: datetime
    updated_at: datetime

    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }