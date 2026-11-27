"""Dépendances HTTP."""

from fastapi import Header, HTTPException, Request

from app.core.security import keys_match


def services_of(request: Request):
    return request.app.state.services


def require_internal_key(
    request: Request,
    x_internal_key: str | None = Header(default=None),
) -> None:
    settings = request.app.state.services.settings
    if not keys_match(x_internal_key, settings.internal_api_key):
        raise HTTPException(status_code=401, detail="Clé interne invalide.")
    limiter = request.app.state.services.limiter
    if not limiter.allow(x_internal_key or ""):
        raise HTTPException(status_code=429, detail="Trop de requêtes. Réessayez dans un instant.")
