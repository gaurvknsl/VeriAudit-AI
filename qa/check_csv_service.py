import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from app.services import csv_service


class StructuredCSVParsingTests(unittest.TestCase):
    def test_uppercase_csv_extension(self):
        header_and_data = (
            "Date,Description,Debit,Credit,Balance\n"
            "2026-01-01,Payroll,0,250,250\n"
        )
        with TemporaryDirectory() as folder:
            path = Path(folder) / "synthetic.CSV"
            for preamble in ("", "Bank Export,,,,\n"):
                with self.subTest(preamble=bool(preamble)):
                    path.write_text(preamble + header_and_data, encoding="utf-8")
                    result = csv_service.parse_structured_file(str(path))
                    self.assertNotIn("error", result)
                    self.assertEqual(result["line_items"][0]["amount"], 250.0)
                    self.assertEqual(result["line_items"][0]["type"], "CREDIT")
                    self.assertEqual(result["financials"]["total_amount"], 250.0)
