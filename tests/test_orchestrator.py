"""Routage de l'orchestrateur."""


def test_routes_to_conversational(client, auth):
    response = client.post(
        "/api/v1/chat",
        json={"message": "Comment fonctionne une tranche ?", "user_id": "u", "role": "beneficiaire"},
        headers=auth,
    )
    assert response.status_code == 200
    assert response.json()["agent_used"] == "conversational"


def test_disabled_document_agent_is_honest(client, auth):
    response = client.post(
        "/api/v1/chat",
        json={"message": "Analyse cette facture s'il te plaît", "user_id": "u", "role": "financeur"},
        headers=auth,
    )
    body = response.json()
    assert body["agent_used"] == "document"
    assert "pas encore disponible" in body["reply"]
    assert body["requires_human_review"] is True


def test_disabled_vision_and_financial(client, auth):
    photo = client.post(
        "/api/v1/chat",
        json={"message": "Analyse cette photo du chantier", "user_id": "u", "role": "beneficiaire"},
        headers=auth,
    )
    budget = client.post(
        "/api/v1/chat",
        json={"message": "Quel est le budget du projet ?", "user_id": "u", "role": "financeur"},
        headers=auth,
    )
    assert photo.json()["agent_used"] == "vision"
    assert budget.json()["agent_used"] == "financial"
    assert "pas encore disponible" in photo.json()["reply"]
    assert "pas encore disponible" in budget.json()["reply"]
