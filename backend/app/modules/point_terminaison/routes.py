from fastapi import APIRouter, Depends
from typing import List, Optional
from app.core.security import get_current_user
from app.modules.point_terminaison.schemas import (
    PointTerminaisonCreate, PointTerminaisonUpdate, PointTerminaisonResponse,
    TestEndpointRequest
)
from app.modules.point_terminaison.services import PointTerminaisonService

router = APIRouter()


@router.get("/", response_model=List[PointTerminaisonResponse])
async def get_all_endpoints(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    service = PointTerminaisonService()
    endpoints = service.get_all_endpoints(
        user_id=current_user["user_id"],
        user_role=current_user["role"],
        skip=skip,
        limit=limit
    )
    return endpoints


@router.post("/", response_model=PointTerminaisonResponse)
async def create_endpoint(
    endpoint_data: PointTerminaisonCreate,
    current_user: dict = Depends(get_current_user)
):
    service = PointTerminaisonService()
    endpoint = service.create_endpoint(endpoint_data, current_user["user_id"])
    return endpoint


@router.get("/{endpoint_id}", response_model=PointTerminaisonResponse)
async def get_endpoint(
    endpoint_id: str,
    current_user: dict = Depends(get_current_user)
):
    service = PointTerminaisonService()
    endpoint = service.get_endpoint(
        endpoint_id,
        current_user["user_id"],
        current_user["role"]
    )
    return endpoint


@router.put("/{endpoint_id}", response_model=PointTerminaisonResponse)
async def update_endpoint(
    endpoint_id: str,
    endpoint_data: PointTerminaisonUpdate,
    current_user: dict = Depends(get_current_user)
):
    service = PointTerminaisonService()
    endpoint = service.update_endpoint(
        endpoint_id,
        endpoint_data,
        current_user["user_id"],
        current_user["role"]
    )
    return endpoint


@router.delete("/{endpoint_id}")
async def delete_endpoint(
    endpoint_id: str,
    current_user: dict = Depends(get_current_user)
):
    service = PointTerminaisonService()
    service.delete_endpoint(
        endpoint_id,
        current_user["user_id"],
        current_user["role"]
    )
    return {"message": "Point de terminaison supprimé avec succès"}


@router.post("/{endpoint_id}/test")
async def test_endpoint(
    endpoint_id: str,
    test_request: TestEndpointRequest,
    current_user: dict = Depends(get_current_user)
):
    service = PointTerminaisonService()
    result = service.test_endpoint(
        endpoint_id,
        test_request.dict(),
        current_user["user_id"],
        current_user["role"]
    )
    return result