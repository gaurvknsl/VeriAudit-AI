from fastapi import APIRouter, UploadFile, File
import uuid

from app.services.pii_service import mask_pii
from app.services.bridge import call_intelligence
from app.services.rule_engine import run_rules
from app.services.audit_logger import log_audit

router = APIRouter()

@router.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    doc_id = str(uuid.uuid4())
    raw_bytes = await file.read()

    if not raw_bytes or len(raw_bytes.strip()) == 0:
        return {
            "error": "Empty document",
            "message": "Uploaded file contains no readable content"
        }





    raw_text = raw_bytes.decode("utf-8", errors="ignore")
    safe_text = mask_pii(raw_text)
    print("MASKED TEXT:\n", safe_text)
    document = {
        "doc_id": doc_id,
        "filename": file.filename,
        "text": safe_text
    }

    intelligence_result = call_intelligence(document)

    rule_result = run_rules(intelligence_result)
    audit_result = log_audit(document, intelligence_result, rule_result)

    return audit_result
