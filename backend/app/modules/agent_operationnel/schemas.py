from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from enum import Enum


class EtatAgent(str, Enum):
    NON_PUBLIE = "Non publié"
    PUBLIE = "Publié"


class StatutAgent(str, Enum):
    EN_ATTENTE = "En attente"
    EN_COURS = "En cours"
    TERMINE = "Terminé"


class AgentOperationnelBase(BaseModel):
    nom: str
    description: str
    etat: EtatAgent = EtatAgent.NON_PUBLIE


class AgentOperationnelCreate(AgentOperationnelBase):
    pass


class AgentOperationnelUpdate(BaseModel):
    nom: Optional[str] = None
    description: Optional[str] = None
    etat: Optional[EtatAgent] = None


class AgentOperationnelResponse(AgentOperationnelBase):
    id: str
    date_execution: Optional[str] = None  # ISO string format
    statut: StatutAgent = StatutAgent.EN_ATTENTE
    createur: str
    derniere_modification_par: str
    membres: List[str]
    date_creation: str  # ISO string format
    date_derniere_modification: str  # ISO string format

    class Config:
        from_attributes = True


class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str
    timestamp: Optional[str] = None  # ISO string format


class ChatRequest(BaseModel):
    message: str
    agent_id: str


class ChatResponse(BaseModel):
    response: str
    results: List[dict] = []