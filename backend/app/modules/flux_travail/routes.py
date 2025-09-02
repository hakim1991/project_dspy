from fastapi import APIRouter, Depends
from typing import List, Optional
from app.core.security import get_current_user
from app.modules.flux_travail.schemas import (
    FluxTravailCreate, FluxTravailUpdate, FluxTravailResponse
)
from app.modules.flux_travail.services import FluxTravailService

router = APIRouter()


@router.get("/", response_model=List[FluxTravailResponse])
async def get_all_flux_travail(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    """Get all flux de travail for the current user"""
    service = FluxTravailService()
    
    if search:
        flux = service.search_flux_travail(
            query=search,
            user_id=current_user["user_id"],
            user_role=current_user["role"],
            skip=skip,
            limit=limit
        )
    else:
        flux = service.get_all_flux_travail(
            user_id=current_user["user_id"],
            user_role=current_user["role"],
            skip=skip,
            limit=limit
        )
    return flux


@router.post("/", response_model=FluxTravailResponse)
async def create_flux_travail(
    flux_data: FluxTravailCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new flux de travail"""
    service = FluxTravailService()
    flux = service.create_flux_travail(flux_data, current_user["user_id"])
    return flux


@router.get("/{flux_id}", response_model=FluxTravailResponse)
async def get_flux_travail(
    flux_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get a specific flux de travail"""
    service = FluxTravailService()
    flux = service.get_flux_travail(
        flux_id,
        current_user["user_id"],
        current_user["role"]
    )
    return flux


@router.put("/{flux_id}", response_model=FluxTravailResponse)
async def update_flux_travail(
    flux_id: str,
    flux_data: FluxTravailUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update a flux de travail"""
    service = FluxTravailService()
    flux = service.update_flux_travail(
        flux_id,
        flux_data,
        current_user["user_id"],
        current_user["role"]
    )
    return flux


@router.delete("/{flux_id}")
async def delete_flux_travail(
    flux_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete a flux de travail"""
    service = FluxTravailService()
    service.delete_flux_travail(
        flux_id,
        current_user["user_id"],
        current_user["role"]
    )
    return {"message": "Flux de travail supprimé avec succès"}


@router.post("/{flux_id}/members/{member_id}", response_model=FluxTravailResponse)
async def add_member_to_flux(
    flux_id: str,
    member_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Add a member to a flux de travail"""
    service = FluxTravailService()
    flux = service.add_member_to_flux(
        flux_id,
        member_id,
        current_user["user_id"],
        current_user["role"]
    )
    return flux


@router.delete("/{flux_id}/members/{member_id}", response_model=FluxTravailResponse)
async def remove_member_from_flux(
    flux_id: str,
    member_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Remove a member from a flux de travail"""
    service = FluxTravailService()
    flux = service.remove_member_from_flux(
        flux_id,
        member_id,
        current_user["user_id"],
        current_user["role"]
    )
    return flux