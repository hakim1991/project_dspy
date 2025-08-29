"""
Types d'agents : Opérationnels et Conversationnels
"""
import dspy
from enum import Enum
from dataclasses import dataclass
from typing import List, Optional, Dict, Any
from abc import ABC, abstractmethod


class AgentType(Enum):
    """Types d'agents disponibles"""
    OPERATIONAL = "operational"
    CONVERSATIONAL = "conversational"


class AgentRole(Enum):
    """Rôles d'agents opérationnels"""
    RESEARCHER = "researcher"
    ANALYST = "analyst"
    WRITER = "writer"
    VALIDATOR = "validator"
    DATA_PROCESSOR = "data_processor"
    FILE_MANAGER = "file_manager"
    API_CALLER = "api_caller"


class ConversationalRole(Enum):
    """Rôles d'agents conversationnels"""
    ASSISTANT = "assistant"
    ADVISOR = "advisor"
    MENTOR = "mentor"
    SUPPORT = "support"
    EXPERT = "expert"


@dataclass
class AgentConfig:
    """Configuration d'un agent"""
    id: str
    name: str
    agent_type: AgentType
    role: str
    description: str
    personality: Optional[str] = None
    knowledge_base_ids: List[str] = None
    max_tokens: int = 1000
    temperature: float = 0.7
    system_prompt: Optional[str] = None
    
    def __post_init__(self):
        if self.knowledge_base_ids is None:
            self.knowledge_base_ids = []


class BaseAgent(ABC):
    """Classe de base pour tous les agents"""
    
    def __init__(self, config: AgentConfig):
        self.config = config
        self.knowledge_base = []
        self._setup_agent()
    
    @abstractmethod
    def _setup_agent(self):
        """Configuration spécifique de l'agent"""
        pass
    
    @abstractmethod
    async def process(self, input_data: Any) -> Any:
        """Traitement principal de l'agent"""
        pass
    
    def load_knowledge_base(self, knowledge_data: List[Dict[str, Any]]):
        """Charge la base de connaissances de l'agent"""
        self.knowledge_base = knowledge_data
    
    def get_context(self) -> str:
        """Récupère le contexte de la base de connaissances"""
        if not self.knowledge_base:
            return ""
        
        context = "Base de connaissances:\n"
        for item in self.knowledge_base[:5]:  # Limite à 5 éléments
            context += f"- {item.get('title', '')}: {item.get('content', '')[:200]}...\n"
        return context


# Signatures DSPy pour agents opérationnels
class OperationalTaskSignature(dspy.Signature):
    """Signature pour tâches opérationnelles"""
    task_description: str = dspy.InputField(desc="Description de la tâche à effectuer")
    context: str = dspy.InputField(desc="Contexte et informations disponibles")
    knowledge_base: str = dspy.InputField(desc="Base de connaissances pertinente")
    task_result: str = dspy.OutputField(desc="Résultat de la tâche avec détails")
    next_steps: str = dspy.OutputField(desc="Prochaines étapes recommandées")


class ResearchTaskSignature(dspy.Signature):
    """Signature spécialisée pour la recherche"""
    query: str = dspy.InputField(desc="Requête de recherche")
    context: str = dspy.InputField(desc="Contexte de la recherche")
    knowledge_base: str = dspy.InputField(desc="Base de connaissances")
    research_result: str = dspy.OutputField(desc="Résultats détaillés de la recherche")
    sources: str = dspy.OutputField(desc="Sources et références utilisées")
    confidence_score: str = dspy.OutputField(desc="Score de confiance des résultats")


class AnalysisTaskSignature(dspy.Signature):
    """Signature pour l'analyse de données"""
    data: str = dspy.InputField(desc="Données à analyser")
    analysis_type: str = dspy.InputField(desc="Type d'analyse requis")
    knowledge_base: str = dspy.InputField(desc="Base de connaissances")
    analysis_result: str = dspy.OutputField(desc="Résultats de l'analyse")
    insights: str = dspy.OutputField(desc="Insights et recommandations")
    metrics: str = dspy.OutputField(desc="Métriques et statistiques")


# Signatures pour agents conversationnels
class ConversationalSignature(dspy.Signature):
    """Signature pour conversation naturelle"""
    user_message: str = dspy.InputField(desc="Message de l'utilisateur")
    conversation_history: str = dspy.InputField(desc="Historique de la conversation")
    personality: str = dspy.InputField(desc="Personnalité de l'agent")
    knowledge_base: str = dspy.InputField(desc="Base de connaissances")
    response: str = dspy.OutputField(desc="Réponse naturelle et adaptée")
    emotion: str = dspy.OutputField(desc="Émotion ou ton de la réponse")


class AdvisorSignature(dspy.Signature):
    """Signature pour agent conseiller"""
    problem: str = dspy.InputField(desc="Problème ou question posée")
    context: str = dspy.InputField(desc="Contexte de la situation")
    knowledge_base: str = dspy.InputField(desc="Base de connaissances")
    advice: str = dspy.OutputField(desc="Conseil personnalisé et détaillé")
    action_plan: str = dspy.OutputField(desc="Plan d'action recommandé")
    resources: str = dspy.OutputField(desc="Ressources et références utiles")


class OperationalAgent(BaseAgent):
    """Agent opérationnel pour exécuter des tâches"""
    
    def _setup_agent(self):
        """Configuration de l'agent opérationnel"""
        role_signatures = {
            AgentRole.RESEARCHER.value: ResearchTaskSignature,
            AgentRole.ANALYST.value: AnalysisTaskSignature,
            AgentRole.WRITER.value: OperationalTaskSignature,
            AgentRole.VALIDATOR.value: OperationalTaskSignature,
            AgentRole.DATA_PROCESSOR.value: AnalysisTaskSignature,
            AgentRole.FILE_MANAGER.value: OperationalTaskSignature,
            AgentRole.API_CALLER.value: OperationalTaskSignature,
        }
        
        signature = role_signatures.get(self.config.role, OperationalTaskSignature)
        self.dspy_agent = dspy.ChainOfThought(signature)
        
        # Configuration du système prompt
        if self.config.system_prompt:
            self.system_prompt = self.config.system_prompt
        else:
            self.system_prompt = f"""
            Tu es un agent opérationnel spécialisé en {self.config.role}.
            Ton rôle : {self.config.description}
            Tu dois exécuter les tâches de manière efficace et précise.
            Utilise la base de connaissances pour améliorer tes réponses.
            """
    
    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Traitement d'une tâche opérationnelle"""
        context = self.get_context()
        
        # Adaptation selon le rôle
        if self.config.role == AgentRole.RESEARCHER.value:
            result = self.dspy_agent(
                query=input_data.get('task_description', ''),
                context=input_data.get('context', ''),
                knowledge_base=context
            )
            return {
                'result': result.research_result,
                'sources': result.sources,
                'confidence_score': result.confidence_score,
                'agent_id': self.config.id,
                'type': 'operational'
            }
        
        elif self.config.role == AgentRole.ANALYST.value:
            result = self.dspy_agent(
                data=input_data.get('data', input_data.get('task_description', '')),
                analysis_type=input_data.get('analysis_type', 'general'),
                knowledge_base=context
            )
            return {
                'result': result.analysis_result,
                'insights': result.insights,
                'metrics': result.metrics,
                'agent_id': self.config.id,
                'type': 'operational'
            }
        
        else:
            # Tâche générique
            result = self.dspy_agent(
                task_description=input_data.get('task_description', ''),
                context=input_data.get('context', ''),
                knowledge_base=context
            )
            return {
                'result': result.task_result,
                'next_steps': result.next_steps,
                'agent_id': self.config.id,
                'type': 'operational'
            }


class ConversationalAgent(BaseAgent):
    """Agent conversationnel pour interactions naturelles"""
    
    def _setup_agent(self):
        """Configuration de l'agent conversationnel"""
        role_signatures = {
            ConversationalRole.ASSISTANT.value: ConversationalSignature,
            ConversationalRole.ADVISOR.value: AdvisorSignature,
            ConversationalRole.MENTOR.value: AdvisorSignature,
            ConversationalRole.SUPPORT.value: ConversationalSignature,
            ConversationalRole.EXPERT.value: AdvisorSignature,
        }
        
        signature = role_signatures.get(self.config.role, ConversationalSignature)
        self.dspy_agent = dspy.ChainOfThought(signature)
        
        # Personnalité par défaut
        if not self.config.personality:
            personalities = {
                ConversationalRole.ASSISTANT.value: "Serviable, poli et efficace",
                ConversationalRole.ADVISOR.value: "Sage, réfléchi et expérimenté",
                ConversationalRole.MENTOR.value: "Bienveillant, pédagogue et encourageant",
                ConversationalRole.SUPPORT.value: "Empathique, patient et rassurant",
                ConversationalRole.EXPERT.value: "Compétent, précis et technique",
            }
            self.config.personality = personalities.get(self.config.role, "Professionnel et aimable")
    
    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Traitement d'une conversation"""
        context = self.get_context()
        
        if self.config.role in [ConversationalRole.ADVISOR.value, ConversationalRole.MENTOR.value, ConversationalRole.EXPERT.value]:
            # Mode conseiller
            result = self.dspy_agent(
                problem=input_data.get('message', ''),
                context=input_data.get('context', ''),
                knowledge_base=context
            )
            return {
                'response': result.advice,
                'action_plan': result.action_plan,
                'resources': result.resources,
                'agent_id': self.config.id,
                'type': 'conversational',
                'personality': self.config.personality
            }
        
        else:
            # Mode conversationnel standard
            result = self.dspy_agent(
                user_message=input_data.get('message', ''),
                conversation_history=input_data.get('history', ''),
                personality=self.config.personality,
                knowledge_base=context
            )
            return {
                'response': result.response,
                'emotion': result.emotion,
                'agent_id': self.config.id,
                'type': 'conversational',
                'personality': self.config.personality
            }