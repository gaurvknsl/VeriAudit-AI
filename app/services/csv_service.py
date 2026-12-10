import csv

import pandas as pd
import logging
import os

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def clean_amount(val):
    """Safely converts currency strings (e.g. "12,000.00") to float."""
    if pd.isna(val) or val == "" or str(val).strip() == "":
        return 0.0
    try:
        # Remove quotes, commas, and spaces
        clean_str = str(val).replace(",", "").replace(" ", "").replace('"', '').replace("'", "")
        return float(clean_str)
    except:
        return 0.0

COLUMN_ALIASES = {
    "date": ["tran date", "txn date", "value date", "date", "transaction date", "txndate"],
    "desc": ["particulars", "description", "narration", "transaction details", "txn details"],
    "debit": ["debit", "withdrawal", "withdrawals", "dr", "dr amount"],
    "credit": ["credit", "deposit", "deposits", "cr", "cr amount"],
    "balance": ["balance", "closing balance", "bal"]
}

def _semicolon_header_line(file_path: str):
    """Find a supported semicolon header without guessing from transaction text."""
    with open(file_path, encoding="utf-8-sig", newline="") as stream:
        def find_header(delimiter, before_line=None):
            stream.seek(0)
            reader = csv.reader(stream, delimiter=delimiter)
            start_line = 0
            try:
                for _ in range(51):
                    if before_line is not None and start_line >= before_line:
                        break
                    row = next(reader, None)
                    if row is None:
                        break
                    names = {name.strip().lower() for name in row}
                    if names.intersection(COLUMN_ALIASES["date"]) and names.intersection(COLUMN_ALIASES["desc"]):
                        return start_line
                    start_line = reader.line_num
            except csv.Error:
                # Format probing must not block the existing pandas reader.
                pass
            return None

        comma = find_header(",")
        return find_header(";", before_line=comma)


def parse_structured_file(file_path: str):
    logger.info(f"📂 Parsing Structured File: {os.path.basename(file_path)}")
    
    is_csv = file_path.lower().endswith(".csv")

    try:
        # 1. Read the file (Handle Excel vs CSV)
        semicolon_header = _semicolon_header_line(file_path) if is_csv else None
        if semicolon_header is not None:
            with open(file_path, encoding="utf-8-sig", newline="") as stream:
                for _ in range(semicolon_header):
                    next(stream)
                df = pd.read_csv(stream, sep=";")
        elif is_csv:
            df = pd.read_csv(file_path)
        else:
            df = pd.read_excel(file_path)

        # 2. Smart Header Detection (Scans first 50 rows)
        header_row_idx = -1
        
        # We convert the dataframe to a list of strings to search easier
        rows_to_scan = 50 if semicolon_header is None else 0
        for i, row in df.head(rows_to_scan).iterrows():
            # Convert entire row to a single lowercase string
            row_str = " ".join([str(x) for x in row.values]).lower()
            
            # CHECK 1: Must have "date"
            has_date = "date" in row_str or "txn" in row_str or "tran" in row_str
            
            # CHECK 2: Must have description-like column
            has_desc = "particulars" in row_str or "description" in row_str or "details" in row_str or "narration" in row_str
            
            if has_date and has_desc:
                header_row_idx = i
                logger.info(f"✅ Found Header at Row {i}")
                break
        
        if header_row_idx == -1 and semicolon_header is None:
            # Fallback: Maybe it has no header and starts at row 0?
            logger.warning("⚠️ No explicit header found. Assuming Row 0.")
            header_row_idx = -1 # Which means 0 in the reload logic below logic
        
        # Reload file with correct header
        if header_row_idx != -1:
            if is_csv:
                df = pd.read_csv(file_path, header=header_row_idx+1)
            else:
                df = pd.read_excel(file_path, header=header_row_idx+1)

        # 3. Normalize Column Names
        df.columns = [str(c).strip().lower() for c in df.columns]
        
        # 4. Map Columns
        found_cols = {}
        for key, candidates in COLUMN_ALIASES.items():
            for c in candidates:
                if c in df.columns:
                    found_cols[key] = c
                    break

        # Validation
        if "date" not in found_cols or "desc" not in found_cols:
            logger.error(f"❌ Missing Columns. Found: {df.columns.tolist()}")
            return {"error": f"Invalid format. Found columns: {df.columns.tolist()}"}

        if semicolon_header is not None:
            for field in ("debit", "credit", "balance"):
                column = found_cols.get(field)
                if column and df[column].astype(str).str.contains(",", regex=False).any():
                    return {
                        "error": "Semicolon CSV amounts must use a decimal point and no comma separators."
                    }

        # 5. Extract Data
        line_items = []
        total_credits = 0.0
        
        for idx, row in df.iterrows():
            # SKIP empty dates (Crucial for Account 9/4)
            if pd.isna(row[found_cols["date"]]): 
                continue

            desc = str(row[found_cols["desc"]])
            
            # SKIP "Opening Balance" rows
            if "opening" in desc.lower() and "balance" in desc.lower():
                continue

            # Amount Logic
            amount = 0.0
            txn_type = "OTHER"
            
            debit_val = 0.0
            credit_val = 0.0

            if "debit" in found_cols: debit_val = clean_amount(row[found_cols["debit"]])
            if "credit" in found_cols: credit_val = clean_amount(row[found_cols["credit"]])

            if credit_val > 0:
                amount = credit_val
                txn_type = "CREDIT"
                total_credits += amount
            elif debit_val > 0:
                amount = debit_val
                txn_type = "DEBIT"
            
            # Category Logic - Enhanced with comprehensive keywords
            category = "OTHER"
            desc_lower = desc.lower()
            
            # SALARY - Expanded keywords for better detection
            salary_keywords = ["salary", "bonus", "bulk posting", "infosys", "globeop", "payroll", 
                             "wages", "stipend", "income", "earnings", "payment credit", "sal cr",
                             "monthly credit", "tds", "pf credit", "provident fund"]
            if any(x in desc_lower for x in salary_keywords): 
                category = "SALARY"
            
            # ALCOHOL - Comprehensive list
            elif any(x in desc_lower for x in ["wines", "bar", "liquor", "tasmac", "theka", "alcohol", 
                                                 "brewery", "pub", "wine shop", "beer", "spirits"]): 
                category = "ALCOHOL"
            
            # GAMBLING - Extended list
            elif any(x in desc_lower for x in ["dream11", "rummy", "bet", "casino", "poker", "lottery",
                                                 "bet365", "betway", "gambling", "wager", "stake"]): 
                category = "GAMBLING"
            
            # RENT - More variations
            elif any(x in desc_lower for x in ["rent", "lease", "housing", "apartment"]): 
                category = "RENT"
            
            # EMI - Loan payments
            elif any(x in desc_lower for x in ["emi", "loan", "installment", "instalment", "equated monthly"]): 
                category = "EMI"
            
            # FOOD - Expanded
            elif any(x in desc_lower for x in ["swiggy", "zomato", "hotel", "food", "restaurant", 
                                                 "cafe", "dining", "eatery", "dominos", "pizza",
                                                 "mcdonald", "kfc", "subway", "starbucks"]): 
                category = "FOOD"
            
            # UTILITIES - New category
            elif any(x in desc_lower for x in ["electricity", "water", "gas", "internet", "broadband",
                                                 "mobile", "phone", "recharge", "bill payment", "utility"]): 
                category = "UTILITIES"
            
            # SHOPPING - New category
            elif any(x in desc_lower for x in ["amazon", "flipkart", "myntra", "shopping", "purchase",
                                                 "store", "mall", "retail", "ecommerce"]): 
                category = "SHOPPING"
            
            # TRANSPORT - New category
            elif any(x in desc_lower for x in ["uber", "ola", "taxi", "metro", "bus", "train", "fuel",
                                                 "petrol", "diesel", "parking", "toll", "transport"]): 
                category = "TRANSPORT"
            
            # HEALTHCARE - New category
            elif any(x in desc_lower for x in ["hospital", "doctor", "medical", "pharmacy", "medicine",
                                                 "clinic", "health", "insurance premium"]): 
                category = "HEALTHCARE"


            line_items.append({
                "date": str(row[found_cols["date"]]),
                "description": desc,
                "amount": amount,
                "type": txn_type,
                "category": category
            })

        logger.info(f"✅ Extracted {len(line_items)} transactions.")

        return {
            "document_type": "BANK_STATEMENT",
            "metadata": {
                "entity_name": "CSV Upload",
                "entity_id": None,
                "date": "Extracted"
            },
            "financials": {
                "currency": "INR",
                "total_amount": clean_amount(df.iloc[-1][found_cols["balance"]]) if "balance" in found_cols else 0.0
            },
            "line_items": line_items
        }

    except Exception as e:
        logger.error(f"❌ Crash on file {file_path}: {str(e)}")
        return {"error": f"Parser Error: {str(e)}"}