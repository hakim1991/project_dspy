"""
Système de base de connaissances pour les agents
"""
import json
import asyncio
from datetime import datetime
from typing import List, Dict, Any, Optional
from dataclasses import dataclass, asdict
from enum import Enum
import httpx
from motor.motor_asyncio import AsyncIOMotorDatabase


class KnowledgeSource(Enum):
    """Sources de connaissances disponibles"""
    MANUAL = "manual"
    API = "api"
    FILE = "file"
    WEB = "web"
    DATABASE = "database"


@dataclass
class KnowledgeItem:
    """Élément de connaissance"""
    id: str
    title: str
    content: str
    source: KnowledgeSource
    category: str
    tags: List[str]
    metadata: Dict[str, Any]
    created_at: datetime
    updated_at: datetime
    relevance_score: float = 0.0
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            **asdict(self),
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
            'source': self.source.value
        }


@dataclass
class APIKnowledgeConfig:
    """Configuration pour source API"""
    url: str
    headers: Dict[str, str]
    method: str = "GET"
    params: Dict[str, Any] = None
    auth_token: Optional[str] = None
    
    def __post_init__(self):
        if self.params is None:
            self.params = {}


class KnowledgeBaseManager:
    """Gestionnaire de base de connaissances"""
    
    def __init__(self, database: AsyncIOMotorDatabase):
        self.db = database
        self.collection = database.knowledge_items
        self.api_configs = {}
        self._setup_indexes()
    
    async def _setup_indexes(self):
        """Création des index pour optimiser les recherches"""
        await self.collection.create_index("title")
        await self.collection.create_index("category")
        await self.collection.create_index("tags")
        await self.collection.create_index("source")
        await self.collection.create_index([("title", "text"), ("content", "text")])
    
    async def add_knowledge_item(self, item: KnowledgeItem) -> str:
        """Ajoute un élément de connaissance"""
        item_dict = item.to_dict()
        result = await self.collection.insert_one(item_dict)
        return str(result.inserted_id)
    
    async def get_knowledge_item(self, item_id: str) -> Optional[KnowledgeItem]:
        """Récupère un élément de connaissance par ID"""
        from bson import ObjectId
        
        item = await self.collection.find_one({"_id": ObjectId(item_id)})
        if not item:
            return None
        
        return KnowledgeItem(
            id=str(item["_id"]),
            title=item["title"],
            content=item["content"],
            source=KnowledgeSource(item["source"]),
            category=item["category"],
            tags=item["tags"],
            metadata=item["metadata"],
            created_at=datetime.fromisoformat(item["created_at"]),
            updated_at=datetime.fromisoformat(item["updated_at"]),
            relevance_score=item.get("relevance_score", 0.0)
        )
    
    async def search_knowledge(self, 
                             query: str, 
                             category: Optional[str] = None,
                             tags: Optional[List[str]] = None,
                             limit: int = 10) -> List[KnowledgeItem]:
        """Recherche dans la base de connaissances"""
        search_filter = {}
        
        # Recherche textuelle
        if query:
            search_filter["$text"] = {"$search": query}
        
        # Filtrage par catégorie
        if category:
            search_filter["category"] = category
        
        # Filtrage par tags
        if tags:
            search_filter["tags"] = {"$in": tags}
        
        cursor = self.collection.find(search_filter).limit(limit)
        results = []
        
        async for item in cursor:
            knowledge_item = KnowledgeItem(
                id=str(item["_id"]),
                title=item["title"],
                content=item["content"],
                source=KnowledgeSource(item["source"]),
                category=item["category"],
                tags=item["tags"],
                metadata=item["metadata"],
                created_at=datetime.fromisoformat(item["created_at"]),
                updated_at=datetime.fromisoformat(item["updated_at"]),
                relevance_score=item.get("relevance_score", 0.0)
            )
            results.append(knowledge_item)
        
        return results
    
    async def get_knowledge_by_category(self, category: str, limit: int = 50) -> List[KnowledgeItem]:
        """Récupère tous les éléments d'une catégorie"""
        return await self.search_knowledge("", category=category, limit=limit)
    
    async def get_knowledge_by_tags(self, tags: List[str], limit: int = 50) -> List[KnowledgeItem]:
        """Récupère tous les éléments avec des tags spécifiques"""
        return await self.search_knowledge("", tags=tags, limit=limit)
    
    def configure_api_source(self, source_name: str, config: APIKnowledgeConfig):
        """Configure une source API de connaissances"""
        self.api_configs[source_name] = config
    
    async def fetch_from_api(self, source_name: str, category: str) -> List[KnowledgeItem]:
        """Récupère des connaissances depuis une API"""
        if source_name not in self.api_configs:
            raise ValueError(f"Source API '{source_name}' non configurée")
        
        config = self.api_configs[source_name]
        headers = config.headers.copy()
        
        if config.auth_token:
            headers["Authorization"] = f"Bearer {config.auth_token}"
        
        async with httpx.AsyncClient() as client:
            response = await client.request(
                method=config.method,
                url=config.url,
                headers=headers,
                params=config.params
            )
            response.raise_for_status()
            data = response.json()
        
        knowledge_items = []
        
        # Adaptation selon le format de l'API
        if isinstance(data, list):
            items_data = data
        elif isinstance(data, dict) and "items" in data:
            items_data = data["items"]
        elif isinstance(data, dict) and "data" in data:
            items_data = data["data"]
        else:
            items_data = [data]
        
        for i, item_data in enumerate(items_data):
            knowledge_item = KnowledgeItem(
                id=f"{source_name}_{i}_{datetime.now().timestamp()}",
                title=item_data.get("title", f"API Item {i+1}"),
                content=str(item_data.get("content", item_data)),
                source=KnowledgeSource.API,
                category=category,
                tags=[source_name, "api"],
                metadata={
                    "api_source": source_name,
                    "original_data": item_data
                },
                created_at=datetime.now(),
                updated_at=datetime.now()
            )
            knowledge_items.append(knowledge_item)
        
        return knowledge_items
    
    async def import_from_json(self, json_data: List[Dict[str, Any]], category: str) -> List[str]:
        """Importe des connaissances depuis des données JSON"""
        imported_ids = []
        
        for item_data in json_data:
            knowledge_item = KnowledgeItem(
                id=f"json_{datetime.now().timestamp()}_{len(imported_ids)}",
                title=item_data.get("title", "Untitled"),
                content=item_data.get("content", ""),
                source=KnowledgeSource.MANUAL,
                category=category,
                tags=item_data.get("tags", []),
                metadata=item_data.get("metadata", {}),
                created_at=datetime.now(),
                updated_at=datetime.now()
            )
            
            item_id = await self.add_knowledge_item(knowledge_item)
            imported_ids.append(item_id)
        
        return imported_ids
    
    async def update_knowledge_item(self, item_id: str, updates: Dict[str, Any]) -> bool:
        """Met à jour un élément de connaissance"""
        from bson import ObjectId
        
        updates["updated_at"] = datetime.now().isoformat()
        
        result = await self.collection.update_one(
            {"_id": ObjectId(item_id)},
            {"$set": updates}
        )
        
        return result.modified_count > 0
    
    async def delete_knowledge_item(self, item_id: str) -> bool:
        """Supprime un élément de connaissance"""
        from bson import ObjectId
        
        result = await self.collection.delete_one({"_id": ObjectId(item_id)})
        return result.deleted_count > 0
    
    async def get_categories(self) -> List[str]:
        """Récupère toutes les catégories disponibles"""
        categories = await self.collection.distinct("category")
        return categories
    
    async def get_tags(self) -> List[str]:
        """Récupère tous les tags disponibles"""
        tags = await self.collection.distinct("tags")
        return tags
    
    async def get_statistics(self) -> Dict[str, Any]:
        """Récupère les statistiques de la base de connaissances"""
        total_items = await self.collection.count_documents({})
        categories = await self.get_categories()
        tags = await self.get_tags()
        
        # Statistiques par source
        sources_stats = {}
        for source in KnowledgeSource:
            count = await self.collection.count_documents({"source": source.value})
            sources_stats[source.value] = count
        
        return {
            "total_items": total_items,
            "categories_count": len(categories),
            "tags_count": len(tags),
            "categories": categories,
            "sources_stats": sources_stats
        }


# Exemples de configurations API prédéfinies
EXAMPLE_API_CONFIGS = {
    "jsonplaceholder": APIKnowledgeConfig(
        url="https://jsonplaceholder.typicode.com/posts",
        headers={"Content-Type": "application/json"}
    ),
    "github_repos": APIKnowledgeConfig(
        url="https://api.github.com/search/repositories",
        headers={"Accept": "application/vnd.github.v3+json"},
        params={"q": "python", "sort": "stars", "per_page": 10}
    ),
    "news_api": APIKnowledgeConfig(
        url="https://newsapi.org/v2/top-headlines",
        headers={"Content-Type": "application/json"},
        params={"country": "fr", "pageSize": 10}
        # Note: auth_token à définir lors de l'utilisation
    )
}


# Données de test pour initialiser la base de connaissances
TEST_KNOWLEDGE_DATA = [
    {
        "title": "Principes de DSPy",
        "content": "DSPy est un framework pour créer des systèmes d'IA modulaires et composables. Il permet de construire des pipelines de traitement du langage naturel en combinant des modules réutilisables.",
        "tags": ["dspy", "ai", "framework"],
        "metadata": {"difficulty": "intermediate", "language": "python"}
    },
    {
        "title": "Agents conversationnels",
        "content": "Un agent conversationnel est conçu pour interagir naturellement avec les utilisateurs. Il maintient le contexte de la conversation et s'adapte au style de communication souhaité.",
        "tags": ["agents", "conversation", "ai"],
        "metadata": {"type": "concept", "domain": "nlp"}
    },
    {
        "title": "Agents opérationnels",
        "content": "Les agents opérationnels sont spécialisés dans l'exécution de tâches spécifiques comme l'analyse de données, la recherche d'informations, ou la validation de contenu.",
        "tags": ["agents", "operations", "tasks"],
        "metadata": {"type": "concept", "domain": "automation"}
    },
    {
        "title": "Base de connaissances",
        "content": "Une base de connaissances stocke des informations structurées que les agents peuvent utiliser pour améliorer leurs réponses et prendre des décisions plus éclairées.",
        "tags": ["knowledge", "database", "ai"],
        "metadata": {"type": "definition", "importance": "high"}
    }
]