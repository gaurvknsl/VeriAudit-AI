# 🛡️ VeriAudit: AI-Powered Forensic Audit System

![Status](https://img.shields.io/badge/Status-Prototype-blue)
![AI](https://img.shields.io/badge/AI-Generative-purple)
![Stack](https://img.shields.io/badge/Stack-Python%20|%20Node.js%20|%20Next.js-green)
![License](https://img.shields.io/badge/License-MIT-orange)

> **"Credit scores look at history. VeriAudit looks at behavior."**

VeriAudit is an automated financial forensic engine that analyzes bank statements (PDF, Excel, CSV) to detect fraud, assess creditworthiness, and uncover high-risk behaviors that traditional audits miss.

---

## 🚀 The Problem
Banks and lenders lose billions annually because **Credit Scores (CIBIL)** are incomplete. They don't reveal:
* 🎰 **Gambling Addiction** (e.g., Dream11, Poker)
* 🍷 **High-Risk Lifestyle Spending** (e.g., Excessive Alcohol, luxury spending vs. low income)
* 💸 **Income Inflation** (Fake salary credits)

Human auditors are slow, expensive, and prone to error. **VeriAudit automates this in seconds.**

---

## 💡 The Solution: Hybrid Neuro-Symbolic Architecture
VeriAudit uses a **"Compound AI System"** architecture to combine mathematical precision with contextual understanding.

### 🚦 The "Traffic Cop" Architecture
1.  **Structured Data (Excel/CSV) → The Fast Lane ⚡**
    * Handled by **Python (Pandas)**.
    * **Why?** 100% deterministic accuracy for calculating Income vs. Expense, Debt-to-Income ratios, and Balance sheets.
2.  **Unstructured Data (PDF/Images) → The Brain Lane 🧠**
    * Handled by **Node.js (Generative AI Agent)**.
    * **Why?** Uses Vision & RAG to "read" messy documents, understand context (e.g., "This 'Sent to Ramesh' is likely rent"), and extract hidden fraud signals.

---

## ✨ Key Features
* **🔍 Multi-Format Support:** Drag & drop support for `.pdf`, `.xlsx`, `.csv`.
* **🚨 Automatic Fraud Detection:** Flags gambling apps, bounced checks, and suspicious patterns.
* **📊 Financial Health Dashboard:** Visualizes "Money In" vs. "Money Out" and calculates a real-time **Risk Score (0-100)**.
* **🛡️ Privacy First:** PII (Personally Identifiable Information) is automatically masked before logging.
* **✅ Instant Verdict:** Generates a clear **APPROVE** or **REJECT** recommendation for loan officers.

---

## 🛠️ Tech Stack

| Component | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | **Next.js (React) + Tailwind CSS** | Interactive Dashboard, File Upload, Risk Visualization |
| **Backend Core** | **Python (FastAPI)** | API Router, Rule Engine, Database Orchestration |
| **Data Engine** | **Pandas** | High-speed structured data analysis |
| **AI Agent** | **Node.js + Google Gemini/Backboard** | Unstructured document understanding & OCR |
| **Database** | **SQLite / SQLAlchemy** | Audit logs and user history storage |

## Local SQLite setup

From the repository root, create and activate a virtual environment, then run:

```sh
python -m pip install -r requirements.txt
python -m spacy download en_core_web_lg
python init_tables.py --db .venv/veriaudit-local.sqlite3
export DATABASE_URL="sqlite:///./.venv/veriaudit-local.sqlite3"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --no-access-log
```

If you use PowerShell, set the variable with
`$env:DATABASE_URL = "sqlite:///./.venv/veriaudit-local.sqlite3"`.
The database directory must already exist. The initializer uses only the path
you give it and adds missing tables; it does not migrate existing schemas or
disable authentication. Use synthetic records for local checks.

## Local sign-in

FastAPI owns the session used by the site and the upload API. In Google Cloud
Console, configure a Web application OAuth client with
`http://localhost:3000/api/auth/google/callback` as an authorized redirect URI.
On FastAPI, set the Google client ID and secret, plus
`APP_URL=http://localhost:3000`. Set the same `APP_URL` in Next, set its
server-side `BACKEND_URL=http://127.0.0.1:8000`, and run `npm ci && npm run dev`.
Open `http://localhost:3000` (use that exact origin). In a hosted setup use an
HTTPS `APP_URL` and a trusted backend URL; do not expose OAuth secrets to the
browser. Uploads now go to Next at `/api/analyze`, not a public client-side API
URL. Prototype email login and registration did not provide a verified
identity and are no longer offered. Do not use production data for testing.

## Local CSV smoke test

CSV statements can use comma or semicolon delimiters and an optional UTF-8 BOM.
For semicolon files, use a decimal point and omit comma separators in amounts.

From the repository root, activate a Python virtual environment (tested with
Python 3.12) and install the backend dependencies and test client:

```sh
python -m pip install -r requirements.txt httpx
python -m unittest -v qa.check_google_oauth qa.check_csv_service qa.check_structured_upload qa.check_sqlite_sessions qa.check_sqlite_init
```

The tests use synthetic data only. To initialize the real API's local PII
redactor, first install its spaCy model with
`python -m spacy download en_core_web_lg`. It is a separate download. Do not use
real statements for local testing.

This sends a generated CSV through the `/analyze` route using FastAPI's
in-process test client. It checks the parsed amount, report, and database-save
status both when the simulated commit succeeds and when it fails. It does not
need credentials, a running backend, a database, or an external AI service.

## Browser smoke test (synthetic CSV)

In a clean checkout with Google Chrome installed and ports 3000 and 8000 free,
activate the Python environment from the SQLite setup above. Install and build
the frontend for the local API, then run the smoke test:

```sh
npm ci
npm run build
python -m pip install playwright==1.60.0
python -m qa.check_browser_upload
```

The test starts both servers on loopback and shuts them down afterward. It
simulates Google consent and the verified provider response in the test process,
then exercises the real callback, persisted session, browser upload, report,
and sign-out. It checks the report ID in temporary SQLite and the JSON audit,
and checks that the server revoked the session. No session is inserted by the
test, and no credentials or external AI are required. To exercise the same
local HTTP flow without installed Chrome, run
`python -m qa.check_browser_upload --http-only`. Neither mode contacts Google.
