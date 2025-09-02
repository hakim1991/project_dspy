from datetime import datetime
from typing import List, Dict, Any
from uuid import uuid4
from app.core.database import get_couch_db
from app.shared.utils import create_metadata, update_metadata, check_user_access
from app.shared.exceptions import NotFoundError, ForbiddenError
from app.modules.agent_conversationnel.schemas import (
    AgentConversationnelCreate, AgentConversationnelUpdate
)


class AgentConversationnelService:
    def __init__(self):
        self.db = get_couch_db()

    def create_agent(self, agent_data: AgentConversationnelCreate, user_id: str) -> Dict[str, Any]:
        agent_id = str(uuid4())
        metadata = create_metadata(user_id)
        
        agent_doc = {
            "_id": agent_id,
            "type": "agent_conversationnel",
            "nom": agent_data.nom,
            "description": agent_data.description,
            "etat": agent_data.etat,
            **metadata
        }
        
        self.db[agent_id] = agent_doc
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
        
        if view_name not in self.db:
            map_function = """
            function(doc) {
                if (doc.type === 'agent_conversationnel') {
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