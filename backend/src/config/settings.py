"""
Configuration de l'application
"""
import os
from typing import Optional
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Configuration de l'application
    app_name: str = "DSPy Agent Manager"
    app_version: str = "1.0.0"
    debug: bool = False
    host: str = "0.0.0.0"
    port: int = 8000
    
    # Configuration OpenAI (optionnel)
    openai_api_key: Optional[str] = None
    openai_model: str = "gpt-3.5-turbo"
    
    # Configuration Anthropic
    anthropic_api_key: Optional[str] = None
    anthropic_model: str = "anthropic/claude-sonnet-4-20250514"
    
    # Configuration MongoDB
    mongodb_url: str = "mongodb://localhost:27017"
    database_name: str = "dspy_agents"
    
    # Configuration des logs
    log_level: str = "INFO"
    log_file: Optional[str] = None
    
    # Configuration de sécurité
    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    class Config:
        env_file = ".env"
        case_sensitive = False


# Instance globale des paramètres
settings = Settings()