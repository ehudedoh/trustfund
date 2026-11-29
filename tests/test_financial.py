"""Tests de l'agent financier : calculs déterministes, périmètre et mode démo."""

from decimal import Decimal

from fastapi.testclient import TestClient

from app.agents.financial import analyze_financials
from app.anomalies.journal import MemoryAnomalyJournal
from app.llm.fake import FakeLLMProvider
from app.main import create_app
from app.services.sessions import MemorySessionStore
from tests.conftest import identity_headers


def test_analyze_financials_detects_variance_and_frozen():
    report = analyze_financials(
        {
            "dossier_id": "d-1",
            "title": "Projet Test",
            "stage": "frozen",
            "asset": "USDC",
            "expected_amount": "1000.00",
            "onchain_amount": "800.00",
            "tranche_requested_or_paid": True,
            "previous_proof_count": 0,
            "confidence_score": 65,
        },
        tolerance=Decimal("0.01"),
        confidence_threshold=80,
    )
    assert report["variance"] == "-200.00"
    assert report["variance_percent"] == 20.0
    assert report["frozen"] is True
    assert report["requires_human_review"] is True
    assert len(report["flags"]) == 4


def test_financial_agent_not_connected_without_demo(client, auth):
    response = client.post(
        "/api/v1/chat",
        json={"message": "Quel est le budget du dossier ?", "project_id": "demo-event"},
        headers=auth,
    )
    body = response.json()
    assert response.status_code == 200
    assert body["agent_used"] == "financial"
    assert "pas encore connecté" in body["reply"]
    assert body["requires_human_review"] is True


def test_financial_agent_demo_mode_analyzes_dossier(settings):
    demo_settings = settings.model_copy(update={"demo_mode": True})
    app = create_app(
        settings=demo_settings,
        llm=FakeLLMProvider(model="fake-model"),
        journal=MemoryAnomalyJournal(),
        sessions=MemorySessionStore(demo_settings.session_ttl_seconds),
    )
    test_client = TestClient(app)
    headers = identity_headers(demo_settings, dossier_ids=["demo-event"])
    response = test_client.post(
        "/api/v1/chat",
        json={"message": "Analyse le budget du projet", "project_id": "demo-event"},
        headers=headers,
    )
    assert response.status_code == 200
    body = response.json()
    assert body["agent_used"] == "financial"
    assert body["is_demo"] is True
    assert "demo-event" in body["reply"]
    assert "USDC" in body["reply"]


def test_financial_agent_rejects_outside_scope(client, auth):
    response = client.post(
        "/api/v1/chat",
        json={"message": "Analyse le budget de dossier-secret"},
        headers=auth,
    )
    assert response.status_code == 200
    assert "hors de votre périmètre" in response.json()["reply"]
