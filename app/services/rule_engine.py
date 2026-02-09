import logging
from typing import Dict, Any

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def run_rules(data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Analyzes the structured data from the AI to detect fraud and assess financial health.
    """
    logger.info("⚙️ Running Business Rules Engine...")
    
    # 1. Initialize Scorecard
    risk_score = 0  # Lower is better (0-100)
    verdict = "VERIFIED"
    flags = []
    
    # Extract key sections safely
    doc_type = data.get("document_type", "UNKNOWN")
    line_items = data.get("line_items", [])
    financials = data.get("financials", {})
    
    # --- RULE SET 1: CRITICAL FRAUD CHECKS ---
    
    # Check A: Negative Balance / Overdraft
    # If the extracted total amount (closing balance) is negative
    if financials.get("total_amount", 0) < 0:
        risk_score += 50
        flags.append("🚨 Critical: Negative Closing Balance detected.")
        verdict = "HIGH_RISK"

    # Check B: Suspicious Keywords in Transactions
    # We look for "Bounce", "Penalty", "Return" in descriptions
    suspicious_keywords = ["bounce", "dishonour", "penalty", "return", "overdue"]
    for item in line_items:
        desc = item.get("description", "").lower()
        if any(word in desc for word in suspicious_keywords):
            risk_score += 20
            flags.append(f"⚠️ Flagged Transaction: {item.get('description')} (Potential Dishonour)")

    # --- RULE SET 2: INCOME VERIFICATION ---
    
    if doc_type == "BANK_STATEMENT":
        # Check C: Salary Credit Existence
        # We look for deposits > 10,000 that are marked as CREDIT
        salary_found = False
        total_credits = 0
        
        for item in line_items:
            if item.get("type") == "CREDIT":
                total_credits += item.get("amount", 0)
                # Heuristic: Large credit or explicit "Salary" mention
                if item.get("amount", 0) > 10000 or "salary" in item.get("description", "").lower():
                    salary_found = True

        if not salary_found:
            risk_score += 30
            flags.append("⚠️ Warning: No clear Salary/Income credit detected.")
            
        # Check D: Lifestyle Ratio (Total Debits vs Credits)
        # If they spend more than they earn (simplified check)
        # Note: We need to sum debits first
        total_debits = sum(item.get("amount", 0) for item in line_items if item.get("type") == "DEBIT")
        
        if total_credits > 0 and total_debits > (total_credits * 1.2):
            risk_score += 15
            flags.append("⚠️ High Spending: Debits exceed Credits by >20%.")

    # --- RULE SET 3: DOCUMENT CONSISTENCY ---
    
    # Check E: Missing Metadata
    if not data.get("metadata", {}).get("entity_name"):
        risk_score += 10
        flags.append("⚠️ Data Quality: Bank/Entity Name missing.")

    # --- FINAL VERDICT CALCULATION ---
    
    if risk_score >= 50:
        verdict = "FRAUD_DETECTED"
    elif risk_score >= 20:
        verdict = "NEEDS_REVIEW"
    
    # Return the structured result
    return {
        "verdict": verdict,
        "risk_score": min(risk_score, 100), # Cap at 100
        "reasons": flags,
        "summary": {
            "total_credits_found": total_credits if doc_type == "BANK_STATEMENT" else 0,
            "salary_verified": salary_found if doc_type == "BANK_STATEMENT" else None
        }
    }