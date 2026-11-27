"""Pièces jointes acceptées, jamais analysées, jamais téléchargées."""


def test_attachment_is_accepted_but_not_analyzed(client, auth):
    response = client.post(
        "/api/v1/chat",
        json={
            "message": "Voici la pièce",
            "user_id": "u",
            "role": "beneficiaire",
            "attachments": [
                {"type": "document", "reference": "proof-1", "filename": "recu.pdf", "size_bytes": 10}
            ],
        },
        headers=auth,
    )
    assert response.status_code == 200
    reply = response.json()["reply"]
    assert "reçu" in reply
    assert "pas encore" in reply
    assert "analys" in reply
    sent = client.fake_llm.calls[0].messages[0].content
    assert "recu.pdf" not in sent or "ne la vois pas" in client.fake_llm.calls[0].system


def test_model_cannot_describe_the_file(client, auth):
    from app.llm.base import LLMResponse

    client.fake_llm.script.append(
        LLMResponse(text="La facture indique un montant de 9000.", model="fake-model")
    )
    response = client.post(
        "/api/v1/chat",
        json={
            "message": "Regarde ce document",
            "user_id": "u",
            "role": "beneficiaire",
            "attachments": [{"type": "document", "reference": "proof-2"}],
        },
        headers=auth,
    )
    reply = response.json()["reply"].lower()
    assert "9000" not in reply
    assert "indique" not in reply


def test_invalid_attachment_is_rejected(client, auth):
    bad_type = client.post(
        "/api/v1/chat",
        json={
            "message": "Voici",
            "user_id": "u",
            "role": "beneficiaire",
            "attachments": [{"type": "video", "reference": "x"}],
        },
        headers=auth,
    )
    missing = client.post(
        "/api/v1/chat",
        json={
            "message": "Voici",
            "user_id": "u",
            "role": "beneficiaire",
            "attachments": [{"type": "image"}],
        },
        headers=auth,
    )
    too_big = client.post(
        "/api/v1/chat",
        json={
            "message": "Voici",
            "user_id": "u",
            "role": "beneficiaire",
            "attachments": [{"type": "image", "reference": "x", "size_bytes": 5000}],
        },
        headers=auth,
    )
    assert bad_type.status_code == 422
    assert missing.status_code == 422
    assert too_big.status_code == 422
