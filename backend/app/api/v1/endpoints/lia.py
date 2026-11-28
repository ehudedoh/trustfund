from uuid import UUID

from fastapi import APIRouter, Depends, Query

from app.core.dependencies import get_current_user
from app.schemas.auth import CurrentUser
from app.schemas.common import SuccessResponse
from app.services.lia_service import trigger_analysis
from app.services.proof_service import get_proof_report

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
