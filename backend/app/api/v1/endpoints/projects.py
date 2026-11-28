from uuid import UUID

from fastapi import APIRouter, Depends, Query

from app.core.dependencies import get_current_user, require_role
from app.models.enums import ProjectStatus, UserRole
from app.schemas.auth import CurrentUser
from app.schemas.common import SuccessResponse
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectWhitelistAdd
from app.schemas.tranche import TrancheCreate
from app.services.project_service import (
    create_project,
    get_visible_project,
    list_projects,
    prepare_funding,
    update_project,
)
from app.services.supplier_service import (
    add_project_supplier,
    list_project_suppliers,
    remove_project_supplier,
)
from app.services.tranche_service import create_tranche, list_tranches

router = APIRouter()


@router.post("", response_model=SuccessResponse, status_code=201)
def post_project(
    payload: ProjectCreate,
    user: CurrentUser = Depends(require_role(UserRole.BENEFICIARY)),
) -> SuccessResponse:
    project = create_project(user, payload)
    return SuccessResponse(data=project.model_dump(mode="json"), message="Projet créé.")


@router.get("", response_model=SuccessResponse)
def get_projects(
    user: CurrentUser = Depends(get_current_user),
    status: ProjectStatus | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
) -> SuccessResponse:
    items, total = list_projects(user, status=status, page=page, page_size=page_size)
    return SuccessResponse(
        data={
            "items": [item.model_dump(mode="json") for item in items],
            "page": page,
            "page_size": page_size,
            "total": total,
        },
        message="Projets récupérés.",
    )


@router.get("/{project_id}", response_model=SuccessResponse)
def get_project_detail(
    project_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    project = get_visible_project(project_id, user)
    return SuccessResponse(data=project.model_dump(mode="json"), message="Projet récupéré.")


@router.patch("/{project_id}", response_model=SuccessResponse)
def patch_project(
    project_id: UUID,
    payload: ProjectUpdate,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    project = update_project(project_id, user, payload)
    return SuccessResponse(data=project.model_dump(mode="json"), message="Projet mis à jour.")


@router.post("/{project_id}/fund", response_model=SuccessResponse)
def post_project_fund(
    project_id: UUID,
    user: CurrentUser = Depends(require_role(UserRole.SPONSOR)),
) -> SuccessResponse:
    data = prepare_funding(project_id, user)
    return SuccessResponse(
        data=data,
        message="Financement préparé. Aucune transaction Solana n'est confirmée à cette étape.",
    )


@router.get("/{project_id}/suppliers", response_model=SuccessResponse)
def get_project_suppliers(
    project_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    get_visible_project(project_id, user)
    links = list_project_suppliers(project_id)
    return SuccessResponse(data={"items": links}, message="Liste blanche récupérée.")


@router.post("/{project_id}/suppliers", response_model=SuccessResponse, status_code=201)
def post_project_supplier(
    project_id: UUID,
    payload: ProjectWhitelistAdd,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    link = add_project_supplier(project_id, payload.supplier_id, user)
    return SuccessResponse(data=link, message="Fournisseur ajouté à la liste blanche.")


@router.delete("/{project_id}/suppliers/{supplier_id}", response_model=SuccessResponse)
def delete_project_supplier(
    project_id: UUID,
    supplier_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    remove_project_supplier(project_id, supplier_id, user)
    return SuccessResponse(data={}, message="Fournisseur retiré de la liste blanche.")


@router.post("/{project_id}/tranches", response_model=SuccessResponse, status_code=201)
def post_project_tranche(
    project_id: UUID,
    payload: TrancheCreate,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    tranche = create_tranche(project_id, user, payload)
    return SuccessResponse(data=tranche.model_dump(mode="json"), message="Tranche créée.")


@router.get("/{project_id}/tranches", response_model=SuccessResponse)
def get_project_tranches(
    project_id: UUID,
    user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    items = list_tranches(project_id, user)
    return SuccessResponse(
        data={"items": [item.model_dump(mode="json") for item in items]},
        message="Tranches récupérées.",
    )
