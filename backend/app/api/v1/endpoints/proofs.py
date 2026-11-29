from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile

from app.core.dependencies import get_current_user, require_role
from app.models.enums import UserRole
from app.schemas.auth import CurrentUser
from app.schemas.common import SuccessResponse
from app.schemas.proof import ProofReview
from app.services.proof_service import (
    get_proof_report,
    get_visible_proof,
    list_proofs_for_project,
    review_proof,
    submit_proof,
)

router = APIRouter()


@router.post("", response_model=SuccessResponse, status_code=202)
async def post_proof(
    user: CurrentUser = Depends(require_role(UserRole.BENEFICIARY, UserRole.SUPPLIER)),
    tranche_id: UUID = Form(),
    latitude: float = Form(),
    longitude: float = Form(),
    captured_at: datetime = Form(),
    capture_source: str = Form(),
    device_id: str | None = Form(default=None),
    image: UploadFile = File(),
) -> SuccessResponse:
    payload = await image.read()
    proof, warnings = submit_proof(
        user=user,
        tranche_id=tranche_id,
        image=payload,
        content_type=image.content_type,
        latitude=latitude,
        longitude=longitude,
        captured_at=captured_at,
        capture_source=capture_source,
        device_id=device_id,
    )
    return SuccessResponse(
        data={
            "proof_id": str(proof.id),
            "status": proof.status.value,
            "warnings": warnings,
        },
        message="Preuve reçue et envoyée en vérification.",
    )


@router.get("", response_model=SuccessResponse)
def get_proofs(
    project_id: UUID = Query(),
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    items = list_proofs_for_project(project_id, user)
    data = []
    for proof in items:
        row = proof.model_dump(mode="json")
        row.pop("storage_path", None)
        data.append(row)
    return SuccessResponse(data={"items": data}, message="Preuves récupérées.")


@router.get("/{proof_id}", response_model=SuccessResponse)
def get_proof(
    proof_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    proof = get_visible_proof(proof_id, user)
    data = proof.model_dump(mode="json")
    data.pop("storage_path", None)
    return SuccessResponse(data=data, message="Preuve récupérée.")


@router.get("/{proof_id}/report", response_model=SuccessResponse)
def get_report(
    proof_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    report = get_proof_report(proof_id, user)
    return SuccessResponse(data=report, message=report["message"])


@router.post("/{proof_id}/review", response_model=SuccessResponse)
def post_review(
    proof_id: UUID,
    payload: ProofReview,
    user: CurrentUser = Depends(require_role(UserRole.ADMIN)),
) -> SuccessResponse:
    proof = review_proof(proof_id, user, payload)
    return SuccessResponse(
        data=proof.model_dump(mode="json"),
        message="Revue enregistrée.",
    )
