from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


class BaseMetadata(BaseModel):
    createur: str
    derniere_modification_par: str
    membres: List[str] = []
    date_creation: datetime
    date_derniere_modification: datetime


def create_metadata(user_id: str, membres: List[str] = None) -> dict:
    now = datetime.utcnow()
    return {
        "createur": user_id,
        "derniere_modification_par": user_id,
        "membres": membres or [user_id],
        "date_creation": now,
        "date_derniere_modification": now
    }


def update_metadata(current_metadata: dict, user_id: str) -> dict:
    current_metadata["derniere_modification_par"] = user_id
    current_metadata["date_derniere_modification"] = datetime.utcnow()
    return current_metadata


def check_user_access(metadata: dict, user_id: str, user_role: str = "user") -> bool:
    if user_role == "administrateur":
        return True
    return user_id in metadata.get("membres", []) or user_id == metadata.get("createur")