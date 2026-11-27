"""Appel réel, ignoré par défaut."""

import pytest

from app.core.config import Settings
from app.llm.base import LLMMessage, LLMRequest
from app.llm.gemini import GeminiProvider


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
