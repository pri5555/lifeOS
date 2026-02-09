from sqlalchemy import create_engine, Column, String, Integer, Date
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
import os
from pathlib import Path

# Ensure data directory exists
DATA_DIR = Path(__file__).parent.parent / "data"
DATA_DIR.mkdir(exist_ok=True)

DATABASE_URL = f"sqlite:///{DATA_DIR / 'lifeos.db'}"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# === ORM Models ===
class DBSnapshot(Base):
    __tablename__ = "snapshots"
    
    id = Column(String, primary_key=True, index=True)
    date = Column(Date, unique=True, nullable=False, index=True)
    total_assets = Column(Integer, nullable=False)
    income_received = Column(Integer, default=0)
    note = Column(String, default="")
    calculated_expense = Column(Integer, default=0)


class DBTransaction(Base):
    __tablename__ = "transactions"
    
    id = Column(String, primary_key=True, index=True)
    date = Column(Date, nullable=False, index=True)
    amount = Column(Integer, nullable=False)
    expense_type = Column(String, nullable=False)  # 專案/固定/例外
    description = Column(String, default="")
    project_name = Column(String, default="")  # For 專案 type
    is_personal = Column(Integer, default=1)  # SQLite: 1=True, 0=False


class DBReceivable(Base):
    __tablename__ = "receivables"
    
    id = Column(String, primary_key=True, index=True)
    date = Column(Date, nullable=False, index=True)
    amount = Column(Integer, nullable=False)
    description = Column(String, default="")
    is_settled = Column(Integer, default=0)  # 0=False, 1=True
    settled_date = Column(Date, nullable=True)


class DBCreditCard(Base):
    __tablename__ = "credit_cards"
    
    id = Column(String, primary_key=True, index=True)
    date = Column(Date, nullable=False, index=True)
    amount = Column(Integer, nullable=False)
    description = Column(String, default="")
    is_settled = Column(Integer, default=0)
    settled_date = Column(Date, nullable=True)


# === Database Helper Functions ===
def get_db():
    """Dependency for FastAPI routes to get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Initialize database tables"""
    Base.metadata.create_all(bind=engine)

