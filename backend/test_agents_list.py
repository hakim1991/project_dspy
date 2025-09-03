#!/usr/bin/env python3

"""
Script pour tester la récupération des listes d'agents
"""

import asyncio
import sys
import os

# Ajouter le répertoire parent au path Python
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import init_databases, get_couch_db
from app.modules.agent_operationnel.services import AgentOperationnelService
from app.modules.agent_conversationnel.services import AgentConversationnelService

async def test_agents_list():
    """Tester la récupération des listes d'agents"""
    
    # Initialiser les bases de données
    await init_databases()
    
    # Test avec un user_id factice
    test_user_id = "1"  # ID de test
    test_user_role = "utilisateur"
    
    print("🧪 Test de récupération des agents opérationnels...")
    try:
        agent_op_service = AgentOperationnelService()
        agents_op = agent_op_service.get_all_agents(
            user_id=test_user_id,
            user_role=test_user_role
        )
        print(f"✅ Agents opérationnels trouvés: {len(agents_op)}")
        for agent in agents_op:
            print(f"  🤖 {agent.get('nom', 'Sans nom')} (ID: {agent.get('id', 'Pas d\'ID')})")
    except Exception as e:
        print(f"❌ Erreur agents opérationnels: {e}")
    
    print("\n💬 Test de récupération des agents conversationnels...")
    try:
        agent_conv_service = AgentConversationnelService()
        agents_conv = agent_conv_service.get_all_agents(
            user_id=test_user_id,
            user_role=test_user_role
        )
        print(f"✅ Agents conversationnels trouvés: {len(agents_conv)}")
        for agent in agents_conv:
            print(f"  💬 {agent.get('nom', 'Sans nom')} (ID: {agent.get('id', 'Pas d\'ID')})")
    except Exception as e:
        print(f"❌ Erreur agents conversationnels: {e}")
    
    print("\n🗄️ Vérification directe de CouchDB...")
    try:
        db = get_couch_db()
        print(f"📊 Total documents CouchDB: {len(db)}")
        
        agent_op_count = 0
        agent_conv_count = 0
        
        for doc_id in db:
            try:
                doc = db[doc_id]
                doc_type = doc.get('type')
                if doc_type == 'agent_operationnel':
                    agent_op_count += 1
                    print(f"  🤖 Agent opérationnel: {doc.get('nom', 'Sans nom')} (Créateur: {doc.get('createur', 'Inconnu')})")
                elif doc_type == 'agent_conversationnel':
                    agent_conv_count += 1
                    print(f"  💬 Agent conversationnel: {doc.get('nom', 'Sans nom')} (Créateur: {doc.get('createur', 'Inconnu')})")
            except Exception as doc_error:
                print(f"  ⚠️ Erreur avec le document {doc_id}: {doc_error}")
        
        print(f"\n📈 Résumé:")
        print(f"  Agents opérationnels: {agent_op_count}")
        print(f"  Agents conversationnels: {agent_conv_count}")
        
    except Exception as e:
        print(f"❌ Erreur CouchDB: {e}")

if __name__ == "__main__":
    asyncio.run(test_agents_list())