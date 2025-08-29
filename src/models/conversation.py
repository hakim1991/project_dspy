"""
Modèles MongoDB pour les conversations
"""
from datetime import datetime
from typing import List, Optional, Dict, Any, Annotated
from pydantic import BaseModel, Field, BeforeValidator, ConfigDict
from bson import ObjectId


def validate_object_id(v: Any) -> ObjectId:
    """Validateur pour ObjectId MongoDB"""
    if isinstance(v, ObjectId):
        return v
    if isinstance(v, str) and ObjectId.is_valid(v):
        return ObjectId(v)
    raise ValueError(f"Invalid ObjectId: {v}")


# Type annoté simple pour ObjectId
PyObjectId = Annotated[ObjectId, BeforeValidator(validate_object_id)]


class Message(BaseModel):
    """Modèle pour un message dans une conversation"""
    role: str = Field(..., description="Rôle du message (user, assistant, agent)")
    content: str = Field(..., description="Contenu du message")
    agent_type: Optional[str] = Field(None, description="Type d'agent qui a généré le message")
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict)


class TaskResult(BaseModel):
    """Modèle pour le résultat d'une tâche"""
    task_id: str
    task_description: str
    agent_role: str
    status: str
    result: Optional[str] = None
    execution_time: Optional[float] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class Conversation(BaseModel):
    """Modèle pour une conversation complète"""
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={ObjectId: str}
    )
    
    id: PyObjectId = Field(default_factory=ObjectId, alias="_id")
    session_id: str = Field(..., description="Identifiant unique de la session")
    title: Optional[str] = Field(None, description="Titre de la conversation")
    messages: List[Message] = Field(default_factory=list)
    task_results: List[TaskResult] = Field(default_factory=list)
    workflow_ids: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict)


class ConversationCreate(BaseModel):
    """Modèle pour créer une nouvelle conversation"""
    session_id: str
    title: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class ConversationUpdate(BaseModel):
    """Modèle pour mettre à jour une conversation"""
    title: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class MessageCreate(BaseModel):
    """Modèle pour créer un nouveau message"""
    role: str
    content: str
    agent_type: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class TaskResultCreate(BaseModel):
    """Modèle pour créer un résultat de tâche"""
    task_id: str
    task_description: str
    agent_role: str
    status: str
    result: Optional[str] = None
    execution_time: Optional[float] = None