from fastapi import APIRouter, Depends

from app.core.dependencies import require_role
from app.models.enums import UserRole
from app.schemas.auth import CurrentUser
from app.schemas.common import SuccessResponse

router = APIRouter()


@router.get("/ping", response_model=SuccessResponse)
def admin_ping(
    user: CurrentUser = Depends(require_role(UserRole.ADMIN)),
) -> SuccessResponse:
    return SuccessResponse(
        data={"id": str(user.id), "role": user.role.value},
        message="Accès administrateur confirmé.",
    )
