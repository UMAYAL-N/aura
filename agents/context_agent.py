import faiss
import numpy as np
from sentence_transformers import SentenceTransformer

# Mock vector DB
model = SentenceTransformer('all-MiniLM-L6-v2')
index = faiss.IndexFlatL2(384)  # Dimension for the model

# Mock data
documents = [
    "Vendor ABC Corp has good payment history",
    "Previous invoice from ABC Corp was for $3000",
    "Contract with ABC Corp allows up to $10000 per invoice",
    "Standard approval threshold is $5000"
]
embeddings = model.encode(documents)
index.add(np.array(embeddings))

def retrieve_context(invoice_data):
    query = f"Vendor {invoice_data['vendor']} invoice amount {invoice_data['amount']}"
    query_embedding = model.encode([query])
    distances, indices = index.search(np.array(query_embedding), k=3)
    
    context = []
    for i in indices[0]:
        if i < len(documents):
            context.append(documents[i])
    
    return context