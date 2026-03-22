from langgraph.graph import StateGraph, END
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, END
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
import uuid
from datetime import datetime

# Import agent functions
from .context_agent import retrieve_context
from .decision_agent import make_decision
from .action_agent import execute_action
from .verification_agent import verify_step
from .recovery_agent import recover_from_failure
from .audit_agent import log_decision

class WorkflowState(TypedDict):
    workflow_id: str
    current_step: str
    invoice_data: dict
    context: dict
    decisions: list
    actions: list
    verifications: list
    failures: list
    audit_log: list

# Initialize LLM
llm = ChatOpenAI(model="gpt-4", temperature=0)

# Define nodes
def start_workflow(state):
    log_decision(state, "Workflow started", "Invoice submitted", "Initial step")
    return {"current_step": "invoice_submission"}

def parse_invoice(state):
    # Invoice data is already set
    log_decision(state, "Invoice parsed", "Data extracted from upload", "Parsing successful")
    return {"current_step": "validation"}

def validate_invoice(state):
    # Simple validation
    if state["invoice_data"].get("amount") and state["invoice_data"].get("vendor"):
        log_decision(state, "Validation passed", "All required fields present", "Validation successful")
        return {"current_step": "approval_routing"}
    else:
        log_decision(state, "Validation failed", "Missing required fields", "Low confidence")
        return {"current_step": "recovery", "failures": state.get("failures", []) + ["Validation failed"]}

def route_approval(state):
    context = retrieve_context(state["invoice_data"])
    decision = make_decision("approval", state["invoice_data"], context)
    log_decision(state, "Approval routed", decision["reason"], decision["confidence"])
    return {
        "decisions": state.get("decisions", []) + [decision],
        "current_step": "payment_processing" if decision["action"] == "approve" else "recovery"
    }

def process_payment(state):
    action_result = execute_action("process_payment", state["invoice_data"])
    verification = verify_step("payment", action_result)
    log_decision(state, "Payment processed", verification["details"], "Verification result")
    if verification["status"] == "success":
        return {
            "actions": state.get("actions", []) + [action_result],
            "verifications": state.get("verifications", []) + [verification],
            "current_step": "ledger_update"
        }
    else:
        return {
            "actions": state.get("actions", []) + [action_result],
            "verifications": state.get("verifications", []) + [verification],
            "failures": state.get("failures", []) + ["Payment failed"],
            "current_step": "recovery"
        }

def update_ledger(state):
    action_result = execute_action("update_ledger", state["invoice_data"])
    verification = verify_step("ledger", action_result)
    log_decision(state, "Ledger updated", verification["details"], "Verification result")
    if verification["status"] == "success":
        return {
            "actions": state.get("actions", []) + [action_result],
            "verifications": state.get("verifications", []) + [verification],
            "current_step": "vendor_notification"
        }
    else:
        return {
            "actions": state.get("actions", []) + [action_result],
            "verifications": state.get("verifications", []) + [verification],
            "failures": state.get("failures", []) + ["Ledger update failed"],
            "current_step": "recovery"
        }

def notify_vendor(state):
    action_result = execute_action("notify_vendor", state["invoice_data"])
    log_decision(state, "Vendor notified", "Payment confirmation sent", "Workflow completed")
    return {
        "actions": state.get("actions", []) + [action_result],
        "current_step": "completed"
    }

def handle_recovery(state):
    failure = state["failures"][-1] if state.get("failures") else "Unknown failure"
    recovery_action = recover_from_failure(failure)
    log_decision(state, "Recovery initiated", recovery_action["reason"], "Failure recovery")
    if recovery_action["strategy"] == "retry":
        step_name = failure.split()[0].lower()
        return {"current_step": step_name}
    else:
        return {"current_step": "human_intervention"}

def human_intervention(state):
    # Mock human input
    log_decision(state, "Human intervention", "Manual resolution applied", "Last resort")
    return {"current_step": "completed"}

# Build graph
workflow = StateGraph(WorkflowState)

workflow.add_node("start", start_workflow)
workflow.add_node("parse", parse_invoice)
workflow.add_node("validate", validate_invoice)
workflow.add_node("route_approval", route_approval)
workflow.add_node("process_payment", process_payment)
workflow.add_node("update_ledger", update_ledger)
workflow.add_node("notify_vendor", notify_vendor)
workflow.add_node("recovery", handle_recovery)
workflow.add_node("human", human_intervention)

# Define edges
workflow.set_entry_point("start")
workflow.add_edge("start", "parse")
workflow.add_edge("parse", "validate")
def get_next_node(state):
    step = state["current_step"]
    mapping = {
        "approval_routing": "route_approval",
        "recovery": "recovery",
        "payment_processing": "process_payment",
        "escalation": "recovery",
        "ledger_update": "update_ledger",
        "vendor_notification": "notify_vendor",
        "validation": "validate",
        "payment": "process_payment",
        "ledger": "update_ledger",
        "human_intervention": "human"
    }
    return mapping.get(step, "recovery")

workflow.add_conditional_edges(
    "validate",
    get_next_node,
    {"route_approval": "route_approval", "recovery": "recovery"}
)
workflow.add_conditional_edges(
    "route_approval",
    get_next_node,
    {"process_payment": "process_payment", "recovery": "recovery"}
)
workflow.add_conditional_edges(
    "process_payment",
    lambda x: x.current_step,
    {"ledger_update": "update_ledger", "recovery": "recovery"}
)
workflow.add_conditional_edges(
    "update_ledger",
    lambda x: x.current_step,
    {"vendor_notification": "notify_vendor", "recovery": "recovery"}
)
workflow.add_edge("notify_vendor", END)
workflow.add_conditional_edges(
    "recovery",
    lambda x: x.current_step,
    {"validation": "validate", "payment": "process_payment", "ledger": "update_ledger", "human_intervention": "human"}
)
workflow.add_edge("human", END)

# Compile
graph = workflow.compile()

def run_p2p_workflow(invoice_data: dict):
    workflow_id = str(uuid.uuid4())
    initial_state = {
        "workflow_id": workflow_id,
        "current_step": "start",
        "invoice_data": invoice_data,
        "context": {},
        "decisions": [],
        "actions": [],
        "verifications": [],
        "failures": [],
        "audit_log": []
    }
    result = graph.invoke(initial_state)
    global workflow_states
    workflow_states[workflow_id] = result
    return workflow_id
