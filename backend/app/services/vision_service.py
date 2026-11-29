"""Gemini vision for receipt OCR, context match, and image quality.

Does not invent a score when the API is missing or fails.
"""

from __future__ import annotations

import json
import logging
from typing import Any

from app.core.config import get_settings

logger = logging.getLogger(__name__)

_PROMPT = """Tu es Lia, assistant de vérification de preuves de dépenses pour TrustFund (Togo).
Analyse UNIQUEMENT l'image fournie. Ne fabrique pas de texte de reçu s'il n'est pas lisible.

Contexte métier JSON:
{context}

Réponds UNIQUEMENT avec un JSON:
{{
  "receipt": {{
    "supplier": string|null,
    "amount": string|null,
    "date": string|null,
    "score": integer 0-25,
    "status": "passed"|"warning"|"failed",
    "note": string
  }},
  "context": {{
    "score": integer 0-20,
    "status": "passed"|"warning"|"failed",
    "note": string
  }},
  "image": {{
    "score": integer 0-15,
    "status": "passed"|"warning"|"failed",
    "ai_generated": boolean,
    "note": string
  }},
  "reasons": [string]
}}

Règles:
- receipt.score: 0 si aucun reçu/facture visible; 25 si fournisseur, montant et date collent à la tranche.
- context.score: la photo correspond-elle à la description de la tranche / catégorie du projet.
- image.score: qualité, cadrage, signes de retouche. ai_generated=true n'interdit pas à lui seul.
- Si tu n'es pas sûr, baisse le score et explique-le dans note.
"""


def _unavailable(message: str) -> dict[str, Any]:
    return {
        "available": False,
        "error": message,
        "receipt": {
            "supplier": None,
            "amount": None,
            "date": None,
            "score": 0,
            "status": "failed",
            "note": message,
        },
        "context": {"score": 0, "status": "failed", "note": message},
        "image": {
            "score": 0,
            "status": "failed",
            "ai_generated": False,
            "note": message,
        },
        "reasons": [message],
    }


def analyze_proof_image(
    image: bytes, mime: str, context: dict[str, Any]
) -> dict[str, Any]:
    settings = get_settings()
    provider = (settings.lia_provider or "").strip().lower()
    if provider not in {"gemini", "google"}:
        return _unavailable(
            "Lia n'utilise pas Gemini (LIA_PROVIDER). Les critères reçu/contexte/image ne sont pas notés par IA."
        )
    key = (settings.lia_api_key or "").strip()
    if not key or key in {"unused", "YOUR_GEMINI_API_KEY"}:
        return _unavailable("Clé API Gemini absente. Aucun score visuel inventé.")

    model = (settings.lia_model or "gemini-3.1-flash-lite").strip()
    prompt = _PROMPT.format(context=json.dumps(context, ensure_ascii=False, default=str))

    try:
        from google import genai
        from google.genai import types
    except ImportError:
        return _unavailable("Le paquet google-genai n'est pas installé.")

    try:
        client = genai.Client(api_key=key, http_options={"timeout": 45_000})
        response = client.models.generate_content(
            model=model,
            contents=[
                types.Part.from_bytes(data=image, mime_type=mime),
                prompt,
            ],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.1,
            ),
        )
        text = (response.text or "").strip()
        parsed = json.loads(text)
    except Exception:
        logger.exception("Gemini vision call failed")
        return _unavailable(
            "Gemini n'a pas renvoyé d'analyse utilisable. Les critères visuels sont à 0."
        )

    return {
        "available": True,
        "receipt": parsed.get("receipt") or {},
        "context": parsed.get("context") or {},
        "image": parsed.get("image") or {},
        "reasons": parsed.get("reasons") or [],
    }
