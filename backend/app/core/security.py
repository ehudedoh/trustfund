"""JWT verification. Identity comes only from a verified token, never from the body."""

from datetime import datetime, timedelta, timezone
from typing import Any
from uuid import UUID

import jwt
from jwt import InvalidTokenError, PyJWKClient

from app.core.config import get_settings
from app.core.exceptions import AppError

_jwks_clients: dict[str, PyJWKClient] = {}


def _unauthenticated(message: str = "Token d'accès invalide ou expiré.") -> AppError:
    return AppError(code="UNAUTHENTICATED", message=message, status_code=401)


def decode_access_token(token: str) -> dict[str, Any]:
    settings = get_settings()
    try:
        header = jwt.get_unverified_header(token)
    except InvalidTokenError as exc:
        raise _unauthenticated() from exc

    alg = header.get("alg")
    if not alg or alg == "none":
        raise _unauthenticated("Algorithme de signature non autorisé.")

    decode_kwargs: dict[str, Any] = {
        "algorithms": [alg],
        "options": {"require": ["exp", "sub"]},
    }
    if settings.supabase_jwt_audience:
        decode_kwargs["audience"] = settings.supabase_jwt_audience

    try:
        if alg == "HS256":
            if not settings.supabase_jwt_secret:
                raise AppError(
                    code="AUTH_NOT_CONFIGURED",
                    message="La vérification JWT n'est pas configurée sur le serveur.",
                    status_code=503,
                )
            return jwt.decode(token, settings.supabase_jwt_secret, **decode_kwargs)

        if alg in {"ES256", "RS256"}:
            if not settings.supabase_url:
                raise AppError(
                    code="AUTH_NOT_CONFIGURED",
                    message="La vérification JWT n'est pas configurée sur le serveur.",
                    status_code=503,
                )
            jwks_url = (
                f"{settings.supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
            )
            client = _jwks_clients.get(jwks_url)
            if client is None:
                client = PyJWKClient(jwks_url)
                _jwks_clients[jwks_url] = client
            key = client.get_signing_key_from_jwt(token).key
            return jwt.decode(token, key, **decode_kwargs)
    except AppError:
        raise
    except InvalidTokenError as exc:
        raise _unauthenticated() from exc

    raise _unauthenticated("Algorithme de signature non supporté.")


def issue_access_token(user_id: UUID, email: str | None = None) -> str:
    """HS256 token compatible with decode_access_token (same secret as Supabase)."""
    settings = get_settings()
    if not settings.supabase_jwt_secret:
        raise AppError(
            code="AUTH_NOT_CONFIGURED",
            message="La signature JWT n'est pas configurée sur le serveur.",
            status_code=503,
        )
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "aud": settings.supabase_jwt_audience or "authenticated",
        "role": "authenticated",
        "email": email or "",
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(hours=12)).timestamp()),
    }
    return jwt.encode(payload, settings.supabase_jwt_secret, algorithm="HS256")
