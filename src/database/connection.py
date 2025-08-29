"""
Configuration et connexion MongoDB
"""
import logging
from motor.motor_asyncio import AsyncIOMotorClient
from src.config import settings

logger = logging.getLogger(__name__)


class MongoDB:
    """Gestionnaire de connexion MongoDB"""
    
    client: AsyncIOMotorClient = None
    database = None


# Instance globale MongoDB
mongodb = MongoDB()


async def connect_to_mongo():
    """Établit la connexion à MongoDB"""
    try:
        mongodb.client = AsyncIOMotorClient(settings.mongodb_url)
        mongodb.database = mongodb.client[settings.database_name]
        
        # Test de la connexion
        await mongodb.client.admin.command('ping')
        logger.info(f"Connexion MongoDB établie: {settings.database_name}")
        
    except Exception as e:
        logger.error(f"Erreur de connexion MongoDB: {e}")
        raise


async def close_mongo_connection():
    """Ferme la connexion MongoDB"""
    if mongodb.client:
        mongodb.client.close()
        logger.info("Connexion MongoDB fermée")


async def get_database():
    """Retourne l'instance de la base de données"""
    return mongodb.database