from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from enum import Enum


class MethodeHTTP(str, Enum):
    GET = "GET"
    POST = "POST"
    PUT = "PUT"
    DELETE = "DELETE"


class StatutEndpoint(str, Enum):
    ACTIF = "Actif"
    INACTIF = "Inactif"
    ERREUR = "Erreur"


class PointTerminaisonBase(BaseModel):
    nom: str
    url: str
    methode: MethodeHTTP
    capacites: str
    cle_authentification: Optional[str] = None


class PointTerminaisonCreate(PointTerminaisonBase):
    pass


class PointTerminaisonUpdate(BaseModel):
    nom: Optional[str] = None
    url: Optional[str] = None
    methode: Optional[MethodeHTTP] = None
    capacites: Optional[str] = None
    cle_authentification: Optional[str] = None


class PointTerminaisonResponse(PointTerminaisonBase):
    id: str
    statut: StatutEndpoint = StatutEndpoint.ACTIF
    derniere_verification: Optional[datetime] = None
    createur: str
    derniere_modification_par: str
    membres: List[str]
    date_creation: datetime
    date_derniere_modification: datetime

    class Config:
        from_attributes = True


class TestEndpointRequest(BaseModel):
    data: Optional[dict] = None
    headers: Optional[dict] = None
    params: Optional[dict] = None