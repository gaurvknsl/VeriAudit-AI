from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

import os

from .db_base import Base

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./veriaudit.db"  # Default to SQLite for easy setup
)

# SQLite requires check_same_thread=False for FastAPI
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
