from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class EspaceTravailBase(BaseModel):
    nom: str
    description: str


class EspaceTravailCreate(EspaceTravailBase):
    pass


class EspaceTravailUpdate(BaseModel):
    nom: Optional[str] = None
    description: Optional[str] = None


class EspaceTravailResponse(EspaceTravailBase):
    id: str
    createur: str
    derniere_modification_par: str
    membres: List[str]
    date_creation: datetime
    date_derniere_modification: datetime

    class Config:
        from_attributes = True