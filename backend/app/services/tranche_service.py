from decimal import Decimal
from uuid import UUID

from app.core.exceptions import AppError
from app.models.enums import ProjectStatus, TrancheStatus, UserRole
from app.schemas.auth import CurrentUser
from app.schemas.tranche import TrancheCreate, TrancheOut
from app.services.audit_service import record_audit
from app.services.project_service import get_visible_project
from app.services.supplier_service import list_project_suppliers
from app.services.supabase_client import get_supabase_service

_NO_NEW_TRANCHES = {
    ProjectStatus.FUNDED,
    ProjectStatus.ACTIVE,
    ProjectStatus.COMPLETED,
    ProjectStatus.CANCELLED,
    ProjectStatus.REJECTED,
}


def _row(raw: dict) -> TrancheOut:
    return TrancheOut.model_validate(raw)


def list_tranches(project_id: UUID, user: CurrentUser) -> list[TrancheOut]:
    get_visible_project(project_id, user)
    rows = (
        get_supabase_service()
        .table("tranches")
        .select("*")
        .eq("project_id", str(project_id))
        .execute()
    ).data or []
    items = [_row(raw) for raw in rows]
    items.sort(key=lambda item: item.tranche_number)
    return items


def get_tranche_by_id(tranche_id: UUID) -> TrancheOut:
    result = (
        get_supabase_service()
        .table("tranches")
        .select("*")
        .eq("id", str(tranche_id))
        .limit(1)
        .execute()
    )
    rows = result.data or []
    if not rows:
        raise AppError(code="NOT_FOUND", message="Tranche introuvable.", status_code=404)
    return _row(rows[0])


def get_tranche(tranche_id: UUID, user: CurrentUser) -> TrancheOut:
    tranche = get_tranche_by_id(tranche_id)
    get_visible_project(tranche.project_id, user)
    return tranche


def create_tranche(
    project_id: UUID, user: CurrentUser, payload: TrancheCreate
) -> TrancheOut:
    project = get_visible_project(project_id, user)
    if user.role not in {UserRole.BENEFICIARY, UserRole.ADMIN}:
        raise AppError(
            code="FORBIDDEN",
            message="Vous n'avez pas la permission d'effectuer cette action.",
            status_code=403,
        )
    if user.role == UserRole.BENEFICIARY and project.beneficiary_id != user.id:
        raise AppError(
            code="FORBIDDEN",
            message="Vous n'avez pas la permission d'effectuer cette action.",
            status_code=403,
        )
    if project.status in _NO_NEW_TRANCHES:
        raise AppError(
            code="CONFLICT",
            message="Impossible d'ajouter une tranche après financement.",
            status_code=409,
        )

    whitelist = list_project_suppliers(project_id)
    if not any(row["supplier_id"] == str(payload.supplier_id) for row in whitelist):
        raise AppError(
            code="VALIDATION_ERROR",
            message="Le fournisseur n'est pas dans la liste blanche du projet.",
            status_code=422,
        )

    existing = (
        get_supabase_service()
        .table("tranches")
        .select("*")
        .eq("project_id", str(project_id))
        .execute()
    ).data or []
    current_total = sum(Decimal(str(row["amount"])) for row in existing)
    if current_total + payload.amount > project.requested_amount:
        raise AppError(
            code="VALIDATION_ERROR",
            message="La somme des tranches dépasse le montant demandé.",
            status_code=422,
        )

    numbers = [int(row["tranche_number"]) for row in existing]
    tranche_number = payload.tranche_number or (max(numbers) + 1 if numbers else 1)
    if tranche_number in numbers:
        raise AppError(
            code="CONFLICT",
            message="Ce numéro de tranche existe déjà.",
            status_code=409,
        )

    row = {
        "project_id": str(project_id),
        "supplier_id": str(payload.supplier_id),
        "tranche_number": tranche_number,
        "description": payload.description,
        "amount": str(payload.amount),
        "currency": payload.currency,
        "status": TrancheStatus.PENDING.value,
        "due_date": payload.due_date.isoformat() if payload.due_date else None,
    }
    result = get_supabase_service().table("tranches").insert(row).execute()
    created = _row((result.data or [row])[0])
    record_audit(
        action="tranche.created",
        resource_type="tranche",
        resource_id=created.id,
        actor_id=user.id,
        actor_role=user.role,
        metadata={"project_id": str(project_id)},
    )
    return created
