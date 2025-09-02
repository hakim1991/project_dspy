from pydantic import BaseModel
from typing import Optional
from enum import Enum


class ModeleIA(str, Enum):
    CLAUDE_SONNET = "anthropic/claude-sonnet-4-20250514"


class ConfigurationBase(BaseModel):
    modele_ia: ModeleIA = ModeleIA.CLAUDE_SONNET
    cle_api: str
    prompt_systeme: str = "Tu es un assistant IA utile et bienveillant."
    temperature: float = 0.7
    tokens_maximum: int = 4000


class ConfigurationCreate(ConfigurationBase):
    pass


class ConfigurationUpdate(BaseModel):
    modele_ia: Optional[ModeleIA] = None
    cle_api: Optional[str] = None
    prompt_systeme: Optional[str] = None
    temperature: Optional[float] = None
    tokens_maximum: Optional[int] = None


class ConfigurationResponse(ConfigurationBase):
    id: str

    class Config:
        from_attributes = True