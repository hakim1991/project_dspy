from fastapi import APIRouter, Depends, UploadFile, File
from typing import List, Optional
import logging
from app.core.security import get_current_user
from app.modules.agent_operationnel.schemas import (
    AgentOperationnelCreate, AgentOperationnelUpdate, AgentOperationnelResponse,
    ChatRequest, ChatResponse
)
from app.modules.agent_operationnel.services import AgentOperationnelService

# Configure logger
logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/", response_model=List[AgentOperationnelResponse])
async def get_all_agents(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    logger.info(f"📋 Récupération des agents pour l'utilisateur: {current_user['user_id']} (rôle: {current_user['role']})")
    logger.info(f"🔍 Paramètres: skip={skip}, limit={limit}, search={search}")
    
    try:
        service = AgentOperationnelService()
        agents = service.get_all_agents(
            user_id=current_user["user_id"],
            user_role=current_user["role"],
            skip=skip,
            limit=limit
        )
        logger.info(f"✅ {len(agents)} agents trouvés")
        return agents
    except Exception as e:
        logger.error(f"❌ Erreur lors de la récupération des agents: {str(e)}")
        raise


@router.post("/", response_model=AgentOperationnelResponse)
async def create_agent(
    agent_data: AgentOperationnelCreate,
    current_user: dict = Depends(get_current_user)
):
    service = AgentOperationnelService()
    agent = service.create_agent(agent_data, current_user["user_id"])
    return agent


@router.get("/{agent_id}", response_model=AgentOperationnelResponse)
async def get_agent(
    agent_id: str,
    current_user: dict = Depends(get_current_user)
):
    service = AgentOperationnelService()
    agent = service.get_agent(
        agent_id,
        current_user["user_id"],
        current_user["role"]
    )
    return agent


@router.put("/{agent_id}", response_model=AgentOperationnelResponse)
async def update_agent(
    agent_id: str,
    agent_data: AgentOperationnelUpdate,
    current_user: dict = Depends(get_current_user)
):
    service = AgentOperationnelService()
    agent = service.update_agent(
        agent_id,
        agent_data,
        current_user["user_id"],
        current_user["role"]
    )
    return agent


@router.delete("/{agent_id}")
async def delete_agent(
    agent_id: str,
    current_user: dict = Depends(get_current_user)
):
    service = AgentOperationnelService()
    service.delete_agent(
        agent_id,
        current_user["user_id"],
        current_user["role"]
    )
    return {"message": "Agent opérationnel supprimé avec succès"}


@router.post("/{agent_id}/chat", response_model=ChatResponse)
async def chat_with_agent(
    agent_id: str,
    chat_request: ChatRequest,
    current_user: dict = Depends(get_current_user)
):
    service = AgentOperationnelService()
    
    # Save user message
    service.save_chat_message(
        agent_id,
        "user",
        chat_request.message,
        current_user["user_id"]
    )
    
    # Execute agent
    response = service.execute_agent(
        agent_id,
        chat_request.message,
        current_user["user_id"],
        current_user["role"]
    )
    
    # Save assistant response
    service.save_chat_message(
        agent_id,
        "assistant",
        response["response"],
        current_user["user_id"]
    )
    
    return response


@router.get("/{agent_id}/chat/history")
async def get_chat_history(
    agent_id: str,
    current_user: dict = Depends(get_current_user)
):
    service = AgentOperationnelService()
    history = service.get_chat_history(
        agent_id,
        current_user["user_id"],
        current_user["role"]
    )
    return history


@router.post("/{agent_id}/upload")
async def upload_file(
    agent_id: str,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    # TODO: Implement file upload logic
    return {"message": f"Fichier {file.filename} uploadé pour l'agent {agent_id}"}