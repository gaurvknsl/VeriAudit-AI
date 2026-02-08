def run_rules(intelligence_result: dict):
    findings = intelligence_result.get("findings", [])
    verdict = "VALID"
    reasons = []

    for f in findings:
        if f.get("type") == "mismatch":
            verdict = "FLAGGED"
            reasons.append(f.get("description", "Mismatch detected"))

    return {
        "verdict": verdict,
        "reasons": reasons
    }
