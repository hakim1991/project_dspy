from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import asyncio
import subprocess
import sys
import os
import logging
from app.core.config import settings
from app.core.database import init_databases

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler('backend.log')
    ]
)

# Set specific loggers to INFO level
logging.getLogger("app.modules.profils").setLevel(logging.INFO)
logging.getLogger("app.modules.agent_operationnel").setLevel(logging.INFO)
logging.getLogger("app.modules.agent_conversationnel").setLevel(logging.INFO)
logging.getLogger("app.modules.connaissance").setLevel(logging.INFO)
logging.getLogger("app.modules.point_terminaison").setLevel(logging.INFO)
logging.getLogger("app.core.security").setLevel(logging.INFO)
logging.getLogger("app.shared.utils").setLevel(logging.INFO)
logging.getLogger("uvicorn.access").setLevel(logging.INFO)
from app.modules.agent_operationnel.routes import router as agent_op_router
from app.modules.agent_conversationnel.routes import router as agent_conv_router
from app.modules.connaissance.routes import router as connaissance_router
from app.modules.point_terminaison.routes import router as endpoint_router
from app.modules.planification.routes import router as planning_router
from app.modules.profils.routes import router as profils_router
from app.modules.configuration.routes import router as config_router
from app.modules.espace_travail.routes import router as workspace_router
from app.modules.flux_travail.routes import router as workflow_router



async def initialize_demo_data():
    """Initialiser les données de démonstration"""
    try:
        # Attendre que les bases de données soient prêtes
        await asyncio.sleep(5)
        
        # Obtenir le répertoire du script d'initialisation
        backend_dir = os.path.dirname(os.path.dirname(__file__))
        init_script = os.path.join(backend_dir, "init_demo_data.py")
        
        if os.path.exists(init_script):
            # Exécuter le script d'initialisation
            result = subprocess.run([sys.executable, init_script], 
                                  capture_output=True, text=True)
            
            if result.returncode == 0:
                print("✅ Comptes de démonstration initialisés")
            else:
                print(f"⚠️  Avertissement: {result.stderr}")
        
    except Exception as e:
        print(f"⚠️  Erreur lors de l'initialisation: {e}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("🚀 Initialisation des bases de données...")
    await init_databases()
    
    # Initialiser les comptes de démonstration en arrière-plan
    asyncio.create_task(initialize_demo_data())
    
    yield
    
    # Shutdown
    print("🛑 Arrêt du serveur...")
    pass


app = FastAPI(
    title="BigApps Agentic Plateforme",
    description="Plateforme d'agents IA pour l'automatisation et la conversation",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(agent_op_router, prefix="/api/agent-operationnel", tags=["Agent Opérationnel"])
app.include_router(agent_conv_router, prefix="/api/agent-conversationnel", tags=["Agent Conversationnel"])
app.include_router(connaissance_router, prefix="/api/connaissance", tags=["Connaissance"])
app.include_router(endpoint_router, prefix="/api/point-terminaison", tags=["Point de terminaison"])
app.include_router(planning_router, prefix="/api/planification", tags=["Planification"])
app.include_router(profils_router, prefix="/api/profils", tags=["Profils"])
app.include_router(config_router, prefix="/api/configuration", tags=["Configuration"])
app.include_router(workspace_router, prefix="/api/espace-travail", tags=["Espace de travail"])
app.include_router(workflow_router, prefix="/api/flux-travail", tags=["Flux de travail"])


@app.get("/")
async def root():
    return {"message": "BigApps Agentic Plateforme API"}