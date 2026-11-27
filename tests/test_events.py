"""Événements : brouillons par rôle, aucune émission."""

from app.demo.data import CAMPUS_SIG


def test_dispute_freezes_the_dossier(client, auth):
    response = client.post(
        "/api/v1/events",
        json={"type": "dispute_opened", "dossier_id": "demo-event"},
        headers=auth,
    )
    assert response.status_code == 200
    body = response.json()
    assert body["dispatched"] is False
    assert body["requires_human_review"] is True
    texts = [item["body"] for item in body["drafts"]]
    assert len(texts) == 4
    assert all("gelé" in text for text in texts)
    assert all("Aucune tranche ne doit être débloquée" in text for text in texts)


def test_payment_alert_is_limited_to_privileged_roles(settings, fake_llm, auth):
    settings.demo_mode = True
    from app.anomalies.journal import MemoryAnomalyJournal
    from app.main import create_app
    from app.services.sessions import MemorySessionStore
    from fastapi.testclient import TestClient

    application = create_app(
        settings=settings,
        llm=fake_llm,
        journal=MemoryAnomalyJournal(),
        sessions=MemorySessionStore(60),
    )
    with TestClient(application) as test_client:
        response = test_client.post(
            "/api/v1/events",
            json={
                "type": "payment_confirmed",
                "dossier_id": "demo-campus",
                "signature": CAMPUS_SIG,
                "amount": "800.00",
            },
            headers=auth,
        )
        assert response.status_code == 200
        body = response.json()
        assert body["dispatched"] is False
        assert body["is_demo"] is True
        assert body["requires_human_review"] is True
        by_role = {item["audience_role"]: item for item in body["drafts"]}
        for role in ("beneficiaire", "fournisseur"):
            assert "anomalie" not in by_role[role]["body"].lower()
            assert by_role[role]["is_alert"] is False
        for role in ("financeur", "administrateur"):
            assert "anomalie possible" in by_role[role]["body"].lower()
            assert by_role[role]["is_alert"] is True
        assert body["anomaly_report"]["possible_anomalies"]
        assert application.state.services.journal.list_all()


def test_clean_payment_has_no_alert(settings, fake_llm, auth):
    settings.demo_mode = True
    from app.anomalies.journal import MemoryAnomalyJournal
    from app.demo.data import EVENT_SIG
    from app.main import create_app
    from app.services.sessions import MemorySessionStore
    from fastapi.testclient import TestClient

    application = create_app(
        settings=settings,
        llm=fake_llm,
        journal=MemoryAnomalyJournal(),
        sessions=MemorySessionStore(60),
    )
    with TestClient(application) as test_client:
        response = test_client.post(
            "/api/v1/events",
            json={
                "type": "payment_confirmed",
                "dossier_id": "demo-event",
                "signature": EVENT_SIG,
            },
            headers=auth,
        )
        body = response.json()
        assert body["anomaly_report"]["possible_anomalies"] == []
        assert all(item["is_alert"] is False for item in body["drafts"])
        assert application.state.services.journal.list_all() == []
