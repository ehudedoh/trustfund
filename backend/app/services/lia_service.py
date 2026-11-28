"""Lia orchestration. Scoring lands in phase 6; phase 5 only starts the pipeline."""

from uuid import UUID

from app.models.enums import ProofStatus
from app.services.supabase_client import get_supabase_service


def start_analysis(proof_id: UUID) -> None:
    """Keep the proof in processing. No invented AI result is written."""
    get_supabase_service().table("proofs").update(
        {"status": ProofStatus.PROCESSING.value}
    ).eq("id", str(proof_id)).execute()
