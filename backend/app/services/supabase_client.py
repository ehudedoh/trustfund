"""Supabase clients.

The service-role client bypasses Row Level Security. It must stay on the
server. Callers are responsible for checking permissions in FastAPI.
"""

from functools import lru_cache

from supabase import Client, create_client

from app.core.config import Settings, get_settings
from app.core.exceptions import AppError


def supabase_is_configured(settings: Settings | None = None) -> bool:
    current = settings or get_settings()
    return bool(current.supabase_url and current.supabase_service_role_key)


def require_supabase(settings: Settings | None = None) -> Settings:
    current = settings or get_settings()
    if not supabase_is_configured(current):
        raise AppError(
            code="SUPABASE_NOT_CONFIGURED",
            message="Supabase n'est pas configuré sur le serveur.",
            status_code=503,
        )
    return current


@lru_cache
def get_supabase_service() -> Client:
    settings = require_supabase()
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


def ping_supabase() -> bool:
    """Cheap connectivity check used by optional integration tests."""
    client = get_supabase_service()
    client.table("profiles").select("id").limit(1).execute()
    return True
