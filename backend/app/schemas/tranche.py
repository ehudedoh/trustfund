from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import TrancheStatus


class TrancheCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    supplier_id: UUID
    tranche_number: int | None = Field(default=None, gt=0)
    description: str = Field(min_length=1, max_length=2000)
    amount: Decimal = Field(gt=0, max_digits=20, decimal_places=6)
    currency: str = Field(default="USDC", max_length=10)
    due_date: datetime | None = None


class TrancheOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    project_id: UUID
    supplier_id: UUID
    tranche_number: int
    description: str
    amount: Decimal
    currency: str
    status: TrancheStatus
    due_date: datetime | None = None
    solana_proof_pda: str | None = None
    created_at: datetime
    updated_at: datetime
