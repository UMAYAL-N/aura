from datetime import datetime

audit_logs = {}  # In-memory store, use DB in production

def log_decision(state, step, reason, confidence):
    log_entry = {
        "timestamp": datetime.utcnow().isoformat(),
        "step": step,
        "reason": reason,
        "confidence": confidence,
    "workflow_id": state["workflow_id"]
    }
    if state["workflow_id"] not in audit_logs:
        audit_logs[state["workflow_id"]] = []
    audit_logs[state["workflow_id"]].append(log_entry)
    state.setdefault("audit_log", []).append(log_entry)

def get_audit_logs(workflow_id):
    return audit_logs.get(workflow_id, [])
