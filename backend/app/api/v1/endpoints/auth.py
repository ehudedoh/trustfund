from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user
from app.schemas.auth import CurrentUser
from app.schemas.common import SuccessResponse

router = APIRouter()


@router.get("/session", response_model=SuccessResponse)
def get_session(user: CurrentUser = Depends(get_current_user)) -> SuccessResponse:
    return SuccessResponse(
        data={
            "id": str(user.id),
            "role": user.role.value,
            "email": user.email,
            "profile": user.profile.model_dump(mode="json"),
        },
        message="Session active.",
    )
