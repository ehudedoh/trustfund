import base64
import hashlib
import hmac
import json
import time
from uuid import UUID

import httpx

from app.core.config import get_settings
from app.core.exceptions import AppError
from app.models.enums import UserRole
from app.schemas.auth import CurrentUser
from app.services.dossier_service import list_dossiers
from app.services.project_service import get_project as load_project
from app.services.supabase_client import get_supabase_service

_ROLE_TALK = {
    UserRole.BENEFICIARY: "beneficiaire",
    UserRole.SPONSOR: "financeur",
    UserRole.SUPPLIER: "fournisseur",
    UserRole.ADMIN: "administrateur",
}

_ETAPE_STAGE = {
    "demande": "draft",
    "valide": "under_review",
    "paye": "paid",
    "livre": "paid",
    "cloture": "paid",
}


def _b64(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()


def sign_identity(user: CurrentUser, dossier_ids: list[str]) -> str:
    settings = get_settings()
    if not settings.identity_signing_secret:
        raise AppError(
            code="LIA_UNAVAILABLE",
            message="IDENTITY_SIGNING_SECRET manquant. Talk ia n'est pas branchée.",
            status_code=503,
        )
    now = int(time.time())
    payload = {
        "aud": settings.identity_audience,
        "dossier_ids": dossier_ids,
        "exp": now + 600,
        "iat": now,
        "iss": settings.identity_issuer,
        "role": _ROLE_TALK[user.role],
        "user_id": str(user.id),
    }
    body = json.dumps(payload, separators=(",", ":"), sort_keys=True).encode()
    sig = hmac.new(settings.identity_signing_secret.encode(), body, hashlib.sha256).digest()
    return f"{_b64(body)}.{_b64(sig)}"


def _stage(dossier: dict) -> str:
    if dossier.get("litige") and not (dossier.get("litige") or {}).get("traiteLe"):
        return "frozen"
    if dossier.get("refus"):
        return "rejected"
    return _ETAPE_STAGE.get(dossier.get("etape") or "", "draft")


def talk_ia_fiche(project_id: UUID) -> dict:
    project = load_project(project_id)
    from app.schemas.auth import CurrentUser
    from app.schemas.profile import ProfileOut
    from datetime import datetime, timezone

    ghost = CurrentUser(
        id=project.beneficiary_id,
        role=UserRole.ADMIN,
        email=None,
        profile=ProfileOut(
            id=project.beneficiary_id,
            full_name="internal",
            role=UserRole.ADMIN,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc),
        ),
    )
    # Admin-like visibility: load via get_project mapping
    dossier = _dossier_admin(project_id)
    scores = [t.get("score") for t in dossier.get("tranches") or [] if t.get("score") is not None]
    proofs = []
    client = get_supabase_service()
    for tranche in dossier.get("tranches") or []:
        proofs.extend(
            (
                client.table("proofs")
                .select("id,captured_at")
                .eq("tranche_id", str(tranche["id"]))
                .execute()
            ).data
            or []
        )
    signatures = [
        t.get("referenceSolana")
        for t in dossier.get("tranches") or []
        if t.get("referenceSolana")
    ]
    return {
        "status": "ok",
        "dossier_id": str(project_id),
        "project_id": str(project_id),
        "title": dossier.get("objet") or project.title,
        "stage": _stage(dossier),
        "summary": (dossier.get("description") or "")[:400],
        "expected_amount": str(project.requested_amount),
        "asset": project.currency or "USDC",
        "display_amount_fcfa": str(int(float(dossier.get("montantDemande") or 0))),
        "supplier_payment_address": None,
        "order_date": dossier.get("creeLe"),
        "confidence_score": max(scores) if scores else None,
        "tranche_requested_or_paid": bool(dossier.get("tranches")),
        "previous_proof_count": len(proofs),
        "proof_timestamps": [p.get("captured_at") for p in proofs if p.get("captured_at")],
        "signature": signatures[0] if signatures else None,
        "signature_other_dossiers": [],
        "payment_exists": bool(signatures),
        "frozen": _stage(dossier) == "frozen",
        "tranche_id": (dossier.get("tranches") or [{}])[0].get("id") if dossier.get("tranches") else None,
    }


def _dossier_admin(project_id: UUID) -> dict:
    from app.services.dossier_service import _to_dossier

    return _to_dossier(load_project(project_id))


def talk_ia_proofs(project_id: UUID) -> dict:
    fiche = talk_ia_fiche(project_id)
    items = [
        {"id": str(i), "timestamp": ts, "reference": None}
        for i, ts in enumerate(fiche.get("proof_timestamps") or [])
    ]
    return {
        "status": "ok",
        "project_id": str(project_id),
        "previous_proof_count": fiche["previous_proof_count"],
        "proof_timestamps": fiche["proof_timestamps"],
        "items": items,
    }


def chat_with_lia(user: CurrentUser, message: str, project_id: str | None) -> dict:
    settings = get_settings()
    if not settings.talk_ia_url or not settings.talk_ia_internal_key:
        raise AppError(
            code="LIA_UNAVAILABLE",
            message="Talk ia n'est pas configurée (TALK_IA_URL). Le scoring photo Gemini reste actif.",
            status_code=503,
        )
    ids = [d["id"] for d in list_dossiers(user)]
    if project_id and project_id not in ids:
        ids.append(project_id)
    identity = sign_identity(user, ids)
    body = {"message": message}
    if project_id:
        body["project_id"] = project_id
    try:
        response = httpx.post(
            settings.talk_ia_url.rstrip("/") + "/api/v1/chat",
            headers={
                "X-Internal-Key": settings.talk_ia_internal_key,
                "X-User-Identity": identity,
                "Content-Type": "application/json",
            },
            json=body,
            timeout=30.0,
        )
    except httpx.HTTPError as exc:
        raise AppError(
            code="LIA_UNAVAILABLE",
            message="Talk ia injoignable.",
            status_code=503,
        ) from exc
    if response.status_code >= 400:
        raise AppError(
            code="LIA_UNAVAILABLE",
            message="Talk ia a refusé l'échange.",
            status_code=502,
        )
    return response.json()


def emit_event(event_type: str, dossier_id: UUID, **extra) -> None:
    settings = get_settings()
    if not settings.talk_ia_url or not settings.talk_ia_internal_key:
        return
    payload = {"type": event_type, "dossier_id": str(dossier_id), **extra}
    try:
        httpx.post(
            settings.talk_ia_url.rstrip("/") + "/api/v1/events",
            headers={"X-Internal-Key": settings.talk_ia_internal_key},
            json=payload,
            timeout=8.0,
        )
    except httpx.HTTPError:
        logger = __import__("logging").getLogger(__name__)
        logger.warning("Talk ia event failed: %s", event_type)


def internal_key_ok(header: str | None) -> bool:
    settings = get_settings()
    if not settings.backend_api_key or not header:
        return False
    return hmac.compare_digest(header, settings.backend_api_key)
