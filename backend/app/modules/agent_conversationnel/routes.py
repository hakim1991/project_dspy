from fastapi import APIRouter, Depends
from typing import List, Optional
from app.core.security import get_current_user
from app.modules.agent_conversationnel.schemas import (
    AgentConversationnelCreate, AgentConversationnelUpdate, AgentConversationnelResponse
)
from app.modules.agent_conversationnel.services import AgentConversationnelService

router = APIRouter()


@router.get("/", response_model=List[AgentConversationnelResponse])
async def get_all_agents(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    service = AgentConversationnelService()
    agents = service.get_all_agents(
        user_id=current_user["user_id"],
        user_role=current_user["role"],
        skip=skip,
        limit=limit
    )
    return agents


@router.post("/", response_model=AgentConversationnelResponse)
async def create_agent(
    agent_data: AgentConversationnelCreate,
    current_user: dict = Depends(get_current_user)
):
    service = AgentConversationnelService()
    agent = service.create_agent(agent_data, current_user["user_id"])
    return agent


@router.get("/{agent_id}", response_model=AgentConversationnelResponse)
async def get_agent(
    agent_id: str,
    current_user: dict = Depends(get_current_user)
):
    service = AgentConversationnelService()
    agent = service.get_agent(
        agent_id,
        current_user["user_id"],
        current_user["role"]
    )
    return agent


@router.put("/{agent_id}", response_model=AgentConversationnelResponse)
async def update_agent(
    agent_id: str,
    agent_data: AgentConversationnelUpdate,
    current_user: dict = Depends(get_current_user)
):
    service = AgentConversationnelService()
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
    service = AgentConversationnelService()
    service.delete_agent(
        agent_id,
        current_user["user_id"],
        current_user["role"]
    )
    return {"message": "Agent conversationnel supprimé avec succès"}