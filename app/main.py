from fastapi import FastAPI
from app.api.endpoints import router as api_router
from dotenv import load_dotenv
load_dotenv()
from app.auth.routes import router as auth_router

app = FastAPI(title="VeriAudit AI Backend")
app.include_router(api_router)
app.include_router(auth_router)

@app.get("/")
def root():
    return {"status": "Backend running"}
