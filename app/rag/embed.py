"""Embeddings Gemini optionnels. La recherche lexicale fonctionne sans eux."""

import logging

from app.core.config import Settings
from app.core.errors import LLMError, map_provider_exception

logger = logging.getLogger("talk_ia.rag")


async def embed_query(settings: Settings, text: str) -> list[float] | None:
    """Vectorise une question. None si la clé manque ou si l'appel échoue."""
    if not settings.gemini_api_key or not text.strip():
        return None
    try:
        from google import genai
        from google.genai import types

        timeout_ms = max(1, int(settings.llm_timeout_seconds * 1000))
        client = genai.Client(
            api_key=settings.gemini_api_key,
            http_options=types.HttpOptions(timeout=timeout_ms),
        )
        response = await client.aio.models.embed_content(
            model=settings.knowledge_embed_model,
            contents=text[:6000],
        )
    except Exception as exc:
        logger.warning("embed_error type=%s", type(exc).__name__)
        mapped = exc if isinstance(exc, LLMError) else map_provider_exception(exc)
        logger.warning("embed_status=%s", getattr(mapped, "code", "error"))
        return None
    values = _values(response)
    return values[0] if values else None


def embed_passages_sync(api_key: str, model: str, texts: list[str]) -> list[list[float] | None]:
    """Utilisé par le script d'indexation. Un texte refusé devient None, sans interrompre le lot."""
    from google import genai

    client = genai.Client(api_key=api_key)
    vectors: list[list[float] | None] = []
    # Le modèle d'embedding refuse souvent les lots de plus de deux textes.
    for start in range(0, len(texts), 2):
        batch = [item[:6000] for item in texts[start : start + 2]]
        vectors.extend(_embed_best_effort(client, model, batch))
    return vectors


def _embed_best_effort(client, model: str, batch: list[str]) -> list[list[float] | None]:
    contents: str | list[str] = batch[0] if len(batch) == 1 else batch
    for _attempt in range(2):
        try:
            rows = _values(client.models.embed_content(model=model, contents=contents))
            if len(rows) == len(batch):
                return rows
        except Exception:
            continue
    if len(batch) == 1:
        return [None]
    rows: list[list[float] | None] = []
    for text in batch:
        rows.extend(_embed_best_effort(client, model, [text]))
    return rows


def _values(response) -> list[list[float]]:
    embeddings = getattr(response, "embeddings", None) or []
    rows: list[list[float]] = []
    for item in embeddings:
        values = getattr(item, "values", None)
        if values:
            rows.append([float(value) for value in values])
    return rows


def cosine(left: list[float], right: list[float]) -> float:
    if not left or not right or len(left) != len(right):
        return 0.0
    dot = sum(a * b for a, b in zip(left, right))
    left_norm = sum(a * a for a in left) ** 0.5
    right_norm = sum(b * b for b in right) ** 0.5
    if left_norm == 0 or right_norm == 0:
        return 0.0
    return dot / (left_norm * right_norm)
