from fastapi import APIRouter, Depends
from typing import List, Optional
from app.core.security import get_current_user
from app.modules.connaissance.schemas import (
    ConnaissanceCreate, ConnaissanceUpdate, ConnaissanceResponse
)
from app.modules.connaissance.services import ConnaissanceService

router = APIRouter()


@router.get("/", response_model=List[ConnaissanceResponse])
async def get_all_connaissances(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    service = ConnaissanceService()
    connaissances = service.get_all_connaissances(
        user_id=current_user["user_id"],
        user_role=current_user["role"],
        skip=skip,
        limit=limit
    )
    return connaissances


@router.post("/", response_model=ConnaissanceResponse)
async def create_connaissance(
    connaissance_data: ConnaissanceCreate,
    current_user: dict = Depends(get_current_user)
):
    service = ConnaissanceService()
    connaissance = service.create_connaissance(connaissance_data, current_user["user_id"])
    return connaissance


@router.get("/{connaissance_id}", response_model=ConnaissanceResponse)
async def get_connaissance(
    connaissance_id: str,
    current_user: dict = Depends(get_current_user)
):
    service = ConnaissanceService()
    connaissance = service.get_connaissance(
        connaissance_id,
        current_user["user_id"],
        current_user["role"]
    )
    return connaissance


@router.put("/{connaissance_id}", response_model=ConnaissanceResponse)
async def update_connaissance(
    connaissance_id: str,
    connaissance_data: ConnaissanceUpdate,
    current_user: dict = Depends(get_current_user)
):
    service = ConnaissanceService()
    connaissance = service.update_connaissance(
        connaissance_id,
        connaissance_data,
        current_user["user_id"],
        current_user["role"]
    )
    return connaissance


@router.delete("/{connaissance_id}")
async def delete_connaissance(
    connaissance_id: str,
    current_user: dict = Depends(get_current_user)
):
    service = ConnaissanceService()
    service.delete_connaissance(
        connaissance_id,
        current_user["user_id"],
        current_user["role"]
    )
    return {"message": "Connaissance supprimée avec succès"}