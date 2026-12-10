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

    def test_downloadable_sample_parses(self):
        sample = Path(__file__).resolve().parents[1] / "public/samples/veriaudit-demo.csv"
        result = csv_service.parse_structured_file(str(sample))

        self.assertNotIn("error", result)
        self.assertEqual(
            [(row["type"], row["amount"]) for row in result["line_items"]],
            [("CREDIT", 1000.0), ("DEBIT", 125.5)],
        )
        self.assertEqual(result["financials"]["total_amount"], 874.5)

    def test_semicolon_export_with_bom_and_optional_preamble(self):
        content = (
            "Date;Description;Debit;Credit;Balance\n"
            '2026-01-01;"Synthetic note; with comma, too";0;250.50;250.50\n'
        )
        with TemporaryDirectory() as folder:
            path = Path(folder) / "semicolon.CSV"
            for encoding in ("utf-8", "utf-8-sig"):
                for preamble in ("", "Synthetic export\n", "Synthetic export\n\n"):
                    with self.subTest(preamble=preamble, encoding=encoding):
                        path.write_text(preamble + content, encoding=encoding)
                        result = csv_service.parse_structured_file(str(path))
                        self.assertNotIn("error", result)
                        self.assertEqual(result["line_items"][0]["description"], "Synthetic note; with comma, too")
                        self.assertEqual(result["line_items"][0]["amount"], 250.5)
                        self.assertEqual(result["financials"]["total_amount"], 250.5)

    def test_semicolon_export_rejects_decimal_comma(self):
        content = (
            "Date;Description;Debit;Credit;Balance\n"
            "2026-01-01;Synthetic sample;0;250,50;250,50\n"
        )
        with TemporaryDirectory() as folder:
            path = Path(folder) / "semicolon.csv"
            path.write_text(content, encoding="utf-8")
            result = csv_service.parse_structured_file(str(path))
        self.assertIn("decimal point", result["error"])

    def test_comma_export_keeps_semicolon_in_quoted_description(self):
        content = (
            "Date,Description,Debit,Credit,Balance\n"
            '2026-01-01,"Synthetic note; not a delimiter",0,250.50,250.50\n'
        )
        with TemporaryDirectory() as folder:
            path = Path(folder) / "comma.csv"
            path.write_text(content, encoding="utf-8-sig")
            result = csv_service.parse_structured_file(str(path))
        self.assertNotIn("error", result)
        self.assertEqual(result["line_items"][0]["description"], "Synthetic note; not a delimiter")
        self.assertEqual(result["financials"]["total_amount"], 250.5)
