from datetime import datetime
from typing import List, Optional, Dict, Any
from uuid import uuid4
from app.core.database import get_couch_db
from app.shared.utils import create_metadata, update_metadata, check_user_access
from app.shared.exceptions import NotFoundError, ForbiddenError
from app.modules.flux_travail.schemas import (
    FluxTravailCreate, FluxTravailUpdate
)


class FluxTravailService:
    def __init__(self):
        self.db = get_couch_db()

    def create_flux_travail(self, flux_data: FluxTravailCreate, user_id: str) -> Dict[str, Any]:
        """Create a new flux de travail"""
        flux_id = str(uuid4())
        metadata = create_metadata(user_id)
        
        flux_doc = {
            "_id": flux_id,
            "type": "flux_travail",
            "nom": flux_data.nom,
            "description": flux_data.description,
            **metadata
        }
        
        self.db[flux_id] = flux_doc
        return flux_doc

    def get_flux_travail(self, flux_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        """Get a specific flux de travail"""
        try:
            flux = self.db[flux_id]
            if flux.get("type") != "flux_travail":
                raise NotFoundError("Flux de travail non trouvé")
            
            if not check_user_access(flux, user_id, user_role):
                raise ForbiddenError("Accès refusé à ce flux de travail")
            
            return flux
        except KeyError:
            raise NotFoundError("Flux de travail non trouvé")

    def get_all_flux_travail(self, user_id: str, user_role: str = "user", skip: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
        """Get all flux de travail for a user"""
        view_name = "flux_travail"
        
        # Create view if it doesn't exist
        if view_name not in self.db:
            map_function = """
            function(doc) {
                if (doc.type === 'flux_travail') {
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
            flux = row.value
            if check_user_access(flux, user_id, user_role):
                results.append(flux)
        
        return results

    def update_flux_travail(self, flux_id: str, flux_data: FluxTravailUpdate, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        """Update a flux de travail"""
        flux = self.get_flux_travail(flux_id, user_id, user_role)
        
        # Update fields
        for field, value in flux_data.dict(exclude_unset=True).items():
            flux[field] = value
        
        # Update metadata
        flux.update(update_metadata(flux, user_id))
        
        self.db[flux_id] = flux
        return flux

    def delete_flux_travail(self, flux_id: str, user_id: str, user_role: str = "user"):
        """Delete a flux de travail"""
        flux = self.get_flux_travail(flux_id, user_id, user_role)
        del self.db[flux_id]
        return True

    def add_member_to_flux(self, flux_id: str, member_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        """Add a member to a flux de travail"""
        flux = self.get_flux_travail(flux_id, user_id, user_role)
        
        # Only creator or admins can add members
        if user_role != "administrateur" and flux.get("createur") != user_id:
            raise ForbiddenError("Seul le créateur ou un administrateur peut ajouter des membres")
        
        if member_id not in flux.get("membres", []):
            flux.setdefault("membres", []).append(member_id)
            flux.update(update_metadata(flux, user_id))
            self.db[flux_id] = flux
        
        return flux

    def remove_member_from_flux(self, flux_id: str, member_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        """Remove a member from a flux de travail"""
        flux = self.get_flux_travail(flux_id, user_id, user_role)
        
        # Only creator or admins can remove members
        if user_role != "administrateur" and flux.get("createur") != user_id:
            raise ForbiddenError("Seul le créateur ou un administrateur peut retirer des membres")
        
        if member_id in flux.get("membres", []):
            flux["membres"].remove(member_id)
            flux.update(update_metadata(flux, user_id))
            self.db[flux_id] = flux
        
        return flux

    def search_flux_travail(self, query: str, user_id: str, user_role: str = "user", skip: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
        """Search flux de travail by name or description"""
        all_flux = self.get_all_flux_travail(user_id, user_role, skip=0, limit=1000)  # Get more to filter
        
        query_lower = query.lower()
        filtered_flux = []
        
        for flux in all_flux:
            if (query_lower in flux.get("nom", "").lower() or 
                query_lower in flux.get("description", "").lower()):
                filtered_flux.append(flux)
        
        # Apply pagination after filtering
        return filtered_flux[skip:skip + limit]