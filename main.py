"""
Application FastAPI pour la gestion d'agents IA avec DSPy et Agno
=================================================================

Application web moderne avec interface pour tester et interagir avec des agents IA.
"""

import logging
import uvicorn
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from src.config import settings
from src.database import connect_to_mongo, close_mongo_connection
from src.api import router

# Configuration du logging
logging.basicConfig(
    level=getattr(logging, settings.log_level),
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Initialisation de l'application FastAPI
app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Système de gestion d'agents IA avec DSPy et orchestration Agno"
)

# Monter les fichiers statiques
app.mount("/static", StaticFiles(directory="static"), name="static")

# Inclure les routes de l'API
app.include_router(router, prefix="/api/v1")


@app.on_event("startup")
async def startup_event():
    """Événement de démarrage de l'application"""
    logger.info("🚀 Démarrage de l'application...")
    
    # Connecter à MongoDB
    await connect_to_mongo()
    
    logger.info(f"✅ Application démarrée sur http://{settings.host}:{settings.port}")


@app.on_event("shutdown")
async def shutdown_event():
    """Événement d'arrêt de l'application"""
    logger.info("🛑 Arrêt de l'application...")
    
    # Fermer la connexion MongoDB
    await close_mongo_connection()
    
    logger.info("✅ Application arrêtée proprement")


@app.get("/", response_class=HTMLResponse)
async def get_home():
    """Page d'accueil avec interface de test"""
    with open("templates/index.html", "r", encoding="utf-8") as f:
        html_content = f.read()
    return HTMLResponse(content=html_content)


@app.get("/health")
async def health_check():
    """Vérification de l'état de santé de l'application"""
    return {
        "status": "healthy",
        "version": settings.app_version,
        "app_name": settings.app_name
    }


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug
    )