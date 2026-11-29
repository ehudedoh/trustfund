from uuid import UUID

from fastapi import APIRouter, Depends, Header
from fastapi.responses import JSONResponse

from app.core.dependencies import get_current_user, get_optional_user
from app.core.exceptions import AppError
from app.schemas.auth import CurrentUser
from app.schemas.common import SuccessResponse
from app.schemas.dossier import DossierAction, DossierCreate
from app.services.dossier_service import apply_action, create_dossier, get_dossier, list_dossiers
from app.services.talk_ia_service import (
    internal_key_ok,
    talk_ia_fiche,
    talk_ia_proofs,
)

router = APIRouter()


@router.get("", response_model=SuccessResponse)
def get_dossiers(user: CurrentUser = Depends(get_current_user)) -> SuccessResponse:
    items = list_dossiers(user)
    return SuccessResponse(data={"items": items}, message="Dossiers récupérés.")


@router.post("", response_model=SuccessResponse, status_code=201)
def post_dossier(
    payload: DossierCreate,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    dossier = create_dossier(user, payload)
    return SuccessResponse(data=dossier, message="Demande enregistrée.")


@router.get("/{dossier_id}")
def get_one(
    dossier_id: UUID,
    user: CurrentUser | None = Depends(get_optional_user),
    x_internal_key: str | None = Header(default=None, alias="X-Internal-Key"),
):
    if internal_key_ok(x_internal_key):
        return JSONResponse(talk_ia_fiche(dossier_id))
    if user is None:
        raise AppError(code="UNAUTHENTICATED", message="Authentification requise.", status_code=401)
    return SuccessResponse(data=get_dossier(dossier_id, user), message="Dossier récupéré.")


@router.get("/{dossier_id}/funding")
def get_funding(
    dossier_id: UUID,
    x_internal_key: str | None = Header(default=None, alias="X-Internal-Key"),
    user: CurrentUser | None = Depends(get_optional_user),
):
    if not internal_key_ok(x_internal_key) and user is None:
        raise AppError(code="UNAUTHENTICATED", message="Authentification requise.", status_code=401)
    fiche = talk_ia_fiche(dossier_id)
    return JSONResponse(
        {
            "status": "ok",
            "stage": fiche["stage"],
            "tranche_id": fiche.get("tranche_id"),
            "frozen": fiche["frozen"],
        }
    )


@router.get("/{dossier_id}/budget")
def get_budget(
    dossier_id: UUID,
    x_internal_key: str | None = Header(default=None, alias="X-Internal-Key"),
    user: CurrentUser | None = Depends(get_optional_user),
):
    if not internal_key_ok(x_internal_key) and user is None:
        raise AppError(code="UNAUTHENTICATED", message="Authentification requise.", status_code=401)
    fiche = talk_ia_fiche(dossier_id)
    return JSONResponse(
        {
            "status": "ok",
            "expected_amount": fiche["expected_amount"],
            "asset": fiche["asset"],
            "display_amount_fcfa": fiche["display_amount_fcfa"],
        }
    )


@router.get("/{dossier_id}/proofs")
def get_dossier_proofs(
    dossier_id: UUID,
    x_internal_key: str | None = Header(default=None, alias="X-Internal-Key"),
    user: CurrentUser | None = Depends(get_optional_user),
):
    if not internal_key_ok(x_internal_key) and user is None:
        raise AppError(code="UNAUTHENTICATED", message="Authentification requise.", status_code=401)
    return JSONResponse(talk_ia_proofs(dossier_id))


@router.get("/{dossier_id}/payment")
def get_payment(
    dossier_id: UUID,
    x_internal_key: str | None = Header(default=None, alias="X-Internal-Key"),
    user: CurrentUser | None = Depends(get_optional_user),
):
    if not internal_key_ok(x_internal_key) and user is None:
        raise AppError(code="UNAUTHENTICATED", message="Authentification requise.", status_code=401)
    fiche = talk_ia_fiche(dossier_id)
    return JSONResponse(
        {
            "status": "ok",
            "signature": fiche.get("signature"),
            "expected_amount": fiche["expected_amount"],
            "supplier_payment_address": fiche.get("supplier_payment_address"),
        }
    )


@router.get("/{dossier_id}/rules")
def get_rules(
    dossier_id: UUID,
    x_internal_key: str | None = Header(default=None, alias="X-Internal-Key"),
    user: CurrentUser | None = Depends(get_optional_user),
):
    if not internal_key_ok(x_internal_key) and user is None:
        raise AppError(code="UNAUTHENTICATED", message="Authentification requise.", status_code=401)
    return JSONResponse(talk_ia_fiche(dossier_id))


@router.post("/{dossier_id}/actions", response_model=SuccessResponse)
def post_action(
    dossier_id: UUID,
    payload: DossierAction,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    data = apply_action(dossier_id, user, payload)
    return SuccessResponse(data=data, message="Action enregistrée.")
