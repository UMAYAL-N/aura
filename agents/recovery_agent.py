def recover_from_failure(failure):
    """Mock recovery - no LLM"""
    if "failed" in failure.lower():
        strategy = "retry"
    else:
        strategy = "escalate"
    return {
        "strategy": strategy,
        "reason": f"Recovery for '{failure[:50]}...'"
    }
