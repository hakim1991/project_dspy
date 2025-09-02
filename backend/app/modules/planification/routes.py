from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
from app.core.security import get_current_user
from app.modules.planification.schemas import (
    PlanificationCreate, PlanificationUpdate, PlanificationResponse,
    ExecutionHistoryResponse
)
from app.modules.planification.services import PlanificationService

router = APIRouter()


@router.get("/", response_model=List[PlanificationResponse])
async def get_all_planifications(
    skip: int = 0,
    limit: int = 100,
    current_user: dict = Depends(get_current_user)
):
    """Get all planifications for the current user"""
    service = PlanificationService()
    planifications = service.get_all_planifications(
        user_id=current_user["user_id"],
        user_role=current_user["role"],
        skip=skip,
        limit=limit
    )
    return planifications


@router.post("/", response_model=PlanificationResponse)
async def create_planification(
    planification_data: PlanificationCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new planification"""
    service = PlanificationService()
    planification = service.create_planification(planification_data, current_user["user_id"])
    return planification


@router.get("/{planification_id}", response_model=PlanificationResponse)
async def get_planification(
    planification_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get a specific planification"""
    service = PlanificationService()
    planification = service.get_planification(
        planification_id,
        current_user["user_id"],
        current_user["role"]
    )
    return planification


@router.put("/{planification_id}", response_model=PlanificationResponse)
async def update_planification(
    planification_id: str,
    planification_data: PlanificationUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update a planification"""
    service = PlanificationService()
    planification = service.update_planification(
        planification_id,
        planification_data,
        current_user["user_id"],
        current_user["role"]
    )
    return planification


@router.delete("/{planification_id}")
async def delete_planification(
    planification_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete a planification"""
    service = PlanificationService()
    service.delete_planification(
        planification_id,
        current_user["user_id"],
        current_user["role"]
    )
    return {"message": "Planification supprimée avec succès"}


@router.post("/{planification_id}/execute")
async def execute_planification_manually(
    planification_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Manually execute a planification"""
    service = PlanificationService()
    result = service.execute_planification_manually(
        planification_id,
        current_user["user_id"],
        current_user["role"]
    )
    return result


@router.get("/{planification_id}/history", response_model=List[ExecutionHistoryResponse])
async def get_execution_history(
    planification_id: str,
    limit: int = 50,
    current_user: dict = Depends(get_current_user)
):
    """Get execution history for a planification"""
    service = PlanificationService()
    history = service.get_execution_history(
        planification_id,
        current_user["user_id"],
        current_user["role"],
        limit=limit
    )
    return history


@router.get("/scheduler/status")
async def get_scheduler_status(
    current_user: dict = Depends(get_current_user)
):
    """Get scheduler status and information about active jobs"""
    # Only allow administrators to view scheduler status
    if current_user["role"] != "administrateur":
        raise HTTPException(status_code=403, detail="Accès refusé")
    
    service = PlanificationService()
    status = service.get_scheduler_status()
    return status


@router.post("/scheduler/restart")
async def restart_scheduler(
    current_user: dict = Depends(get_current_user)
):
    """Restart the scheduler (admin only)"""
    # Only allow administrators to restart scheduler
    if current_user["role"] != "administrateur":
        raise HTTPException(status_code=403, detail="Accès refusé")
    
    service = PlanificationService()
    # Stop and restart scheduler
    if service.scheduler.running:
        service.scheduler.shutdown()
    
    service._init_scheduler()
    
    return {"message": "Scheduler redémarré avec succès"}