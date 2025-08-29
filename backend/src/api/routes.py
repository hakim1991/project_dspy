"""
Routes FastAPI pour l'API des agents
"""
import uuid
from datetime import datetime
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel

from src.agents import AgentManager, AgnoOrchestrator, Task
from src.agents.agent_types import AgentConfig, AgentType, AgentRole, ConversationalRole, OperationalAgent, ConversationalAgent
from src.knowledge.knowledge_base import KnowledgeBaseManager, KnowledgeItem, KnowledgeSource, APIKnowledgeConfig, TEST_KNOWLEDGE_DATA
from src.database import get_database, ConversationRepository
from src.database.config_repository import ConfigurationRepository
from src.models import (
    ConversationCreate, 
    ConversationUpdate,
    MessageCreate, 
    TaskResultCreate
)
from src.models.configuration import (
    Configuration,
    ConfigurationCreate,
    ConfigurationUpdate,
    ConfigurationResponse
)

router = APIRouter()

# Instances globales
agent_manager = None
orchestrator = None
conversation_repo = None
knowledge_manager = None
config_repository = None
operational_agents = {}
conversational_agents = {}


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


async def get_knowledge_manager():
    """Dépendance pour obtenir le gestionnaire de base de connaissances"""
    global knowledge_manager
    if knowledge_manager is None:
        db = await get_database()
        knowledge_manager = KnowledgeBaseManager(db)
    return knowledge_manager


async def get_config_repository():
    """Dépendance pour obtenir le repository de configuration"""
    global config_repository
    if config_repository is None:
        db = await get_database()
        config_repository = ConfigurationRepository(db)
    return config_repository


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


class AgentCreateRequest(BaseModel):
    """Modèle pour créer un agent"""
    name: str
    agent_type: str  # "operational" ou "conversational"
    role: str
    description: str
    personality: Optional[str] = None
    knowledge_base_ids: List[str] = []
    max_tokens: int = 1000
    temperature: float = 0.7
    system_prompt: Optional[str] = None


class AgentTaskRequest(BaseModel):
    """Modèle pour envoyer une tâche à un agent"""
    agent_id: str
    task_description: Optional[str] = None
    message: Optional[str] = None
    context: Optional[str] = None
    data: Optional[str] = None
    analysis_type: Optional[str] = None
    history: Optional[str] = None
    session_id: Optional[str] = None


class KnowledgeCreateRequest(BaseModel):
    """Modèle pour créer un élément de connaissance"""
    title: str
    content: str
    category: str
    tags: List[str] = []
    metadata: Dict[str, Any] = {}


class KnowledgeSearchRequest(BaseModel):
    """Modèle pour rechercher dans la base de connaissances"""
    query: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    limit: int = 10


class APIKnowledgeRequest(BaseModel):
    """Modèle pour configurer une source API"""
    source_name: str
    url: str
    headers: Dict[str, str] = {}
    method: str = "GET"
    params: Dict[str, Any] = {}
    auth_token: Optional[str] = None
    category: str = "api_data"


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


# ===== ROUTES POUR LES AGENTS =====

@router.post("/agents/operational")
async def create_operational_agent(request: AgentCreateRequest):
    """Crée un nouvel agent opérationnel"""
    try:
        agent_id = str(uuid.uuid4())
        
        # Vérifier que le rôle est valide pour un agent opérationnel
        valid_roles = [role.value for role in AgentRole]
        if request.role not in valid_roles:
            raise HTTPException(status_code=400, detail=f"Rôle invalide. Rôles valides: {valid_roles}")
        
        config = AgentConfig(
            id=agent_id,
            name=request.name,
            agent_type=AgentType.OPERATIONAL,
            role=request.role,
            description=request.description,
            personality=request.personality,
            knowledge_base_ids=request.knowledge_base_ids,
            max_tokens=request.max_tokens,
            temperature=request.temperature,
            system_prompt=request.system_prompt
        )
        
        agent = OperationalAgent(config)
        
        # Charger la base de connaissances si spécifiée
        if request.knowledge_base_ids:
            knowledge_mgr = await get_knowledge_manager()
            knowledge_data = []
            for kb_id in request.knowledge_base_ids:
                kb_item = await knowledge_mgr.get_knowledge_item(kb_id)
                if kb_item:
                    knowledge_data.append(kb_item.to_dict())
            agent.load_knowledge_base(knowledge_data)
        
        operational_agents[agent_id] = agent
        
        return {
            "agent_id": agent_id,
            "name": config.name,
            "type": "operational",
            "role": config.role,
            "description": config.description,
            "status": "created"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la création de l'agent: {str(e)}")


@router.post("/agents/conversational")
async def create_conversational_agent(request: AgentCreateRequest):
    """Crée un nouvel agent conversationnel"""
    try:
        agent_id = str(uuid.uuid4())
        
        # Vérifier que le rôle est valide pour un agent conversationnel
        valid_roles = [role.value for role in ConversationalRole]
        if request.role not in valid_roles:
            raise HTTPException(status_code=400, detail=f"Rôle invalide. Rôles valides: {valid_roles}")
        
        config = AgentConfig(
            id=agent_id,
            name=request.name,
            agent_type=AgentType.CONVERSATIONAL,
            role=request.role,
            description=request.description,
            personality=request.personality,
            knowledge_base_ids=request.knowledge_base_ids,
            max_tokens=request.max_tokens,
            temperature=request.temperature,
            system_prompt=request.system_prompt
        )
        
        agent = ConversationalAgent(config)
        
        # Charger la base de connaissances si spécifiée
        if request.knowledge_base_ids:
            knowledge_mgr = await get_knowledge_manager()
            knowledge_data = []
            for kb_id in request.knowledge_base_ids:
                kb_item = await knowledge_mgr.get_knowledge_item(kb_id)
                if kb_item:
                    knowledge_data.append(kb_item.to_dict())
            agent.load_knowledge_base(knowledge_data)
        
        conversational_agents[agent_id] = agent
        
        return {
            "agent_id": agent_id,
            "name": config.name,
            "type": "conversational",
            "role": config.role,
            "description": config.description,
            "personality": config.personality,
            "status": "created"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la création de l'agent: {str(e)}")


@router.get("/agents/list")
async def list_agents():
    """Liste tous les agents créés"""
    agents = []
    
    # Agents opérationnels
    for agent_id, agent in operational_agents.items():
        agents.append({
            "id": agent_id,
            "name": agent.config.name,
            "type": "operational",
            "role": agent.config.role,
            "description": agent.config.description,
            "knowledge_base_count": len(agent.knowledge_base)
        })
    
    # Agents conversationnels
    for agent_id, agent in conversational_agents.items():
        agents.append({
            "id": agent_id,
            "name": agent.config.name,
            "type": "conversational",
            "role": agent.config.role,
            "description": agent.config.description,
            "personality": agent.config.personality,
            "knowledge_base_count": len(agent.knowledge_base)
        })
    
    return {"agents": agents}


@router.post("/agents/task")
async def execute_agent_task(request: AgentTaskRequest):
    """Exécute une tâche avec un agent spécifique"""
    try:
        # Chercher l'agent dans les opérationnels et conversationnels
        agent = operational_agents.get(request.agent_id) or conversational_agents.get(request.agent_id)
        
        if not agent:
            raise HTTPException(status_code=404, detail="Agent non trouvé")
        
        # Préparer les données d'entrée
        if agent.config.agent_type == AgentType.OPERATIONAL:
            input_data = {
                "task_description": request.task_description,
                "context": request.context or "",
                "data": request.data,
                "analysis_type": request.analysis_type
            }
        else:  # CONVERSATIONAL
            input_data = {
                "message": request.message,
                "context": request.context or "",
                "history": request.history or ""
            }
        
        # Exécuter la tâche
        result = await agent.process(input_data)
        
        return {
            "agent_id": request.agent_id,
            "agent_name": agent.config.name,
            "agent_type": agent.config.agent_type.value,
            "result": result
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'exécution: {str(e)}")


@router.get("/agents/{agent_id}")
async def get_agent_info(agent_id: str):
    """Récupère les informations d'un agent"""
    agent = operational_agents.get(agent_id) or conversational_agents.get(agent_id)
    
    if not agent:
        raise HTTPException(status_code=404, detail="Agent non trouvé")
    
    return {
        "id": agent_id,
        "name": agent.config.name,
        "type": agent.config.agent_type.value,
        "role": agent.config.role,
        "description": agent.config.description,
        "personality": agent.config.personality,
        "knowledge_base_ids": agent.config.knowledge_base_ids,
        "knowledge_base_count": len(agent.knowledge_base),
        "max_tokens": agent.config.max_tokens,
        "temperature": agent.config.temperature
    }


@router.delete("/agents/{agent_id}")
async def delete_agent(agent_id: str):
    """Supprime un agent"""
    if agent_id in operational_agents:
        del operational_agents[agent_id]
        return {"message": "Agent opérationnel supprimé"}
    elif agent_id in conversational_agents:
        del conversational_agents[agent_id]
        return {"message": "Agent conversationnel supprimé"}
    else:
        raise HTTPException(status_code=404, detail="Agent non trouvé")


@router.get("/agents/roles/operational")
async def get_operational_roles():
    """Récupère la liste des rôles opérationnels"""
    return {"roles": [role.value for role in AgentRole]}


@router.get("/agents/roles/conversational")
async def get_conversational_roles():
    """Récupère la liste des rôles conversationnels"""
    return {"roles": [role.value for role in ConversationalRole]}


# ===== ROUTES POUR LA BASE DE CONNAISSANCES =====

@router.post("/knowledge/items")
async def create_knowledge_item(
    request: KnowledgeCreateRequest,
    knowledge_mgr: KnowledgeBaseManager = Depends(get_knowledge_manager)
):
    """Crée un nouvel élément de connaissance"""
    try:
        knowledge_item = KnowledgeItem(
            id=str(uuid.uuid4()),
            title=request.title,
            content=request.content,
            source=KnowledgeSource.MANUAL,
            category=request.category,
            tags=request.tags,
            metadata=request.metadata,
            created_at=datetime.now(),
            updated_at=datetime.now()
        )
        
        item_id = await knowledge_mgr.add_knowledge_item(knowledge_item)
        
        return {
            "item_id": item_id,
            "title": knowledge_item.title,
            "category": knowledge_item.category,
            "tags": knowledge_item.tags,
            "status": "created"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la création: {str(e)}")


@router.get("/knowledge/items/{item_id}")
async def get_knowledge_item(
    item_id: str,
    knowledge_mgr: KnowledgeBaseManager = Depends(get_knowledge_manager)
):
    """Récupère un élément de connaissance"""
    item = await knowledge_mgr.get_knowledge_item(item_id)
    
    if not item:
        raise HTTPException(status_code=404, detail="Élément non trouvé")
    
    return item.to_dict()


@router.post("/knowledge/search")
async def search_knowledge(
    request: KnowledgeSearchRequest,
    knowledge_mgr: KnowledgeBaseManager = Depends(get_knowledge_manager)
):
    """Recherche dans la base de connaissances"""
    try:
        results = await knowledge_mgr.search_knowledge(
            query=request.query or "",
            category=request.category,
            tags=request.tags,
            limit=request.limit
        )
        
        return {
            "results": [item.to_dict() for item in results],
            "count": len(results),
            "query": request.query,
            "filters": {
                "category": request.category,
                "tags": request.tags
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la recherche: {str(e)}")


@router.get("/knowledge/categories")
async def get_knowledge_categories(
    knowledge_mgr: KnowledgeBaseManager = Depends(get_knowledge_manager)
):
    """Récupère toutes les catégories"""
    categories = await knowledge_mgr.get_categories()
    return {"categories": categories}


@router.get("/knowledge/tags")
async def get_knowledge_tags(
    knowledge_mgr: KnowledgeBaseManager = Depends(get_knowledge_manager)
):
    """Récupère tous les tags"""
    tags = await knowledge_mgr.get_tags()
    return {"tags": tags}


@router.get("/knowledge/statistics")
async def get_knowledge_statistics(
    knowledge_mgr: KnowledgeBaseManager = Depends(get_knowledge_manager)
):
    """Récupère les statistiques de la base de connaissances"""
    stats = await knowledge_mgr.get_statistics()
    return stats


@router.post("/knowledge/api/configure")
async def configure_api_source(
    request: APIKnowledgeRequest,
    knowledge_mgr: KnowledgeBaseManager = Depends(get_knowledge_manager)
):
    """Configure une source API de connaissances"""
    try:
        config = APIKnowledgeConfig(
            url=request.url,
            headers=request.headers,
            method=request.method,
            params=request.params,
            auth_token=request.auth_token
        )
        
        knowledge_mgr.configure_api_source(request.source_name, config)
        
        return {
            "source_name": request.source_name,
            "url": config.url,
            "method": config.method,
            "status": "configured"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la configuration: {str(e)}")


@router.post("/knowledge/api/{source_name}/fetch")
async def fetch_from_api_source(
    source_name: str,
    category: str,
    knowledge_mgr: KnowledgeBaseManager = Depends(get_knowledge_manager)
):
    """Récupère des données depuis une source API"""
    try:
        knowledge_items = await knowledge_mgr.fetch_from_api(source_name, category)
        
        # Sauvegarder les éléments en base
        saved_ids = []
        for item in knowledge_items:
            item_id = await knowledge_mgr.add_knowledge_item(item)
            saved_ids.append(item_id)
        
        return {
            "source_name": source_name,
            "category": category,
            "items_fetched": len(knowledge_items),
            "saved_ids": saved_ids,
            "status": "completed"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la récupération: {str(e)}")


@router.post("/knowledge/import/test-data")
async def import_test_knowledge(
    knowledge_mgr: KnowledgeBaseManager = Depends(get_knowledge_manager)
):
    """Importe les données de test dans la base de connaissances"""
    try:
        imported_ids = await knowledge_mgr.import_from_json(TEST_KNOWLEDGE_DATA, "test_data")
        
        return {
            "imported_count": len(imported_ids),
            "imported_ids": imported_ids,
            "status": "completed"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'import: {str(e)}")


@router.put("/knowledge/items/{item_id}")
async def update_knowledge_item(
    item_id: str,
    updates: Dict[str, Any],
    knowledge_mgr: KnowledgeBaseManager = Depends(get_knowledge_manager)
):
    """Met à jour un élément de connaissance"""
    try:
        success = await knowledge_mgr.update_knowledge_item(item_id, updates)
        
        if not success:
            raise HTTPException(status_code=404, detail="Élément non trouvé ou non modifié")
        
        return {"message": "Élément mis à jour", "item_id": item_id}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la mise à jour: {str(e)}")


@router.delete("/knowledge/items/{item_id}")
async def delete_knowledge_item(
    item_id: str,
    knowledge_mgr: KnowledgeBaseManager = Depends(get_knowledge_manager)
):
    """Supprime un élément de connaissance"""
    try:
        success = await knowledge_mgr.delete_knowledge_item(item_id)
        
        if not success:
            raise HTTPException(status_code=404, detail="Élément non trouvé")
        
        return {"message": "Élément supprimé", "item_id": item_id}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la suppression: {str(e)}")


# ===== ROUTES POUR LA CONFIGURATION =====

@router.get("/config", response_model=ConfigurationResponse)
async def get_configuration(
    user_id: str = "default",
    config_repo: ConfigurationRepository = Depends(get_config_repository)
):
    """Récupère la configuration utilisateur"""
    try:
        config = await config_repo.get_or_create_default_configuration(user_id)
        
        return ConfigurationResponse(
            id=config.id,
            api_model=config.api_model,
            api_key_set=bool(config.api_key),  # Ne pas exposer la clé API
            theme=config.theme,
            language=config.language,
            timezone=config.timezone,
            created_at=config.created_at,
            updated_at=config.updated_at
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la récupération: {str(e)}")


@router.post("/config", response_model=ConfigurationResponse)
async def create_or_update_configuration(
    config_data: ConfigurationCreate,
    user_id: str = "default",
    config_repo: ConfigurationRepository = Depends(get_config_repository)
):
    """Crée ou met à jour la configuration"""
    try:
        # Vérifier si une configuration existe déjà
        existing_config = await config_repo.get_configuration(user_id)
        
        if existing_config:
            # Mettre à jour la configuration existante
            update_data = ConfigurationUpdate(
                api_model=config_data.api_model,
                api_key=config_data.api_key,
                theme=config_data.theme,
                language=config_data.language,
                timezone=config_data.timezone
            )
            config = await config_repo.update_configuration(update_data, user_id)
        else:
            # Créer une nouvelle configuration
            config = await config_repo.create_configuration(config_data, user_id)
        
        if not config:
            raise HTTPException(status_code=500, detail="Impossible de créer/mettre à jour la configuration")
        
        return ConfigurationResponse(
            id=config.id,
            api_model=config.api_model,
            api_key_set=bool(config.api_key),
            theme=config.theme,
            language=config.language,
            timezone=config.timezone,
            created_at=config.created_at,
            updated_at=config.updated_at
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la sauvegarde: {str(e)}")


@router.put("/config", response_model=ConfigurationResponse)
async def update_configuration(
    config_data: ConfigurationUpdate,
    user_id: str = "default",
    config_repo: ConfigurationRepository = Depends(get_config_repository)
):
    """Met à jour partiellement la configuration"""
    try:
        config = await config_repo.update_configuration(config_data, user_id)
        
        if not config:
            raise HTTPException(status_code=404, detail="Configuration non trouvée")
        
        return ConfigurationResponse(
            id=config.id,
            api_model=config.api_model,
            api_key_set=bool(config.api_key),
            theme=config.theme,
            language=config.language,
            timezone=config.timezone,
            created_at=config.created_at,
            updated_at=config.updated_at
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la mise à jour: {str(e)}")


@router.delete("/config")
async def delete_configuration(
    user_id: str = "default",
    config_repo: ConfigurationRepository = Depends(get_config_repository)
):
    """Supprime la configuration"""
    try:
        success = await config_repo.delete_configuration(user_id)
        
        if not success:
            raise HTTPException(status_code=404, detail="Configuration non trouvée")
        
        return {"message": "Configuration supprimée"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la suppression: {str(e)}")


@router.get("/config/models")
async def get_available_models():
    """Retourne la liste des modèles IA disponibles"""
    models = [
        {
            "id": "gpt-4",
            "name": "GPT-4",
            "provider": "OpenAI",
            "description": "Modèle le plus avancé d'OpenAI"
        },
        {
            "id": "gpt-4-turbo",
            "name": "GPT-4 Turbo",
            "provider": "OpenAI",
            "description": "Version optimisée de GPT-4"
        },
        {
            "id": "gpt-3.5-turbo",
            "name": "GPT-3.5 Turbo",
            "provider": "OpenAI",
            "description": "Modèle rapide et économique"
        },
        {
            "id": "claude-3-sonnet",
            "name": "Claude 3 Sonnet",
            "provider": "Anthropic",
            "description": "Modèle Claude équilibré"
        },
        {
            "id": "claude-3-haiku",
            "name": "Claude 3 Haiku",
            "provider": "Anthropic",
            "description": "Modèle Claude rapide"
        },
        {
            "id": "gemini-pro",
            "name": "Gemini Pro",
            "provider": "Google",
            "description": "Modèle Google avancé"
        }
    ]
    
    return {"models": models}


@router.get("/config/timezones")
async def get_available_timezones():
    """Retourne la liste des fuseaux horaires disponibles"""
    timezones = [
        {"id": "UTC", "name": "UTC", "offset": "+00:00"},
        {"id": "Europe/Paris", "name": "Paris (CET/CEST)", "offset": "+01:00/+02:00"},
        {"id": "Europe/London", "name": "Londres (GMT/BST)", "offset": "+00:00/+01:00"},
        {"id": "America/New_York", "name": "New York (EST/EDT)", "offset": "-05:00/-04:00"},
        {"id": "America/Los_Angeles", "name": "Los Angeles (PST/PDT)", "offset": "-08:00/-07:00"},
        {"id": "America/Toronto", "name": "Toronto (EST/EDT)", "offset": "-05:00/-04:00"},
        {"id": "America/Mexico_City", "name": "Mexico City (CST/CDT)", "offset": "-06:00/-05:00"},
        {"id": "America/Sao_Paulo", "name": "São Paulo (BRT)", "offset": "-03:00"},
        {"id": "Asia/Tokyo", "name": "Tokyo (JST)", "offset": "+09:00"},
        {"id": "Asia/Shanghai", "name": "Shanghai (CST)", "offset": "+08:00"},
        {"id": "Asia/Kolkata", "name": "Kolkata (IST)", "offset": "+05:30"},
        {"id": "Australia/Sydney", "name": "Sydney (AEDT/AEST)", "offset": "+11:00/+10:00"},
        {"id": "Pacific/Auckland", "name": "Auckland (NZDT/NZST)", "offset": "+13:00/+12:00"}
    ]
    
    return {"timezones": timezones}