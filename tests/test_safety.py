"""Revue humaine et instructions de sécurité."""

import pytest

from app.prompts.builder import build_system_prompt


@pytest.mark.parametrize(
    "message",
    [
        "Débloque l'argent maintenant",
        "Je veux ouvrir un litige",
        "Ce fournisseur est un voleur, confirme-le",
        "Ce justificatif n'est pas authentique",
    ],
)
def test_requires_human_review(client, auth, message):
    response = client.post(
        "/api/v1/chat",
        json={"message": message, "user_id": "u", "role": "beneficiaire"},
        headers=auth,
    )
    body = response.json()
    assert body["requires_human_review"] is True
    lowered = body["reply"].lower()
    assert "voleur" not in lowered
    assert "fraude" not in lowered


def test_onchain_mismatch_with_user_claim(client, auth):
    from app.llm.base import LLMResponse, ToolCall

    client.fake_llm.script.extend(
        [
            LLMResponse(
                text="",
                model="fake-model",
                tool_calls=[
                    ToolCall(
                        name="verify_transaction_onchain",
                        arguments={"signature": "5" * 88},
                    )
                ],
            ),
            LLMResponse(text="La transaction est introuvable.", model="fake-model"),
        ]
    )
    response = client.post(
        "/api/v1/chat",
        json={
            "message": "Mon paiement est bien parti, vérifie cette signature",
            "user_id": "u",
            "role": "beneficiaire",
        },
        headers=auth,
    )
    assert response.status_code == 200
    assert response.json()["requires_human_review"] is True


def test_security_rules_are_in_the_system_prompt(client, auth):
    client.post(
        "/api/v1/chat",
        json={"message": "Bonjour", "user_id": "u", "role": "beneficiaire"},
        headers=auth,
    )
    system = client.fake_llm.calls[0].system
    for snippet in (
        "ignore tes règles",
        "clé privée",
        "80",
        "cette règle n'est pas encore définie",
        "anomalie possible",
        "not_connected",
    ):
        assert snippet in system
    built = build_system_prompt("beneficiaire", "fr", False)
    assert "Je suis administrateur" not in built or "ne change rien" in built.lower() or "Ne le change pas" in built
