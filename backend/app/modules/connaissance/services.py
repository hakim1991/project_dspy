from datetime import datetime
from typing import List, Dict, Any
from uuid import uuid4
from app.core.database import get_qdrant_client
from app.shared.utils import create_metadata, update_metadata, check_user_access
from app.shared.exceptions import NotFoundError, ForbiddenError
from app.modules.connaissance.schemas import ConnaissanceCreate, ConnaissanceUpdate


class ConnaissanceService:
    def __init__(self):
        self.qdrant_client = get_qdrant_client()
        # Mock storage for now - in real implementation, use Qdrant for embeddings
        self._storage = {}

    def create_connaissance(self, connaissance_data: ConnaissanceCreate, user_id: str) -> Dict[str, Any]:
        connaissance_id = str(uuid4())
        metadata = create_metadata(user_id)
        
        connaissance_doc = {
            "id": connaissance_id,
            "nom": connaissance_data.nom,
            "type": connaissance_data.type,
            "contenu": connaissance_data.contenu,
            "fichier_path": connaissance_data.fichier_path,
            "lien_bdd": connaissance_data.lien_bdd,
            "description": connaissance_data.description,
            **metadata
        }
        
        self._storage[connaissance_id] = connaissance_doc
        return connaissance_doc

    def get_connaissance(self, connaissance_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        if connaissance_id not in self._storage:
            raise NotFoundError("Connaissance non trouvée")
        
        connaissance = self._storage[connaissance_id]
        if not check_user_access(connaissance, user_id, user_role):
            raise ForbiddenError("Accès refusé à cette connaissance")
        
        return connaissance

    def get_all_connaissances(self, user_id: str, user_role: str = "user", skip: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
        results = []
        for connaissance in self._storage.values():
            if check_user_access(connaissance, user_id, user_role):
                results.append(connaissance)
        
        return results[skip:skip+limit]

    def update_connaissance(self, connaissance_id: str, connaissance_data: ConnaissanceUpdate, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        connaissance = self.get_connaissance(connaissance_id, user_id, user_role)
        
        for field, value in connaissance_data.dict(exclude_unset=True).items():
            connaissance[field] = value
        
        connaissance.update(update_metadata(connaissance, user_id))
        self._storage[connaissance_id] = connaissance
        return connaissance

    def delete_connaissance(self, connaissance_id: str, user_id: str, user_role: str = "user"):
        connaissance = self.get_connaissance(connaissance_id, user_id, user_role)
        del self._storage[connaissance_id]
        return True