"""
Repository pour la gestion des configurations
"""
import os
import hashlib
from datetime import datetime
from typing import Optional
from motor.motor_asyncio import AsyncIOMotorDatabase
from cryptography.fernet import Fernet
from ..models.configuration import Configuration, ConfigurationCreate, ConfigurationUpdate


class ConfigurationRepository:
    """Repository pour les configurations système"""
    
    def __init__(self, database: AsyncIOMotorDatabase):
        self.db = database
        self.collection = database.configurations
        self._encryption_key = self._get_or_create_encryption_key()
        self._cipher_suite = Fernet(self._encryption_key)
    
    def _get_or_create_encryption_key(self) -> bytes:
        """Récupère ou crée une clé de chiffrement pour les données sensibles"""
        key_file = "encryption.key"
        
        if os.path.exists(key_file):
            with open(key_file, "rb") as f:
                return f.read()
        else:
            key = Fernet.generate_key()
            with open(key_file, "wb") as f:
                f.write(key)
            return key
    
    def _encrypt_api_key(self, api_key: str) -> str:
        """Chiffre une clé API"""
        if not api_key:
            return ""
        return self._cipher_suite.encrypt(api_key.encode()).decode()
    
    def _decrypt_api_key(self, encrypted_api_key: str) -> str:
        """Déchiffre une clé API"""
        if not encrypted_api_key:
            return ""
        try:
            return self._cipher_suite.decrypt(encrypted_api_key.encode()).decode()
        except:
            return ""  # En cas d'erreur de déchiffrement
    
    async def get_configuration(self, user_id: str = "default") -> Optional[Configuration]:
        """Récupère la configuration pour un utilisateur"""
        config = await self.collection.find_one({"user_id": user_id})
        
        if not config:
            return None
        
        # Déchiffrer la clé API pour usage interne
        decrypted_api_key = self._decrypt_api_key(config["api_key"])
        
        return Configuration(
            id=str(config["_id"]),
            api_model=config["api_model"],
            api_key=decrypted_api_key,
            theme=config["theme"],
            language=config["language"],
            timezone=config["timezone"],
            created_at=config["created_at"],
            updated_at=config["updated_at"]
        )
    
    async def create_configuration(
        self, 
        config_data: ConfigurationCreate, 
        user_id: str = "default"
    ) -> Configuration:
        """Crée une nouvelle configuration"""
        now = datetime.now()
        
        # Chiffrer la clé API
        encrypted_api_key = self._encrypt_api_key(config_data.api_key)
        
        config_dict = {
            "user_id": user_id,
            "api_model": config_data.api_model,
            "api_key": encrypted_api_key,
            "theme": config_data.theme.value,
            "language": config_data.language.value,
            "timezone": config_data.timezone,
            "created_at": now,
            "updated_at": now
        }
        
        result = await self.collection.insert_one(config_dict)
        
        return Configuration(
            id=str(result.inserted_id),
            api_model=config_data.api_model,
            api_key=config_data.api_key,  # Retourner en clair pour l'usage interne
            theme=config_data.theme,
            language=config_data.language,
            timezone=config_data.timezone,
            created_at=now,
            updated_at=now
        )
    
    async def update_configuration(
        self, 
        config_data: ConfigurationUpdate, 
        user_id: str = "default"
    ) -> Optional[Configuration]:
        """Met à jour une configuration existante"""
        existing_config = await self.collection.find_one({"user_id": user_id})
        
        if not existing_config:
            return None
        
        update_dict = {"updated_at": datetime.now()}
        
        # Préparer les mises à jour
        if config_data.api_model is not None:
            update_dict["api_model"] = config_data.api_model
        
        if config_data.api_key is not None:
            update_dict["api_key"] = self._encrypt_api_key(config_data.api_key)
        
        if config_data.theme is not None:
            update_dict["theme"] = config_data.theme.value
        
        if config_data.language is not None:
            update_dict["language"] = config_data.language.value
        
        if config_data.timezone is not None:
            update_dict["timezone"] = config_data.timezone
        
        # Effectuer la mise à jour
        await self.collection.update_one(
            {"user_id": user_id},
            {"$set": update_dict}
        )
        
        # Retourner la configuration mise à jour
        return await self.get_configuration(user_id)
    
    async def delete_configuration(self, user_id: str = "default") -> bool:
        """Supprime une configuration"""
        result = await self.collection.delete_one({"user_id": user_id})
        return result.deleted_count > 0
    
    async def get_or_create_default_configuration(self, user_id: str = "default") -> Configuration:
        """Récupère ou crée une configuration par défaut"""
        config = await self.get_configuration(user_id)
        
        if config:
            return config
        
        # Créer une configuration par défaut
        default_config = ConfigurationCreate(
            api_model="gpt-3.5-turbo",
            api_key="",  # Clé API vide par défaut
            theme="light",
            language="fr",
            timezone="Europe/Paris"
        )
        
        return await self.create_configuration(default_config, user_id)