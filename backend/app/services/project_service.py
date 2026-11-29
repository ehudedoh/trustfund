from decimal import Decimal
from uuid import UUID

from app.core.config import get_settings
from app.core.exceptions import AppError
from app.models.enums import ProjectStatus, UserRole
from app.schemas.auth import CurrentUser
from app.schemas.project import ProjectCreate, ProjectOut, ProjectUpdate
from app.services.audit_service import record_audit
from app.services.supabase_client import get_supabase_service

CATALOGUE_STATUSES = {
    ProjectStatus.APPROVED,
    ProjectStatus.FUNDED,
    ProjectStatus.ACTIVE,
    ProjectStatus.COMPLETED,
}
SPONSOR_VISIBLE = CATALOGUE_STATUSES | {
    ProjectStatus.PENDING_REVIEW,
    ProjectStatus.REJECTED,
}
LOCKED_STATUSES = {
    ProjectStatus.FUNDED,
    ProjectStatus.ACTIVE,
    ProjectStatus.COMPLETED,
    ProjectStatus.CANCELLED,
    ProjectStatus.REJECTED,
}
BENEFICIARY_EDITABLE = {ProjectStatus.DRAFT, ProjectStatus.PENDING_REVIEW}


def _row(project: dict) -> ProjectOut:
    data = dict(project)
    if not data.get("ui_state"):
        data["ui_state"] = {}
    return ProjectOut.model_validate(data)


def _not_found() -> AppError:
    return AppError(code="NOT_FOUND", message="Projet introuvable.", status_code=404)


def _forbidden() -> AppError:
    return AppError(
        code="FORBIDDEN",
        message="Vous n'avez pas la permission d'effectuer cette action.",
        status_code=403,
    )


def can_view_project(user: CurrentUser, project: ProjectOut) -> bool:
    if user.role == UserRole.ADMIN:
        return True
    if project.beneficiary_id == user.id:
        return True
    if project.sponsor_id == user.id:
        return True
    if user.role == UserRole.SPONSOR and project.status in SPONSOR_VISIBLE:
        return True
    if user.role == UserRole.SUPPLIER:
        ui = project.ui_state or {}
        if str(ui.get("fournisseurId") or "") == str(user.id):
            return True
        supplier_rows = (
            get_supabase_service()
            .table("suppliers")
            .select("id")
            .eq("profile_id", str(user.id))
            .limit(1)
            .execute()
        ).data or []
        if supplier_rows:
            sid = str(supplier_rows[0]["id"])
            links = (
                get_supabase_service()
                .table("project_suppliers")
                .select("supplier_id")
                .eq("project_id", str(project.id))
                .execute()
            ).data or []
            if any(row.get("supplier_id") == sid for row in links):
                return True
    return False


def get_project(project_id: UUID) -> ProjectOut:
    result = (
        get_supabase_service()
        .table("projects")
        .select("*")
        .eq("id", str(project_id))
        .limit(1)
        .execute()
    )
    rows = result.data or []
    if not rows:
        raise _not_found()
    return _row(rows[0])


def get_visible_project(project_id: UUID, user: CurrentUser) -> ProjectOut:
    project = get_project(project_id)
    if not can_view_project(user, project):
        raise _forbidden()
    return project


def create_project(user: CurrentUser, payload: ProjectCreate) -> ProjectOut:
    if user.role != UserRole.BENEFICIARY:
        raise _forbidden()
    row = {
        "beneficiary_id": str(user.id),
        "title": payload.title,
        "description": payload.description,
        "category": payload.category,
        "location_name": payload.location_name,
        "latitude": payload.latitude if payload.latitude is not None else 6.1375,
        "longitude": payload.longitude if payload.longitude is not None else 1.2123,
        "geofence_radius_m": payload.geofence_radius_m,
        "requested_amount": str(payload.requested_amount),
        "currency": payload.currency,
        "displayed_currency": payload.displayed_currency,
        "total_funded": "0",
        "status": ProjectStatus.DRAFT.value,
        "ui_state": {},
    }
    result = get_supabase_service().table("projects").insert(row).execute()
    created = _row((result.data or [row])[0])
    record_audit(
        action="project.created",
        resource_type="project",
        resource_id=created.id,
        actor_id=user.id,
        actor_role=user.role,
    )
    return created


def list_projects(
    user: CurrentUser,
    *,
    status: ProjectStatus | None,
    page: int,
    page_size: int,
) -> tuple[list[ProjectOut], int]:
    client = get_supabase_service()
    rows: list[dict] = client.table("projects").select("*").execute().data or []
    visible: list[dict] = []
    for raw in rows:
        project = _row(raw)
        if not can_view_project(user, project):
            continue
        if status and project.status != status:
            continue
        visible.append(raw)
    total = len(visible)
    start = (page - 1) * page_size
    sliced = visible[start : start + page_size]
    return [_row(item) for item in sliced], total


def update_project(
    project_id: UUID, user: CurrentUser, payload: ProjectUpdate
) -> ProjectOut:
    project = get_project(project_id)
    updates = payload.model_dump(exclude_unset=True)
    if "status" in updates and isinstance(updates["status"], ProjectStatus):
        updates["status"] = updates["status"].value

    content_keys = set(updates) - {"status"}
    if content_keys:
        _assert_can_edit_content(user, project)

    if "status" in updates:
        _assert_can_change_status(user, project, ProjectStatus(updates["status"]))

    if "requested_amount" in updates:
        if project.status in LOCKED_STATUSES:
            raise AppError(
                code="CONFLICT",
                message="Le montant demandé ne peut plus être modifié.",
                status_code=409,
            )
        updates["requested_amount"] = str(updates["requested_amount"])

    if not updates:
        return get_visible_project(project_id, user)

    result = (
        get_supabase_service()
        .table("projects")
        .update(updates)
        .eq("id", str(project_id))
        .execute()
    )
    rows = result.data or []
    if not rows:
        raise AppError(
            code="NOT_FOUND",
            message="Projet introuvable.",
            status_code=404,
        )
    updated = _row(rows[0])
    record_audit(
        action="project.updated",
        resource_type="project",
        resource_id=project.id,
        actor_id=user.id,
        actor_role=user.role,
        metadata={"fields": sorted(updates.keys())},
    )
    return updated


def _assert_can_edit_content(user: CurrentUser, project: ProjectOut) -> None:
    if user.role == UserRole.ADMIN:
        if project.status in LOCKED_STATUSES:
            raise AppError(
                code="CONFLICT",
                message="Le projet ne peut plus être modifié.",
                status_code=409,
            )
        return
    if project.beneficiary_id != user.id or user.role != UserRole.BENEFICIARY:
        raise _forbidden()
    if project.status not in BENEFICIARY_EDITABLE:
        raise AppError(
            code="CONFLICT",
            message="Le projet ne peut plus être modifié dans cet état.",
            status_code=409,
        )


def _assert_can_change_status(
    user: CurrentUser, project: ProjectOut, new_status: ProjectStatus
) -> None:
    current = project.status
    allowed = False
    if user.role == UserRole.BENEFICIARY and project.beneficiary_id == user.id:
        allowed = (
            current == ProjectStatus.DRAFT and new_status == ProjectStatus.PENDING_REVIEW
        ) or (
            current
            in {
                ProjectStatus.APPROVED,
                ProjectStatus.FUNDED,
                ProjectStatus.ACTIVE,
            }
            and new_status == ProjectStatus.COMPLETED
        )
    elif user.role == UserRole.ADMIN:
        allowed = (
            current in {ProjectStatus.DRAFT, ProjectStatus.PENDING_REVIEW}
            and new_status
            in {
                ProjectStatus.PENDING_REVIEW,
                ProjectStatus.APPROVED,
                ProjectStatus.REJECTED,
            }
        )
    elif user.role == UserRole.SPONSOR:
        allowed = (
            current == ProjectStatus.PENDING_REVIEW
            and new_status in {ProjectStatus.APPROVED, ProjectStatus.REJECTED}
        ) or (
            (project.sponsor_id == user.id or project.sponsor_id is None)
            and current == ProjectStatus.APPROVED
            and new_status == ProjectStatus.CANCELLED
        )
    if not allowed:
        raise AppError(
            code="CONFLICT",
            message="Transition de statut non autorisée.",
            status_code=409,
        )


def prepare_funding(project_id: UUID, user: CurrentUser) -> dict:
    if user.role != UserRole.SPONSOR:
        raise _forbidden()
    project = get_project(project_id)
    if project.status != ProjectStatus.APPROVED:
        raise AppError(
            code="CONFLICT",
            message="Seul un projet approuvé peut être financé.",
            status_code=409,
        )
    if project.sponsor_id and project.sponsor_id != user.id:
        raise _forbidden()
    if project.requested_amount <= 0:
        raise AppError(
            code="VALIDATION_ERROR",
            message="Le montant demandé est invalide.",
            status_code=422,
        )

    client = get_supabase_service()
    tranches = (
        client.table("tranches").select("*").eq("project_id", str(project.id)).execute()
    ).data or []
    if not tranches:
        raise AppError(
            code="CONFLICT",
            message="Au moins une tranche est requise avant le financement.",
            status_code=409,
        )
    total = sum(Decimal(str(row["amount"])) for row in tranches)
    if total > project.requested_amount:
        raise AppError(
            code="CONFLICT",
            message="La somme des tranches dépasse le montant demandé.",
            status_code=409,
        )

    if project.sponsor_id is None:
        result = (
            client.table("projects")
            .update({"sponsor_id": str(user.id)})
            .eq("id", str(project.id))
            .execute()
        )
        if result.data:
            project = _row(result.data[0])
        else:
            project = project.model_copy(update={"sponsor_id": user.id})

    settings = get_settings()
    chain_ready = bool(settings.solana_program_id)
    record_audit(
        action="project.funding_prepared",
        resource_type="project",
        resource_id=project.id,
        actor_id=user.id,
        actor_role=user.role,
        metadata={"chain_ready": chain_ready},
    )
    return {
        "project": project.model_dump(mode="json"),
        "tranche_total": str(total),
        "blockchain": {
            "ready": chain_ready,
            "status": "pending_program" if not chain_ready else "ready_to_build",
            "message": (
                "Le programme Solana n'est pas encore configuré. "
                "Aucun dépôt on-chain n'a été effectué."
                if not chain_ready
                else "Le projet peut être déposé on-chain (phase blockchain)."
            ),
        },
    }
