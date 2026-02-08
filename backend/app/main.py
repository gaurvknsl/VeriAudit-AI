from fastapi import FastAPI

app = FastAPI(title="VeriAudit AI Backend")

@app.get("/")
def root():
    return {"status": "Backend running"}

