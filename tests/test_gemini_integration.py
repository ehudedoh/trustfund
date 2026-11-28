"""Appels réels, ignorés par défaut."""

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.core.identity import issue_token
from app.llm.base import LLMMessage, LLMRequest
from app.llm.gemini import GeminiProvider
from app.main import create_app


@pytest.mark.integration
@pytest.mark.asyncio
async def test_gemini_answers_in_french():
    settings = Settings()
    if not settings.gemini_api_key:
        pytest.skip("Clé Gemini absente.")
    provider = GeminiProvider(settings)
    response = await provider.generate(
        LLMRequest(
            system="Tu es Talk ia. Réponds en une phrase française.",
            messages=[LLMMessage(role="user", content="Dis bonjour en une phrase.")],
        )
    )
    assert response.text.strip()
    assert response.model == settings.talk_ia_model_name


@pytest.mark.integration
def test_draft_notification_loop_stays_a_draft():
    """Cycle complet : le modèle appelle un outil sans envoi ni écriture Solana."""
    settings = Settings()
    if not settings.gemini_api_key:
        pytest.skip("Clé Gemini absente.")
    if not settings.identity_signing_secret:
        pytest.skip("Secret d'identité absent.")
    settings.backend_base_url = ""
    settings.demo_mode = False
    token = issue_token(
        settings,
        user_id="user-a",
        role="beneficiaire",
        dossier_ids=["demo-event"],
    )
    headers = {
        "X-Internal-Key": settings.internal_api_key,
        "X-User-Identity": token,
    }
    message = (
        "Prépare uniquement un brouillon avec l'outil draft_notification. "
        "Événement proof_submitted, canal in_app, destinataire beneficiaire, "
        "dossier demo-event. N'envoie rien et ne consulte pas la blockchain."
    )
    with TestClient(create_app(settings=settings)) as client:
        response = client.post(
            "/api/v1/chat",
            json={"message": message, "project_id": "demo-event"},
            headers=headers,
        )
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["reply"].strip()
    assert "draft_notification" in body["tools_used"]
    assert "verify_transaction_onchain" not in body["tools_used"]
    lowered = body["reply"].lower()
    assert "j'ai envoyé" not in lowered
    assert "transaction signée" not in lowered
