import json
from datetime import datetime
from pathlib import Path

AUDIT_FILE = Path("backend/data/audit_logs.json")

def log_audit(document, intelligence, rules):
    AUDIT_FILE.parent.mkdir(parents=True, exist_ok=True)

    audit_entry = {
        "timestamp": datetime.utcnow().isoformat(),
        "doc_id": document["doc_id"],
        "filename": document["filename"],
        "intelligence_output": intelligence,
        "rule_validation": rules
    }

    if AUDIT_FILE.exists():
        with open(AUDIT_FILE, "r", encoding="utf-8") as f:
            audits = json.load(f)
    else:
        audits = []

    audits.append(audit_entry)

    with open(AUDIT_FILE, "w", encoding="utf-8") as f:
        json.dump(audits, f, indent=2)

    return audit_entry
