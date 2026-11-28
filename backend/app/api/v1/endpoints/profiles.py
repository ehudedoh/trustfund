from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user
from app.schemas.auth import CurrentUser
from app.schemas.common import SuccessResponse
from app.schemas.profile import ProfileUpdate
from app.services.profile_service import update_own_profile

router = APIRouter()


@router.get("/me", response_model=SuccessResponse)
def get_my_profile(user: CurrentUser = Depends(get_current_user)) -> SuccessResponse:
    return SuccessResponse(
        data=user.profile.model_dump(mode="json"),
        message="Profil récupéré.",
    )


@router.patch("/me", response_model=SuccessResponse)
def patch_my_profile(
    payload: ProfileUpdate,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    profile = update_own_profile(user.id, payload)
    return SuccessResponse(
        data=profile.model_dump(mode="json"),
        message="Profil mis à jour.",
    )
