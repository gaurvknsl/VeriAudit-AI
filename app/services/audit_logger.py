import json
from datetime import datetime
from pathlib import Path
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FIX 1: DYNAMIC PATH RESOLUTION
# This ensures it finds the 'data' folder correctly regardless of where you run uvicorn
# .../app/services/audit_logger.py -> up 3 levels to .../backend/ (inner)
BASE_DIR = Path(__file__).resolve().parent.parent.parent
AUDIT_FILE = BASE_DIR / "data" / "audit_logs.json"

def log_audit(document: dict, intelligence: dict, rules: dict):
    """
    Appends the audit result to the JSON log file.
    """
    try:
        # Ensure directory exists (creates 'data' folder if missing)
        AUDIT_FILE.parent.mkdir(parents=True, exist_ok=True)

        # FIX 2: HANDLE MULTIPLE FILENAMES SAFELY
        audit_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "doc_id": document.get("doc_id", "unknown"),
            "primary_file": document.get("filename_1") or document.get("filename"),
            "secondary_file": document.get("filename_2"), # Can be None
            "intelligence_output": intelligence,
            "rule_validation": rules
        }

        # Read existing logs safely
        audits = []
        if AUDIT_FILE.exists():
            try:
                with open(AUDIT_FILE, "r", encoding="utf-8") as f:
                    content = f.read().strip()
                    if content:
                        audits = json.loads(content)
            except json.JSONDecodeError:
                logger.warning(f"⚠️ Audit log file corrupted. Starting fresh.")
                audits = []

        # Append new entry
        audits.append(audit_entry)

        # Write back to file
        with open(AUDIT_FILE, "w", encoding="utf-8") as f:
            json.dump(audits, f, indent=2)

        logger.info(f"✅ Audit logged for {audit_entry['doc_id']}")
        return audit_entry

    except Exception as e:
        logger.error(f"❌ Failed to log audit: {str(e)}")
        # Don't crash the app if logging fails, just return a warning
        return {"status": "logging_failed", "error": str(e)}