"""Run a browser smoke test against a built frontend and a temporary SQLite API."""

import json
import os
import secrets
import socket
import sqlite3
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from time import monotonic, sleep
from urllib.error import URLError
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parents[1]
FRONTEND = "http://127.0.0.1:3000"
BACKEND = "http://127.0.0.1:8000"
SAMPLE = ROOT / "public/samples/veriaudit-demo.csv"


def serve_fixture(work: Path) -> None:
    import uvicorn

    # The parent gives this subprocess an isolated cwd and explicit database.
    from app.api import endpoints
    from app.main import app
    from app.services import audit_logger

    def unexpected_ai(*_args, **_kwargs):
        raise AssertionError("The synthetic CSV must not invoke external AI.")

    endpoints.analyze_financial_documents = unexpected_ai
    audit_logger.AUDIT_FILE = work / "audit-backup.json"
    uvicorn.run(app, host="127.0.0.1", port=8000)


def wait_until_ready(url, process):
    deadline = monotonic() + 45
    while monotonic() < deadline and process.poll() is None:
        try:
            with urlopen(url, timeout=1) as response:
                if response.status == 200:
                    return
        except URLError:
            sleep(0.25)
    raise RuntimeError(f"Server failed to start: {url}")


def check_upload(session):
    from playwright.sync_api import expect, sync_playwright

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        context = browser.new_context(accept_downloads=True, service_workers="block")

        def local_only(route):
            if route.request.url.startswith((FRONTEND + "/", BACKEND + "/")):
                route.continue_()
            else:
                route.abort()

        context.route("**/*", local_only)
        context.add_cookies([{"name": "session_id", "value": session, "url": FRONTEND, "httpOnly": True}])
        page = context.new_page()
        page.goto(FRONTEND + "/register")
        page.get_by_placeholder("Atlas Lending Co.").fill("Synthetic institution")
        page.get_by_placeholder("Jordan Lee").fill("Synthetic tester")
        page.get_by_placeholder("lender@veriaudit.ai").fill("synthetic@example.test")
        page.locator('input[type="password"]').fill(secrets.token_urlsafe(24))
        page.get_by_role("button", name="Create Account").click()
        page.wait_for_url(FRONTEND + "/home")
        expect(page.get_by_role("heading", name="VeriAudit Home")).to_be_visible()
        with page.expect_download() as download:
            page.get_by_role("link", name="Download a synthetic sample CSV").click()
        assert download.value.path().read_bytes() == SAMPLE.read_bytes()
        submit = page.get_by_role("button", name="Generate Report via Upload")
        expect(submit).to_be_disabled()
        page.locator('input[type="file"]').set_input_files({
            "name": "synthetic.CSV",
            "mimeType": "text/csv",
            "buffer": SAMPLE.read_bytes(),
        })
        with page.expect_response(
            lambda response: response.url == BACKEND + "/analyze"
            and response.request.method == "POST"
        ) as upload:
            submit.click()
        assert upload.value.status == 200, upload.value.text()
        result = upload.value.json()
        expect(page.get_by_role("heading", name="Borrower Financial Report")).to_be_visible()
        assert result["audit"]["saved_to_db"] is True
        assert result["rules"]["summary"]["total_credits"] == 1000.0
        browser.close()
        return result["audit"]["doc_id"]


def main():
    from init_tables import initialize_sqlite

    if any(p.name != ".env.example" for p in ROOT.glob(".env*")):
        raise RuntimeError("Run the browser smoke test in a clean checkout without dotenv files.")

    # The default CORS allowlist accepts this frontend origin. Refuse to use
    # an already running service on either port.
    for port in (3000, 8000):
        with socket.socket() as probe:
            probe.bind(("127.0.0.1", port))

    with TemporaryDirectory(prefix="veriaudit-browser-") as tmp:
        work = Path(tmp)
        db = initialize_sqlite(str(work / "fixture.sqlite3"))
        session = secrets.token_urlsafe(24)
        with sqlite3.connect(db) as conn:
            conn.execute("INSERT INTO users VALUES (?, ?, ?, ?)", (
                "fixture", "synthetic@example.test", "fixture", "fixture",
            ))
            conn.execute(
                "INSERT INTO sessions VALUES (?, ?, datetime('now', '+15 minutes'))",
                (session, "fixture"),
            )

        # No service credentials are passed to the API or frontend.
        env = {"PATH": os.environ["PATH"], "HOME": str(work), "NEXT_TELEMETRY_DISABLED": "1"}
        backend_env = {
            **env,
            "PYTHONPATH": str(ROOT),
            "DATABASE_URL": f"sqlite:///{db.as_posix()}",
            "DEMO_MODE": "false",
            "PYTHON_DOTENV_DISABLED": "1",
        }
        next_bin = ROOT / "node_modules/next/dist/bin/next"
        with (
            subprocess.Popen(
                [sys.executable, str(Path(__file__).resolve()), "--serve", str(work)],
                cwd=work, env=backend_env,
            ) as api,
            subprocess.Popen(
                ["node", str(next_bin), "start", "--hostname", "127.0.0.1", "--port", "3000"],
                cwd=ROOT, env=env,
            ) as frontend,
        ):
            try:
                wait_until_ready(BACKEND + "/", api)
                wait_until_ready(FRONTEND + "/samples/veriaudit-demo.csv", frontend)
                doc_id = check_upload(session)
            finally:
                api.terminate()
                frontend.terminate()

        with sqlite3.connect(db) as conn:
            assert conn.execute("SELECT doc_id, filename FROM audit_logs").fetchall() == [
                (doc_id, "synthetic.CSV"),
            ]
        backups = json.loads((work / "audit-backup.json").read_text())
        assert len(backups) == 1 and backups[0]["doc_id"] == doc_id
        print("PASS: sample download, CSV upload, and audit persistence")


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--serve":
        serve_fixture(Path(sys.argv[2]))
    else:
        main()
