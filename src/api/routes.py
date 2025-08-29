"""
Routes FastAPI pour l'API des agents
"""
import uuid
from datetime import datetime
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel

from src.agents import AgentManager, AgnoOrchestrator, Task
from src.database import get_database, ConversationRepository
from src.models import (
    ConversationCreate, 
    ConversationUpdate,
    MessageCreate, 
    TaskResultCreate
)

router = APIRouter()

# Instances globales
agent_manager = None
orchestrator = None
conversation_repo = None


async def get_agent_manager():
    """Dépendance pour obtenir l'instance du gestionnaire d'agents"""
    global agent_manager
    if agent_manager is None:
        agent_manager = AgentManager()
    return agent_manager


async def get_orchestrator():
    """Dépendance pour obtenir l'instance de l'orchestrateur"""
    global orchestrator, agent_manager
    if orchestrator is None:
        if agent_manager is None:
            agent_manager = AgentManager()
        orchestrator = AgnoOrchestrator(agent_manager)
    return orchestrator


async def get_conversation_repository():
    """Dépendance pour obtenir le repository des conversations"""
    global conversation_repo
    if conversation_repo is None:
        db = await get_database()
        conversation_repo = ConversationRepository(db)
    return conversation_repo


class ChatMessage(BaseModel):
    """Modèle pour les messages de chat"""
    message: str
    session_id: Optional[str] = None


class WorkflowRequest(BaseModel):
    """Modèle pour les requêtes de workflow"""
    topic: str
    session_id: Optional[str] = None


class CustomWorkflowRequest(BaseModel):
    """Modèle pour les workflows personnalisés"""
    tasks: List[Dict[str, Any]]
    session_id: Optional[str] = None


@router.post("/chat")
async def chat_with_agent(
    request: ChatMessage,
    orchestrator: AgnoOrchestrator = Depends(get_orchestrator),
    conv_repo: ConversationRepository = Depends(get_conversation_repository)
):
    """Envoie un message à l'agent et retourne la réponse"""
    try:
        # Générer ou utiliser session_id
        session_id = request.session_id or str(uuid.uuid4())
        
        # Récupérer ou créer la conversation
        conversation = await conv_repo.get_conversation_by_session_id(session_id)
        if not conversation:
            conv_data = ConversationCreate(
                session_id=session_id,
                title=f"Chat - {request.message[:50]}..."
            )
            conversation = await conv_repo.create_conversation(conv_data)
        
        # Ajouter le message utilisateur
        user_message = MessageCreate(
            role="user",
            content=request.message
        )
        await conv_repo.add_message(str(conversation.id), user_message)
        
        # Exécuter la tâche avec l'agent
        result = await orchestrator.execute_simple_task(request.message)
        
        # Ajouter la réponse de l'agent
        agent_message = MessageCreate(
            role="assistant",
            content=result["result"] or "Aucune réponse générée",
            agent_type=result["agent"]
        )
        await conv_repo.add_message(str(conversation.id), agent_message)
        
        # Enregistrer le résultat de la tâche
        task_result = TaskResultCreate(
            task_id=result["task_id"],
            task_description=request.message,
            agent_role=result["agent"],
            status=result["status"],
            result=result["result"]
        )
        await conv_repo.add_task_result(str(conversation.id), task_result)
        
        return {
            "response": result["result"],
            "agent": result["agent"],
            "session_id": session_id,
            "conversation_id": str(conversation.id)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors du chat: {str(e)}")


@router.post("/workflow/research")
async def create_research_workflow(
    request: WorkflowRequest,
    orchestrator: AgnoOrchestrator = Depends(get_orchestrator),
    conv_repo: ConversationRepository = Depends(get_conversation_repository)
):
    """Crée et exécute un workflow de recherche"""
    try:
        # Générer ou utiliser session_id
        session_id = request.session_id or str(uuid.uuid4())
        
        # Récupérer ou créer la conversation
        conversation = await conv_repo.get_conversation_by_session_id(session_id)
        if not conversation:
            conv_data = ConversationCreate(
                session_id=session_id,
                title=f"Recherche - {request.topic}"
            )
            conversation = await conv_repo.create_conversation(conv_data)
        
        # Créer le workflow
        workflow_id = await orchestrator.create_research_workflow(request.topic)
        
        # Ajouter le workflow_id à la conversation
        await conv_repo.add_workflow_id(str(conversation.id), workflow_id)
        
        # Exécuter le workflow
        results = await orchestrator.execute_workflow(workflow_id)
        
        # Enregistrer les résultats
        for task_id, task_result in results.get("results", {}).items():
            task_result_create = TaskResultCreate(
                task_id=task_id,
                task_description=f"Workflow task: {task_id}",
                agent_role=task_result["agent"],
                status=task_result["status"],
                result=task_result["result"]
            )
            await conv_repo.add_task_result(str(conversation.id), task_result_create)
        
        return {
            "workflow_id": workflow_id,
            "session_id": session_id,
            "conversation_id": str(conversation.id),
            "results": results
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors du workflow: {str(e)}")


@router.post("/workflow/custom")
async def create_custom_workflow(
    request: CustomWorkflowRequest,
    orchestrator: AgnoOrchestrator = Depends(get_orchestrator),
    conv_repo: ConversationRepository = Depends(get_conversation_repository)
):
    """Crée et exécute un workflow personnalisé"""
    try:
        # Générer ou utiliser session_id
        session_id = request.session_id or str(uuid.uuid4())
        
        # Récupérer ou créer la conversation
        conversation = await conv_repo.get_conversation_by_session_id(session_id)
        if not conversation:
            conv_data = ConversationCreate(
                session_id=session_id,
                title="Workflow personnalisé"
            )
            conversation = await conv_repo.create_conversation(conv_data)
        
        # Créer le workflow
        workflow_id = await orchestrator.create_custom_workflow(request.tasks)
        
        # Ajouter le workflow_id à la conversation
        await conv_repo.add_workflow_id(str(conversation.id), workflow_id)
        
        # Exécuter le workflow
        results = await orchestrator.execute_workflow(workflow_id)
        
        # Enregistrer les résultats
        for task_id, task_result in results.get("results", {}).items():
            task_result_create = TaskResultCreate(
                task_id=task_id,
                task_description=f"Custom workflow task: {task_id}",
                agent_role=task_result["agent"],
                status=task_result["status"],
                result=task_result["result"]
            )
            await conv_repo.add_task_result(str(conversation.id), task_result_create)
        
        return {
            "workflow_id": workflow_id,
            "session_id": session_id,
            "conversation_id": str(conversation.id),
            "results": results
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors du workflow personnalisé: {str(e)}")


@router.get("/agents/status")
async def get_agents_status(manager: AgentManager = Depends(get_agent_manager)):
    """Retourne le statut de tous les agents"""
    return manager.get_agent_status()


@router.get("/metrics")
async def get_metrics(orchestrator: AgnoOrchestrator = Depends(get_orchestrator)):
    """Retourne les métriques de performance"""
    return orchestrator.get_metrics()


@router.get("/workflows")
async def get_workflows(orchestrator: AgnoOrchestrator = Depends(get_orchestrator)):
    """Retourne la liste des workflows disponibles"""
    return {"workflows": orchestrator.get_available_workflows()}


@router.get("/workflow/{workflow_id}/status")
async def get_workflow_status(workflow_id: str, orchestrator: AgnoOrchestrator = Depends(get_orchestrator)):
    """Retourne le statut d'un workflow spécifique"""
    status = orchestrator.get_workflow_status(workflow_id)
    if not status:
        raise HTTPException(status_code=404, detail="Workflow non trouvé")
    return status


@router.get("/conversations")
async def get_conversations(
    skip: int = 0,
    limit: int = 10,
    conv_repo: ConversationRepository = Depends(get_conversation_repository)
):
    """Retourne la liste des conversations"""
    conversations = await conv_repo.get_conversations(skip=skip, limit=limit)
    return [
        {
            "id": str(conv.id),
            "session_id": conv.session_id,
            "title": conv.title,
            "created_at": conv.created_at,
            "updated_at": conv.updated_at,
            "messages_count": len(conv.messages),
            "tasks_count": len(conv.task_results)
        }
        for conv in conversations
    ]


@router.get("/conversations/{conversation_id}")
async def get_conversation(
    conversation_id: str,
    conv_repo: ConversationRepository = Depends(get_conversation_repository)
):
    """Retourne une conversation spécifique"""
    conversation = await conv_repo.get_conversation_by_id(conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation non trouvée")
    
    return {
        "id": str(conversation.id),
        "session_id": conversation.session_id,
        "title": conversation.title,
        "messages": conversation.messages,
        "task_results": conversation.task_results,
        "workflow_ids": conversation.workflow_ids,
        "created_at": conversation.created_at,
        "updated_at": conversation.updated_at
    }