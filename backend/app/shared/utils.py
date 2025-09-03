from datetime import datetime
from typing import Optional, List
import logging
from pydantic import BaseModel
import couchdb

# Configure logger
logger = logging.getLogger(__name__)


class BaseMetadata(BaseModel):
    createur: str
    derniere_modification_par: str
    membres: List[str] = []
    date_creation: str  # ISO string format
    date_derniere_modification: str  # ISO string format


def create_metadata(user_id: str, membres: List[str] = None) -> dict:
    now = datetime.utcnow().isoformat()  # Convert to ISO string
    metadata = {
        "createur": user_id,
        "derniere_modification_par": user_id,
        "membres": membres or [user_id],
        "date_creation": now,
        "date_derniere_modification": now
    }
    logger.info(f"📋 Métadonnées créées pour l'utilisateur {user_id}: {metadata}")
    return metadata


def update_metadata(current_metadata: dict, user_id: str) -> dict:
    current_metadata["derniere_modification_par"] = user_id
    current_metadata["date_derniere_modification"] = datetime.utcnow().isoformat()  # Convert to ISO string
    return current_metadata


def check_user_access(metadata: dict, user_id: str, user_role: str = "user") -> bool:
    logger.info(f"🔐 Vérification d'accès pour user_id: {user_id}, role: {user_role}")
    logger.info(f"📋 Métadonnées du document: createur={metadata.get('createur')}, membres={metadata.get('membres', [])}")
    
    if user_role == "administrateur":
        logger.info("✅ Accès autorisé (administrateur)")
        return True
    
    is_creator = user_id == metadata.get("createur")
    is_member = user_id in metadata.get("membres", [])
    
    logger.info(f"🔍 Vérifications: is_creator={is_creator}, is_member={is_member}")
    
    access_granted = is_creator or is_member
    logger.info(f"{'✅' if access_granted else '❌'} Accès {'autorisé' if access_granted else 'refusé'}")
    
    return access_granted


def create_or_update_view(db, view_name: str, map_function: str, reduce_function: str = None) -> bool:
    """
    Crée ou met à jour une vue CouchDB de manière sécurisée
    """
    design_doc_id = f"_design/{view_name}"
    
    try:
        logger.info(f"🔧 Vérification/création de la vue: {view_name}")
        
        # Vérifier si le document de design existe déjà
        try:
            existing_doc = db[design_doc_id]
            logger.info(f"✅ Vue {view_name} existe déjà")
            return True
        except KeyError:
            logger.info(f"🆕 Vue {view_name} n'existe pas, création en cours...")
        
        # Créer le nouveau document de design
        view_doc = {
            "_id": design_doc_id,
            "language": "javascript",
            "views": {
                "by_date": {
                    "map": map_function
                }
            }
        }
        
        if reduce_function:
            view_doc["views"]["by_date"]["reduce"] = reduce_function
        
        db[design_doc_id] = view_doc
        logger.info(f"✅ Vue {view_name} créée avec succès")
        return True
        
    except couchdb.http.ResourceConflict:
        logger.warning(f"⚠️ Conflit lors de la création de la vue {view_name} (elle existe peut-être déjà)")
        # La vue existe probablement déjà, on continue
        return True
    except Exception as e:
        logger.error(f"❌ Erreur lors de la création de la vue {view_name}: {str(e)}")
        return False