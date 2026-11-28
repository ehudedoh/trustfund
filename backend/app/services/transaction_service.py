from datetime import datetime, timezone
from decimal import Decimal
from uuid import UUID

from app.core.exceptions import AppError
from app.models.enums import TransactionStatus, TransactionType, UserRole
from app.schemas.auth import CurrentUser
from app.schemas.transaction import TransactionOut
from app.services.project_service import can_view_project, get_project
from app.services.supabase_client import get_supabase_service


def _row(raw: dict) -> TransactionOut:
    return TransactionOut.model_validate(raw)


def create_transaction(
    *,
    project_id: UUID,
    transaction_type: TransactionType,
    amount: Decimal,
    actor_id: UUID,
    tranche_id: UUID | None = None,
    sponsor_id: UUID | None = None,
    supplier_id: UUID | None = None,
    source_wallet: str | None = None,
    destination_wallet: str | None = None,
    metadata: dict | None = None,
) -> TransactionOut:
    row = {
        "project_id": str(project_id),
        "tranche_id": str(tranche_id) if tranche_id else None,
        "sponsor_id": str(sponsor_id) if sponsor_id else None,
        "supplier_id": str(supplier_id) if supplier_id else None,
        "transaction_type": transaction_type.value,
        "amount": str(amount),
        "currency": "USDC",
        "source_wallet": source_wallet,
        "destination_wallet": destination_wallet,
        "status": TransactionStatus.PENDING.value,
        "metadata": metadata or {},
    }
    result = get_supabase_service().table("transactions").insert(row).execute()
    return _row((result.data or [row])[0])


def mark_submitted(transaction_id: UUID, signature: str) -> TransactionOut:
    result = (
        get_supabase_service()
        .table("transactions")
        .update(
            {
                "solana_signature": signature,
                "status": TransactionStatus.SUBMITTED.value,
            }
        )
        .eq("id", str(transaction_id))
        .execute()
    )
    rows = result.data or []
    if not rows:
        raise AppError(code="NOT_FOUND", message="Transaction introuvable.", status_code=404)
    return _row(rows[0])


def mark_confirmed(transaction_id: UUID) -> TransactionOut:
    result = (
        get_supabase_service()
        .table("transactions")
        .update(
            {
                "status": TransactionStatus.CONFIRMED.value,
                "confirmed_at": datetime.now(timezone.utc).isoformat(),
            }
        )
        .eq("id", str(transaction_id))
        .execute()
    )
    rows = result.data or []
    if not rows:
        raise AppError(code="NOT_FOUND", message="Transaction introuvable.", status_code=404)
    return _row(rows[0])


def mark_failed(transaction_id: UUID, reason: str) -> TransactionOut:
    result = (
        get_supabase_service()
        .table("transactions")
        .update(
            {
                "status": TransactionStatus.FAILED.value,
                "metadata": {"error": reason},
            }
        )
        .eq("id", str(transaction_id))
        .execute()
    )
    rows = result.data or []
    if not rows:
        raise AppError(code="NOT_FOUND", message="Transaction introuvable.", status_code=404)
    return _row(rows[0])


def get_transaction(transaction_id: UUID, user: CurrentUser) -> TransactionOut:
    result = (
        get_supabase_service()
        .table("transactions")
        .select("*")
        .eq("id", str(transaction_id))
        .limit(1)
        .execute()
    )
    rows = result.data or []
    if not rows:
        raise AppError(code="NOT_FOUND", message="Transaction introuvable.", status_code=404)
    tx = _row(rows[0])
    project = get_project(tx.project_id)
    if user.role != UserRole.ADMIN and not can_view_project(user, project):
        raise AppError(
            code="FORBIDDEN",
            message="Vous n'avez pas la permission d'effectuer cette action.",
            status_code=403,
        )
    return tx


def list_transactions(user: CurrentUser) -> list[TransactionOut]:
    rows = get_supabase_service().table("transactions").select("*").execute().data or []
    visible = []
    for raw in rows:
        tx = _row(raw)
        project = get_project(tx.project_id)
        if user.role == UserRole.ADMIN or can_view_project(user, project):
            visible.append(tx)
    return visible
