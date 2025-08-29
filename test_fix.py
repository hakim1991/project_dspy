"""
Script de test pour valider les corrections Pydantic v2
"""
try:
    from src.models import Conversation, ConversationCreate, Message
    print("✅ Import des modèles réussi")
    
    # Test de création d'une conversation
    conv_data = ConversationCreate(
        session_id="test_session",
        title="Test conversation"
    )
    print("✅ ConversationCreate OK")
    
    # Test de message
    message = Message(
        role="user",
        content="Hello test"
    )
    print("✅ Message model OK")
    
    print("🎉 Toutes les corrections Pydantic v2 fonctionnent !")
    
except Exception as e:
    print(f"❌ Erreur: {e}")
    import traceback
    traceback.print_exc()