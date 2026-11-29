from collections.abc import Callable

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.exceptions import AppError
from app.models.enums import UserRole
from app.schemas.auth import CurrentUser
from app.services.auth_service import authenticate_bearer

_bearer = HTTPBearer(auto_error=False)


def get_optional_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
) -> CurrentUser | None:
    if credentials is None or not credentials.credentials:
        return None
    return authenticate_bearer(credentials.credentials)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
) -> CurrentUser:
    if credentials is None or not credentials.credentials:
        raise AppError(
            code="UNAUTHENTICATED",
            message="Authentification requise.",
            status_code=401,
        )
    return authenticate_bearer(credentials.credentials)


def require_role(*roles: UserRole) -> Callable[..., CurrentUser]:
    allowed = set(roles)

    def _checker(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
        if user.role not in allowed:
            raise AppError(
                code="FORBIDDEN",
                message="Vous n'avez pas la permission d'effectuer cette action.",
                status_code=403,
            )
        return user

    return _checker
