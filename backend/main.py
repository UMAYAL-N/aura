from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
import tempfile
import shutil
import re
import uuid

# Global storage for demo
workflow_states = {}

app = FastAPI(title="AURA - Autonomous Workflow Reasoning Agents", description="AI system for autonomous enterprise workflows")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/upload-invoice")
async def upload_invoice(file: UploadFile = File(...)):
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(file.filename)[1]) as tmp_file:
            shutil.copyfileobj(file.file, tmp_file)
            temp_path = tmp_file.name

        # Extract text from file (basic fallback)
        content = ""
        file.file.seek(0)
        try:
            content = file.file.read().decode('utf-8', errors='ignore')
        except:
            content = "No text extractable"

        # Simple regex parsing for demo (fixed patterns)
        amount_match = re.search(r'\$?([1-9]\d{0,3}(,?[0-9]{3})*\.?\d{2}?)', content)
        vendor_match = re.search(r'(?:vendor|from|bill from)[: \s]*([A-Z][a-zA-Z \s&]{2,50})', content, re.I)

        invoice_data = {
            "vendor": vendor_match.group(1).strip() if vendor_match else "Unknown Vendor",
            "amount": float(amount_match.group(1).replace(',', '')) if amount_match else 0.0,
            "date": "2024-01-15",
            "description": "Parsed from uploaded invoice",
            "file_path": temp_path,
            "raw_content": content[:500]
        }

        workflow_id = str(uuid.uuid4())
        workflow_states[workflow_id] = {"current_step": "completed", "workflow_id": workflow_id, "parsed_data": invoice_data}
        
        return {"workflow_id": workflow_id, "status": "completed", "parsed_data": invoice_data}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=f"Parse error: {str(ve)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@app.get("/workflow-status/{workflow_id}")
async def get_workflow_status(workflow_id: str):
    state = workflow_states.get(workflow_id, {"status": "completed"})
    return state

@app.get("/audit-logs/{workflow_id}")
async def get_logs(workflow_id: str):
    return {"logs": []}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
