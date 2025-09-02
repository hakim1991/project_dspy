from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import couchdb
from qdrant_client import QdrantClient
from pymongo import MongoClient
from app.core.config import settings

# PostgreSQL
engine = create_engine(settings.postgres_url)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# CouchDB
couch_server = None
couch_db = None

# Qdrant
qdrant_client = None

# MongoDB
mongo_client = None
mongo_db = None


async def init_databases():
    global couch_server, couch_db, qdrant_client, mongo_client, mongo_db
    
    try:
        # Initialize CouchDB
        couch_server = couchdb.Server(settings.couchdb_url)
        if settings.couchdb_db_name not in couch_server:
            couch_db = couch_server.create(settings.couchdb_db_name)
        else:
            couch_db = couch_server[settings.couchdb_db_name]
        
        # Initialize Qdrant
        qdrant_client = QdrantClient(url=settings.qdrant_url)
        
        # Initialize MongoDB
        mongo_client = MongoClient(settings.mongodb_url)
        mongo_db = mongo_client.get_database()
        
        print("All databases initialized successfully")
        
    except Exception as e:
        print(f"Database initialization error: {e}")


def get_db():
    """PostgreSQL session dependency"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_couch_db():
    """CouchDB database instance"""
    return couch_db


def get_qdrant_client():
    """Qdrant client instance"""
    return qdrant_client


def get_mongo_db():
    """MongoDB database instance"""
    return mongo_db