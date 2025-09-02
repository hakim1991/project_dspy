from fastapi import Depends, HTTPException, status
from app.core.security import get_current_user
from app.shared.exceptions import ForbiddenError


async def get_current_admin_user(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "administrateur":
        raise ForbiddenError("Seuls les administrateurs peuvent accéder à cette ressource")
    return current_user


async def get_current_user_with_role(current_user: dict = Depends(get_current_user)):
    return current_user