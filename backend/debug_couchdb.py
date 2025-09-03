#!/usr/bin/env python3

"""
Script pour déboguer le contenu de CouchDB
"""

import asyncio
import sys
import os

# Ajouter le répertoire parent au path Python
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import get_couch_db

async def debug_couchdb():
    """Débogger le contenu de CouchDB"""
    
    try:
        db = get_couch_db()
        print("🗄️  Connexion à CouchDB réussie")
        print(f"📊 Nom de la base de données: {db.name}")
        
        # Lister tous les documents
        print("\n📋 Documents dans la base de données:")
        doc_count = 0
        agent_count = 0
        
        for doc_id in db:
            doc_count += 1
            try:
                doc = db[doc_id]
                doc_type = doc.get('type', 'Non défini')
                doc_nom = doc.get('nom', 'Sans nom')
                
                print(f"  📄 ID: {doc_id}")
                print(f"     Type: {doc_type}")
                print(f"     Nom: {doc_nom}")
                
                if doc_type == 'agent_operationnel':
                    agent_count += 1
                    print(f"     🤖 Agent opérationnel trouvé!")
                    print(f"        Créateur: {doc.get('createur', 'Non défini')}")
                    print(f"        Membres: {doc.get('membres', [])}")
                    print(f"        Date création: {doc.get('date_creation', 'Non définie')}")
                    print(f"        État: {doc.get('etat', 'Non défini')}")
                    print(f"        Statut: {doc.get('statut', 'Non défini')}")
                
                print()  # Ligne vide
                
            except Exception as e:
                print(f"  ❌ Erreur avec le document {doc_id}: {e}")
        
        print(f"📊 Résumé:")
        print(f"   Total documents: {doc_count}")
        print(f"   Agents opérationnels: {agent_count}")
        
        # Vérifier si la vue existe
        view_name = "_design/agents_operationnels"
        if view_name in db:
            print(f"✅ Vue {view_name} existe")
            try:
                # Tester la vue
                view_results = list(db.view("agents_operationnels/by_date"))
                print(f"📊 Nombre de résultats dans la vue: {len(view_results)}")
                
                for i, row in enumerate(view_results):
                    print(f"  Vue #{i+1}: {row.value.get('nom', 'Sans nom')}")
                    
            except Exception as e:
                print(f"❌ Erreur avec la vue: {e}")
        else:
            print(f"❌ Vue {view_name} n'existe pas")
        
    except Exception as e:
        print(f"❌ Erreur de connexion à CouchDB: {e}")

if __name__ == "__main__":
    asyncio.run(debug_couchdb())