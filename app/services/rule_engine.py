import logging
from typing import Dict, Any

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def get_safe_float(value):
    if value is None: return 0.0
    try:
        if isinstance(value, str): return float(value.replace(",", "").strip())
        return float(value)
    except: return 0.0

def run_rules(data: Dict[str, Any]) -> Dict[str, Any]:
    logger.info("⚙️ Running VeriAudit Rules Engine...")
    
    risk_score = 0
    verdict = "VERIFIED"
    flags = []
    
    line_items = data.get("line_items", [])
    financials = data.get("financials", {})
    
    # --- 1. FRAUD & RISK KEYWORDS (Tuned for your datasets) ---
    high_risk_keywords = [
        "dream11", "bet365", "rummy", "poker", "casino", "lottery", # Gambling
        "crypto", "binance", "wazirx", # Crypto
        "return", "bounce", "dishonour", "overdue" # Banking Errors
    ]
    
    lifestyle_keywords = [
        "wines", "bar", "liquor", "theka", "alcohol", # Alcohol (Found in Account 7)
        "hotel", "resort", "club", "spa"
    ]

    total_credits = 0.0
    total_debits = 0.0
    salary_found = False
    gambling_detected = False

    for item in line_items:
        desc = str(item.get("description", "") or "").lower()
        amount = get_safe_float(item.get("amount"))
        txn_type = str(item.get("type", "") or "").upper()
        category = str(item.get("category", "") or "").upper()

        # Check High Risk
        if any(w in desc for w in high_risk_keywords) or category == "GAMBLING":
            risk_score += 30
            flags.append(f"🚨 High Risk: {item.get('description')} (Potential Gambling/Fraud)")
            gambling_detected = True

        # Check Lifestyle
        if any(w in desc for w in lifestyle_keywords):
            # Not fraud, but increases risk slightly
            risk_score += 5
            flags.append(f"⚠️ Lifestyle Flag: {item.get('description')}")

        # Check Salary (Looking for 'BULK POSTING', 'BONUS', 'SALARY')
        if txn_type == "CREDIT":
            total_credits += amount
            if amount > 15000 and any(w in desc for w in ["salary", "bonus", "bulk posting", "infosys", "globeop"]):
                salary_found = True
        
        if txn_type == "DEBIT":
            total_debits += amount

    # --- 2. VERDICTS ---
    if not salary_found:
        risk_score += 20
        flags.append("⚠️ Warning: No explicit Salary detected.")

    if gambling_detected:
        verdict = "HIGH_RISK"
    elif risk_score >= 50:
        verdict = "FRAUD_DETECTED"
    elif risk_score >= 20:
        verdict = "NEEDS_REVIEW"

    return {
        "verdict": verdict,
        "risk_score": min(risk_score, 100),
        "reasons": flags,
        "summary": {
            "total_credits": round(total_credits, 2),
            "salary_verified": salary_found
        }
    }