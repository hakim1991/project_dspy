from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from enum import Enum


class FrequencePlanification(str, Enum):
    UNE_SEULE_FOIS = "Une seule fois"
    QUOTIDIEN = "Quotidien"
    HEBDOMADAIRE = "Hebdomadaire"
    MENSUEL = "Mensuel"
    CRON = "CRON"


class StatutPlanification(str, Enum):
    ACTIF = "Actif"
    INACTIF = "Inactif"


class PlanificationBase(BaseModel):
    nom: str
    agent_operationnel_id: str
    date_heure_debut: datetime
    frequence: FrequencePlanification
    statut: StatutPlanification = StatutPlanification.ACTIF
    cron_expression: Optional[str] = None  # Required when frequence is CRON


class PlanificationCreate(PlanificationBase):
    pass


class PlanificationUpdate(BaseModel):
    nom: Optional[str] = None
    agent_operationnel_id: Optional[str] = None
    date_heure_debut: Optional[datetime] = None
    frequence: Optional[FrequencePlanification] = None
    statut: Optional[StatutPlanification] = None
    cron_expression: Optional[str] = None


class PlanificationResponse(PlanificationBase):
    id: str
    derniere_execution: Optional[datetime] = None
    prochaine_execution: Optional[datetime] = None
    createur: str
    derniere_modification_par: str
    membres: List[str]
    date_creation: datetime
    date_derniere_modification: datetime

    class Config:
        from_attributes = True


class ExecutionHistoryResponse(BaseModel):
    id: str
    planification_id: str
    date_execution: datetime
    statut: str  # "success", "error", "cancelled"
    message: Optional[str] = None
    resultat: Optional[dict] = None
    duree_execution: Optional[float] = None  # in seconds

    class Config:
        from_attributes = True