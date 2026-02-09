from fastapi import APIRouter, UploadFile, File, HTTPException
import shutil
import os
import uuid
import logging

# Ensure imports match your new structure
from app.services.bridge import analyze_financial_documents
from app.services.rule_engine import run_rules 
from app.services.audit_logger import log_audit

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/analyze")
async def analyze(
    file1: UploadFile = File(...), 
    file2: UploadFile = File(default=None)
):
    # Create Request ID
    doc_id = str(uuid.uuid4())
    
    # Create 'temp_uploads' inside the 'backend' folder
    temp_dir = os.path.join("temp_uploads", doc_id)
    os.makedirs(temp_dir, exist_ok=True)

    logger.info(f"📂 Processing Request: {doc_id}")

    try:
        # 1. Save Files
        safe_filename1 = os.path.basename(file1.filename)
        file1_path = os.path.join(temp_dir, safe_filename1)
        with open(file1_path, "wb") as buffer:
            shutil.copyfileobj(file1.file, buffer)

        file2_path = None
        if file2:
            safe_filename2 = os.path.basename(file2.filename)
            file2_path = os.path.join(temp_dir, safe_filename2)
            with open(file2_path, "wb") as buffer:
                shutil.copyfileobj(file2.file, buffer)

        # 2. Call Bridge
        logger.info("🤖 Sending to Intelligence Engine...")
        intelligence_result = analyze_financial_documents(file1_path, file2_path)

        if "error" in intelligence_result:
             raise HTTPException(status_code=500, detail=intelligence_result)

        # 3. Run Rules
        try:
            rule_result = run_rules(intelligence_result)
        except Exception as e:
            logger.warning(f"Rule Engine skipped: {e}")
            rule_result = {"status": "SKIPPED", "error": str(e)}

        # 4. Audit Log
        doc_meta = {"doc_id": doc_id, "filename_1": file1.filename}
        audit_result = log_audit(doc_meta, intelligence_result, rule_result)

        return {
            "intelligence": intelligence_result,
            "rules": rule_result,
            "audit": audit_result
        }

    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Endpoint Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Cleanup temp files
        try:
            shutil.rmtree(temp_dir)
        except:
            pass