"""Sélection du fournisseur. Les tests injectent le leur."""

from app.core.config import Settings
from app.llm.base import LLMProvider
from app.llm.gemini import GeminiProvider


def build_llm(settings: Settings) -> LLMProvider:
    return GeminiProvider(settings)
