import requests
from datetime import datetime
from typing import List, Dict, Any
from uuid import uuid4
from app.core.database import get_couch_db
from app.shared.utils import create_metadata, update_metadata, check_user_access
from app.shared.exceptions import NotFoundError, ForbiddenError
from app.modules.point_terminaison.schemas import (
    PointTerminaisonCreate, PointTerminaisonUpdate, StatutEndpoint
)


class PointTerminaisonService:
    def __init__(self):
        self.db = get_couch_db()

    def create_endpoint(self, endpoint_data: PointTerminaisonCreate, user_id: str) -> Dict[str, Any]:
        endpoint_id = str(uuid4())
        metadata = create_metadata(user_id)
        
        endpoint_doc = {
            "_id": endpoint_id,
            "type": "point_terminaison",
            "nom": endpoint_data.nom,
            "url": endpoint_data.url,
            "methode": endpoint_data.methode,
            "capacites": endpoint_data.capacites,
            "cle_authentification": endpoint_data.cle_authentification,
            "statut": StatutEndpoint.ACTIF,
            "derniere_verification": None,
            **metadata
        }
        
        self.db[endpoint_id] = endpoint_doc
        return endpoint_doc

    def get_endpoint(self, endpoint_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        try:
            endpoint = self.db[endpoint_id]
            if endpoint.get("type") != "point_terminaison":
                raise NotFoundError("Point de terminaison non trouvé")
            
            if not check_user_access(endpoint, user_id, user_role):
                raise ForbiddenError("Accès refusé à ce point de terminaison")
            
            return endpoint
        except KeyError:
            raise NotFoundError("Point de terminaison non trouvé")

    def get_all_endpoints(self, user_id: str, user_role: str = "user", skip: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
        view_name = "points_terminaison"
        
        if view_name not in self.db:
            map_function = """
            function(doc) {
                if (doc.type === 'point_terminaison') {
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
            endpoint = row.value
            if check_user_access(endpoint, user_id, user_role):
                results.append(endpoint)
        
        return results

    def update_endpoint(self, endpoint_id: str, endpoint_data: PointTerminaisonUpdate, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        endpoint = self.get_endpoint(endpoint_id, user_id, user_role)
        
        for field, value in endpoint_data.dict(exclude_unset=True).items():
            endpoint[field] = value
        
        endpoint.update(update_metadata(endpoint, user_id))
        self.db[endpoint_id] = endpoint
        return endpoint

    def delete_endpoint(self, endpoint_id: str, user_id: str, user_role: str = "user"):
        endpoint = self.get_endpoint(endpoint_id, user_id, user_role)
        del self.db[endpoint_id]
        return True

    def test_endpoint(self, endpoint_id: str, test_data: dict, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        endpoint = self.get_endpoint(endpoint_id, user_id, user_role)
        
        try:
            headers = test_data.get("headers", {})
            if endpoint.get("cle_authentification"):
                headers["Authorization"] = f"Bearer {endpoint['cle_authentification']}"
            
            # Make the request
            response = requests.request(
                method=endpoint["methode"],
                url=endpoint["url"],
                json=test_data.get("data"),
                headers=headers,
                params=test_data.get("params"),
                timeout=30
            )
            
            # Update endpoint status
            endpoint["statut"] = StatutEndpoint.ACTIF
            endpoint["derniere_verification"] = datetime.utcnow().isoformat()
            self.db[endpoint_id] = endpoint
            
            return {
                "status_code": response.status_code,
                "headers": dict(response.headers),
                "content": response.text[:1000],  # Limit response size
                "success": response.status_code < 400
            }
            
        except Exception as e:
            # Update endpoint status to error
            endpoint["statut"] = StatutEndpoint.ERREUR
            endpoint["derniere_verification"] = datetime.utcnow().isoformat()
            self.db[endpoint_id] = endpoint
            
            return {
                "status_code": None,
                "error": str(e),
                "success": False
            }