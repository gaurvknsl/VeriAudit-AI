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
    
    # --- 1. ENHANCED FRAUD & RISK KEYWORDS ---
    high_risk_keywords = [
        "dream11", "bet365", "rummy", "poker", "casino", "lottery", "betway", "gambling",  # Gambling
        "crypto", "binance", "wazirx", "coinbase", "bitcoin", "ethereum",  # Crypto
        "return", "bounce", "dishonour", "overdue", "penalty", "fine", "reversal"  # Banking Errors
    ]
    
    lifestyle_keywords = [
        "wines", "bar", "liquor", "tasmac", "theka", "alcohol", "brewery", "pub",  # Alcohol
        "hotel", "resort", "club", "spa", "luxury"  # Lifestyle
    ]
    
    # Enhanced salary keywords
    salary_keywords = ["salary", "bonus", "bulk posting", "infosys", "globeop", "payroll", 
                      "wages", "stipend", "income", "earnings", "sal cr", "tds", "pf credit"]

    total_credits = 0.0
    total_debits = 0.0
    salary_found = False
    gambling_detected = False
    alcohol_count = 0
    large_credits = []  # Track large credit transactions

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

        # Check Lifestyle (count occurrences)
        if any(w in desc for w in lifestyle_keywords) or category == "ALCOHOL":
            alcohol_count += 1
            if alcohol_count <= 3:  # Only flag first 3 to avoid spam
                risk_score += 5
                flags.append(f"⚠️ Lifestyle Flag: {item.get('description')}")

        # Enhanced Salary Detection
        if txn_type == "CREDIT":
            total_credits += amount
            # Track large credits for salary detection
            if amount > 10000:
                large_credits.append((amount, desc))
            # More flexible salary detection
            if amount > 10000 and any(w in desc for w in salary_keywords):
                salary_found = True
        
        if txn_type == "DEBIT":
            total_debits += amount

    # --- 2. SMART SALARY VERIFICATION ---
    # If no explicit salary keyword but has large regular credits, likely salary
    if not salary_found and large_credits:
        # Check if there are regular large credits (likely salary)
        large_amounts = [amt for amt, _ in large_credits]
        if len(large_amounts) >= 2:
            # Check if amounts are similar (within 20% variance)
            avg_amount = sum(large_amounts) / len(large_amounts)
            similar_amounts = [amt for amt in large_amounts if abs(amt - avg_amount) / avg_amount < 0.2]
            if len(similar_amounts) >= 2:
                salary_found = True
                flags.append("✅ Regular income detected (likely salary)")

    # --- 3. ENHANCED VERDICTS ---
    if not salary_found:
        risk_score += 15  # Reduced from 20 for less penalty
        flags.append("⚠️ Warning: No explicit salary detected")

    # Calculate debt-to-income ratio if possible
    if total_credits > 0:
        debit_ratio = (total_debits / total_credits) * 100
        if debit_ratio > 90:
            risk_score += 10
            flags.append(f"⚠️ High expense ratio: {debit_ratio:.1f}% of income")

    # Alcohol frequency check
    if alcohol_count > 5:
        risk_score += 10
        flags.append(f"⚠️ Frequent alcohol purchases: {alcohol_count} transactions")

    # Final verdict
    if gambling_detected:
        verdict = "HIGH_RISK"
    elif risk_score >= 50:
        verdict = "FRAUD_DETECTED"
    elif risk_score >= 25:
        verdict = "NEEDS_REVIEW"
    else:
        verdict = "VERIFIED"

    return {
        "verdict": verdict,
        "risk_score": min(risk_score, 100),
        "reasons": flags,
        "summary": {
            "total_credits": round(total_credits, 2),
            "salary_verified": salary_found
        }
    }