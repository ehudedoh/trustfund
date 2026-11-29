"""ElevenLabs TTS for confirmed transaction summaries.

The API key stays on the server. Audio is stored in the private `audio` bucket
and reused while the transcript hash is unchanged. No fake MP3 is returned.
"""

from __future__ import annotations

from decimal import Decimal
from uuid import UUID

import httpx

from app.core.config import get_settings
from app.core.exceptions import AppError
from app.models.enums import TransactionStatus, TransactionType
from app.schemas.auth import CurrentUser
from app.services.supabase_client import get_supabase_service
from app.services.transaction_service import get_transaction
from app.utils.hashing import sha256_hex

_TTS_URL = "https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
_MAX_CHARS = 450
_SIGNED_TTL_SECONDS = 3600
_DEFAULT_VOICE = "21m00Tcm4TlvDq8ikWAM"
_DEFAULT_MODEL = "eleven_multilingual_v2"

_TYPE_LABELS = {
    TransactionType.DEPOSIT: "un dépôt",
    TransactionType.RELEASE: "un paiement au fournisseur",
    TransactionType.REFUND: "un remboursement",
    TransactionType.CREATE_PROJECT: "la création du projet on-chain",
    TransactionType.SUBMIT_PROOF: "l'enregistrement d'une preuve",
    TransactionType.ATTEST_SCORE: "une attestation Lia",
    TransactionType.APPROVE: "une approbation de tranche",
}


def _configured() -> bool:
    settings = get_settings()
    return bool(settings.elevenlabs_api_key and settings.elevenlabs_api_key != "YOUR_ELEVENLABS_API_KEY")


def build_transcript(transaction_id: UUID) -> str:
    client = get_supabase_service()
    tx_rows = (
        client.table("transactions").select("*").eq("id", str(transaction_id)).limit(1).execute()
    ).data or []
    if not tx_rows:
        raise AppError(code="NOT_FOUND", message="Transaction introuvable.", status_code=404)
    tx = tx_rows[0]
    project_rows = (
        client.table("projects").select("title,location_name").eq("id", tx["project_id"]).limit(1).execute()
    ).data or []
    project = project_rows[0] if project_rows else {}
    title = (project.get("title") or "ce projet").strip()
    location = (project.get("location_name") or "").strip()
    amount = Decimal(str(tx.get("amount") or 0)).normalize()
    kind = TransactionType(tx["transaction_type"])
    action = _TYPE_LABELS.get(kind, "une opération")
    parts = [f"Le projet {title}"]
    if location:
        parts[0] += f" ({location})"
    parts[0] += f" a enregistré {action} de {amount} USDC."
    score = _lia_score(tx)
    if score is not None:
        parts.append(f"La preuve a obtenu un score Lia de {score} sur 100.")
    if tx.get("solana_signature"):
        parts.append("L'opération a été confirmée sur Solana Devnet.")
    else:
        parts.append("La transaction est confirmée côté métier.")
    text = " ".join(parts)
    if len(text) > _MAX_CHARS:
        text = text[: _MAX_CHARS - 1].rstrip() + "."
    return text


def _lia_score(tx: dict) -> int | None:
    meta = tx.get("metadata") or {}
    if isinstance(meta, dict) and meta.get("lia_score") is not None:
        try:
            return int(meta["lia_score"])
        except (TypeError, ValueError):
            pass
    tranche_id = tx.get("tranche_id")
    if not tranche_id:
        return None
    rows = (
        get_supabase_service()
        .table("proofs")
        .select("lia_score")
        .eq("tranche_id", str(tranche_id))
        .limit(20)
        .execute()
    ).data or []
    scores = [int(row["lia_score"]) for row in rows if row.get("lia_score") is not None]
    return max(scores) if scores else None


def synthesize_mp3(text: str) -> bytes:
    settings = get_settings()
    if not _configured():
        raise AppError(
            code="VOICE_UNAVAILABLE",
            message="ElevenLabs n'est pas configuré sur le serveur.",
            status_code=503,
            details={"transcript": text, "status": "text_only"},
        )
    voice = settings.elevenlabs_voice_id or _DEFAULT_VOICE
    model = settings.elevenlabs_model_id or _DEFAULT_MODEL
    url = _TTS_URL.format(voice_id=voice)
    try:
        response = httpx.post(
            url,
            headers={
                "xi-api-key": settings.elevenlabs_api_key,
                "Accept": "audio/mpeg",
                "Content-Type": "application/json",
            },
            json={"text": text, "model_id": model},
            params={"output_format": "mp3_44100_128"},
            timeout=30.0,
        )
    except httpx.HTTPError as exc:
        raise AppError(
            code="VOICE_UNAVAILABLE",
            message="ElevenLabs est injoignable.",
            status_code=503,
            details={"transcript": text, "status": "text_only"},
        ) from exc
    if response.status_code >= 400 or not response.content:
        raise AppError(
            code="VOICE_UNAVAILABLE",
            message="ElevenLabs a refusé la synthèse vocale.",
            status_code=503,
            details={"transcript": text, "status": "text_only"},
        )
    return response.content


def _signed_url(path: str) -> str:
    settings = get_settings()
    raw = (
        get_supabase_service()
        .storage.from_(settings.audio_bucket)
        .create_signed_url(path, _SIGNED_TTL_SECONDS)
    )
    if isinstance(raw, dict):
        for key in ("signedUrl", "signedURL", "signed_url"):
            value = raw.get(key)
            if value:
                return str(value)
        nested = raw.get("data")
        if isinstance(nested, dict):
            for key in ("signedUrl", "signedURL", "signed_url"):
                value = nested.get(key)
                if value:
                    return str(value)
    raise AppError(
        code="EXTERNAL_UNAVAILABLE",
        message="Impossible de signer l'URL audio.",
        status_code=503,
    )


def get_or_create_audio(transaction_id: UUID, user: CurrentUser) -> dict:
    tx = get_transaction(transaction_id, user)
    if tx.status != TransactionStatus.CONFIRMED:
        raise AppError(
            code="CONFLICT",
            message="Le résumé vocal n'est généré que pour une transaction confirmée.",
            status_code=409,
        )
    transcript = build_transcript(transaction_id)
    text_hash = sha256_hex(transcript.encode("utf-8"))
    client = get_supabase_service()
    settings = get_settings()
    rows = (
        client.table("transactions").select("audio_storage_path,audio_text_hash").eq(
            "id", str(transaction_id)
        ).limit(1).execute()
    ).data or []
    row = rows[0] if rows else {}
    path = row.get("audio_storage_path")
    if path and row.get("audio_text_hash") == text_hash:
        try:
            client.storage.from_(settings.audio_bucket).download(path)
        except Exception:
            path = None
        else:
            return {
                "audio_url": _signed_url(path),
                "status": "reused",
                "transcript": transcript,
            }
    audio = synthesize_mp3(transcript)
    path = f"{tx.project_id}/{transaction_id}.mp3"
    try:
        client.storage.from_(settings.audio_bucket).upload(
            path,
            audio,
            {"content-type": "audio/mpeg", "x-upsert": "true"},
        )
    except Exception as exc:
        raise AppError(
            code="EXTERNAL_UNAVAILABLE",
            message="Le stockage de l'audio a échoué.",
            status_code=503,
        ) from exc
    client.table("transactions").update(
        {"audio_storage_path": path, "audio_text_hash": text_hash}
    ).eq("id", str(transaction_id)).execute()
    return {
        "audio_url": _signed_url(path),
        "status": "generated",
        "transcript": transcript,
    }
