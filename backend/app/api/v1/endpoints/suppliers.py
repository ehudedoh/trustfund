from uuid import UUID

from fastapi import APIRouter, Depends, Query

from app.core.dependencies import get_current_user, require_role
from app.models.enums import UserRole
from app.schemas.auth import CurrentUser
from app.schemas.common import SuccessResponse
from app.schemas.supplier import SupplierCreate
from app.services.supplier_service import create_supplier, get_supplier, list_suppliers

router = APIRouter()


@router.get("", response_model=SuccessResponse)
def get_suppliers(
    _user: CurrentUser = Depends(get_current_user),
    active_only: bool = Query(default=True),
) -> SuccessResponse:
    items = list_suppliers(active_only=active_only)
    return SuccessResponse(
        data={"items": [item.model_dump(mode="json") for item in items]},
        message="Fournisseurs récupérés.",
    )


@router.post("", response_model=SuccessResponse, status_code=201)
def post_supplier(
    payload: SupplierCreate,
    user: CurrentUser = Depends(require_role(UserRole.ADMIN)),
) -> SuccessResponse:
    supplier = create_supplier(user, payload)
    return SuccessResponse(
        data=supplier.model_dump(mode="json"),
        message="Fournisseur créé.",
    )


@router.get("/{supplier_id}", response_model=SuccessResponse)
def get_supplier_detail(
    supplier_id: UUID,
    _user: CurrentUser = Depends(get_current_user),
) -> SuccessResponse:
    supplier = get_supplier(supplier_id)
    return SuccessResponse(
        data=supplier.model_dump(mode="json"),
        message="Fournisseur récupéré.",
    )
