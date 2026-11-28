from datetime import datetime, timezone
from typing import Any

from app.models.enums import LiaDecision
from app.schemas.proof import ProofOut
from app.schemas.project import ProjectOut
from app.schemas.tranche import TrancheOut
from app.utils.geo import is_within_geofence

_MAX = {
    "location": 25,
    "receipt": 25,
    "context": 20,
    "time": 15,
    "image": 15,
}


def _clamp(value: int, maximum: int) -> int:
    return max(0, min(maximum, int(value)))


def _criterion(score: int, maximum: int, status: str) -> dict[str, Any]:
    return {"score": _clamp(score, maximum), "max": maximum, "status": status}


def score_location(proof: ProofOut, project: ProjectOut) -> dict[str, Any]:
    if (
        proof.latitude is None
        or proof.longitude is None
        or project.latitude is None
        or project.longitude is None
    ):
        return _criterion(0, _MAX["location"], "failed")
    inside, distance = is_within_geofence(
        proof.latitude,
        proof.longitude,
        project.latitude,
        project.longitude,
        project.geofence_radius_m,
    )
    if inside:
        item = _criterion(_MAX["location"], _MAX["location"], "passed")
        item["distance_m"] = round(distance, 2)
        return item
    item = _criterion(0, _MAX["location"], "failed")
    item["distance_m"] = round(distance, 2)
    return item


def score_time(proof: ProofOut, tranche: TrancheOut, project: ProjectOut) -> dict[str, Any]:
    captured = proof.captured_at
    received = proof.received_at
    if captured is None:
        return _criterion(5, _MAX["time"], "warning")
    cap = captured if captured.tzinfo else captured.replace(tzinfo=timezone.utc)
    rec = received if received.tzinfo else received.replace(tzinfo=timezone.utc)
    score = _MAX["time"]
    status = "passed"
    if cap > rec:
        score -= 8
        status = "warning"
    if tranche.due_date is not None:
        due = tranche.due_date if tranche.due_date.tzinfo else tranche.due_date.replace(
            tzinfo=timezone.utc
        )
        if cap > due:
            score -= 7
            status = "warning"
    created = project.created_at
    if isinstance(created, datetime):
        created_dt = created if created.tzinfo else created.replace(tzinfo=timezone.utc)
        if cap < created_dt:
            score -= 10
            status = "warning"
    return _criterion(score, _MAX["time"], status if score > 0 else "failed")


def build_report(
    *,
    proof: ProofOut,
    project: ProjectOut,
    tranche: TrancheOut,
    vision: dict[str, Any],
    blocking_flags: list[str],
) -> dict[str, Any]:
    location = score_location(proof, project)
    time_c = score_time(proof, tranche, project)
    receipt = vision.get("receipt") or {}
    context = vision.get("context") or {}
    image = vision.get("image") or {}

    receipt_c = _criterion(
        int(receipt.get("score") or 0),
        _MAX["receipt"],
        receipt.get("status") or "failed",
    )
    context_c = _criterion(
        int(context.get("score") or 0),
        _MAX["context"],
        context.get("status") or "failed",
    )
    image_c = _criterion(
        int(image.get("score") or 0),
        _MAX["image"],
        image.get("status") or "failed",
    )
    if image.get("ai_generated") and image_c["score"] == _MAX["image"]:
        image_c["score"] = 10
        image_c["status"] = "warning"
    image_c["ai_generated"] = bool(image.get("ai_generated"))

    total = (
        location["score"]
        + receipt_c["score"]
        + context_c["score"]
        + time_c["score"]
        + image_c["score"]
    )
    if blocking_flags:
        decision = LiaDecision.REJECTED.value
    elif total >= 80:
        decision = LiaDecision.ELIGIBLE.value
    elif total >= 50:
        decision = LiaDecision.MANUAL_REVIEW.value
    else:
        decision = LiaDecision.REJECTED.value

    reasons = list(vision.get("reasons") or [])
    if location["status"] == "passed":
        reasons.append("Position déclarée dans le géorepérage du projet.")
    if not vision.get("available"):
        reasons.append(
            "Gemini n'a pas analysé l'image : les points reçu/contexte/image ne sont pas des scores IA."
        )
    for flag in blocking_flags:
        reasons.append(f"Règle bloquante: {flag}.")

    return {
        "proof_id": str(proof.id),
        "score": total,
        "decision": decision,
        "blocking_flags": blocking_flags,
        "gemini_used": bool(vision.get("available")),
        "criteria": {
            "location": location,
            "receipt": receipt_c,
            "context": context_c,
            "time": time_c,
            "image": image_c,
        },
        "extraction": {
            "supplier": receipt.get("supplier"),
            "amount": receipt.get("amount"),
            "date": receipt.get("date"),
            "receipt_note": receipt.get("note"),
            "context_note": context.get("note"),
            "image_note": image.get("note"),
        },
        "reasons": reasons,
    }
