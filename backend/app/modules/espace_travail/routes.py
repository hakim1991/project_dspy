from fastapi import APIRouter, Depends
from typing import List, Optional
from app.core.security import get_current_user
from app.modules.espace_travail.schemas import (
    EspaceTravailCreate, EspaceTravailUpdate, EspaceTravailResponse
)
from app.modules.espace_travail.services import EspaceTravailService

router = APIRouter()


@router.get("/", response_model=List[EspaceTravailResponse])
async def get_all_espaces_travail(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    """Get all espaces de travail for the current user"""
    service = EspaceTravailService()
    
    if search:
        espaces = service.search_espaces_travail(
            query=search,
            user_id=current_user["user_id"],
            user_role=current_user["role"],
            skip=skip,
            limit=limit
        )
    else:
        espaces = service.get_all_espaces_travail(
            user_id=current_user["user_id"],
            user_role=current_user["role"],
            skip=skip,
            limit=limit
        )
    return espaces


@router.post("/", response_model=EspaceTravailResponse)
async def create_espace_travail(
    espace_data: EspaceTravailCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new espace de travail"""
    service = EspaceTravailService()
    espace = service.create_espace_travail(espace_data, current_user["user_id"])
    return espace


@router.get("/{espace_id}", response_model=EspaceTravailResponse)
async def get_espace_travail(
    espace_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get a specific espace de travail"""
    service = EspaceTravailService()
    espace = service.get_espace_travail(
        espace_id,
        current_user["user_id"],
        current_user["role"]
    )
    return espace


@router.put("/{espace_id}", response_model=EspaceTravailResponse)
async def update_espace_travail(
    espace_id: str,
    espace_data: EspaceTravailUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update an espace de travail"""
    service = EspaceTravailService()
    espace = service.update_espace_travail(
        espace_id,
        espace_data,
        current_user["user_id"],
        current_user["role"]
    )
    return espace


@router.delete("/{espace_id}")
async def delete_espace_travail(
    espace_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete an espace de travail"""
    service = EspaceTravailService()
    service.delete_espace_travail(
        espace_id,
        current_user["user_id"],
        current_user["role"]
    )
    return {"message": "Espace de travail supprimé avec succès"}


@router.post("/{espace_id}/members/{member_id}", response_model=EspaceTravailResponse)
async def add_member_to_espace(
    espace_id: str,
    member_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Add a member to an espace de travail"""
    service = EspaceTravailService()
    espace = service.add_member_to_espace(
        espace_id,
        member_id,
        current_user["user_id"],
        current_user["role"]
    )
    return espace


@router.delete("/{espace_id}/members/{member_id}", response_model=EspaceTravailResponse)
async def remove_member_from_espace(
    espace_id: str,
    member_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Remove a member from an espace de travail"""
    service = EspaceTravailService()
    espace = service.remove_member_from_espace(
        espace_id,
        member_id,
        current_user["user_id"],
        current_user["role"]
    )
    return espace