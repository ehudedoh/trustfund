"""Jeton d'identité HMAC. Le rôle ne vient jamais du corps de la requête.

Rotation : signer avec IDENTITY_SIGNING_SECRET. Pendant la bascule, laisser
l'ancien secret dans IDENTITY_SIGNING_SECRET_PREVIOUS le temps que les jetons
en cours expirent, puis le retirer. L'ancien secret ne signe rien.
"""

import base64
import hashlib
import hmac
import json
import time
from dataclasses import dataclass

from app.core.config import Settings
from app.schemas.roles import canonical_role


class IdentityError(Exception):
    """Jeton refusé. Le message public ne contient aucun secret."""

    def __init__(self, code: str) -> None:
        self.code = code
        self.public_message = _MESSAGES[code]
        super().__init__(code)


_MESSAGES = {
    "missing": "Identité absente ou invalide.",
    "invalid": "Identité absente ou invalide.",
    "expired": "Identité expirée.",
    "future": "Identité pas encore valable.",
    "audience": "Identité destinée à un autre service.",
    "issuer": "Identité émise par une source inconnue.",
}


@dataclass(frozen=True)
class Identity:
    user_id: str
    role: str
    dossier_ids: tuple[str, ...]
    issuer: str
    audience: str
    issued_at: int
    expires_at: int


def issue_token(
    settings: Settings,
    *,
    user_id: str,
    role: str,
    dossier_ids: list[str],
    issued_at: int | None = None,
    expires_at: int | None = None,
    issuer: str | None = None,
    audience: str | None = None,
) -> str:
    """Signe un jeton avec le secret courant. Réservé au backend et aux tests."""
    if not settings.identity_signing_secret:
        raise IdentityError("missing")
    now = int(time.time()) if issued_at is None else issued_at
    ttl = settings.identity_max_ttl_seconds
    exp = now + ttl if expires_at is None else expires_at
    payload = {
        "iss": issuer or settings.identity_issuer,
        "aud": audience or settings.identity_audience,
        "iat": now,
        "exp": exp,
        "user_id": user_id,
        "role": canonical_role(role),
        "dossier_ids": list(dossier_ids),
    }
    return _pack(payload, settings.identity_signing_secret)


def verify_token(settings: Settings, token: str | None, now: int | None = None) -> Identity:
    """Vérifie la signature, l'émetteur, le destinataire, les dates et la durée."""
    if not token or not settings.identity_signing_secret:
        raise IdentityError("missing")
    parts = token.split(".")
    if len(parts) != 2:
        raise IdentityError("invalid")
    try:
        raw = _b64decode(parts[0])
        signature = _b64decode(parts[1])
        payload = json.loads(raw.decode("utf-8"))
    except (ValueError, json.JSONDecodeError, UnicodeError) as exc:
        raise IdentityError("invalid") from exc
    if not isinstance(payload, dict):
        raise IdentityError("invalid")
    if not _signature_matches(raw, signature, settings):
        raise IdentityError("invalid")
    return _claims(payload, settings, int(time.time()) if now is None else now)


def _signature_matches(raw: bytes, signature: bytes, settings: Settings) -> bool:
    secrets = [settings.identity_signing_secret]
    if settings.identity_signing_secret_previous:
        secrets.append(settings.identity_signing_secret_previous)
    for secret in secrets:
        expected = hmac.new(secret.encode("utf-8"), raw, hashlib.sha256).digest()
        if hmac.compare_digest(expected, signature):
            return True
    return False


def _claims(payload: dict, settings: Settings, now: int) -> Identity:
    required = ("iss", "aud", "iat", "exp", "user_id", "role", "dossier_ids")
    if any(key not in payload for key in required):
        raise IdentityError("invalid")
    if payload["iss"] != settings.identity_issuer:
        raise IdentityError("issuer")
    if payload["aud"] != settings.identity_audience:
        raise IdentityError("audience")
    try:
        issued_at = int(payload["iat"])
        expires_at = int(payload["exp"])
    except (TypeError, ValueError) as exc:
        raise IdentityError("invalid") from exc
    if expires_at <= issued_at or expires_at - issued_at > settings.identity_max_ttl_seconds:
        raise IdentityError("invalid")
    skew = settings.identity_clock_skew_seconds
    if issued_at > now + skew:
        raise IdentityError("future")
    if expires_at <= now - skew:
        raise IdentityError("expired")
    user_id = payload["user_id"]
    if not isinstance(user_id, str) or not user_id.strip() or len(user_id) > 80:
        raise IdentityError("invalid")
    dossiers = payload["dossier_ids"]
    if not isinstance(dossiers, list) or any(not isinstance(item, str) or not item for item in dossiers):
        raise IdentityError("invalid")
    try:
        role = canonical_role(str(payload["role"]))
    except ValueError as exc:
        raise IdentityError("invalid") from exc
    return Identity(
        user_id=user_id.strip(),
        role=role,
        dossier_ids=tuple(dossiers),
        issuer=str(payload["iss"]),
        audience=str(payload["aud"]),
        issued_at=issued_at,
        expires_at=expires_at,
    )


def _pack(payload: dict, secret: str) -> str:
    raw = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
    signature = hmac.new(secret.encode("utf-8"), raw, hashlib.sha256).digest()
    return f"{_b64encode(raw)}.{_b64encode(signature)}"


def _b64encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode("ascii").rstrip("=")


def _b64decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)
