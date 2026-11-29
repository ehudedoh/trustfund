import hashlib
import logging
import re
import secrets
from uuid import UUID, uuid4

import httpx

from app.core.exceptions import AppError
from app.core.security import issue_access_token
from app.models.enums import UserRole
from app.services.supabase_client import get_supabase_service

logger = logging.getLogger(__name__)

_FRONT_ROLES = {
    "beneficiaire": UserRole.BENEFICIARY,
    "beneficiary": UserRole.BENEFICIARY,
    "fournisseur": UserRole.SUPPLIER,
    "supplier": UserRole.SUPPLIER,
    "financier": UserRole.SPONSOR,
    "sponsor": UserRole.SPONSOR,
}
_PROFILE_COLS = (
    "id, full_name, phone, email, google_id, role, avatar_url, pin_hash, pin_salt"
)


def normalize_tg_phone(raw: str) -> str:
    digits = re.sub(r"\D", "", raw or "")
    if digits.startswith("228") and len(digits) == 11:
        digits = digits[3:]
    if len(digits) != 8:
        raise AppError(
            code="VALIDATION_ERROR",
            message="Numéro invalide. Format attendu : +228 et 8 chiffres.",
            status_code=422,
        )
    return f"+228{digits}"


def normalize_email(raw: str) -> str:
    email = (raw or "").strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise AppError(
            code="VALIDATION_ERROR",
            message="Adresse e-mail invalide.",
            status_code=422,
        )
    return email


def _hash_pin(pin: str, salt: str | None = None) -> tuple[str, str]:
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", pin.encode(), salt.encode(), 120_000)
    return digest.hex(), salt


def parse_front_role(raw: str) -> UserRole:
    role = _FRONT_ROLES.get((raw or "").strip().lower())
    if role is None:
        raise AppError(
            code="VALIDATION_ERROR",
            message="Rôle invalide.",
            status_code=422,
        )
    return role


def _profile_public(row: dict) -> dict:
    return {
        "id": str(row["id"]),
        "full_name": row.get("full_name") or "",
        "phone": row.get("phone"),
        "email": row.get("email"),
        "google_id": row.get("google_id"),
        "role": row.get("role"),
        "avatar_url": row.get("avatar_url"),
    }


def _find_by(column: str, value: str) -> dict | None:
    rows = (
        get_supabase_service()
        .table("profiles")
        .select(_PROFILE_COLS)
        .eq(column, value)
        .limit(1)
        .execute()
    ).data or []
    return rows[0] if rows else None


def _find_by_phone(phone: str) -> dict | None:
    return _find_by("phone", phone)


def fetch_google_profile(access_token: str) -> dict:
    try:
        response = httpx.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
            timeout=10.0,
        )
    except httpx.HTTPError as exc:
        raise AppError(
            code="EXTERNAL_UNAVAILABLE",
            message="Google est injoignable.",
            status_code=503,
        ) from exc
    if response.status_code != 200:
        raise AppError(
            code="UNAUTHENTICATED",
            message="Jeton Google invalide ou expiré.",
            status_code=401,
        )
    data = response.json()
    email = (data.get("email") or "").strip().lower()
    sub = str(data.get("sub") or "").strip()
    if not email or not sub:
        raise AppError(
            code="UNAUTHENTICATED",
            message="Google n'a pas fourni d'adresse e-mail.",
            status_code=401,
        )
    given = (data.get("given_name") or "").strip()
    family = (data.get("family_name") or "").strip()
    name = (data.get("name") or "").strip()
    if not given and name:
        parts = name.split()
        given = parts[0]
        family = " ".join(parts[1:])
    return {
        "sub": sub,
        "email": email,
        "full_name": " ".join(p for p in (given, family) if p) or name or email,
    }


def _create_auth_user(
    *,
    email: str,
    full_name: str,
    role: UserRole,
    phone: str | None,
) -> UUID:
    client = get_supabase_service()
    admin = getattr(getattr(client, "auth", None), "admin", None)
    if admin is None:
        uid = uuid4()
        get_supabase_service().table("profiles").insert(
            {
                "id": str(uid),
                "full_name": full_name,
                "phone": phone,
                "email": email,
                "role": role.value,
            }
        ).execute()
        return uid

    try:
        created = admin.create_user(
            {
                "email": email,
                "email_confirm": True,
                "password": secrets.token_urlsafe(24),
                "phone": phone,
                "user_metadata": {
                    "full_name": full_name,
                    "role": role.value,
                    "phone": phone,
                    "email": email,
                },
            }
        )
        user = created.user if hasattr(created, "user") else created
        return UUID(str(user.id))
    except Exception:
        logger.exception("Supabase admin create_user failed")
        raise AppError(
            code="EXTERNAL_UNAVAILABLE",
            message="Impossible de créer le compte (Auth).",
            status_code=503,
        ) from None


def _ensure_supplier(row: dict) -> None:
    if row.get("role") != UserRole.SUPPLIER.value:
        return
    existing = (
        get_supabase_service()
        .table("suppliers")
        .select("id")
        .eq("profile_id", str(row["id"]))
        .limit(1)
        .execute()
    ).data or []
    if existing:
        return
    get_supabase_service().table("suppliers").insert(
        {
            "name": row.get("full_name") or "Fournisseur",
            "phone": row.get("phone"),
            "category": "pwa",
            "wallet_address": "1" * 44,
            "is_verified": False,
            "is_active": True,
            "profile_id": str(row["id"]),
        }
    ).execute()


def _token_payload(row: dict) -> dict:
    email = row.get("email") or (
        f"{str(row.get('phone') or '').replace('+', '')}@phone.trustfund.local"
    )
    return {
        "access_token": issue_access_token(UUID(str(row["id"])), email),
        "token_type": "bearer",
        "profile": _profile_public(row),
    }


def lookup_identity(
    *,
    phone: str | None = None,
    email: str | None = None,
    google_access_token: str | None = None,
) -> dict:
    row = None
    if google_access_token:
        google = fetch_google_profile(google_access_token)
        row = _find_by("google_id", google["sub"]) or _find_by("email", google["email"])
        if not row:
            raise AppError(
                code="NOT_FOUND",
                message="Aucun compte pour cet e-mail Google.",
                status_code=404,
            )
        return _profile_public(row)
    if email:
        row = _find_by("email", normalize_email(email))
        if not row:
            raise AppError(
                code="NOT_FOUND",
                message="Aucun compte pour cet e-mail.",
                status_code=404,
            )
        return _profile_public(row)
    if phone:
        return lookup_phone(phone)
    raise AppError(
        code="VALIDATION_ERROR",
        message="Indiquez un e-mail, un jeton Google ou un téléphone.",
        status_code=422,
    )


def lookup_phone(raw_phone: str) -> dict:
    phone = normalize_tg_phone(raw_phone)
    row = _find_by_phone(phone)
    if not row:
        raise AppError(
            code="NOT_FOUND",
            message="Aucun compte pour ce numéro.",
            status_code=404,
        )
    return _profile_public(row)


def register_account(
    *,
    pin: str,
    full_name: str,
    raw_role: str,
    phone: str | None = None,
    email: str | None = None,
    google_access_token: str | None = None,
) -> dict:
    role = parse_front_role(raw_role)
    google = fetch_google_profile(google_access_token) if google_access_token else None
    email_n = google["email"] if google else (normalize_email(email) if email else None)
    google_id = google["sub"] if google else None
    if google:
        full_name = full_name.strip() or google["full_name"]
    phone_n = normalize_tg_phone(phone) if phone else None
    if not email_n and not phone_n:
        raise AppError(
            code="VALIDATION_ERROR",
            message="Un e-mail Google ou un numéro est requis.",
            status_code=422,
        )
    if phone_n and _find_by_phone(phone_n):
        raise AppError(code="CONFLICT", message="Ce numéro a déjà un compte.", status_code=409)
    if email_n and _find_by("email", email_n):
        raise AppError(code="CONFLICT", message="Cet e-mail a déjà un compte.", status_code=409)
    if google_id and _find_by("google_id", google_id):
        raise AppError(code="CONFLICT", message="Ce compte Google est déjà utilisé.", status_code=409)

    auth_email = email_n or f"{phone_n.replace('+', '')}@phone.trustfund.local"
    pin_hash, pin_salt = _hash_pin(pin)
    user_id = _create_auth_user(
        email=auth_email,
        full_name=full_name.strip(),
        role=role,
        phone=phone_n,
    )
    get_supabase_service().table("profiles").update(
        {
            "full_name": full_name.strip(),
            "phone": phone_n,
            "email": email_n,
            "google_id": google_id,
            "role": role.value,
            "pin_hash": pin_hash,
            "pin_salt": pin_salt,
        }
    ).eq("id", str(user_id)).execute()
    row = (
        (_find_by("email", email_n) if email_n else None)
        or (_find_by_phone(phone_n) if phone_n else None)
        or {
            "id": str(user_id),
            "full_name": full_name.strip(),
            "phone": phone_n,
            "email": email_n,
            "google_id": google_id,
            "role": role.value,
            "avatar_url": None,
        }
    )
    _ensure_supplier(row)
    return _token_payload(row)


def register_phone(raw_phone: str, pin: str, full_name: str, raw_role: str) -> dict:
    return register_account(pin=pin, full_name=full_name, raw_role=raw_role, phone=raw_phone)


def login_account(
    *,
    pin: str,
    phone: str | None = None,
    email: str | None = None,
    google_access_token: str | None = None,
) -> dict:
    row = None
    if google_access_token:
        google = fetch_google_profile(google_access_token)
        row = _find_by("google_id", google["sub"]) or _find_by("email", google["email"])
    elif email:
        row = _find_by("email", normalize_email(email))
    elif phone:
        row = _find_by_phone(normalize_tg_phone(phone))
    if not row or not row.get("pin_hash") or not row.get("pin_salt"):
        raise AppError(
            code="UNAUTHENTICATED",
            message="Identifiant ou code PIN incorrect.",
            status_code=401,
        )
    digest, _salt = _hash_pin(pin, row["pin_salt"])
    if not secrets.compare_digest(digest, row["pin_hash"]):
        raise AppError(
            code="UNAUTHENTICATED",
            message="Identifiant ou code PIN incorrect.",
            status_code=401,
        )
    return _token_payload(row)


def login_phone(raw_phone: str, pin: str) -> dict:
    return login_account(pin=pin, phone=raw_phone)
