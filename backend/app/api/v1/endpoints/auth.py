from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user
from app.schemas.auth import CurrentUser
from app.schemas.common import SuccessResponse
from app.schemas.phone_auth import LoginIn, PhoneLookupIn, RegisterIn
from app.services.phone_auth_service import lookup_identity, login_account, register_account

router = APIRouter()


@router.post("/lookup", response_model=SuccessResponse)
def post_lookup(payload: PhoneLookupIn) -> SuccessResponse:
    data = lookup_identity(
        phone=payload.phone,
        email=payload.email,
        google_access_token=payload.google_access_token,
    )
    return SuccessResponse(data=data, message="Compte trouvé.")


@router.post("/register", response_model=SuccessResponse, status_code=201)
def post_register(payload: RegisterIn) -> SuccessResponse:
    data = register_account(
        pin=payload.pin,
        full_name=payload.full_name,
        raw_role=payload.role,
        phone=payload.phone,
        email=payload.email,
        google_access_token=payload.google_access_token,
    )
    return SuccessResponse(data=data, message="Compte créé.")


@router.post("/login", response_model=SuccessResponse)
def post_login(payload: LoginIn) -> SuccessResponse:
    data = login_account(
        pin=payload.pin,
        phone=payload.phone,
        email=payload.email,
        google_access_token=payload.google_access_token,
    )
    return SuccessResponse(data=data, message="Connexion réussie.")


@router.get("/session", response_model=SuccessResponse)
def get_session(user: CurrentUser = Depends(get_current_user)) -> SuccessResponse:
    return SuccessResponse(
        data={
            "id": str(user.id),
            "role": user.role.value,
            "email": user.email,
            "profile": user.profile.model_dump(mode="json"),
        },
        message="Session active.",
    )
