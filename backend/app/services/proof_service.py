from datetime import datetime, timezone
from uuid import UUID, uuid4

from app.core.config import get_settings
from app.core.exceptions import AppError
from app.models.enums import ProjectStatus, ProofStatus, TrancheStatus, UserRole
from app.schemas.auth import CurrentUser
from app.schemas.proof import ProofOut, ProofReview
from app.services.audit_service import record_audit
from app.services.lia_service import start_analysis
from app.services.project_service import can_view_project, get_project, get_visible_project
from app.services.supabase_client import get_supabase_service
from app.services.tranche_service import get_tranche, get_tranche_by_id
from app.utils.geo import is_within_geofence
from app.utils.hashing import hamming_distance, perceptual_hash, proof_commitment, sha256_hex
from app.utils.validators import validate_proof_image

_NEAR_DUPLICATE_DISTANCE = 8
_ALLOWED_TRANCHE_STATUSES = {
    TrancheStatus.PENDING,
    TrancheStatus.AWAITING_PROOF,
    TrancheStatus.PROOF_SUBMITTED,
    TrancheStatus.UNDER_REVIEW,
}
_BLOCKED_PROJECT_STATUSES = {
    ProjectStatus.CANCELLED,
    ProjectStatus.REJECTED,
}
_DECLARED_IMPORT_SOURCES = {"gallery", "import", "file", "upload"}


def _row(raw: dict) -> ProofOut:
    return ProofOut.model_validate(raw)


def _forbidden() -> AppError:
    return AppError(
        code="FORBIDDEN",
        message="Vous n'avez pas la permission d'effectuer cette action.",
        status_code=403,
    )


def submit_proof(
    *,
    user: CurrentUser,
    tranche_id: UUID,
    image: bytes,
    content_type: str | None,
    latitude: float,
    longitude: float,
    captured_at: datetime,
    capture_source: str,
    device_id: str | None,
) -> tuple[ProofOut, list[str]]:
    if user.role not in {UserRole.BENEFICIARY, UserRole.SUPPLIER}:
        raise _forbidden()

    tranche = get_tranche_by_id(tranche_id)
    project = get_project(tranche.project_id)
    if user.role == UserRole.BENEFICIARY and project.beneficiary_id != user.id:
        raise _forbidden()
    if user.role == UserRole.SUPPLIER and not can_view_project(user, project):
        raise _forbidden()
    if project.status in _BLOCKED_PROJECT_STATUSES:
        raise AppError(
            code="CONFLICT",
            message="Impossible de soumettre une preuve pour ce projet.",
            status_code=409,
        )
    if tranche.status not in _ALLOWED_TRANCHE_STATUSES:
        raise AppError(
            code="CONFLICT",
            message="Cette tranche n'accepte plus de preuves.",
            status_code=409,
        )
    if project.latitude is None or project.longitude is None:
        raise AppError(
            code="CONFLICT",
            message="Le projet n'a pas de coordonnées de géorepérage.",
            status_code=409,
        )

    mime = validate_proof_image(image, content_type)
    file_sha = sha256_hex(image)
    phash = perceptual_hash(image)
    captured_iso = captured_at.isoformat()
    commitment = proof_commitment(file_sha, latitude, longitude, captured_iso)

    client = get_supabase_service()
    existing = (
        client.table("proofs").select("id").eq("file_sha256", file_sha).limit(1).execute()
    ).data or []
    if existing:
        raise AppError(
            code="PROOF_DUPLICATE",
            message="Cette image a déjà été utilisée comme preuve.",
            status_code=409,
        )

    inside, distance = is_within_geofence(
        latitude,
        longitude,
        project.latitude,
        project.longitude,
        project.geofence_radius_m,
    )
    if not inside:
        raise AppError(
            code="PROOF_OUT_OF_GEOFENCE",
            message="La position déclarée est hors de la zone du projet.",
            status_code=409,
            details={"distance_m": round(distance, 2)},
        )

    warnings: list[str] = []
    if capture_source.strip().lower() in _DECLARED_IMPORT_SOURCES:
        warnings.append(
            "capture_source est une métadonnée déclarée, pas une preuve d'origine caméra."
        )

    others = (client.table("proofs").select("id, perceptual_hash").execute()).data or []
    for other in others:
        other_hash = other.get("perceptual_hash")
        if not other_hash:
            continue
        if hamming_distance(phash, other_hash) <= _NEAR_DUPLICATE_DISTANCE:
            warnings.append("Image visuellement proche d'une preuve existante (pHash).")
            break

    proof_id = uuid4()
    extension = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}[mime]
    storage_path = f"{project.id}/{tranche.id}/{proof_id}.{extension}"
    settings = get_settings()
    try:
        client.storage.from_(settings.proofs_bucket).upload(
            storage_path,
            image,
            {"content-type": mime, "x-upsert": "false"},
        )
    except Exception as exc:
        raise AppError(
            code="EXTERNAL_UNAVAILABLE",
            message="Le stockage de la preuve a échoué.",
            status_code=503,
        ) from exc

    now = datetime.now(timezone.utc)
    row = {
        "id": str(proof_id),
        "tranche_id": str(tranche.id),
        "beneficiary_id": str(user.id),
        "storage_path": storage_path,
        "file_sha256": file_sha,
        "perceptual_hash": phash,
        "proof_hash": commitment,
        "latitude": latitude,
        "longitude": longitude,
        "captured_at": captured_iso,
        "received_at": now.isoformat(),
        "capture_source": capture_source,
        "device_id": device_id,
        "status": ProofStatus.PROCESSING.value,
    }
    try:
        result = client.table("proofs").insert(row).execute()
        created = _row((result.data or [row])[0])
    except Exception as exc:
        try:
            client.storage.from_(settings.proofs_bucket).remove([storage_path])
        except Exception:
            pass
        raise AppError(
            code="EXTERNAL_UNAVAILABLE",
            message="L'enregistrement de la preuve a échoué.",
            status_code=503,
        ) from exc

    client.table("tranches").update(
        {"status": TrancheStatus.PROOF_SUBMITTED.value}
    ).eq("id", str(tranche.id)).execute()

    record_audit(
        action="proof.submitted",
        resource_type="proof",
        resource_id=created.id,
        actor_id=user.id,
        actor_role=user.role,
        metadata={"warnings": warnings, "distance_m": round(distance, 2)},
    )
    start_analysis(created.id)
    refreshed = (
        client.table("proofs").select("*").eq("id", str(created.id)).limit(1).execute()
    ).data or []
    if refreshed:
        created = _row(refreshed[0])
    return created, warnings


def get_visible_proof(proof_id: UUID, user: CurrentUser) -> ProofOut:
    result = (
        get_supabase_service()
        .table("proofs")
        .select("*")
        .eq("id", str(proof_id))
        .limit(1)
        .execute()
    )
    rows = result.data or []
    if not rows:
        raise AppError(code="NOT_FOUND", message="Preuve introuvable.", status_code=404)
    proof = _row(rows[0])
    tranche = get_tranche_by_id(proof.tranche_id)
    get_visible_project(tranche.project_id, user)
    return proof


def list_proofs_for_project(project_id: UUID, user: CurrentUser) -> list[ProofOut]:
    get_visible_project(project_id, user)
    tranches = (
        get_supabase_service()
        .table("tranches")
        .select("id")
        .eq("project_id", str(project_id))
        .execute()
    ).data or []
    items: list[ProofOut] = []
    for tranche in tranches:
        rows = (
            get_supabase_service()
            .table("proofs")
            .select("*")
            .eq("tranche_id", str(tranche["id"]))
            .execute()
        ).data or []
        items.extend(_row(raw) for raw in rows)
    return items


def list_proofs_for_tranche(tranche_id: UUID, user: CurrentUser) -> list[ProofOut]:
    get_tranche(tranche_id, user)
    rows = (
        get_supabase_service()
        .table("proofs")
        .select("*")
        .eq("tranche_id", str(tranche_id))
        .execute()
    ).data or []
    return [_row(raw) for raw in rows]


def get_proof_report(proof_id: UUID, user: CurrentUser) -> dict:
    proof = get_visible_proof(proof_id, user)
    return {
        "proof_id": str(proof.id),
        "status": proof.status.value,
        "score": proof.lia_score,
        "decision": proof.lia_decision,
        "report": proof.lia_report,
        "message": (
            "Lia n'a pas encore produit de rapport."
            if proof.lia_report is None
            else "Rapport Lia."
        ),
    }


def review_proof(proof_id: UUID, user: CurrentUser, payload: ProofReview) -> ProofOut:
    if user.role != UserRole.ADMIN:
        raise _forbidden()
    proof = get_visible_proof(proof_id, user)
    if proof.status != ProofStatus.MANUAL_REVIEW:
        raise AppError(
            code="CONFLICT",
            message="Cette preuve n'est pas en revue manuelle.",
            status_code=409,
        )
    new_status = (
        ProofStatus.APPROVED if payload.decision == "approved" else ProofStatus.REJECTED
    )
    result = (
        get_supabase_service()
        .table("proofs")
        .update({"status": new_status.value})
        .eq("id", str(proof_id))
        .execute()
    )
    rows = result.data or []
    if not rows:
        raise AppError(code="NOT_FOUND", message="Preuve introuvable.", status_code=404)
    updated = _row(rows[0])
    record_audit(
        action="proof.reviewed",
        resource_type="proof",
        resource_id=proof_id,
        actor_id=user.id,
        actor_role=user.role,
        metadata={"decision": payload.decision, "note": payload.note},
    )
    return updated
