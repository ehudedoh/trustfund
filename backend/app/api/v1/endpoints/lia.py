from uuid import UUID

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, ConfigDict, Field

from app.core.dependencies import get_current_user
from app.schemas.auth import CurrentUser
from app.schemas.common import SuccessResponse
from app.services.lia_service import trigger_analysis
from app.services.proof_service import get_proof_report
from app.services.talk_ia_service import chat_with_lia


class ChatIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: str = Field(min_length=1, max_length=4000)
    project_id: str | None = None

router = APIRouter()


@router.get("/proofs/{proof_id}/analysis", response_model=SuccessResponse)
def get_analysis(
    proof_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    report = get_proof_report(proof_id, user)
    return SuccessResponse(data=report, message=report["message"])


@router.post("/proofs/{proof_id}/analyze", response_model=SuccessResponse)
def post_analyze(
    proof_id: UUID,
    user: CurrentUser = Depends(get_current_user),
    force: bool = Query(default=False),
) -> SuccessResponse:
    report = trigger_analysis(proof_id, user, force=force)
    return SuccessResponse(data=report, message="Analyse Lia terminée.")


@router.post("/chat", response_model=SuccessResponse)
def post_chat(
    payload: ChatIn,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    data = chat_with_lia(user, payload.message, payload.project_id)
    return SuccessResponse(data=data if isinstance(data, dict) else {"reply": data}, message="Lia a répondu.")
