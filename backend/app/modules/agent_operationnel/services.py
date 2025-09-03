from datetime import datetime
from typing import List, Optional, Dict, Any
from uuid import uuid4
import logging
from app.core.database import get_couch_db
from app.shared.utils import create_metadata, update_metadata, check_user_access, create_or_update_view
from app.shared.exceptions import NotFoundError, ForbiddenError
from app.modules.agent_operationnel.schemas import (
    AgentOperationnelCreate, AgentOperationnelUpdate, StatutAgent
)

# Configure logger
logger = logging.getLogger(__name__)


class AgentOperationnelService:
    def __init__(self):
        self.db = get_couch_db()

    def create_agent(self, agent_data: AgentOperationnelCreate, user_id: str) -> Dict[str, Any]:
        logger.info(f"🤖 Création d'un agent opérationnel par l'utilisateur: {user_id}")
        logger.info(f"📋 Données de l'agent: nom='{agent_data.nom}', description='{agent_data.description}'")
        
        agent_id = str(uuid4())
        logger.info(f"🆔 ID généré pour l'agent: {agent_id}")
        
        metadata = create_metadata(user_id)
        logger.info(f"📝 Métadonnées créées: {metadata}")
        
        agent_doc = {
            "_id": agent_id,
            "id": agent_id,  # Add id field for response compatibility
            "type": "agent_operationnel",
            "nom": agent_data.nom,
            "description": agent_data.description,
            "etat": agent_data.etat,
            "date_execution": None,
            "statut": StatutAgent.EN_ATTENTE,
            **metadata
        }
        
        logger.info(f"📄 Document à sauvegarder: {agent_doc}")
        
        try:
            self.db[agent_id] = agent_doc
            logger.info(f"✅ Agent sauvegardé avec succès: {agent_id}")
        except Exception as e:
            logger.error(f"❌ Erreur lors de la sauvegarde: {str(e)}")
            raise
        
        return agent_doc

    def get_agent(self, agent_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        try:
            agent = self.db[agent_id]
            if agent.get("type") != "agent_operationnel":
                raise NotFoundError("Agent opérationnel non trouvé")
            
            if not check_user_access(agent, user_id, user_role):
                raise ForbiddenError("Accès refusé à cet agent")
            
            return agent
        except KeyError:
            raise NotFoundError("Agent opérationnel non trouvé")

    def get_all_agents(self, user_id: str, user_role: str = "user", skip: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
        logger.info(f"📋 Récupération de tous les agents pour user_id: {user_id}, role: {user_role}")
        
        view_name = "agents_operationnels"
        
        # Créer la vue de manière sécurisée
        map_function = """
        function(doc) {
            if (doc.type === 'agent_operationnel') {
                emit(doc.date_creation, doc);
            }
        }
        """
        create_or_update_view(self.db, view_name, map_function)

        try:
            logger.info(f"🔍 Interrogation de la vue: {view_name}/by_date")
            results = []
            
            view_results = list(self.db.view(f"{view_name}/by_date", descending=True, skip=skip, limit=limit))
            logger.info(f"📊 Nombre total de documents dans la vue: {len(view_results)}")
            
            for row in view_results:
                agent = row.value
                logger.info(f"🤖 Agent trouvé: {agent.get('nom', 'Sans nom')} (ID: {agent.get('id', 'Pas d\'ID')})")
                
                if check_user_access(agent, user_id, user_role):
                    logger.info(f"✅ Accès autorisé pour l'agent: {agent.get('nom', 'Sans nom')}")
                    results.append(agent)
                else:
                    logger.info(f"❌ Accès refusé pour l'agent: {agent.get('nom', 'Sans nom')}")
            
            logger.info(f"✅ {len(results)} agents accessibles trouvés")
            return results
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de l'interrogation de la vue: {str(e)}")
            # Fallback: query all documents manually
            logger.info("🔄 Fallback: recherche manuelle dans tous les documents")
            
            results = []
            for doc_id in self.db:
                try:
                    doc = self.db[doc_id]
                    if doc.get("type") == "agent_operationnel":
                        logger.info(f"🤖 Document agent trouvé: {doc.get('nom', 'Sans nom')}")
                        if check_user_access(doc, user_id, user_role):
                            results.append(doc)
                except Exception as doc_error:
                    logger.warning(f"⚠️ Erreur avec le document {doc_id}: {str(doc_error)}")
                    
            logger.info(f"✅ Fallback: {len(results)} agents trouvés")
            return results

    def update_agent(self, agent_id: str, agent_data: AgentOperationnelUpdate, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        agent = self.get_agent(agent_id, user_id, user_role)
        
        # Update fields
        for field, value in agent_data.dict(exclude_unset=True).items():
            agent[field] = value
        
        # Update metadata
        agent.update(update_metadata(agent, user_id))
        
        self.db[agent_id] = agent
        return agent

    def delete_agent(self, agent_id: str, user_id: str, user_role: str = "user"):
        agent = self.get_agent(agent_id, user_id, user_role)
        del self.db[agent_id]
        return True

    def execute_agent(self, agent_id: str, user_message: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        agent = self.get_agent(agent_id, user_id, user_role)
        
        # Update execution status
        agent["statut"] = StatutAgent.EN_COURS
        agent["date_execution"] = datetime.utcnow().isoformat()
        agent.update(update_metadata(agent, user_id))
        self.db[agent_id] = agent
        
        # TODO: Implement actual DSPy execution logic here
        # For now, return a mock response
        response = {
            "response": f"Agent {agent['nom']} a traité votre demande: {user_message}",
            "results": [
                {
                    "type": "text",
                    "content": "Résultat de l'exécution de l'agent",
                    "title": "Réponse"
                }
            ]
        }
        
        # Update status to completed
        agent["statut"] = StatutAgent.TERMINE
        self.db[agent_id] = agent
        
        return response

    def get_chat_history(self, agent_id: str, user_id: str, user_role: str = "user") -> List[Dict[str, Any]]:
        # Get discussions for this agent
        view_name = "discussions"
        
        if view_name not in self.db:
            map_function = """
            function(doc) {
                if (doc.type === 'discussion' && doc.agent_id) {
                    emit(doc.agent_id, doc);
                }
            }
            """
            self.db[f"_design/{view_name}"] = {
                "views": {
                    "by_agent": {"map": map_function}
                }
            }

        discussions = []
        for row in self.db.view(f"{view_name}/by_agent", key=agent_id):
            discussion = row.value
            if check_user_access(discussion, user_id, user_role):
                discussions.append(discussion)
        
        return discussions

    def save_chat_message(self, agent_id: str, role: str, content: str, user_id: str) -> Dict[str, Any]:
        message_id = str(uuid4())
        metadata = create_metadata(user_id)
        
        message_doc = {
            "_id": message_id,
            "type": "discussion",
            "agent_id": agent_id,
            "role": role,
            "content": content,
            "timestamp": datetime.utcnow().isoformat(),
            **metadata
        }
        
        self.db[message_id] = message_doc
        return message_doc