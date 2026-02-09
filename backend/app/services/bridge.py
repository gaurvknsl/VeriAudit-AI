import requests

#INTELLIGENCE_URL = "http://localhost:3001/intelligence/analyze"

'''def call_intelligence(document: dict):
    response = requests.post(
        INTELLIGENCE_URL,
        json={"document": document},
        timeout=15
    )
    response.raise_for_status()
    return response.json()'''

def call_intelligence(document: dict):
    return {
        "document_type": "unknown",
        "findings": [],
        "confidence": 0.99
    }


