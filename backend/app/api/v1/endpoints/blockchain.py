from uuid import UUID

from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user, require_role
from app.models.enums import UserRole
from app.schemas.auth import CurrentUser
from app.schemas.blockchain import SignedTransactionRequest, WalletRequest, WalletsRequest
from app.schemas.common import SuccessResponse
from app.services.solana_service import (
    attest_score,
    chain_status,
    prepare_approve,
    prepare_create_project,
    prepare_deposit,
    prepare_refund,
    prepare_release,
    prepare_submit_proof,
    register_wallets,
    submit_signed_transaction,
)

router = APIRouter()


@router.get("/status", response_model=SuccessResponse)
def get_chain_status() -> SuccessResponse:
    data = chain_status()
    message = (
        "Programme TrustFund exécutable sur le cluster."
        if data["ready"]
        else "Programme non prêt (non déployé, RPC ou Program ID)."
    )
    return SuccessResponse(data=data, message=message)


@router.post("/projects/{project_id}/wallets", response_model=SuccessResponse)
def post_wallets(
    project_id: UUID,
    payload: WalletsRequest,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    data = register_wallets(
        project_id,
        user,
        beneficiary_wallet=payload.beneficiary_wallet,
        sponsor_wallet=payload.sponsor_wallet,
    )
    return SuccessResponse(data=data, message="Portefeuilles enregistrés.")


@router.post("/projects/{project_id}/create", response_model=SuccessResponse)
def post_create(
    project_id: UUID,
    payload: WalletRequest,
    user: CurrentUser = Depends(require_role(UserRole.SPONSOR)),
) -> SuccessResponse:
    data = prepare_create_project(project_id, user, payload.wallet)
    return SuccessResponse(
        data=data,
        message="Transaction create_project préparée. Signature sponsor requise.",
    )


@router.post("/projects/{project_id}/deposit", response_model=SuccessResponse)
def post_deposit(
    project_id: UUID,
    payload: WalletRequest,
    user: CurrentUser = Depends(require_role(UserRole.SPONSOR)),
) -> SuccessResponse:
    data = prepare_deposit(project_id, user, payload.wallet)
    return SuccessResponse(
        data=data,
        message="Transaction deposit préparée. Signature sponsor requise.",
    )


@router.post("/proofs/{proof_id}/submit", response_model=SuccessResponse)
def post_submit_proof(
    proof_id: UUID,
    payload: WalletRequest,
    user: CurrentUser = Depends(require_role(UserRole.BENEFICIARY)),
) -> SuccessResponse:
    data = prepare_submit_proof(proof_id, user, payload.wallet)
    return SuccessResponse(
        data=data,
        message="Transaction submit_proof préparée. Signature bénéficiaire requise.",
    )


@router.post("/proofs/{proof_id}/attest", response_model=SuccessResponse)
def post_attest(
    proof_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    data = attest_score(proof_id, user)
    return SuccessResponse(data=data, message=data.get("message", "Attestation envoyée."))


@router.post("/tranches/{tranche_id}/approve", response_model=SuccessResponse)
def post_approve(
    tranche_id: UUID,
    payload: WalletRequest,
    user: CurrentUser = Depends(require_role(UserRole.SPONSOR)),
) -> SuccessResponse:
    data = prepare_approve(tranche_id, user, payload.wallet)
    return SuccessResponse(
        data=data,
        message="Transaction approve préparée. Signature sponsor requise.",
    )


@router.post("/tranches/{tranche_id}/release", response_model=SuccessResponse)
def post_release(
    tranche_id: UUID,
    payload: WalletRequest,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    data = prepare_release(tranche_id, user, payload.wallet)
    return SuccessResponse(
        data=data,
        message="Transaction release_tranche préparée. Non confirmée tant que /verify n'a pas réussi.",
    )


@router.post("/projects/{project_id}/refund", response_model=SuccessResponse)
def post_refund(
    project_id: UUID,
    payload: WalletRequest,
    user: CurrentUser = Depends(require_role(UserRole.SPONSOR)),
) -> SuccessResponse:
    data = prepare_refund(project_id, user, payload.wallet)
    return SuccessResponse(
        data=data,
        message="Transaction cancel_refund préparée. Signature sponsor requise.",
    )


@router.post("/submit", response_model=SuccessResponse)
def post_submit(
    payload: SignedTransactionRequest,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    data = submit_signed_transaction(
        user, payload.signed_transaction, payload.transaction_id
    )
    return SuccessResponse(data=data, message=data.get("message", "Transaction soumise."))
