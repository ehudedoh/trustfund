"""Client de test et paramètres isolés du fichier .env réel."""

import json
from decimal import Decimal

import httpx
import pytest
from fastapi.testclient import TestClient

from app.anomalies.journal import MemoryAnomalyJournal
from app.core.config import Settings
from app.core.identity import issue_token
from app.llm.fake import FakeLLMProvider
from app.main import create_app
from app.services.sessions import MemorySessionStore
from app.solana.reader import SolanaReader


def _rpc(request: httpx.Request) -> httpx.Response:
    body = json.loads(request.content)
    if body["method"] == "getTransaction":
        return httpx.Response(200, json={"jsonrpc": "2.0", "id": 1, "result": None})
    return httpx.Response(200, json={"jsonrpc": "2.0", "id": 1, "result": {"value": [None]}})


@pytest.fixture
def settings(tmp_path) -> Settings:
    return Settings(
        _env_file=None,
        gemini_api_key="",
        talk_ia_model_name="fake-model",
        internal_api_key="test-key",
        identity_signing_secret="identity-secret-test",
        identity_signing_secret_previous="identity-secret-previous",
        identity_issuer="trustfund-backend",
        identity_audience="talk-ia",
        identity_max_ttl_seconds=900,
        identity_clock_skew_seconds=30,
        demo_mode=False,
        max_message_chars=200,
        max_history_messages=6,
        max_tool_iterations=4,
        session_ttl_seconds=3600,
        rate_limit_per_minute=1000,
        anomaly_journal_path=str(tmp_path / "journal.jsonl"),
        answer_journal_path=str(tmp_path / "answers.jsonl"),
        amount_tolerance=Decimal("0.01"),
        confidence_threshold=80,
        solana_rpc_url="http://solana.test",
        solana_network="devnet",
        backend_base_url="",
        max_attachment_bytes=1000,
    )


@pytest.fixture
def fake_llm() -> FakeLLMProvider:
    return FakeLLMProvider(model="fake-model")


@pytest.fixture
def client(settings, fake_llm):
    journal = MemoryAnomalyJournal()
    solana = SolanaReader(
        "http://solana.test",
        "devnet",
        client=httpx.AsyncClient(transport=httpx.MockTransport(_rpc)),
    )
    application = create_app(
        settings=settings,
        llm=fake_llm,
        journal=journal,
        sessions=MemorySessionStore(settings.session_ttl_seconds),
        solana=solana,
    )
    with TestClient(application) as test_client:
        test_client.journal = journal
        test_client.fake_llm = fake_llm
        test_client.app_settings = settings
        yield test_client


def identity_headers(
    settings: Settings,
    *,
    user_id: str = "user-a",
    role: str = "beneficiaire",
    dossier_ids: list[str] | None = None,
    **claims,
) -> dict:
    token = issue_token(
        settings,
        user_id=user_id,
        role=role,
        dossier_ids=["demo-event", "demo-ferme", "demo-campus"] if dossier_ids is None else dossier_ids,
        **claims,
    )
    return {"X-Internal-Key": settings.internal_api_key, "X-User-Identity": token}


@pytest.fixture
def auth(settings) -> dict:
    return identity_headers(settings)
