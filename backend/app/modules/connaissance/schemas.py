from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from enum import Enum


class TypeConnaissance(str, Enum):
    TEXTE = "Texte"
    FICHIER = "Fichier"
    LIEN_BDD = "Lien base de données"


class ConnaissanceBase(BaseModel):
    nom: str
    type: TypeConnaissance
    contenu: Optional[str] = None
    fichier_path: Optional[str] = None
    lien_bdd: Optional[str] = None
    description: str


class ConnaissanceCreate(ConnaissanceBase):
    pass


class ConnaissanceUpdate(BaseModel):
    nom: Optional[str] = None
    type: Optional[TypeConnaissance] = None
    contenu: Optional[str] = None
    fichier_path: Optional[str] = None
    lien_bdd: Optional[str] = None
    description: Optional[str] = None


class ConnaissanceResponse(ConnaissanceBase):
    id: str
    createur: str
    derniere_modification_par: str
    membres: List[str]
    date_creation: datetime
    date_derniere_modification: datetime

    class Config:
        from_attributes = True