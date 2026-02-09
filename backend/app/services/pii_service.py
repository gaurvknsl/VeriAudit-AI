import requests
import logging

PRESIDIO_ANALYZER_URL = "http://localhost:3000/analyze"
PRESIDIO_ANONYMIZER_URL = "http://localhost:5000/anonymize"

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def mask_pii(text: str) -> str:

    if not text or not text.strip():
        return text

    try:
        analyzer_payload = {
            "text": text,
            "language": "en"
        }

        analyzer_response = requests.post(
            PRESIDIO_ANALYZER_URL,
            json=analyzer_payload,
            timeout=5
        )

        analyzer_response.raise_for_status()
        analyzer_results = analyzer_response.json()

        anonymizer_payload = {
            "text": text,
            "analyzer_results": analyzer_results
        }

        anonymizer_response = requests.post(
            PRESIDIO_ANONYMIZER_URL,
            json=anonymizer_payload,
            timeout=5
        )

        anonymizer_response.raise_for_status()
        anonymized = anonymizer_response.json()

        return anonymized.get("text", text)

    except Exception as e:
        logger.error(f"PII masking failed: {e}")

        return "[PII_REDACTED]"
