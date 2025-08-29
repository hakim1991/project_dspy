"""
Classes de base pour les agents DSPy
"""
import dspy
from enum import Enum
from dataclasses import dataclass
from typing import List, Optional


class AgentRole(Enum):
    """Définit les différents rôles d'agents disponibles"""
    RESEARCHER = "researcher"
    ANALYST = "analyst"
    WRITER = "writer"
    COORDINATOR = "coordinator"
    VALIDATOR = "validator"


@dataclass
class Task:
    """Représente une tâche à accomplir par un agent"""
    id: str
    description: str
    priority: int
    status: str = "pending"
    result: Optional[str] = None
    assigned_agent: Optional[str] = None
    dependencies: List[str] = None
    
    def __post_init__(self):
        if self.dependencies is None:
            self.dependencies = []


class ResearchAgent(dspy.Signature):
    """Agent spécialisé dans la recherche d'informations"""
    query: str = dspy.InputField(desc="Requête de recherche")
    context: str = dspy.InputField(desc="Contexte de la recherche")
    research_result: str = dspy.OutputField(desc="Résultat de la recherche avec sources")


class AnalysisAgent(dspy.Signature):
    """Agent spécialisé dans l'analyse de données"""
    data: str = dspy.InputField(desc="Données à analyser")
    analysis_type: str = dspy.InputField(desc="Type d'analyse requis")
    analysis_result: str = dspy.OutputField(desc="Résultat de l'analyse avec insights")


class WritingAgent(dspy.Signature):
    """Agent spécialisé dans la rédaction"""
    content_brief: str = dspy.InputField(desc="Brief du contenu à rédiger")
    tone: str = dspy.InputField(desc="Ton et style souhaités")
    written_content: str = dspy.OutputField(desc="Contenu rédigé")


class ValidationAgent(dspy.Signature):
    """Agent spécialisé dans la validation de contenu"""
    content: str = dspy.InputField(desc="Contenu à valider")
    criteria: str = dspy.InputField(desc="Critères de validation")
    validation_result: str = dspy.OutputField(desc="Résultat de la validation avec recommandations")