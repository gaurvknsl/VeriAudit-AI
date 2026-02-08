from fastapi import FastAPI
from api.endpoints import router

app = FastAPI(title="Financial Document Intelligence Engine")

app.include_router(router)

@app.get("/")
def health():
    return {"status": "Backend running"}
