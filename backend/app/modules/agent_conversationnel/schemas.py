from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from enum import Enum


class EtatAgent(str, Enum):
    NON_PUBLIE = "Non publié"
    PUBLIE = "Publié"


class AgentConversationnelBase(BaseModel):
    nom: str
    description: str
    etat: EtatAgent = EtatAgent.NON_PUBLIE


class AgentConversationnelCreate(AgentConversationnelBase):
    pass


class AgentConversationnelUpdate(BaseModel):
    nom: Optional[str] = None
    description: Optional[str] = None
    etat: Optional[EtatAgent] = None


class AgentConversationnelResponse(AgentConversationnelBase):
    id: str
    createur: str
    derniere_modification_par: str
    membres: List[str]
    date_creation: datetime
    date_derniere_modification: datetime

    class Config:
        from_attributes = True