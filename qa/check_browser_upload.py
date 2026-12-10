"""Check the same-origin sign-in and upload with an isolated provider fixture."""

import base64
import hashlib
import json
import os
import socket
import sqlite3
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from time import monotonic, sleep
from http.cookiejar import CookieJar
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import (
    HTTPRedirectHandler, HTTPCookieProcessor, Request, build_opener, urlopen,
)


ROOT = Path(__file__).resolve().parents[1]
FRONTEND = "http://127.0.0.1:3000"
BACKEND = "http://127.0.0.1:8000"
SAMPLE = ROOT / "public/samples/veriaudit-demo.csv"
SYNTHETIC_EMAIL = "synthetic@example.test"


def provider_callback(location):
    destination = urlsplit(location)
    assert destination.scheme == "https" and destination.netloc == "accounts.google.com"
    query = parse_qs(destination.query)
    assert query["redirect_uri"] == [FRONTEND + "/api/auth/google/callback"]
    assert query["code_challenge_method"] == ["S256"]
    return query["redirect_uri"][0] + "?" + urlencode({
        "state": query["state"][0],
        "code": "fixture." + query["nonce"][0] + "." + query["code_challenge"][0],
    })


def serve_fixture(work: Path) -> None:
    import uvicorn

    # The parent gives this subprocess an isolated cwd and explicit database.
    if (
        os.getenv("APP_URL") != FRONTEND
        or os.getenv("DATABASE_URL") != f"sqlite:///{(work / 'fixture.sqlite3').as_posix()}"
    ):
        raise RuntimeError("The provider fixture requires an isolated loopback test database.")
    from app.api import endpoints
    from app.auth import google_oauth
    from app.main import app
    from app.services import audit_logger

    def unexpected_ai(*_args, **_kwargs):
        raise AssertionError("The synthetic CSV must not invoke external AI.")

    def isolated_exchange(app_url, code, nonce, verifier):
        challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip("=")
        if app_url != FRONTEND or code != ".".join(("fixture", nonce, challenge)):
            raise ValueError("Unexpected synthetic provider response.")
        return google_oauth.VerifiedGoogleIdentity("local-test-provider-user", SYNTHETIC_EMAIL)

    google_oauth.exchange_code = isolated_exchange
    endpoints.analyze_financial_documents = unexpected_ai
    audit_logger.AUDIT_FILE = work / "audit-backup.json"
    uvicorn.run(app, host="127.0.0.1", port=8000, access_log=False)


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


def check_upload():
    from playwright.sync_api import expect, sync_playwright

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        context = browser.new_context(accept_downloads=True, service_workers="block")

        def local_only(route):
            if route.request.url.startswith(FRONTEND + "/"):
                route.continue_()
            else:
                route.abort()

        def simulate_provider(route):
            # Fetch the real local OAuth start response, but emulate the
            # provider consent redirect instead of making an external call.
            response = route.fetch(max_redirects=0)
            assert response.status == 303
            headers = response.headers.copy()
            headers["location"] = provider_callback(headers["location"])
            route.fulfill(response=response, headers=headers)

        context.route("**/*", local_only)
        context.route(FRONTEND + "/api/auth/google/start?**", simulate_provider)
        page = context.new_page()
        page.goto(FRONTEND + "/home")
        page.get_by_role("link", name="Continue with Google").click()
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
            lambda response: response.url == FRONTEND + "/api/analyze"
            and response.request.method == "POST"
        ) as upload:
            submit.click()
        assert upload.value.status == 200, upload.value.text()
        result = upload.value.json()
        expect(page.get_by_role("heading", name="Borrower Financial Report")).to_be_visible()
        check_result(result)
        page.get_by_role("button", name="Sign Out").click()
        page.wait_for_url(FRONTEND + "/auth")
        page.goto(FRONTEND + "/home")
        expect(page.get_by_role("heading", name="Account Login")).to_be_visible()
        browser.close()
        return result["audit"]["doc_id"]


def check_result(result):
    assert result["audit"]["saved_to_db"] is True
    assert result["rules"]["summary"]["total_credits"] == 1000.0


def check_http_upload():
    """The same real built servers and HTTP contract, without requiring Chrome."""
    class NoRedirect(HTTPRedirectHandler):
        def redirect_request(self, req, fp, code, msg, headers, newurl):
            return None

    opener = build_opener(NoRedirect, HTTPCookieProcessor(CookieJar()))

    def request(path, *, data=None, headers=None, expected=200):
        req = Request(FRONTEND + path, data=data, headers=headers or {})
        try:
            response = opener.open(req, timeout=10)
        except HTTPError as exc:
            response = exc
        with response:
            assert response.code == expected, (path, response.code, expected)
            return response.headers, response.read()

    request("/home", expected=307)
    headers, _ = request("/api/auth/google/start?next=%2Fhome", expected=303)
    callback = provider_callback(headers["Location"]).removeprefix(FRONTEND)
    headers, _ = request(callback, expected=303)
    assert headers["Location"] == FRONTEND + "/home"
    _, user = request("/api/auth/me")
    assert json.loads(user)["user"]["email"] == SYNTHETIC_EMAIL
    _, page = request("/home")
    assert b"VeriAudit Home" in page
    _, sample = request("/samples/veriaudit-demo.csv")
    assert sample == SAMPLE.read_bytes()

    boundary = "veriaudit-synthetic-csv-boundary"
    data = (
        f'--{boundary}\r\nContent-Disposition: form-data; name="file1"; filename="synthetic.CSV"\r\n'
        'Content-Type: text/csv\r\n\r\n'
    ).encode() + sample + f"\r\n--{boundary}--\r\n".encode()
    _, body = request(
        "/api/analyze", data=data, headers={
            "Origin": FRONTEND, "Content-Type": f"multipart/form-data; boundary={boundary}",
        },
    )
    result = json.loads(body)
    check_result(result)
    request("/api/auth/logout", data=b"", headers={"Origin": FRONTEND})
    request("/api/auth/me", expected=401)
    return result["audit"]["doc_id"]


def main(*, http_only=False):
    from init_tables import initialize_sqlite

    if any(p.name != ".env.example" for p in ROOT.glob(".env*")):
        raise RuntimeError("Run the browser smoke test in a clean checkout without dotenv files.")

    # Refuse to reuse an already running service on either loopback port.
    for port in (3000, 8000):
        with socket.socket() as probe:
            probe.bind(("127.0.0.1", port))

    with TemporaryDirectory(prefix="veriaudit-browser-") as tmp:
        work = Path(tmp)
        db = initialize_sqlite(str(work / "fixture.sqlite3"))
        # Test both servers under the browser-visible loopback URL. The
        # backend uses its own ephemeral database and a test-only provider.
        env = {
            "PATH": os.environ["PATH"], "HOME": str(work), "NEXT_TELEMETRY_DISABLED": "1",
            "APP_URL": FRONTEND, "BACKEND_URL": BACKEND,
        }
        backend_env = {
            **env,
            "GOOGLE_CLIENT_ID": "local-fixture-only",
            "GOOGLE_CLIENT_SECRET": "local-fixture-only",
            "PYTHONPATH": str(ROOT),
            "DATABASE_URL": f"sqlite:///{db.as_posix()}",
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
                doc_id = check_http_upload() if http_only else check_upload()
            finally:
                api.terminate()
                frontend.terminate()

        with sqlite3.connect(db) as conn:
            assert conn.execute("SELECT doc_id, filename, user_email FROM audit_logs").fetchall() == [
                (doc_id, "synthetic.CSV", SYNTHETIC_EMAIL),
            ]
            assert conn.execute("SELECT COUNT(*) FROM sessions").fetchone() == (0,)
        backups = json.loads((work / "audit-backup.json").read_text())
        assert len(backups) == 1 and backups[0]["doc_id"] == doc_id
        mode = "HTTP" if http_only else "browser"
        print(f"PASS ({mode}): provider callback, sign-in, CSV upload, audit persistence, and logout")


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--serve":
        serve_fixture(Path(sys.argv[2]))
    else:
        main(http_only=sys.argv[1:] == ["--http-only"])
