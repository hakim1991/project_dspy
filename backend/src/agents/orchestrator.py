"""
Orchestrateur Agno pour la gestion avancée des agents
"""
import asyncio
import logging
from typing import Dict, List, Optional, Any
from .base import Task
from .manager import AgentManager

logger = logging.getLogger(__name__)


class AgnoOrchestrator:
    """Orchestrateur Agno pour la gestion avancée des agents"""
    
    def __init__(self, agent_manager: AgentManager):
        self.agent_manager = agent_manager
        self.workflows = {}
        self.metrics = {
            "tasks_completed": 0,
            "tasks_failed": 0,
            "average_execution_time": 0
        }

    async def create_research_workflow(self, topic: str) -> str:
        """Crée un workflow de recherche complet"""
        workflow_id = f"research_workflow_{len(self.workflows)}"
        
        tasks = [
            Task(
                id=f"{workflow_id}_research",
                description=f"Rechercher des informations détaillées sur: {topic}",
                priority=1
            ),
            Task(
                id=f"{workflow_id}_analysis",
                description=f"Analyser les informations trouvées sur {topic}",
                priority=2,
                dependencies=[f"{workflow_id}_research"]
            ),
            Task(
                id=f"{workflow_id}_summary",
                description=f"Créer un résumé structuré des résultats sur {topic}",
                priority=3,
                dependencies=[f"{workflow_id}_analysis"]
            ),
            Task(
                id=f"{workflow_id}_validation",
                description=f"Valider la qualité et l'exactitude du résumé sur {topic}",
                priority=4,
                dependencies=[f"{workflow_id}_summary"]
            )
        ]
        
        self.workflows[workflow_id] = tasks
        return workflow_id
    
    async def create_custom_workflow(self, tasks: List[Dict[str, Any]]) -> str:
        """Crée un workflow personnalisé"""
        workflow_id = f"custom_workflow_{len(self.workflows)}"
        
        task_objects = []
        for task_data in tasks:
            task = Task(
                id=f"{workflow_id}_{task_data.get('id', len(task_objects))}",
                description=task_data['description'],
                priority=task_data.get('priority', 1),
                dependencies=task_data.get('dependencies', [])
            )
            task_objects.append(task)
        
        self.workflows[workflow_id] = task_objects
        return workflow_id

    async def execute_workflow(self, workflow_id: str) -> Dict[str, Any]:
        """Exécute un workflow enregistré"""
        if workflow_id not in self.workflows:
            return {"error": f"Workflow {workflow_id} non trouvé"}
        
        tasks = self.workflows[workflow_id]
        results = await self.agent_manager.execute_workflow(tasks)
        
        # Mettre à jour les métriques
        completed = sum(1 for r in results.values() if r["status"] == "completed")
        failed = sum(1 for r in results.values() if r["status"] == "failed")
        
        self.metrics["tasks_completed"] += completed
        self.metrics["tasks_failed"] += failed
        
        return {
            "workflow_id": workflow_id,
            "results": results,
            "summary": {
                "total_tasks": len(tasks),
                "completed": completed,
                "failed": failed,
                "success_rate": completed / len(tasks) * 100 if tasks else 0
            }
        }

    async def execute_simple_task(self, description: str) -> Dict[str, Any]:
        """Exécute une tâche simple sans workflow"""
        task_id = f"simple_task_{len(self.agent_manager.tasks)}"
        task = Task(
            id=task_id,
            description=description,
            priority=1
        )
        
        # Créer et exécuter la tâche
        await self.agent_manager.create_task(task)
        agent_role = self.agent_manager.determine_best_agent(description)
        
        success = False
        if await self.agent_manager.assign_task(task_id, agent_role):
            success = await self.agent_manager.execute_task(task_id)
        
        # Mettre à jour les métriques
        if success:
            self.metrics["tasks_completed"] += 1
            status = "completed"
        else:
            self.metrics["tasks_failed"] += 1
            status = "failed"
        
        return {
            "task_id": task_id,
            "status": status,
            "result": task.result,
            "agent": agent_role.value
        }

    def get_workflow_status(self, workflow_id: str) -> Optional[Dict[str, Any]]:
        """Retourne le statut d'un workflow"""
        if workflow_id not in self.workflows:
            return None
        
        tasks = self.workflows[workflow_id]
        task_statuses = []
        
        for task in tasks:
            task_status = self.agent_manager.get_task_status(task.id)
            if task_status:
                task_statuses.append(task_status)
        
        return {
            "workflow_id": workflow_id,
            "total_tasks": len(tasks),
            "tasks": task_statuses
        }

    def get_metrics(self) -> Dict[str, Any]:
        """Retourne les métriques de performance"""
        return self.metrics.copy()
    
    def get_available_workflows(self) -> List[str]:
        """Retourne la liste des workflows disponibles"""
        return list(self.workflows.keys())