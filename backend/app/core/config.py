from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # API Settings
    api_v1_str: str = "/api/v1"
    secret_key: str = "your-secret-key-here-change-in-production"
    access_token_expire_minutes: int = 60 * 24 * 8  # 8 days
    
    # Database URLs
    postgres_url: str = "postgresql://user:password@localhost/bigapps_agentic"
    couchdb_url: str = "http://admin:password@localhost:5984"
    qdrant_url: str = "http://localhost:6333"
    mongodb_url: str = "mongodb://localhost:27017/bigapps_agentic"
    
    # Database Names
    couchdb_db_name: str = "bigapps_agentic"
    qdrant_collection_name: str = "knowledge_embeddings"
    
    # AI Configuration
    default_ai_model: str = "anthropic/claude-sonnet-4-20250514"
    anthropic_api_key: Optional[str] = None
    openai_api_key: Optional[str] = None
    default_temperature: float = 0.7
    max_tokens: int = 4000
    
    class Config:
        env_file = ".env"


settings = Settings()