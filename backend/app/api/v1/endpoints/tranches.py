from uuid import UUID

from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user
from app.schemas.auth import CurrentUser
from app.schemas.common import SuccessResponse
from app.services.proof_service import list_proofs_for_tranche
from app.services.tranche_service import get_tranche

router = APIRouter()


@router.get("/{tranche_id}/proofs", response_model=SuccessResponse)
def get_tranche_proofs(
    tranche_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    items = list_proofs_for_tranche(tranche_id, user)
    data = []
    for item in items:
        payload = item.model_dump(mode="json")
        payload.pop("storage_path", None)
        data.append(payload)
    return SuccessResponse(data={"items": data}, message="Preuves récupérées.")


@router.get("/{tranche_id}", response_model=SuccessResponse)
def get_tranche_detail(
    tranche_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    tranche = get_tranche(tranche_id, user)
    return SuccessResponse(
        data=tranche.model_dump(mode="json"),
        message="Tranche récupérée.",
    )
