def execute_action(action_type, data):
    """
    Mock action execution
    """
    if action_type == "process_payment":
        # Simulate payment processing
        return {
            "action": "process_payment",
            "status": "success",
            "transaction_id": "TXN123456",
            "details": f"Payment of ${data['amount']} processed for {data['vendor']}"
        }
    elif action_type == "update_ledger":
        return {
            "action": "update_ledger",
            "status": "success",
            "ledger_entry": "ENT789",
            "details": f"Ledger updated for invoice from {data['vendor']}"
        }
    elif action_type == "notify_vendor":
        return {
            "action": "notify_vendor",
            "status": "success",
            "notification_id": "NOT456",
            "details": f"Payment confirmation sent to {data['vendor']}"
        }
    else:
        return {
            "action": action_type,
            "status": "unknown",
            "details": "Action not recognized"
        }