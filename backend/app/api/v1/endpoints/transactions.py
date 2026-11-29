from uuid import UUID

from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user
from app.schemas.auth import CurrentUser
from app.schemas.common import SuccessResponse
from app.services.elevenlabs_service import get_or_create_audio
from app.services.solana_service import verify_on_chain
from app.services.transaction_service import get_transaction, list_transactions

router = APIRouter()


@router.get("", response_model=SuccessResponse)
def get_transactions(user: CurrentUser = Depends(get_current_user)) -> SuccessResponse:
    items = list_transactions(user)
    return SuccessResponse(
        data={"items": [item.model_dump(mode="json") for item in items]},
        message="Transactions récupérées.",
    )


@router.get("/{transaction_id}", response_model=SuccessResponse)
def get_transaction_detail(
    transaction_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    item = get_transaction(transaction_id, user)
    return SuccessResponse(data=item.model_dump(mode="json"), message="Transaction récupérée.")


@router.get("/{transaction_id}/audio", response_model=SuccessResponse)
def get_audio(
    transaction_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    data = get_or_create_audio(transaction_id, user)
    message = (
        "Résumé vocal réutilisé."
        if data["status"] == "reused"
        else "Résumé vocal généré."
    )
    return SuccessResponse(data=data, message=message)


@router.post("/{transaction_id}/audio", response_model=SuccessResponse)
def post_audio(
    transaction_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    data = get_or_create_audio(transaction_id, user)
    message = (
        "Résumé vocal réutilisé."
        if data["status"] == "reused"
        else "Résumé vocal généré."
    )
    return SuccessResponse(data=data, message=message)


@router.get("/{transaction_id}/verify", response_model=SuccessResponse)
def get_verify(
    transaction_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    data = verify_on_chain(transaction_id, user)
    return SuccessResponse(data=data, message=data.get("message", "État on-chain."))
