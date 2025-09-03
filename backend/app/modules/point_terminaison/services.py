import requests
from datetime import datetime
from typing import List, Dict, Any
from uuid import uuid4
import logging
from qdrant_client.http import models
from app.core.database import get_qdrant_client
from app.shared.utils import create_metadata, update_metadata, check_user_access
from app.shared.exceptions import NotFoundError, ForbiddenError
from app.modules.point_terminaison.schemas import (
    PointTerminaisonCreate, PointTerminaisonUpdate, StatutEndpoint
)

# Configure logger
logger = logging.getLogger(__name__)


class PointTerminaisonService:
    def __init__(self):
        self.qdrant_client = get_qdrant_client()
        self.collection_name = "points_terminaison"
        self._ensure_collection_exists()
    
    def _ensure_collection_exists(self):
        """S'assurer que la collection Qdrant existe"""
        try:
            collections = self.qdrant_client.get_collections()
            collection_names = [col.name for col in collections.collections]
            
            if self.collection_name not in collection_names:
                logger.info(f"🔧 Création de la collection Qdrant: {self.collection_name}")
                self.qdrant_client.create_collection(
                    collection_name=self.collection_name,
                    vectors_config=models.VectorParams(
                        size=384,  # Dimension plus petite pour les endpoints
                        distance=models.Distance.COSINE
                    ),
                )
                logger.info(f"✅ Collection {self.collection_name} créée avec succès")
            else:
                logger.info(f"✅ Collection {self.collection_name} existe déjà")
        except Exception as e:
            logger.error(f"❌ Erreur lors de la création de la collection: {str(e)}")
            raise

    def create_endpoint(self, endpoint_data: PointTerminaisonCreate, user_id: str) -> Dict[str, Any]:
        logger.info(f"🌐 Création d'un point de terminaison par l'utilisateur: {user_id}")
        
        endpoint_id = str(uuid4())
        metadata = create_metadata(user_id)
        
        endpoint_doc = {
            "id": endpoint_id,
            "nom": endpoint_data.nom,
            "url": endpoint_data.url,
            "methode": endpoint_data.methode,
            "capacites": endpoint_data.capacites,
            "cle_authentification": endpoint_data.cle_authentification,
            "statut": StatutEndpoint.ACTIF,
            "derniere_verification": None,
            **metadata
        }
        
        try:
            # Générer un vecteur factice pour l'URL et les capacités
            import random
            vector = [random.random() for _ in range(384)]
            
            logger.info(f"💾 Sauvegarde dans Qdrant: collection={self.collection_name}, id={endpoint_id}")
            
            # Sauvegarder dans Qdrant
            self.qdrant_client.upsert(
                collection_name=self.collection_name,
                points=[
                    models.PointStruct(
                        id=endpoint_id,
                        vector=vector,
                        payload=endpoint_doc
                    )
                ]
            )
            
            logger.info(f"✅ Point de terminaison sauvegardé dans Qdrant: {endpoint_id}")
            return endpoint_doc
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de la sauvegarde dans Qdrant: {str(e)}")
            raise

    def get_endpoint(self, endpoint_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        try:
            logger.info(f"🔍 Récupération du point de terminaison: {endpoint_id}")
            
            # Récupérer depuis Qdrant
            points = self.qdrant_client.retrieve(
                collection_name=self.collection_name,
                ids=[endpoint_id]
            )
            
            if not points:
                raise NotFoundError("Point de terminaison non trouvé")
            
            endpoint = points[0].payload
            
            if not check_user_access(endpoint, user_id, user_role):
                raise ForbiddenError("Accès refusé à ce point de terminaison")
            
            logger.info(f"✅ Point de terminaison récupéré: {endpoint.get('nom', 'Sans nom')}")
            return endpoint
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de la récupération: {str(e)}")
            raise NotFoundError("Point de terminaison non trouvé")

    def get_all_endpoints(self, user_id: str, user_role: str = "user", skip: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
        try:
            logger.info(f"📋 Récupération de tous les points de terminaison pour user_id: {user_id}")
            
            # Récupérer tous les points depuis Qdrant
            scroll_result = self.qdrant_client.scroll(
                collection_name=self.collection_name,
                limit=limit + skip,
                with_payload=True
            )
            
            results = []
            for point in scroll_result[0]:  # scroll_result is a tuple (points, next_page_offset)
                endpoint = point.payload
                if check_user_access(endpoint, user_id, user_role):
                    results.append(endpoint)
            
            # Apply pagination manually since Qdrant doesn't have built-in access control
            paginated_results = results[skip:skip+limit]
            logger.info(f"✅ {len(paginated_results)} points de terminaison trouvés")
            
            return paginated_results
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de la récupération des points de terminaison: {str(e)}")
            return []

    def update_endpoint(self, endpoint_id: str, endpoint_data: PointTerminaisonUpdate, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        try:
            logger.info(f"🔄 Mise à jour du point de terminaison: {endpoint_id} par {user_id}")
            
            # Récupérer le point existant depuis Qdrant
            points = self.qdrant_client.retrieve(
                collection_name=self.collection_name,
                ids=[endpoint_id]
            )
            
            if not points:
                raise NotFoundError("Point de terminaison non trouvé")
            
            endpoint = points[0].payload
            
            # Vérifier l'accès
            if not check_user_access(endpoint, user_id, user_role):
                raise ForbiddenError("Accès refusé à ce point de terminaison")
            
            # Mettre à jour les champs modifiés
            for field, value in endpoint_data.dict(exclude_unset=True).items():
                endpoint[field] = value
            
            # Mettre à jour les métadonnées
            endpoint.update(update_metadata(endpoint, user_id))
            
            # Générer un nouveau vecteur factice pour la mise à jour
            import random
            vector = [random.random() for _ in range(384)]
            
            # Sauvegarder dans Qdrant avec upsert
            self.qdrant_client.upsert(
                collection_name=self.collection_name,
                points=[
                    models.PointStruct(
                        id=endpoint_id,
                        vector=vector,
                        payload=endpoint
                    )
                ]
            )
            
            logger.info(f"✅ Point de terminaison mis à jour dans Qdrant: {endpoint_id}")
            return endpoint
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de la mise à jour: {str(e)}")
            raise

    def delete_endpoint(self, endpoint_id: str, user_id: str, user_role: str = "user"):
        try:
            logger.info(f"🗑️ Suppression du point de terminaison: {endpoint_id} par {user_id}")
            
            # Récupérer le point existant depuis Qdrant pour vérifier l'accès
            points = self.qdrant_client.retrieve(
                collection_name=self.collection_name,
                ids=[endpoint_id]
            )
            
            if not points:
                raise NotFoundError("Point de terminaison non trouvé")
            
            endpoint = points[0].payload
            
            # Vérifier l'accès
            if not check_user_access(endpoint, user_id, user_role):
                raise ForbiddenError("Accès refusé à ce point de terminaison")
            
            # Supprimer de Qdrant
            self.qdrant_client.delete(
                collection_name=self.collection_name,
                points_selector=models.PointIdsList(
                    points=[endpoint_id]
                )
            )
            
            logger.info(f"✅ Point de terminaison supprimé de Qdrant: {endpoint_id}")
            return True
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de la suppression: {str(e)}")
            raise

    def test_endpoint(self, endpoint_id: str, test_data: dict, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        try:
            logger.info(f"🧪 Test du point de terminaison: {endpoint_id} par {user_id}")
            
            # Récupérer le point depuis Qdrant
            points = self.qdrant_client.retrieve(
                collection_name=self.collection_name,
                ids=[endpoint_id]
            )
            
            if not points:
                raise NotFoundError("Point de terminaison non trouvé")
            
            endpoint = points[0].payload
            
            # Vérifier l'accès
            if not check_user_access(endpoint, user_id, user_role):
                raise ForbiddenError("Accès refusé à ce point de terminaison")
            
            try:
                headers = test_data.get("headers", {})
                if endpoint.get("cle_authentification"):
                    headers["Authorization"] = f"Bearer {endpoint['cle_authentification']}"
                
                logger.info(f"🌐 Exécution de la requête HTTP: {endpoint['methode']} {endpoint['url']}")
                
                # Make the request
                response = requests.request(
                    method=endpoint["methode"],
                    url=endpoint["url"],
                    json=test_data.get("data"),
                    headers=headers,
                    params=test_data.get("params"),
                    timeout=30
                )
                
                # Update endpoint status to success
                endpoint["statut"] = StatutEndpoint.ACTIF
                endpoint["derniere_verification"] = datetime.utcnow().isoformat()
                endpoint.update(update_metadata(endpoint, user_id))
                
                # Générer un nouveau vecteur factice
                import random
                vector = [random.random() for _ in range(384)]
                
                # Mettre à jour dans Qdrant
                self.qdrant_client.upsert(
                    collection_name=self.collection_name,
                    points=[
                        models.PointStruct(
                            id=endpoint_id,
                            vector=vector,
                            payload=endpoint
                        )
                    ]
                )
                
                logger.info(f"✅ Test réussi - Statut mis à jour dans Qdrant: {response.status_code}")
                
                return {
                    "status_code": response.status_code,
                    "headers": dict(response.headers),
                    "content": response.text[:1000],  # Limit response size
                    "success": response.status_code < 400
                }
                
            except requests.RequestException as e:
                logger.warning(f"⚠️ Échec de la requête HTTP: {str(e)}")
                
                # Update endpoint status to error
                endpoint["statut"] = StatutEndpoint.ERREUR
                endpoint["derniere_verification"] = datetime.utcnow().isoformat()
                endpoint.update(update_metadata(endpoint, user_id))
                
                # Générer un nouveau vecteur factice
                import random
                vector = [random.random() for _ in range(384)]
                
                # Mettre à jour dans Qdrant
                self.qdrant_client.upsert(
                    collection_name=self.collection_name,
                    points=[
                        models.PointStruct(
                            id=endpoint_id,
                            vector=vector,
                            payload=endpoint
                        )
                    ]
                )
                
                logger.info(f"❌ Test échoué - Statut d'erreur mis à jour dans Qdrant")
                
                return {
                    "status_code": None,
                    "error": str(e),
                    "success": False
                }
                
        except Exception as e:
            logger.error(f"❌ Erreur lors du test du point de terminaison: {str(e)}")
            raise