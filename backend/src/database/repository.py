"""
Repository pour les opérations MongoDB
"""
from datetime import datetime
from typing import List, Optional
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase
from src.models import (
    Conversation,
    ConversationCreate,
    ConversationUpdate,
    MessageCreate,
    TaskResultCreate
)


class ConversationRepository:
    """Repository pour les conversations"""
    
    def __init__(self, database: AsyncIOMotorDatabase):
        self.db = database
        self.collection = database.conversations
    
    async def create_conversation(self, conversation_data: ConversationCreate) -> Conversation:
        """Crée une nouvelle conversation"""
        conversation_dict = conversation_data.dict()
        conversation_dict["created_at"] = datetime.utcnow()
        conversation_dict["updated_at"] = datetime.utcnow()
        conversation_dict["messages"] = []
        conversation_dict["task_results"] = []
        conversation_dict["workflow_ids"] = []
        
        result = await self.collection.insert_one(conversation_dict)
        conversation_dict["_id"] = result.inserted_id
        
        return Conversation(**conversation_dict)
    
    async def get_conversation_by_id(self, conversation_id: str) -> Optional[Conversation]:
        """Récupère une conversation par son ID"""
        conversation = await self.collection.find_one({"_id": ObjectId(conversation_id)})
        return Conversation(**conversation) if conversation else None
    
    async def get_conversation_by_session_id(self, session_id: str) -> Optional[Conversation]:
        """Récupère une conversation par son session_id"""
        conversation = await self.collection.find_one({"session_id": session_id})
        return Conversation(**conversation) if conversation else None
    
    async def get_conversations(self, skip: int = 0, limit: int = 100) -> List[Conversation]:
        """Récupère une liste de conversations"""
        cursor = self.collection.find().sort("updated_at", -1).skip(skip).limit(limit)
        conversations = await cursor.to_list(length=limit)
        return [Conversation(**conv) for conv in conversations]
    
    async def update_conversation(self, conversation_id: str, update_data: ConversationUpdate) -> Optional[Conversation]:
        """Met à jour une conversation"""
        update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
        update_dict["updated_at"] = datetime.utcnow()
        
        result = await self.collection.update_one(
            {"_id": ObjectId(conversation_id)},
            {"$set": update_dict}
        )
        
        if result.modified_count:
            return await self.get_conversation_by_id(conversation_id)
        return None
    
    async def add_message(self, conversation_id: str, message_data: MessageCreate) -> Optional[Conversation]:
        """Ajoute un message à une conversation"""
        message_dict = message_data.dict()
        message_dict["timestamp"] = datetime.utcnow()
        
        result = await self.collection.update_one(
            {"_id": ObjectId(conversation_id)},
            {
                "$push": {"messages": message_dict},
                "$set": {"updated_at": datetime.utcnow()}
            }
        )
        
        if result.modified_count:
            return await self.get_conversation_by_id(conversation_id)
        return None
    
    async def add_task_result(self, conversation_id: str, task_result: TaskResultCreate) -> Optional[Conversation]:
        """Ajoute un résultat de tâche à une conversation"""
        task_result_dict = task_result.dict()
        task_result_dict["timestamp"] = datetime.utcnow()
        
        result = await self.collection.update_one(
            {"_id": ObjectId(conversation_id)},
            {
                "$push": {"task_results": task_result_dict},
                "$set": {"updated_at": datetime.utcnow()}
            }
        )
        
        if result.modified_count:
            return await self.get_conversation_by_id(conversation_id)
        return None
    
    async def add_workflow_id(self, conversation_id: str, workflow_id: str) -> Optional[Conversation]:
        """Ajoute un workflow_id à une conversation"""
        result = await self.collection.update_one(
            {"_id": ObjectId(conversation_id)},
            {
                "$addToSet": {"workflow_ids": workflow_id},
                "$set": {"updated_at": datetime.utcnow()}
            }
        )
        
        if result.modified_count:
            return await self.get_conversation_by_id(conversation_id)
        return None
    
    async def delete_conversation(self, conversation_id: str) -> bool:
        """Supprime une conversation"""
        result = await self.collection.delete_one({"_id": ObjectId(conversation_id)})
        return result.deleted_count > 0