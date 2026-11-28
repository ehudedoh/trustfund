from uuid import UUID

from app.core.exceptions import AppError
from app.models.enums import UserRole
from app.schemas.profile import ProfileOut, ProfileUpdate
from app.services.supabase_client import get_supabase_service

_PROFILE_COLUMNS = "id, full_name, phone, role, avatar_url, created_at, updated_at"


def _row_to_profile(row: dict) -> ProfileOut:
    return ProfileOut.model_validate(row)


def get_profile_by_id(user_id: UUID) -> ProfileOut:
    client = get_supabase_service()
    result = (
        client.table("profiles")
        .select(_PROFILE_COLUMNS)
        .eq("id", str(user_id))
        .limit(1)
        .execute()
    )
    rows = result.data or []
    if not rows:
        raise AppError(
            code="PROFILE_NOT_FOUND",
            message="Profil introuvable pour cet utilisateur.",
            status_code=404,
        )
    return _row_to_profile(rows[0])


def update_own_profile(user_id: UUID, payload: ProfileUpdate) -> ProfileOut:
    updates = payload.model_dump(exclude_unset=True)
    updates.pop("role", None)
    if not updates:
        return get_profile_by_id(user_id)

    client = get_supabase_service()
    result = (
        client.table("profiles")
        .update(updates)
        .eq("id", str(user_id))
        .execute()
    )
    rows = result.data or []
    if not rows:
        return get_profile_by_id(user_id)
    return _row_to_profile(rows[0])


def set_profile_role(user_id: UUID, role: UserRole) -> ProfileOut:
    """Service-role only. Used by init_admin, never by user PATCH."""
    client = get_supabase_service()
    result = (
        client.table("profiles")
        .update({"role": role.value})
        .eq("id", str(user_id))
        .execute()
    )
    rows = result.data or []
    if not rows:
        raise AppError(
            code="PROFILE_NOT_FOUND",
            message="Profil introuvable pour cet utilisateur.",
            status_code=404,
        )
    return _row_to_profile(rows[0])
