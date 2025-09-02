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
        try:
            couch_server = couchdb.Server(settings.couchdb_url)
            if settings.couchdb_db_name not in couch_server:
                couch_db = couch_server.create(settings.couchdb_db_name)
            else:
                couch_db = couch_server[settings.couchdb_db_name]
            print("CouchDB initialized successfully")
        except Exception as e:
            print(f"CouchDB initialization warning: {e}")
            couch_db = None
        
        # Initialize Qdrant
        try:
            qdrant_client = QdrantClient(url=settings.qdrant_url)
            print("Qdrant initialized successfully")
        except Exception as e:
            print(f"Qdrant initialization warning: {e}")
            qdrant_client = None
        
        # Initialize MongoDB
        try:
            mongo_client = MongoClient(settings.mongodb_url)
            mongo_db = mongo_client.get_database()
            print("MongoDB initialized successfully")
        except Exception as e:
            print(f"MongoDB initialization warning: {e}")
            mongo_db = None
        
        print("Database initialization completed (some services may be unavailable)")
        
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
    if couch_db is None:
        raise Exception("CouchDB not initialized. Please check your configuration.")
    return couch_db


def get_qdrant_client():
    """Qdrant client instance"""
    if qdrant_client is None:
        raise Exception("Qdrant not initialized. Please check your configuration.")
    return qdrant_client


def get_mongo_db():
    """MongoDB database instance"""
    if mongo_db is None:
        raise Exception("MongoDB not initialized. Please check your configuration.")
    return mongo_db