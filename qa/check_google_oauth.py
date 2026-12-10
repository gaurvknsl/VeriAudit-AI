"""Check our provider adapter's verified-identity contract without Google access."""

from unittest import TestCase
from unittest.mock import Mock, patch
from urllib.parse import parse_qs, urlsplit

from app.auth import google_oauth


class GoogleOAuthTests(TestCase):
    def test_provider_request_uses_configured_callback_and_pkce(self):
        with patch.dict("os.environ", {"GOOGLE_CLIENT_ID": "test-client", "GOOGLE_CLIENT_SECRET": "test-secret"}):
            url = google_oauth.authorization_url(
                "http://localhost:3000", "test-state", "test-nonce", "test-challenge"
            )
        parsed = urlsplit(url)
        self.assertEqual((parsed.scheme, parsed.netloc), ("https", "accounts.google.com"))
        query = parse_qs(parsed.query)
        self.assertEqual(query["redirect_uri"], ["http://localhost:3000/api/auth/google/callback"])
        self.assertEqual(query["state"], ["test-state"])
        self.assertEqual(query["nonce"], ["test-nonce"])
        self.assertEqual(query["code_challenge_method"], ["S256"])

    def test_verified_provider_response_is_the_only_identity_source(self):
        token_response = Mock(status_code=200)
        token_response.json.return_value = {"id_token": "unit-test-token"}
        claims = {
            "sub": "synthetic-subject",
            "email": "Synthetic@example.test",
            "email_verified": True,
            "nonce": "unit-test-nonce",
        }
        with (
            patch.dict("os.environ", {"GOOGLE_CLIENT_ID": "test-client", "GOOGLE_CLIENT_SECRET": "test-secret"}),
            patch.object(google_oauth.requests, "post", return_value=token_response) as post,
            patch.object(google_oauth.id_token, "verify_oauth2_token", return_value=claims) as verify,
        ):
            identity = google_oauth.exchange_code(
                "http://localhost:3000", "unit-test-code", "unit-test-nonce", "unit-test-verifier"
            )
        self.assertEqual(identity, google_oauth.VerifiedGoogleIdentity("synthetic-subject", "synthetic@example.test"))
        self.assertEqual(post.call_args.kwargs["data"]["code_verifier"], "unit-test-verifier")
        self.assertEqual(verify.call_args.kwargs["audience"], "test-client")

    def test_provider_denial_is_a_sign_in_failure(self):
        with (
            patch.dict("os.environ", {"GOOGLE_CLIENT_ID": "test-client", "GOOGLE_CLIENT_SECRET": "test-secret"}),
            patch.object(google_oauth.requests, "post", return_value=Mock(status_code=400)),
            patch.object(google_oauth.id_token, "verify_oauth2_token") as verify,
            self.assertRaises(google_oauth.GoogleSignInError),
        ):
            google_oauth.exchange_code(
                "http://localhost:3000", "unit-test-code", "unit-test-nonce", "unit-test-verifier"
            )
        verify.assert_not_called()
