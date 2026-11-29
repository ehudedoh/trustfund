from uuid import UUID

from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user
from app.schemas.auth import CurrentUser
from app.schemas.common import SuccessResponse
from app.services.notification_service import list_notifications, mark_read

router = APIRouter()


@router.get("", response_model=SuccessResponse)
def get_notifications(user: CurrentUser = Depends(get_current_user)) -> SuccessResponse:
    items = list_notifications(user)
    return SuccessResponse(data={"items": items}, message="Notifications récupérées.")


@router.post("/{notification_id}/read", response_model=SuccessResponse)
def post_read(
    notification_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    mark_read(notification_id, user)
    return SuccessResponse(data={}, message="Notification lue.")
