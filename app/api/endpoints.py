from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session
import shutil
import os
import uuid
import logging
import json

# --- SERVICES ---
from ..services.bridge import analyze_financial_documents  # AI Brain
from ..services.csv_service import parse_structured_file   # Fast Lane
from ..services.rule_engine import run_rules               # Logic
from ..services.audit_logger import log_audit              # Logger
from ..services.pii_service import mask_pii                # Privacy

# --- DATABASE & AUTH (From Teammate) ---
from ..database import get_db                              # DB Connection
from ..models import AuditLog                              # DB Table
from ..auth.dependencies import get_current_user           # User Auth

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/analyze")
async def analyze(
    file1: UploadFile = File(...), 
    file2: UploadFile = File(default=None),
    db: Session = Depends(get_db),                 # Teammate's DB Injection
    current_user = Depends(get_current_user)       # Teammate's Auth Injection
):
    # 1. Setup Request ID & Temp Folder
    request_id = str(uuid.uuid4())
    temp_dir = os.path.join("temp_uploads", request_id)
    os.makedirs(temp_dir, exist_ok=True)

    logger.info(f"📂 Processing Request: {request_id} for User: {current_user.email}")

    try:
        # 2. Save File 1 Locally
        file1_path = os.path.join(temp_dir, file1.filename)
        with open(file1_path, "wb") as buffer:
            shutil.copyfileobj(file1.file, buffer)

        # 3. Save File 2 (Optional)
        file2_path = None
        if file2:
            file2_path = os.path.join(temp_dir, file2.filename)
            with open(file2_path, "wb") as buffer:
                shutil.copyfileobj(file2.file, buffer)

        # --- 4. THE TRAFFIC COP (Decide Lane) ---
        filename_lower = file1.filename.lower()
        
        if filename_lower.endswith(('.csv', '.xlsx', '.xls')):
            # ✅ FAST LANE: Structured Data (Python)
            logger.info("⚡ Detected Structured File. Using CSV Service.")
            intelligence_data = parse_structured_file(file1_path)
        else:
            # 🤖 SLOW LANE: Unstructured Data (AI Brain)
            logger.info("🤖 Detected Unstructured File. Using AI Brain.")
            intelligence_data = analyze_financial_documents(file1_path, file2_path)

        # Check for Extraction Errors
        if "error" in intelligence_data:
             logger.error(f"Extraction Failed: {intelligence_data}")
             raise HTTPException(status_code=400, detail=intelligence_data)

        # --- 5. RUN RULE ENGINE ---
        logger.info("⚙️ Running Business Rules Engine...")
        rules_output = run_rules(intelligence_data)

        # --- 6. SAVE TO DATABASE (Teammate's Logic Integration) ---
        saved_to_db = False
        try:
            logger.info(f"💾 Saving analysis to Database...")
            
            # Safely get totals
            fin_section = intelligence_data.get("financials") or {}
            total_amt = fin_section.get("total_amount", 0)
            curr = fin_section.get("currency", "INR")

            new_audit = AuditLog(
                doc_id=request_id,
                filename=file1.filename,
                user_email=current_user.email,        # Added User Email
                total_amount=float(total_amt) if total_amt else 0.0,
                currency=curr,
                risk_score=rules_output["risk_score"],
                verdict=rules_output["verdict"],
                intelligence_data=intelligence_data,  # Raw JSON
                rule_summary=rules_output["summary"]  # Summary JSON
            )
            
            db.add(new_audit)
            db.commit()
            saved_to_db = True
            db.refresh(new_audit)
            logger.info("✅ Database Save Successful")
            
        except Exception as db_err:
            logger.error(f"⚠️ Database Save Failed: {db_err}")
            # We log the error but don't stop the response

        # --- 7. AUDIT LOGGING (JSON File Backup + PII Masking) ---
        logger.info("🔒 Masking PII for JSON Logs...")
        secure_intelligence = intelligence_data.copy()
        
        if "metadata" in secure_intelligence:
            raw_name = secure_intelligence["metadata"].get("entity_name", "")
            if raw_name:
                secure_intelligence["metadata"]["entity_name"] = mask_pii(raw_name)

        doc_meta = {
            "doc_id": request_id, 
            "filename_1": file1.filename,
            "user": current_user.email  # Log who did it
        }
        
        log_audit(doc_meta, secure_intelligence, rules_output)

        # --- 8. FINAL RESPONSE ---
        return {
            "status": "success",
            "user": current_user.email,
            "intelligence": intelligence_data,
            "rules": rules_output,
            "audit": {
                "doc_id": request_id,
                "verdict": rules_output["verdict"],
                "saved_to_db": saved_to_db
            }
        }

    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"❌ Endpoint Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
        
    finally:
        # --- 9. CLEANUP ---
        try:
            shutil.rmtree(temp_dir)
        except Exception:
            pass