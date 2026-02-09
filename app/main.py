from fastapi import FastAPI
from app.api.endpoints import router as api_router

app = FastAPI(title="VeriAudit AI Backend")
app.include_router(api_router)

@app.get("/")
def root():
    return {"status": "Backend running"}
