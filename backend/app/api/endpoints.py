from fastapi import APIRouter, UploadFile, File
from services.bridge import call_intelligence
from services.rule_engine import run_rules
from services.audit_logger import log_audit
import uuid

router = APIRouter()

@router.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    doc_id = str(uuid.uuid4())

    raw_bytes = await file.read()
    raw_text = raw_bytes.decode("utf-8", errors="ignore")

    document = {
        "doc_id": doc_id,
        "filename": file.filename,
        "text": raw_text
    }

    intelligence_result = call_intelligence(document)
    rule_result = run_rules(intelligence_result)
    audit_result = log_audit(document, intelligence_result, rule_result)

    return audit_result
