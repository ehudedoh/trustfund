from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import ProofStatus


class ProofOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    tranche_id: UUID
    beneficiary_id: UUID
    storage_path: str
    file_sha256: str
    perceptual_hash: str
    proof_hash: str
    latitude: float | None = None
    longitude: float | None = None
    captured_at: datetime | None = None
    received_at: datetime
    capture_source: str
    device_id: str | None = None
    status: ProofStatus
    lia_score: int | None = None
    lia_decision: str | None = None
    lia_report: dict | None = None
    solana_proof_pda: str | None = None
    created_at: datetime


class ProofReview(BaseModel):
    model_config = ConfigDict(extra="forbid")

    decision: str = Field(pattern="^(approved|rejected)$")
    note: str | None = Field(default=None, max_length=2000)
