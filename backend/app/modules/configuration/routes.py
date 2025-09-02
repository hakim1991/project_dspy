from fastapi import APIRouter, Depends
from app.core.security import get_current_user
from app.shared.dependencies import get_current_admin_user
from app.modules.configuration.schemas import ConfigurationUpdate, ConfigurationResponse
from app.modules.configuration.services import ConfigurationService

router = APIRouter()


@router.get("/", response_model=ConfigurationResponse)
async def get_configuration(current_user: dict = Depends(get_current_admin_user)):
    service = ConfigurationService()
    config = service.get_configuration()
    return config


@router.put("/", response_model=ConfigurationResponse)
async def update_configuration(
    config_data: ConfigurationUpdate,
    current_user: dict = Depends(get_current_admin_user)
):
    service = ConfigurationService()
    config = service.update_configuration(config_data)
    return config