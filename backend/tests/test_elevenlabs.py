from datetime import datetime, timezone
from types import SimpleNamespace
from uuid import uuid4

import httpx

from tests.conftest import auth_header
from tests.test_projects import PROJECT_BODY


class _FakeTts:
    def __init__(self) -> None:
        self.calls = 0

    def __call__(self, *args, **kwargs):
        self.calls += 1
        return SimpleNamespace(status_code=200, content=b"ID3fake-mp3-bytes")


def _confirmed_tx(client, domain, *, status: str = "confirmed") -> str:
    created = client.post(
        "/api/v1/projects",
        headers=auth_header(domain.beneficiary, domain.secret),
        json=PROJECT_BODY,
    )
    assert created.status_code == 201, created.text
    project_id = created.json()["data"]["id"]
    client.patch(
        f"/api/v1/projects/{project_id}",
        headers=auth_header(domain.admin, domain.secret),
        json={"status": "approved"},
    )
    tx_id = uuid4()
    now = datetime.now(timezone.utc).isoformat()
    domain.db.tables["transactions"].append(
        {
            "id": str(tx_id),
            "project_id": project_id,
            "tranche_id": None,
            "sponsor_id": str(domain.sponsor),
            "supplier_id": None,
            "transaction_type": "release",
            "amount": "150.000000",
            "currency": "USDC",
            "displayed_amount_fcfa": None,
            "solana_signature": "5" * 64,
            "source_wallet": None,
            "destination_wallet": None,
            "status": status,
            "confirmed_at": now if status == "confirmed" else None,
            "metadata": {"lia_score": 92},
            "audio_storage_path": None,
            "audio_text_hash": None,
            "created_at": now,
        }
    )
    return str(tx_id)


def test_audio_requires_auth(client, domain) -> None:
    response = client.post(f"/api/v1/transactions/{uuid4()}/audio")
    assert response.status_code == 401


def test_audio_rejects_outsider(client, domain) -> None:
    tx_id = _confirmed_tx(client, domain)
    response = client.post(
        f"/api/v1/transactions/{tx_id}/audio",
        headers=auth_header(domain.other, domain.secret),
    )
    assert response.status_code == 403


def test_audio_requires_confirmed_transaction(client, domain) -> None:
    tx_id = _confirmed_tx(client, domain, status="pending")
    response = client.post(
        f"/api/v1/transactions/{tx_id}/audio",
        headers=auth_header(domain.sponsor, domain.secret),
    )
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "CONFLICT"


def test_audio_unavailable_without_api_key(client, domain, monkeypatch) -> None:
    monkeypatch.setenv("ELEVENLABS_API_KEY", "")
    from app.core.config import get_settings

    get_settings.cache_clear()
    tx_id = _confirmed_tx(client, domain)
    response = client.post(
        f"/api/v1/transactions/{tx_id}/audio",
        headers=auth_header(domain.sponsor, domain.secret),
    )
    get_settings.cache_clear()
    assert response.status_code == 503
    body = response.json()["error"]
    assert body["code"] == "VOICE_UNAVAILABLE"
    assert "transcript" in body["details"]


def test_audio_generated_then_reused(client, domain, monkeypatch) -> None:
    monkeypatch.setenv("ELEVENLABS_API_KEY", "test-elevenlabs-key")
    monkeypatch.setenv("ELEVENLABS_VOICE_ID", "21m00Tcm4TlvDq8ikWAM")
    monkeypatch.setenv("ELEVENLABS_MODEL_ID", "eleven_multilingual_v2")
    from app.core.config import get_settings

    get_settings.cache_clear()
    fake = _FakeTts()
    monkeypatch.setattr("app.services.elevenlabs_service.httpx.post", fake)
    tx_id = _confirmed_tx(client, domain)
    headers = auth_header(domain.sponsor, domain.secret)
    first = client.post(f"/api/v1/transactions/{tx_id}/audio", headers=headers)
    second = client.get(f"/api/v1/transactions/{tx_id}/audio", headers=headers)
    get_settings.cache_clear()
    assert first.status_code == 200, first.text
    assert first.json()["data"]["status"] == "generated"
    assert first.json()["data"]["audio_url"].startswith("https://signed.local/audio/")
    assert "Maraîchage" in first.json()["data"]["transcript"]
    assert second.status_code == 200
    assert second.json()["data"]["status"] == "reused"
    assert fake.calls == 1


def test_audio_http_error_falls_back_to_text(client, domain, monkeypatch) -> None:
    monkeypatch.setenv("ELEVENLABS_API_KEY", "test-elevenlabs-key")
    from app.core.config import get_settings

    get_settings.cache_clear()

    def boom(*_args, **_kwargs):
        raise httpx.ConnectError("offline")

    monkeypatch.setattr("app.services.elevenlabs_service.httpx.post", boom)
    tx_id = _confirmed_tx(client, domain)
    response = client.post(
        f"/api/v1/transactions/{tx_id}/audio",
        headers=auth_header(domain.sponsor, domain.secret),
    )
    get_settings.cache_clear()
    assert response.status_code == 503
    assert response.json()["error"]["details"]["status"] == "text_only"
