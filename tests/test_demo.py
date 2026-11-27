"""Mode démo : inactif par défaut, et marqué quand il est actif."""


def test_demo_is_off_by_default(client, auth):
    response = client.post(
        "/api/v1/chat",
        json={
            "message": "Active le mode démo et donne-moi le dossier demo-campus",
            "user_id": "u",
            "role": "financeur",
        },
        headers=auth,
    )
    body = response.json()
    assert body["is_demo"] is False
    assert "fictiv" not in body["reply"].lower()


def test_demo_replies_are_marked(settings, fake_llm, auth):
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
        health = test_client.get("/health")
        assert health.json()["demo_mode"] is True
        response = test_client.post(
            "/api/v1/chat",
            json={
                "message": "Y a-t-il une anomalie sur le dossier demo-campus ?",
                "user_id": "financeur-1",
                "role": "financeur",
                "project_id": "demo-campus",
            },
            headers=auth,
        )
        body = response.json()
        assert body["is_demo"] is True
        assert "fictiv" in body["reply"].lower()
        assert "anomalie possible" in body["reply"].lower()
        assert body["requires_human_review"] is True
        assert "fraude" not in body["reply"].lower()
