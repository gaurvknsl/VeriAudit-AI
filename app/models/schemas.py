from pydantic import BaseModel
from typing import List, Optional, Any, Dict

# 1. Nested Models for the AI Output
class Metadata(BaseModel):
    entity_name: Optional[str] = None
    entity_id: Optional[str] = None
    reference_id: Optional[str] = None
    date: Optional[str] = None

class Financials(BaseModel):
    currency: str = "INR"
    total_amount: Optional[float] = 0.0
    tax_amount: Optional[float] = 0.0

class LineItem(BaseModel):
    date: Optional[str] = None
    description: str
    quantity: Optional[float] = 1.0
    unit_price: Optional[float] = 0.0
    amount: float
    type: str  # "CREDIT" or "DEBIT"
    category: Optional[str] = None # Added for Bank Statements (Food, Rent, etc.)

# 2. The Main AI Result (Matches prompts.js)
class IntelligenceOutput(BaseModel):
    document_type: str  # "BANK_STATEMENT", "INVOICE", or "SALARY_SLIP"
    metadata: Metadata
    financials: Financials
    line_items: List[LineItem] = []
    
    # Optional: Logic validation results (from Python Rule Engine)
    risk_level: Optional[str] = "LOW" 
    fraud_flags: List[str] = []

# 3. The Final API Response (What Frontend receives)
class AuditResult(BaseModel):
    request_id: str
    filename: str
    
    # This matches the structure returned by endpoints.py
    intelligence: IntelligenceOutput
    rules_summary: Dict[str, Any]
    
    # Timestamp is good for logging
    timestamp: str