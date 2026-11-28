from uuid import UUID

from app.core.exceptions import AppError
from app.core.security import decode_access_token
from app.schemas.auth import CurrentUser
from app.services.profile_service import get_profile_by_id


def authenticate_bearer(token: str) -> CurrentUser:
    claims = decode_access_token(token)
    raw_sub = claims.get("sub")
    if not raw_sub:
        raise AppError(
            code="UNAUTHENTICATED",
            message="Token d'accès invalide ou expiré.",
            status_code=401,
        )
    try:
        user_id = UUID(str(raw_sub))
    except ValueError as exc:
        raise AppError(
            code="UNAUTHENTICATED",
            message="Token d'accès invalide ou expiré.",
            status_code=401,
        ) from exc

    profile = get_profile_by_id(user_id)
    email = claims.get("email")
    return CurrentUser(
        id=profile.id,
        role=profile.role,
        email=str(email) if email else None,
        profile=profile,
    )
