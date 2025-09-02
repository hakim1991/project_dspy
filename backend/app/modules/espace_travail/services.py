from datetime import datetime
from typing import List, Optional, Dict, Any
from uuid import uuid4
from app.core.database import get_couch_db
from app.shared.utils import create_metadata, update_metadata, check_user_access
from app.shared.exceptions import NotFoundError, ForbiddenError
from app.modules.espace_travail.schemas import (
    EspaceTravailCreate, EspaceTravailUpdate
)


class EspaceTravailService:
    def __init__(self):
        self.db = get_couch_db()

    def create_espace_travail(self, espace_data: EspaceTravailCreate, user_id: str) -> Dict[str, Any]:
        """Create a new espace de travail"""
        espace_id = str(uuid4())
        metadata = create_metadata(user_id)
        
        espace_doc = {
            "_id": espace_id,
            "type": "espace_travail",
            "nom": espace_data.nom,
            "description": espace_data.description,
            **metadata
        }
        
        self.db[espace_id] = espace_doc
        return espace_doc

    def get_espace_travail(self, espace_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        """Get a specific espace de travail"""
        try:
            espace = self.db[espace_id]
            if espace.get("type") != "espace_travail":
                raise NotFoundError("Espace de travail non trouvé")
            
            if not check_user_access(espace, user_id, user_role):
                raise ForbiddenError("Accès refusé à cet espace de travail")
            
            return espace
        except KeyError:
            raise NotFoundError("Espace de travail non trouvé")

    def get_all_espaces_travail(self, user_id: str, user_role: str = "user", skip: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
        """Get all espaces de travail for a user"""
        view_name = "espaces_travail"
        
        # Create view if it doesn't exist
        if view_name not in self.db:
            map_function = """
            function(doc) {
                if (doc.type === 'espace_travail') {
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
            espace = row.value
            if check_user_access(espace, user_id, user_role):
                results.append(espace)
        
        return results

    def update_espace_travail(self, espace_id: str, espace_data: EspaceTravailUpdate, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        """Update an espace de travail"""
        espace = self.get_espace_travail(espace_id, user_id, user_role)
        
        # Update fields
        for field, value in espace_data.dict(exclude_unset=True).items():
            espace[field] = value
        
        # Update metadata
        espace.update(update_metadata(espace, user_id))
        
        self.db[espace_id] = espace
        return espace

    def delete_espace_travail(self, espace_id: str, user_id: str, user_role: str = "user"):
        """Delete an espace de travail"""
        espace = self.get_espace_travail(espace_id, user_id, user_role)
        del self.db[espace_id]
        return True

    def add_member_to_espace(self, espace_id: str, member_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        """Add a member to an espace de travail"""
        espace = self.get_espace_travail(espace_id, user_id, user_role)
        
        # Only creator or admins can add members
        if user_role != "administrateur" and espace.get("createur") != user_id:
            raise ForbiddenError("Seul le créateur ou un administrateur peut ajouter des membres")
        
        if member_id not in espace.get("membres", []):
            espace.setdefault("membres", []).append(member_id)
            espace.update(update_metadata(espace, user_id))
            self.db[espace_id] = espace
        
        return espace

    def remove_member_from_espace(self, espace_id: str, member_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        """Remove a member from an espace de travail"""
        espace = self.get_espace_travail(espace_id, user_id, user_role)
        
        # Only creator or admins can remove members
        if user_role != "administrateur" and espace.get("createur") != user_id:
            raise ForbiddenError("Seul le créateur ou un administrateur peut retirer des membres")
        
        if member_id in espace.get("membres", []):
            espace["membres"].remove(member_id)
            espace.update(update_metadata(espace, user_id))
            self.db[espace_id] = espace
        
        return espace

    def search_espaces_travail(self, query: str, user_id: str, user_role: str = "user", skip: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
        """Search espaces de travail by name or description"""
        all_espaces = self.get_all_espaces_travail(user_id, user_role, skip=0, limit=1000)  # Get more to filter
        
        query_lower = query.lower()
        filtered_espaces = []
        
        for espace in all_espaces:
            if (query_lower in espace.get("nom", "").lower() or 
                query_lower in espace.get("description", "").lower()):
                filtered_espaces.append(espace)
        
        # Apply pagination after filtering
        return filtered_espaces[skip:skip + limit]