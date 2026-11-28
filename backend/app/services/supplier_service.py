from uuid import UUID

from app.core.exceptions import AppError
from app.models.enums import ProjectStatus, UserRole
from app.schemas.auth import CurrentUser
from app.schemas.supplier import SupplierCreate, SupplierOut
from app.services.audit_service import record_audit
from app.services.project_service import get_project
from app.services.supabase_client import get_supabase_service

_LOCKED_FOR_WHITELIST = {
    ProjectStatus.COMPLETED,
    ProjectStatus.CANCELLED,
    ProjectStatus.REJECTED,
}


def _row(raw: dict) -> SupplierOut:
    return SupplierOut.model_validate(raw)


def list_suppliers(*, active_only: bool = True) -> list[SupplierOut]:
    rows = get_supabase_service().table("suppliers").select("*").execute().data or []
    items = [_row(raw) for raw in rows]
    if active_only:
        items = [item for item in items if item.is_active]
    return items


def get_supplier(supplier_id: UUID) -> SupplierOut:
    result = (
        get_supabase_service()
        .table("suppliers")
        .select("*")
        .eq("id", str(supplier_id))
        .limit(1)
        .execute()
    )
    rows = result.data or []
    if not rows:
        raise AppError(code="NOT_FOUND", message="Fournisseur introuvable.", status_code=404)
    return _row(rows[0])


def create_supplier(user: CurrentUser, payload: SupplierCreate) -> SupplierOut:
    if user.role != UserRole.ADMIN:
        raise AppError(
            code="FORBIDDEN",
            message="Vous n'avez pas la permission d'effectuer cette action.",
            status_code=403,
        )
    result = (
        get_supabase_service()
        .table("suppliers")
        .insert(payload.model_dump())
        .execute()
    )
    created = _row((result.data or [payload.model_dump()])[0])
    record_audit(
        action="supplier.created",
        resource_type="supplier",
        resource_id=created.id,
        actor_id=user.id,
        actor_role=user.role,
    )
    return created


def list_project_suppliers(project_id: UUID) -> list[dict]:
    links = (
        get_supabase_service()
        .table("project_suppliers")
        .select("*")
        .eq("project_id", str(project_id))
        .execute()
    ).data or []
    return links


def add_project_supplier(
    project_id: UUID, supplier_id: UUID, user: CurrentUser
) -> dict:
    project = get_project(project_id)
    _assert_whitelist_manager(user, project)
    if project.status in _LOCKED_FOR_WHITELIST:
        raise AppError(
            code="CONFLICT",
            message="La liste blanche ne peut plus être modifiée.",
            status_code=409,
        )
    get_supplier(supplier_id)
    existing = list_project_suppliers(project_id)
    if any(row["supplier_id"] == str(supplier_id) for row in existing):
        raise AppError(
            code="CONFLICT",
            message="Ce fournisseur est déjà autorisé sur le projet.",
            status_code=409,
        )
    result = (
        get_supabase_service()
        .table("project_suppliers")
        .insert(
            {
                "project_id": str(project_id),
                "supplier_id": str(supplier_id),
                "approved_by": str(user.id),
            }
        )
        .execute()
    )
    created = (result.data or [{}])[0]
    record_audit(
        action="project.supplier_added",
        resource_type="project",
        resource_id=project_id,
        actor_id=user.id,
        actor_role=user.role,
        metadata={"supplier_id": str(supplier_id)},
    )
    return created


def remove_project_supplier(
    project_id: UUID, supplier_id: UUID, user: CurrentUser
) -> None:
    project = get_project(project_id)
    _assert_whitelist_manager(user, project)
    if project.status in _LOCKED_FOR_WHITELIST | {
        ProjectStatus.FUNDED,
        ProjectStatus.ACTIVE,
    }:
        raise AppError(
            code="CONFLICT",
            message="Ce fournisseur ne peut plus être retiré.",
            status_code=409,
        )
    tranches = (
        get_supabase_service()
        .table("tranches")
        .select("id")
        .eq("project_id", str(project_id))
        .eq("supplier_id", str(supplier_id))
        .execute()
    ).data or []
    if tranches:
        raise AppError(
            code="CONFLICT",
            message="Impossible de retirer un fournisseur déjà lié à une tranche.",
            status_code=409,
        )
    get_supabase_service().table("project_suppliers").delete().eq(
        "project_id", str(project_id)
    ).eq("supplier_id", str(supplier_id)).execute()
    record_audit(
        action="project.supplier_removed",
        resource_type="project",
        resource_id=project_id,
        actor_id=user.id,
        actor_role=user.role,
        metadata={"supplier_id": str(supplier_id)},
    )


def _assert_whitelist_manager(user: CurrentUser, project) -> None:
    if user.role == UserRole.ADMIN:
        return
    if user.role == UserRole.SPONSOR and (
        project.sponsor_id == user.id
        or (
            project.sponsor_id is None
            and project.status == ProjectStatus.APPROVED
        )
    ):
        return
    raise AppError(
        code="FORBIDDEN",
        message="Vous n'avez pas la permission d'effectuer cette action.",
        status_code=403,
    )
