// Script d'initialisation MongoDB pour DSPy Agent Manager

// Créer la base de données dspy_agents si elle n'existe pas
db = db.getSiblingDB('dspy_agents');

// Créer un utilisateur pour l'application
db.createUser({
  user: 'dspy_user',
  pwd: 'dspy_password',
  roles: [
    {
      role: 'readWrite',
      db: 'dspy_agents'
    }
  ]
});

// Créer la collection conversations avec des indexes
db.createCollection('conversations');

// Créer des indexes pour optimiser les performances
db.conversations.createIndex({ "session_id": 1 }, { unique: true });
db.conversations.createIndex({ "created_at": -1 });
db.conversations.createIndex({ "updated_at": -1 });
db.conversations.createIndex({ "workflow_ids": 1 });

// Insérer des données de test (optionnel)
db.conversations.insertOne({
  session_id: "demo_session",
  title: "Conversation de démonstration",
  messages: [
    {
      role: "user",
      content: "Bonjour, pouvez-vous m'expliquer ce qu'est DSPy ?",
      timestamp: new Date()
    },
    {
      role: "assistant",
      content: "DSPy est un framework pour créer des systèmes d'IA modulaires et composables...",
      agent_type: "researcher",
      timestamp: new Date()
    }
  ],
  task_results: [],
  workflow_ids: [],
  created_at: new Date(),
  updated_at: new Date(),
  metadata: {
    demo: true
  }
});

print("Base de données DSPy Agent Manager initialisée avec succès !");
print("- Base de données: dspy_agents");
print("- Utilisateur: dspy_user");
print("- Collection: conversations avec indexes");
print("- Données de test insérées");