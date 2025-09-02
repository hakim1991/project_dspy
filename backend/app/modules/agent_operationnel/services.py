from datetime import datetime
from typing import List, Optional, Dict, Any
from uuid import uuid4
from app.core.database import get_couch_db
from app.shared.utils import create_metadata, update_metadata, check_user_access
from app.shared.exceptions import NotFoundError, ForbiddenError
from app.modules.agent_operationnel.schemas import (
    AgentOperationnelCreate, AgentOperationnelUpdate, StatutAgent
)


class AgentOperationnelService:
    def __init__(self):
        self.db = get_couch_db()

    def create_agent(self, agent_data: AgentOperationnelCreate, user_id: str) -> Dict[str, Any]:
        agent_id = str(uuid4())
        metadata = create_metadata(user_id)
        
        agent_doc = {
            "_id": agent_id,
            "type": "agent_operationnel",
            "nom": agent_data.nom,
            "description": agent_data.description,
            "etat": agent_data.etat,
            "date_execution": None,
            "statut": StatutAgent.EN_ATTENTE,
            **metadata
        }
        
        self.db[agent_id] = agent_doc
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
        view_name = "agents_operationnels"
        
        # Create view if it doesn't exist
        if view_name not in self.db:
            map_function = """
            function(doc) {
                if (doc.type === 'agent_operationnel') {
                    emit(doc.date_creation, doc);
                }
            }
            """
            self.db[f"_design/{view_name}"] = {
                "views": {
                    "by_date": {"map": map_function}
                }
            }

        results = []
        for row in self.db.view(f"{view_name}/by_date", descending=True, skip=skip, limit=limit):
            agent = row.value
            if check_user_access(agent, user_id, user_role):
                results.append(agent)
        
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