from uuid import UUID

from app.core.config import get_settings
from app.core.exceptions import AppError
from app.models.enums import LiaDecision, ProofStatus, TrancheStatus, UserRole
from app.schemas.auth import CurrentUser
from app.schemas.proof import ProofOut
from app.services.audit_service import record_audit
from app.services.fraud_detection_service import collect_blocking_flags
from app.services.ocr_service import receipt_from_vision
from app.services.project_service import get_project
from app.services.scoring_service import build_report
from app.services.supabase_client import get_supabase_service
from app.services.tranche_service import get_tranche_by_id
from app.services.vision_service import analyze_proof_image

_MIME = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}


def _proof_row(proof_id: UUID) -> dict:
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
    return rows[0]


def _download_image(storage_path: str) -> bytes:
    settings = get_settings()
    data = (
        get_supabase_service()
        .storage.from_(settings.proofs_bucket)
        .download(storage_path)
    )
    if not data:
        raise AppError(
            code="NOT_FOUND",
            message="Fichier de preuve introuvable dans le stockage.",
            status_code=404,
        )
    return data


def start_analysis(proof_id: UUID) -> dict:
    return analyze_proof(proof_id, force=True)


def analyze_proof(proof_id: UUID, *, force: bool = False) -> dict:
    raw = _proof_row(proof_id)
    proof = ProofOut.model_validate(raw)
    if proof.lia_report and not force:
        raise AppError(
            code="LIA_IN_PROGRESS",
            message="Une analyse Lia existe déjà pour cette preuve.",
            status_code=409,
        )

    tranche = get_tranche_by_id(proof.tranche_id)
    project = get_project(tranche.project_id)
    others = (
        get_supabase_service().table("proofs").select("id, file_sha256, perceptual_hash, status").execute()
    ).data or []
    flags = collect_blocking_flags(proof, project, others)

    suffix = ""
    if "." in proof.storage_path:
        suffix = "." + proof.storage_path.rsplit(".", 1)[-1].lower()
    mime = _MIME.get(suffix, "image/jpeg")
    image = _download_image(proof.storage_path)
    vision = analyze_proof_image(
        image,
        mime,
        {
            "project_title": project.title,
            "project_category": project.category,
            "tranche_description": tranche.description,
            "tranche_amount": str(tranche.amount),
            "currency": tranche.currency,
        },
    )
    vision["receipt"] = receipt_from_vision(vision)
    report = build_report(
        proof=proof,
        project=project,
        tranche=tranche,
        vision=vision,
        blocking_flags=flags,
    )

    decision = report["decision"]
    if decision == LiaDecision.ELIGIBLE.value:
        proof_status = ProofStatus.APPROVED.value
        tranche_status = TrancheStatus.PROOF_SUBMITTED.value
    elif decision == LiaDecision.MANUAL_REVIEW.value:
        proof_status = ProofStatus.MANUAL_REVIEW.value
        tranche_status = TrancheStatus.UNDER_REVIEW.value
    else:
        proof_status = ProofStatus.REJECTED.value
        tranche_status = TrancheStatus.REJECTED.value

    get_supabase_service().table("proofs").update(
        {
            "status": proof_status,
            "lia_score": report["score"],
            "lia_decision": decision,
            "lia_report": report,
        }
    ).eq("id", str(proof_id)).execute()
    get_supabase_service().table("tranches").update({"status": tranche_status}).eq(
        "id", str(tranche.id)
    ).execute()
    record_audit(
        action="lia.analyzed",
        resource_type="proof",
        resource_id=proof_id,
        actor_id=None,
        actor_role="lia",
        metadata={"score": report["score"], "decision": decision, "gemini": report["gemini_used"]},
    )
    try:
        from app.services.talk_ia_service import emit_event

        emit_event(
            "proof_submitted",
            project.id,
            confidence_score=report["score"],
            tranche_id=str(tranche.id),
        )
    except Exception:
        pass
    return report


def trigger_analysis(proof_id: UUID, user: CurrentUser, *, force: bool = False) -> dict:
    raw = _proof_row(proof_id)
    proof = ProofOut.model_validate(raw)
    tranche = get_tranche_by_id(proof.tranche_id)
    project = get_project(tranche.project_id)
    allowed = user.role == UserRole.ADMIN or (
        user.role == UserRole.BENEFICIARY and project.beneficiary_id == user.id
    )
    if not allowed:
        raise AppError(
            code="FORBIDDEN",
            message="Vous n'avez pas la permission d'effectuer cette action.",
            status_code=403,
        )
    if force and user.role != UserRole.ADMIN:
        raise AppError(
            code="FORBIDDEN",
            message="Seul un administrateur peut relancer Lia.",
            status_code=403,
        )
    return analyze_proof(proof_id, force=force or proof.lia_report is None)
