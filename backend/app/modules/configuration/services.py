from typing import Dict, Any
from app.core.database import get_mongo_db
from app.modules.configuration.schemas import ConfigurationCreate, ConfigurationUpdate
from app.shared.exceptions import NotFoundError


class ConfigurationService:
    def __init__(self):
        try:
            self.db = get_mongo_db()
            self.collection = self.db.configurations
        except Exception as e:
            print(f"Warning: MongoDB not available for configuration: {e}")
            self.db = None
            self.collection = None

    def get_configuration(self) -> Dict[str, Any]:
        if not self.collection:
            # Return default configuration if MongoDB is not available
            return {
                "id": "default",
                "type": "global_config",
                "modele_ia": "anthropic/claude-sonnet-4-20250514",
                "cle_api": "",
                "prompt_systeme": "Tu es un assistant IA utile et bienveillant.",
                "temperature": 0.7,
                "tokens_maximum": 4000
            }
        
        config = self.collection.find_one({"type": "global_config"})
        if not config:
            # Create default configuration
            default_config = {
                "type": "global_config",
                "modele_ia": "anthropic/claude-sonnet-4-20250514",
                "cle_api": "",
                "prompt_systeme": "Tu es un assistant IA utile et bienveillant.",
                "temperature": 0.7,
                "tokens_maximum": 4000
            }
            result = self.collection.insert_one(default_config)
            config = self.collection.find_one({"_id": result.inserted_id})
        
        config["id"] = str(config["_id"])
        return config

    def update_configuration(self, config_data: ConfigurationUpdate) -> Dict[str, Any]:
        if not self.collection:
            # Cannot update if MongoDB is not available
            raise NotFoundError("MongoDB not available for configuration updates")
        
        config = self.get_configuration()
        
        update_data = config_data.dict(exclude_unset=True)
        if update_data:
            self.collection.update_one(
                {"_id": config["_id"]},
                {"$set": update_data}
            )
        
        return self.get_configuration()