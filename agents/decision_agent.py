def make_decision(decision_type, invoice_data, context):
    """Mock decision agent - no LLM needed"""
    if decision_type == "approval":
        action = "approve" if invoice_data.get("amount", 0) <= 5000 else "escalate"
        decision = {
            "action": action,
            "reason": f"Amount ${invoice_data.get('amount', 0)} {'within threshold' if action == 'approve' else 'exceeds threshold'}",
            "confidence": "90%"
        }
    else:
        decision = {"action": "approve", "reason": "Default mock", "confidence": "100%"}
    return decision
