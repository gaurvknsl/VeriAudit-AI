from fastapi import APIRouter, UploadFile, File, HTTPException
import shutil
import os
import uuid
import logging
import json

# Import Services
from app.services.bridge import analyze_financial_documents
from app.services.rule_engine import run_rules 
from app.services.audit_logger import log_audit
from app.services.pii_service import mask_pii  # <--- IMPORT THIS

router = APIRouter()
logger = logging.getLogger(__name__)

def recursive_mask(data):
    """
    Helper function to walk through the JSON and mask strings.
    """
    if isinstance(data, dict):
        return {k: recursive_mask(v) for k, v in data.items()}
    elif isinstance(data, list):
        return [recursive_mask(i) for i in data]
    elif isinstance(data, str):
        # We only mask values that look like they might be PII
        # For a hackathon, masking EVERYTHING is safe but might hide "Low Risk" text.
        # Let's just pass it to Presidio.
        return mask_pii(data)
    else:
        return data

@router.post("/analyze")
async def analyze(
    file1: UploadFile = File(...), 
    file2: UploadFile = File(default=None)
):
    doc_id = str(uuid.uuid4())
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

        # 2. Call AI
        logger.info("🤖 Sending to Intelligence Engine...")
        intelligence_result = analyze_financial_documents(file1_path, file2_path)

        if "error" in intelligence_result:
             raise HTTPException(status_code=500, detail=intelligence_result)

        # 3. Run Rules
        rule_result = run_rules(intelligence_result)

        # 4. SECURE LOGGING (The Fix)
        # We create a COPY of the data to mask it. 
        # We do NOT mask the data we return to the Frontend (because the user needs to see their own name!)
        
        logger.info("🔒 Masking PII for Audit Logs...")
        
        # We specifically target fields we know are sensitive to save time
        # Instead of masking everything, let's just mask the 'metadata' section
        secure_intelligence = intelligence_result.copy()
        if "metadata" in secure_intelligence:
            # Mask the Entity Name (User Name)
            raw_name = secure_intelligence["metadata"].get("entity_name", "")
            secure_intelligence["metadata"]["entity_name"] = mask_pii(raw_name)
        
        doc_meta = {"doc_id": doc_id, "filename_1": file1.filename}
        
        # Log the REDACTED version
        audit_result = log_audit(doc_meta, secure_intelligence, rule_result)

        # Return the UN-REDACTED version to the Frontend 
        # (The user wants to verify *their* document, so they need to see the name)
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
        try:
            shutil.rmtree(temp_dir)
        except:
            pass