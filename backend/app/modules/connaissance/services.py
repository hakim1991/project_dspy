from datetime import datetime
from typing import List, Dict, Any
from uuid import uuid4
import logging
from qdrant_client.http import models
from app.core.database import get_qdrant_client
from app.shared.utils import create_metadata, update_metadata, check_user_access
from app.shared.exceptions import NotFoundError, ForbiddenError
from app.modules.connaissance.schemas import ConnaissanceCreate, ConnaissanceUpdate

# Configure logger
logger = logging.getLogger(__name__)

class ConnaissanceService:
    def __init__(self):
        self.qdrant_client = get_qdrant_client()
        self.collection_name = "connaissances"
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
                        size=1536,  # Dimension for text embeddings (OpenAI/sentence-transformers)
                        distance=models.Distance.COSINE
                    ),
                )
                logger.info(f"✅ Collection {self.collection_name} créée avec succès")
            else:
                logger.info(f"✅ Collection {self.collection_name} existe déjà")
        except Exception as e:
            logger.error(f"❌ Erreur lors de la création de la collection: {str(e)}")
            raise

    def create_connaissance(self, connaissance_data: ConnaissanceCreate, user_id: str) -> Dict[str, Any]:
        logger.info(f"📚 Création d'une connaissance par l'utilisateur: {user_id}")
        
        connaissance_id = str(uuid4())
        metadata = create_metadata(user_id)
        
        connaissance_doc = {
            "id": connaissance_id,
            "nom": connaissance_data.nom,
            "type": connaissance_data.type,
            "contenu": connaissance_data.contenu,
            "description": connaissance_data.description,
            **metadata
        }
        
        try:
            # Pour l'instant, on génère un vecteur factice
            # Dans une vraie implémentation, il faudrait utiliser un modèle d'embedding
            import random
            vector = [random.random() for _ in range(1536)]
            
            logger.info(f"💾 Sauvegarde dans Qdrant: collection={self.collection_name}, id={connaissance_id}")
            
            # Sauvegarder dans Qdrant
            self.qdrant_client.upsert(
                collection_name=self.collection_name,
                points=[
                    models.PointStruct(
                        id=connaissance_id,
                        vector=vector,
                        payload=connaissance_doc
                    )
                ]
            )
            
            logger.info(f"✅ Connaissance sauvegardée dans Qdrant: {connaissance_id}")
            return connaissance_doc
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de la sauvegarde dans Qdrant: {str(e)}")
            raise

    def get_connaissance(self, connaissance_id: str, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        try:
            logger.info(f"🔍 Récupération de la connaissance: {connaissance_id}")
            
            # Récupérer depuis Qdrant
            points = self.qdrant_client.retrieve(
                collection_name=self.collection_name,
                ids=[connaissance_id]
            )
            
            if not points:
                raise NotFoundError("Connaissance non trouvée")
            
            connaissance = points[0].payload
            
            if not check_user_access(connaissance, user_id, user_role):
                raise ForbiddenError("Accès refusé à cette connaissance")
            
            logger.info(f"✅ Connaissance récupérée: {connaissance.get('nom', 'Sans nom')}")
            return connaissance
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de la récupération: {str(e)}")
            raise NotFoundError("Connaissance non trouvée")

    def get_all_connaissances(self, user_id: str, user_role: str = "user", skip: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
        try:
            logger.info(f"📋 Récupération de toutes les connaissances pour user_id: {user_id}")
            
            # Récupérer tous les points depuis Qdrant
            scroll_result = self.qdrant_client.scroll(
                collection_name=self.collection_name,
                limit=limit + skip,
                with_payload=True
            )
            
            results = []
            for point in scroll_result[0]:  # scroll_result is a tuple (points, next_page_offset)
                connaissance = point.payload
                if check_user_access(connaissance, user_id, user_role):
                    results.append(connaissance)
            
            # Apply pagination manually since Qdrant doesn't have built-in access control
            paginated_results = results[skip:skip+limit]
            logger.info(f"✅ {len(paginated_results)} connaissances trouvées (sur {len(results)} accessibles)")
            
            return paginated_results
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de la récupération des connaissances: {str(e)}")
            return []

    def update_connaissance(self, connaissance_id: str, connaissance_data: ConnaissanceUpdate, user_id: str, user_role: str = "user") -> Dict[str, Any]:
        connaissance = self.get_connaissance(connaissance_id, user_id, user_role)
        
        # Mettre à jour les champs
        for field, value in connaissance_data.dict(exclude_unset=True).items():
            connaissance[field] = value
        
        connaissance.update(update_metadata(connaissance, user_id))
        
        try:
            # Mettre à jour dans Qdrant
            import random
            vector = [random.random() for _ in range(1536)]
            
            self.qdrant_client.upsert(
                collection_name=self.collection_name,
                points=[
                    models.PointStruct(
                        id=connaissance_id,
                        vector=vector,
                        payload=connaissance
                    )
                ]
            )
            
            logger.info(f"✅ Connaissance mise à jour dans Qdrant: {connaissance_id}")
            return connaissance
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de la mise à jour: {str(e)}")
            raise

    def delete_connaissance(self, connaissance_id: str, user_id: str, user_role: str = "user"):
        connaissance = self.get_connaissance(connaissance_id, user_id, user_role)
        
        try:
            # Supprimer de Qdrant
            self.qdrant_client.delete(
                collection_name=self.collection_name,
                points_selector=models.PointIdsList(
                    points=[connaissance_id]
                )
            )
            
            logger.info(f"✅ Connaissance supprimée de Qdrant: {connaissance_id}")
            return True
            
        except Exception as e:
            logger.error(f"❌ Erreur lors de la suppression: {str(e)}")
            raise