from pydantic import BaseModel
from typing import List, Dict, Any

class Finding(BaseModel):
    type: str
    description: str

class IntelligenceOutput(BaseModel):
    document_type: str
    findings: List[Finding]
    confidence: float

class AuditResult(BaseModel):
    timestamp: str
    doc_id: str
    filename: str
    intelligence_output: Dict[str, Any]
    rule_validation: Dict[str, Any]
