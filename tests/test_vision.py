"""Tests de l'agent vision : validation d'images, comparaison et garde-fous."""

import json

from fastapi.testclient import TestClient

from app.anomalies.journal import MemoryAnomalyJournal
from app.documents.fetcher import FetchedDocument, InMemoryDocumentFetcher
from app.llm.base import LLMResponse
from app.llm.fake import FakeLLMProvider
from app.main import create_app
from app.services.sessions import MemorySessionStore
from tests.conftest import identity_headers

_PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
_NOT_IMAGE = b"%PDF-1.4\nfake"


def _vision_client(settings, *, documents, allowed_by=None, script=None):
    fake = FakeLLMProvider(script=script or [], model="fake-model")
    fetcher = InMemoryDocumentFetcher(documents, allowed_by)
    app = create_app(
        settings=settings,
        llm=fake,
        journal=MemoryAnomalyJournal(),
        sessions=MemorySessionStore(settings.session_ttl_seconds),
        document_fetcher=fetcher,
    )
    return TestClient(app), fake


def test_vision_analyzes_valid_png(settings):
    payload = {
        "scene_type": "chantier",
        "observed_elements": ["panneaux solaires", "toiture"],
        "matches_description": True,
        "visual_inconsistencies": [],
        "uncertain": [],
        "summary": "Installation de panneaux solaires visible sur une toiture.",
    }
    client, fake = _vision_client(
        settings,
        documents={
            "img-1": FetchedDocument(
                reference="img-1",
                filename="chantier.png",
                mime_type="image/png",
                data=_PNG,
            )
        },
        allowed_by={"img-1": {"demo-event"}},
        script=[LLMResponse(text=json.dumps(payload), model="fake-model")],
    )
    headers = identity_headers(settings, dossier_ids=["demo-event"])
    response = client.post(
        "/api/v1/chat",
        json={
            "message": "Analyse cette photo du chantier",
            "project_id": "demo-event",
            "attachments": [{"type": "image", "reference": "img-1", "filename": "chantier.png"}],
        },
        headers=headers,
    )
    assert response.status_code == 200
    body = response.json()
    assert body["agent_used"] == "vision"
    assert "panneaux solaires" in body["reply"]
    assert "pas une preuve d'anomalie" in body["reply"]
    assert body["requires_human_review"] is True
    assert len(fake.attachment_calls) == 1


def test_vision_rejects_invalid_image_format(settings):
    client, fake = _vision_client(
        settings,
        documents={
            "img-bad": FetchedDocument(
                reference="img-bad",
                filename="fake.png",
                mime_type="image/png",
                data=_NOT_IMAGE,
            )
        },
        allowed_by={"img-bad": {"demo-event"}},
    )
    headers = identity_headers(settings, dossier_ids=["demo-event"])
    response = client.post(
        "/api/v1/chat",
        json={
            "message": "Examine cette photo",
            "attachments": [{"type": "image", "reference": "img-bad"}],
        },
        headers=headers,
    )
    assert response.status_code == 200
    assert "illisible ou malformé" in response.json()["reply"]
    assert fake.calls == []


def test_vision_not_connected_without_fetcher(client, auth):
    response = client.post(
        "/api/v1/chat",
        json={
            "message": "Analyse cette photo",
            "attachments": [{"type": "image", "reference": "img-1"}],
        },
        headers=auth,
    )
    assert response.status_code == 200
    assert "pas encore connecté" in response.json()["reply"]
