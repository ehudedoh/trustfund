"""Extraction des faits d'un justificatif via le fournisseur LLM multimodal.

Le document est transmis au modèle sous forme d'octets réels (jamais une URL
arbitraire). Le modèle renvoie un JSON strict. Toute erreur du fournisseur est
traduite en LLMError par le fournisseur lui-même, sans fuite d'information.
"""

import json

from app.core.errors import LLMError
from app.documents.prompt import DOCUMENT_SYSTEM_PROMPT
from app.llm.base import LLMAttachment, LLMMessage, LLMProvider, LLMRequest


async def extract_fields(llm: LLMProvider, attachment: LLMAttachment, model: str) -> dict:
    request = LLMRequest(
        system=DOCUMENT_SYSTEM_PROMPT,
        messages=[LLMMessage(role="user", content="Analyse ce justificatif et renvoie le JSON demandé.")],
        attachments=[attachment],
    )
    response = await llm.generate(request)
    return _parse(response.text)


def _parse(text: str) -> dict:
    stripped = (text or "").strip()
    if not stripped:
        raise LLMError("empty")
    start = stripped.find("{")
    end = stripped.rfind("}")
    if start < 0 or end <= start:
        raise LLMError("empty")
    try:
        loaded = json.loads(stripped[start : end + 1])
    except json.JSONDecodeError:
        raise LLMError("empty") from None
    if not isinstance(loaded, dict):
        raise LLMError("empty")
    return loaded