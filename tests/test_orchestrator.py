"""Routage de l'orchestrateur."""


def test_routes_to_conversational(client, auth):
    response = client.post(
        "/api/v1/chat",
        json={"message": "Comment fonctionne une tranche ?"},
        headers=auth,
    )
    assert response.status_code == 200
    assert response.json()["agent_used"] == "conversational"


def test_document_agent_without_attachment_asks_for_one(client, auth):
    response = client.post(
        "/api/v1/chat",
        json={"message": "Analyse cette facture s'il te plaît"},
        headers=auth,
    )
    body = response.json()
    assert body["agent_used"] == "document"
    assert "pièce jointe" in body["reply"]
    assert body["requires_human_review"] is True


def test_vision_and_financial_agents_are_active(client, auth):
    photo = client.post(
        "/api/v1/chat",
        json={"message": "Analyse cette photo du chantier"},
        headers=auth,
    )
    budget = client.post(
        "/api/v1/chat",
        json={"message": "Quel est le budget du projet ?"},
        headers=auth,
    )
    assert photo.json()["agent_used"] == "vision"
    assert budget.json()["agent_used"] == "financial"
    assert "image" in photo.json()["reply"].lower()
    assert "identifiant du dossier" in budget.json()["reply"].lower()
