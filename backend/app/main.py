from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.config import settings
from app.core.database import init_databases
from app.modules.agent_operationnel.routes import router as agent_op_router
from app.modules.agent_conversationnel.routes import router as agent_conv_router
from app.modules.connaissance.routes import router as connaissance_router
from app.modules.point_terminaison.routes import router as endpoint_router
from app.modules.planification.routes import router as planning_router
from app.modules.profils.routes import router as profils_router
from app.modules.configuration.routes import router as config_router
from app.modules.espace_travail.routes import router as workspace_router
from app.modules.flux_travail.routes import router as workflow_router



@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_databases()
    yield
    # Shutdown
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