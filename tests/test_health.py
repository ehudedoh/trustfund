"""Santé du service."""


def test_health_lists_agents_and_demo_off(client):
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["demo_mode"] is False
    assert body["model"] == "fake-model"
    active = {item["name"]: item["active"] for item in body["agents"]}
    assert active["orchestrator"] is True
    assert active["conversational"] is True
    assert active["antifraud"] is True
    assert active["document"] is False
    assert active["vision"] is False
    assert active["financial"] is False
