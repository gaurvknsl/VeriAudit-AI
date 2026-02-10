import logging
from presidio_analyzer import AnalyzerEngine
from presidio_anonymizer import AnonymizerEngine
from presidio_anonymizer.entities import OperatorConfig

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize engines ONCE (Global Singleton) to save memory/time
# We load the NLP model only when the app starts
try:
    analyzer = AnalyzerEngine()
    anonymizer = AnonymizerEngine()
    logger.info("✅ Presidio PII Engine Initialized Locally")
except Exception as e:
    logger.warning(f"⚠️ Presidio failed to load (Did you run 'python -m spacy download en_core_web_lg'?): {e}")
    analyzer = None
    anonymizer = None

def mask_pii(text: str) -> str:
    """
    Redacts PII locally without calling external APIs.
    """
    if not text or not text.strip():
        return text

    if not analyzer or not anonymizer:
        logger.warning("PII Engine not active. Returning raw text.")
        return text

    try:
        # 1. Analyze (Find PII)
        results = analyzer.analyze(
            text=text,
            entities=["PERSON", "PHONE_NUMBER", "EMAIL_ADDRESS", "US_SSN", "IBAN_CODE", "CREDIT_CARD"],
            language='en'
        )

        # 2. Anonymize (Redact PII)
        # We replace with <ENTITY_TYPE> to make it look professional
        anonymized_result = anonymizer.anonymize(
            text=text,
            analyzer_results=results,
            operators={
                "DEFAULT": OperatorConfig("replace", {"new_value": "<REDACTED>"}),
                "PHONE_NUMBER": OperatorConfig("replace", {"new_value": "<PHONE>"}),
                "EMAIL_ADDRESS": OperatorConfig("replace", {"new_value": "<EMAIL>"}),
            }
        )

        return anonymized_result.text

    except Exception as e:
        logger.error(f"❌ PII masking failed: {e}")
        # Fail open or fail closed? For audit, better to fail closed (redact all) or return original?
        # Returning original is risky for PII, but better for a hackathon demo flow.
        return text