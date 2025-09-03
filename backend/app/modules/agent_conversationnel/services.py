from datetime import datetime
from typing import List, Dict, Any
from uuid import uuid4
import logging
from app.core.database import get_couch_db

# Configure logger
logger = logging.getLogger(__name__)
from app.shared.utils import create_metadata, update_metadata, check_user_access, create_or_update_view
from app.shared.exceptions import NotFoundError, ForbiddenError
from app.modules.agent_conversationnel.schemas import (
    AgentConversationnelCreate, AgentConversationnelUpdate
)


class AgentConversationnelService:
    def __init__(self):
        self.db = get_couch_db()

    def create_agent(self, agent_data: AgentConversationnelCreate, user_id: str) -> Dict[str, Any]:
        logger.info(f"💬 Création d'un agent conversationnel par l'utilisateur: {user_id}")
        
        agent_id = str(uuid4())
        metadata = create_metadata(user_id)
        
        agent_doc = {
            "_id": agent_id,
            "id": agent_id,  # Add id field for response compatibility
            "type": "agent_conversationnel",
            "nom": agent_data.nom,
            "description": agent_data.description,
            "etat": agent_data.etat,
            **metadata
        }
        
        logger.info(f"📄 Document à sauvegarder: {agent_doc}")
        
        try:
            self.db[agent_id] = agent_doc
            logger.info(f"✅ Agent conversationnel sauvegardé avec succès: {agent_id}")
        except Exception as e:
            logger.error(f"❌ Erreur lors de la sauvegarde: {str(e)}")
            raise
        
        return agent_doc

    def get_agent(self, agent_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        try:
            agent = self.db[agent_id]
            if agent.get("type") != "agent_conversationnel":
                raise NotFoundError("Agent conversationnel non trouvé")
            
            if not check_user_access(agent, user_id, user_role):
                raise ForbiddenError("Accès refusé à cet agent")
            
            return agent
        except KeyError:
            raise NotFoundError("Agent conversationnel non trouvé")

    def get_all_agents(self, user_id: str, user_role: str = "user", skip: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
        view_name = "agents_conversationnels"
        
        # Créer la vue de manière sécurisée
        map_function = """
        function(doc) {
            if (doc.type === 'agent_conversationnel') {
                emit(doc.date_creation, doc);
            }
        }
        """
        create_or_update_view(self.db, view_name, map_function)

        try:
            results = []
            for row in self.db.view(f"{view_name}/by_date", descending=True, skip=skip, limit=limit):
                agent = row.value
                if check_user_access(agent, user_id, user_role):
                    results.append(agent)
            
            return results
        except Exception as e:
            logger.error(f"❌ Erreur lors de l'interrogation de la vue: {str(e)}")
            # Fallback: recherche manuelle
            results = []
            for doc_id in self.db:
                try:
                    doc = self.db[doc_id]
                    if doc.get("type") == "agent_conversationnel":
                        if check_user_access(doc, user_id, user_role):
                            results.append(doc)
                except Exception:
                    pass
            return results

    def update_agent(self, agent_id: str, agent_data: AgentConversationnelUpdate, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        agent = self.get_agent(agent_id, user_id, user_role)
        
        for field, value in agent_data.dict(exclude_unset=True).items():
            agent[field] = value
        
        agent.update(update_metadata(agent, user_id))
        self.db[agent_id] = agent
        return agent

    def delete_agent(self, agent_id: str, user_id: str, user_role: str = "user"):
        agent = self.get_agent(agent_id, user_id, user_role)
        del self.db[agent_id]
        return True