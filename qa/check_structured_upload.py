"""Exercise the structured upload route without persistent services."""
import io
import os
import shutil
import types
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.services import csv_service

ENDPOINT_SOURCE = (
    Path(__file__).resolve().parents[1] / "app/api/endpoints.py"
).read_text(encoding="utf-8")


def _stub(name, **attrs):
    module = types.ModuleType(name)
    module.__dict__.update(attrs)
    return module


class StructuredUploadTests(unittest.TestCase):
    def test_reports_whether_synthetic_audit_was_saved(self):
        for commit_fails in (False, True):
            for delimiter in (",", ";"):
                with self.subTest(commit_fails=commit_fails, delimiter=delimiter):
                    self._check_upload(commit_fails, delimiter)

    def _check_upload(self, commit_fails, delimiter):
        db = Mock()
        if commit_fails:
            db.commit.side_effect = RuntimeError("synthetic commit failure")
        logger = Mock()
        analyze_pdf = Mock(side_effect=AssertionError("CSV must not call the AI bridge"))
        stubs = {
            "sqlalchemy": _stub("sqlalchemy"),
            "sqlalchemy.orm": _stub("sqlalchemy.orm", Session=object),
            "app.services.bridge": _stub(
                "app.services.bridge", analyze_financial_documents=analyze_pdf
            ),
            "app.services.audit_logger": _stub(
                "app.services.audit_logger", log_audit=logger
            ),
            "app.services.pii_service": _stub(
                "app.services.pii_service", mask_pii=lambda text: text
            ),
            "app.database": _stub("app.database", get_db=lambda: db),
            "app.models": _stub("app.models", AuditLog=types.SimpleNamespace),
            "app.auth.dependencies": _stub(
                "app.auth.dependencies",
                get_current_user=lambda: types.SimpleNamespace(email="demo@example.invalid"),
            ),
        }
        module = types.ModuleType("app.api._synthetic_endpoints")
        with patch.dict("sys.modules", stubs):
            exec(compile(ENDPOINT_SOURCE, "app/api/endpoints.py", "exec"), vars(module))

        # Capture the route's uploaded bytes without writing a real statement to disk.
        uploaded = io.BytesIO()
        class Sink:
            def __enter__(self):
                return uploaded

            def __exit__(self, *_):
                return False

        module.open = lambda *_: Sink()
        module.os = types.SimpleNamespace(path=os.path, makedirs=Mock())
        module.shutil = types.SimpleNamespace(copyfileobj=shutil.copyfileobj, rmtree=Mock())
        read_csv = csv_service.pd.read_csv

        csv_data = "Date,Description,Debit,Credit,Balance\n2026-01-01,Payroll,0,250,250\n"
        encoding = "utf-8-sig" if delimiter == ";" else "utf-8"

        api = FastAPI()
        api.include_router(module.router)
        with patch.object(
            csv_service, "open",
            side_effect=lambda _path, **kw: io.StringIO(
                uploaded.getvalue().decode(kw["encoding"])
            ),
            create=True,
        ), patch.object(
            csv_service.pd, "read_csv",
            side_effect=lambda _path, **kw: read_csv(io.BytesIO(uploaded.getvalue()), **kw),
        ), TestClient(api) as client:
            response = client.post(
                "/analyze",
                files={"file1": (
                    "synthetic.CSV",
                    csv_data.replace(",", delimiter).encode(encoding),
                    "text/csv",
                )},
            )
        self.assertEqual(response.status_code, 200, response.text)
        report = response.json()
        self.assertEqual(report["intelligence"]["line_items"][0]["amount"], 250.0)
        self.assertIn("risk_score", report["rules"])
        self.assertIs(report["audit"]["saved_to_db"], not commit_fails)
        db.commit.assert_called_once()
        logger.assert_called_once()
        analyze_pdf.assert_not_called()
