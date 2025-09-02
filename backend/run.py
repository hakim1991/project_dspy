#!/usr/bin/env python3
"""
Script de démarrage du serveur FastAPI avec initialisation automatique
"""

import asyncio
import uvicorn
import subprocess
import sys
import os
from app.main import app


async def initialize_demo_data():
    """Initialiser les données de démonstration en arrière-plan"""
    try:
        # Attendre un peu que le serveur démarre
        await asyncio.sleep(10)
        
        # Exécuter le script d'initialisation
        result = subprocess.run([sys.executable, "init_demo_data.py"], 
                              capture_output=True, text=True, cwd=os.path.dirname(__file__))
        
        if result.returncode == 0:
            print("\n" + "="*50)
            print("✅ Données de démonstration initialisées")
            print("="*50)
        else:
            print(f"⚠️  Avertissement lors de l'initialisation: {result.stderr}")
            
    except Exception as e:
        print(f"⚠️  Erreur lors de l'initialisation des données de démonstration: {e}")


if __name__ == "__main__":
    print("🚀 Démarrage du serveur BigApps Agentic Platform...")
    print("📡 API disponible sur: http://localhost:8000")
    print("📚 Documentation sur: http://localhost:8000/docs")
    
    # Démarrer le serveur avec l'initialisation en callback
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )