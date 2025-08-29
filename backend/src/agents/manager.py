"""
Gestionnaire des agents IA avec DSPy
"""
import dspy
import asyncio
import logging
from typing import Dict, List, Optional, Any
from src.config import settings
from .base import AgentRole, Task, ResearchAgent, AnalysisAgent, WritingAgent, ValidationAgent

logger = logging.getLogger(__name__)


class AgentManager:
    """Gestionnaire central des agents IA"""
    
    def __init__(self, model_name: Optional[str] = None):
        # Configuration du modèle DSPy
        if settings.anthropic_api_key:
            # Utiliser Anthropic Claude
            model_name = model_name or settings.anthropic_model
            try:
                self.lm = dspy.Claude(
                    model=model_name,
                    api_key=settings.anthropic_api_key,
                    max_tokens=1000
                )
            except AttributeError:
                # Si Claude n'est pas disponible, utiliser LM générique
                self.lm = dspy.LM(
                    model=model_name,
                    api_key=settings.anthropic_api_key,
                    max_tokens=1000
                )
        elif settings.openai_api_key:
            # Fallback vers OpenAI si configuré
            model_name = model_name or settings.openai_model
            self.lm = dspy.OpenAI(
                model=model_name,
                api_key=settings.openai_api_key,
                max_tokens=1000
            )
        else:
            raise ValueError("Aucune clé API configurée (ANTHROPIC_API_KEY ou OPENAI_API_KEY)")
        
        dspy.settings.configure(lm=self.lm)
        
        # Initialisation des agents
        self.agents = {
            AgentRole.RESEARCHER: dspy.ChainOfThought(ResearchAgent),
            AgentRole.ANALYST: dspy.ChainOfThought(AnalysisAgent),
            AgentRole.WRITER: dspy.ChainOfThought(WritingAgent),
            AgentRole.VALIDATOR: dspy.ChainOfThought(ValidationAgent)
        }
        
        # Gestionnaire de tâches
        self.tasks: Dict[str, Task] = {}
        self.agent_status: Dict[AgentRole, str] = {
            role: "idle" for role in AgentRole if role != AgentRole.COORDINATOR
        }
        
        logger.info(f"AgentManager initialisé avec {len(self.agents)} agents")

    async def create_task(self, task: Task) -> str:
        """Crée une nouvelle tâche"""
        self.tasks[task.id] = task
        logger.info(f"Tâche créée: {task.id} - {task.description}")
        return task.id

    async def assign_task(self, task_id: str, agent_role: AgentRole) -> bool:
        """Assigne une tâche à un agent spécifique"""
        if task_id not in self.tasks:
            logger.error(f"Tâche {task_id} non trouvée")
            return False
            
        if agent_role not in self.agent_status or self.agent_status[agent_role] != "idle":
            logger.warning(f"Agent {agent_role.value} occupé")
            return False
            
        self.tasks[task_id].assigned_agent = agent_role.value
        self.tasks[task_id].status = "assigned"
        self.agent_status[agent_role] = "busy"
        
        logger.info(f"Tâche {task_id} assignée à {agent_role.value}")
        return True

    async def execute_research_task(self, task: Task) -> str:
        """Exécute une tâche de recherche"""
        agent = self.agents[AgentRole.RESEARCHER]
        
        try:
            result = agent(
                query=task.description,
                context="Recherche approfondie requise avec sources fiables"
            )
            return result.research_result
        except Exception as e:
            logger.error(f"Erreur lors de la recherche: {e}")
            return f"Erreur: {str(e)}"

    async def execute_analysis_task(self, task: Task, data: str) -> str:
        """Exécute une tâche d'analyse"""
        agent = self.agents[AgentRole.ANALYST]
        
        try:
            result = agent(
                data=data,
                analysis_type="Analyse complète avec recommandations"
            )
            return result.analysis_result
        except Exception as e:
            logger.error(f"Erreur lors de l'analyse: {e}")
            return f"Erreur: {str(e)}"

    async def execute_writing_task(self, task: Task, brief: str) -> str:
        """Exécute une tâche de rédaction"""
        agent = self.agents[AgentRole.WRITER]
        
        try:
            result = agent(
                content_brief=brief,
                tone="Professionnel et accessible"
            )
            return result.written_content
        except Exception as e:
            logger.error(f"Erreur lors de la rédaction: {e}")
            return f"Erreur: {str(e)}"

    async def execute_validation_task(self, task: Task, content: str) -> str:
        """Exécute une tâche de validation"""
        agent = self.agents[AgentRole.VALIDATOR]
        
        try:
            result = agent(
                content=content,
                criteria="Précision, clarté, cohérence et utilité"
            )
            return result.validation_result
        except Exception as e:
            logger.error(f"Erreur lors de la validation: {e}")
            return f"Erreur: {str(e)}"

    async def execute_task(self, task_id: str) -> bool:
        """Exécute une tâche assignée"""
        if task_id not in self.tasks:
            logger.error(f"Tâche {task_id} non trouvée")
            return False
            
        task = self.tasks[task_id]
        if task.status != "assigned":
            logger.error(f"Tâche {task_id} non assignée")
            return False
            
        # Vérifier les dépendances
        for dep_id in task.dependencies:
            if dep_id in self.tasks and self.tasks[dep_id].status != "completed":
                logger.warning(f"Dépendance {dep_id} non complétée pour tâche {task_id}")
                return False
        
        task.status = "executing"
        logger.info(f"Exécution de la tâche {task_id}")
        
        try:
            # Déterminer le type d'exécution basé sur le rôle de l'agent
            agent_role = AgentRole(task.assigned_agent)
            
            if agent_role == AgentRole.RESEARCHER:
                result = await self.execute_research_task(task)
            elif agent_role == AgentRole.ANALYST:
                result = await self.execute_analysis_task(task, task.description)
            elif agent_role == AgentRole.WRITER:
                result = await self.execute_writing_task(task, task.description)
            elif agent_role == AgentRole.VALIDATOR:
                result = await self.execute_validation_task(task, task.description)
            else:
                result = f"Type d'agent non supporté: {agent_role}"
            
            task.result = result
            task.status = "completed"
            self.agent_status[agent_role] = "idle"
            
            logger.info(f"Tâche {task_id} complétée avec succès")
            return True
            
        except Exception as e:
            task.status = "failed"
            task.result = f"Erreur: {str(e)}"
            agent_role = AgentRole(task.assigned_agent)
            if agent_role in self.agent_status:
                self.agent_status[agent_role] = "idle"
            
            logger.error(f"Échec de la tâche {task_id}: {e}")
            return False

    async def execute_workflow(self, tasks: List[Task]) -> Dict[str, Any]:
        """Exécute un workflow complexe avec plusieurs tâches"""
        workflow_results = {}
        
        # Créer toutes les tâches
        for task in tasks:
            await self.create_task(task)
        
        # Exécuter les tâches dans l'ordre de priorité et des dépendances
        remaining_tasks = [task.id for task in tasks]
        
        while remaining_tasks:
            executed_tasks = []
            
            for task_id in remaining_tasks:
                task = self.tasks[task_id]
                
                # Vérifier si les dépendances sont satisfaites
                dependencies_met = all(
                    dep_id not in self.tasks or self.tasks[dep_id].status == "completed"
                    for dep_id in task.dependencies
                )
                
                if dependencies_met:
                    # Trouver un agent approprié basé sur la description de la tâche
                    agent_role = self.determine_best_agent(task.description)
                    
                    if await self.assign_task(task_id, agent_role):
                        if await self.execute_task(task_id):
                            workflow_results[task_id] = {
                                "status": "completed",
                                "result": task.result,
                                "agent": agent_role.value
                            }
                            executed_tasks.append(task_id)
                        else:
                            workflow_results[task_id] = {
                                "status": "failed",
                                "result": task.result,
                                "agent": agent_role.value
                            }
                            executed_tasks.append(task_id)
            
            # Retirer les tâches exécutées
            for task_id in executed_tasks:
                remaining_tasks.remove(task_id)
            
            # Éviter une boucle infinie si aucune tâche ne peut être exécutée
            if not executed_tasks and remaining_tasks:
                logger.error("Impossible d'exécuter les tâches restantes")
                break
        
        return workflow_results

    def determine_best_agent(self, task_description: str) -> AgentRole:
        """Détermine le meilleur agent pour une tâche basée sur sa description"""
        description_lower = task_description.lower()
        
        if any(word in description_lower for word in ["recherche", "rechercher", "trouver", "information"]):
            return AgentRole.RESEARCHER
        elif any(word in description_lower for word in ["analyser", "analyse", "évaluer", "examiner"]):
            return AgentRole.ANALYST
        elif any(word in description_lower for word in ["écrire", "rédiger", "créer", "contenu"]):
            return AgentRole.WRITER
        elif any(word in description_lower for word in ["valider", "vérifier", "contrôler", "réviser"]):
            return AgentRole.VALIDATOR
        else:
            # Par défaut, utiliser l'agent de recherche
            return AgentRole.RESEARCHER

    def get_agent_status(self) -> Dict[str, str]:
        """Retourne le statut de tous les agents"""
        return {role.value: status for role, status in self.agent_status.items()}

    def get_task_status(self, task_id: str) -> Optional[Dict[str, Any]]:
        """Retourne le statut d'une tâche spécifique"""
        if task_id not in self.tasks:
            return None
            
        task = self.tasks[task_id]
        return {
            "id": task.id,
            "description": task.description,
            "status": task.status,
            "assigned_agent": task.assigned_agent,
            "result": task.result,
            "priority": task.priority
        }