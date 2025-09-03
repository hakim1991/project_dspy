from datetime import datetime, timedelta
from typing import Optional
import logging
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.core.config import settings

# Configure logger
logger = logging.getLogger(__name__)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.access_token_expire_minutes)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.secret_key, algorithm="HS256")
    return encoded_jwt


def verify_token(token: str) -> dict:
    logger.info(f"🔐 Vérification du token: {token[:50]}...")
    
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])
        logger.info(f"✅ Token décodé avec succès: {payload}")
        return payload
    except JWTError as e:
        logger.error(f"❌ Erreur lors du décodage du token: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    logger.info("🔑 Extraction et vérification des credentials...")
    
    token = credentials.credentials
    logger.info(f"📥 Token reçu: {token[:50]}...")
    
    payload = verify_token(token)
    
    # Essayer d'abord user_id, puis sub pour compatibilité
    user_id = payload.get("user_id") or payload.get("sub")
    logger.info(f"👤 ID utilisateur extrait du token: {user_id}")
    
    if user_id is None:
        logger.error("❌ Aucun ID utilisateur trouvé dans le token")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_data = {
        "user_id": user_id, 
        "sub": user_id,  # Pour compatibilité
        "email": payload.get("email"), 
        "role": payload.get("role")
    }
    logger.info(f"✅ Données utilisateur retournées: {user_data}")
    
    return user_data