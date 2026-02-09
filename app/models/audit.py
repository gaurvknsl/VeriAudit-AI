from sqlalchemy import Column, Integer, String, Float, DateTime, JSON
from sqlalchemy.sql import func
from ..database import Base

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    doc_id = Column(String, unique=True, index=True)
    user_email = Column(String, index=True)
    filename = Column(String)
    file_type = Column(String, default="UNKNOWN")
    
    total_amount = Column(Float, default=0.0)
    currency = Column(String, default="INR")
    
    risk_score = Column(Integer)
    verdict = Column(String)
    
    intelligence_data = Column(JSON)
    rule_summary = Column(JSON)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())